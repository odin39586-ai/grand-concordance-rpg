const ROLE_GROUPS = {
  moderation: ["trainee_moderator","moderator","senior_moderator","moderation_supervisor","moderation_hr","moderation_asst_head","moderation_head"],
  administration: ["trainee_administrator","administrator","senior_administrator","administration_supervisor","administration_hr","administration_asst_head","administration_head"],
  executive: ["chief_executive_moderator","chief_executive_administrator","chief_executive_of_staff","head_of_game_direction","founder"]
};
const ROLE_LABELS = Object.fromEntries(Object.entries(ROLE_GROUPS).flatMap(([branch, roles])=>roles.map((role,i)=>[role,({trainee_moderator:"Trainee Moderator",moderator:"Moderator",senior_moderator:"Senior Moderator",moderation_supervisor:"Moderation Supervisor",moderation_hr:"Moderation HR",moderation_asst_head:"Moderation Assistant Head",moderation_head:"Moderation Head",trainee_administrator:"Trainee Administrator",administrator:"Administrator",senior_administrator:"Senior Administrator",administration_supervisor:"Administration Supervisor",administration_hr:"Administration HR",administration_asst_head:"Administration Assistant Head",administration_head:"Administration Head",chief_executive_moderator:"Chief Executive Moderator",chief_executive_administrator:"Chief Executive Administrator",chief_executive_of_staff:"Chief Executive of Staff",head_of_game_direction:"Head of Game Direction",founder:"Founder"})[role]])));
const ALL_ROLES = Object.values(ROLE_GROUPS).flat();
const EXEC_ROLES = ROLE_GROUPS.executive;
const BRANCH_ROLES = {moderation:ROLE_GROUPS.moderation, administration:ROLE_GROUPS.administration};
const rank = role => ALL_ROLES.indexOf(role);
const branchOf = role => ROLE_GROUPS.moderation.includes(role)?"moderation":ROLE_GROUPS.administration.includes(role)?"administration":ROLE_GROUPS.executive.includes(role)?"executive":null;
const isExecutive = role => EXEC_ROLES.includes(role);
const isSupervisorPlus = role => ["moderation_supervisor","moderation_hr","moderation_asst_head","moderation_head","administration_supervisor","administration_hr","administration_asst_head","administration_head",...EXEC_ROLES].includes(role);
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8"}});
async function ensureStaffTables(DB){
  const sql=[
    "CREATE TABLE IF NOT EXISTS staff_positions (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL, branch TEXT NOT NULL, assigned_by TEXT NOT NULL, assigned_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS staff_access_attempts (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, attempts INTEGER NOT NULL DEFAULT 0, window_started INTEGER NOT NULL, locked_until INTEGER NOT NULL DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS staff_audit_logs (id TEXT PRIMARY KEY, actor_id TEXT NOT NULL, target_id TEXT, action TEXT NOT NULL, branch TEXT, reason TEXT NOT NULL, evidence TEXT, review_status TEXT NOT NULL DEFAULT 'pending', reviewed_by TEXT, reviewed_at INTEGER, created_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS staff_audit_logs_created_idx ON staff_audit_logs(created_at DESC)",
    "CREATE TABLE IF NOT EXISTS staff_watch (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, imposed_by TEXT NOT NULL, duration_ms INTEGER NOT NULL, remaining_ms INTEGER NOT NULL, started_at INTEGER NOT NULL, paused INTEGER NOT NULL DEFAULT 0, reason TEXT NOT NULL)",
    "CREATE TABLE IF NOT EXISTS staff_suspensions (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, reason TEXT NOT NULL, suspended_by TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS staff_chat (id TEXT PRIMARY KEY, channel TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, message TEXT NOT NULL, created_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS staff_chat_channel_idx ON staff_chat(channel,created_at DESC)",
    "CREATE TABLE IF NOT EXISTS staff_appeals (id TEXT PRIMARY KEY, log_id TEXT NOT NULL REFERENCES staff_audit_logs(id), appellant_id TEXT NOT NULL REFERENCES users(id), statement TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', decided_by TEXT, decision TEXT, created_at INTEGER NOT NULL, decided_at INTEGER)",
    "CREATE INDEX IF NOT EXISTS staff_appeals_status_idx ON staff_appeals(status,created_at DESC)",
    "CREATE TABLE IF NOT EXISTS staff_player_reports (id TEXT PRIMARY KEY, reporter_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, reported_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, category TEXT NOT NULL, details TEXT NOT NULL, evidence_ref TEXT, status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','in_review','resolved','dismissed')), assigned_to TEXT REFERENCES users(id), resolution TEXT, resolved_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS staff_player_reports_status_idx ON staff_player_reports(status,created_at DESC)",
    "CREATE INDEX IF NOT EXISTS staff_player_reports_target_idx ON staff_player_reports(reported_user_id,created_at DESC)",
    "CREATE TABLE IF NOT EXISTS staff_personnel_cases (id TEXT PRIMARY KEY, target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, requested_by TEXT NOT NULL REFERENCES users(id), branch TEXT NOT NULL CHECK(branch IN ('moderation','administration')), reason TEXT NOT NULL, evidence_ref TEXT, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), decided_by TEXT REFERENCES users(id), decision_note TEXT, created_at INTEGER NOT NULL, decided_at INTEGER)",
    "CREATE INDEX IF NOT EXISTS staff_personnel_cases_status_idx ON staff_personnel_cases(status,created_at)",
    "CREATE UNIQUE INDEX IF NOT EXISTS staff_personnel_cases_one_pending_idx ON staff_personnel_cases(target_user_id) WHERE status='pending'",
    "CREATE TABLE IF NOT EXISTS staff_case_evidence (id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES staff_personnel_cases(id) ON DELETE CASCADE, object_path TEXT NOT NULL UNIQUE, file_name TEXT NOT NULL, content_type TEXT NOT NULL, byte_size INTEGER NOT NULL, uploaded_by TEXT NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')), reviewed_by TEXT REFERENCES users(id), reviewed_at INTEGER, deleted_at INTEGER, created_at INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS staff_case_evidence_case_idx ON staff_case_evidence(case_id,created_at)",
    "CREATE TABLE IF NOT EXISTS staff_member_leaves (id TEXT PRIMARY KEY, target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, evidence_id TEXT NOT NULL REFERENCES staff_case_evidence(id), report_summary TEXT NOT NULL, duration_days INTEGER NOT NULL CHECK(duration_days IN (1,7,30)), starts_at INTEGER NOT NULL, ends_at INTEGER NOT NULL, imposed_by TEXT NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','expired')), created_at INTEGER NOT NULL)",
    "CREATE UNIQUE INDEX IF NOT EXISTS staff_member_leaves_one_active_idx ON staff_member_leaves(target_user_id) WHERE status='active'"
  ];
  for(const statement of sql) await DB.prepare(statement).run();
}
function readBearerToken(request){
  const match=(request.headers.get("Authorization")||"").trim().match(/^Bearer\s+([A-Za-z0-9._~-]+)$/i);
  return match?match[1]:"";
}
function watchRemainingMs(watch,now=Date.now()){
  if(!watch)return 0;
  const remaining=Math.max(0,Number(watch.remaining_ms)||0);
  return watch.paused?remaining:Math.max(0,remaining-(now-Number(watch.started_at||now)));
}
async function currentUser(request,env){
  const token=readBearerToken(request);
  if(!token)return null;
  const bytes=new TextEncoder().encode(token),digest=await crypto.subtle.digest("SHA-256",bytes);
  const hash=btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return await env.DB.prepare("SELECT users.id,users.username,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>? AND NOT EXISTS(SELECT 1 FROM account_bans b WHERE b.user_id=users.id)").bind(hash,Date.now()).first();
}
function isFounderIdentity(user,adminEmail){
  return Boolean(adminEmail&&user?.email&&String(user.email).trim().toLowerCase()===String(adminEmail).trim().toLowerCase());
}
async function staffBadgeStatus(user,env){
  await ensureStaffTables(env.DB);
  const now=Date.now();
  await env.DB.prepare("UPDATE staff_member_leaves SET status='expired' WHERE target_user_id=? AND status='active' AND ends_at<=?").bind(user.id,now).run();
  const leave=await env.DB.prepare("SELECT ends_at FROM staff_member_leaves WHERE target_user_id=? AND status='active' AND ends_at>? ORDER BY ends_at DESC LIMIT 1").bind(user.id,now).first();
  const role=leave?null:await roleFor(user,env);
  return {role,onLeave:Boolean(leave),leaveEndsAt:leave?.ends_at||null};
}
async function roleFor(user,env){
  const now=Date.now();
  await env.DB.prepare("UPDATE staff_member_leaves SET status='expired' WHERE target_user_id=? AND status='active' AND ends_at<=?").bind(user.id,now).run();
  const leave=await env.DB.prepare("SELECT id FROM staff_member_leaves WHERE target_user_id=? AND ends_at>? AND status='active' LIMIT 1").bind(user.id,now).first();
  if(leave)return null;
  if(isFounderIdentity(user,env.ADMIN_EMAIL)) return "founder";
  const row=await env.DB.prepare("SELECT role FROM staff_positions WHERE user_id=?").bind(user.id).first();
  if(row?.role && ALL_ROLES.includes(row.role))return row.role;
  const old=await env.DB.prepare("SELECT role FROM user_roles WHERE user_id=?").bind(user.id).first();
  return old?.role==="moderator"?"trainee_moderator":null;
}
const safeEqual=(a,b)=>{if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
function evidenceReviewStatus(action,evidence){
  const required=["warn","kick","timeout","timeban","ban","staff_suspension","staff_termination","staff_termination_request"];
  return required.includes(action)&&!String(evidence||"").trim()?"missing_evidence":"pending";
}
async function audit(DB,actor,target,action,branch,reason,evidence=""){
  const evidenceText=String(evidence||"").slice(0,2000);
  const reviewStatus=evidenceReviewStatus(action,evidenceText);
  await DB.prepare("INSERT INTO staff_audit_logs(id,actor_id,target_id,action,branch,reason,evidence,review_status,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(crypto.randomUUID(),actor.id,target?.id||null,action,branch||null,String(reason||"").slice(0,500),evidenceText,reviewStatus,Date.now()).run();
}
function canManageRole(actor,targetRole){
  if(actor==="founder")return true;
  if(actor==="head_of_game_direction")return targetRole!=="founder"&&targetRole!=="head_of_game_direction";
  if(actor==="chief_executive_of_staff")return ["chief_executive_moderator","chief_executive_administrator"].includes(targetRole);
  if(actor==="moderation_head")return ROLE_GROUPS.moderation.includes(targetRole);
  if(actor==="administration_head")return ROLE_GROUPS.administration.includes(targetRole);
  return false;
}
function canAssignRole(actor,targetRole){
  return targetRole!=="founder"&&canManageRole(actor,targetRole);
}
function canSeeLogs(role){return isSupervisorPlus(role);}
function canRequestTermination(role,targetRole){const branch=branchOf(role);return ["moderation","administration"].includes(branch)&&isSupervisorPlus(role)&&branch===branchOf(targetRole)&&rank(targetRole)>=0&&rank(targetRole)<rank(role);}
function canDecidePersonnelCase(role,caseBranch){if(!isExecutive(role))return false;if(role==="chief_executive_moderator")return caseBranch==="moderation";if(role==="chief_executive_administrator")return caseBranch==="administration";return ["chief_executive_of_staff","head_of_game_direction","founder"].includes(role);}
function canViewPlayerReports(role){return branchOf(role)==="moderation"||isExecutive(role);}
function canUpdatePlayerReport(role,status){
  if(!canViewPlayerReports(role)||role==="trainee_moderator")return false;
  return status==="in_review"||isSupervisorPlus(role);
}
function canApproveEvidence(role){return ["chief_executive_of_staff","head_of_game_direction","founder"].includes(role)}
function canResolveFlaggedEvidence(role){return ["head_of_game_direction","founder"].includes(role)}
function canAccessEvidenceCase(role,userId,caseRow){if(!caseRow)return false;if(caseRow.requested_by===userId)return true;if(canDecidePersonnelCase(role,caseRow.branch))return true;return isSupervisorPlus(role)&&branchOf(role)===caseRow.branch}
function supabaseConfig(env){const base=String(env.SUPABASE_URL||"").replace(/\/$/,"");const key=String(env.SUPABASE_SERVICE_ROLE_KEY||"");return base&&key?{base,key}:null}
async function supabaseRemove(env,objectPath){const cfg=supabaseConfig(env);if(!cfg)throw new Error("Supabase storage is not configured on this Worker.");const r=await fetch(cfg.base+"/storage/v1/object/staff-evidence",{method:"DELETE",headers:{"Authorization":"Bearer "+cfg.key,"apikey":cfg.key,"Content-Type":"application/json"},body:JSON.stringify({prefixes:[objectPath]})});if(!r.ok)throw new Error("Supabase could not delete the evidence file (HTTP "+r.status+").")}
async function supabaseSignedUrl(env,objectPath){const cfg=supabaseConfig(env);if(!cfg)throw new Error("Supabase storage is not configured on this Worker.");const p=objectPath.split("/").map(encodeURIComponent).join("/");const r=await fetch(cfg.base+"/storage/v1/object/sign/staff-evidence/"+p,{method:"POST",headers:{"Authorization":"Bearer "+cfg.key,"apikey":cfg.key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300})});if(!r.ok)throw new Error("Supabase could not create a private evidence link.");const d=await r.json();const u=d.signedURL||d.signedUrl;return u?(u.startsWith("http")?u:cfg.base+"/storage/v1"+u):null}
async function routeStaff(request,env,url){
  if(!url.pathname.startsWith("/api/staff/"))return null;
  await ensureStaffTables(env.DB);
  const user=await currentUser(request,env);
  if(!user)return json({error:"Sign in is required."},401);
  if(url.pathname==="/api/staff/my-punishments"&&request.method==="GET"){
    const rows=await env.DB.prepare("SELECT id,action,reason,created_at,branch FROM staff_audit_logs WHERE target_id=? AND action IN ('warn','kick','timeout','timeban','ban','staff_suspension') ORDER BY created_at DESC LIMIT 50").bind(user.id).all();
    return json({punishments:rows.results||[]});
  }
  if(url.pathname==="/api/staff/appeal"&&request.method==="POST"){
    const body=await request.json().catch(()=>({})),logId=String(body.logId||""),statement=String(body.statement||"").trim();
    const log=await env.DB.prepare("SELECT id,target_id FROM staff_audit_logs WHERE id=?").bind(logId).first();
    if(!log||log.target_id!==user.id||!statement||statement.length>2000)return json({error:"Only the player or staff member directly affected by this action may appeal it."},403);
    const existing=await env.DB.prepare("SELECT id FROM staff_appeals WHERE log_id=? AND appellant_id=?").bind(logId,user.id).first();
    if(existing)return json({error:"An appeal for this action has already been submitted."},409);
    await env.DB.prepare("INSERT INTO staff_appeals(id,log_id,appellant_id,statement,created_at) VALUES(?,?,?,?,?)").bind(crypto.randomUUID(),logId,user.id,statement,Date.now()).run();
    return json({ok:true});
  }
  const role=await roleFor(user,env);
  if(!role)return json({error:"Staff credentials are not assigned to this account."},403);
  const suspension=await env.DB.prepare("SELECT expires_at FROM staff_suspensions WHERE user_id=? AND expires_at>?").bind(user.id,Date.now()).first();
  if(suspension&&url.pathname!=="/api/staff/appeal")return json({error:"Your staff privileges are suspended. You may still submit an appeal against the suspension."},403);
  const code=request.headers.get("X-Staff-Access-Code")||"";
  if(!env.STAFF_ROOM_ACCESS_CODE || !safeEqual(code,env.STAFF_ROOM_ACCESS_CODE)){
    const now=Date.now(),row=await env.DB.prepare("SELECT attempts,window_started,locked_until FROM staff_access_attempts WHERE user_id=?").bind(user.id).first();
    if(row?.locked_until>now)return json({error:"Staff-room access is temporarily locked. Try again later."},429);
    const attempts=row&&now-row.window_started<15*60*1000?Number(row.attempts)+1:1;
    const lock=attempts>=5?now+15*60*1000:0;
    await env.DB.prepare("INSERT INTO staff_access_attempts(user_id,attempts,window_started,locked_until) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET attempts=excluded.attempts,window_started=excluded.window_started,locked_until=excluded.locked_until").bind(user.id,attempts,attempts===1?now:row.window_started,lock).run();
    await audit(env.DB,user,null,"staff_access_denied",branchOf(role),"Invalid or missing room access code.");
    return json({error:"The room access code is incorrect."},401);
  }
  await env.DB.prepare("DELETE FROM staff_access_attempts WHERE user_id=?").bind(user.id).run();
  if(url.pathname==="/api/staff/evidence/upload"&&request.method==="POST"){
    if(!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY)return json({error:"Evidence storage is not connected yet. Configure the Supabase Worker secrets first."},503);
    const form=await request.formData().catch(()=>null),caseId=String(form?.get("caseId")||""),file=form?.get("file");
    if(!form||!caseId||!file||typeof file.arrayBuffer!=="function")return json({error:"Choose a case and a file to upload."},400);
    if(file.size<1||file.size>50*1024*1024)return json({error:"Evidence files must be between 1 byte and 50 MB."},413);
    const allowed={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","video/mp4":"mp4","video/webm":"webm","application/pdf":"pdf","text/plain":"txt","text/csv":"csv","application/msword":"doc","application/vnd.openxmlformats-officedocument.wordprocessingml.document":"docx"};
    const ext=allowed[file.type];if(!ext)return json({error:"Unsupported evidence type. Use JPG, PNG, WEBP, GIF, MP4, WEBM, PDF, TXT, CSV, DOC or DOCX."},415);
    const c=await env.DB.prepare("SELECT id,branch,requested_by,status FROM staff_personnel_cases WHERE id=?").bind(caseId).first();
    if(!c||c.status!=="pending")return json({error:"Evidence can only be added to an open personnel case."},404);
    if(!canAccessEvidenceCase(role,user.id,c))return json({error:"Your staff rank cannot add evidence to this case."},403);
    const storageUsage=await env.DB.prepare("SELECT COALESCE(SUM(byte_size),0) AS bytes FROM staff_case_evidence WHERE deleted_at IS NULL").first();if(Number(storageUsage?.bytes||0)+file.size>900*1024*1024)return json({error:"The active evidence storage allowance is full. Ask an authorized executive to review and clear older evidence first."},507);
    const name=String(file.name||("evidence."+ext)).replace(/[^a-zA-Z0-9._ -]/g,"_").slice(0,160)||("evidence."+ext),id=crypto.randomUUID(),path=caseId+"/"+id+"."+ext,cfg=supabaseConfig(env);
    const up=await fetch(cfg.base+"/storage/v1/object/staff-evidence/"+path.split("/").map(encodeURIComponent).join("/"),{method:"POST",headers:{"Authorization":"Bearer "+cfg.key,"apikey":cfg.key,"Content-Type":file.type,"x-upsert":"false"},body:file});
    if(!up.ok)return json({error:"Supabase upload failed (HTTP "+up.status+"). Check the bucket and service configuration."},502);
    try{await env.DB.prepare("INSERT INTO staff_case_evidence(id,case_id,object_path,file_name,content_type,byte_size,uploaded_by,created_at) VALUES(?,?,?,?,?,?,?,?)").bind(id,caseId,path,name,file.type,file.size,user.id,Date.now()).run()}catch(e){try{await supabaseRemove(env,path)}catch{}return json({error:"The upload could not be recorded; storage cleanup was attempted."},500)}
    await audit(env.DB,user,null,"staff_case_evidence_uploaded","executive","Uploaded evidence "+id+" to personnel case "+caseId);return json({ok:true,evidenceId:id,fileName:name,status:"pending"});
  }
  if(url.pathname==="/api/staff/evidence"&&request.method==="GET"){
    const caseId=String(url.searchParams.get("caseId")||""),c=await env.DB.prepare("SELECT id,branch,requested_by,status FROM staff_personnel_cases WHERE id=?").bind(caseId).first();
    if(!c||!canAccessEvidenceCase(role,user.id,c))return json({error:"Personnel case not found or access denied."},404);
    const rows=await env.DB.prepare("SELECT e.id,e.object_path,e.file_name,e.content_type,e.byte_size,e.status,e.created_at,e.deleted_at,u.username AS uploaded_by FROM staff_case_evidence e JOIN users u ON u.id=e.uploaded_by WHERE e.case_id=? ORDER BY e.created_at ASC").bind(caseId).all();
    const evidence=[];for(const item of rows.results||[]){let signedUrl=null;if(!item.deleted_at&&["pending","rejected"].includes(item.status)){try{signedUrl=await supabaseSignedUrl(env,item.object_path)}catch{}}evidence.push({...item,signedUrl,object_path:undefined})}return json({evidence});
  }
  if(url.pathname==="/api/staff/evidence/decision"&&request.method==="POST"){
    if(!canApproveEvidence(role))return json({error:"Only the Chief Executive of Staff, Head of Game Direction, or Founder may review evidence."},403);
    const b=await request.json().catch(()=>({})),id=String(b.evidenceId||""),decision=String(b.decision||"");if(!["approved","rejected"].includes(decision))return json({error:"Choose approved or rejected."},400);
    const e=await env.DB.prepare("SELECT e.* FROM staff_case_evidence e WHERE e.id=?").bind(id).first();
    if(!e||e.status!=="pending")return json({error:"Pending evidence was not found."},404);
    const now=Date.now();
    const updated=await env.DB.prepare("UPDATE staff_case_evidence SET status=?,reviewed_by=?,reviewed_at=?,deleted_at=? WHERE id=? AND status='pending'").bind(decision,user.id,now,decision==="approved"?now:null,id).run();
    if(!updated.meta?.changes)return json({error:"Another executive already reviewed this evidence. Refresh the case."},409);
    if(decision==="approved"){
      try{await supabaseRemove(env,e.object_path)}
      catch(error){
        await env.DB.prepare("UPDATE staff_case_evidence SET status='pending',reviewed_by=NULL,reviewed_at=NULL,deleted_at=NULL WHERE id=? AND status='approved' AND reviewed_by=?").bind(id,user.id).run();
        return json({error:error.message||"The file could not be deleted; evidence review was rolled back."},502);
      }
    }
    await audit(env.DB,user,null,"staff_case_evidence_"+decision,"executive",decision==="approved"?"Approved evidence "+id+"; binary object deleted.":"Rejected evidence "+id+"; retained for Founder and Head of Game Direction investigation.");
    return json({ok:true,evidenceId:id,status:decision,fileDeleted:decision==="approved",flagged:decision==="rejected"});
  }
  if(url.pathname==="/api/staff/evidence/flagged"&&request.method==="GET"){
    if(!canResolveFlaggedEvidence(role))return json({error:"Only the Founder and Head of Game Direction may review flagged evidence."},403);
    const rows=await env.DB.prepare("SELECT e.id,e.case_id,e.object_path,e.file_name,e.content_type,e.byte_size,e.created_at,e.reviewed_at,c.target_user_id,t.username AS staff_member,u.username AS uploaded_by FROM staff_case_evidence e JOIN staff_personnel_cases c ON c.id=e.case_id JOIN users t ON t.id=c.target_user_id JOIN users u ON u.id=e.uploaded_by WHERE e.status='rejected' AND e.deleted_at IS NULL ORDER BY e.reviewed_at ASC").all();
    const flagged=[];for(const item of rows.results||[]){let signedUrl=null;try{signedUrl=await supabaseSignedUrl(env,item.object_path)}catch{}const {object_path,...safeItem}=item;flagged.push({...safeItem,signedUrl})}
    return json({flagged});
  }
  if(url.pathname==="/api/staff/evidence/flagged/decision"&&request.method==="POST"){
    if(!canResolveFlaggedEvidence(role))return json({error:"Only the Founder and Head of Game Direction may resolve flagged evidence."},403);
    const b=await request.json().catch(()=>({})),id=String(b.evidenceId||""),action=String(b.action||"");
    if(!["dismiss","accept"].includes(action))return json({error:"Choose Dismiss or Accept."},400);
    const e=await env.DB.prepare("SELECT e.*,c.target_user_id,t.email,t.username FROM staff_case_evidence e JOIN staff_personnel_cases c ON c.id=e.case_id JOIN users t ON t.id=c.target_user_id WHERE e.id=? AND e.status='rejected' AND e.deleted_at IS NULL").bind(id).first();
    if(!e)return json({error:"Flagged evidence was not found or has already been resolved."},404);
    if(isFounderIdentity({email:e.email},env.ADMIN_EMAIL))return json({error:"The Founder account cannot be placed on leave through an evidence case."},403);
    const summary=String(b.summary||"").trim(),days=Number(b.leaveDays);
    if(action==="accept"&&(!summary||summary.length<30||summary.length>3000||![1,7,30].includes(days)))return json({error:"An investigation summary of 30–3000 characters and a leave duration of 1, 7 or 30 days are required."},400);
    await env.DB.prepare("UPDATE staff_member_leaves SET status='expired' WHERE target_user_id=? AND status='active' AND ends_at<=?").bind(e.target_user_id,Date.now()).run();
    const existing=await env.DB.prepare("SELECT id FROM staff_member_leaves WHERE target_user_id=? AND status='active' AND ends_at>?").bind(e.target_user_id,Date.now()).first();
    if(action==="accept"&&existing)return json({error:"This staff member is already on an active leave."},409);
    const now=Date.now(),leaveId=crypto.randomUUID(),ends=now+days*86400000;
    const statements=[
      env.DB.prepare("UPDATE staff_case_evidence SET deleted_at=?,reviewed_by=?,reviewed_at=? WHERE id=? AND status='rejected' AND deleted_at IS NULL").bind(now,user.id,now,id)
    ];
    if(action==="accept"){
      statements.push(env.DB.prepare("INSERT INTO staff_member_leaves(id,target_user_id,evidence_id,report_summary,duration_days,starts_at,ends_at,imposed_by,status,created_at) SELECT ?,?,?,?,?,?,?,?,'active',? WHERE changes()=1").bind(leaveId,e.target_user_id,id,summary,days,now,ends,user.id,now));
    }
    let decisionResults;
    try{decisionResults=await env.DB.batch(statements)}
    catch(error){return json({error:"The investigation decision could not be recorded. The evidence file was left in storage."},500)}
    if(!decisionResults[0]?.meta?.changes)return json({error:"The evidence was already resolved. Refresh the queue."},409);
    try{await supabaseRemove(env,e.object_path)}
    catch(error){
      const rollback=[
        env.DB.prepare("UPDATE staff_case_evidence SET deleted_at=NULL,reviewed_by=NULL,reviewed_at=NULL WHERE id=? AND status='rejected' AND reviewed_by=?").bind(id,user.id)
      ];
      if(action==="accept")rollback.push(env.DB.prepare("DELETE FROM staff_member_leaves WHERE id=? AND evidence_id=? AND imposed_by=?").bind(leaveId,id,user.id));
      try{await env.DB.batch(rollback)}catch(rollbackError){console.error("Flagged evidence rollback failed",rollbackError)}
      return json({error:error.message||"The evidence file could not be deleted; the investigation decision was rolled back."},502);
    }
    await audit(env.DB,user,{id:e.target_user_id,username:e.username},"staff_flagged_evidence_"+action,"executive",action==="accept"?"Accepted flagged evidence; investigation report submitted and "+days+"-day leave imposed.":"Dismissed flagged evidence; binary file deleted.");
    return json({ok:true,action,fileDeleted:true,staffMember:e.username,leaveDays:action==="accept"?days:null});
  }
  const method=request.method,body=method==="POST"?await request.json().catch(()=>({})): {};
  const canViewReports=canViewPlayerReports(role);
  if(url.pathname==="/api/staff/personnel-cases"&&method==="GET"){
    if(!isExecutive(role))return json({error:"Only executives may review personnel termination cases."},403);
    const branchFilter=role==="chief_executive_moderator"?"moderation":role==="chief_executive_administrator"?"administration":"";
    const rows=await env.DB.prepare("SELECT c.id,c.branch,c.reason,c.evidence_ref,c.status,c.created_at,t.username AS target,requester.username AS requested_by FROM staff_personnel_cases c JOIN users t ON t.id=c.target_user_id JOIN users requester ON requester.id=c.requested_by WHERE c.status='pending' AND (?='' OR c.branch=?) ORDER BY c.created_at ASC LIMIT 100").bind(branchFilter,branchFilter).all();
    return json({cases:rows.results||[]});
  }
  if(url.pathname==="/api/staff/personnel-case"&&method==="POST"){
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    const targetRole=target?await roleFor(target,env):null,reason=String(body.reason||"").trim().slice(0,1000),evidence=String(body.evidence||"").trim().slice(0,1000);
    if(!target||!targetRole)return json({error:"Staff account not found."},404);
    if(!canRequestTermination(role,targetRole)||target.id===user.id)return json({error:"Only a supervisor or higher may request termination of a lower-ranked colleague in the same branch."},403);
    if(!reason)return json({error:"A detailed reason is required."},400);
    const id=crypto.randomUUID(),now=Date.now(),branch=branchOf(role);
    try{await env.DB.prepare("INSERT INTO staff_personnel_cases(id,target_user_id,requested_by,branch,reason,evidence_ref,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,target.id,user.id,branch,reason,evidence,now).run();}
    catch(error){return json({error:"A pending personnel case already exists for this staff member, or the case could not be recorded."},409);}
    await audit(env.DB,user,target,"staff_termination_request",branch,reason,evidence);
    return json({ok:true,caseId:id,status:"pending"});
  }
  if(url.pathname==="/api/staff/personnel-case/decision"&&method==="POST"){
    if(!isExecutive(role))return json({error:"Only executives may decide personnel termination cases."},403);
    const caseId=String(body.caseId||""),decision=String(body.decision||""),note=String(body.note||"").trim().slice(0,1000);
    if(!["approved","rejected"].includes(decision))return json({error:"Choose approved or rejected."},400);
    const personnelCase=await env.DB.prepare("SELECT * FROM staff_personnel_cases WHERE id=? AND status='pending'").bind(caseId).first();
    if(!personnelCase)return json({error:"Pending personnel case not found."},404);
    if(!canDecidePersonnelCase(role,personnelCase.branch))return json({error:"Your executive branch cannot decide this case."},403);
    const target=await env.DB.prepare("SELECT id,username,email FROM users WHERE id=?").bind(personnelCase.target_user_id).first();
    const targetRole=target?await roleFor(target,env):null;
    if(!target||branchOf(targetRole)!==personnelCase.branch)return json({error:"The target's staff position changed; this case must be reviewed again."},409);
    const now=Date.now();
    const decisionUpdate=env.DB.prepare("UPDATE staff_personnel_cases SET status=?,decided_by=?,decision_note=?,decided_at=? WHERE id=? AND status='pending'").bind(decision,user.id,note,now,caseId);
    let decisionResults;
    if(decision==="approved"){
      const stillApproved="EXISTS (SELECT 1 FROM staff_personnel_cases WHERE id=? AND status='approved' AND decided_by=?)";
      decisionResults=await env.DB.batch([
        decisionUpdate,
        env.DB.prepare("DELETE FROM staff_positions WHERE user_id=? AND "+stillApproved).bind(target.id,caseId,user.id),
        env.DB.prepare("DELETE FROM user_roles WHERE user_id=? AND "+stillApproved).bind(target.id,caseId,user.id),
        env.DB.prepare("DELETE FROM staff_suspensions WHERE user_id=? AND "+stillApproved).bind(target.id,caseId,user.id),
        env.DB.prepare("DELETE FROM staff_watch WHERE user_id=? AND "+stillApproved).bind(target.id,caseId,user.id)
      ]);
    }else{
      decisionResults=[await decisionUpdate.run()];
    }
    if(!decisionResults[0]?.meta?.changes)return json({error:"This case was already decided by another executive."},409);
    await audit(env.DB,user,target,decision==="approved"?"staff_termination":"staff_termination_rejected",personnelCase.branch,note||("Personnel case "+caseId+" "+decision),personnelCase.evidence_ref||"");
    return json({ok:true,caseId,status:decision,username:target.username,staffPositionRemoved:decision==="approved"});
  }
  if(url.pathname==="/api/staff/reports"&&method==="GET"){
    if(!canViewReports)return json({error:"The player report queue is available to Moderation staff and executives."},403);
    const rows=await env.DB.prepare("SELECT r.id,r.category,r.details,r.evidence_ref,r.status,r.resolution,r.created_at,r.updated_at,reporter.username AS reporter,reported.username AS reported,assigned.username AS assigned_to FROM staff_player_reports r JOIN users reporter ON reporter.id=r.reporter_id JOIN users reported ON reported.id=r.reported_user_id LEFT JOIN users assigned ON assigned.id=r.assigned_to ORDER BY CASE r.status WHEN 'open' THEN 0 WHEN 'in_review' THEN 1 ELSE 2 END,r.created_at DESC LIMIT 100").all();
    return json({reports:rows.results||[]});
  }
  if(url.pathname==="/api/staff/report/update"&&method==="POST"){
    const reportId=String(body.reportId||""),status=String(body.status||""),resolution=String(body.resolution||"").trim().slice(0,1000);
    if(!["in_review","resolved","dismissed"].includes(status))return json({error:"Choose a valid report status."},400);
    if(!canUpdatePlayerReport(role,status))return json({error:"Your staff rank cannot update player reports to that status."},403);
    const reportWatch=await env.DB.prepare("SELECT remaining_ms,started_at,paused FROM staff_watch WHERE user_id=?").bind(user.id).first();
    if(watchRemainingMs(reportWatch)>0)return json({error:"Surveillance Watch prevents you from handling player reports until the watch ends."},403);
    if(status!=="in_review"&&!resolution)return json({error:"Add a resolution note before closing a report."},400);
    const report=await env.DB.prepare("SELECT id,status FROM staff_player_reports WHERE id=?").bind(reportId).first();
    if(!report)return json({error:"Player report not found."},404);
    const now=Date.now();
    await env.DB.prepare("UPDATE staff_player_reports SET status=?,assigned_to=?,resolution=?,resolved_by=?,updated_at=? WHERE id=?").bind(status,status==="in_review"?user.id:null,status==="in_review"?null:resolution,status==="in_review"?null:user.id,now,reportId).run();
    await audit(env.DB,user,null,"player_report_"+status,"moderation","Report "+reportId+" moved to "+status+(resolution?": "+resolution:""));
    return json({ok:true,reportId,status});
  }

  if(url.pathname==="/api/staff/me"&&method==="GET"){
    const watch=await env.DB.prepare("SELECT duration_ms,remaining_ms,started_at,paused,reason FROM staff_watch WHERE user_id=?").bind(user.id).first();
    return json({ok:true,user:{username:user.username,role,roleLabel:ROLE_LABELS[role],branch:branchOf(role)},watch:watch?{...watch,remainingMs:watchRemainingMs(watch)}:null,channels:["world","moderation","administration",...(isExecutive(role)?["executive"]:[])]});
  }
  if(url.pathname==="/api/staff/assign"&&method==="POST"){
    const targetName=String(body.username||"").trim(),newRole=String(body.role||"");
    if(!ALL_ROLES.includes(newRole))return json({error:"Choose a valid staff rank."},400);
    if(!canAssignRole(role,newRole))return json({error:"Your rank cannot appoint or remove this position. Founder is reserved for the ADMIN_EMAIL account."},403);
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(targetName).first();
    if(!target)return json({error:"Account not found."},404);
    const existing=await roleFor(target,env);
    if(existing==="founder"||existing==="head_of_game_direction"&&role!=="founder")return json({error:"This protected executive position cannot be changed by your rank."},403);
    await env.DB.prepare("INSERT INTO staff_positions(user_id,role,branch,assigned_by,assigned_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET role=excluded.role,branch=excluded.branch,assigned_by=excluded.assigned_by,assigned_at=excluded.assigned_at").bind(target.id,newRole,branchOf(newRole),user.id,Date.now()).run();
    await audit(env.DB,user,target,"staff_role_assigned",branchOf(newRole),"Assigned "+ROLE_LABELS[newRole]);
    return json({ok:true,username:target.username,role:newRole,roleLabel:ROLE_LABELS[newRole]});
  }
  if(url.pathname==="/api/staff/remove"&&method==="POST"){
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    if(!target)return json({error:"Account not found."},404);
    const targetRole=await roleFor(target,env);
    if(!targetRole||!canManageRole(role,targetRole)||targetRole==="founder"||targetRole==="head_of_game_direction"&&role!=="founder")return json({error:"Your rank cannot remove this staff position."},403);
    await env.DB.prepare("DELETE FROM staff_positions WHERE user_id=?").bind(target.id).run();
    await audit(env.DB,user,target,"staff_role_removed",branchOf(targetRole),"Removed "+ROLE_LABELS[targetRole]);
    return json({ok:true,username:target.username});
  }
  if(url.pathname==="/api/staff/personnel-request"&&method==="POST"){
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    const targetRole=target?await roleFor(target,env):null,ownBranch=branchOf(role),targetBranch=branchOf(targetRole),kind=String(body.kind||"");
    if(!target||!targetRole)return json({error:"Staff account not found."},404);
    if(!isSupervisorPlus(role)||ownBranch!==targetBranch||rank(targetRole)>=rank(role)||!["demotion","suspension","termination"].includes(kind))return json({error:"Only supervisors may request action against lower-ranked staff in their own branch."},403);
    const reason=String(body.reason||"").trim();
    if(!reason)return json({error:"Provide a reason for the personnel action."},400);
    const isHR=["moderation_hr","moderation_asst_head","moderation_head","administration_hr","administration_asst_head","administration_head"].includes(role);
    if(kind==="suspension"&&isHR){
      const hours=Number(body.hours||24);
      if(!Number.isInteger(hours)||hours<1||hours>168)return json({error:"Staff suspension must be between 1 and 168 hours."},400);
      const expires=Date.now()+hours*3600000;
      await env.DB.prepare("INSERT INTO staff_suspensions(user_id,reason,suspended_by,expires_at,created_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET reason=excluded.reason,suspended_by=excluded.suspended_by,expires_at=excluded.expires_at,created_at=excluded.created_at").bind(target.id,reason,user.id,expires,Date.now()).run();
      await audit(env.DB,user,target,"staff_suspension",ownBranch,reason);
      return json({ok:true,action:"suspended",username:target.username,expiresAt:expires});
    }
    await audit(env.DB,user,target,"staff_"+kind+"_request",ownBranch,reason);
    return json({ok:true,action:"request_recorded",username:target.username,request:kind});
  }
  if(url.pathname==="/api/staff/watch"&&method==="POST"){
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    const targetRole=target?await roleFor(target,env):null,ownBranch=branchOf(role),targetBranch=branchOf(targetRole),duration=Number(body.minutes);
    if(!target||!targetRole)return json({error:"Staff account not found."},404);
    const globalAuthority=role==="founder"||role==="head_of_game_direction";
    if(!["moderation_supervisor","moderation_hr","moderation_asst_head","moderation_head","administration_supervisor","administration_hr","administration_asst_head","administration_head",...EXEC_ROLES].includes(role)||(!globalAuthority&&ownBranch!==targetBranch)||rank(targetRole)>=rank(role)||![5,10,30,40].includes(duration))return json({error:"Watch requires a supervisor and a lower-ranked colleague in the same branch; choose 5, 10, 30 or 40 minutes."},403);
    const ms=duration*60000;
    await env.DB.prepare("INSERT INTO staff_watch(user_id,imposed_by,duration_ms,remaining_ms,started_at,paused,reason) VALUES(?,?,?,?,?,0,?) ON CONFLICT(user_id) DO UPDATE SET imposed_by=excluded.imposed_by,duration_ms=excluded.duration_ms,remaining_ms=excluded.remaining_ms,started_at=excluded.started_at,paused=0,reason=excluded.reason").bind(target.id,user.id,ms,ms,Date.now(),String(body.reason||"Supervisory observation").slice(0,500)).run();
    await audit(env.DB,user,target,"surveillance_watch",ownBranch,"Placed on watch for "+duration+" minutes.");
    return json({ok:true,username:target.username,durationMinutes:duration});
  }
  if(url.pathname==="/api/staff/duty"&&method==="POST"){
    const row=await env.DB.prepare("SELECT * FROM staff_watch WHERE user_id=?").bind(user.id).first();
    if(!row)return json({ok:true,watch:null});
    const off=Boolean(body.offDuty),now=Date.now();
    if(off&&!row.paused){const remaining=Math.max(0,row.remaining_ms-(now-row.started_at));await env.DB.prepare("UPDATE staff_watch SET remaining_ms=?,paused=1 WHERE user_id=?").bind(remaining,user.id).run();return json({ok:true,paused:true,remainingMs:remaining});}
    if(!off&&row.paused){await env.DB.prepare("UPDATE staff_watch SET started_at=?,paused=0 WHERE user_id=?").bind(now,user.id).run();return json({ok:true,paused:false,remainingMs:row.remaining_ms});}
    return json({ok:true,paused:Boolean(row.paused),remainingMs:row.remaining_ms});
  }
  if(url.pathname==="/api/staff/chat"&&method==="GET"){
    const channel=String(url.searchParams.get("channel")||"world");
    if(!["world","moderation","administration","executive"].includes(channel)||channel==="executive"&&!isExecutive(role))return json({error:"This staff channel is not available to your rank."},403);
    const rows=await env.DB.prepare("SELECT staff_chat.id,users.username,staff_chat.message,staff_chat.created_at FROM staff_chat JOIN users ON users.id=staff_chat.user_id WHERE channel=? ORDER BY created_at DESC LIMIT 100").bind(channel).all();
    return json({messages:(rows.results||[]).reverse()});
  }
  if(url.pathname==="/api/staff/chat"&&method==="POST"){
    const channel=String(body.channel||"world"),message=String(body.message||"").trim();
    if(!["world","moderation","administration","executive"].includes(channel)||channel==="executive"&&!isExecutive(role))return json({error:"This staff channel is not available to your rank."},403);
    if(!message||message.length>1000)return json({error:"Messages must be 1–1000 characters."},400);
    await env.DB.prepare("INSERT INTO staff_chat(id,channel,user_id,message,created_at) VALUES(?,?,?,?,?)").bind(crypto.randomUUID(),channel,user.id,message,Date.now()).run();
    return json({ok:true});
  }
  if(url.pathname==="/api/staff/punish"&&method==="POST"){
    const ownBranch=branchOf(role),watch=await env.DB.prepare("SELECT remaining_ms,started_at,paused FROM staff_watch WHERE user_id=?").bind(user.id).first();
    if(ownBranch!=="moderation"&&!canResolveFlaggedEvidence(role)||["trainee_moderator"].includes(role)||watchRemainingMs(watch)>0)return json({error:"Your rank or current Surveillance Watch status does not permit player moderation actions."},403);
    const target=await env.DB.prepare("SELECT id,username,email FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    if(!target)return json({error:"Player account not found."},404);
    if(target.id===user.id||await roleFor(target,env))return json({error:"Staff accounts cannot be moderated through player punishment tools."},403);
    const action=String(body.action||""),reason=String(body.reason||"").trim().slice(0,500),now=Date.now();
    if(!["warn","kick","timeout","timeban","ban"].includes(action)||!reason)return json({error:"Choose a valid action and provide a reason."},400);
    if(action==="timeout"||action==="timeban"){
      const duration=Number(action==="timeout"?body.minutes:body.days),max=action==="timeout"?1440:365;
      if(!Number.isInteger(duration)||duration<1||duration>max)return json({error:"Invalid punishment duration."},400);
      const expires=now+duration*(action==="timeout"?60000:86400000);
      await env.DB.prepare("INSERT INTO account_restrictions(user_id,restriction_type,reason,expires_at,created_by,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET restriction_type=excluded.restriction_type,reason=excluded.reason,expires_at=excluded.expires_at,created_by=excluded.created_by,created_at=excluded.created_at").bind(target.id,action,reason,expires,user.id,now).run();
      await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    }else if(action==="ban"){
      await env.DB.prepare("INSERT INTO account_bans(user_id,reason,banned_by,created_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET reason=excluded.reason,banned_by=excluded.banned_by,created_at=excluded.created_at").bind(target.id,reason,user.id,now).run();
      await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    }else if(action==="kick"){
      await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
      await env.DB.prepare("DELETE FROM player_presence WHERE user_id=?").bind(target.id).run();
    }
    await audit(env.DB,user,target,action,ownBranch,reason,body.evidence||"");
    return json({ok:true,action,username:target.username,evidenceMissing:!String(body.evidence||"").trim()});
  }
  if(url.pathname==="/api/staff/logs"&&method==="GET"){
    if(!canSeeLogs(role))return json({error:"Supervisor rank or higher is required to view punishment logs."},403);
    const branch=String(url.searchParams.get("branch")||"");
    if(branch&&!["moderation","administration","executive"].includes(branch))return json({error:"Invalid log section."},400);
    const rows=await env.DB.prepare("SELECT l.id,l.action,l.branch,l.reason,l.evidence,l.review_status,l.reviewed_at,l.created_at,a.username AS actor,t.username AS target FROM staff_audit_logs l JOIN users a ON a.id=l.actor_id LEFT JOIN users t ON t.id=l.target_id WHERE l.action NOT LIKE 'staff_access_%' AND (?='' OR l.branch=?) ORDER BY l.created_at DESC LIMIT 200").bind(branch,branch).all();
    return json({logs:rows.results||[]});
  }
  if(url.pathname==="/api/staff/log"&&method==="POST"){
    if(!isSupervisorPlus(role))return json({error:"Supervisor rank or higher is required to record a formal punishment log."},403);
    const target=await env.DB.prepare("SELECT id,username FROM users WHERE username=? COLLATE NOCASE").bind(String(body.username||"").trim()).first();
    if(!target)return json({error:"Target account not found."},404);
    const action=String(body.action||"").slice(0,40),reason=String(body.reason||"").trim(),evidence=String(body.evidence||"").trim();
    if(!["warn","kick","timeout","timeban","ban","staff_suspension","staff_termination"].includes(action)||!reason)return json({error:"Choose an action and provide a reason."},400);
    const id=crypto.randomUUID();
    await env.DB.prepare("INSERT INTO staff_audit_logs(id,actor_id,target_id,action,branch,reason,evidence,review_status,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,user.id,target.id,action,branchOf(role),reason.slice(0,500),evidence.slice(0,2000),evidenceReviewStatus(action,evidence),Date.now()).run();
    return json({ok:true,logId:id,evidenceMissing:!evidence});
  }
  if(url.pathname==="/api/staff/log/approve"&&method==="POST"){
    if(!isExecutive(role))return json({error:"Only executives may approve punishment logs."},403);
    const log=await env.DB.prepare("SELECT id,branch,review_status FROM staff_audit_logs WHERE id=?").bind(String(body.logId||"")).first();
    if(!log)return json({error:"Log not found."},404);
    if(role==="chief_executive_moderator"&&log.branch==="administration"||role==="chief_executive_administrator"&&log.branch==="moderation")return json({error:"You cannot approve a log belonging to the other staff branch."},403);
    if(log.review_status==="approved")return json({error:"This log has already been approved."},409);
    await env.DB.prepare("UPDATE staff_audit_logs SET review_status='approved',reviewed_by=?,reviewed_at=? WHERE id=?").bind(user.id,Date.now(),log.id).run();
    await audit(env.DB,user,null,"punishment_log_approved",branchOf(role),"Approved "+log.id);
    return json({ok:true});
  }
  if(url.pathname==="/api/staff/appeals"&&method==="GET"){
    if(!isExecutive(role))return json({error:"Only executives may view appeals."},403);
    const rows=await env.DB.prepare("SELECT p.id,p.statement,p.status,p.decision,p.created_at,l.branch,l.action,l.reason,u.username AS appellant FROM staff_appeals p JOIN staff_audit_logs l ON l.id=p.log_id JOIN users u ON u.id=p.appellant_id WHERE p.status='pending' ORDER BY p.created_at ASC LIMIT 100").all();
    return json({appeals:rows.results||[]});
  }
  if(url.pathname==="/api/staff/appeal"&&method==="POST"){
    const logId=String(body.logId||""),statement=String(body.statement||"").trim();
    const log=await env.DB.prepare("SELECT id FROM staff_audit_logs WHERE id=?").bind(logId).first();
    if(!log||!statement||statement.length>2000)return json({error:"Provide a valid punishment log and appeal statement."},400);
    const existing=await env.DB.prepare("SELECT id FROM staff_appeals WHERE log_id=? AND appellant_id=?").bind(logId,user.id).first();
    if(existing)return json({error:"An appeal for this action has already been submitted."},409);
    await env.DB.prepare("INSERT INTO staff_appeals(id,log_id,appellant_id,statement,created_at) VALUES(?,?,?,?,?)").bind(crypto.randomUUID(),logId,user.id,statement,Date.now()).run();
    return json({ok:true});
  }
  if(url.pathname==="/api/staff/appeal/decision"&&method==="POST"){
    if(!isExecutive(role))return json({error:"Only executives may decide appeals."},403);
    const appeal=await env.DB.prepare("SELECT p.id,p.status,l.branch FROM staff_appeals p JOIN staff_audit_logs l ON l.id=p.log_id WHERE p.id=?").bind(String(body.appealId||"")).first();
    if(!appeal||appeal.status!=="pending")return json({error:"Pending appeal not found."},404);
    const own=branchOf(role),appealBranch=appeal.branch;
    if(role==="chief_executive_moderator"&&appealBranch==="administration"||role==="chief_executive_administrator"&&appealBranch==="moderation")return json({error:"You cannot decide an appeal concerning the other staff branch."},403);
    const decision=String(body.decision||"");
    if(!["upheld","overturned"].includes(decision))return json({error:"Choose upheld or overturned."},400);
    await env.DB.prepare("UPDATE staff_appeals SET status='decided',decision=?,decided_by=?,decided_at=? WHERE id=?").bind(decision,user.id,Date.now(),appeal.id).run();
    await audit(env.DB,user,null,"appeal_decided",own,"Appeal "+decision);
    return json({ok:true});
  }
  return json({error:"Unknown staff endpoint."},404);
}
export { routeStaff, canApproveEvidence, canAccessEvidenceCase, ROLE_GROUPS, ROLE_LABELS, canManageRole, canAssignRole, branchOf, rank, readBearerToken, watchRemainingMs, evidenceReviewStatus, canViewPlayerReports, canUpdatePlayerReport, isFounderIdentity, canRequestTermination, canDecidePersonnelCase, canResolveFlaggedEvidence, staffBadgeStatus };
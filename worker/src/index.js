const corsHeaders = (origin, env) => {
  const allowed = (env.ALLOWED_ORIGIN || "https://gc-rpg.grandconcordance.workers.dev").split(",").map(x => x.trim());
  return { "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0], "Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS", "Access-Control-Allow-Headers":"Content-Type,Authorization", "Vary":"Origin" };
};
const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const randomToken = () => b64(crypto.getRandomValues(new Uint8Array(32)));
async function hashToken(token) { return b64(await crypto.subtle.digest("SHA-256",enc.encode(token))); }
async function hashDeletionCode(userId, code) {
  const material = await crypto.subtle.importKey("raw",enc.encode(code),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode("grand-concordance-delete:"+userId),iterations:100000,hash:"SHA-256"},material,256);
  return b64(bits);
}
function constantTimeEqual(a,b) {
  if (typeof a!=="string" || typeof b!=="string" || a.length!==b.length) return false;
  let diff=0;
  for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function passwordHash(password, salt) {
  const material = await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(atob(salt.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),iterations:100000,hash:"SHA-256"},material,256);
  return b64(bits);
}
async function ensureExpansionTables(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS user_roles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL CHECK(role IN ('moderator','player')), granted_by TEXT, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_bans (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, reason TEXT NOT NULL, banned_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS player_presence (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, last_seen INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_restrictions (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, restriction_type TEXT NOT NULL CHECK(restriction_type IN ('timeban','timeout')), reason TEXT NOT NULL, expires_at INTEGER NOT NULL, created_by TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS account_deletion_requests (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS world_event_rooms (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, created_at INTEGER NOT NULL)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS world_event_members (room_id TEXT NOT NULL REFERENCES world_event_rooms(id) ON DELETE CASCADE, event_id TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, joined_at INTEGER NOT NULL, PRIMARY KEY(room_id,user_id), UNIQUE(event_id,user_id))").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS world_event_rooms_event_idx ON world_event_rooms(event_id,created_at)").run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS world_event_members_user_idx ON world_event_members(user_id)").run();
  await env.DB.prepare("CREATE TRIGGER IF NOT EXISTS world_event_room_capacity BEFORE INSERT ON world_event_members BEGIN SELECT CASE WHEN (SELECT COUNT(*) FROM world_event_members WHERE room_id=NEW.room_id)>=10 THEN RAISE(ABORT,'Event server is full') END; END").run();
}
async function accountRole(user, env) {
  if ((user.email || "").toLowerCase() === (env.ADMIN_EMAIL || "").toLowerCase() && env.ADMIN_EMAIL) return "admin";
  const row = await env.DB.prepare("SELECT role FROM user_roles WHERE user_id=?").bind(user.id).first();
  return row?.role || "player";
}
async function staffUser(request, env) {
  const user = await sessionUser(request, env);
  if (!user) return null;
  const role = await accountRole(user, env);
  return role === "admin" || role === "moderator" ? {...user, role} : null;
}
async function sessionUser(request, env) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i,"");
  if (!token) return null;
  const now=Date.now();
  const row = await env.DB.prepare("SELECT users.id, users.username, users.email, users.created_at FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>? AND NOT EXISTS (SELECT 1 FROM account_bans WHERE account_bans.user_id=users.id) AND NOT EXISTS (SELECT 1 FROM account_restrictions ar WHERE ar.user_id=users.id AND ar.expires_at>?)").bind(await hashToken(token),now,now).first();
  return row || null;
}
export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = corsHeaders(origin,env);
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  const url = new URL(request.url);
  try {
   if (url.pathname.startsWith('/api/')) await ensureExpansionTables(env);
   if (url.pathname === "/api/health" && request.method === "GET") return json({ok:true,service:"Grand Concordance account service"},200,headers);
   if (url.pathname === "/api/register" && request.method === "POST") {
    const body = await request.json();
    const username = String(body.username||"").trim();
    const email = String(body.email||"").trim().toLowerCase();
    const password = String(body.password||"");
    if (!/^[A-Za-z0-9_]{3,24}$/.test(username)) return json({error:"Username must be 3–24 characters using letters, numbers, or underscores."},400,headers);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) return json({error:"Enter a valid email address."},400,headers);
    if (password.length<10 || password.length>128) return json({error:"Password must be 10–128 characters."},400,headers);
    const salt = randomToken();
    const digest = await passwordHash(password,salt);
    const id = crypto.randomUUID();
    try {
      await env.DB.prepare("INSERT INTO users (id,username,email,password_hash,password_salt,created_at) VALUES (?,?,?,?,?,?)").bind(id,username,email,digest,salt,Date.now()).run();
    } catch (e) { return json({error:"That username or email is already registered."},409,headers); }
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),id,Date.now()+604800000).run();
    return json({token,user:{id,username,email}},201,headers);
   }
   if (url.pathname === "/api/login" && request.method === "POST") {
    const body = await request.json();
    const email = String(body.email||"").trim().toLowerCase();
    const password = String(body.password||"");
    const user = await env.DB.prepare("SELECT id,username,email,password_hash,password_salt FROM users WHERE email=?").bind(email).first();
    if (!user || await passwordHash(password,user.password_salt) !== user.password_hash) return json({error:"Email or password is incorrect."},401,headers);
    const permanentBan=await env.DB.prepare("SELECT reason FROM account_bans WHERE user_id=?").bind(user.id).first();
    if(permanentBan)return json({error:"This account is banned. Reason: "+permanentBan.reason},403,headers);
    const restriction=await env.DB.prepare("SELECT restriction_type,reason,expires_at FROM account_restrictions WHERE user_id=? AND expires_at>?").bind(user.id,Date.now()).first();
    if(restriction)return json({error:"This account is under a "+restriction.restriction_type+" until "+new Date(restriction.expires_at).toISOString()+". Reason: "+restriction.reason},403,headers);
    const token = randomToken();
    await env.DB.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").bind(await hashToken(token),user.id,Date.now()+604800000).run();
    return json({token,user:{id:user.id,username:user.username,email:user.email}},200,headers);
   }
   if (url.pathname === "/api/me" && request.method === "GET") {
    const user = await sessionUser(request,env);
    return user ? json({user:{...user,role:await accountRole(user,env)}},200,headers) : json({error:"Your session has expired or the account is restricted. Please sign in again."},401,headers);
   }
   if (url.pathname === "/api/profile" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const saved = await env.DB.prepare("SELECT save_json,updated_at FROM player_saves WHERE user_id=?").bind(user.id).first();
    let save = {};
    if (saved?.save_json) {
      try { save = JSON.parse(saved.save_json); } catch (e) { console.error("Invalid saved profile data for account",user.id); }
    }
    const character = save.character || {};
    const stats = save.stats || {};
    const achievements = Array.isArray(save.achievements) ? save.achievements.length : 0;
    return json({
      user:{username:user.username,email:user.email,createdAt:user.created_at,role:await accountRole(user,env)},
      profile:{
        characterName:character.name || user.username,
        rank:Number(character.rank)||null,
        branch:character.branch||"Not selected",
        race:character.race||"Not selected",
        merit:Number(character.merit)||0,
        successfulMissions:Number(character.successfulMissions)||0,
        battles:Number(stats.battles)||0,
        wins:Number(stats.wins)||0,
        discoveredLocations:Array.isArray(save.discovered)?save.discovered.length:0,
        achievements
      },
      save:{exists:Boolean(saved),updatedAt:saved?.updated_at||null}
    },200,headers);
   }
   if (url.pathname === "/api/account/reset" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM player_saves WHERE user_id=?").bind(user.id),
      env.DB.prepare("DELETE FROM account_deletion_requests WHERE user_id=?").bind(user.id)
    ]);
    return json({ok:true,characterCreationRequired:true,resetAt:Date.now()},200,headers);
   }
   if (url.pathname === "/api/account/delete/request" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    if (!env.RESEND_API_KEY || !env.MAIL_FROM) return json({error:"Email verification is not configured yet. The administrator must add the email service credentials before account deletion can be enabled."},503,headers);
    const recent = await env.DB.prepare("SELECT created_at FROM account_deletion_requests WHERE user_id=?").bind(user.id).first();
    if (recent && Date.now()-recent.created_at<60000) return json({error:"Please wait one minute before requesting another verification email."},429,headers);
    const bytes=crypto.getRandomValues(new Uint8Array(4));
    const code=String(((bytes[0]<<24)|(bytes[1]<<16)|(bytes[2]<<8)|bytes[3])>>>0).slice(0,8).padStart(8,"0");
    const codeHash=await hashDeletionCode(user.id,code);
    const now=Date.now();
    await env.DB.prepare("INSERT INTO account_deletion_requests (user_id,code_hash,expires_at,attempts,created_at) VALUES (?,?,?,0,?) ON CONFLICT(user_id) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0,created_at=excluded.created_at").bind(user.id,codeHash,now+15*60*1000,now).run();
    const mail=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+env.RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:env.MAIL_FROM,to:[user.email],subject:"Verify your Grand Concordance account deletion",text:"You requested deletion of your Grand Concordance account. Your verification code is "+code+". It expires in 15 minutes. If you did not request this, ignore this email.",html:"<p>You requested deletion of your <strong>Grand Concordance</strong> account.</p><p>Your verification code is:</p><p style='font-size:28px;font-weight:bold;letter-spacing:6px'>"+code+"</p><p>This code expires in 15 minutes. If you did not request this, ignore this email.</p>"})});
    if (!mail.ok) {
      await env.DB.prepare("DELETE FROM account_deletion_requests WHERE user_id=?").bind(user.id).run();
      console.error("Deletion verification email failed:",await mail.text());
      return json({error:"The verification email could not be sent. Please try again later."},502,headers);
    }
    return json({ok:true,message:"A verification code has been sent to your account email address."},200,headers);
   }
   if (url.pathname === "/api/account/delete/verify" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body=await request.json();
    const code=String(body.code||"").trim();
    if (!/^\d{8}$/.test(code)) return json({error:"Enter the eight-digit verification code."},400,headers);
    const challenge=await env.DB.prepare("SELECT code_hash,expires_at,attempts FROM account_deletion_requests WHERE user_id=?").bind(user.id).first();
    if (!challenge || challenge.expires_at<Date.now()) {
      await env.DB.prepare("DELETE FROM account_deletion_requests WHERE user_id=?").bind(user.id).run();
      return json({error:"That verification code has expired. Request a new one."},400,headers);
    }
    if (challenge.attempts>=5) return json({error:"Too many incorrect attempts. Request a new verification email."},429,headers);
    const submitted=await hashDeletionCode(user.id,code);
    if (!constantTimeEqual(submitted,challenge.code_hash)) {
      await env.DB.prepare("UPDATE account_deletion_requests SET attempts=attempts+1 WHERE user_id=?").bind(user.id).run();
      return json({error:"That verification code is incorrect."},400,headers);
    }
    await env.DB.prepare("DELETE FROM users WHERE id=?").bind(user.id).run();
    return json({ok:true,deleted:true},200,headers);
   }
   if (url.pathname === "/api/leaderboards" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const rows = await env.DB.prepare("SELECT users.id,users.username,player_saves.save_json FROM users JOIN player_saves ON player_saves.user_id=users.id").all();
    const players=(rows.results||[]).map(row=>{
      let save={};try{save=JSON.parse(row.save_json)||{}}catch(e){}
      const c=save.character||{},s=save.stats||{},ach=Object.values(save.achievements||{}).filter(a=>Number(a?.level)>0||Number(a?.prestige)>0).length;
      if(!c.characterCreated||!String(c.name||"").trim())return null;
      const power=Math.max(0,Math.round((Number(c.rank)||0)*1000+(Number(s.wins)||0)*25+(Number(c.successfulMissions)||0)*40+(Array.isArray(save.discovered)?save.discovered.length:0)*100+ach*20+(Array.isArray(save.secretCompleted)?save.secretCompleted.length:0)*75+(Number(save.endgameDispatchCount)||0)*50));
      return {id:row.id,username:row.username,branch:String(c.branch||"Unassigned"),rank:Number(c.rank)||0,power};
    }).filter(Boolean).sort((a,b)=>b.power-a.power||b.rank-a.rank||a.username.localeCompare(b.username));
    const current=players.find(x=>x.id===user.id);
    const branchPlayers=current?players.filter(x=>x.branch===current.branch):[];
    const worldRank=current?players.findIndex(x=>x.id===user.id)+1:null;
    const branchRank=current?branchPlayers.findIndex(x=>x.id===user.id)+1:null;
    const visible=players.slice(0,100).map((p,i)=>{const {id,...publicPlayer}=p;return {...publicPlayer,worldRank:i+1,branchRank:players.filter(x=>x.branch===p.branch).findIndex(x=>x.id===p.id)+1,isCurrentUser:p.id===user.id}});
    if(current&&worldRank>100){const {id,...publicPlayer}=current;visible.push({...publicPlayer,worldRank,branchRank,isCurrentUser:true})}
    const worldLeaders=visible.slice(0,20);
    const branchLeaders=branchPlayers.slice(0,20).map((p,i)=>{const {id,...publicPlayer}=p;return {...publicPlayer,branchRank:i+1,worldRank:players.findIndex(x=>x.id===p.id)+1,isCurrentUser:p.id===user.id}});
    return json({players:visible,worldLeaders,branchLeaders,totalPlayers:players.length,currentUser:current?{worldRank,branchRank,power:current.power}:null},200,headers);
   }
   if (url.pathname === "/api/world-events" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const rows=await env.DB.prepare("SELECT world_event_rooms.id,world_event_rooms.event_id,world_event_rooms.created_at,COUNT(world_event_members.user_id) AS player_count FROM world_event_members JOIN world_event_rooms ON world_event_rooms.id=world_event_members.room_id WHERE world_event_members.user_id=? GROUP BY world_event_rooms.id").bind(user.id).all();
    const rooms=[];
    for(const room of rows.results||[]){
      const members=await env.DB.prepare("SELECT users.username FROM world_event_members JOIN users ON users.id=world_event_members.user_id WHERE world_event_members.room_id=? ORDER BY world_event_members.joined_at").bind(room.id).all();
      rooms.push({eventId:room.event_id,roomId:room.id,playerCount:room.player_count,players:(members.results||[]).map(x=>x.username)});
    }
    return json({rooms},200,headers);
   }
   if (url.pathname === "/api/world-events/join" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body=await request.json(),eventId=String(body.eventId||"");
    const [eventSlug,eventYear]=eventId.split("-");
    const yearNumber=Number(eventYear),currentYear=new Date().getUTCFullYear();
    if(!/^[a-z][a-z0-9_]{0,30}$/i.test(eventSlug||"")||!/^\d{4}$/.test(eventYear||"")||yearNumber<currentYear-1||yearNumber>currentYear+1)return json({error:"Invalid event identifier."},400,headers);
    const existing=await env.DB.prepare("SELECT room_id FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
    if(existing){
      const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM world_event_members WHERE room_id=?").bind(existing.room_id).first();
      return json({ok:true,roomId:existing.room_id,playerCount:count?.n||1},200,headers);
    }
    const candidates=await env.DB.prepare("SELECT id FROM world_event_rooms WHERE event_id=? ORDER BY created_at ASC LIMIT 100").bind(eventId).all();
    let roomId=null;
    for(const room of candidates.results||[]){
      try{
        const result=await env.DB.prepare("INSERT INTO world_event_members (room_id,event_id,user_id,joined_at) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM world_event_members WHERE room_id=?)<10").bind(room.id,eventId,user.id,Date.now(),room.id).run();
        if(Number(result.meta?.changes)>0){roomId=room.id;break}
      }catch(e){if(!String(e?.message||"").includes("full"))throw e}
    }
    if(!roomId){
      roomId=crypto.randomUUID();
      await env.DB.batch([
        env.DB.prepare("INSERT INTO world_event_rooms (id,event_id,created_at) VALUES (?,?,?)").bind(roomId,eventId,Date.now()),
        env.DB.prepare("INSERT INTO world_event_members (room_id,event_id,user_id,joined_at) VALUES (?,?,?,?)").bind(roomId,eventId,user.id,Date.now())
      ]);
    }
    const count=await env.DB.prepare("SELECT COUNT(*) AS n FROM world_event_members WHERE room_id=?").bind(roomId).first();
    return json({ok:true,roomId,playerCount:count?.n||1,capacity:10},200,headers);
   }
   if (url.pathname === "/api/world-events/leave" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body=await request.json(),eventId=String(body.eventId||"");
    if(!/^[A-Za-z0-9_-]{1,48}$/.test(eventId))return json({error:"Invalid event identifier."},400,headers);
    const room=await env.DB.prepare("SELECT room_id FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
    if(room){
      await env.DB.prepare("DELETE FROM world_event_members WHERE event_id=? AND user_id=?").bind(eventId,user.id).run();
      await env.DB.prepare("DELETE FROM world_event_rooms WHERE id=? AND NOT EXISTS (SELECT 1 FROM world_event_members WHERE room_id=?)").bind(room.room_id,room.room_id).run();
    }
    return json({ok:true,left:Boolean(room)},200,headers);
   }
   if (url.pathname === "/api/presence" && request.method === "POST") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const now = Date.now();
    await env.DB.prepare("INSERT INTO player_presence (user_id,last_seen) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET last_seen=excluded.last_seen").bind(user.id,now).run();
    return json({ok:true,lastSeen:now},200,headers);
   }
   if (url.pathname === "/api/admin/users" && request.method === "GET") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const rows = await env.DB.prepare("SELECT users.username, users.email, users.created_at, COALESCE(user_roles.role,'player') AS stored_role, player_presence.last_seen, account_bans.reason AS ban_reason, account_restrictions.restriction_type, account_restrictions.reason AS restriction_reason, account_restrictions.expires_at FROM users LEFT JOIN user_roles ON user_roles.user_id=users.id LEFT JOIN player_presence ON player_presence.user_id=users.id LEFT JOIN account_bans ON account_bans.user_id=users.id LEFT JOIN account_restrictions ON account_restrictions.user_id=users.id ORDER BY users.created_at DESC LIMIT 200").all();
    const now=Date.now();
    const users = (rows.results || []).map(row => ({username:row.username,createdAt:row.created_at,role:(row.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase() && env.ADMIN_EMAIL ? "admin" : row.stored_role,lastSeen:row.last_seen||null,banned:Boolean(row.ban_reason),banReason:row.ban_reason||null,restriction:row.expires_at>now?row.restriction_type:null,restrictionReason:row.expires_at>now?row.restriction_reason:null,restrictionExpiresAt:row.expires_at>now?row.expires_at:null,active:Boolean(row.last_seen && now-row.last_seen<1800000)}));
    return json({users},200,headers);
   }
   if (url.pathname === "/api/admin/role" && request.method === "POST") {
    const actor = await sessionUser(request,env);
    if (!actor || await accountRole(actor,env) !== "admin") return json({error:"Only the administrator can assign moderator roles."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const role = String(body.role||"");
    if (!username || !["moderator","player"].includes(role)) return json({error:"Provide a username and role of moderator or player."},400,headers);
    const target = await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    if ((target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()) return json({error:"The administrator role cannot be changed."},403,headers);
    if (role === "moderator") await env.DB.prepare("INSERT INTO user_roles (user_id,role,granted_by,created_at) VALUES (?,'moderator',?,?) ON CONFLICT(user_id) DO UPDATE SET role='moderator',granted_by=excluded.granted_by,created_at=excluded.created_at").bind(target.id,actor.id,Date.now()).run();
    else await env.DB.prepare("DELETE FROM user_roles WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,role},200,headers);
   }
   if (url.pathname === "/api/admin/ban" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const reason = String(body.reason||"Violation of game rules").trim().slice(0,500);
    const target = await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    const targetRole = await accountRole(target,env);
    if (target.id===actor.id || (target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase() || (actor.role === "moderator" && targetRole !== "player")) return json({error:"You cannot moderate this account."},403,headers);
    await env.DB.prepare("INSERT INTO account_bans (user_id,reason,banned_by,created_at) VALUES (?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET reason=excluded.reason,banned_by=excluded.banned_by,created_at=excluded.created_at").bind(target.id,reason,actor.id,Date.now()).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username},200,headers);
   }
   if (url.pathname === "/api/admin/kick" && request.method === "POST") {
    const actor = await staffUser(request,env);
    if (!actor) return json({error:"Staff permission required."},403,headers);
    const body=await request.json(),username=String(body.username||"").trim();
    const target=await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if(!target)return json({error:"Player not found."},404,headers);
    const targetRole=await accountRole(target,env);
    if(target.id===actor.id||(target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()||(actor.role==="moderator"&&targetRole!=="player"))return json({error:"You cannot moderate this account."},403,headers);
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    await env.DB.prepare("DELETE FROM player_presence WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,action:"kick"},200,headers);
   }
   if ((url.pathname === "/api/admin/timeban" || url.pathname === "/api/admin/timeout") && request.method === "POST") {
    const actor=await staffUser(request,env);
    if(!actor)return json({error:"Staff permission required."},403,headers);
    const body=await request.json(),username=String(body.username||"").trim();
    const reason=String(body.reason||"Violation of game rules").trim().slice(0,500);
    const target=await env.DB.prepare("SELECT id,email FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if(!target)return json({error:"Player not found."},404,headers);
    const targetRole=await accountRole(target,env);
    if(target.id===actor.id||(target.email||"").toLowerCase()===(env.ADMIN_EMAIL||"").toLowerCase()||(actor.role==="moderator"&&targetRole!=="player"))return json({error:"You cannot moderate this account."},403,headers);
    const isTimeban=url.pathname.endsWith("/timeban");
    const duration=isTimeban?Number(body.days):Number(body.minutes);
    const max=isTimeban?365:1440;
    if(!Number.isInteger(duration)||duration<1||duration>max)return json({error:isTimeban?"Timeban duration must be 1–365 days.":"Timeout duration must be 1–1440 minutes."},400,headers);
    const now=Date.now(),expires=now+duration*(isTimeban?86400000:60000),type=isTimeban?"timeban":"timeout";
    await env.DB.prepare("INSERT INTO account_restrictions (user_id,restriction_type,reason,expires_at,created_by,created_at) VALUES (?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET restriction_type=excluded.restriction_type,reason=excluded.reason,expires_at=excluded.expires_at,created_by=excluded.created_by,created_at=excluded.created_at").bind(target.id,type,reason,expires,actor.id,now).run();
    await env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(target.id).run();
    return json({ok:true,username,action:type,expiresAt:expires},200,headers);
   }
   if (url.pathname === "/api/admin/unban" && request.method === "POST") {
    const actor = await sessionUser(request,env);
    if (!actor || await accountRole(actor,env)!=="admin") return json({error:"Only the administrator can remove account restrictions."},403,headers);
    const body = await request.json();
    const username = String(body.username||"").trim();
    const target = await env.DB.prepare("SELECT id FROM users WHERE username=? COLLATE NOCASE").bind(username).first();
    if (!target) return json({error:"Player not found."},404,headers);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM account_bans WHERE user_id=?").bind(target.id),
      env.DB.prepare("DELETE FROM account_restrictions WHERE user_id=?").bind(target.id)
    ]);
    return json({ok:true,username},200,headers);
   }
   if (url.pathname === "/api/save" && request.method === "GET") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const row = await env.DB.prepare("SELECT save_json, updated_at FROM player_saves WHERE user_id=?").bind(user.id).first();
    return json({save:row ? JSON.parse(row.save_json) : null,updatedAt:row ? row.updated_at : null},200,headers);
   }
   if (url.pathname === "/api/save" && request.method === "PUT") {
    const user = await sessionUser(request,env);
    if (!user) return json({error:"Please sign in again."},401,headers);
    const body = await request.json();
    if (!body || !body.save || typeof body.save !== "object" || Array.isArray(body.save)) return json({error:"Invalid save data."},400,headers);
    const saveJson = JSON.stringify(body.save);
    if (saveJson.length > 250000) return json({error:"Save data is too large."},413,headers);
    const character = body.save.character || {};
    if (character.rank !== undefined && (!Number.isInteger(Number(character.rank)) || Number(character.rank)<1 || Number(character.rank)>50)) return json({error:"Invalid rank value."},400,headers);
    if (character.merit !== undefined && (!Number.isFinite(Number(character.merit)) || Number(character.merit)<0 || Number(character.merit)>1000000)) return json({error:"Invalid Merit Marks value."},400,headers);
    if (Array.isArray(body.save.inventory) && body.save.inventory.length>500) return json({error:"Inventory limit exceeded."},400,headers);
    if (Array.isArray(body.save.completed) && body.save.completed.length>1000) return json({error:"Mission record limit exceeded."},400,headers);
    const now = Date.now();
    await env.DB.prepare("INSERT INTO player_saves (user_id,save_json,updated_at) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET save_json=excluded.save_json, updated_at=excluded.updated_at").bind(user.id,saveJson,now).run();
    return json({ok:true,updatedAt:now},200,headers);
   }
   if (url.pathname === "/api/logout" && request.method === "POST") {
    const token = (request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
    if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await hashToken(token)).run();
    return json({ok:true},200,headers);
   }
   if (url.pathname.startsWith("/api/")) return json({error:"Not found."},404,headers);
   return env.ASSETS.fetch(request);
  } catch (error) {
   console.error("Grand Concordance API error:", error?.stack || error?.message || String(error));
   return json({error:"The account service encountered a server error."},500,headers);
  }
 }
};
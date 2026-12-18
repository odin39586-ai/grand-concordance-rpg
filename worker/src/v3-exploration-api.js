import { getV3Discoveries, buildV3ExplorerCodex, validateV3DiscoveryEvidence } from "./v3-exploration.js";
import { getV3ArchaeologySites, getV3ExplorationRoutes, validateV3ArchaeologyPuzzle } from "./v3-archaeology.js";

const json = (data, status, headers) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});
const currentRealmFor = async (env, userId) => {
  const row = await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
  return row?.realm_id || null;
};
const missionForRealm = async (env,userId,realm) => env.DB.prepare(
  "SELECT mission_id,claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id LIKE ? ORDER BY claimed_at DESC LIMIT 1"
).bind(userId,realm+"-%").first();
const parseRows = result => result?.results || [];

export async function handleV3Exploration(request, env, url, user, headers) {
  const path = url.pathname;
  if (!["/api/v3/exploration","/api/v3/exploration/field","/api/v3/exploration/puzzle","/api/v3/exploration/camp"].includes(path)) return null;

  if (request.method === "GET" && path === "/api/v3/exploration") {
    const currentRealm = await currentRealmFor(env, user.id);
    const [rows, identity] = await Promise.all([
      env.DB.prepare("SELECT discovery_id,realm_id,discovered_at,evidence_hash FROM v3_codex_discoveries WHERE user_id=? ORDER BY discovered_at,discovery_id").bind(user.id).all(),
      env.DB.prepare("SELECT campaign,branch FROM v3_player_identity WHERE user_id=?").bind(user.id).first()
    ]);
    return json({ok:true,currentRealm,identity:identity||null,codex:buildV3ExplorerCodex(parseRows(rows))},200,headers);
  }

  if (request.method === "GET" && path === "/api/v3/exploration/field") {
    const currentRealm = await currentRealmFor(env,user.id);
    if (!currentRealm) return json({error:"Your current realm could not be determined."},409,headers);
    const [records,camps] = await Promise.all([
      env.DB.prepare("SELECT site_id FROM v3_archaeology_records WHERE user_id=?").bind(user.id).all(),
      env.DB.prepare("SELECT realm_id,level,created_at,updated_at FROM v3_field_camps WHERE user_id=? ORDER BY realm_id").bind(user.id).all()
    ]);
    const discovered = parseRows(records).map(row=>row.site_id);
    const campRows = parseRows(camps);
    const sites = getV3ArchaeologySites(currentRealm,discovered);
    return json({
      ok:true,currentRealm,sites,routes:getV3ExplorationRoutes(currentRealm),
      fieldCamps:campRows,campInCurrentRealm:campRows.find(camp=>camp.realm_id===currentRealm)||null,
      archaeology:{discovered:discovered.length,total:14}
    },200,headers);
  }

  if (request.method === "POST" && path === "/api/v3/exploration/puzzle") {
    const body = await request.json().catch(()=>({}));
    const siteId = String(body?.siteId||"");
    const currentRealm = await currentRealmFor(env,user.id);
    const mission = currentRealm ? await missionForRealm(env,user.id,currentRealm) : null;
    if (!mission) return json({error:"Complete a verified mission in this realm before excavating its hidden site."},403,headers);
    const validation = validateV3ArchaeologyPuzzle({siteId,realm:currentRealm,answer:body?.answer});
    if (!validation.ok) return json({error:validation.error},validation.status,headers);
    const existing = await env.DB.prepare("SELECT site_id FROM v3_archaeology_records WHERE user_id=? AND site_id=?").bind(user.id,siteId).first();
    if (existing) return json({error:"This site is already recorded in your codex."},409,headers);
    const now=Date.now(),site=validation.site;
    const proofBytes=new TextEncoder().encode([user.id,site.id,mission.mission_id,mission.claimed_at].join(":"));
    const digest=await crypto.subtle.digest("SHA-256",proofBytes);
    const proofHash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
    await env.DB.prepare("INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)").bind(user.id,now).run();
    const claimId="archaeology:"+user.id+":"+site.id;
    const batch=await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO v3_archaeology_records(user_id,site_id,realm_id,discovered_at,proof_hash) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=? AND claimed_at=?)").bind(user.id,site.id,site.realm,now,proofHash,user.id,site.realm,user.id,mission.mission_id,mission.claimed_at),
      env.DB.prepare("INSERT OR IGNORE INTO v3_skill_point_claims(id,user_id,point_pool,milestone,source_id,points,created_at) SELECT ?,?,'world','archaeology',?,1,? WHERE changes()=1 AND EXISTS(SELECT 1 FROM v3_archaeology_records WHERE user_id=? AND site_id=?)").bind(claimId,user.id,site.id,now,user.id,site.id),
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood+?,stone=stone+?,essence=essence+?,updated_at=? WHERE user_id=? AND changes()=1").bind(site.reward.wood,site.reward.stone,site.reward.essence,now,user.id),
      env.DB.prepare("UPDATE v3_skill_wallets SET world_points=world_points+1,updated_at=? WHERE user_id=? AND changes()=1").bind(now,user.id)
    ]);
    if (!batch[0]?.meta?.changes) return json({error:"The site evidence changed or this discovery was already claimed. Refresh your field journal."},409,headers);
    const [wallet,resources]=await Promise.all([
      env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first(),
      env.DB.prepare("SELECT wood,stone,essence FROM v2_world_resources WHERE user_id=?").bind(user.id).first()
    ]);
    return json({ok:true,site:{id:site.id,realm:site.realm},reward:site.reward,worldSkillPointAwarded:Boolean(batch[1]?.meta?.changes),skillWallet:wallet,resources},201,headers);
  }

  if (request.method === "POST" && path === "/api/v3/exploration/camp") {
    const body=await request.json().catch(()=>({}));
    const operation=String(body?.operation||"establish");
    const realm=await currentRealmFor(env,user.id);
    if (!realm) return json({error:"Travel to a realm before establishing a field camp."},409,headers);
    const existing=await env.DB.prepare("SELECT level FROM v3_field_camps WHERE user_id=? AND realm_id=?").bind(user.id,realm).first();
    const level=Number(existing?.level)||0;
    if (operation==="establish" && level>0) return json({error:"A field camp already exists in this realm."},409,headers);
    if (operation==="upgrade" && (level<1||level>=3)) return json({error:"Only an existing camp below level 3 can be upgraded."},409,headers);
    if (!["establish","upgrade"].includes(operation)) return json({error:"Choose establish or upgrade."},400,headers);
    const cost=operation==="establish"?{wood:15,stone:10}:{wood:10*level,stone:12*level};
    const now=Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
    const resourceGuard=operation==="establish"
      ? " AND NOT EXISTS(SELECT 1 FROM v3_field_camps WHERE user_id=? AND realm_id=?)"
      : " AND EXISTS(SELECT 1 FROM v3_field_camps WHERE user_id=? AND realm_id=? AND level=?)";
    const resourceArgs=operation==="establish"
      ? [cost.wood,cost.stone,now,user.id,cost.wood,cost.stone,user.id,realm]
      : [cost.wood,cost.stone,now,user.id,cost.wood,cost.stone,user.id,realm,level];
    const batch=await env.DB.batch([
      env.DB.prepare("UPDATE v2_world_resources SET wood=wood-?,stone=stone-?,updated_at=? WHERE user_id=? AND wood>=? AND stone>=?"+resourceGuard).bind(...resourceArgs),
      operation==="establish"
        ? env.DB.prepare("INSERT OR IGNORE INTO v3_field_camps(user_id,realm_id,level,created_at,updated_at) SELECT ?,?,1,?,? WHERE changes()=1").bind(user.id,realm,now,now)
        : env.DB.prepare("UPDATE v3_field_camps SET level=level+1,updated_at=? WHERE user_id=? AND realm_id=? AND level=? AND changes()=1").bind(now,user.id,realm,level)
    ]);
    if (!batch[0]?.meta?.changes) return json({error:"Not enough wood or stone to establish or improve this camp."},409,headers);
    if (!batch[1]?.meta?.changes) return json({error:"The camp changed in another session. Refresh and try again."},409,headers);
    const camp=await env.DB.prepare("SELECT realm_id,level,created_at,updated_at FROM v3_field_camps WHERE user_id=? AND realm_id=?").bind(user.id,realm).first();
    return json({ok:true,camp,cost},201,headers);
  }

  if (request.method === "POST" && path === "/api/v3/exploration") {
    const body = await request.json().catch(() => ({}));
    const discoveryId = String(body?.discoveryId || "");
    const entry = getV3Discoveries().find(item => item.id === discoveryId);
    if (!entry) return json({error:"Unknown discovery."},404,headers);
    const currentRealm = await currentRealmFor(env,user.id);
    const existing = await env.DB.prepare("SELECT discovery_id FROM v3_codex_discoveries WHERE user_id=? AND discovery_id=?").bind(user.id,discoveryId).first();
    if (existing) return json({error:"This discovery has already been recorded."},409,headers);
    const mission = await missionForRealm(env,user.id,entry.realm);
    const proof = validateV3DiscoveryEvidence({discoveryId,currentRealm,completedMissionIds:mission?[mission.mission_id]:[],alreadyDiscovered:false});
    if (!proof.ok) return json({error:proof.error},proof.status,headers);
    const now=Date.now(),evidenceHash=await hashEvidence(user.id,discoveryId,mission.mission_id,mission.claimed_at);
    const claimId="realm-discovery:"+user.id+":"+discoveryId;
    const batch=await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO v3_codex_discoveries(user_id,discovery_id,realm_id,discovered_at,evidence_hash) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=? AND claimed_at=?)").bind(user.id,discoveryId,entry.realm,now,evidenceHash,user.id,entry.realm,user.id,mission.mission_id,mission.claimed_at),
      env.DB.prepare("INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)").bind(user.id,now),
      env.DB.prepare("INSERT OR IGNORE INTO v3_skill_point_claims(id,user_id,point_pool,milestone,source_id,points,created_at) SELECT ?,?,'world','realmDiscovery',?,1,? WHERE EXISTS(SELECT 1 FROM v3_codex_discoveries WHERE user_id=? AND discovery_id=?)").bind(claimId,user.id,discoveryId,now,user.id,discoveryId),
      env.DB.prepare("UPDATE v3_skill_wallets SET world_points=world_points+1,updated_at=? WHERE user_id=? AND changes()=1").bind(now,user.id)
    ]);
    if (!batch[0]?.meta?.changes) return json({error:"The discovery evidence changed or was already claimed. Refresh your codex."},409,headers);
    const wallet=await env.DB.prepare("SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?").bind(user.id).first();
    return json({ok:true,discovery:{id:entry.id,realm:entry.realm,type:entry.type,discoveredAt:now},worldSkillPointAwarded:Boolean(batch[2]?.meta?.changes),skillWallet:wallet?{personalPoints:Number(wallet.personal_points)||0,worldPoints:Number(wallet.world_points)||0}:null},201,headers);
  }
  return json({error:"Method not allowed."},405,headers);
}

async function hashEvidence(userId,discoveryId,missionId,claimedAt) {
  const bytes=new TextEncoder().encode([userId,discoveryId,missionId,claimedAt].join(":"));
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
}

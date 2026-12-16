import { getV3SeasonUtc, getV3NamedEventSchedule, validateV3NamedEventWindow, validateV3EventRewardClaim } from "./v3-events.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
async function currentRealm(env,userId){const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();return row?.realm_id||"aether";}
async function verifiedEventVictory(env,userId,missionId,realmId){
 if(!missionId.startsWith(realmId+"-"))return false;
 const [claim,reports]=await Promise.all([
  env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(userId,missionId).first(),
  env.DB.prepare("SELECT report_json FROM v3_battle_reports WHERE user_id=? AND outcome='victory' AND report_json LIKE ? ORDER BY created_at DESC LIMIT 5").bind(userId,'%\"missionId\":\"'+missionId+'\"%').all()
 ]);
 if(!claim)return false;
 return (reports.results||[]).some(row=>{
  const report=parse(row.report_json);
  return report.missionId===missionId&&report.realm===realmId&&Array.isArray(report.enemies)&&report.enemies.includes("Realm guardian")&&Array.isArray(report.objectives)&&report.objectives.includes("Defeat patrols and guardian");
 });
}
async function seedSchedule(env,now){
 const year=new Date(now).getUTCFullYear();
 const events=[...getV3NamedEventSchedule(year),...getV3NamedEventSchedule(year+1)];
 await env.DB.batch(events.map(event=>env.DB.prepare("INSERT OR IGNORE INTO v3_named_events(event_id,title,starts_at,ends_at,config_json,created_at) VALUES(?,?,?,?,?,?)").bind(event.id,event.title,event.startsAt,event.endsAt,JSON.stringify({realm:event.realm,missionId:event.missionId,reward:event.reward}),now)));
}
export async function handleV3Events(request,env,url,user,headers){
 if(url.pathname!=="/api/v3/events"&&url.pathname!=="/api/v3/events/claim")return null;
 const now=Date.now();
 if(request.method==="GET"&&url.pathname==="/api/v3/events"){
  await seedSchedule(env,now);
  const [realm,rows,claims]=await Promise.all([
   currentRealm(env,user.id),
   env.DB.prepare("SELECT event_id,title,starts_at,ends_at,config_json FROM v3_named_events WHERE ends_at>? AND starts_at<? ORDER BY starts_at").bind(now-30*86400000,now+400*86400000).all(),
   env.DB.prepare("SELECT event_id,reward_id,claimed_at FROM v3_event_claims WHERE user_id=?").bind(user.id).all()
  ]);
  const claimed=new Set((claims.results||[]).map(item=>item.event_id+":"+item.reward_id));
  const events=(rows.results||[]).map(row=>{
   const config=parse(row.config_json),event={id:row.event_id,title:row.title,startsAt:Number(row.starts_at),endsAt:Number(row.ends_at)};
   const window=validateV3NamedEventWindow(event,now);
   return {...event,...window,realm:config.realm,missionId:config.missionId,reward:config.reward,claimed:claimed.has(row.event_id+":"+String(config.reward?.id||"seasonal-token")),eligibleRealm:realm===config.realm};
  });
  return json({ok:true,season:getV3SeasonUtc(new Date(now)),currentRealm:realm,events},200,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/events/claim"){
  const body=await request.json().catch(()=>({}));
  const eventId=String(body?.eventId||""),requestId=String(body?.requestId||"");
  if(!eventId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose a named event and provide a unique claim request ID."},400,headers);
  const priorRequest=await env.DB.prepare("SELECT event_id,reward_id,claimed_at FROM v3_event_claims WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
  if(priorRequest)return json({ok:true,alreadyClaimed:true,eventId:priorRequest.event_id,rewardId:priorRequest.reward_id,claimedAt:Number(priorRequest.claimed_at)},200,headers);
  const row=await env.DB.prepare("SELECT event_id,title,starts_at,ends_at,config_json FROM v3_named_events WHERE event_id=?").bind(eventId).first();
  if(!row)return json({error:"That named event does not exist."},404,headers);
  const config=parse(row.config_json),event={id:row.event_id,title:row.title,startsAt:Number(row.starts_at),endsAt:Number(row.ends_at)};
  const realm=await currentRealm(env,user.id),reward=config.reward||{id:"seasonal-token",quantity:1,gold:0};
  const already=await env.DB.prepare("SELECT event_id FROM v3_event_claims WHERE user_id=? AND event_id=? AND reward_id=?").bind(user.id,eventId,reward.id).first();
  const eligibilityVerified=realm===config.realm&&await verifiedEventVictory(env,user.id,String(config.missionId||""),realm);
  const validation=validateV3EventRewardClaim({event,now,alreadyClaimed:Boolean(already),eligibilityVerified,requestId});
  if(!validation.ok)return json({error:validation.error,requiredRealm:config.realm,requiredMission:config.missionId},409,headers);
  const claimedAt=Date.now(),quantity=Math.max(1,Math.min(100,Math.floor(Number(reward.quantity)||1))),gold=Math.max(0,Math.min(100000,Math.floor(Number(reward.gold)||0)));
  const batch=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_event_claims(user_id,event_id,reward_id,request_id,claimed_at) VALUES(?,?,?,?,?)").bind(user.id,eventId,reward.id,requestId,claimedAt),
   env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?, 'seasonal-token','common',?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,quantity,claimedAt),
   env.DB.prepare("INSERT INTO v3_player_wallets(user_id,gold,updated_at) SELECT ?,?,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET gold=gold+excluded.gold,updated_at=excluded.updated_at").bind(user.id,gold,claimedAt)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The event reward could not be committed. Refresh and check your event inventory."},409,headers);
  return json({ok:true,eventId,reward:{materialId:"seasonal-token",quantity,gold},claimedAt},201,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}

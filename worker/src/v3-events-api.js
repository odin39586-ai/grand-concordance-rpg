import { getV3SeasonUtc, getV3NamedEventSchedule, V3_EVENT_ACTIVITIES, validateV3NamedEventWindow, validateV3EventRewardClaim, validateV3InvasionContribution, advanceV3Invasion } from "./v3-events.js";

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
 const statements=events.flatMap(event=>[
  env.DB.prepare("INSERT OR IGNORE INTO v3_named_events(event_id,title,starts_at,ends_at,config_json,created_at) VALUES(?,?,?,?,?,?)").bind(event.id,event.title,event.startsAt,event.endsAt,JSON.stringify({realm:event.realm,missionId:event.missionId,reward:event.reward,spectacle:event.spectacle}),now),
  env.DB.prepare("INSERT OR IGNORE INTO v3_event_spectacles(event_id,boss_id,boss_name,realm_id,max_health,health,phase,status,started_at) VALUES(?,?,?,?,?, ?,1,'active',?)").bind(event.id,event.spectacle.bossId,event.spectacle.bossName,event.realm,event.spectacle.startingHealth,event.spectacle.startingHealth,event.startsAt),
  env.DB.prepare("INSERT OR IGNORE INTO v3_realm_invasions(event_id,realm_id,title,phase,phase_progress,status,starts_at,ends_at,updated_at) VALUES(?,?,?,1,0,'scheduled',?,?,?)").bind(event.id,event.realm,event.title+" — Realm Invasion",event.startsAt,event.endsAt,now)
 ]);
 await env.DB.batch(statements);
}
export async function handleV3Events(request,env,url,user,headers){
 if(!["/api/v3/events","/api/v3/events/claim","/api/v3/events/activity/claim","/api/v3/events/spectacle/contribute","/api/v3/events/invasions/contribute"].includes(url.pathname))return null;
 const now=Date.now();
 if(request.method==="GET"&&url.pathname==="/api/v3/events"){
  await seedSchedule(env,now);
  await env.DB.prepare("UPDATE v3_event_spectacles SET status='ended' WHERE status='active' AND event_id IN (SELECT event_id FROM v3_named_events WHERE ends_at<=?)").bind(now).run();
  await env.DB.prepare("UPDATE v3_realm_invasions SET status='active',updated_at=? WHERE status='scheduled' AND starts_at<=? AND ends_at>?").bind(now,now,now).run();
  await env.DB.prepare("UPDATE v3_realm_invasions SET status='overrun',updated_at=? WHERE status='active' AND ends_at<=?").bind(now,now).run();
  await env.DB.prepare("UPDATE v3_realm_invasions SET status='ended',updated_at=? WHERE status='scheduled' AND ends_at<=?").bind(now,now).run();
  await env.DB.prepare("INSERT OR IGNORE INTO v3_event_cosmetic_unlocks(user_id,cosmetic_id,event_id,unlocked_at) SELECT c.user_id,c.event_id||'-guardian-sigil',c.event_id,? FROM v3_event_spectacle_contributions c JOIN v3_event_spectacles s ON s.event_id=c.event_id JOIN v3_event_claims r ON r.user_id=c.user_id AND r.event_id=c.event_id WHERE c.user_id=? AND s.status='defeated'").bind(now,user.id).run();
  const [realm,rows,claims,spectacles,contributions,cosmetics,invasions,invasionClaims,activityClaims]=await Promise.all([
   currentRealm(env,user.id),
   env.DB.prepare("SELECT event_id,title,starts_at,ends_at,config_json FROM v3_named_events WHERE ends_at>? AND starts_at<? ORDER BY starts_at").bind(now-30*86400000,now+400*86400000).all(),
   env.DB.prepare("SELECT event_id,reward_id,claimed_at FROM v3_event_claims WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT event_id,boss_id,boss_name,realm_id,max_health,health,phase,status,started_at,completed_at FROM v3_event_spectacles").all(),
   env.DB.prepare("SELECT event_id,damage FROM v3_event_spectacle_contributions WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT event_id,cosmetic_id FROM v3_event_cosmetic_unlocks WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT event_id,realm_id,title,phase,phase_progress,status,starts_at,ends_at,updated_at FROM v3_realm_invasions").all(),
   env.DB.prepare("SELECT event_id,phase FROM v3_realm_invasion_contributions WHERE user_id=?").bind(user.id).all(),
   env.DB.prepare("SELECT event_id,activity_id FROM v3_event_activity_claims WHERE user_id=?").bind(user.id).all()
  ]);
  const claimed=new Set((claims.results||[]).map(item=>item.event_id+":"+item.reward_id));
  const spectacleMap=new Map((spectacles.results||[]).map(item=>[item.event_id,item]));
  const contributed=new Map((contributions.results||[]).map(item=>[item.event_id,Number(item.damage)||0]));
  const cosmeticUnlocked=new Set((cosmetics.results||[]).map(item=>item.event_id));
  const invasionMap=new Map((invasions.results||[]).map(item=>[item.event_id,item]));
  const invasionContributions=new Map();
  for(const item of invasionClaims.results||[]){const key=item.event_id,phases=invasionContributions.get(key)||[];phases.push(Number(item.phase));invasionContributions.set(key,phases);}
  const claimedActivities=new Set((activityClaims.results||[]).map(item=>item.event_id+":"+item.activity_id));
  const events=(rows.results||[]).map(row=>{
   const config=parse(row.config_json),event={id:row.event_id,title:row.title,startsAt:Number(row.starts_at),endsAt:Number(row.ends_at)};
   const window=validateV3NamedEventWindow(event,now),spectacle=spectacleMap.get(row.event_id);
   return {...event,...window,realm:config.realm,missionId:config.missionId,reward:config.reward,claimed:claimed.has(row.event_id+":"+String(config.reward?.id||"seasonal-token")),eligibleRealm:realm===config.realm,
    spectacle:spectacle?{bossId:spectacle.boss_id,bossName:spectacle.boss_name,health:Number(spectacle.health),maxHealth:Number(spectacle.max_health),phase:Number(spectacle.phase),status:spectacle.status,contributedDamage:contributed.get(row.event_id)||0,cosmeticUnlocked:cosmeticUnlocked.has(row.event_id)}:null,
    invasion:(()=>{const invasion=invasionMap.get(row.event_id);return invasion?{title:invasion.title,phase:Number(invasion.phase),phaseProgress:Number(invasion.phase_progress),phaseGoal:10000,status:invasion.status,contributedPhases:invasionContributions.get(row.event_id)||[]}:null;})(),
    activities:V3_EVENT_ACTIVITIES.map(activity=>({...activity,claimed:claimedActivities.has(row.event_id+":"+activity.id)}))};
  });
  return json({ok:true,season:getV3SeasonUtc(new Date(now)),currentRealm:realm,events},200,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/events/spectacle/contribute"){
  const body=await request.json().catch(()=>({})),eventId=String(body?.eventId||""),requestId=String(body?.requestId||"");
  if(!eventId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose an active spectacle and provide a unique request identifier."},400,headers);
  const row=await env.DB.prepare("SELECT e.event_id,e.starts_at,e.ends_at,e.config_json,s.health,s.max_health,s.status FROM v3_named_events e JOIN v3_event_spectacles s ON s.event_id=e.event_id WHERE e.event_id=?").bind(eventId).first();
  if(!row)return json({error:"That realm spectacle does not exist."},404,headers);
  const config=parse(row.config_json),event={id:row.event_id,title:"Seasonal Realm Spectacle",startsAt:Number(row.starts_at),endsAt:Number(row.ends_at)},window=validateV3NamedEventWindow(event,now);
  if(window.status!=="active"||row.status!=="active")return json({error:"This realm guardian is not currently active."},409,headers);
  const realm=await currentRealm(env,user.id);
  if(realm!==config.realm||!await verifiedEventVictory(env,user.id,String(config.missionId||""),realm))return json({error:"Complete the event guardian mission in its realm before contributing to the spectacle."},403,headers);
  const prior=await env.DB.prepare("SELECT id,damage FROM v3_event_spectacle_contributions WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
  if(prior)return json({ok:true,alreadyContributed:true,damage:Number(prior.damage)||0},200,headers);
  const world=await env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first(),damage=Math.max(100,Math.min(500,100+Math.floor((Number(world?.xp)||0)/500)));
  const created=Date.now();
  const contributionBatch=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_event_spectacle_contributions(id,event_id,user_id,request_id,damage,created_at) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_event_spectacles WHERE event_id=? AND status='active' AND health>0) AND NOT EXISTS(SELECT 1 FROM v3_event_spectacle_contributions WHERE event_id=? AND user_id=?)").bind(crypto.randomUUID(),eventId,user.id,requestId,damage,created,eventId,eventId,user.id),
   env.DB.prepare("UPDATE v3_event_spectacles SET health=MAX(0,health-?),phase=CASE WHEN health-?<=max_health/3 THEN 3 WHEN health-?<=max_health*2/3 THEN 2 ELSE 1 END,status=CASE WHEN health-?<=0 THEN 'defeated' ELSE 'active' END,completed_at=CASE WHEN health-?<=0 THEN ? ELSE completed_at END WHERE event_id=? AND status='active' AND health>0 AND changes()=1").bind(damage,damage,damage,damage,damage,created,eventId)
  ]);
  if(!contributionBatch[0]?.meta?.changes)return json({error:"Your contribution was already recorded or the guardian has already fallen."},409,headers);
  if(!contributionBatch[1]?.meta?.changes)return json({error:"The guardian contribution could not be applied. Refresh the event board before trying again."},409,headers);
  const boss=await env.DB.prepare("SELECT boss_name,health,max_health,phase,status FROM v3_event_spectacles WHERE event_id=?").bind(eventId).first();
  await env.DB.prepare("UPDATE v3_realm_state SET metrics_json=json_set(metrics_json,'$.threat',MAX(0,COALESCE(json_extract(metrics_json,'$.threat'),20)-1),'$.morale',MIN(100,COALESCE(json_extract(metrics_json,'$.morale'),70)+1)),updated_at=?,version=version+1 WHERE realm_id=?").bind(created,config.realm).run();
  return json({ok:true,eventId,bossName:boss?.boss_name,damage,health:Number(boss?.health)||0,maxHealth:Number(boss?.max_health)||10000,phase:Number(boss?.phase)||1,status:boss?.status},201,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/events/invasions/contribute"){
  const body=await request.json().catch(()=>({})),eventId=String(body?.eventId||""),requestId=String(body?.requestId||"");
  if(!eventId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose an invasion and provide a unique request identifier."},400,headers);
  const prior=await env.DB.prepare("SELECT phase,contribution,created_at FROM v3_realm_invasion_contributions WHERE event_id=? AND user_id=? AND request_id=?").bind(eventId,user.id,requestId).first();
  if(prior)return json({ok:true,alreadyContributed:true,phase:Number(prior.phase),contribution:Number(prior.contribution),createdAt:Number(prior.created_at)},200,headers);
  const invasion=await env.DB.prepare("SELECT i.event_id,i.realm_id,i.phase,i.phase_progress,i.status,e.starts_at,e.ends_at,e.config_json FROM v3_realm_invasions i JOIN v3_named_events e ON e.event_id=i.event_id WHERE i.event_id=?").bind(eventId).first();
  if(!invasion)return json({error:"That realm invasion does not exist."},404,headers);
  const realm=await currentRealm(env,user.id),config=parse(invasion.config_json),already=await env.DB.prepare("SELECT phase FROM v3_realm_invasion_contributions WHERE event_id=? AND user_id=? AND phase=?").bind(eventId,user.id,Number(invasion.phase)).first();
  const window=validateV3NamedEventWindow({id:invasion.event_id,title:"Realm Invasion",startsAt:Number(invasion.starts_at),endsAt:Number(invasion.ends_at)},now);
  const status=window.status==="active"?(invasion.status==="scheduled"?"active":invasion.status):window.status==="ended"?"overrun":"scheduled";
  if(status==="active"&&invasion.status==="scheduled")await env.DB.prepare("UPDATE v3_realm_invasions SET status='active',updated_at=? WHERE event_id=? AND status='scheduled'").bind(now,eventId).run();
  const validation=validateV3InvasionContribution({status,phase:Number(invasion.phase),currentRealm:realm,requiredRealm:invasion.realm_id,eligibilityVerified:await verifiedEventVictory(env,user.id,String(config.missionId||""),realm),alreadyContributed:Boolean(already),requestId});
  if(!validation.ok)return json({error:validation.error,requiredRealm:invasion.realm_id,requiredMission:config.missionId},409,headers);
  const created=Date.now(),next=advanceV3Invasion({phase:Number(invasion.phase),phaseProgress:Number(invasion.phase_progress),contribution:validation.contribution});
  if(!next.ok)return json({error:next.error},409,headers);
  const batch=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_realm_invasion_contributions(event_id,user_id,phase,request_id,contribution,created_at) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_realm_invasions WHERE event_id=? AND status='active' AND phase=?) AND NOT EXISTS(SELECT 1 FROM v3_realm_invasion_contributions WHERE event_id=? AND user_id=? AND phase=?)").bind(eventId,user.id,Number(invasion.phase),requestId,validation.contribution,created,eventId,Number(invasion.phase),eventId,user.id,Number(invasion.phase)),
   env.DB.prepare("UPDATE v3_realm_invasions SET phase=?,phase_progress=?,status=?,updated_at=? WHERE event_id=? AND status='active' AND phase=? AND changes()=1").bind(next.phase,next.phaseProgress,next.status,created,eventId,Number(invasion.phase))
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes)return json({error:"Your defence contribution could not be recorded. Refresh the invasion board."},409,headers);
  if(next.status==="repelled")await env.DB.prepare("UPDATE v3_realm_state SET metrics_json=json_set(COALESCE(metrics_json,'{}'),'$.threat',MAX(0,COALESCE(json_extract(metrics_json,'$.threat'),20)-15),'$.morale',MIN(100,COALESCE(json_extract(metrics_json,'$.morale'),70)+15),'$.lastInvasionEvent',?,'$.seasonalInvasion','repelled'),updated_at=?,version=version+1 WHERE realm_id=?").bind(eventId,created,invasion.realm_id).run();
  return json({ok:true,eventId,contribution:validation.contribution,phaseCompleted:next.phaseComplete,status:next.status,phase:next.phase,phaseProgress:next.phaseProgress,phaseGoal:10000,realmEffect:next.status==="repelled"?{threatReduced:15,moraleIncreased:15,seasonalInvasion:"repelled"}:null},201,headers);
 }
 if(request.method==="POST"&&url.pathname==="/api/v3/events/activity/claim"){
  const body=await request.json().catch(()=>({})),eventId=String(body?.eventId||""),activityId=String(body?.activityId||""),requestId=String(body?.requestId||"");
  if(!eventId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"Choose an event activity and provide a unique request identifier."},400,headers);
  const activity=V3_EVENT_ACTIVITIES.find(item=>item.id===activityId);
  if(!activity)return json({error:"That event activity is not available."},400,headers);
  const prior=await env.DB.prepare("SELECT event_id,activity_id,claimed_at FROM v3_event_activity_claims WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
  if(prior)return json({ok:true,alreadyClaimed:true,eventId:prior.event_id,activityId:prior.activity_id,claimedAt:Number(prior.claimed_at)},200,headers);
  const row=await env.DB.prepare("SELECT event_id,title,starts_at,ends_at,config_json FROM v3_named_events WHERE event_id=?").bind(eventId).first();
  if(!row)return json({error:"That named event does not exist."},404,headers);
  const config=parse(row.config_json),event={id:row.event_id,title:row.title,startsAt:Number(row.starts_at),endsAt:Number(row.ends_at)},window=validateV3NamedEventWindow(event,now);
  if(window.status!=="active")return json({error:"Event activities can only be claimed while the event is active."},409,headers);
  const realm=await currentRealm(env,user.id);
  if(realm!==config.realm||!await verifiedEventVictory(env,user.id,String(config.missionId||""),realm))return json({error:"Complete the event guardian mission in its realm before claiming support activity rewards."},403,headers);
  const already=await env.DB.prepare("SELECT event_id FROM v3_event_activity_claims WHERE event_id=? AND user_id=? AND activity_id=?").bind(eventId,user.id,activityId).first();
  if(already)return json({error:"You have already claimed this event activity."},409,headers);
  const claimedAt=Date.now(),batch=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_event_activity_claims(event_id,user_id,activity_id,request_id,claimed_at) SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM v3_event_activity_claims WHERE event_id=? AND user_id=? AND activity_id=?)").bind(eventId,user.id,activityId,requestId,claimedAt,eventId,user.id,activityId),
   env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?, 'seasonal-token','common',?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,activity.tokens,claimedAt),
   env.DB.prepare("INSERT INTO v3_player_wallets(user_id,gold,updated_at) SELECT ?,?,? WHERE changes()=1 ON CONFLICT(user_id) DO UPDATE SET gold=gold+excluded.gold,updated_at=excluded.updated_at").bind(user.id,activity.gold,claimedAt)
  ]);
  if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"The event activity reward could not be committed. Refresh and check your inventory."},409,headers);
  return json({ok:true,eventId,activityId,activityTitle:activity.title,reward:{tokens:activity.tokens,gold:activity.gold},claimedAt},201,headers);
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
  const spectacle=await env.DB.prepare("SELECT status FROM v3_event_spectacles WHERE event_id=?").bind(eventId).first();
  if(spectacle?.status==="defeated"){
   const contribution=await env.DB.prepare("SELECT id FROM v3_event_spectacle_contributions WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
   if(contribution)await env.DB.prepare("INSERT OR IGNORE INTO v3_event_cosmetic_unlocks(user_id,cosmetic_id,event_id,unlocked_at) VALUES(?,?,?,?)").bind(user.id,eventId+"-guardian-sigil",eventId,claimedAt).run();
  }
  const cosmetic=await env.DB.prepare("SELECT cosmetic_id FROM v3_event_cosmetic_unlocks WHERE event_id=? AND user_id=?").bind(eventId,user.id).first();
  return json({ok:true,eventId,reward:{materialId:"seasonal-token",quantity,gold},spectacleCosmeticUnlocked:!!cosmetic,cosmeticId:cosmetic?.cosmetic_id||null,claimedAt},201,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}

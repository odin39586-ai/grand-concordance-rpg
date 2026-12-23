import { normalizeV2CharacterIdentity, isV2CharacterAppearanceValid } from "./v2-character-roster.js";
import { getV3RankProgress } from "./v3-ranks.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{const item=JSON.parse(String(value||"{}"));return item&&typeof item==="object"&&!Array.isArray(item)?item:{}}catch{return {}}};

export async function handleV3Companions(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/companions/collection","/api/v3/companions/assign","/api/v3/companions/train","/api/v3/companions/evolve","/api/v3/companions/awaken"].includes(path))return null;
 if(request.method==="GET"&&path==="/api/v3/companions/collection"){
  const [rows,account]=await Promise.all([
   env.DB.prepare("SELECT companion_id,character_json,campaign,stars,quantity,level,xp,gear_json,evolution_stage,awakened,active_slot,obtained_at,updated_at FROM v3_companion_collection WHERE user_id=? ORDER BY stars DESC,obtained_at DESC").bind(user.id).all(),
   env.DB.prepare("SELECT active_slot FROM v2_character_accounts WHERE user_id=?").bind(user.id).first()
  ]);
  const companions=await Promise.all((rows.results||[]).map(async row=>{
   const missions=await env.DB.prepare("SELECT c.mission_id FROM v3_campaign_mission_claims c WHERE c.user_id=? AND c.campaign=? AND NOT EXISTS (SELECT 1 FROM v3_companion_training_claims t WHERE t.user_id=c.user_id AND t.campaign=c.campaign AND t.mission_id=c.mission_id AND t.companion_id=?) ORDER BY c.claimed_at DESC LIMIT 5").bind(user.id,row.campaign,row.companion_id).all();
   return {...row,character:parse(row.character_json),trainingMissions:(missions.results||[]).map(item=>item.mission_id)};
  }));
  return json({ok:true,companions,activeSlot:Number(account?.active_slot)||1},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/companions/train"){
  const body=await request.json().catch(()=>({})),companionId=String(body?.companionId||""),missionId=String(body?.missionId||"");
  if(!/^[A-Za-z0-9_-]{2,100}$/.test(companionId)||!/^[A-Za-z0-9_-]{2,100}$/.test(missionId))return json({error:"Choose a collected companion and a valid completed mission."},400,headers);
  const companion=await env.DB.prepare("SELECT companion_id,campaign,level,xp FROM v3_companion_collection WHERE user_id=? AND companion_id=?").bind(user.id,companionId).first();
  if(!companion)return json({error:"That companion is not in your collection."},404,headers);
  const claim=await env.DB.prepare("SELECT claimed_at FROM v3_campaign_mission_claims WHERE user_id=? AND campaign=? AND mission_id=?").bind(user.id,companion.campaign,missionId).first();
  if(!claim)return json({error:"Training requires a completed mission from the companion's own campaign."},403,headers);
  const now=Date.now(),award=75;
  const results=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_companion_training_claims(user_id,companion_id,campaign,mission_id,xp_awarded,claimed_at) VALUES(?,?,?,?,?,?)").bind(user.id,companionId,companion.campaign,missionId,award,now),
   env.DB.prepare("UPDATE v3_companion_collection SET xp=xp+?,level=MIN(100,1+CAST((xp+?)/100 AS INTEGER)),updated_at=? WHERE user_id=? AND companion_id=? AND changes()=1").bind(award,award,now,user.id,companionId)
  ]);
  if(!results?.[0]?.meta?.changes)return json({error:"This companion has already received training from that mission."},409,headers);
  const xp=Number(companion.xp||0)+award,level=Math.min(100,1+Math.floor(xp/100));
  return json({ok:true,companionId,missionId,xpAwarded:award,totalXp:xp,level,leveledUp:level>Number(companion.level||1)},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/companions/evolve"){
  const body=await request.json().catch(()=>({})),companionId=String(body?.companionId||""),expectedStage=Number(body?.expectedStage);
  if(!/^[A-Za-z0-9_-]{2,100}$/.test(companionId))return json({error:"Choose a valid collected companion."},400,headers);
  if(!Number.isSafeInteger(expectedStage)||expectedStage<0||expectedStage>2)return json({error:"Refresh your companion and submit its current evolution stage."},400,headers);
  const [companion,world]=await Promise.all([
   env.DB.prepare("SELECT stars,evolution_stage FROM v3_companion_collection WHERE user_id=? AND companion_id=?").bind(user.id,companionId).first(),
   env.DB.prepare("SELECT xp FROM v2_world_progress WHERE user_id=?").bind(user.id).first()
  ]);
  if(!companion)return json({error:"That companion is not in your collection."},404,headers);
  const stage=Number(companion.evolution_stage)||0,next=stage+1;
  if(stage!==expectedStage)return json({error:"This companion's evolution stage changed. Refresh before trying again.",currentStage:stage},409,headers);
  if(Number(companion.stars)<3)return json({error:"Only companions of 3 stars or higher can evolve."},403,headers);
  if(stage>=3)return json({error:"This companion has reached its final evolution."},409,headers);
  const rank=getV3RankProgress(world?.xp||0).rank,requiredRank=[10,20,35][stage],cost=[50,125,250][stage];
  if(rank<requiredRank)return json({error:"Reach World Rank "+requiredRank+" to unlock this evolution."},403,headers);
  const now=Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO v2_world_resources(user_id,wood,stone,essence,updated_at) VALUES(?,0,0,0,?)").bind(user.id,now).run();
  const results=await env.DB.batch([
   env.DB.prepare("UPDATE v3_companion_collection SET evolution_stage=?,updated_at=? WHERE user_id=? AND companion_id=? AND evolution_stage=? AND EXISTS (SELECT 1 FROM v2_world_resources WHERE user_id=? AND essence>=?)").bind(next,now,user.id,companionId,stage,user.id,cost),
   env.DB.prepare("UPDATE v2_world_resources SET essence=essence-?,updated_at=? WHERE user_id=? AND essence>=? AND changes()=1").bind(cost,now,user.id,cost)
  ]);
  if(!results?.[0]?.meta?.changes)return json({error:"Evolution could not be completed. Check your Essence, rank and companion stage."},409,headers);
  return json({ok:true,companionId,evolutionStage:next,essenceSpent:cost,requiredRank},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/companions/awaken"){
  const body=await request.json().catch(()=>({})),companionId=String(body?.companionId||"");
  if(!/^[A-Za-z0-9_-]{2,100}$/.test(companionId))return json({error:"Choose a valid collected companion."},400,headers);
  const companion=await env.DB.prepare("SELECT companion_id,stars,quantity,evolution_stage,awakened,active_slot FROM v3_companion_collection WHERE user_id=? AND companion_id=?").bind(user.id,companionId).first();
  if(!companion)return json({error:"That companion is not in your collection."},404,headers);
  if(Number(companion.stars)<3)return json({error:"Only companions of 3 stars or higher can awaken."},403,headers);
  if(Number(companion.evolution_stage)!==3)return json({error:"Fully evolve this companion before awakening it."},409,headers);
  if(Number(companion.awakened)===1)return json({error:"This companion is already awakened."},409,headers);
  if(Number(companion.quantity)<2)return json({error:"Awakening consumes one duplicate copy. Recruit another copy first."},409,headers);
  const now=Date.now();
  const results=await env.DB.batch([
   env.DB.prepare("UPDATE v3_companion_collection SET awakened=1,quantity=quantity-1,updated_at=? WHERE user_id=? AND companion_id=? AND stars>=3 AND evolution_stage=3 AND awakened=0 AND quantity>=2").bind(now,user.id,companionId),
   env.DB.prepare("UPDATE v3_character_progression SET awakened=1,updated_at=? WHERE user_id=? AND character_role='companion' AND slot=(SELECT active_slot FROM v3_companion_collection WHERE user_id=? AND companion_id=? AND awakened=1)").bind(now,user.id,user.id,companionId)
  ]);
  if(!results?.[0]?.meta?.changes)return json({error:"Awakening could not be completed. Refresh the collection and check the companion's copies and evolution stage."},409,headers);
  return json({ok:true,companionId,awakened:true,quantityRemaining:Math.max(1,Number(companion.quantity)-1),duplicateCopiesConsumed:1,activeSlot:Number(companion.active_slot)||null},200,headers);
 }
 if(request.method==="POST"&&path==="/api/v3/companions/assign"){
  const body=await request.json().catch(()=>({})),companionId=String(body?.companionId||""),slot=Number(body?.slot);
  if(!companionId||![2,3].includes(slot))return json({error:"Choose a collected companion and companion slot 2 or 3. Your main character in slot 1 cannot be replaced."},400,headers);
  const [companion,rosterSlot]=await Promise.all([
   env.DB.prepare("SELECT companion_id,character_json,campaign,stars,xp,gear_json,evolution_stage,awakened,active_slot FROM v3_companion_collection WHERE user_id=? AND companion_id=?").bind(user.id,companionId).first(),
   env.DB.prepare("SELECT slot FROM v2_character_roster WHERE user_id=? AND slot=?").bind(user.id,slot).first()
  ]);
  if(!companion)return json({error:"That companion is not in your collection."},404,headers);
  if(!rosterSlot)return json({error:"Unlock this companion slot through the Seven Realms character progression first."},409,headers);
  if(companion.active_slot&&Number(companion.active_slot)!==slot)return json({error:"This companion is already assigned to another slot. Move it back before reassigning."},409,headers);
  const raw=parse(companion.character_json),kind=raw.kind==="Magical Creature"?"Magical Creature":"Human";
  const variant=String(raw.variant||(kind==="Magical Creature"?"Aetherwing Dragon":"Hybrid"));
  if(!isV2CharacterAppearanceValid(kind,variant))return json({error:"This companion's appearance is not supported by the current character renderer."},409,headers);
  const identity={...normalizeV2CharacterIdentity({...raw,name:raw.name||raw.title||companion.companion_id,kind,variant,branch:raw.branch||companion.campaign,specialty:raw.specialty||"Tactician",job:raw.job||"support"},slot),rarity:Number(companion.stars)||1,campaign:companion.campaign,companionId:companion.companion_id};
  const now=Date.now();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS v2_companion_progress (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, slot INTEGER NOT NULL CHECK(slot BETWEEN 2 AND 3), xp INTEGER NOT NULL DEFAULT 0 CHECK(xp>=0), gear_json TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL, PRIMARY KEY(user_id,slot))").run();
  await env.DB.batch([
   env.DB.prepare("UPDATE v2_character_roster SET character_json=?,equipment_json='{}',loadouts_json='[]',updated_at=? WHERE user_id=? AND slot=?").bind(JSON.stringify(identity),now,user.id,slot),
   env.DB.prepare("INSERT INTO v3_character_progression(user_id,slot,character_role,rarity,evolution_stage,awakened,updated_at) VALUES(?,?,'companion',?,?,?,?) ON CONFLICT(user_id,slot) DO UPDATE SET character_role='companion',rarity=excluded.rarity,evolution_stage=excluded.evolution_stage,awakened=excluded.awakened,updated_at=excluded.updated_at").bind(user.id,slot,Number(companion.stars)||1,Number(companion.evolution_stage)||0,Number(companion.awakened)||0,now),
   env.DB.prepare("INSERT INTO v2_companion_progress(user_id,slot,xp,gear_json,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,slot) DO UPDATE SET xp=excluded.xp,gear_json=excluded.gear_json,updated_at=excluded.updated_at").bind(user.id,slot,Number(companion.xp)||0,String(companion.gear_json||'{}'),now),
   env.DB.prepare("UPDATE v3_companion_collection SET active_slot=NULL,updated_at=? WHERE user_id=? AND active_slot=?").bind(now,user.id,slot),
   env.DB.prepare("UPDATE v3_companion_collection SET active_slot=NULL,updated_at=? WHERE user_id=? AND companion_id=?").bind(now,user.id,companionId),
   env.DB.prepare("UPDATE v3_companion_collection SET active_slot=?,updated_at=? WHERE user_id=? AND companion_id=?").bind(slot,now,user.id,companionId)
  ]);
  return json({ok:true,slot,companionId,identity,mainCharacterPreserved:true},200,headers);
 }
 return json({error:"Method not allowed."},405,headers);
}

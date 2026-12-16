import { getV3PersonalCampaign, validateV3PersonalCampaignAdvance, validateV3RelationshipBond } from "./v3-character-campaigns.js";
import { getV3SpeciesFamily } from "./v3-equipment.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
const validSlot=value=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=3;
async function rosterCharacter(env,userId,slot){
 const row=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(userId,slot).first();
 return row?parse(row.character_json):null;
}
async function ensureProgress(env,userId,slot,character){
 const rarity=Math.max(1,Math.min(7,Math.floor(Number(character.rarity||character.stars)||1)));
 await env.DB.prepare("INSERT OR IGNORE INTO v3_character_progression(user_id,slot,character_role,rarity,evolution_stage,awakened,updated_at) VALUES(?,?,?,?,0,0,?)").bind(userId,slot,slot===1?"main":"companion",rarity,Date.now()).run();
 return env.DB.prepare("SELECT character_role,rarity,evolution_stage,awakened FROM v3_character_progression WHERE user_id=? AND slot=?").bind(userId,slot).first();
}
async function verifiedVictory(env,userId,missionId){
 const claim=await env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(userId,missionId).first();
 if(!claim)return null;
 const rows=await env.DB.prepare("SELECT report_json FROM v3_battle_reports WHERE user_id=? AND outcome='victory' AND report_json LIKE ? ORDER BY created_at DESC LIMIT 10").bind(userId,'%"missionId":"'+missionId+'"%').all();
 for(const row of rows.results||[]){const report=parse(row.report_json);if(report.missionId===missionId&&report.outcome==="victory")return report;}
 return null;
}
export async function handleV3CharacterCampaigns(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/characters/role","/api/v3/characters/story","/api/v3/characters/story/advance","/api/v3/characters/relationships"].includes(path))return null;
 if(path==="/api/v3/characters/role"){
  if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
  const body=await request.json().catch(()=>({}));
  const slot=Number(body.slot),role=String(body.role||"");
  if(!validSlot(slot)||!["main","companion"].includes(role))return json({error:"Choose a valid character slot and role."},400,headers);
  const character=await rosterCharacter(env,user.id,slot);
  if(!character)return json({error:"That character slot does not exist."},404,headers);
  const rosterRows=await env.DB.prepare("SELECT slot,character_json FROM v2_character_roster WHERE user_id=? ORDER BY slot").bind(user.id).all();
  for(const row of rosterRows.results||[])await ensureProgress(env,user.id,Number(row.slot),parse(row.character_json));
  await ensureProgress(env,user.id,slot,character);
  const now=Date.now();
  const condition=role==="main"
   ? "(character_role='main' OR (SELECT COUNT(*) FROM v3_character_progression WHERE user_id=? AND character_role='main')<3)"
   : "(character_role='companion' OR (SELECT COUNT(*) FROM v3_character_progression WHERE user_id=? AND character_role='main')>1)";
  const result=await env.DB.prepare("UPDATE v3_character_progression SET character_role=?,updated_at=? WHERE user_id=? AND slot=? AND "+condition).bind(role,now,user.id,slot,user.id).run();
  if(!result.meta?.changes)return json({error:role==="main"?"An account can designate up to three main characters.":"At least one main character must remain on the account."},409,headers);
  const updated=await env.DB.prepare("SELECT character_role,rarity,evolution_stage,awakened FROM v3_character_progression WHERE user_id=? AND slot=?").bind(user.id,slot).first();
  return json({ok:true,slot,progress:{role:updated.character_role,rarity:Number(updated.rarity),evolutionStage:Number(updated.evolution_stage),awakened:Boolean(updated.awakened)}},200,headers);
 }
 if(path==="/api/v3/characters/story"){
  if(request.method!=="GET")return json({error:"Method not allowed."},405,headers);
  const slot=Number(url.searchParams.get("slot")||1);
  if(!validSlot(slot))return json({error:"Choose a valid character slot."},400,headers);
  const character=await rosterCharacter(env,user.id,slot);
  if(!character)return json({error:"That character slot does not exist."},404,headers);
  const progress=await ensureProgress(env,user.id,slot,character);
  if(progress.character_role!=="main")return json({error:"Personal campaigns are available to designated main characters. Promote this character first."},403,headers);
  const identity=await env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
  if(!identity)return json({error:"Choose a campaign before opening a personal story."},409,headers);
  await env.DB.prepare("INSERT OR IGNORE INTO v3_character_stories(user_id,slot,story_state_json,updated_at) VALUES(?,?,'{}',?)").bind(user.id,slot,Date.now()).run();
  const row=await env.DB.prepare("SELECT story_state_json,updated_at FROM v3_character_stories WHERE user_id=? AND slot=?").bind(user.id,slot).first();
  const state=parse(row?.story_state_json);
  const completed=Array.isArray(state.completedChapters)?state.completedChapters:[];
  return json({ok:true,slot,story:getV3PersonalCampaign({campaign:identity.campaign,character:{...character,speciesFamily:getV3SpeciesFamily(character)},completedChapters:completed}),completedChoices:state.choices||[],usedMissionIds:Array.isArray(state.usedMissionIds)?state.usedMissionIds:[],updatedAt:Number(row?.updated_at)||0},200,headers);
 }
 if(path==="/api/v3/characters/story/advance"){
  if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
  const slot=Number(url.searchParams.get("slot")||1),body=await request.json().catch(()=>({}));
  const chapterId=String(body.chapterId||""),missionId=String(body.missionId||""),choiceId=String(body.choiceId||"");
  if(!validSlot(slot)||!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Choose a valid character slot and completed mission."},400,headers);
  const character=await rosterCharacter(env,user.id,slot);
  if(!character)return json({error:"That character slot does not exist."},404,headers);
  const progress=await ensureProgress(env,user.id,slot,character);
  if(progress.character_role!=="main")return json({error:"Only designated main characters have personal campaigns."},403,headers);
  const identity=await env.DB.prepare("SELECT campaign FROM v3_player_identity WHERE user_id=?").bind(user.id).first();
  if(!identity)return json({error:"Choose a campaign first."},409,headers);
  const report=await verifiedVictory(env,user.id,missionId);
  const now=Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO v3_character_stories(user_id,slot,story_state_json,updated_at) VALUES(?,?,'{}',?)").bind(user.id,slot,now).run();
  const row=await env.DB.prepare("SELECT story_state_json FROM v3_character_stories WHERE user_id=? AND slot=?").bind(user.id,slot).first();
  const state=parse(row?.story_state_json),completed=Array.isArray(state.completedChapters)?state.completedChapters:[];
  const validation=validateV3PersonalCampaignAdvance({campaign:identity.campaign,completedChapters:completed,chapterId,verifiedVictory:Boolean(report)});
  if(!validation.ok)return json({error:validation.error},409,headers);
  const usedMissionIds=Array.isArray(state.usedMissionIds)?state.usedMissionIds:[];
  if(usedMissionIds.includes(missionId))return json({error:"Use a different verified mission victory for each personal story chapter."},409,headers);
  const choices=Array.isArray(state.choices)?state.choices:[];\n  const allowedChoices={origin:["protect-roots","seek-truth"],conviction:["mercy-first","unyielding-duty"],legacy:["restore-realms","forge-unity"]};\n  if(!allowedChoices[chapterId]?.includes(choiceId))return json({error:"Choose one of the available personal-story decisions."},400,headers);\n  const next={...state,completedChapters:[...completed,chapterId],usedMissionIds:[...usedMissionIds,missionId],choices:[...choices,{chapterId,choiceId,chosenAt:now}],lastMissionId:missionId,updatedAt:now};
  const update=await env.DB.prepare("UPDATE v3_character_stories SET story_state_json=?,updated_at=? WHERE user_id=? AND slot=? AND story_state_json=?").bind(JSON.stringify(next),now,user.id,slot,row.story_state_json).run();
  if(!update.meta?.changes)return json({error:"The personal story changed in another session. Refresh and try again."},409,headers);
  return json({ok:true,slot,completedChapter:chapterId,completedChapters:next.completedChapters,story:getV3PersonalCampaign({campaign:identity.campaign,character,completedChapters:next.completedChapters,completedChoices:next.choices})},200,headers);
 }
 if(path==="/api/v3/characters/relationships"){
  if(request.method==="GET"){
   const rows=await env.DB.prepare("SELECT character_a,character_b,bond,relationship_type,updated_at FROM v3_character_relationships WHERE user_id=? ORDER BY character_a,character_b").bind(user.id).all();
   const relationships=[];
   for(const row of rows.results||[]){
    const [a,b]=await Promise.all([rosterCharacter(env,user.id,row.character_a),rosterCharacter(env,user.id,row.character_b)]);
    relationships.push({characterA:{slot:row.character_a,name:a?.name||"Character"},characterB:{slot:row.character_b,name:b?.name||"Character"},bond:Number(row.bond)||0,type:row.relationship_type,updatedAt:Number(row.updated_at)||0});
   }
   return json({ok:true,roster:roster.map(item=>({slot:item.slot,name:String(item.name||"Character"),lineage:String(item.variant||item.species||"Unknown")})),relationships},200,headers);
  }
  if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
  const body=await request.json().catch(()=>({}));
  const slotA=Number(body.slotA),slotB=Number(body.slotB),missionId=String(body.missionId||"");
  if(!validSlot(slotA)||!validSlot(slotB)||!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Choose two valid character slots and a completed mission."},400,headers);
  const [a,b,report]=await Promise.all([rosterCharacter(env,user.id,slotA),rosterCharacter(env,user.id,slotB),verifiedVictory(env,user.id,missionId)]);
  if(!a||!b)return json({error:"Both character slots must exist."},404,headers);
  const participants=Array.isArray(report?.participants)?report.participants.map(value=>String(typeof value==="string"?value:value?.name||"").trim().toLowerCase()):[];
  const together=Boolean(report&&participants.includes(String(a.name||"").trim().toLowerCase())&&participants.includes(String(b.name||"").trim().toLowerCase()));
  const low=Math.min(slotA,slotB),high=Math.max(slotA,slotB);
  const existing=await env.DB.prepare("SELECT bond FROM v3_character_relationships WHERE user_id=? AND character_a=? AND character_b=?").bind(user.id,low,high).first();
  const validation=validateV3RelationshipBond({slotA,slotB,existingBond:existing?.bond,verifiedTogether:together});
  if(!validation.ok)return json({error:validation.error},409,headers);
  const now=Date.now();
  const result=await env.DB.batch([
   env.DB.prepare("INSERT OR IGNORE INTO v3_character_relationship_claims(user_id,character_a,character_b,mission_id,claimed_at) VALUES(?,?,?,?,?)").bind(user.id,low,high,missionId,now),
   env.DB.prepare("INSERT INTO v3_character_relationships(user_id,character_a,character_b,bond,relationship_type,updated_at) SELECT ?,?,?,5,'ally',? WHERE changes()=1 ON CONFLICT(user_id,character_a,character_b) DO UPDATE SET bond=MIN(100,bond+5),updated_at=excluded.updated_at").bind(user.id,low,high,now)
  ]);
  if(!result[0]?.meta?.changes||!result[1]?.meta?.changes)return json({error:"This co-adventure has already strengthened that bond."},409,headers);
  const latest=await env.DB.prepare("SELECT bond,relationship_type FROM v3_character_relationships WHERE user_id=? AND character_a=? AND character_b=?").bind(user.id,low,high).first();
  return json({ok:true,slotA:low,slotB:high,bond:Number(latest.bond),type:latest.relationship_type,increase:5},200,headers);
 }
 return null;
}

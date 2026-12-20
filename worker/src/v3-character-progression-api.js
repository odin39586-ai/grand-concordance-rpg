import { normalizeV3CharacterProgress, validateV3Evolution, validateV3Awakening, getV3EvolutionAppearance, getV3AwakeningMaterialId } from "./v3-character-progression.js";
import { getV3SpeciesFamily } from "./v3-equipment.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
const stages=[{stage:1,label:"First Evolution",seal:1,essence:3},{stage:2,label:"Second Evolution",seal:2,essence:6},{stage:3,label:"Final Evolution",seal:3,essence:9}];
async function characterFor(env,userId,slot){
  const row=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(userId,slot).first();
  return row?parse(row.character_json):null;
}
async function ensureProgress(env,userId,slot,character){
  const rarity=Math.max(1,Math.min(7,Math.floor(Number(character.rarity||character.stars)||1)));
  const role=slot===1?"main":"companion";
  await env.DB.prepare("INSERT OR IGNORE INTO v3_character_progression(user_id,slot,character_role,rarity,evolution_stage,awakened,updated_at) VALUES(?,?,?, ?,0,0,?)").bind(userId,slot,role,rarity,Date.now()).run();
  return env.DB.prepare("SELECT character_role,rarity,evolution_stage,awakened,updated_at FROM v3_character_progression WHERE user_id=? AND slot=?").bind(userId,slot).first();
}
async function loadState(env,userId,slot){
  const character=await characterFor(env,userId,slot);
  if(!character)return null;
  const [row,materials]=await Promise.all([
    ensureProgress(env,userId,slot,character),
    env.DB.prepare("SELECT material_id,quantity FROM v3_character_materials WHERE user_id=? AND slot=? AND quantity>0 ORDER BY material_id").bind(userId,slot).all()
  ]);
  const materialMap=Object.fromEntries((materials.results||[]).map(item=>[item.material_id,Number(item.quantity)||0]));
  const progress=normalizeV3CharacterProgress({role:row.character_role,rarity:row.rarity,evolutionStage:row.evolution_stage,awakened:row.awakened,lineage:character.variant||character.species||"human"});
  return {character,progress,materials:materialMap,updatedAt:Number(row.updated_at)||0};
}
async function syncGachaCompanionProgress(env,userId,slot,state,now){
  if(slot===1)return;
  const active=await env.DB.prepare("SELECT companion_id FROM v3_companion_collection WHERE user_id=? AND active_slot=?").bind(userId,slot).first();
  if(!active)return;
  await env.DB.prepare("UPDATE v3_companion_collection SET stars=?,evolution_stage=?,awakened=?,level=MIN(100,1+CAST(xp/100 AS INTEGER)),updated_at=? WHERE user_id=? AND companion_id=?").bind(state.progress.rarity,state.progress.evolutionStage,state.progress.awakened?1:0,now,userId,active.companion_id).run();
}
async function currentRealm(env,userId){
  const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
  return row?.realm_id||"aether";
}
async function guardianProof(env,userId,missionId,realmId){
  if(!missionId.startsWith(realmId+"-"))return false;
  const [claim,reports]=await Promise.all([
    env.DB.prepare("SELECT mission_id FROM v2_mission_claims WHERE user_id=? AND mission_id=?").bind(userId,missionId).first(),
    env.DB.prepare("SELECT outcome,report_json FROM v3_battle_reports WHERE user_id=? AND outcome='victory' AND report_json LIKE ? ORDER BY created_at DESC LIMIT 5").bind(userId,'%"missionId":"'+missionId+'"%').all()
  ]);
  if(!claim)return false;
  for(const row of reports.results||[]){
    const report=parse(row.report_json);
    if(report.missionId===missionId&&Array.isArray(report.enemies)&&report.enemies.includes("Realm guardian")&&Array.isArray(report.objectives)&&report.objectives.includes("Defeat patrols and guardian"))return true;
  }
  return false;
}
function statePayload(state){
  const next=stages.find(item=>item.stage===state.progress.evolutionStage+1)||null;
  const awakeningMaterial=getV3AwakeningMaterialId(state.progress.lineage);
  return {progress:state.progress,appearance:getV3EvolutionAppearance({lineage:state.progress.lineage,speciesFamily:getV3SpeciesFamily(state.character),evolutionStage:state.progress.evolutionStage,awakened:state.progress.awakened}),materials:state.materials,nextEvolution:next?{stage:next.stage,label:next.label,requiredMaterials:{"evolution-seal":next.seal,"realm-essence":next.essence}}:null,awakening:{eligible:state.progress.role==="main"&&state.progress.evolutionStage===3&&state.progress.rarity===7&&!state.progress.awakened,requiredMaterial:awakeningMaterial,requiredFinalMission:"frost-03",uniqueToLineage:state.progress.lineage}};
}
export async function handleV3CharacterProgression(request,env,url,user,headers){
  if(url.pathname!=="/api/v3/characters/progression"&&url.pathname!=="/api/v3/characters/materials/claim"&&url.pathname!=="/api/v3/characters/evolve"&&url.pathname!=="/api/v3/characters/awaken")return null;
  const slot=Number(url.searchParams.get("slot")||1);
  if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
  let state=await loadState(env,user.id,slot);
  if(!state)return json({error:"That character slot does not exist."},404,headers);
  if(request.method==="GET"&&url.pathname==="/api/v3/characters/progression")return json({ok:true,slot,...statePayload(state)},200,headers);
  if(request.method!=="POST")return json({error:"Method not allowed."},405,headers);
  const body=await request.json().catch(()=>({}));
  const missionId=String(body?.missionId||"");
  if(!/^[a-z0-9-]{3,100}$/.test(missionId))return json({error:"Provide a valid completed mission identifier."},400,headers);
  const realmId=await currentRealm(env,user.id);
  if(!await guardianProof(env,user.id,missionId,realmId))return json({error:"A verified victory against the realm guardian is required."},403,headers);
  const now=Date.now();
  if(url.pathname==="/api/v3/characters/materials/claim"){
    const statements=[
      env.DB.prepare("INSERT OR IGNORE INTO v3_character_material_claims(user_id,slot,mission_id,claimed_at) VALUES(?,?,?,?)").bind(user.id,slot,missionId,now),
      env.DB.prepare("INSERT INTO v3_character_materials(user_id,slot,material_id,quantity,updated_at) SELECT ?,?,'evolution-seal',1,? WHERE changes()=1 ON CONFLICT(user_id,slot,material_id) DO UPDATE SET quantity=quantity+1,updated_at=excluded.updated_at").bind(user.id,slot,now),
      env.DB.prepare("INSERT INTO v3_character_materials(user_id,slot,material_id,quantity,updated_at) SELECT ?,?,'realm-essence',3,? WHERE changes()=1 ON CONFLICT(user_id,slot,material_id) DO UPDATE SET quantity=quantity+3,updated_at=excluded.updated_at").bind(user.id,slot,now),
      env.DB.prepare("INSERT INTO v3_character_materials(user_id,slot,material_id,quantity,updated_at) SELECT ?,?,?,1,? WHERE changes()=1 AND ?='frost-03' AND ?=7 ON CONFLICT(user_id,slot,material_id) DO UPDATE SET quantity=MAX(quantity,1),updated_at=excluded.updated_at").bind(user.id,slot,getV3AwakeningMaterialId(state.progress.lineage),now,missionId,state.progress.rarity)
    ];
    const result=await env.DB.batch(statements);
    if(!result[0]?.meta?.changes)return json({error:"This character has already claimed materials from that mission."},409,headers);
    state=await loadState(env,user.id,slot);
    return json({ok:true,slot,missionId,materialsClaimed:{"evolution-seal":1,"realm-essence":3,...(missionId==="frost-03"&&state.progress.rarity===7?{[getV3AwakeningMaterialId(state.progress.lineage)]:1}:{})},...statePayload(state)},201,headers);
  }
  if(url.pathname==="/api/v3/characters/evolve"){
    const next=state.progress.evolutionStage+1;
    const validation=validateV3Evolution({progress:state.progress,materials:state.materials,questComplete:true,bossDefeated:true});
    if(!validation.ok)return json({error:validation.error,required:validation.required||null},409,headers);
    const required=validation.required;
    const batch=await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO v3_character_evolution_claims(user_id,slot,stage,mission_id,created_at) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_character_progression WHERE user_id=? AND slot=? AND evolution_stage=?) AND EXISTS(SELECT 1 FROM v3_character_materials WHERE user_id=? AND slot=? AND material_id='evolution-seal' AND quantity>=?) AND EXISTS(SELECT 1 FROM v3_character_materials WHERE user_id=? AND slot=? AND material_id='realm-essence' AND quantity>=?)").bind(user.id,slot,next,missionId,now,user.id,slot,state.progress.evolutionStage,user.id,slot,required["evolution-seal"],user.id,slot,required["realm-essence"]),
      env.DB.prepare("UPDATE v3_character_materials SET quantity=quantity-?,updated_at=? WHERE user_id=? AND slot=? AND material_id='evolution-seal' AND quantity>=? AND changes()=1").bind(required["evolution-seal"],now,user.id,slot,required["evolution-seal"]),
      env.DB.prepare("UPDATE v3_character_materials SET quantity=quantity-?,updated_at=? WHERE user_id=? AND slot=? AND material_id='realm-essence' AND quantity>=? AND changes()=1").bind(required["realm-essence"],now,user.id,slot,required["realm-essence"]),
      env.DB.prepare("UPDATE v3_character_progression SET evolution_stage=?,updated_at=? WHERE user_id=? AND slot=? AND evolution_stage=? AND changes()=1").bind(next,now,user.id,slot,state.progress.evolutionStage)
    ]);
    if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes||!batch[3]?.meta?.changes)return json({error:"Evolution could not be committed. Refresh your character and try again."},409,headers);
    state=await loadState(env,user.id,slot);
    await syncGachaCompanionProgress(env,user.id,slot,state,now);
    return json({ok:true,slot,evolvedTo:state.progress.evolutionStage,consumed:required,...statePayload(state)},200,headers);
  }
  if(url.pathname==="/api/v3/characters/awaken"){
    if(missionId!=="frost-03"||realmId!=="frost")return json({error:"Complete the Frost Realm final guardian mission while in Frost to awaken."},403,headers);
    const awakeningMaterial=getV3AwakeningMaterialId(state.progress.lineage);
    const validation=validateV3Awakening({progress:state.progress,uniqueMaterialOwned:(state.materials[awakeningMaterial]||0)>0,awakeningQuestComplete:true,finalBossDefeated:true});
    if(!validation.ok)return json({error:validation.error},409,headers);
    const batch=await env.DB.batch([
      env.DB.prepare("INSERT OR IGNORE INTO v3_character_awakening_claims(user_id,slot,mission_id,awakened_at) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM v3_character_progression WHERE user_id=? AND slot=? AND character_role='main' AND rarity=7 AND evolution_stage=3 AND awakened=0) AND EXISTS(SELECT 1 FROM v3_character_materials WHERE user_id=? AND slot=? AND material_id=? AND quantity>=1)").bind(user.id,slot,missionId,now,user.id,slot,user.id,slot,awakeningMaterial),
      env.DB.prepare("UPDATE v3_character_materials SET quantity=quantity-1,updated_at=? WHERE user_id=? AND slot=? AND material_id=? AND quantity>=1 AND changes()=1").bind(now,user.id,slot,awakeningMaterial),
      env.DB.prepare("UPDATE v3_character_progression SET awakened=1,updated_at=? WHERE user_id=? AND slot=? AND awakened=0 AND changes()=1").bind(now,user.id,slot)
    ]);
    if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return json({error:"Awakening could not be committed. Refresh your character and try again."},409,headers);
    state=await loadState(env,user.id,slot);
    return json({ok:true,slot,awakened:state.progress.awakened,consumedUniqueMaterial:true,...statePayload(state)},200,headers);
  }
  return json({error:"Unknown character progression action."},404,headers);
}

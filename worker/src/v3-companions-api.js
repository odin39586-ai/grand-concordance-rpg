import { normalizeV2CharacterIdentity, isV2CharacterAppearanceValid } from "./v2-character-roster.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{const item=JSON.parse(String(value||"{}"));return item&&typeof item==="object"&&!Array.isArray(item)?item:{}}catch{return {}}};

export async function handleV3Companions(request,env,url,user,headers){
 const path=url.pathname;
 if(!["/api/v3/companions/collection","/api/v3/companions/assign"].includes(path))return null;
 if(request.method==="GET"&&path==="/api/v3/companions/collection"){
  const [rows,account]=await Promise.all([
   env.DB.prepare("SELECT companion_id,character_json,campaign,stars,quantity,level,xp,gear_json,evolution_stage,awakened,active_slot,obtained_at,updated_at FROM v3_companion_collection WHERE user_id=? ORDER BY stars DESC,obtained_at DESC").bind(user.id).all(),
   env.DB.prepare("SELECT active_slot FROM v2_character_accounts WHERE user_id=?").bind(user.id).first()
  ]);
  return json({ok:true,companions:(rows.results||[]).map(row=>({...row,character:parse(row.character_json)})),activeSlot:Number(account?.active_slot)||1},200,headers);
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

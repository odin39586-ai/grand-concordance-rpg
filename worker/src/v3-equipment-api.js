import { V3_SPECIES_EQUIPMENT, getV3LineageSignatureKit, getV3EquipmentForCharacter, getV3SpeciesFamily, getV3LineageId, validateV3EquipmentFit } from "./v3-equipment.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
const slots=["weapon","armor","tool"];

async function loadCharacter(env,userId,slot){
  const row=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(userId,slot).first();
  return row?parse(row.character_json):null;
}
async function seedStarterKit(env,userId,slot,character,now){
  const kit=getV3LineageSignatureKit(character);
  const statements=kit.map(item=>env.DB.prepare("INSERT OR IGNORE INTO v3_character_equipment_inventory(user_id,slot,equipment_id,acquired_at,acquisition_source) VALUES(?,?,?,?,'lineage-starter-kit')").bind(userId,slot,item.id,now));
  const selected=Object.fromEntries(slots.map(slotName=>[slotName,kit.find(item=>item.slot===slotName)?.id||null]));
  statements.push(env.DB.prepare("INSERT OR IGNORE INTO v3_character_equipment_loadouts(user_id,slot,loadout_key,selected_json,updated_at) VALUES(?,?,'field',?,?)").bind(userId,slot,JSON.stringify(selected),now));
  if(statements.length)await env.DB.batch(statements);
}
async function getInventory(env,userId,slot){
  const rows=await env.DB.prepare("SELECT equipment_id,acquired_at,acquisition_source FROM v3_character_equipment_inventory WHERE user_id=? AND slot=? ORDER BY acquired_at,equipment_id").bind(userId,slot).all();
  return (rows.results||[]).map(row=>({...V3_SPECIES_EQUIPMENT.find(item=>item.id===row.equipment_id),equipment_id:row.equipment_id,acquiredAt:Number(row.acquired_at),acquisitionSource:row.acquisition_source}));
}

export async function handleV3Equipment(request,env,url,user,headers){
  if(url.pathname!=="/api/v3/equipment")return null;
  if(request.method==="GET"){
    const slot=Number(url.searchParams.get("slot")||1);
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    const character=await loadCharacter(env,user.id,slot);
    if(!character)return json({error:"That character slot does not exist."},404,headers);
    const now=Date.now();
    await seedStarterKit(env,user.id,slot,character,now);
    const [inventory,loadout]=await Promise.all([
      getInventory(env,user.id,slot),
      env.DB.prepare("SELECT loadout_key,selected_json,updated_at FROM v3_character_equipment_loadouts WHERE user_id=? AND slot=? ORDER BY loadout_key").bind(user.id,slot).all()
    ]);
    return json({ok:true,slot,speciesFamily:getV3SpeciesFamily(character),lineageId:getV3LineageId(character),
      compatibleCatalogue:getV3EquipmentForCharacter(character),
      inventory,loadouts:(loadout.results||[]).map(row=>({key:row.loadout_key,selected:parse(row.selected_json),updatedAt:Number(row.updated_at)}))},200,headers);
  }
  if(request.method==="PUT"){
    const body=await request.json().catch(()=>({}));
    const slot=Number(body?.slot||1),loadoutKey=String(body?.loadoutKey||"field");
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    if(!/^[a-z0-9-]{1,24}$/.test(loadoutKey))return json({error:"Choose a valid loadout name."},400,headers);
    const character=await loadCharacter(env,user.id,slot);
    if(!character)return json({error:"That character slot does not exist."},404,headers);
    const proposed=body?.selected;
    if(!proposed||typeof proposed!=="object"||Array.isArray(proposed))return json({error:"Provide weapon, armor and tool selections."},400,headers);
    if(Object.keys(proposed).some(key=>!slots.includes(key)))return json({error:"Unknown equipment slot."},400,headers);
    const selected=Object.fromEntries(slots.map(key=>[key,null]));
    const used=new Set();
    for(const slotName of slots){
      const equipmentId=proposed[slotName];
      if(equipmentId==null||equipmentId==="")continue;
      if(typeof equipmentId!=="string"||equipmentId.length>100)return json({error:"Invalid equipment selection."},400,headers);
      if(used.has(equipmentId))return json({error:"An equipment item cannot occupy more than one slot."},400,headers);
      used.add(equipmentId);
      const fit=validateV3EquipmentFit({character,equipmentId,expectedSlot:slotName});
      if(!fit.ok)return json({error:fit.error},400,headers);
      const owned=await env.DB.prepare("SELECT equipment_id FROM v3_character_equipment_inventory WHERE user_id=? AND slot=? AND equipment_id=?").bind(user.id,slot,equipmentId).first();
      if(!owned)return json({error:"That character does not own the selected equipment."},403,headers);
      selected[slotName]=equipmentId;
    }
    const now=Date.now();
    await env.DB.prepare("INSERT INTO v3_character_equipment_loadouts(user_id,slot,loadout_key,selected_json,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,slot,loadout_key) DO UPDATE SET selected_json=excluded.selected_json,updated_at=excluded.updated_at").bind(user.id,slot,loadoutKey,JSON.stringify(selected),now).run();
    return json({ok:true,slot,loadoutKey,selected,updatedAt:now},200,headers);
  }
  return json({error:"Method not allowed."},405,headers);
}

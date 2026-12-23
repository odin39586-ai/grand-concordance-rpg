import { getV3LineageId, getV3SpeciesFamily, getV3EquipmentForCharacter } from "./v3-equipment.js";
import { getV3CraftingRecipes, V3_PROFESSIONS } from "./v3-crafting.js";

const json=(data,status,headers)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...headers}});
const parse=value=>{try{return JSON.parse(value||"{}")}catch{return {}}};
const RECIPES=Object.freeze([
  Object.freeze({id:"masterwork-weapon",profession:"Blacksmith",rank:1,realm:"aether",station:"forge",materials:{"ore:common":3,"wood:common":2},slot:"weapon",xp:25}),
  Object.freeze({id:"masterwork-armor",profession:"Leatherworker",rank:1,realm:"verdant",station:"tannery",materials:{"stone:common":3,"root:uncommon":1},slot:"armor",xp:25}),
  Object.freeze({id:"masterwork-tool",profession:"Artificer",rank:1,realm:"aether",station:"workbench",materials:{"stone:common":2,"wood:common":2,"ore:common":1},slot:"tool",xp:30})
]);
const materialKey=(id,grade)=>id+":"+grade;
function rankForXp(xp){return Math.min(100,1+Math.floor(Math.max(0,Number(xp)||0)/100));}
function recipeFor(id){return RECIPES.find(recipe=>recipe.id===String(id||""))||null;}
const STATION_REALMS=Object.freeze({"forge":"aether","arcane-loom":"aether","alembic":"verdant","workbench":"aether","tannery":"verdant","herbal-table":"verdant","shipyard":"tide","stone-yard":"aether","pyra-forge":"pyra","sky-arcane-loom":"sky","umbra-tannery":"umbra","frost-stone-yard":"frost"});
const PROFESSION_RECIPES=Object.freeze(getV3CraftingRecipes().map(recipe=>Object.freeze({id:recipe.id,profession:recipe.profession,rank:recipe.rank,realm:STATION_REALMS[recipe.station],station:recipe.station,materials:recipe.inputs,output:recipe.output,xp:Math.max(15,recipe.rank*15)})));
function recipeForProfession(id){return PROFESSION_RECIPES.find(recipe=>recipe.id===String(id||""))||null;}
function buildMaterialConsumption(recipe,userId,now){
 const entries=Object.entries(recipe.materials);
 const cases=entries.map(()=> "WHEN material_id=? AND grade=? THEN ?");
 const caseArgs=entries.flatMap(([key,quantity])=>{const [id,grade]=key.split(":");return [id,grade,quantity]});
 const where=entries.map(()=>"(material_id=? AND grade=? AND quantity>=?)");
 const whereArgs=entries.flatMap(([key,quantity])=>{const [id,grade]=key.split(":");return [id,grade,quantity]});
 return {sql:"UPDATE v3_gathering_materials SET quantity=quantity-(CASE "+cases.join(" ")+" ELSE 0 END),updated_at=? WHERE user_id=? AND ("+where.join(" OR ")+") AND (SELECT COUNT(*) FROM v3_gathering_materials WHERE user_id=? AND ("+where.join(" OR ")+"))=? ",args:[...caseArgs,now,userId,...whereArgs,userId,...whereArgs,entries.length]};
}
async function getCharacter(env,userId,slot){
  const row=await env.DB.prepare("SELECT character_json FROM v2_character_roster WHERE user_id=? AND slot=?").bind(userId,slot).first();
  return row?parse(row.character_json):null;
}
async function getCurrentRealm(env,userId){
  const row=await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(userId).first();
  return row?.realm_id||"aether";
}
function outputFor(character,slot){
  const lineageId=getV3LineageId(character);
  return getV3EquipmentForCharacter(character,slot).find(item=>item.id===lineageId+"-masterwork-"+slot)||null;
}
export async function handleV3Crafting(request,env,url,user,headers){
  if(url.pathname!=="/api/v3/crafting/state"&&url.pathname!=="/api/v3/crafting/craft"&&url.pathname!=="/api/v3/crafting/inventory")return null;
  if(request.method==="GET"&&url.pathname==="/api/v3/crafting/inventory"){
    const items=await env.DB.prepare("SELECT item_id,quantity,updated_at FROM v3_player_crafted_inventory WHERE user_id=? AND quantity>0 ORDER BY item_id").bind(user.id).all();
    return json({ok:true,items:items.results||[]},200,headers);
  }
  if(request.method==="GET"&&url.pathname==="/api/v3/crafting/state"){
    const slot=Number(url.searchParams.get("slot")||1);
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    const character=await getCharacter(env,user.id,slot);
    if(!character)return json({error:"That character slot does not exist."},404,headers);
    const [professions,materials,realm,craftedItems]=await Promise.all([
      env.DB.prepare("SELECT profession,xp,profession_rank,updated_at FROM v3_profession_progress WHERE user_id=? ORDER BY profession").bind(user.id).all(),
      env.DB.prepare("SELECT material_id,grade,quantity FROM v3_gathering_materials WHERE user_id=? AND quantity>0 ORDER BY material_id,grade").bind(user.id).all(),
      getCurrentRealm(env,user.id),
      env.DB.prepare("SELECT item_id,quantity,updated_at FROM v3_player_crafted_inventory WHERE user_id=? AND quantity>0 ORDER BY item_id").bind(user.id).all()
    ]);
    const progress=new Map((professions.results||[]).map(row=>[row.profession,{xp:Number(row.xp)||0,rank:Number(row.profession_rank)||1,updatedAt:Number(row.updated_at)||0}]));
    const visits=await env.DB.prepare("SELECT station_id FROM v3_crafting_station_visits WHERE user_id=?").bind(user.id).all();
    const visited=new Set((visits.results||[]).map(row=>row.station_id));
    const stationFor=recipe=>recipe.station||(recipe.slot==="weapon"?"forge":recipe.slot==="armor"?"tannery":"workbench");
    return json({ok:true,slot,realmId:realm,lineageId:getV3LineageId(character),speciesFamily:getV3SpeciesFamily(character),
      professions:V3_PROFESSIONS.map(name=>({name,...(progress.get(name)||{xp:0,rank:1,updatedAt:0})})),
      materials:materials.results||[],
      craftedItems:craftedItems.results||[],
      recipes:[...RECIPES.map(recipe=>({id:recipe.id,kind:"equipment",profession:recipe.profession,station:stationFor(recipe),stationVisited:visited.has(stationFor(recipe)),requiredRank:recipe.rank,requiredRealm:recipe.realm,inputs:recipe.materials,outputSlot:recipe.slot,xp:recipe.xp,available:realm===recipe.realm&&visited.has(stationFor(recipe))&&(progress.get(recipe.profession)?.rank||1)>=recipe.rank&&Boolean(outputFor(character,recipe.slot))})),...PROFESSION_RECIPES.map(recipe=>({id:recipe.id,kind:"item",profession:recipe.profession,station:recipe.station,stationVisited:visited.has(recipe.station),requiredRank:recipe.rank,requiredRealm:recipe.realm,inputs:recipe.materials,output:recipe.output,xp:recipe.xp,available:realm===recipe.realm&&visited.has(recipe.station)&&(progress.get(recipe.profession)?.rank||1)>=recipe.rank}))]},200,headers);
  }
  if(request.method==="POST"&&url.pathname==="/api/v3/crafting/craft"){
    const body=await request.json().catch(()=>({}));
    const slot=Number(body?.slot||1),equipmentRecipe=recipeFor(body?.recipeId),professionRecipe=recipeForProfession(body?.recipeId),recipe=equipmentRecipe||professionRecipe,requestId=String(body?.requestId||"");
    if(!Number.isInteger(slot)||slot<1||slot>3)return json({error:"Choose a valid character slot."},400,headers);
    if(!recipe)return json({error:"Unknown crafting recipe."},404,headers);
    if(!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return json({error:"A unique crafting request ID is required."},400,headers);
    const storedRequestId=user.id+":"+requestId;
    const prior=await env.DB.prepare("SELECT result_json FROM v3_crafting_requests WHERE user_id=? AND request_id=?").bind(user.id,storedRequestId).first();
    if(prior)return new Response(prior.result_json,{status:200,headers});
    const character=await getCharacter(env,user.id,slot);
    if(!character)return json({error:"That character slot does not exist."},404,headers);
    const realm=await getCurrentRealm(env,user.id);
    if(realm!==recipe.realm)return json({error:"Travel to the correct realm's workshop before crafting this item.",requiredRealm:recipe.realm},403,headers);
    const output=equipmentRecipe?outputFor(character,recipe.slot):null;
    if(equipmentRecipe&&!output)return json({error:"No anatomy-compatible masterwork item is authored for this character."},409,headers);
    const owned=equipmentRecipe?await env.DB.prepare("SELECT equipment_id FROM v3_character_equipment_inventory WHERE user_id=? AND slot=? AND equipment_id=?").bind(user.id,slot,output.id).first():null;
    if(owned)return json({error:"This character already owns this masterwork item."},409,headers);
    const profession=await env.DB.prepare("SELECT xp,profession_rank FROM v3_profession_progress WHERE user_id=? AND profession=?").bind(user.id,recipe.profession).first();
    const professionRank=Number(profession?.profession_rank)||1;
    if(professionRank<recipe.rank)return json({error:"Your profession rank is too low.",requiredRank:recipe.rank},403,headers);
    const stationId=recipe.station||(recipe.slot==="weapon"?"forge":recipe.slot==="armor"?"tannery":"workbench");
    const stationVisit=await env.DB.prepare("SELECT 1 AS ok FROM v3_crafting_station_visits WHERE user_id=? AND station_id=?").bind(user.id,stationId).first();
    if(!stationVisit)return json({error:"Visit the required crafting station before making this item.",requiredStation:stationId},403,headers);
    const now=Date.now();
    const entries=Object.entries(recipe.materials);
    const caseParts=entries.map(()=> "WHEN material_id=? AND grade=? THEN ?");
    const caseArgs=entries.flatMap(([key,quantity])=>{const [id,grade]=key.split(":");return [id,grade,quantity]});
    const whereParts=entries.map(()=>"(material_id=? AND grade=? AND quantity>=?)");
    const whereArgs=entries.flatMap(([key,quantity])=>{const [id,grade]=key.split(":");return [id,grade,quantity]});
    const consumeSql="UPDATE v3_gathering_materials SET quantity=quantity-(CASE "+caseParts.join(" ")+" ELSE 0 END),updated_at=? WHERE user_id=? AND ("+whereParts.join(" OR ")+") AND (SELECT COUNT(*) FROM v3_gathering_materials WHERE user_id=? AND ("+whereParts.join(" OR ")+"))=? AND NOT EXISTS(SELECT 1 FROM v3_character_equipment_inventory WHERE user_id=? AND slot=? AND equipment_id=?)";
    const consumeArgs=[...caseArgs,now,user.id,...whereArgs,user.id,...whereArgs,entries.length,user.id,slot,output?.id||""];
    const resultOutput=equipmentRecipe?{id:output.id,name:output.name,slot:output.slot,speciesFamily:output.speciesFamily,lineageId:output.lineageId}:{id:recipe.output.id,quantity:recipe.output.quantity,kind:"item"};
    const resultData={ok:true,requestId,slot,recipeId:recipe.id,profession:recipe.profession,professionXpAwarded:recipe.xp,output:resultOutput,craftedAt:now};
    const resultJson=JSON.stringify(resultData);
    const itemConsume=professionRecipe?buildMaterialConsumption(recipe,user.id,now):null;
    const batch=await env.DB.batch([
      env.DB.prepare(professionRecipe?itemConsume.sql:consumeSql).bind(...(professionRecipe?itemConsume.args:consumeArgs)),
      professionRecipe?env.DB.prepare("INSERT INTO v3_player_crafted_inventory(user_id,item_id,quantity,updated_at) SELECT ?,?,?,? WHERE changes()>0 ON CONFLICT(user_id,item_id) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id,recipe.output.id,recipe.output.quantity,now):env.DB.prepare("INSERT OR IGNORE INTO v3_character_equipment_inventory(user_id,slot,equipment_id,acquired_at,acquisition_source) SELECT ?,?,?,?,'profession-crafting' WHERE changes()>0").bind(user.id,slot,output.id,now),
      env.DB.prepare("INSERT INTO v3_profession_progress(user_id,profession,xp,profession_rank,updated_at) SELECT ?,?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,profession) DO UPDATE SET xp=xp+excluded.xp,profession_rank=MIN(100,1+CAST((xp+excluded.xp)/100 AS INTEGER)),updated_at=excluded.updated_at").bind(user.id,recipe.profession,recipe.xp,rankForXp((Number(profession?.xp)||0)+recipe.xp),now),
      env.DB.prepare("INSERT INTO v3_crafting_requests(request_id,user_id,recipe_id,result_json,created_at) SELECT ?,?,?,?,? WHERE changes()=1").bind(storedRequestId,user.id,recipe.id,resultJson,now)
    ]);
    if(!batch[0]?.meta?.changes)return json({error:"Crafting materials are insufficient or the item is already owned.",failedStep:"material-consumption"},409,headers);
    if(!batch[1]?.meta?.changes)return json({error:"The crafted item could not be added to this character's inventory.",failedStep:"inventory-insert"},409,headers);
    if(!batch[2]?.meta?.changes)return json({error:"Profession progress could not be recorded.",failedStep:"profession-progress"},409,headers);
    if(!batch[3]?.meta?.changes)return json({error:"The crafting request could not be recorded.",failedStep:"request-record"},409,headers);
    return json(resultData,201,headers);
  }
  return json({error:"Method not allowed."},405,headers);
}

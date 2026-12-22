const SAFE_PATH=/^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9._/-]+$/;
const VIEWS=["front","side","back","three-quarter"];
const ANIMATIONS=["idle","move","attack","dodge","hit","cast","gather"];
const MATERIALS=["baseColor","normal","roughness","metallic"];
const EQUIPMENT=["weapon","armor","gatheringTool"];

export function validateV3DAssetManifest(manifest,{fileExists=()=>false}={}){
 const errors=[],lineages=Array.isArray(manifest?.lineages)?manifest.lineages:[];
 const ids=new Set(),counts={human:0,elf:0,creature:0,notProduced:0,concept:0,prototype:0,productionReady:0};
 if(manifest?.schemaVersion!==1)errors.push("Unsupported manifest schema version.");
 if(lineages.length!==38)errors.push("Exactly 38 character lineages are required.");
 for(const lineage of lineages){
  if(!lineage||typeof lineage!=="object"){errors.push("A lineage entry is invalid.");continue;}
  const id=String(lineage.id||"");
  if(!/^[a-z0-9-]+$/.test(id)||ids.has(id))errors.push("Lineage IDs must be unique lowercase slugs: "+id);
  ids.add(id);
  if(!["human","elf","creature"].includes(lineage.kind))errors.push(id+": kind must be human, elf or creature.");
  else counts[lineage.kind]++;
  if(!["humanoid","dragon","winged","quadruped","serpentine","aquatic","spirit","golem"].includes(lineage.rigFamily))errors.push(id+": rig family is missing or unsupported.");
  if(!["not-produced","concept","prototype","production-ready"].includes(lineage.status))errors.push(id+": asset status is invalid.");
  else if(lineage.status==="not-produced")counts.notProduced++;
  else if(lineage.status==="concept")counts.concept++;
  else if(lineage.status==="prototype")counts.prototype++;
  else counts.productionReady++;
  for(const key of ["views","animations","signatureEquipment"]){
   const required=lineage.required?.[key];
   if(!Array.isArray(required)||!required.length)errors.push(id+": required "+key+" are missing.");
  }
  if(lineage.status!=="production-ready")continue;
  const assets=lineage.assets||{};
  const paths=[assets.glb,assets.rig,...(assets.materials||[]),...(assets.renders||[]),...(assets.animations||[]),...EQUIPMENT.map(key=>assets.equipment?.[key])];
  for(const path of paths){
   if(typeof path!=="string"||!SAFE_PATH.test(path)||!fileExists(path))errors.push(id+": missing or unsafe production asset path "+String(path));
  }
  const renderNames=(assets.renders||[]).map(item=>String(item).split("/").pop().split(".")[0]);
  for(const view of VIEWS)if(!renderNames.some(name=>name.includes(view)))errors.push(id+": missing "+view+" render.");
  const animationNames=(assets.animations||[]).map(item=>String(item).split("/").pop().split(".")[0]);
  for(const animation of ANIMATIONS)if(!animationNames.some(name=>name.includes(animation)))errors.push(id+": missing "+animation+" animation.");
  if((assets.materials||[]).length<MATERIALS.length)errors.push(id+": incomplete PBR material map set.");
  for(const equipment of EQUIPMENT)if(!assets.equipment?.[equipment])errors.push(id+": missing signature "+equipment+" asset.");
 }
 if(counts.human!==5)errors.push("Exactly five legacy human variants are required.");
 if(counts.elf!==3)errors.push("Exactly three elven starter archetypes are required.");
 if(counts.creature!==30)errors.push("Exactly thirty magical creature lineages are required.");
 return {ok:errors.length===0,errors,counts,total:lineages.length};
}

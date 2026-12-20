/* Grand Concordance RPG — Version 3 procedural 3D asset catalogue.
 * Runtime-generated Babylon.js meshes. This is a stylized production-ready blockout
 * catalogue, not a substitute for individually sculpted high-poly source meshes.
 * 7-star content is deliberately absent and rejected by every public builder.
 */
export const GC_ASSET_STARS = Object.freeze([1, 2, 3, 4, 5, 6]);
export const GC_BRANCHES = Object.freeze(["Terrafort Legion", "Naval Defence", "Aerial Defence", "Concordant Vanguard"]);
export const GC_HUMAN_VARIANTS = Object.freeze(["Hybrid", "Mage", "Knight", "Ranger", "Scholar"]);
export const GC_CREATURE_VARIANTS = Object.freeze([
  "Aetherwing Dragon", "Ember Dragon", "Frost Dragon", "Verdant Dragon", "Storm Dragon",
  "Celestial Phoenix", "Moon Phoenix", "Griffin", "Hippogriff", "Kitsune", "Celestial Fox",
  "Shadow Wolf", "Dire Wolf", "Moon Stag", "Crystal Elk", "Thunder Roc", "Basilisk",
  "Wyvern", "Drake", "Serpent Wyrm", "Leviathan", "Siren", "Naga", "Faerie", "Dryad",
  "Golem", "Stoneborn Giant", "Unicorn", "Pegasus", "Manticore"
]);
export const GC_TOOL_TYPES = Object.freeze(["Pickaxe", "Axe", "Shovel", "Fishing Rod", "Sickle", "Mining Hammer"]);
export const GC_WEAPON_TYPES = Object.freeze(["Sword", "Greatsword", "Spear", "Bow", "Daggers", "Staff", "Mace", "Crossbow"]);
export const GC_ARMOUR_SLOTS = Object.freeze(["Helmet", "Chest Armour", "Gloves", "Leggings", "Boots", "Shield"]);
const palettes = [
  {name:"Ironwood", metal:"#777f88", accent:"#8d7554", glow:"#b7c4d0"},
  {name:"Tideglass", metal:"#477d91", accent:"#b5d9df", glow:"#73c8d8"},
  {name:"Stormsilver", metal:"#647f9d", accent:"#d4dce8", glow:"#8bc7f4"},
  {name:"Concordant", metal:"#9a8252", accent:"#e5d4a0", glow:"#f1d98a"},
  {name:"Verdant", metal:"#567b55", accent:"#a4bd76", glow:"#9bdc91"},
  {name:"Umbral", metal:"#554e6f", accent:"#aa8bc8", glow:"#c5a6f5"}
];
const tierNames = ["Recruit", "Field", "Veteran", "Heroic", "Regal", "Ascendant"];
const tierScale = [0.88, 0.94, 1, 1.07, 1.14, 1.22];
const safe = (value, allowed, fallback) => allowed.includes(value) ? value : fallback;
export function getGCAssetManifest() {
  const entries = [];
  for (const branch of GC_BRANCHES) {
    const branchKey = branch.toLowerCase().replace(/[^a-z]+/g,"-");
    for (const star of GC_ASSET_STARS) {
      const palette = palettes[(star - 1 + GC_BRANCHES.indexOf(branch)) % palettes.length];
      for (const type of GC_TOOL_TYPES) entries.push({id:`tool-${branchKey}-${type.toLowerCase().replace(/[^a-z]+/g,"-")}-${star}`,category:"tool",type,branch,star,tier:tierNames[star-1],palette:palette.name,scale:tierScale[star-1]});
      for (const type of GC_WEAPON_TYPES) entries.push({id:`weapon-${branchKey}-${type.toLowerCase().replace(/[^a-z]+/g,"-")}-${star}`,category:"weapon",type,branch,star,tier:tierNames[star-1],palette:palette.name,scale:tierScale[star-1]});
      for (const type of GC_ARMOUR_SLOTS) entries.push({id:`armour-${branchKey}-${type.toLowerCase().replace(/[^a-z]+/g,"-")}-${star}`,category:"armour",type,branch,star,tier:tierNames[star-1],palette:palette.name,scale:tierScale[star-1]});
    }
  }
  for (const kind of ["Human","Magical Creature"]) {
    const variants = kind === "Human" ? GC_HUMAN_VARIANTS : GC_CREATURE_VARIANTS;
    for (const variant of variants) for (const star of GC_ASSET_STARS) {
      entries.push({id:`character-${kind.toLowerCase().replace(/ /g,"-")}-${variant.toLowerCase().replace(/[^a-z]+/g,"-")}-${star}`,category:"character",kind,variant,star,tier:tierNames[star-1],scale:tierScale[star-1]});
    }
  }
  return Object.freeze(entries.map(entry => Object.freeze(entry)));
}
export const GC_ASSET_MANIFEST = getGCAssetManifest();
export const GC_ASSET_COUNTS = Object.freeze({
  characters: (GC_HUMAN_VARIANTS.length + GC_CREATURE_VARIANTS.length) * 6,
  tools: GC_BRANCHES.length * GC_TOOL_TYPES.length * 6,
  weapons: GC_BRANCHES.length * GC_WEAPON_TYPES.length * 6,
  armourPieces: GC_BRANCHES.length * GC_ARMOUR_SLOTS.length * 6,
  total: GC_ASSET_MANIFEST.length
});
export function findGCAsset(id) { return GC_ASSET_MANIFEST.find(item => item.id === id) || null; }
function assertStar(star) {
  if (!GC_ASSET_STARS.includes(Number(star))) throw new RangeError("Only 1-star through 6-star assets are available. 7-star assets are excluded.");
  return Number(star);
}
function makeMaterial(B, scene, name, color, metallic=0.15, emissive=0) {
  const m = new B.StandardMaterial(name, scene);
  m.diffuseColor = B.Color3.FromHexString(color);
  m.specularColor = new B.Color3(0.45,0.45,0.45);
  m.specularPower = 64;
  m.metallic = metallic;
  if (emissive) m.emissiveColor = B.Color3.FromHexString(color).scale(emissive);
  return m;
}
function addBox(B, scene, root, name, mat, pos, size, bevel=0) {
  const mesh = B.MeshBuilder.CreateBox(name,{width:size[0],height:size[1],depth:size[2]},scene);
  mesh.parent=root; mesh.position.set(...pos); mesh.material=mat;
  if (bevel && B.MeshBuilder.CreateBox) mesh.metadata={bevelHint:bevel};
  return mesh;
}
function addCylinder(B, scene, root, name, mat, pos, height, top, bottom, rotation=null) {
  const mesh=B.MeshBuilder.CreateCylinder(name,{height,diameterTop:top,diameterBottom:bottom,tessellation:12},scene);
  mesh.parent=root;mesh.position.set(...pos);mesh.material=mat;
  if(rotation)mesh.rotation.set(...rotation);
  return mesh;
}
function addSphere(B, scene, root, name, mat, pos, scale) {
  const mesh=B.MeshBuilder.CreateSphere(name,{diameter:1,segments:16},scene);
  mesh.parent=root;mesh.position.set(...pos);mesh.scaling.set(...scale);mesh.material=mat;return mesh;
}
function finishRoot(root, star) {
  root.metadata={...(root.metadata||{}),grandConcordanceAsset:true,star,rarity:tierNames[star-1],sevenStarExcluded:true};
  return root;
}
export function createGCEquipmentModel(B, scene, spec={}) {
  const star=assertStar(spec.star ?? 1), category=safe(spec.category,["tool","weapon","armour"],"weapon");
  const type=String(spec.type||"Sword"), branch=safe(spec.branch,GC_BRANCHES,GC_BRANCHES[0]);
  const branchIndex=GC_BRANCHES.indexOf(branch), palette=palettes[(star-1+branchIndex)%palettes.length], scale=tierScale[star-1];
  const root=new B.TransformNode(`gc-${category}-${type}-${star}`,scene);root.scaling.setAll(scale);
  const metal=makeMaterial(B,scene,"gc-metal-"+star,palette.metal,.72);
  const trim=makeMaterial(B,scene,"gc-trim-"+star,palette.accent,.48);
  const glow=makeMaterial(B,scene,"gc-glow-"+star,palette.glow,.2,star>=4?.28:.06);
  const wood=makeMaterial(B,scene,"gc-wood-"+star,branchIndex===1?"#654d3e":"#72583e",.05);
  const gem=addSphere(B,scene,root,"rarity-core",glow,[0,0,0],[.17+star*.012,.17+star*.012,.17+star*.012]);
  if(category==="tool"){
    addCylinder(B,scene,root,"tool-handle",wood,[0,0,0],1.65,.105,.13);
    if(type==="Pickaxe"){
      addBox(B,scene,root,"pickaxe-head",metal,[0,.82,0],[.92,.16,.2]);
      addCylinder(B,scene,root,"pickaxe-point",metal,[-.48,.82,0],.36,0,.16,[0,0,Math.PI/2]);
      addCylinder(B,scene,root,"pickaxe-point-right",metal,[.48,.82,0],.24,0,.14,[0,0,-Math.PI/2]);
    } else if(type==="Axe"){
      addBox(B,scene,root,"axe-eye",trim,[0,.68,0],[.22,.24,.25]);
      addCylinder(B,scene,root,"axe-blade",metal,[.35,.78,0],.7,.04,.42,[0,0,-Math.PI/2]);
    } else if(type==="Shovel"){
      addBox(B,scene,root,"shovel-socket",trim,[0,.72,0],[.2,.2,.2]);
      addCylinder(B,scene,root,"shovel-blade",metal,[0,1.02,0],.56,.12,.46);
    } else if(type==="Fishing Rod"){
      addCylinder(B,scene,root,"rod-tip",trim,[0,.95,0],.5,.025,.06);
      addCylinder(B,scene,root,"rod-reel",metal,[.13,.18,0],.2,.2,.2);
    } else if(type==="Sickle"){
      addCylinder(B,scene,root,"sickle-neck",metal,[0,.75,0],.35,.08,.12);
      addCylinder(B,scene,root,"sickle-curve",metal,[.22,.93,0],.62,.025,.11,[0,0,Math.PI/2]);
    } else {
      addBox(B,scene,root,"hammer-head",metal,[0,.85,0],[.7,.28,.28]);
    }
  } else if(category==="weapon"){
    if(type==="Bow"){
      addCylinder(B,scene,root,"bow-limb",trim,[0,.2,0],2.1,.06,.1,[0,0,Math.PI/2]);
      addCylinder(B,scene,root,"bow-grip",wood,[0,0,.04],.36,.12,.12);
      addCylinder(B,scene,root,"bow-string",glow,[0,0,-.04],1.75,.012,.012);
    } else if(type==="Staff"){
      addCylinder(B,scene,root,"staff-shaft",wood,[0,0,0],2.15,.075,.09);
      addSphere(B,scene,root,"staff-orb",glow,[0,1.13,0],[.34,.34,.34]);
      for(let i=0;i<4;i++){const fin=addCylinder(B,scene,root,"staff-crown-"+i,trim,[Math.cos(i*Math.PI/2)*.2,1.12,Math.sin(i*Math.PI/2)*.2],.48,.02,.09);fin.rotation.z=Math.cos(i*Math.PI/2)*.7;fin.rotation.x=Math.sin(i*Math.PI/2)*.7;}
    } else if(type==="Spear"){
      addCylinder(B,scene,root,"spear-shaft",wood,[0,0,0],2.2,.06,.075);
      addCylinder(B,scene,root,"spearhead",metal,[0,1.18,0],.62,0,.25);
      addBox(B,scene,root,"spear-guard",trim,[0,.92,0],[.34,.08,.12]);
    } else if(type==="Daggers"){
      for(const side of [-1,1]){addCylinder(B,scene,root,"dagger-blade-"+side,metal,[side*.22,.34,0],.85,.02,.15);addCylinder(B,scene,root,"dagger-grip-"+side,wood,[side*.22,-.18,0],.32,.09,.09);}
    } else if(type==="Mace"){
      addCylinder(B,scene,root,"mace-shaft",wood,[0,-.05,0],1.45,.08,.1);
      addSphere(B,scene,root,"mace-head",metal,[0,.78,0],[.42,.42,.42]);
      for(let i=0;i<6;i++){const spike=addCylinder(B,scene,root,"mace-spike-"+i,trim,[Math.cos(i*Math.PI/3)*.24,.78,Math.sin(i*Math.PI/3)*.24],.28,0,.09);spike.rotation.z=Math.PI/2;}
    } else if(type==="Crossbow"){
      addBox(B,scene,root,"crossbow-stock",wood,[0,0,0],[.22,1.2,.2]);
      addBox(B,scene,root,"crossbow-limbs",metal,[0,.48,0],[1.25,.12,.18]);
      addBox(B,scene,root,"crossbow-rail",trim,[0,.15,.12],[.12,.85,.12]);
    } else {
      addCylinder(B,scene,root,"weapon-grip",wood,[0,-.55,0],.5,.1,.12);
      addBox(B,scene,root,"weapon-guard",trim,[0,-.25,0],[.68,.12,.16]);
      if(type==="Greatsword")addBox(B,scene,root,"weapon-blade",metal,[0,.48,0],[.3,1.45,.12]);
      else addBox(B,scene,root,"weapon-blade",metal,[0,.38,0],[.19,1.12,.1]);
      addSphere(B,scene,root,"pommel",glow,[0,-.84,0],[.18,.18,.18]);
    }
  } else {
    const armourType=type;
    if(armourType==="Helmet"){
      addSphere(B,scene,root,"helmet-shell",metal,[0,.2,0],[.8,.75,.72]);
      addBox(B,scene,root,"helmet-brow",trim,[0,.12,.34],[.72,.13,.12]);
      addBox(B,scene,root,"helmet-noseguard",metal,[0,-.08,.39],[.13,.35,.12]);
    } else if(armourType==="Chest Armour"){
      addBox(B,scene,root,"cuirass",metal,[0,0,0],[.95,1.12,.42]);
      addBox(B,scene,root,"chest-emblem",glow,[0,.12,.24],[.24,.3,.05]);
      for(const side of [-1,1])addBox(B,scene,root,"pauldron-"+side,trim,[side*.57,.42,0],[.42,.28,.48]);
    } else if(armourType==="Gloves"){
      for(const side of [-1,1]){addBox(B,scene,root,"gauntlet-"+side,metal,[side*.25,0,0],[.34,.5,.28]);addBox(B,scene,root,"knuckle-"+side,trim,[side*.25,.19,.16],[.3,.12,.06]);}
    } else if(armourType==="Leggings"){
      for(const side of [-1,1])addBox(B,scene,root,"greave-"+side,metal,[side*.23,0,0],[.36,.95,.34]);
    } else if(armourType==="Boots"){
      for(const side of [-1,1]){addBox(B,scene,root,"boot-shaft-"+side,metal,[side*.22,.15,0],[.35,.52,.34]);addBox(B,scene,root,"boot-toe-"+side,trim,[side*.22,-.17,.14],[.38,.18,.52]);}
    } else {
      addCylinder(B,scene,root,"shield-boss",glow,[0,0,.1],.18,.25,.25,[Math.PI/2,0,0]);
      addBox(B,scene,root,"shield-face",metal,[0,0,0],[.85,1.15,.14]);
      addBox(B,scene,root,"shield-cross",trim,[0,0,.09],[.12,.9,.04]);
    }
  }
  root.metadata={category,type,branch,star,rarity:tierNames[star-1],palette:palette.name,sevenStarExcluded:true};
  return root;
}
export function createGCCharacterModel(B, scene, spec={}) {
  const star=assertStar(spec.star ?? 1), kind=safe(spec.kind,["Human","Magical Creature"],"Human");
  const variants=kind==="Human"?GC_HUMAN_VARIANTS:GC_CREATURE_VARIANTS;
  const variant=safe(spec.variant,variants,variants[0]), branch=safe(spec.branch,GC_BRANCHES,GC_BRANCHES[0]);
  const palette=palettes[(star-1+GC_BRANCHES.indexOf(branch))%palettes.length], scale=tierScale[star-1];
  const root=new B.TransformNode("gc-character-"+variant.toLowerCase().replace(/[^a-z]+/g,"-")+"-"+star,scene);
  root.scaling.setAll(scale);
  const skin=makeMaterial(B,scene,"gc-character-skin-"+star,kind==="Human"?"#b88e70":palette.accent,.08);
  const cloth=makeMaterial(B,scene,"gc-character-cloth-"+star,palette.metal,.28);
  const armour=makeMaterial(B,scene,"gc-character-armour-"+star,palette.accent,.68);
  const glow=makeMaterial(B,scene,"gc-character-glow-"+star,palette.glow,.2,star>=4?.22:.04);
  const part=(mesh,mat,x,y,z,sx=1,sy=1,sz=1)=>{mesh.parent=root;mesh.position.set(x,y,z);mesh.scaling.set(sx,sy,sz);mesh.material=mat;return mesh;};
  const lower=variant.toLowerCase();
  if(kind==="Human" || ["faerie","dryad","golem","stoneborn giant","siren","naga"].includes(lower)){
    const tall=lower.includes("giant")?1.3:1;
    part(B.MeshBuilder.CreateBox("character-torso",{width:.78,height:1.05,depth:.4},scene),cloth,0,1.35,0,1,1,1);
    part(B.MeshBuilder.CreateSphere("character-head",{diameter:.8,segments:16},scene),skin,0,2.12,0,.52,.58,.5);
    for(const side of [-1,1]){
      part(B.MeshBuilder.CreateCapsule("character-arm",{height:.86,radius:.13},scene),cloth,side*.52,1.35,0,1,1,1);
      part(B.MeshBuilder.CreateCapsule("character-leg",{height:.9,radius:.16},scene),armour,side*.22,.48,0,1,1,1);
      if(lower.includes("dragon")||lower.includes("faerie"))part(B.MeshBuilder.CreatePlane("character-wing",{width:1.05,height:1.15,sideOrientation:B.Mesh.DOUBLESIDE},scene),glow,side*.68,1.58,-.28,1,1,1);
    }
    part(B.MeshBuilder.CreateBox("character-belt",{width:.84,height:.13,depth:.46},scene),armour,0,.93,0);
    if(lower==="mage"||lower==="scholar"){part(B.MeshBuilder.CreateCylinder("character-focus",{height:.8,diameter:.12},scene),armour,.78,1.18,.08);part(B.MeshBuilder.CreateSphere("character-focus-gem",{diameter:.3},scene),glow,.78,1.6,.08);}
    if(lower==="knight")part(B.MeshBuilder.CreateBox("character-shoulder-crest",{width:1.2,height:.22,depth:.48},scene),armour,0,1.82,0);
    if(lower==="ranger")part(B.MeshBuilder.CreateCylinder("character-quiver",{height:.78,diameter:.2},scene),armour,-.42,1.42,-.25);
    root.scaling.scaleInPlace(tall);
  } else {
    // Creature silhouettes are intentionally species-specific: winged, quadruped,
    // serpentine and horned families never inherit human-held gear geometry.
    const winged=/dragon|wyvern|drake|phoenix|griffin|hippogriff|roc|pegasus/.test(lower);
    const serpentine=/serpent|leviathan|naga|basilisk|siren/.test(lower);
    const quadruped=/fox|wolf|stag|elk|unicorn|manticore/.test(lower);
    if(winged){
      part(B.MeshBuilder.CreateSphere("creature-body",{diameter:1,segments:18},scene),skin,0,1.1,0,.72,.55,1.15);
      part(B.MeshBuilder.CreateSphere("creature-head",{diameter:.72,segments:16},scene),skin,0,1.55,.88,.48,.42,.5);
      for(const side of [-1,1]){part(B.MeshBuilder.CreatePlane("creature-wing",{width:1.8,height:1.25,sideOrientation:B.Mesh.DOUBLESIDE},scene),cloth,side*.82,1.55,-.18,1,1,1);part(B.MeshBuilder.CreateCapsule("creature-leg",{height:.62,radius:.13},scene),armour,side*.38,.4,.5);}
      part(B.MeshBuilder.CreateCylinder("creature-tail",{height:1.2,diameterTop:.03,diameterBottom:.18},scene),skin,0,.9,-1.05,1,1,1);
    } else if(serpentine){
      for(let i=0;i<5;i++)part(B.MeshBuilder.CreateSphere("serpent-coil",{diameter:.8,segments:14},scene),skin,0,.58,-.2-i*.27,.62,.48,.65);
      part(B.MeshBuilder.CreateSphere("serpent-head",{diameter:.8,segments:16},scene),skin,0,1.2,.8,.58,.45,.62);
      part(B.MeshBuilder.CreateCylinder("serpent-crest",{height:.4,diameterTop:0,diameterBottom:.2},scene),armour,0,1.62,.72);
    } else if(quadruped){
      part(B.MeshBuilder.CreateSphere("beast-body",{diameter:1,segments:16},scene),skin,0,.95,0,.8,.55,1.1);
      part(B.MeshBuilder.CreateSphere("beast-head",{diameter:.7,segments:14},scene),skin,0,1.38,.82,.5,.48,.55);
      for(const side of [-1,1])for(const z of [-.55,.55])part(B.MeshBuilder.CreateCapsule("beast-leg",{height:.72,radius:.14},scene),armour,side*.42,.38,z);
      part(B.MeshBuilder.CreateCylinder("beast-tail",{height:.85,diameterTop:.02,diameterBottom:.16},scene),skin,0,1,-.9);
      if(/stag|elk|unicorn/.test(lower))for(const side of [-1,1])part(B.MeshBuilder.CreateCylinder("beast-horn",{height:.65,diameterTop:0,diameterBottom:.1},scene),glow,side*.22,1.85,.72,[1,1,1]);
    } else {
      part(B.MeshBuilder.CreateSphere("creature-core",{diameter:1,segments:16},scene),skin,0,1.05,0,1,.9,1);
      for(let i=0;i<6;i++){const spike=part(B.MeshBuilder.CreateCylinder("creature-spike",{height:.5,diameterTop:0,diameterBottom:.18},scene),armour,Math.cos(i*Math.PI/3)*.65,1.35,Math.sin(i*Math.PI/3)*.65);spike.rotation.z=.4;}
    }
  }
  if(star>=4){
    for(let i=0;i<Math.min(6,star);i++){const ring=B.MeshBuilder.CreateTorus("rarity-halo-"+i,{diameter:1.2+i*.18,thickness:.025},scene);ring.parent=root;ring.position.y=2.6+i*.07;ring.material=glow;ring.rotation.x=Math.PI/2;}
  }
  root.metadata={category:"character",kind,variant,branch,star,rarity:tierNames[star-1],palette:palette.name,speciesSpecific:true,sevenStarExcluded:true};
  return root;
}

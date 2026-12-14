// Server-owned companion equipment and training catalogue.
export const V2_COMPANION_GEAR = Object.freeze({
  "warden-claw":{id:"warden-claw",name:"Warden's Clawguards",slot:"weapon",minRank:1,power:4,wood:2,stone:1,essence:0,bonus:{damage:.04}},
  "thornwake-bow":{id:"thornwake-bow",name:"Thornwake Companion Bow",slot:"weapon",minRank:6,power:8,wood:3,stone:1,essence:1,bonus:{range:.08}},
  "cinderheart-focus":{id:"cinderheart-focus",name:"Cinderheart Focus",slot:"weapon",minRank:21,power:12,wood:1,stone:3,essence:2,bonus:{abilityDamage:.07}},
  "tideglass-trident":{id:"tideglass-trident",name:"Tideglass Trident",slot:"weapon",minRank:26,power:15,wood:1,stone:3,essence:3,bonus:{damage:.06}},
  "cloudstep-greaves":{id:"cloudstep-greaves",name:"Cloudstep Harness",slot:"armor",minRank:31,power:12,wood:3,stone:2,essence:2,bonus:{move:.06}},
  "nightglass-mantle":{id:"nightglass-mantle",name:"Nightglass Mantle",slot:"armor",minRank:36,power:16,wood:2,stone:2,essence:3,bonus:{damageReduction:.06}},
  "titanwake-plate":{id:"titanwake-plate",name:"Titanwake Companion Plate",slot:"armor",minRank:41,power:22,wood:3,stone:5,essence:4,bonus:{damageReduction:.1}},
  "aether-circlet":{id:"aether-circlet",name:"Aetherion Circlet",slot:"charm",minRank:1,power:5,wood:1,stone:1,essence:2,bonus:{xp:.05}},
  "verdant-heart":{id:"verdant-heart",name:"Verdant Heartstone",slot:"charm",minRank:6,power:8,wood:2,stone:1,essence:2,bonus:{healthRegen:.25}},
  "stormglass-eye":{id:"stormglass-eye",name:"Stormglass Eye",slot:"charm",minRank:31,power:14,wood:1,stone:2,essence:4,bonus:{range:.1}},
  "umbral-seal":{id:"umbral-seal",name:"Umbral Seal",slot:"charm",minRank:36,power:18,wood:1,stone:2,essence:5,bonus:{cooldown:.06}},
  "frostbound-star":{id:"frostbound-star",name:"Frostbound Star",slot:"charm",minRank:41,power:22,wood:2,stone:4,essence:5,bonus:{abilityDamage:.1}}
});
export const V2_COMPANION_TRAINING = Object.freeze({xp:50,wood:2,stone:2,essence:1,cooldownMs:300000});
export function normalizeCompanionGear(value){
  const gear=value&&typeof value==="object"&&!Array.isArray(value)?value:{};
  const owned=Array.isArray(gear.owned)?gear.owned.filter(id=>Object.hasOwn(V2_COMPANION_GEAR,id)).slice(0,36):[];
  const equipped=gear.equipped&&typeof gear.equipped==="object"?gear.equipped:{};
  const safe={};
  for(const slot of ["weapon","armor","charm"]){const id=String(equipped[slot]||"");safe[slot]=owned.includes(id)&&V2_COMPANION_GEAR[id]?.slot===slot?id:null;}
  return {owned,equipped:safe,lastTrainingAt:Math.max(0,Number(gear.lastTrainingAt)||0)};
}

export function getV2CompanionFacilityProfile(value){
  const level=Math.max(0,Math.min(12,Math.floor(Number(value)||0)));
  if(level<4)return {level,name:"Locked",unlocked:false,training:{xp:0,cooldownMs:V2_COMPANION_TRAINING.cooldownMs}};
  if(level>=12)return {level,name:"Sevenfold Foundry",unlocked:true,training:{xp:125,cooldownMs:180000},perks:["Masterwork crafting access","Elite companion training","Three-minute recovery","Sevenfold facility tier"]};
  if(level>=11)return {level,name:"Concordant Armory",unlocked:true,training:{xp:110,cooldownMs:180000},perks:["Advanced armament access","Elite companion training","Three-minute recovery"]};
  if(level>=10)return {level,name:"Aetheric Workshop",unlocked:true,training:{xp:100,cooldownMs:210000},perks:["Arcane crafting access","Expert companion training","Three-and-a-half-minute recovery"]};
  if(level>=9)return {level,name:"Masterwork Forge",unlocked:true,training:{xp:90,cooldownMs:240000},perks:["Masterwork recipe access","Expert companion training","Four-minute recovery"]};
  if(level>=8)return {level,name:"Concordant Sanctuary",unlocked:true,training:{xp:75,cooldownMs:240000},perks:["Advanced training","Four-minute recovery"]};
  if(level>=6)return {level,name:"Veteran Training Yard",unlocked:true,training:{xp:75,cooldownMs:V2_COMPANION_TRAINING.cooldownMs},perks:["Advanced training"]};
  return {level,name:"Infirmary & Barracks",unlocked:true,training:{xp:V2_COMPANION_TRAINING.xp,cooldownMs:V2_COMPANION_TRAINING.cooldownMs},perks:["Companion equipment","Standard training"]};
}

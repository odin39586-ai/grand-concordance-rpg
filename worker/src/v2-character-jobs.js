// Server-owned combat and traversal profiles for unlocked companion jobs.
export const V2_CHARACTER_JOBS = Object.freeze({
  commander:{damage:1,move:1,cooldown:1,range:1},
  vanguard:{damage:1.16,move:.94,cooldown:1.04,range:.96},
  pathfinder:{damage:.96,move:1.14,cooldown:.9,range:1.22},
  spellkeeper:{damage:1.08,move:1,cooldown:1.02,range:1.08}
});
export const V2_JOB_ABILITIES = Object.freeze({
  commander:{id:"concordant-focus",name:"Concordant Focus",cooldownMs:9000,damageScale:1.5,rangeScale:1.15},
  vanguard:{id:"seismic-cleave",name:"Seismic Cleave",cooldownMs:10500,damageScale:1.85,rangeScale:.9},
  pathfinder:{id:"farshot-volley",name:"Farshot Volley",cooldownMs:8500,damageScale:1.55,rangeScale:1.65},
  spellkeeper:{id:"sevenfold-nova",name:"Sevenfold Nova",cooldownMs:12000,damageScale:1.7,rangeScale:1.3}
});
export function normalizeV2CharacterJob(value){
  const job=String(value||"commander").trim().toLowerCase();
  return Object.hasOwn(V2_CHARACTER_JOBS,job)?job:"commander";
}
export function v2JobProfile(value){
  return V2_CHARACTER_JOBS[normalizeV2CharacterJob(value)];
}
export function v2JobAbility(value){
  return V2_JOB_ABILITIES[normalizeV2CharacterJob(value)];
}

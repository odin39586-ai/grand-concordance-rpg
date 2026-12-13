// Server-owned combat profiles, signature abilities and character-specific move progression.
export const V2_CHARACTER_JOBS = Object.freeze({
  commander:{damage:1,move:1,cooldown:1,range:1,defence:1,animation:"standard"},
  vanguard:{damage:1.16,move:.94,cooldown:1.04,range:.96,defence:1.12,animation:"heavy"},
  pathfinder:{damage:.96,move:1.14,cooldown:.9,range:1.22,defence:.94,animation:"agile"},
  spellkeeper:{damage:1.08,move:1,cooldown:1.02,range:1.08,defence:1,animation:"arcane"}
});
export const V2_JOB_ABILITIES = Object.freeze({
  commander:{id:"concordant-focus",name:"Concordant Focus",cooldownMs:9000,damageScale:1.5,rangeScale:1.15},
  vanguard:{id:"seismic-cleave",name:"Seismic Cleave",cooldownMs:10500,damageScale:1.85,rangeScale:.9},
  pathfinder:{id:"farshot-volley",name:"Farshot Volley",cooldownMs:8500,damageScale:1.55,rangeScale:1.65},
  spellkeeper:{id:"sevenfold-nova",name:"Sevenfold Nova",cooldownMs:12000,damageScale:1.7,rangeScale:1.3}
});
export const V2_JOB_MOVESETS = Object.freeze({
  commander:{
    name:"Concordant Commander",description:"A balanced field leader who strengthens allies and adapts to the fight.",
    moves:[
      {id:"measured-strike",name:"Measured Strike",level:1,kind:"attack",description:"A reliable opening strike."},
      {id:"rallying-guard",name:"Rallying Guard",level:5,kind:"defence",description:"Brace and steady nearby allies."},
      {id:"concordant-focus",name:"Concordant Focus",level:10,kind:"signature",description:"A focused strike that rewards precise timing."},
      {id:"united-front",name:"United Front",level:20,kind:"ultimate",description:"Raise a short-lived defensive field for the party."}
    ]
  },
  vanguard:{
    name:"Concordant Vanguard",description:"A heavy frontline specialist built around stagger, resilience and close-range pressure.",
    moves:[
      {id:"iron-cleave",name:"Iron Cleave",level:1,kind:"attack",description:"A broad, weighty melee arc."},
      {id:"bulwark-guard",name:"Bulwark Guard",level:5,kind:"defence",description:"Reduce incoming damage while holding position."},
      {id:"seismic-cleave",name:"Seismic Cleave",level:10,kind:"signature",description:"A ground-breaking blow that staggers the target."},
      {id:"ironheart-rally",name:"Ironheart Rally",level:20,kind:"ultimate",description:"A rallying surge that reinforces the whole party."}
    ]
  },
  pathfinder:{
    name:"Seven-Realm Pathfinder",description:"A mobile scout who excels at range, evasive movement and marking priority targets.",
    moves:[
      {id:"quickshot",name:"Quickshot",level:1,kind:"attack",description:"A fast ranged attack."},
      {id:"fleetstep-dodge",name:"Fleetstep Dodge",level:5,kind:"mobility",description:"A quick evasive dash with a brief recovery window."},
      {id:"farshot-volley",name:"Farshot Volley",level:10,kind:"signature",description:"A long-range volley against a marked target."},
      {id:"marked-horizon",name:"Marked Horizon",level:20,kind:"ultimate",description:"Expose nearby threats and empower the party's next strikes."}
    ]
  },
  spellkeeper:{
    name:"Sevenfold Spellkeeper",description:"An arcane combatant who controls space with ranged magic and protective wards.",
    moves:[
      {id:"arcane-lance",name:"Arcane Lance",level:1,kind:"attack",description:"A precise bolt of condensed aether."},
      {id:"aether-ward",name:"Aether Ward",level:5,kind:"defence",description:"Raise a brief protective ward."},
      {id:"sevenfold-nova",name:"Sevenfold Nova",level:10,kind:"signature",description:"Release a layered burst of sevenfold energy."},
      {id:"concordant-constellation",name:"Concordant Constellation",level:20,kind:"ultimate",description:"Create a radiant field that slows threats and supports allies."}
    ]
  }
});
export function normalizeV2CharacterJob(value){
  const job=String(value||"commander").trim().toLowerCase();
  return Object.hasOwn(V2_CHARACTER_JOBS,job)?job:"commander";
}
export function v2JobProfile(value){return V2_CHARACTER_JOBS[normalizeV2CharacterJob(value)];}
export function v2JobAbility(value){return V2_JOB_ABILITIES[normalizeV2CharacterJob(value)];}
export function v2JobMoves(value,level=1){
  const job=normalizeV2CharacterJob(value),safeLevel=Math.max(1,Math.min(100,Math.floor(Number(level)||1)));
  return V2_JOB_MOVESETS[job].moves.map(move=>({...move,unlocked:safeLevel>=move.level}));
}
export function v2CharacterLevelForXp(value){
  const xp=Math.max(0,Math.floor(Number(value)||0));
  return Math.min(100,1+Math.floor(xp/100));
}
export function normalizeV2CharacterSave(value,slot=1){
  const source=value&&typeof value==="object"&&!Array.isArray(value)?value:{};
  const safeSlot=Math.max(1,Math.min(3,Math.floor(Number(slot)||1)));
  const xp=Math.max(0,Math.floor(Number(source.xp)||0));
  const job=normalizeV2CharacterJob(source.job);
  return {
    slot:safeSlot,name:String(source.name||"").trim().slice(0,24),
    kind:source.kind==="Magical Creature"?"Magical Creature":"Human",
    variant:String(source.variant||"Hybrid").trim().slice(0,40),
    branch:String(source.branch||"Unassigned").trim().slice(0,40),
    job,level:v2CharacterLevelForXp(xp),xp,
    specialty:String(source.specialty||"Tactician").slice(0,40),
    moves:v2JobMoves(job,v2CharacterLevelForXp(xp))
  };
}

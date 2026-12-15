// The Grand Concordance's original character-typing and resonance rules.
// These are narrative/combat disciplines, not classical elemental categories.
export const V3_CHARACTER_TYPES = Object.freeze({
  bastion: Object.freeze({name:"Bastion",identity:"formation, endurance and protection",passive:"Brace: gains a small guard benefit when protecting an ally."}),
  hunt: Object.freeze({name:"Hunt",identity:"pursuit, precision and pressure",passive:"Pursuit: gains a small accuracy benefit against exposed targets."}),
  veil: Object.freeze({name:"Veil",identity:"misdirection, concealment and ambush",passive:"Feint: the first successful evade each encounter creates a brief opening."}),
  echo: Object.freeze({name:"Echo",identity:"memory, repetition and counterplay",passive:"Reprise: repeated techniques become slightly easier to read and counter."}),
  oracle: Object.freeze({name:"Oracle",identity:"foresight, timing and battlefield control",passive:"Read Ahead: receives clearer warning of major enemy actions."}),
  rift: Object.freeze({name:"Rift",identity:"disruption, interruption and breach",passive:"Disrupt: gains a small advantage when interrupting a charged action."}),
  crown: Object.freeze({name:"Crown",identity:"command, morale and authority",passive:"Command: improves coordinated ally actions."}),
  wyrd: Object.freeze({name:"Wyrd",identity:"adaptation, mutation and flexible response",passive:"Adapt: reduces the penalty from a repeated status effect."}),
  concord: Object.freeze({name:"Concord",identity:"bonds, cooperation and shared strength",passive:"Link: gains a modest benefit from allied follow-up actions."}),
  hollow: Object.freeze({name:"Hollow",identity:"drain, attrition and denial",passive:"Wither: weakens an enemy's sustained recovery."})
});

const TYPE_ORDER = Object.freeze(["bastion","hunt","veil","echo","oracle","rift","crown","wyrd","concord","hollow"]);
export const V3_TYPE_MATCHUPS = Object.freeze(Object.fromEntries(TYPE_ORDER.map((type,index)=>[
  type,
  Object.freeze({
    strongAgainst:Object.freeze([TYPE_ORDER[(index+1)%TYPE_ORDER.length],TYPE_ORDER[(index+2)%TYPE_ORDER.length]]),
    vulnerableTo:Object.freeze([TYPE_ORDER[(index+TYPE_ORDER.length-1)%TYPE_ORDER.length],TYPE_ORDER[(index+TYPE_ORDER.length-2)%TYPE_ORDER.length]])
  })
])));

export const V3_TYPE_MULTIPLIERS = Object.freeze({advantage:1.25,disadvantage:0.8,neutral:1});
export function getV3TypeEffectiveness(attackType,defenderTypes=[]) {
  if(!V3_CHARACTER_TYPES[attackType])return {ok:false,error:"Unknown Concordance type."};
  const types=[...new Set((Array.isArray(defenderTypes)?defenderTypes:[defenderTypes]).filter(Boolean))];
  if(types.some(type=>!V3_CHARACTER_TYPES[type]))return {ok:false,error:"Unknown defending character type."};
  if(types.length>2)return {ok:false,error:"A character may have no more than two types."};
  const results=types.map(type=>{
    if(V3_TYPE_MATCHUPS[attackType].strongAgainst.includes(type))return {type,multiplier:V3_TYPE_MULTIPLIERS.advantage,relation:"advantage"};
    if(V3_TYPE_MATCHUPS[attackType].vulnerableTo.includes(type))return {type,multiplier:V3_TYPE_MULTIPLIERS.disadvantage,relation:"disadvantage"};
    return {type,multiplier:V3_TYPE_MULTIPLIERS.neutral,relation:"neutral"};
  });
  // Dual typings combine multiplicatively but are capped to prevent extreme stacking.
  const multiplier=Math.max(0.64,Math.min(1.56,results.reduce((value,item)=>value*item.multiplier,1)));
  return {ok:true,attackType,defenderTypes:types,multiplier,relations:results};
}
export function validateV3CharacterTyping(types=[]) {
  if(!Array.isArray(types)||types.length<1||types.length>2)return {ok:false,error:"Choose one primary type and optionally one secondary type."};
  if(new Set(types).size!==types.length)return {ok:false,error:"Primary and secondary types must be different."};
  if(types.some(type=>!V3_CHARACTER_TYPES[type]))return {ok:false,error:"Unknown Concordance character type."};
  return {ok:true,primaryType:types[0],secondaryType:types[1]||null};
}

export const V3_LINEAGE_TYPING = Object.freeze({
  humanoid:Object.freeze(["crown","bastion"]),
  dragon:Object.freeze(["wyrd","hunt"]),
  winged:Object.freeze(["oracle","hunt"]),
  quadruped:Object.freeze(["hunt","concord"]),
  serpentine:Object.freeze(["veil","hollow"]),
  insectoid:Object.freeze(["bastion","rift"]),
  aquatic:Object.freeze(["concord","veil"]),
  golem:Object.freeze(["bastion","echo"]),
  spirit:Object.freeze(["echo","oracle"]),
  colossal:Object.freeze(["bastion","crown"]),
  spectral:Object.freeze(["veil","echo"])
});
export function getV3SpeciesTyping(speciesFamily="humanoid") {
  const family=V3_LINEAGE_TYPING[speciesFamily]?speciesFamily:"humanoid";
  const [primaryType,secondaryType]=V3_LINEAGE_TYPING[family];
  return {speciesFamily:family,primaryType,secondaryType,types:[primaryType,secondaryType]};
}

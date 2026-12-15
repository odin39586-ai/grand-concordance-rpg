import test from "node:test";
import assert from "node:assert/strict";
import {V3_CHARACTER_TYPES,V3_TYPE_MATCHUPS,getV3TypeEffectiveness,validateV3CharacterTyping,getV3SpeciesTyping} from "../worker/src/v3-affinities.js";

test("the custom Concordance type wheel has ten non-elemental disciplines",()=>{
 assert.equal(Object.keys(V3_CHARACTER_TYPES).length,10);
 assert.ok(!Object.keys(V3_CHARACTER_TYPES).some(type=>["fire","water","earth","air","ice","lightning"].includes(type)));
 for(const [type,match] of Object.entries(V3_TYPE_MATCHUPS)){
  assert.equal(match.strongAgainst.length,2,type);
  assert.equal(match.vulnerableTo.length,2,type);
  assert.equal(new Set(match.strongAgainst).size,2,type);
 }
});
test("type effectiveness applies authored advantages and disadvantages",()=>{
 const strong=V3_TYPE_MATCHUPS.bastion.strongAgainst[0];
 const weak=V3_TYPE_MATCHUPS.bastion.vulnerableTo[0];
 assert.equal(getV3TypeEffectiveness("bastion",[strong]).multiplier,1.25);
 assert.equal(getV3TypeEffectiveness("bastion",[weak]).multiplier,0.8);
 assert.equal(getV3TypeEffectiveness("bastion",["bastion"]).multiplier,1);
});
test("dual typings combine with a safe cap and reject invalid types",()=>{
 assert.equal(getV3TypeEffectiveness("bastion",["hunt","veil"]).ok,true);
 assert.equal(getV3TypeEffectiveness("unknown",["bastion"]).ok,false);
 assert.equal(getV3TypeEffectiveness("bastion",["unknown"]).ok,false);
 assert.equal(validateV3CharacterTyping(["bastion","hunt"]).ok,true);
 assert.equal(validateV3CharacterTyping(["bastion","bastion"]).ok,false);
 assert.equal(validateV3CharacterTyping(["bastion","hunt","veil"]).ok,false);
});

test("every species family receives a stable authored non-elemental typing",()=>{
  const expected={humanoid:["crown","bastion"],dragon:["wyrd","hunt"],winged:["oracle","hunt"],quadruped:["hunt","concord"],serpentine:["veil","hollow"],insectoid:["bastion","rift"],aquatic:["concord","veil"],golem:["bastion","echo"],spirit:["echo","oracle"],colossal:["bastion","crown"],spectral:["veil","echo"]};
  for(const [family,types] of Object.entries(expected)){
    const typing=getV3SpeciesTyping(family);
    assert.deepEqual(typing.types,types);
    assert.ok(typing.types.every(type=>V3_CHARACTER_TYPES[type]));
  }
  assert.deepEqual(getV3SpeciesTyping("unknown").types,expected.humanoid);
});

import test from "node:test";
import assert from "node:assert/strict";
import { V2_WORLD_MISSIONS } from "../worker/src/v2-world.js";
import { getV2CharacterUnlockStatus, isV2CharacterAppearanceValid, normalizeV2CharacterIdentity, normalizeV2CharacterLoadouts, normalizeV2CharacterSnapshot } from "../worker/src/v2-character-roster.js";

const missionIdsByRealm=Object.fromEntries(["aether","verdant","pyra","tide","sky","umbra","frost"].map(realm=>[realm,Object.entries(V2_WORLD_MISSIONS).filter(([,mission])=>mission.realm===realm).map(([id])=>id)]));

test("second character requires every campaign mission in all seven realms",()=>{
  const all=Object.values(missionIdsByRealm).flat();
  assert.equal(all.length,140);
  assert.equal(getV2CharacterUnlockStatus(59,all.slice(0,-1)).secondUnlocked,false);
  const status=getV2CharacterUnlockStatus(59,all);
  assert.equal(status.secondUnlocked,true);
  assert.equal(status.thirdUnlocked,false);
  assert.deepEqual(status.completedRealms,["aether","verdant","pyra","tide","sky","umbra","frost"]);
});
test("third character requires world rank 60 and the seven-realm campaign",()=>{
  const all=Object.values(missionIdsByRealm).flat();
  assert.equal(getV2CharacterUnlockStatus(60,all.slice(0,20)).thirdUnlocked,false);
  assert.equal(getV2CharacterUnlockStatus(59,all).thirdUnlocked,false);
  assert.equal(getV2CharacterUnlockStatus(60,all).thirdUnlocked,true);
});
test("character identity accepts only supported human and magical creature appearances",()=>{
  assert.equal(isV2CharacterAppearanceValid("Human","Mage"),true);
  assert.equal(isV2CharacterAppearanceValid("Magical Creature","Celestial Phoenix"),true);
  assert.equal(isV2CharacterAppearanceValid("Human","Celestial Phoenix"),false);
  assert.equal(isV2CharacterAppearanceValid("Creature","Dragon"),false);
  const character=normalizeV2CharacterIdentity({name:"<Aster>",kind:"Human",variant:"Mage",job:"Spellkeeper"},2,{branch:"Terrafort Legion"});
  assert.equal(character.name,"Aster");
  assert.equal(character.branch,"Terrafort Legion");
  assert.equal(character.job,"spellkeeper");
  assert.equal(normalizeV2CharacterIdentity({kind:"Human",variant:"invalid"},1).variant,"Hybrid");
});
test("V3 starter archetype and appearance survive legacy character-roster normalization",()=>{
  const character=normalizeV2CharacterIdentity({
    name:"Elowen",kind:"Human",variant:"Ranger",archetype:"elven-ranger",
    gender:"female",primaryColor:"#39865d",pattern:"leaf"
  },1);
  assert.equal(character.archetype,"elven-ranger");
  assert.equal(character.gender,"female");
  assert.equal(character.primaryColor,"#39865d");
  assert.equal(character.pattern,"leaf");
  assert.equal(normalizeV2CharacterIdentity({archetype:"<bad>",gender:"other",primaryColor:"url(javascript:1)",pattern:"unknown"}).archetype,"bad");
  const safe=normalizeV2CharacterIdentity({gender:"other",primaryColor:"url(javascript:1)",pattern:"unknown"});
  assert.equal(safe.gender,"male");
  assert.equal(safe.primaryColor,"#3475bd");
  assert.equal(safe.pattern,"none");
});
test("character cloud snapshots reject arrays and oversized payloads",()=>{
  assert.deepEqual(normalizeV2CharacterSnapshot({selected:{Weapon:"fieldblade"}}),{selected:{Weapon:"fieldblade"}});
  assert.equal(normalizeV2CharacterSnapshot([]),null);
  assert.equal(normalizeV2CharacterSnapshot({value:"x".repeat(100)},20),null);
});

test("character loadout arrays round-trip with a bounded size and count",()=>{
  const loadouts=[{name:"Field",items:{Weapon:"blade"}},{name:"Arcane",items:{Relic:"focus"}}];
  assert.deepEqual(normalizeV2CharacterLoadouts(loadouts),loadouts);
  assert.equal(normalizeV2CharacterLoadouts("not-an-array"),null);
  assert.equal(normalizeV2CharacterLoadouts(Array.from({length:11},(_,i)=>({name:String(i)}))),null);
  assert.equal(normalizeV2CharacterLoadouts([{name:"x".repeat(100)}],20),null);
});

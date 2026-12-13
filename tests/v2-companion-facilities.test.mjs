import test from "node:test";
import assert from "node:assert/strict";
import {getV2CompanionFacilityProfile} from "../worker/src/v2-companion-systems.js";

test("outpost levels 0–3 keep companion facilities locked",()=>{
  for(let level=0;level<4;level++)assert.equal(getV2CompanionFacilityProfile(level).unlocked,false);
});

test("facility progression unlocks the four established companion tiers",()=>{
  const expected=[
    [4,"Infirmary & Barracks",50,300000],
    [6,"Veteran Training Yard",75,300000],
    [8,"Concordant Sanctuary",75,240000],
    [9,"Masterwork Forge",90,240000],
    [10,"Aetheric Workshop",100,210000],
    [11,"Concordant Armory",110,180000],
    [12,"Sevenfold Foundry",125,180000]
  ];
  for(const [level,name,xp,cooldownMs] of expected){
    const profile=getV2CompanionFacilityProfile(level);
    assert.equal(profile.unlocked,true);
    assert.equal(profile.level,level);
    assert.equal(profile.name,name);
    assert.equal(profile.training.xp,xp);
    assert.equal(profile.training.cooldownMs,cooldownMs);
    assert.ok(Array.isArray(profile.perks));
  }
});

test("facility level is clamped to the twelve-level outpost cap",()=>{
  assert.equal(getV2CompanionFacilityProfile(99).level,12);
  assert.equal(getV2CompanionFacilityProfile(-4).level,0);
});

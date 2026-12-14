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

import {getV2OutpostHourlyProduction,getV2OutpostStorageCapacity,getV2OutpostUpgradeCost,V2_OUTPOST_MAX_LEVEL} from "../worker/src/v2-base-progression.js";

test("storage capacity uses one consistent account-wide rule for every outpost",()=>{
  assert.equal(getV2OutpostStorageCapacity([]),1000);
  assert.equal(getV2OutpostStorageCapacity([{level:1},{level:1},{level:1}]),1000);
  assert.equal(getV2OutpostStorageCapacity([{level:12},{level:6}]),5000);
  assert.equal(getV2OutpostStorageCapacity([{level:99},{level:-2}]),3750);
  assert.equal(getV2OutpostStorageCapacity(null),1000);
});

test("hourly resource production unlocks at the documented facility levels",()=>{
  assert.deepEqual(getV2OutpostHourlyProduction(5),{wood:0,stone:0,essence:0});
  assert.deepEqual(getV2OutpostHourlyProduction(6),{wood:1,stone:0,essence:0});
  assert.deepEqual(getV2OutpostHourlyProduction(7),{wood:1,stone:0,essence:1});
  assert.deepEqual(getV2OutpostHourlyProduction(8),{wood:1,stone:1,essence:1});
  assert.deepEqual(getV2OutpostHourlyProduction(9),{wood:2,stone:1,essence:1});
  assert.deepEqual(getV2OutpostHourlyProduction(10),{wood:2,stone:2,essence:1});
  assert.deepEqual(getV2OutpostHourlyProduction(11),{wood:2,stone:2,essence:2});
  assert.deepEqual(getV2OutpostHourlyProduction(12),{wood:3,stone:3,essence:3});
});

test("all eleven outpost upgrades have fixed server-owned costs and stop at level twelve",()=>{
  assert.equal(V2_OUTPOST_MAX_LEVEL,12);
  assert.deepEqual(getV2OutpostUpgradeCost(1),{wood:3,stone:2,essence:0});
  assert.deepEqual(getV2OutpostUpgradeCost(11),{wood:24,stone:20,essence:12});
  assert.equal(getV2OutpostUpgradeCost(12),null);
  assert.equal(getV2OutpostUpgradeCost(0),null);
  assert.equal(getV2OutpostUpgradeCost(13),null);
});

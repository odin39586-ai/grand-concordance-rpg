import test from "node:test";
import assert from "node:assert/strict";
import { V2_WORLD_MISSIONS, V2_CRAFT_RECIPES } from "../worker/src/v2-world.js";
import { MISSION_COMBAT } from "../worker/src/mission-combat.js";
import { V2_RANK_PROMOTION_REWARDS, xpRequiredForWorldRank } from "../worker/src/v2-ranks.js";
import { getV2OutpostUpgradeCost, getV2OutpostHourlyProduction } from "../worker/src/v2-base-progression.js";

test("all 140 missions have bounded positive XP and resource rewards",()=>{
  const missions=Object.entries(V2_WORLD_MISSIONS);
  assert.equal(missions.length,140);
  for(const [id,mission] of missions){
    assert.ok(Number.isInteger(mission.minRank)&&mission.minRank>=1&&mission.minRank<=60,id+" rank gate");
    assert.ok(Number.isFinite(mission.xp)&&mission.xp>=80&&mission.xp<=300,id+" XP range");
    for(const resource of ["wood","stone","essence"])assert.ok(Number.isFinite(mission[resource])&&mission[resource]>=0&&mission[resource]<=12,id+" "+resource+" reward");
  }
});

test("all campaign guardians have three readable, bounded attacks",()=>{
  assert.equal(Object.keys(MISSION_COMBAT).length,140);
  for(const [id,encounter] of Object.entries(MISSION_COMBAT)){
    assert.ok(encounter.boss,id+" guardian name");
    assert.equal(encounter.moves.length,3,id+" attack count");
    for(const move of encounter.moves){
      assert.ok(move.damage>=7&&move.damage<=25,id+" damage bound");
      assert.ok(move.windupMs>=480&&move.windupMs<=1200,id+" telegraph bound");
      assert.ok(move.cooldownMs>=move.windupMs,id+" cooldown must not precede its telegraph");
      assert.ok(["targeted-crush","radial-pulse","sweeping-arc"].includes(move.shape),id+" attack shape");
    }
  }
});

test("full campaign XP budget remains close to the rank-60 threshold",()=>{
  const total=Object.values(V2_WORLD_MISSIONS).reduce((sum,mission)=>sum+mission.xp,0);
  const cap=xpRequiredForWorldRank(60);
  assert.equal(total,25914);
  assert.equal(cap,23010);
  assert.ok(total>=cap&&total<=cap*1.2,"Campaign completion XP should not exceed the rank cap threshold by more than 20%");
});

test("crafting costs and base production remain non-negative and bounded",()=>{
  for(const [id,recipe] of Object.entries(V2_CRAFT_RECIPES)){
    assert.ok(recipe.power>0&&recipe.power<=100,id+" power");
    for(const resource of ["wood","stone","essence"])assert.ok(Number.isFinite(recipe[resource])&&recipe[resource]>=0&&recipe[resource]<=16,id+" "+resource);
  }
  for(let level=1;level<=12;level++){
    const cost=getV2OutpostUpgradeCost(level);
    const production=getV2OutpostHourlyProduction(level);
    if(level===12)assert.equal(cost,null);
    else assert.ok(cost&&Object.values(cost).every(value=>value>=0&&value<=24));
    assert.ok(Object.values(production).every(value=>value>=0&&value<=3));
  }
});

test("promotion reward schedule is ordered, unique and bounded",()=>{
  const ranks=V2_RANK_PROMOTION_REWARDS.map(reward=>reward.rank);
  assert.equal(new Set(ranks).size,ranks.length);
  assert.deepEqual(ranks,[...ranks].sort((a,b)=>a-b));
  for(const reward of V2_RANK_PROMOTION_REWARDS){
    assert.ok(reward.rank>=1&&reward.rank<=60);
    for(const resource of ["wood","stone","essence"])assert.ok(reward[resource]>=0&&reward[resource]<=50);
  }
});

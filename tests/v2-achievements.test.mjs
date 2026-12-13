import test from "node:test";
import assert from "node:assert/strict";
import { buildV2AchievementSummary } from "../worker/src/v2-achievements.js";

test("new account receives an empty, safe achievement summary",()=>{
  const summary=buildV2AchievementSummary();
  assert.equal(summary.total,13);
  assert.equal(summary.earned,0);
  assert.equal(summary.points,0);
  assert.equal(summary.prestige,"Initiate");
  assert.ok(summary.achievements.every(item=>!item.earned&&item.progress===(item.id==="seasoned-commander"||item.id==="hard-tier-veteran"||item.id==="concordance-paragon"?1:0)));
});

test("mission and realm achievements unlock only at their exact thresholds",()=>{
  const summary=buildV2AchievementSummary({missions:140,realms:7});
  assert.equal(summary.achievements.find(x=>x.id==="first-expedition").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="master-of-the-realms").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="wayfinder").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="sevenfold-pathfinder").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="master-of-the-realms").progress,140);
});

test("rank, bases, companion slots and crafted equipment award achievements",()=>{
  const summary=buildV2AchievementSummary({rank:60,bases:3,companions:3,equipment:10});
  for(const id of ["seasoned-commander","hard-tier-veteran","concordance-paragon","first-stronghold","three-realm-strongholds","companion-commander","master-artificer"]){
    assert.equal(summary.achievements.find(x=>x.id===id).earned,true,id);
  }
});

test("achievement points produce deterministic prestige tiers",()=>{
  assert.equal(buildV2AchievementSummary({missions:1,realms:3,rank:20}).prestige,"Bronze");
  assert.equal(buildV2AchievementSummary({missions:10,realms:7,rank:41}).prestige,"Silver");
  assert.equal(buildV2AchievementSummary({missions:50,realms:7,rank:60,bases:1}).prestige,"Gold");
  assert.equal(buildV2AchievementSummary({missions:140,realms:7,rank:60,bases:3,companions:3,equipment:10}).prestige,"Mythic");
});

test("untrusted numeric inputs are bounded and cannot inflate achievements",()=>{
  const summary=buildV2AchievementSummary({missions:-4,realms:99,rank:999,bases:99,companions:99,equipment:-1});
  assert.equal(summary.achievements.find(x=>x.id==="first-expedition").earned,false);
  assert.equal(summary.achievements.find(x=>x.id==="sevenfold-pathfinder").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="concordance-paragon").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="three-realm-strongholds").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="companion-commander").earned,true);
  assert.equal(summary.achievements.find(x=>x.id==="master-artificer").earned,false);
});

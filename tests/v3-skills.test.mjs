import test from "node:test";
import assert from "node:assert/strict";
import {getV3BaseMoves,validateV3SkillUnlock,validateV3SkillPointAward,buildV3BattleSummary,V3_REPEATABLE_REWARD_POLICY} from "../worker/src/v3-skills.js";

test("every species family receives its own base-move identity",()=>{
 assert.ok(getV3BaseMoves({speciesFamily:"dragon"}).includes("elemental-breath"));
 assert.ok(getV3BaseMoves({speciesFamily:"aquatic"}).includes("undertow-pulse"));
 assert.ok(!getV3BaseMoves({speciesFamily:"dragon"}).includes("guarded-strike"));
 assert.ok(getV3BaseMoves({speciesFamily:"humanoid"}).includes("guarded-strike"));
 assert.ok(getV3BaseMoves({speciesFamily:"quadruped"}).includes("fang-lunge"));
 assert.ok(getV3BaseMoves({speciesFamily:"golem"}).includes("stonefist-crush"));
 assert.ok(getV3BaseMoves({speciesFamily:"spirit"}).includes("soul-lantern"));
});
test("personal and world skills have distinct unlock trees and costs",()=>{
 assert.equal(validateV3SkillUnlock({moveId:"relic-sense",availablePoints:2}).world,true);
 assert.equal(validateV3SkillUnlock({moveId:"counterflow",availablePoints:1}).ok,false);
 assert.equal(validateV3SkillUnlock({moveId:"counterflow",availablePoints:2,unlockedMoves:["guarded-strike"]}).ok,true);
 assert.equal(validateV3SkillUnlock({moveId:"spellweave",availablePoints:2,characterMoves:["focused-breath"]}).ok,true);
});
test("skill points come from verified one-time milestones, not repeat farming",()=>{
 assert.equal(validateV3SkillPointAward({source:"namedBossFirstClear",sourceId:"boss-1"}).amount,2);
 assert.equal(validateV3SkillPointAward({source:"namedBossFirstClear",sourceId:"boss-1",alreadyClaimed:true}).ok,false);
 assert.equal(validateV3SkillPointAward({source:"repeatBattle",sourceId:"farm-99"}).ok,false);
 assert.equal(V3_REPEATABLE_REWARD_POLICY.repeatClearSkillPoints,0);
});
test("battle report includes reward, companion, objective, discovery and performance sections",()=>{
 const result=buildV3BattleSummary({battleId:"b-1",startedAt:1000,endedAt:61000,outcome:"victory",participants:["Mage"],enemies:["Ash Warden"],rewards:{gold:25,experience:80},companionsEncountered:["Moon Phoenix"],discoveries:["Hidden Shrine"],objectives:["Defend the caravan"],performance:{rating:"A",turns:8,damageDealt:120},unlocks:["Phoenix companion"],injuries:["Minor fatigue"]});
 assert.equal(result.ok,true);
 assert.equal(result.report.durationSeconds,60);
 assert.equal(result.report.rewards.gold,25);
 assert.deepEqual(result.report.companionsEncountered,["Moon Phoenix"]);
 assert.deepEqual(result.report.discoveries,["Hidden Shrine"]);
 assert.equal(result.report.performance.rating,"A");
});
test("battle report rejects invalid times and sanitizes extreme values",()=>{
 assert.equal(buildV3BattleSummary({battleId:"bad",startedAt:10,endedAt:2}).ok,false);
 const r=buildV3BattleSummary({battleId:"ok",startedAt:0,endedAt:1000,rewards:{gold:99999999}});
 assert.equal(r.report.rewards.gold,999999);
});

// Include authenticated API contract tests in the Version 3 skill test suite.
import "./v3-skills-api.test.mjs";

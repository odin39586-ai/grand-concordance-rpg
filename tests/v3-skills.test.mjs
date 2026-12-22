import test from "node:test";
import assert from "node:assert/strict";
import { buildV3AcademyAwardStatements, buildV3FirstQuestAwardStatements } from "../worker/src/v3-skill-awards.js";
import {getV3BaseMoves,validateV3SkillUnlock,validateV3SkillPointAward,buildV3BattleSummary,V3_REPEATABLE_REWARD_POLICY,V3_LINEAGE_SKILL_KITS} from "../worker/src/v3-skills.js";

test("every species family receives its own base-move identity",()=>{
 assert.ok(getV3BaseMoves({speciesFamily:"dragon"}).includes("resonant-breath"));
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
 const result=buildV3BattleSummary({battleId:"b-1",startedAt:1000,endedAt:61000,outcome:"victory",participants:["Mage"],enemies:["Ash Warden"],rewards:{gold:25,experience:80},companionsEncountered:["Moon Phoenix"],discoveries:["Hidden Shrine"],objectives:["Defend the caravan"],performance:{rating:"A",turns:8,damageDealt:120},movement:[{playerId:"player-1",steps:42,distance:1.25,sprintSeconds:3.5,movingSeconds:9}],unlocks:["Phoenix companion"],injuries:["Minor fatigue"]});
 assert.equal(result.ok,true);
 assert.equal(result.report.durationSeconds,60);
 assert.equal(result.report.rewards.gold,25);
 assert.deepEqual(result.report.companionsEncountered,["Moon Phoenix"]);
 assert.deepEqual(result.report.discoveries,["Hidden Shrine"]);
 assert.equal(result.report.performance.rating,"A");
 assert.deepEqual(result.report.movement,[{playerId:"player-1",steps:42,distance:1.25,sprintSeconds:3.5,movingSeconds:9}]);
});
test("battle report rejects invalid times and sanitizes extreme values",()=>{
 assert.equal(buildV3BattleSummary({battleId:"bad",startedAt:10,endedAt:2}).ok,false);
 const r=buildV3BattleSummary({battleId:"ok",startedAt:0,endedAt:1000,rewards:{gold:99999999}});
 assert.equal(r.report.rewards.gold,999999);
});

// Include authenticated API contract tests in the Version 3 skill test suite.
import "./v3-skills-api.test.mjs";


test("Academy skill award is bound to a passed, submitted server exam and a one-time account milestone",()=>{
  const calls=[];
  const DB={prepare(sql){const item={sql,args:[],bind(...args){item.args=args;return item;}};calls.push(item);return item;}};
  const statements=buildV3AcademyAwardStatements(DB,{userId:"player-1",attemptId:"attempt-1",submittedAt:1234,now:5678});
  assert.equal(statements.length,3);
  assert.match(calls[1].sql,/EXISTS\s*\(SELECT 1 FROM v2_exam_attempts/);
  assert.match(calls[1].sql,/passed=1 AND exam_type='academy'/);
  assert.match(calls[1].sql,/INSERT OR IGNORE INTO v3_skill_point_claims/);
  assert.deepEqual(calls[1].args,["academy-graduation:player-1","player-1",5678,"attempt-1","player-1",1234]);
  assert.match(calls[2].sql,/changes\(\)=1/);
  assert.deepEqual(buildV3AcademyAwardStatements(DB,{userId:"",attemptId:"attempt-1",submittedAt:1234}),[]);
});

test("first-quest skill award requires a newly claimed server mission",()=>{
  const calls=[];
  const DB={prepare(sql){const item={sql,args:[],bind(...args){item.args=args;return item;}};calls.push(item);return item;}};
  const statements=buildV3FirstQuestAwardStatements(DB,{userId:"player-1",missionId:"aether-01",claimedAt:1000,now:2000});
  assert.equal(statements.length,3);
  assert.match(calls[1].sql,/FROM v2_mission_claims/);
  assert.match(calls[1].sql,/claimed_at=\?/);
  assert.match(calls[2].sql,/changes\(\)=1/);
  calls.length=0;
  assert.deepEqual(buildV3FirstQuestAwardStatements(DB,{userId:"player-1",missionId:"aether-01",claimedAt:null}),[]);
  assert.equal(calls.length,0);
});

test("all 38 character lineages have distinct base techniques and a lineage-locked signature skill",()=>{
 const entries=Object.entries(V3_LINEAGE_SKILL_KITS);
 assert.equal(entries.length,38);
 const uniqueBaseMoves=entries.flatMap(([,kit])=>kit.moves);
 assert.equal(new Set(uniqueBaseMoves).size,76);
 for(const [lineage,kit] of entries){
  const family=lineage.startsWith("human-")||lineage.startsWith("elven-")?"humanoid":lineage.includes("dragon")?"dragon":lineage==="phoenix"||lineage.includes("phoenix")||["griffon","hippogriff","thunder-roc","pegasus"].includes(lineage)?"winged":["kitsune","fox","wolf","dire-wolf","moon-stag","crystal-elk","unicorn","manticore"].includes(lineage)?"quadruped":["leviathan","siren"].includes(lineage)?"aquatic":["basilisk","serpent-wyrm","naga"].includes(lineage)?"serpentine":["faerie","dryad"].includes(lineage)?"spirit":["golem","stoneborn-giant"].includes(lineage)?"golem":"dragon";
  const moves=getV3BaseMoves({speciesFamily:family,lineage});
  assert.ok(moves.includes(kit.moves[0]),lineage+" missing its signature base move");
  assert.equal(validateV3SkillUnlock({moveId:kit.skill.id,availablePoints:3,characterMoves:moves,lineage}).ok,true,lineage+" cannot unlock its own skill");
  const otherLineage=lineage==="human-mage"?"human-hybrid":"human-mage";
  assert.equal(validateV3SkillUnlock({moveId:kit.skill.id,availablePoints:3,characterMoves:moves,lineage:otherLineage}).ok,false,lineage+" skill leaked to another lineage");
 }
});

test("battle report movement telemetry is bounded and excludes malformed entries",()=>{
 const result=buildV3BattleSummary({battleId:"movement",startedAt:0,endedAt:1000,movement:[{playerId:"x".repeat(200),steps:99999999,distance:99999999,sprintSeconds:999999,movingSeconds:-4},null]});
 assert.equal(result.report.movement.length,1);
 assert.equal(result.report.movement[0].playerId.length,96);
 assert.equal(result.report.movement[0].steps,1000000);
 assert.equal(result.report.movement[0].distance,1000000);
 assert.equal(result.report.movement[0].movingSeconds,0);
});

test("battle reports summarize verified tactical actions without accepting arbitrary event types",()=>{
 const result=buildV3BattleSummary({battleId:"combat",startedAt:0,endedAt:5000,combatTelemetry:[
  {type:"party-attack",actorId:"one",targetId:"enemy",amount:30,round:1,text:"strike"},
  {type:"enemy-hit",actorId:"enemy",targetId:"one",amount:12,round:1,text:"counter"},
  {type:"party-heal",actorId:"two",targetId:"one",amount:8,round:2,text:"heal"},
  {type:"admin-grant",amount:999999,text:"untrusted"}
 ]});
 assert.equal(result.report.performance.damageDealt,30);
 assert.equal(result.report.performance.damageTaken,12);
 assert.equal(result.report.performance.healing,8);
 assert.equal(result.report.performance.turns,2);
 assert.equal(result.report.combatTelemetry.length,3);
 assert.ok(result.report.combatTelemetry.every(event=>!Object.hasOwn(event,"untrusted")));
});

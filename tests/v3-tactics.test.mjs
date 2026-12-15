import test from "node:test";
import assert from "node:assert/strict";
import {V3_COMBAT_DIFFICULTIES,V3_TACTICAL_COMBOS,getV3CombatDifficulty,scaleV3EnemyTelegraph,evaluateV3TacticalOptions,buildV3EncounterBrief} from "../worker/src/v3-tactics.js";

test("difficulty raises tactical coordination without inflating enemy stats",()=>{
 assert.equal(V3_COMBAT_DIFFICULTIES.easy.statMultiplier,1);
 assert.equal(V3_COMBAT_DIFFICULTIES.medium.statMultiplier,1);
 assert.equal(V3_COMBAT_DIFFICULTIES.hard.statMultiplier,1);
 assert.ok(V3_COMBAT_DIFFICULTIES.hard.coordination>V3_COMBAT_DIFFICULTIES.medium.coordination);
 assert.ok(V3_COMBAT_DIFFICULTIES.hard.adaptation>V3_COMBAT_DIFFICULTIES.easy.adaptation);
 assert.ok(scaleV3EnemyTelegraph(1000,"hard")<scaleV3EnemyTelegraph(1000,"easy"));
});
test("role combinations enable counterable team tactics",()=>{
 const result=evaluateV3TacticalOptions({difficulty:"hard",enemyRoles:["controller","striker"],playerState:{marked:true,isolated:true}});
 assert.ok(result.combos.some(combo=>combo.id==="marked-prey"));
 assert.equal(result.threats.length,2);
 assert.ok(V3_TACTICAL_COMBOS.every(combo=>combo.counterplay.length>=2));
});
test("easy difficulty preserves generous warning and fewer combinations",()=>{
 const easy=evaluateV3TacticalOptions({difficulty:"easy",enemyRoles:["controller","striker","bulwark","support"]});
 const hard=evaluateV3TacticalOptions({difficulty:"hard",enemyRoles:["controller","striker","bulwark","support"]});
 assert.ok(easy.combos.length<hard.combos.length);
 assert.ok(scaleV3EnemyTelegraph(1000,"easy")>scaleV3EnemyTelegraph(1000,"hard"));
});
test("encounter brief exposes enemy roles, hazards, reinforcements and readable warnings",()=>{
 const brief=buildV3EncounterBrief({difficulty:"hard",enemyName:"The Glass Marshal",enemyRoles:["controller","marksman"],battlefieldHazards:["fractured bridge"],reinforcements:["second wave"]});
 assert.deepEqual(brief.enemyRoles,["controller","marksman"]);
 assert.ok(brief.tacticalWarnings.some(warning=>warning.includes("coordinate")));
 assert.equal(brief.statMultiplier,1);
});

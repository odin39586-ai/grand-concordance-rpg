import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {V3_COMBAT_DIFFICULTIES,V3_TACTICAL_COMBOS,getV3CombatDifficulty,scaleV3EnemyTelegraph,evaluateV3TacticalOptions,buildV3EncounterBrief,selectV3EnemyTarget,selectV3SupportHealTarget,buildV3EnemyComboTelegraph,resolveV3EnemyComboStrike,resolveV3TeamComboStrike,getV3BossEncounter,getV3BossPhase,getV3BossMove} from "../worker/src/v3-tactics.js";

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

test("enemy roles select different tactical targets",()=>{
 const players=[
  {playerId:"weak",x:.1,y:.1,hp:20,maxHp:100,guardUntil:0},
  {playerId:"guarded",x:.2,y:.1,hp:90,maxHp:100,guardUntil:5000},
  {playerId:"isolated",x:.8,y:.8,hp:80,maxHp:100,guardUntil:0}
 ];
 const enemy={x:.5,y:.5};
 assert.equal(selectV3EnemyTarget({role:"striker",enemy,players,now:1000}),"weak");
 assert.equal(selectV3EnemyTarget({role:"flanker",enemy,players,now:1000}),"isolated");
 assert.equal(selectV3EnemyTarget({role:"disruptor",enemy,players,now:1000}),"guarded");
 assert.equal(selectV3EnemyTarget({role:"marksman",enemy,players,now:1000}),"weak");
 const clustered=[
  {playerId:"cluster-a",x:.2,y:.2,hp:90,maxHp:100},
  {playerId:"cluster-b",x:.22,y:.2,hp:90,maxHp:100},
  {playerId:"cluster-c",x:.21,y:.22,hp:90,maxHp:100},
  {playerId:"alone",x:.8,y:.8,hp:90,maxHp:100}
 ];
 assert.equal(selectV3EnemyTarget({role:"controller",enemy,players:clustered,now:1000}),"cluster-c");
});
test("support units heal the most injured nearby ally but never heal defeated units",()=>{
 const enemy={id:"support",x:.5,y:.5};
 const ally=selectV3SupportHealTarget({enemy,range:.13,allies:[
  {id:"support",x:.5,y:.5,hp:100,maxHp:100},
  {id:"wounded",x:.55,y:.5,hp:10,maxHp:100},
  {id:"less-wounded",x:.52,y:.5,hp:70,maxHp:100},
  {id:"defeated",x:.51,y:.5,hp:0,maxHp:100,defeated:true}
 ]});
 assert.equal(ally.id,"wounded");
});


test("2D field client parses and includes branch-season ambience with reduced-motion support",()=>{
 const client=readFileSync(new URL("../world2d.js",import.meta.url),"utf8");
 assert.doesNotThrow(()=>new vm.Script(client,{filename:"world2d.js"}));
 assert.match(client,/drawCalendarAmbience/);
 assert.match(client,/prefers-reduced-motion/);
 for(const branch of ["Terrafort","Naval","Aerial","Vanguard"])assert.ok(client.includes(branch),`Missing branch ambience: ${branch}`);
 for(const season of ["spring","summer","autumn","winter"])assert.ok(client.includes(season),`Missing seasonal ambience: ${season}`);
});


test("enemy combo telegraphs vary by difficulty and can be escaped or guarded",()=>{
 const combo=V3_TACTICAL_COMBOS.find(item=>item.id==="pincer");
 const target={playerId:"commander",x:.5,y:.5};
 const enemy={id:"flanker-1"};
 const easy=buildV3EnemyComboTelegraph({combo,target,enemy,difficulty:"easy",now:1000});
 const hard=buildV3EnemyComboTelegraph({combo,target,enemy,difficulty:"hard",now:1000});
 assert.ok(easy.impactAt>hard.impactAt);
 const escaped=resolveV3EnemyComboStrike({telegraph:hard,player:{x:.8,y:.8},now:hard.impactAt+1});
 assert.equal(escaped.damage,0);assert.equal(escaped.escaped,true);
 const exposed=resolveV3EnemyComboStrike({telegraph:hard,player:{x:.5,y:.5},now:hard.impactAt+1});
 const guarded=resolveV3EnemyComboStrike({telegraph:hard,player:{x:.5,y:.5,guardUntil:hard.impactAt+1000},now:hard.impactAt+1});
 assert.ok(exposed.damage>guarded.damage);assert.equal(guarded.guarded,true);
});


test("each of the Seven Realms has a distinct authored three-phase guardian encounter",()=>{
 const realms=["aether","verdant","pyra","tide","sky","umbra","frost"];
 const names=new Set();
 for(const realm of realms){
  const missionId=realm+"-03",encounter=getV3BossEncounter(missionId);
  assert.ok(encounter);assert.equal(encounter.phases.length,3);names.add(encounter.name);
  for(let phase=0;phase<3;phase++){
   const authored=getV3BossPhase(missionId,phase===0?.9:phase===1?.5:.1);
   const move=getV3BossMove(missionId,phase,0);
   assert.equal(authored.index,phase);assert.ok(move.mechanic);assert.ok(move.counterplay.length>=2);
  }
 }
 assert.equal(names.size,7);
});


test("team combos require both enemy roles and can be disrupted before impact",()=>{
 const combo=V3_TACTICAL_COMBOS.find(item=>item.id==="pincer");
 const target={playerId:"commander",x:.5,y:.5};
 const lead={id:"flanker-1",role:"flanker",defeated:false};
 const partner={id:"striker-1",role:"striker",defeated:false};
 const telegraph=buildV3EnemyComboTelegraph({combo,target,enemy:lead,partner,difficulty:"hard",now:1000});
 assert.equal(telegraph.partnerEnemyId,"striker-1");
 const active=resolveV3TeamComboStrike({telegraph,player:{x:.5,y:.5},leadEnemy:lead,partnerEnemy:partner,now:telegraph.impactAt+1});
 const interrupted=resolveV3TeamComboStrike({telegraph,player:{x:.5,y:.5},leadEnemy:lead,partnerEnemy:{...partner,defeated:true},now:telegraph.impactAt+1});
 assert.equal(active.coordinated,true);
 assert.ok(active.damage>resolveV3EnemyComboStrike({telegraph,player:{x:.5,y:.5},now:telegraph.impactAt+1}).damage);
 assert.equal(interrupted.damage,0);
 assert.equal(interrupted.disrupted,true);
});
test("Endgame difficulty increases tactical pressure beyond Hard",()=>{
 const endgame=getV3CombatDifficulty("endgame"),hard=getV3CombatDifficulty("hard");
 assert.equal(endgame.key,"endgame");
 assert.ok(endgame.telegraphMultiplier<hard.telegraphMultiplier);
 assert.ok(endgame.comboFrequency>hard.comboFrequency);
 assert.ok(endgame.statMultiplier>hard.statMultiplier);
 assert.equal(endgame.bossPhaseComplexity,4);
});

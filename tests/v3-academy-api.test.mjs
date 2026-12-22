import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { handleV3Academy } from "../worker/src/v3-academy-api.js";
import { V3_ACADEMY_QUESTS, V3_ACADEMY_FINAL_EXAM } from "../worker/src/v3-academy.js";

function fixture({withProofs=true}={}){
 const raw=new DatabaseSync(":memory:");
 raw.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('commander'); CREATE TABLE v3_player_identity(user_id TEXT PRIMARY KEY REFERENCES users(id),campaign TEXT NOT NULL,branch TEXT NOT NULL); INSERT INTO v3_player_identity VALUES('commander','light','Terrafort Legion'); CREATE TABLE v2_world_progress(user_id TEXT PRIMARY KEY REFERENCES users(id),xp INTEGER NOT NULL DEFAULT 0,completed_count INTEGER NOT NULL DEFAULT 0,updated_at INTEGER NOT NULL); CREATE TABLE v3_branch_progress(user_id TEXT NOT NULL,branch TEXT NOT NULL,xp INTEGER NOT NULL DEFAULT 0,branch_rank INTEGER NOT NULL DEFAULT 1,updated_at INTEGER NOT NULL,PRIMARY KEY(user_id,branch));");
 raw.exec("CREATE TABLE v2_mission_claims(user_id TEXT,mission_id TEXT,claimed_at INTEGER,PRIMARY KEY(user_id,mission_id)); CREATE TABLE v3_battle_reports(report_id TEXT,user_id TEXT,battle_id TEXT,outcome TEXT,duration_seconds INTEGER,report_json TEXT,created_at INTEGER); CREATE TABLE v2_world_resources(user_id TEXT PRIMARY KEY,wood INTEGER,stone INTEGER,essence INTEGER,updated_at INTEGER); CREATE TABLE v3_character_equipment_inventory(user_id TEXT,slot INTEGER,equipment_id TEXT,acquired_at INTEGER); CREATE TABLE v3_gathering_harvest_requests(user_id TEXT,request_id TEXT,node_id TEXT,result_json TEXT,created_at INTEGER,PRIMARY KEY(user_id,request_id)); CREATE TABLE v2_mission_attempts(id TEXT PRIMARY KEY,user_id TEXT,mission_id TEXT,completed_at INTEGER);");
 raw.exec(readFileSync(new URL("../worker/migrations/0042_v3_mission_combat_actions.sql",import.meta.url),"utf8"));
 if(withProofs){
  raw.exec("INSERT INTO v2_mission_claims VALUES('commander','aether-01',1),('commander','verdant-01',2),('commander','pyra-01',3); INSERT INTO v2_world_resources VALUES('commander',10,5,2,1); INSERT INTO v3_character_equipment_inventory VALUES('commander',1,'terrafort-fieldblade',1); INSERT INTO v3_gathering_harvest_requests VALUES('commander','harvest-request-0001','aether-node-01','{}',1); INSERT INTO v2_mission_attempts VALUES('attempt-0001','commander','aether-01',1); INSERT INTO v3_battle_reports VALUES('report-0001','commander','battle-0001','victory',120,json_object('movement',json_array(json_object('distance',0.5))),1);");
  raw.exec("INSERT INTO v3_mission_combat_actions(user_id,attempt_id,event_id,action,accepted_at) VALUES('commander','attempt-0001','academy-attack-1','attack',1),('commander','attempt-0001','academy-attack-2','attack',2),('commander','attempt-0001','academy-guard','guard',3);");
 }
 raw.exec(readFileSync(new URL("../worker/migrations/0036_v3_academy_progress.sql",import.meta.url),"utf8"));
 const wrap=sql=>({sql,args:[],bind(...args){this.args=args;return this;},first(){return raw.prepare(sql).get(...this.args)||null;},run(){const result=raw.prepare(sql).run(...this.args);return {meta:{changes:Number(result.changes)}};}});
 const DB={prepare:wrap,batch:async statements=>statements.map(statement=>{const result=raw.prepare(statement.sql).run(...statement.args);return {meta:{changes:Number(result.changes)}};})};
 return {DB,raw};
}
async function call(DB,path,method="GET",body=null){
 const url=new URL("https://game.test"+path);
 const request=new Request(url,{method,headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});
 const response=await handleV3Academy(request,{DB},url,{id:"commander"},{});
 return {status:response.status,data:await response.json()};
}

test("Academy requires campaign identity and exposes ten ordered playable quests",async()=>{
 const {DB,raw}=fixture();
 try{
  const result=await call(DB,"/api/v3/academy");
  assert.equal(result.status,200);
  assert.equal(result.data.academy.totalQuests,10);
  assert.equal(result.data.academy.activeQuest.id,V3_ACADEMY_QUESTS[0].id);
  assert.equal(result.data.academy.activeQuest.totalSteps,2);
  assert.equal(Object.hasOwn(result.data.academy.activeQuest.question,'correct'),false);
 }finally{raw.close();}
});

test("Academy validates answers, saves progress and rejects stale steps",async()=>{
 const {DB,raw}=fixture();
 try{
  const wrong=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-wrong-0001",mode:"quest",questId:V3_ACADEMY_QUESTS[0].id,stepIndex:0,answerIndex:1});
  assert.equal(wrong.data.correct,false);
  assert.equal(wrong.data.academy.activeQuest.step,0);
  const right=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-right-0001",mode:"quest",questId:V3_ACADEMY_QUESTS[0].id,stepIndex:0,answerIndex:V3_ACADEMY_QUESTS[0].steps[0].correct});
  assert.equal(right.data.correct,true);
  assert.equal(right.data.academy.activeQuest.step,1);
  const stale=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-stale-0001",mode:"quest",questId:V3_ACADEMY_QUESTS[0].id,stepIndex:0,answerIndex:0});
  assert.equal(stale.status,409);
 }finally{raw.close();}
});

test("Academy report cards score retry performance and preserve the best earned grade",async()=>{
 const {DB,raw}=fixture();
 try{
  const quest=V3_ACADEMY_QUESTS[0];
  const wrong=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-grade-wrong-01",mode:"quest",questId:quest.id,stepIndex:0,answerIndex:1});
  assert.equal(wrong.data.correct,false);
  const replay=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-grade-wrong-01",mode:"quest",questId:quest.id,stepIndex:0,answerIndex:1});
  assert.equal(replay.data.academy.activeQuest.attempts,1);
  await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-grade-right-01",mode:"quest",questId:quest.id,stepIndex:0,answerIndex:quest.steps[0].correct});
  const completed=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-grade-right-02",mode:"quest",questId:quest.id,stepIndex:1,answerIndex:quest.steps[1].correct});
  const card=completed.data.academy.reportCards[0];
  assert.equal(card.score,90);
  assert.equal(card.grade,"A");
  assert.equal(card.attempts[0],2);
  assert.equal(card.attempts[1],1);
 }finally{raw.close();}
});

test("ten quests and final practical exam award XP exactly once",async()=>{
 const {DB,raw}=fixture();
 try{
  for(let i=0;i<V3_ACADEMY_QUESTS.length;i++){
   const quest=V3_ACADEMY_QUESTS[i];
   for(let step=0;step<quest.steps.length;step++){
    const result=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-"+i+"-"+step+"-request",mode:"quest",questId:quest.id,stepIndex:step,answerIndex:quest.steps[step].correct});
    assert.equal(result.status,200);
    assert.equal(result.data.correct,true);
   }
  }
  let state=(await call(DB,"/api/v3/academy")).data.academy;
  assert.equal(state.completedCount,10);
  assert.equal(state.reportCards.length,10);
  assert.ok(state.reportCards.every(card=>card.grade==="S"&&card.score===100));
  assert.equal(state.principalAward.title,"Academy Completion Crest");
  assert.equal(state.exam.unlocked,true);
  for(let step=0;step<V3_ACADEMY_FINAL_EXAM.length;step++){
   const result=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-exam-"+step+"-request",mode:"exam",stepIndex:step,answerIndex:V3_ACADEMY_FINAL_EXAM[step].correct});
   assert.equal(result.status,200);
  }
  state=(await call(DB,"/api/v3/academy")).data.academy;
  assert.equal(state.complete,true);
  assert.equal(state.exam.passed,true);
  assert.equal(state.commanderEvaluation.grade,"S");
  assert.equal(state.commanderEvaluation.relationship,65);
  assert.equal(raw.prepare("SELECT xp,completed_count FROM v2_world_progress WHERE user_id='commander'").get().xp,1700);
  assert.equal(raw.prepare("SELECT xp,branch_rank FROM v3_branch_progress WHERE user_id='commander'").get().xp,1700);
  const replay=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-exam-4-request",mode:"exam",stepIndex:4,answerIndex:V3_ACADEMY_FINAL_EXAM[4].correct});
  assert.equal(replay.status,200);
  assert.equal(raw.prepare("SELECT xp FROM v2_world_progress WHERE user_id='commander'").get().xp,1700);
 }finally{raw.close();}
});

test("practical Academy lessons require verified field activity before completion",async()=>{
 const {DB,raw}=fixture({withProofs:false});
 try{
  const quest=V3_ACADEMY_QUESTS[0];
  await call(DB,"/api/v3/academy/answer","POST",{requestId:"lore-step-zero-001",mode:"quest",questId:quest.id,stepIndex:0,answerIndex:quest.steps[0].correct});
  const completedLore=await call(DB,"/api/v3/academy/answer","POST",{requestId:"lore-step-one-001",mode:"quest",questId:quest.id,stepIndex:1,answerIndex:quest.steps[1].correct});
  assert.equal(completedLore.status,200);
  const movement=V3_ACADEMY_QUESTS[1];
  await call(DB,"/api/v3/academy/answer","POST",{requestId:"move-step-zero-001",mode:"quest",questId:movement.id,stepIndex:0,answerIndex:movement.steps[0].correct});
  const blocked=await call(DB,"/api/v3/academy/answer","POST",{requestId:"move-step-one-001",mode:"quest",questId:movement.id,stepIndex:1,answerIndex:movement.steps[1].correct});
  assert.equal(blocked.status,403);
  assert.equal(blocked.data.practicalTask.ready,false);
  raw.prepare("INSERT INTO v2_mission_claims VALUES('commander','aether-01',1)").run();
  raw.prepare("INSERT INTO v3_battle_reports VALUES(?,?,?,?,?,?,?)").run("report-002","commander","battle-002","victory",60,JSON.stringify({movement:[{distance:.25}]}),Date.now());
  const cleared=await call(DB,"/api/v3/academy/answer","POST",{requestId:"move-step-one-002",mode:"quest",questId:movement.id,stepIndex:1,answerIndex:movement.steps[1].correct});
  assert.equal(cleared.status,200);
  assert.equal(cleared.data.academy.completedCount,2);
 }finally{raw.close();}
});

test("Academy combat lesson cannot be completed without verified strikes and defense",async()=>{
 const {DB,raw}=fixture({withProofs:false});
 try{
  for(const questIndex of [0,1,2]){
   const quest=V3_ACADEMY_QUESTS[questIndex];
   for(let step=0;step<quest.steps.length;step++){
    if(questIndex===1&&step===1)raw.exec("INSERT INTO v3_battle_reports VALUES('movement-proof','commander','movement-proof','victory',30,json_object('movement',json_array(json_object('distance',0.25))),1);");
    const result=await call(DB,"/api/v3/academy/answer","POST",{requestId:"practical-"+questIndex+"-"+step,mode:"quest",questId:quest.id,stepIndex:step,answerIndex:quest.steps[step].correct});
    assert.equal(result.status,200);
   }
  }
  const combat=V3_ACADEMY_QUESTS[3];
  await call(DB,"/api/v3/academy/answer","POST",{requestId:"combat-step-0",mode:"quest",questId:combat.id,stepIndex:0,answerIndex:combat.steps[0].correct});
  const blocked=await call(DB,"/api/v3/academy/answer","POST",{requestId:"combat-step-1-blocked",mode:"quest",questId:combat.id,stepIndex:1,answerIndex:combat.steps[1].correct});
  assert.equal(blocked.status,403);
  assert.match(blocked.data.error,/field activity/i);
  raw.exec("INSERT INTO v3_mission_combat_actions(user_id,attempt_id,event_id,action,accepted_at) VALUES('commander','attempt-combat','strike-1','attack',10),('commander','attempt-combat','strike-2','attack',20),('commander','attempt-combat','guard-1','guard',30);");
  const cleared=await call(DB,"/api/v3/academy/answer","POST",{requestId:"combat-step-1-cleared",mode:"quest",questId:combat.id,stepIndex:1,answerIndex:combat.steps[1].correct});
  assert.equal(cleared.status,200);
  assert.equal(cleared.data.academy.completedCount,4);
 }finally{raw.close();}
});

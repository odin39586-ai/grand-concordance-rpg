import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { handleV3Academy } from "../worker/src/v3-academy-api.js";
import { V3_ACADEMY_QUESTS, V3_ACADEMY_FINAL_EXAM } from "../worker/src/v3-academy.js";

function fixture(){
 const raw=new DatabaseSync(":memory:");
 raw.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES('commander'); CREATE TABLE v3_player_identity(user_id TEXT PRIMARY KEY REFERENCES users(id),campaign TEXT NOT NULL,branch TEXT NOT NULL); INSERT INTO v3_player_identity VALUES('commander','light','Terrafort Legion'); CREATE TABLE v2_world_progress(user_id TEXT PRIMARY KEY REFERENCES users(id),xp INTEGER NOT NULL DEFAULT 0,completed_count INTEGER NOT NULL DEFAULT 0,updated_at INTEGER NOT NULL); CREATE TABLE v3_branch_progress(user_id TEXT NOT NULL,branch TEXT NOT NULL,xp INTEGER NOT NULL DEFAULT 0,branch_rank INTEGER NOT NULL DEFAULT 1,updated_at INTEGER NOT NULL,PRIMARY KEY(user_id,branch));");
 raw.exec(readFileSync(new URL("../worker/migrations/0035_v3_academy_progress.sql",import.meta.url),"utf8"));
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
  assert.equal(result.data.academy.activeQuest.steps.length,2);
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
  assert.equal(state.exam.unlocked,true);
  for(let step=0;step<V3_ACADEMY_FINAL_EXAM.length;step++){
   const result=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-exam-"+step+"-request",mode:"exam",stepIndex:step,answerIndex:V3_ACADEMY_FINAL_EXAM[step].correct});
   assert.equal(result.status,200);
  }
  state=(await call(DB,"/api/v3/academy")).data.academy;
  assert.equal(state.complete,true);
  assert.equal(state.exam.passed,true);
  assert.equal(raw.prepare("SELECT xp,completed_count FROM v2_world_progress WHERE user_id='commander'").get().xp,1700);
  assert.equal(raw.prepare("SELECT xp,branch_rank FROM v3_branch_progress WHERE user_id='commander'").get().xp,1700);
  const replay=await call(DB,"/api/v3/academy/answer","POST",{requestId:"academy-exam-4-request",mode:"exam",stepIndex:4,answerIndex:V3_ACADEMY_FINAL_EXAM[4].correct});
  assert.equal(replay.status,200);
  assert.equal(raw.prepare("SELECT xp FROM v2_world_progress WHERE user_id='commander'").get().xp,1700);
 }finally{raw.close();}
});

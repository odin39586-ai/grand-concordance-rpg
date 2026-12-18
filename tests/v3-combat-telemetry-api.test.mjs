import test from "node:test";
import assert from "node:assert/strict";
import { handleV3MissionTelemetry } from "../worker/src/v3-mission-telemetry-api.js";

function makeDb({attempt={id:"attempt-12345678",stage:2,completed_at:null}}={}){
 const state={attempt,actions:[]};
 const DB={prepare(sql){
  let args=[];
  const q={bind(...values){args=values;return q;},
   async first(){
    if(sql.includes("FROM v2_mission_attempts"))return state.attempt;
    if(sql.includes("WHERE user_id=? AND event_id=?"))return state.actions.find(row=>row.user_id===args[0]&&row.event_id===args[1])||null;
    if(sql.includes("AND action=?"))return state.actions.filter(row=>row.user_id===args[0]&&row.attempt_id===args[1]&&row.action===args[2]).sort((a,b)=>b.accepted_at-a.accepted_at)[0]||null;
    if(sql.includes("ORDER BY accepted_at DESC LIMIT 1"))return state.actions.filter(row=>row.user_id===args[0]&&row.attempt_id===args[1]).sort((a,b)=>b.accepted_at-a.accepted_at)[0]||null;
    return null;
   },
   async run(){
    if(sql.startsWith("INSERT OR IGNORE INTO v3_mission_combat_actions")){
     if(state.actions.some(row=>row.user_id===args[0]&&row.event_id===args[2]))return {meta:{changes:0}};
     state.actions.push({user_id:args[0],attempt_id:args[1],event_id:args[2],action:args[3],accepted_at:args[4]});
     return {meta:{changes:1}};
    }
    return {meta:{changes:1}};
   },
   async all(){
    if(sql.includes("GROUP BY action")){
     const counts={};for(const row of state.actions.filter(item=>item.user_id===args[0]&&item.attempt_id===args[1]))counts[row.action]=(counts[row.action]||0)+1;
     return {results:Object.entries(counts).map(([action,count])=>({action,count}))};
    }
    return {results:[]};
   }
  };return q;
 }};
 return {DB,state};
}
const url=new URL("https://game.test/api/v3/mission/combat");
const request=body=>new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});

test("solo combat telemetry accepts only bounded action names and stores server timestamps",async()=>{
 const {DB,state}=makeDb();
 const response=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0001",action:"attack",damage:999999}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.ok,true);
 assert.equal(payload.actions.attack,1);
 assert.equal(state.actions[0].user_id,"player-1");
 assert.equal(Object.hasOwn(state.actions[0],"damage"),false);
 assert.equal(Number.isFinite(state.actions[0].accepted_at),true);
});

test("solo combat telemetry rejects unknown actions and inactive or unowned attempts",async()=>{
 const {DB}=makeDb();
 const invalid=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0001",action:"set-damage"}),{DB},url,{id:"player-1"},{});
 assert.equal(invalid.status,400);
 const inactive=makeDb({attempt:{id:"attempt-12345678",stage:5,completed_at:Date.now()}});
 const rejected=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0002",action:"attack"}),{DB:inactive.DB},url,{id:"player-1"},{});
 assert.equal(rejected.status,409);
 const missing=makeDb({attempt:null});
 const unowned=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0003",action:"attack"}),{DB:missing.DB},url,{id:"player-1"},{});
 assert.equal(unowned.status,409);
});

test("solo combat telemetry is replay-safe and rate-limited",async()=>{
 const {DB,state}=makeDb();
 const first=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0004",action:"attack"}),{DB},url,{id:"player-1"},{});
 assert.equal(first.status,200);
 const replay=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0004",action:"attack"}),{DB},url,{id:"player-1"},{});
 assert.equal(replay.status,200);
 assert.equal((await replay.json()).duplicate,true);
 const tooFast=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",eventId:"combat-event-0005",action:"attack"}),{DB},url,{id:"player-1"},{});
 assert.equal(tooFast.status,429);
 assert.equal(state.actions.length,1);
});

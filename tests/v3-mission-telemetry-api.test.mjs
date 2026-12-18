import test from "node:test";
import assert from "node:assert/strict";
import { handleV3MissionTelemetry } from "../worker/src/v3-mission-telemetry-api.js";

function makeDb({attempt={id:"attempt-12345678",stage:1,completed_at:null},movement=null}={}){
 const state={attempt,movement};
 const DB={prepare(sql){
  let args=[];const q={bind(...values){args=values;return q;},
   async first(){
    if(sql.includes("FROM v2_mission_attempts"))return state.attempt;
    if(sql.includes("FROM v3_mission_movement"))return state.movement?{...state.movement}:null;
    return null;
   },
   async run(){
    if(sql.startsWith("INSERT OR IGNORE INTO v3_mission_movement")){
     if(!state.movement)state.movement={user_id:args[0],attempt_id:args[1],x:.5,y:.82,last_input_at:args[2],steps:0,distance:0,sprint_seconds:0,moving_seconds:0,updated_at:args[3]};
     return {meta:{changes:1}};
    }
    if(sql.startsWith("UPDATE v3_mission_movement")){
     const [x,y,lastInputAt,distance,sprintSeconds,movingSeconds,updatedAt,userId,attemptId,previousInputAt]=args;
     if(!state.movement||state.movement.last_input_at!==previousInputAt)return {meta:{changes:0}};
     Object.assign(state.movement,{x,y,last_input_at:lastInputAt,steps:state.movement.steps+1,distance:state.movement.distance+distance,sprint_seconds:state.movement.sprint_seconds+sprintSeconds,moving_seconds:state.movement.moving_seconds+movingSeconds,updated_at:updatedAt});
     return {meta:{changes:1}};
    }
    return {meta:{changes:1}};
   }
  };return q;
 }};
 return {DB,state};
}
const url=new URL("https://game.test/api/v3/mission/movement");
const request=body=>new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});

test("solo movement telemetry is calculated and bounded by the server",async()=>{
 const {DB,state}=makeDb();
 const response=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",dx:1,dy:0,sprint:true}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.ok,true);
 assert.equal(payload.movement.steps,1);
 assert.ok(payload.movement.distance>0);
 assert.ok(payload.movement.sprintSeconds>0);
 assert.ok(payload.movement.movingSeconds>0);
 assert.equal(state.movement.user_id,"player-1");
});

test("solo movement telemetry rejects completed and unowned mission attempts",async()=>{
 const completed=makeDb({attempt:{id:"attempt-12345678",stage:5,completed_at:Date.now()}});
 const response=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",dx:1,dy:0}),{DB:completed.DB},url,{id:"player-1"},{});
 assert.equal(response.status,409);
 const missing=makeDb({attempt:null});
 const other=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",dx:1,dy:0}),{DB:missing.DB},url,{id:"player-1"},{});
 assert.equal(other.status,409);
});

test("solo movement telemetry rejects forged direction values",async()=>{
 const {DB}=makeDb();
 const response=await handleV3MissionTelemetry(request({attemptId:"attempt-12345678",dx:4,dy:0}),{DB},url,{id:"player-1"},{});
 assert.equal(response.status,400);
});

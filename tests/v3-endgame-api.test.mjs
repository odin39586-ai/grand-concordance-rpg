import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Endgame } from "../worker/src/v3-endgame-api.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";

function makeDb({rank=61}={}){
 const state={xp:xpRequiredForV3Rank(rank),claims:[],branchXp:0};
 const now=Date.now();
 state.attempts=[
  {id:"attempt-a",mission_id:"aether-01",completed_at:now-1000,stage:5},
  {id:"attempt-b",mission_id:"verdant-01",completed_at:now-2000,stage:5},
  {id:"attempt-capstone",mission_id:"frost-20",completed_at:now-3000,stage:5},
  {id:"attempt-d",mission_id:"pyra-04",completed_at:now-4000,stage:5},
  {id:"attempt-e",mission_id:"tide-05",completed_at:now-5000,stage:5}
 ];
 const DB={
  prepare(sql){
   let args=[];
   const q={sql,args:[],bind(...values){args=values;q.args=values;return q;},
    async first(){
     if(sql.includes("SELECT campaign,branch FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};
     if(sql.includes("SELECT xp FROM v2_world_progress"))return {xp:state.xp};
     return null;
    },
    async all(){
     if(sql.includes("FROM v2_mission_attempts")&&sql.includes("json_each")){
      const ids=JSON.parse(args[2]||"[]");return {results:state.attempts.filter(item=>ids.includes(item.id)&&item.completed_at>=args[1])};
     }
     if(sql.includes("FROM v2_mission_attempts"))return {results:state.attempts.filter(item=>item.completed_at>=args[1]).sort((a,b)=>b.completed_at-a.completed_at)};
     if(sql.includes("FROM v3_endgame_contract_claims"))return {results:state.claims.map(item=>({...item}))};
     return {results:[]};
    },
    async run(){return {meta:{changes:1}};}
   };return q;
  },
  async batch(items){
   const [userId,contractId,periodKey,xp,attemptsJson]=items[0].args;
   const exists=state.claims.some(item=>item.contract_id===contractId&&item.period_key===periodKey);
   if(!exists){state.claims.push({user_id:userId,contract_id:contractId,period_key:periodKey,xp_awarded:xp,attempt_ids_json:attemptsJson});state.xp+=xp;state.branchXp+=xp;}
   return [{meta:{changes:exists?0:1}},{meta:{changes:exists?0:1}},{meta:{changes:exists?0:1}}];
  }
 };
 return {DB,state};
}

test("endgame contracts remain locked until World Rank 61",async()=>{
 const {DB}=makeDb({rank:60});
 const url=new URL("https://game.test/api/v3/endgame/contracts");
 const response=await handleV3Endgame(new Request(url),{DB},url,{id:"player-1"},{});
 assert.equal(response.status,403);
});

test("rank 61 endgame contracts expose repeatable daily and weekly verified mission goals",async()=>{
 const {DB}=makeDb();
 const url=new URL("https://game.test/api/v3/endgame/contracts");
 const response=await handleV3Endgame(new Request(url),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.endgame.contracts.find(item=>item.id==="daily-frontier").ready,true);
 assert.equal(payload.endgame.contracts.find(item=>item.id==="daily-capstone").ready,true);
 assert.equal(payload.endgame.contracts.find(item=>item.id==="weekly-fieldwork").ready,true);
});

test("endgame contract claims validate mission attempts and award world plus branch XP once",async()=>{
 const {DB,state}=makeDb();
 const url=new URL("https://game.test/api/v3/endgame/contracts/claim");
 const body={contractId:"daily-frontier",attemptIds:["attempt-a","attempt-b"]};
 const request=()=>new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 const response=await handleV3Endgame(request(),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.xpAwarded,600);
 assert.equal(state.xp,xpRequiredForV3Rank(61)+600);
 assert.equal(state.branchXp,600);
 const duplicate=await handleV3Endgame(request(),{DB},url,{id:"player-1"},{});
 assert.equal(duplicate.status,409);
});

test("endgame contract claims reject repeated mission IDs and unverified attempts",async()=>{
 const {DB}=makeDb();
 const url=new URL("https://game.test/api/v3/endgame/contracts/claim");
 const body={contractId:"daily-frontier",attemptIds:["attempt-a","attempt-a"]};
 const response=await handleV3Endgame(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),{DB},url,{id:"player-1"},{});
 assert.equal(response.status,400);
});

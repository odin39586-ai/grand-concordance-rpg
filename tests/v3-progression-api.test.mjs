import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Progression } from "../worker/src/v3-progression-api.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";

function makeDb({offerStatus="offered",expiresAt=Date.now()-1,acceptedAt=null,claimedRanks=[],claimChanges=1}={}) {
  const offer={campaign:"light",branch:"Concordant Vanguard Corps",offered_at:1,expires_at:expiresAt,status:offerStatus,accepted_at:acceptedAt};
  const statements=[];
  const DB={
    prepare(sql) {
      statements.push(sql);
      let values=[];
      const statement={
        bind(...args){values=args;return statement;},
        async first(){
          if(sql.includes("SELECT campaign,branch FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};
          if(sql.includes("SELECT xp FROM v2_world_progress"))return {xp:xpRequiredForV3Rank(47)};
          if(sql.includes("SELECT campaign,branch,offered_at,expires_at,status,accepted_at FROM v3_specialist_offers"))return {...offer};
          if(sql.includes("SELECT branch,xp,branch_rank,updated_at FROM v3_branch_progress"))return {branch:"Terrafort Legion",xp:0,branch_rank:1,updated_at:1};
          return null;
        },
        async all(){if(sql.includes("SELECT rank FROM v3_rank_reward_claims"))return {results:claimedRanks.map(rank=>({rank}))};return {results:[]};},
        async run(){
          if(sql.includes("UPDATE v3_specialist_offers SET status='locked'")) {
            if(offer.status==="offered" && offer.expires_at<=values[1])offer.status="locked";
            return {meta:{changes:offer.status==="locked"?1:0}};
          }
          return {meta:{changes:0}};
        }
      };
      return statement;
    },
    async batch(items){return [{meta:{changes:claimChanges}},{meta:{changes:claimChanges}}];}
  };
  return {DB,offer,statements};
}

test("reading progression durably locks an expired specialist offer", async () => {
  const now=Date.now();
  const {DB,offer,statements}=makeDb({offerStatus:"offered",expiresAt:now-10});
  const response=await handleV3Progression(new Request("https://game.test/api/v3/progression"),{DB},new URL("https://game.test/api/v3/progression"),{id:"player-1"},{});
  const payload=await response.json();
  assert.equal(response.status,200);
  assert.equal(payload.progression.specialist.status,"locked");
  assert.equal(offer.status,"locked");
  assert.ok(statements.some(sql=>sql.includes("UPDATE v3_specialist_offers SET status='locked'")));
});

test("reading progression does not lock a still-active specialist offer", async () => {
  const now=Date.now();
  const {DB,offer}=makeDb({offerStatus:"offered",expiresAt:now+60000});
  const response=await handleV3Progression(new Request("https://game.test/api/v3/progression"),{DB},new URL("https://game.test/api/v3/progression"),{id:"player-1"},{});
  const payload=await response.json();
  assert.equal(response.status,200);
  assert.equal(payload.progression.specialist.status,"offered");
  assert.equal(offer.status,"offered");
});


test("progression lists milestone rewards available at the current 100-rank level",async()=>{
 const {DB}=makeDb({claimedRanks:[10]});
 const url=new URL("https://game.test/api/v3/progression");
 const response=await handleV3Progression(new Request(url),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.progression.rankRewards.length,10);
 assert.equal(payload.progression.rankRewards.find(reward=>reward.rank===10).claimed,true);
 assert.equal(payload.progression.rankRewards.find(reward=>reward.rank===20).claimable,true);
 assert.equal(payload.progression.rankRewards.find(reward=>reward.rank===50).claimable,false);
});

test("rank milestone rewards require the rank and can only be claimed once",async()=>{
 const {DB}=makeDb({claimChanges:1});
 const url=new URL("https://game.test/api/v3/progression/rewards/claim");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rank:20})}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.reward.rank,20);
 assert.equal(payload.reward.wood,8);
 const duplicate=makeDb({claimChanges:0});
 const second=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rank:20})}),{DB:duplicate.DB},url,{id:"player-1"},{});
 assert.equal(second.status,409);
});

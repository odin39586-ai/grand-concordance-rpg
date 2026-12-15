import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Progression } from "../worker/src/v3-progression-api.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";

function makeDb({offerStatus="offered",expiresAt=Date.now()-1,acceptedAt=null}={}) {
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
        async run(){
          if(sql.includes("UPDATE v3_specialist_offers SET status='locked'")) {
            if(offer.status==="offered" && offer.expires_at<=values[1])offer.status="locked";
            return {meta:{changes:offer.status==="locked"?1:0}};
          }
          return {meta:{changes:0}};
        }
      };
      return statement;
    }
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

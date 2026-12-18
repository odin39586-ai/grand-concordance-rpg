import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Progression } from "../worker/src/v3-progression-api.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";

function makeDb({campaign="light",branch="Terrafort Legion",offerBranch="Concordant Vanguard Corps",offerStatus="offered",expiresAt=Date.now()-1,acceptedAt=null,claimedRanks=[],claimChanges=1}={}) {
  const offer={campaign,branch:offerBranch,offered_at:1,expires_at:expiresAt,status:offerStatus,accepted_at:acceptedAt};
  const statements=[];
  const DB={
    prepare(sql) {
      statements.push(sql);
      let values=[];
      const statement={
        bind(...args){values=args;return statement;},
        async first(){
          if(sql.includes("SELECT campaign,branch FROM v3_player_identity"))return {campaign,branch};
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
          if(sql.includes("UPDATE v3_specialist_offers SET status='accepted'")){
            if(offer.status!=="offered"||offer.expires_at<=values[2])return {meta:{changes:0}};
            offer.status="accepted";offer.accepted_at=values[0];return {meta:{changes:1}};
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
  assert.equal(payload.progression.branchProgress.title,"Legion Recruit");
  assert.equal(payload.progression.branchProgress.achievements.length,5);
  assert.equal(payload.progression.branchProgress.achievements[0].earned,false);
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

test("branch promotion requires XP eligibility and a passing faction examination",async()=>{
 const {getV3BranchExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3BranchExam("Terrafort Legion");
 const answers=Object.fromEntries(questions.map(question=>[question.id,question.correct]));
 let branchRank=1;
 const DB={
  prepare(sql){let values=[];const statement={sql,args:[],bind(...args){values=args;statement.args=args;return statement;},async first(){if(sql.includes("SELECT campaign,branch FROM v3_player_identity"))return {campaign:"light",branch:"Terrafort Legion"};if(sql.includes("SELECT xp FROM v2_world_progress"))return {xp:xpRequiredForV3Rank(10)};if(sql.includes("SELECT xp,branch_rank FROM v3_branch_progress"))return {xp:1000,branch_rank:branchRank};return null;},async run(){return {meta:{changes:1}};}};return statement;},
  async batch(items){branchRank=items[0].args[0];return [{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const url=new URL("https://game.test/api/v3/progression/branch-exam");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({targetRank:2,answers})}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.passed,true);
 assert.equal(payload.branchRank,2);
 assert.equal(payload.reward.wood,6);
 assert.equal(branchRank,2);
 const replay=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({targetRank:2,answers})}),{DB},url,{id:"player-1"},{});
 assert.equal(replay.status,409);

});

test("a failed branch exam does not promote the branch",async()=>{
 const {getV3BranchExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3BranchExam("Naval Defence");
 const answers=Object.fromEntries(questions.map(question=>[question.id,question.correct]));
 answers[questions[0].id]=(questions[0].correct+1)%3;
 answers[questions[1].id]=(questions[1].correct+1)%3;
 let branchRank=1;const statements=[];
 const DB={
  prepare(sql){statements.push(sql);let values=[];const statement={sql,args:[],bind(...args){values=args;statement.args=args;return statement;},async first(){if(sql.includes("SELECT campaign,branch FROM v3_player_identity"))return {campaign:"light",branch:"Naval Defence"};if(sql.includes("SELECT xp FROM v2_world_progress"))return {xp:xpRequiredForV3Rank(10)};if(sql.includes("SELECT xp,branch_rank FROM v3_branch_progress"))return {xp:1000,branch_rank:branchRank};return null;},async run(){return {meta:{changes:1}};}};return statement;},
  async batch(items){branchRank=items[0].args[0];return [{meta:{changes:1}},{meta:{changes:1}}];}
 };
 const url=new URL("https://game.test/api/v3/progression/branch-exam");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({targetRank:2,answers})}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.passed,false);
 assert.equal(branchRank,1);
 assert.ok(statements.some(sql=>sql.includes("INSERT INTO v3_branch_exam_attempts")));
});

test("the Rank 47 specialist offer exposes questions but never answer keys",async()=>{
 const {DB}=makeDb({expiresAt:Date.now()+60000});
 const url=new URL("https://game.test/api/v3/progression");
 const response=await handleV3Progression(new Request(url),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(payload.progression.specialist.status,"offered");
 assert.equal(payload.progression.specialist.questions.length,5);
 assert.ok(payload.progression.specialist.questions.every(question=>!Object.hasOwn(question,"correct")));
});

test("the Vanguard specialist commission requires a passing five-question examination",async()=>{
 const {getV3SpecialistExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3SpecialistExam(),answers=Object.fromEntries(questions.map(question=>[question.id,question.correct]));
 const {DB,offer}=makeDb({expiresAt:Date.now()+60000});
 const url=new URL("https://game.test/api/v3/progression/specialist/accept");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers})}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.passed,true);
 assert.equal(payload.status,"accepted");
 assert.equal(offer.status,"accepted");
});

test("a failed Vanguard specialist examination leaves the commission unaccepted",async()=>{
 const {getV3SpecialistExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3SpecialistExam(),answers=Object.fromEntries(questions.map(question=>[question.id,question.correct]));
 answers[questions[0].id]=(questions[0].correct+1)%3;
 answers[questions[1].id]=(questions[1].correct+1)%3;
 const {DB,offer}=makeDb({expiresAt:Date.now()+60000});
 const url=new URL("https://game.test/api/v3/progression/specialist/accept");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers})}),{DB},url,{id:"player-1"},{});
 const payload=await response.json();
 assert.equal(response.status,200);
 assert.equal(payload.passed,false);
 assert.equal(offer.status,"offered");
});

test("Dark campaign Rank 47 commission issues the Eclipse Directorate exam and accepts only that branch",async()=>{
 const {getV3SpecialistExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3SpecialistExam("Eclipse Directorate");
 const answers=Object.fromEntries(questions.map(q=>[q.id,q.correct]));
 const {DB,offer}=makeDb({campaign:"dark",branch:"Dreadmarch Covenant",offerBranch:"Eclipse Directorate",expiresAt:Date.now()+60000});
 const url=new URL("https://game.test/api/v3/progression");
 const read=await handleV3Progression(new Request(url),{DB},url,{id:"dark-player"},{});
 const payload=await read.json();
 assert.equal(payload.progression.specialist.branch,"Eclipse Directorate");
 assert.equal(payload.progression.specialist.questions.length,5);
 assert.ok(payload.progression.specialist.questions.every(q=>!Object.hasOwn(q,"correct")));
 const acceptUrl=new URL("https://game.test/api/v3/progression/specialist/accept");
 const accepted=await handleV3Progression(new Request(acceptUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers})}),{DB},acceptUrl,{id:"dark-player"},{});
 const acceptedPayload=await accepted.json();
 assert.equal(accepted.status,200);assert.equal(acceptedPayload.passed,true);
 assert.equal(offer.status,"accepted");
});
test("Dark specialist acceptance rejects an offer for a different branch",async()=>{
 const {getV3SpecialistExam}=await import("../worker/src/v3-branch-exams.js");
 const questions=getV3SpecialistExam("Eclipse Directorate");
 const answers=Object.fromEntries(questions.map(q=>[q.id,q.correct]));
 const {DB}=makeDb({campaign:"dark",branch:"Dreadmarch Covenant",offerBranch:"Concordant Vanguard Corps",expiresAt:Date.now()+60000});
 const url=new URL("https://game.test/api/v3/progression/specialist/accept");
 const response=await handleV3Progression(new Request(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({answers})}),{DB},url,{id:"dark-player"},{});
 assert.equal(response.status,409);
});

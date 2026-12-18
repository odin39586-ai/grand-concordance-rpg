import test from "node:test";
import assert from "node:assert/strict";
import { getV3CampaignChapter,V3_CAMPAIGN_REALMS } from "../worker/src/v3-campaigns.js";
import { handleV3Campaigns } from "../worker/src/v3-campaigns-api.js";
import { V2_WORLD_MISSIONS } from "../worker/src/v2-world.js";
import { xpRequiredForV3Rank } from "../worker/src/v3-ranks.js";

test("Light and Dark campaign chapters are authored as distinct narratives",()=>{
 for(const realm of V3_CAMPAIGN_REALMS){
  const light=getV3CampaignChapter({campaign:"light",branch:"Terrafort Legion",realmId:realm.id,rank:41,difficulty:"Hard"});
  const dark=getV3CampaignChapter({campaign:"dark",branch:"Dreadmarch Covenant",realmId:realm.id,rank:41,difficulty:"Hard"});
  assert.ok(light&&dark);
  assert.notEqual(light.title,dark.title);
  assert.notEqual(light.brief,dark.brief);
  assert.notDeepEqual(light.objectives,dark.objectives);
  assert.equal(light.difficulty,"Hard");
  assert.match(dark.branchOperation,/Control|Secure|Dominate|Command|Map|Disrupt|Locate|Capture|Reach|Outmanoeuvre|Control|Unite/i);
 }
});

test("campaign briefing includes branch operations and rank-tier challenge rules",()=>{
 const naval=getV3CampaignChapter({campaign:"light",branch:"Naval Defence",realmId:"tide",rank:26,difficulty:"Medium"});
 const aerial=getV3CampaignChapter({campaign:"light",branch:"Aerial Defence",realmId:"tide",rank:26,difficulty:"Medium"});
 assert.match(naval.branchOperation,/sea lanes|flotillas|blockades/i);
 assert.match(aerial.branchOperation,/high routes|relays|air corridors/i);
 assert.notEqual(naval.branchOperation,aerial.branchOperation);
 assert.match(naval.difficultyBriefing,/coordinate role-based attacks/i);
});

test("campaign API uses verified mission claims and account branch progression",async()=>{
 const claims=Object.entries(V2_WORLD_MISSIONS).filter(([,mission])=>mission.realm==="aether").map(([id,mission])=>({mission_id:mission.id||id}));
 let campaignSide="light";
 const DB={prepare(sql){let args=[];const q={bind(...values){args=values;return q;},async first(){if(sql.includes("v3_player_identity"))return {campaign:campaignSide,branch:"Naval Defence"};if(sql.includes("v2_world_progress"))return {xp:xpRequiredForV3Rank(41)};if(sql.includes("v3_branch_progress"))return {xp:900,branch_rank:2};return null;},async all(){if(sql.includes("v3_campaign_mission_claims"))return {results:args[1]==="light"?claims:[]};return {results:[]};}};return q;}};
 const url=new URL("https://game.test/api/v3/campaigns");
 const response=await handleV3Campaigns(new Request(url),{DB},url,{id:"commander"},{});
 const data=await response.json();
 assert.equal(response.status,200);
 assert.equal(data.campaign.campaign,"light");
 assert.equal(data.campaign.branch,"Naval Defence");
 assert.equal(data.campaign.worldRank,41);
 assert.equal(data.campaign.chapters[0].completed,true);
 assert.equal(data.campaign.chapters[1].completed,false);
 assert.equal(data.campaign.chapters[1].unlocked,true);
 assert.equal(data.campaign.chapters[1].nextMissionId,"verdant-01");
 assert.equal(data.campaign.chapters[2].unlocked,false);
 assert.equal(data.campaign.chapters[2].difficulty,"Hard");
 assert.equal(data.campaign.branchProgress.rank,2);
 campaignSide="dark";
 const darkResponse=await handleV3Campaigns(new Request(url),{DB},url,{id:"commander"},{});
 const darkData=await darkResponse.json();
 assert.equal(darkData.campaign.chapters[0].completed,false);
});

test("Easy, Medium, Hard and Endgame campaigns have distinct mission arcs and objective orders",()=>{
 const arcs=["Easy","Medium","Hard","Endgame"].map(difficulty=>getV3CampaignChapter({campaign:"light",branch:"Terrafort Legion",realmId:"aether",rank:100,difficulty}));
 assert.equal(new Set(arcs.map(arc=>arc.difficultyTitle)).size,4);
 assert.equal(new Set(arcs.map(arc=>arc.difficultyScenario)).size,4);
 assert.equal(new Set(arcs.map(arc=>arc.enemyProgression)).size,4);
 assert.ok(arcs.every(arc=>arc.difficultyObjectives.length===3));
 assert.match(arcs[2].enemyProgression,/combos|support|disruptor/i);
 assert.match(arcs[3].difficultyScenario,/realm-scale crisis/i);
});

import test from "node:test";
import assert from "node:assert/strict";
import {getV3BranchRankTitle,getV3BranchRankProgress,getV3BranchAchievements,V3_BRANCH_RANK_LADDERS} from "../worker/src/v3-ranks.js";

test("each ordinary campaign branch has its own military rank ladder",()=>{
 const branches=["Terrafort Legion","Naval Defence","Aerial Defence","Dreadmarch Covenant","Abyssal Dominion","Ebonwing Host","Concordant Vanguard Corps","Eclipse Directorate"];
 for(const branch of branches){
  assert.equal(V3_BRANCH_RANK_LADDERS[branch].length,11);
  assert.ok(getV3BranchRankTitle(branch,1));
  assert.ok(getV3BranchRankTitle(branch,100));
 }
 assert.notEqual(getV3BranchRankTitle("Terrafort Legion",50),getV3BranchRankTitle("Naval Defence",50));
 assert.notEqual(getV3BranchRankTitle("Aerial Defence",50),getV3BranchRankTitle("Ebonwing Host",50));
});

test("Commander Profile reports branch title, next promotion milestone and achievement progress",()=>{
 const progress=getV3BranchRankProgress("Naval Defence",25);
 assert.equal(progress.rank,25);
 assert.equal(progress.nextRank,30);
 assert.ok(progress.title);
 assert.ok(progress.nextTitle);
 const achievements=getV3BranchAchievements("Naval Defence",50);
 assert.equal(achievements.filter(item=>item.earned).length,3);
 assert.equal(achievements.find(item=>item.target===75).earned,false);
 assert.equal(achievements.find(item=>item.target===100).earned,false);
});


test("specialist branch lore is complete, distinct and aligned with the Light/Dark commissions", async () => {
 const { V3_SPECIALIST_BRANCH_LORE, V3_LIGHT_SPECIALIST_BRANCH, V3_DARK_SPECIALIST_BRANCH } = await import("../worker/src/v3-ranks.js");
 const light=V3_SPECIALIST_BRANCH_LORE[V3_LIGHT_SPECIALIST_BRANCH];
 const dark=V3_SPECIALIST_BRANCH_LORE[V3_DARK_SPECIALIST_BRANCH];
 assert.equal(light.alignment,"light");
 assert.equal(light.headquarters,"The Argent Spire");
 assert.ok(light.history.length>100);
 assert.ok(light.doctrine.length>=4);
 assert.equal(dark.alignment,"dark");
 assert.equal(dark.headquarters,"The Obsidian Citadel");
 assert.equal(dark.motto,"Where light ends, our vigilance begins.");
 assert.ok(dark.history.includes("forgotten passages"));
 assert.ok(dark.identity.includes("not an evil faction"));
 assert.ok(dark.doctrine.includes("counterintelligence"));
 assert.notEqual(light.symbol,dark.symbol);
});

test("Light and Dark specialist commissions unlock at the same World Rank 47", async () => {
 const { createV3SpecialistOffer, V3_LIGHT_SPECIALIST_BRANCH, V3_DARK_SPECIALIST_BRANCH } = await import("../worker/src/v3-ranks.js");
 for (const campaign of ["light", "dark"]) {
  const offer=createV3SpecialistOffer({worldRank:47,campaign,offeredAt:1000});
  assert.ok(offer, campaign+" specialist offer should unlock at World Rank 47");
  assert.equal(offer.branch,campaign==="light"?V3_LIGHT_SPECIALIST_BRANCH:V3_DARK_SPECIALIST_BRANCH);
  assert.equal(createV3SpecialistOffer({worldRank:46,campaign,offeredAt:1000}),null);
 }
});


test("branch-rank progress remains bounded at the first and final milestones",()=>{
 const first=getV3BranchRankProgress("Terrafort Legion",1);
 assert.equal(first.rank,1);
 assert.equal(first.nextRank,10);
 assert.equal(first.progressPercent,0);
 const final=getV3BranchRankProgress("Eclipse Directorate",100);
 assert.equal(final.rank,100);
 assert.equal(final.nextRank,null);
 assert.equal(final.nextTitle,null);
 assert.equal(final.progressPercent,100);
});

test("branch-rank progress safely clamps out-of-range and invalid rank inputs",()=>{
 assert.equal(getV3BranchRankProgress("Terrafort Legion",0).rank,1);
 assert.equal(getV3BranchRankProgress("Terrafort Legion",-50).rank,1);
 assert.equal(getV3BranchRankProgress("Terrafort Legion",101).rank,100);
 assert.equal(getV3BranchRankProgress("Terrafort Legion",Number.NaN).rank,1);
});

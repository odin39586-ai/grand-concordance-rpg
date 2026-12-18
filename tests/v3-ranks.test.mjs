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

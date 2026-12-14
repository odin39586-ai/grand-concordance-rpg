import test from 'node:test';
import assert from 'node:assert/strict';
import { V2_MAX_WORLD_RANK, V2_WORLD_RANKS, V2_REALM_GATES, V2_RANK_PROMOTION_REWARDS, getV2RankProgress, getV2RealmUnlocks, xpRequiredForWorldRank } from '../worker/src/v2-ranks.js';

test('the world rank registry contains sixty ordered ranks across three twenty-rank tiers',()=>{
  assert.equal(V2_WORLD_RANKS.length,60);
  assert.deepEqual(V2_WORLD_RANKS.slice(0,20).map(x=>x.tier),Array(20).fill('Easy'));
  assert.deepEqual(V2_WORLD_RANKS.slice(20,40).map(x=>x.tier),Array(20).fill('Medium'));
  assert.deepEqual(V2_WORLD_RANKS.slice(40,60).map(x=>x.tier),Array(20).fill('Hard'));
  assert.equal(V2_MAX_WORLD_RANK,60);
  assert.equal(xpRequiredForWorldRank(6),600);
  assert.equal(xpRequiredForWorldRank(21),3900);
  assert.equal(xpRequiredForWorldRank(41),11800);
  assert.equal(xpRequiredForWorldRank(60),23010);
});
test('rank advancement follows cumulative XP thresholds and never skips a rank',()=>{
  for(let rank=1;rank<60;rank++){
    const threshold=xpRequiredForWorldRank(rank+1);
    assert.equal(getV2RankProgress(threshold-1).rank,rank);
    assert.equal(getV2RankProgress(threshold).rank,rank+1);
  }
  assert.equal(getV2RankProgress(0).rank,1);
  assert.equal(getV2RankProgress(Number.MAX_SAFE_INTEGER).rank,60);
});
test('the seven realm gates unlock at their authored rank boundaries',()=>{
  assert.deepEqual(V2_REALM_GATES.map(x=>x.minRank),[1,6,21,26,31,36,41]);
  assert.deepEqual(getV2RealmUnlocks(20).filter(x=>x.unlocked).map(x=>x.id),['aether','verdant']);
  assert.deepEqual(getV2RealmUnlocks(21).filter(x=>x.unlocked).map(x=>x.id),['aether','verdant','pyra']);
  assert.equal(getV2RealmUnlocks(60).every(x=>x.unlocked),true);
  assert.equal(V2_WORLD_RANKS[0].realmGate,'Aetherion Crown');
  assert.equal(V2_WORLD_RANKS[20].realmGate,'Pyraxis Dominion');
  assert.equal(V2_WORLD_RANKS[40].realmGate,'Frostbound Marches');
});
test('promotion rewards are ordered, unique and include the tier and final-rank milestones',()=>{
  const ranks=V2_RANK_PROMOTION_REWARDS.map(x=>x.rank);
  assert.deepEqual(ranks,[5,10,15,20,21,25,30,35,40,41,45,50,55,60]);
  assert.equal(new Set(V2_RANK_PROMOTION_REWARDS.map(x=>x.id)).size,ranks.length);
  assert.ok(V2_RANK_PROMOTION_REWARDS.every(x=>x.wood>0&&x.stone>0&&x.essence>0));
  assert.equal(V2_RANK_PROMOTION_REWARDS.find(x=>x.rank===60).cosmetic,'concordance-ascendant-aura');
});
test('progress percentages remain bounded and rank 60 is terminal',()=>{
  const middle=getV2RankProgress(xpRequiredForWorldRank(10)+10);
  assert.ok(middle.progressPercent>=0&&middle.progressPercent<=100);
  assert.equal(middle.xpToNextRank,xpRequiredForWorldRank(11)-middle.xp);
  const max=getV2RankProgress(xpRequiredForWorldRank(60)+1000);
  assert.equal(max.rank,60);
  assert.equal(max.progressPercent,100);
  assert.equal(max.xpToNextRank,0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { V2_MAX_WORLD_RANK, V2_WORLD_RANKS, getV2RankProgress, xpRequiredForWorldRank } from '../worker/src/v2-ranks.js';

test('the world rank registry contains exactly sixty ordered ranks across three twenty-rank tiers',()=>{
  assert.equal(V2_WORLD_RANKS.length,60);
  assert.deepEqual(V2_WORLD_RANKS.slice(0,20).map(x=>x.tier),Array(20).fill('Easy'));
  assert.deepEqual(V2_WORLD_RANKS.slice(20,40).map(x=>x.tier),Array(20).fill('Medium'));
  assert.deepEqual(V2_WORLD_RANKS.slice(40,60).map(x=>x.tier),Array(20).fill('Hard'));
  assert.equal(V2_MAX_WORLD_RANK,60);
});

test('rank advancement uses cumulative XP thresholds and never skips a rank',()=>{
  for(let rank=1;rank<60;rank++){
    const threshold=xpRequiredForWorldRank(rank+1);
    assert.equal(getV2RankProgress(threshold-1).rank,rank);
    assert.equal(getV2RankProgress(threshold).rank,rank+1);
  }
  assert.equal(getV2RankProgress(0).rank,1);
  assert.equal(getV2RankProgress(Number.MAX_SAFE_INTEGER).rank,60);
});

test('difficulty and realm campaign milestones align with ranks 1, 21 and 41',()=>{
  assert.equal(getV2RankProgress(xpRequiredForWorldRank(1)).tier,'Easy');
  assert.equal(getV2RankProgress(xpRequiredForWorldRank(21)).tier,'Medium');
  assert.equal(getV2RankProgress(xpRequiredForWorldRank(41)).tier,'Hard');
  assert.equal(V2_WORLD_RANKS[0].realmGate,'Aetherion Crown');
  assert.equal(V2_WORLD_RANKS[20].realmGate,'Pyraxis Dominion');
  assert.equal(V2_WORLD_RANKS[40].realmGate,'Frostbound Marches');
});

test('rank progress exposes bounded progress and a terminal rank cap',()=>{
  const middle=getV2RankProgress(xpRequiredForWorldRank(10)+10);
  assert.ok(middle.progressPercent>=0&&middle.progressPercent<=100);
  assert.equal(middle.xpToNextRank,xpRequiredForWorldRank(11)-middle.xp);
  const max=getV2RankProgress(xpRequiredForWorldRank(60)+1000);
  assert.equal(max.rank,60);
  assert.equal(max.progressPercent,100);
  assert.equal(max.xpToNextRank,0);
});

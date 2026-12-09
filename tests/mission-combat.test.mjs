import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MISSION_COMBAT } from '../worker/src/mission-combat.js';

test('all 21 authored missions have three distinct server-side guardian attacks',()=>{
  assert.equal(Object.keys(MISSION_COMBAT).length,21);
  for(const [missionId,encounter] of Object.entries(MISSION_COMBAT)){
    assert.ok(encounter.boss,missionId+' needs a named guardian');
    assert.equal(encounter.moves.length,3,missionId+' needs three attacks');
    assert.equal(new Set(encounter.moves.map(move=>move.id)).size,3,missionId+' needs distinct attack IDs');
    for(const move of encounter.moves){
      assert.ok(move.name&&move.name.length>8,missionId+' needs a telegraph description');
      assert.ok(move.windupMs>=450&&move.cooldownMs>=900,missionId+' needs server timing');
      assert.ok(move.damage>=7&&move.damage<=25,missionId+' damage must be bounded');
      assert.ok(['radial-pulse','targeted-crush','sweeping-arc'].includes(move.shape),missionId+' needs a server hit shape');
    }
  }
});

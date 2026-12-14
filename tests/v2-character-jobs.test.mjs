import test from "node:test";
import assert from "node:assert/strict";
import {V2_CHARACTER_JOBS,V2_JOB_ABILITIES,V2_JOB_MOVESETS,normalizeV2CharacterJob,v2JobMoves,v2CharacterLevelForXp,normalizeV2CharacterSave} from "../worker/src/v2-character-jobs.js";

test("four character jobs have distinct combat and animation profiles",()=>{
  assert.deepEqual(Object.keys(V2_CHARACTER_JOBS).sort(),["commander","pathfinder","spellkeeper","vanguard"]);
  assert.equal(new Set(Object.values(V2_CHARACTER_JOBS).map(x=>x.animation)).size,4);
  assert.equal(new Set(Object.values(V2_JOB_ABILITIES).map(x=>x.id)).size,4);
});
test("each job has four authored moves with level gates",()=>{
  for(const [job,profile] of Object.entries(V2_JOB_MOVESETS)){
    assert.equal(profile.moves.length,4,job);
    assert.deepEqual(profile.moves.map(x=>x.level),[1,5,10,20]);
    assert.equal(v2JobMoves(job,1).filter(x=>x.unlocked).length,1);
    assert.equal(v2JobMoves(job,20).filter(x=>x.unlocked).length,4);
  }
});
test("character XP converts to a bounded independent level",()=>{
  assert.equal(v2CharacterLevelForXp(0),1);
  assert.equal(v2CharacterLevelForXp(499),5);
  assert.equal(v2CharacterLevelForXp(10000),100);
});
test("character save normalization bounds identity, job, level and move unlocks",()=>{
  const saved=normalizeV2CharacterSave({name:"  Aster  ",kind:"Magical Creature",variant:"Celestial Phoenix",branch:"Terrafort Legion",job:"Spellkeeper",xp:950},3);
  assert.equal(saved.slot,3);
  assert.equal(saved.name,"Aster");
  assert.equal(saved.level,10);
  assert.equal(saved.moves.filter(x=>x.unlocked).length,3);
  assert.equal(normalizeV2CharacterJob("forged-job"),"commander");
  assert.equal(normalizeV2CharacterSave({name:"x",job:"Vanguard"},9).slot,3);
});

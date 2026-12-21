import test from "node:test";
import assert from "node:assert/strict";
import {
  getV3MatchmakingBand,
  getV3CompetitiveDamage,
  normalizeV3CompetitiveLoadout,
  V3_COMPETITIVE_STAT_BUDGET,
  canMatchV3Competitors,
  assessV3MatchIntegrity,
  resolveV3DisconnectRecovery
} from "../worker/src/v3-competition.js";

test("competitive loadouts share a fixed stat budget while preserving build proportions", () => {
  const balanced = normalizeV3CompetitiveLoadout({power:100,defence:100,speed:100,ratingBand:4});
  assert.equal(balanced.power+balanced.defence+balanced.speed,V3_COMPETITIVE_STAT_BUDGET);
  assert.deepEqual([balanced.power,balanced.defence,balanced.speed],[40,40,40]);
  const specialist = normalizeV3CompetitiveLoadout({power:100,defence:25,speed:25,ratingBand:99});
  assert.equal(specialist.power+specialist.defence+specialist.speed,V3_COMPETITIVE_STAT_BUDGET);
  assert.deepEqual([specialist.power,specialist.defence,specialist.speed],[80,20,20]);
  assert.equal(specialist.ratingBand,10);
  assert.ok([balanced.power,balanced.defence,balanced.speed,...[specialist.power,specialist.defence,specialist.speed]].every(stat=>stat>=20&&stat<=80));
});

test("normalized speed improves evade damage reduction while guard remains reliable", () => {
  const attacker = {power:60,speed:40};
  const fastDefender = {defence:40,speed:80};
  const slowDefender = {defence:40,speed:20};
  const fastEvade = getV3CompetitiveDamage(attacker,fastDefender,"evade");
  const slowEvade = getV3CompetitiveDamage(attacker,slowDefender,"evade");
  const guarded = getV3CompetitiveDamage(attacker,fastDefender,"guard");
  const exposed = getV3CompetitiveDamage(attacker,fastDefender,"attack");
  assert.ok(fastEvade < slowEvade);
  assert.ok(guarded < fastEvade);
  assert.ok(exposed > fastEvade);
});

test("matchmaking clamps ratings and only pairs within the configured band", () => {
  assert.equal(getV3MatchmakingBand({ ratingBand: 99 }), 10);
  assert.equal(canMatchV3Competitors({ ratingBand: 3 }, { ratingBand: 4 }).ok, true);
  assert.equal(canMatchV3Competitors({ ratingBand: 1 }, { ratingBand: 5 }).ok, false);
});

test("opposing-campaign queues reject same-campaign pairings", () => {
  assert.equal(canMatchV3Competitors(
    { ratingBand: 3, campaign: "light" },
    { ratingBand: 3, campaign: "light" },
    { allowSameCampaign: false }
  ).ok, false);
});

test("match integrity blocks self-play and flags collusion signals for review", () => {
  assert.equal(assessV3MatchIntegrity({ playerId: "a", opponentId: "a" }).allowed, false);
  const sharedNetwork = assessV3MatchIntegrity({
    playerId: "a", opponentId: "b", sharedNetwork: true
  });
  assert.equal(sharedNetwork.allowed, false);
  assert.equal(sharedNetwork.review, true);
  assert.equal(assessV3MatchIntegrity({
    playerId: "a", opponentId: "b", recentOpponentIds: ["b", "b"]
  }).review, true);
});

test("disconnect recovery resumes only the same match inside the grace period", () => {
  assert.equal(resolveV3DisconnectRecovery({
    matchId: "m1", activeMatchId: "m1", disconnectedAt: 1000, now: 2000
  }).resumable, true);
  assert.equal(resolveV3DisconnectRecovery({
    matchId: "m1", activeMatchId: "m2", disconnectedAt: 1000, now: 2000
  }).resumable, false);
  assert.equal(resolveV3DisconnectRecovery({
    matchId: "m1", activeMatchId: "m1", disconnectedAt: 1000, now: 1000000
  }).resumable, false);
});


test("strict matchmaking can require identical rating bands",()=>{
 assert.equal(canMatchV3Competitors({ratingBand:4},{ratingBand:4},{maxBandGap:0}).ok,true);
 assert.equal(canMatchV3Competitors({ratingBand:4},{ratingBand:5},{maxBandGap:0}).ok,false);
});
test("competitive stat normalization remains within budget across adversarial inputs",()=>{
 for(let index=0;index<10000;index++){
  const input={power:(index*7919)%100000-50000,defence:(index*3571)%100000-50000,speed:(index*1237)%100000-50000,ratingBand:index%1000-500};
  const loadout=normalizeV3CompetitiveLoadout(input);
  assert.equal(loadout.power+loadout.defence+loadout.speed,V3_COMPETITIVE_STAT_BUDGET);
  assert.ok([loadout.power,loadout.defence,loadout.speed].every(stat=>stat>=20&&stat<=80));
  assert.ok(loadout.ratingBand>=0&&loadout.ratingBand<=10);
 }
});
test("tournament party sizes require a main character and respect mode caps",()=>{
 const {validateV3TournamentParty}=require("../worker/src/v3-competition.js");
 assert.deepEqual(validateV3TournamentParty([{role:"main"}]),{ok:true,limit:4});
 assert.equal(validateV3TournamentParty([{role:"support"}]).ok,false);
 assert.equal(validateV3TournamentParty(Array.from({length:5},(_,i)=>({role:i===0?"main":"support"}))).ok,false);
 assert.equal(validateV3TournamentParty(Array.from({length:6},(_,i)=>({role:i===0?"main":"support"})),"world-event").ok,true);
});

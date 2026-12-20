import test from "node:test";
import assert from "node:assert/strict";
import {
  getV3MatchmakingBand,
  canMatchV3Competitors,
  assessV3MatchIntegrity,
  resolveV3DisconnectRecovery,
  canEnterV3Pvp
} from "../worker/src/v3-competition.js";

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

test("PvP is opt-in and protected story, academy, safe-hub and housing zones reject entry", () => {
  assert.equal(canEnterV3Pvp({mode:"arena",zoneType:"open-field",optedIn:false}).allowed,false);
  for (const zoneType of ["story","academy","safe-hub","housing"]) {
    assert.equal(canEnterV3Pvp({mode:"arena",zoneType,optedIn:true}).allowed,false,zoneType);
  }
  assert.equal(canEnterV3Pvp({mode:"arena",zoneType:"open-field",optedIn:true}).allowed,true);
  assert.equal(canEnterV3Pvp({mode:"territory-warfare",zoneType:"open-field",territoryMarked:false}).allowed,false);
  assert.equal(canEnterV3Pvp({mode:"territory-warfare",zoneType:"open-field",territoryMarked:true}).allowed,true);
});

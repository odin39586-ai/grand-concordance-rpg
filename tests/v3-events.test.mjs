import test from "node:test";
import assert from "node:assert/strict";
import { getV3NamedEventSchedule, validateV3NamedEventWindow, validateV3EventRewardClaim, validateV3InvasionContribution, advanceV3Invasion, V3_INVASION_PHASES, V3_INVASION_PHASE_GOAL } from "../worker/src/v3-events.js";

test("annual event schedule includes seven realm guardians and four seasonal festivals",()=>{
 const events=getV3NamedEventSchedule(2026);
 assert.equal(events.length,11);
 assert.deepEqual(new Set(events.map(x=>x.realm)),new Set(["aether","verdant","tide","pyra","sky","umbra","frost"]));
 assert.deepEqual(events.filter(x=>["aether","verdant","tide","pyra","sky","umbra","frost"].includes(x.realm)).slice(0,7).map(x=>x.spectacle.bossName),["Aetherial Arbiter","Heartwood Warden","Tidebound Leviathan","Cinderwake Colossus","Skyspire Tempest","Sevenfold Devourer","Frostbound Titan"]);
 assert.deepEqual(events.slice(7).map(x=>x.id.replace(/-2026$/,"")),["winter-starfall","springtide-awakening","sunfire-games","lanterns-of-the-veiled"]);
 assert.equal(new Set(events.map(x=>x.id)).size,11);
 assert.ok(events.every(x=>x.spectacle.bossName&&x.reward.quantity>0));
 for(const event of events){
  assert.ok(event.spectacle.bossId);
  assert.equal(event.spectacle.startingHealth,10000);
  assert.ok(event.endsAt>event.startsAt);
  assert.match(event.missionId,new RegExp("^"+event.realm+"-0[34]$"));
 }
});
test("named seasonal events retain valid UTC windows and one-time reward claims",()=>{
 const event=getV3NamedEventSchedule(2026)[0];
 assert.equal(validateV3NamedEventWindow(event,event.startsAt+1000).status,"active");
 assert.equal(validateV3EventRewardClaim({event,now:event.startsAt+1000,eligibilityVerified:true,requestId:"spectacle_claim_123456"}).ok,true);
 assert.equal(validateV3EventRewardClaim({event,now:event.startsAt+1000,eligibilityVerified:false,requestId:"spectacle_claim_123456"}).ok,false);
});


test("realm invasion contributions require an active event, correct realm and verified mission",()=>{
 const base={status:"active",phase:1,currentRealm:"frost",requiredRealm:"frost",eligibilityVerified:true,alreadyContributed:false,requestId:"invasion_request_1234"};
 assert.equal(validateV3InvasionContribution(base).ok,true);
 assert.equal(validateV3InvasionContribution({...base,status:"overrun"}).ok,false);
 assert.equal(validateV3InvasionContribution({...base,currentRealm:"aether"}).ok,false);
 assert.equal(validateV3InvasionContribution({...base,eligibilityVerified:false}).ok,false);
 assert.equal(validateV3InvasionContribution({...base,alreadyContributed:true}).ok,false);
 assert.equal(validateV3InvasionContribution({...base,requestId:"bad"}).ok,false);
 assert.equal(validateV3InvasionContribution({...base,phase:4}).ok,false);
});

test("shared realm invasion advances through three phases and can be repelled",()=>{
 assert.equal(V3_INVASION_PHASES,3);
 assert.equal(V3_INVASION_PHASE_GOAL,10000);
 const partial=advanceV3Invasion({phase:1,phaseProgress:9000,contribution:1000});
 assert.deepEqual(partial,{ok:true,phase:2,phaseProgress:0,status:"active",phaseComplete:true});
 const final=advanceV3Invasion({phase:3,phaseProgress:9000,contribution:1000});
 assert.deepEqual(final,{ok:true,phase:3,phaseProgress:0,status:"repelled",phaseComplete:true});
 const invalid=advanceV3Invasion({phase:4,phaseProgress:0,contribution:1000});
 assert.equal(invalid.ok,false);
});


test("four added seasonal festivals have distinct, non-overlapping UTC windows",()=>{
 const events=getV3NamedEventSchedule(2026),seasonal=events.filter(event=>["winter-starfall","springtide-awakening","sunfire-games","lanterns-of-the-veiled"].some(id=>event.id.startsWith(id)));
 assert.equal(seasonal.length,4);
 for(const event of seasonal)assert.ok(event.endsAt>event.startsAt);
 const sorted=seasonal.slice().sort((a,b)=>a.startsAt-b.startsAt);
 for(let index=1;index<sorted.length;index++)assert.ok(sorted[index].startsAt>=sorted[index-1].endsAt);
 assert.equal(new Date(seasonal.find(x=>x.id.startsWith("winter-starfall")).endsAt).getUTCFullYear(),2026);
});

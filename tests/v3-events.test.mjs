import test from "node:test";
import assert from "node:assert/strict";
import { getV3NamedEventSchedule, validateV3NamedEventWindow, validateV3EventRewardClaim } from "../worker/src/v3-events.js";

test("annual event schedule includes four realm-specific spectacle guardians",()=>{
 const events=getV3NamedEventSchedule(2026);
 assert.equal(events.length,4);
 assert.deepEqual(events.map(x=>x.spectacle.bossName),["Heartwood Warden","Cinderwake Colossus","Sevenfold Devourer","Frostbound Titan"]);
 for(const event of events){
  assert.ok(event.spectacle.bossId);
  assert.equal(event.spectacle.startingHealth,10000);
  assert.ok(event.endsAt>event.startsAt);
 }
});
test("named seasonal events retain valid UTC windows and one-time reward claims",()=>{
 const event=getV3NamedEventSchedule(2026)[0];
 assert.equal(validateV3NamedEventWindow(event,event.startsAt+1000).status,"active");
 assert.equal(validateV3EventRewardClaim({event,now:event.startsAt+1000,eligibilityVerified:true,requestId:"spectacle_claim_123456"}).ok,true);
 assert.equal(validateV3EventRewardClaim({event,now:event.startsAt+1000,eligibilityVerified:false,requestId:"spectacle_claim_123456"}).ok,false);
});

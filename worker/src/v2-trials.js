// Server-side solution fingerprints for the 140 authored 2D field trials.
import { V2_CAMPAIGN_PROOFS } from './v2-campaign.js';
// The browser sends the sequence of successful interactions; the Worker verifies
// the complete ordered fingerprint before advancing a mission attempt.
export const V2_TRIAL_PROOFS = Object.freeze({...{
  "aether-01":[0,1,2],
  "aether-02":[0,1],
  "aether-03":[0,0,2,2,2],
  "verdant-01":[2,0,3,1],
  "verdant-02":[0,2,1,3],
  "verdant-03":[0,1,2],
  "pyra-01":[1,2,0],
  "pyra-02":[0,0,2],
  "pyra-03":[0],
  "tide-01":[0,2,1],
  "tide-02":[0,1,1,2,2,2,2,3],
  "tide-03":[0,1,2],
  "sky-01":[0,2,1,3],
  "sky-02":[0,1,2],
  "sky-03":[1,0,2],
  "umbra-01":[3,0,2,1],
  "umbra-02":[1,1,1,0,2,2,2,2],
  "umbra-03":[2,0,1],
  "frost-01":[1,0,2],
  "frost-02":[0,0,1,1,2,2],
  "frost-03":[0,2,1,3]
},...V2_CAMPAIGN_PROOFS});
export function validateV2TrialProof(missionId, proof) {
  const expected=V2_TRIAL_PROOFS[String(missionId||"")];
  if(!expected||!Array.isArray(proof)||proof.length!==expected.length)return false;
  return proof.every((value,index)=>Number.isInteger(value)&&value===expected[index]);
}

import test from "node:test";
import assert from "node:assert/strict";
import {
  V3_CAMPAIGNS,
  validateV3Username,
  validateV3CampaignSelection,
  buildV3IdentityState,
  isV3FounderIdentity,
  validateV3OnboardingTransition,
  isV3EmailVerificationValid
} from "../worker/src/v3-identity.js";

test("Light and Dark each expose three distinct starting branches", () => {
  assert.equal(V3_CAMPAIGNS.light.branches.length, 3);
  assert.equal(V3_CAMPAIGNS.dark.branches.length, 3);
  assert.equal(new Set([...V3_CAMPAIGNS.light.branches, ...V3_CAMPAIGNS.dark.branches]).size, 6);
});

test("username rules accept ordinary usernames and enforce length and underscore placement", () => {
  assert.equal(validateV3Username("Odin_395").valid, true);
  for (const value of ["_Odin", "Odin_", "Od__in", "ab", "a".repeat(25), "bad name", "name-1"]) {
    assert.equal(validateV3Username(value).valid, false, String(value));
  }
});

test("reserved staff and founder impersonation terms are blocked across case and separators", () => {
  for (const value of ["Founder", "f_o_u_n_d_e_r", "ADMIN", "a-d-m-i-n", "StaffMember", "moderator"]) {
    assert.equal(validateV3Username(value).valid, false, value);
  }
});

test("founder exception requires the exact username and verified email context", () => {
  assert.equal(validateV3Username("OJ_Founder", { verifiedEmail: "odin39586@gmail.com" }).valid, true);
  assert.equal(validateV3Username("OJ_Founder").valid, false);
  assert.equal(validateV3Username("OJ_Founder", { verifiedEmail: "other@example.com" }).valid, false);
  assert.equal(validateV3Username("OJ_Founder", { verifiedEmail: "odin39586@gmail.com" }).username, "OJ_Founder");
});

test("campaign selection only accepts a branch from the selected side", () => {
  assert.deepEqual(validateV3CampaignSelection("light", "Terrafort Legion"), { valid: true, campaign: "light", branch: "Terrafort Legion" });
  assert.equal(validateV3CampaignSelection("dark", "Terrafort Legion").valid, false);
  assert.equal(validateV3CampaignSelection("neutral", "Aerial Defence").valid, false);
  assert.equal(validateV3CampaignSelection("dark", "Dreadmarch Covenant").valid, true);
});

test("identity state has a safe unselected default and maps persisted rows", () => {
  assert.deepEqual(buildV3IdentityState(), { selected: false, campaign: null, branch: null, stage: "campaign-selection", selectedAt: null });
  assert.deepEqual(buildV3IdentityState({ campaign: "dark", branch: "Ebonwing Host", onboarding_stage: "academy", selected_at: 123 }), {
    selected: true, campaign: "dark", branch: "Ebonwing Host", stage: "academy", selectedAt: 123
  });
});

test("founder privileges require both the reserved username and configured founder email", () => {
  assert.equal(isV3FounderIdentity({ username: "OJ_Founder", email: "odin39586@gmail.com" }, "odin39586@gmail.com"), true);
  assert.equal(isV3FounderIdentity({ username: "Odin", email: "odin39586@gmail.com" }, "odin39586@gmail.com"), false);
  assert.equal(isV3FounderIdentity({ username: "OJ_Founder", email: "other@example.com" }, "odin39586@gmail.com"), false);
  assert.equal(isV3FounderIdentity({ username: "OJ_Founder", email: "odin39586@gmail.com" }, ""), false);
});


test("founder exception requires the exact configured email and exact username", () => {
  assert.equal(validateV3Username("OJ_Founder", { verifiedEmail: "odin39586@gmail.com" }).valid, true);
  assert.equal(validateV3Username("OJ_Founder", { verifiedEmail: "other@example.com" }).valid, false);
  assert.equal(validateV3Username("OJ_Founder2", { verifiedEmail: "odin39586@gmail.com" }).valid, false);
  assert.equal(validateV3Username("Other_Founder", { verifiedEmail: "odin39586@gmail.com" }).valid, false);
});


test("onboarding progresses in order and allows the optional commander tour to be skipped", () => {
  assert.equal(validateV3OnboardingTransition("commander-introduction", "welcome-letter").valid, true);
  assert.equal(validateV3OnboardingTransition("welcome-letter", "commander-tour").valid, true);
  assert.equal(validateV3OnboardingTransition("welcome-letter", "academy").valid, true);
  assert.equal(validateV3OnboardingTransition("commander-tour", "academy").valid, true);
  assert.equal(validateV3OnboardingTransition("academy", "welcome-letter").valid, false);
  assert.equal(validateV3OnboardingTransition("commander-introduction", "academy").valid, false);
  assert.equal(validateV3OnboardingTransition("unknown", "academy").valid, false);
});

test("founder email verification is expiring, attempt-limited and bound to a private registration ticket", () => {
  const now = 1_800_000_000_000;
  const row = {verified_at:now-1000,expires_at:now+1000,attempts:0,verification_token_hash:"private-ticket-hash"};
  assert.equal(isV3EmailVerificationValid(row,now,"private-ticket-hash"),true);
  assert.equal(isV3EmailVerificationValid(row,now,""),false);
  assert.equal(isV3EmailVerificationValid(row,now,"attacker-ticket"),false);
  assert.equal(isV3EmailVerificationValid({...row,expires_at:now},now,"private-ticket-hash"),false);
  assert.equal(isV3EmailVerificationValid({...row,expires_at:now-1},now,"private-ticket-hash"),false);
  assert.equal(isV3EmailVerificationValid({...row,attempts:5},now,"private-ticket-hash"),false);
  assert.equal(isV3EmailVerificationValid({...row,verified_at:null},now,"private-ticket-hash"),false);
  assert.equal(isV3EmailVerificationValid(null,now,"private-ticket-hash"),false);
});

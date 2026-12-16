import test from "node:test";
import assert from "node:assert/strict";
import { validateV3BannerRewardEligibility } from "../worker/src/v3-collection.js";

test("shared lower-rarity rewards are eligible for either campaign", () => {
  for (const campaign of ["light", "dark"]) {
    assert.equal(validateV3BannerRewardEligibility({
      playerCampaign: campaign, rewardCampaign: "shared", stars: 4
    }).ok, true);
  }
});

test("Light and Dark faction rewards cannot cross campaign boundaries", () => {
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "light", rewardCampaign: "dark", stars: 6
  }).ok, false);
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "dark", rewardCampaign: "light", stars: 6
  }).ok, false);
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "light", rewardCampaign: "light", stars: 6
  }).ok, true);
});

test("seven-star rewards must be faction assigned and in an active release", () => {
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "light", rewardCampaign: "shared", stars: 7, releaseActive: true
  }).ok, false);
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "dark", rewardCampaign: "dark", stars: 7
  }).ok, false);
  assert.equal(validateV3BannerRewardEligibility({
    playerCampaign: "dark", rewardCampaign: "dark", stars: 7, namedEventActive: true
  }).ok, true);
});

test("invalid campaign, faction and rarity data fail closed", () => {
  for (const input of [
    { playerCampaign: "neutral", rewardCampaign: "shared", stars: 3 },
    { playerCampaign: "light", rewardCampaign: "chaos", stars: 3 },
    { playerCampaign: "dark", rewardCampaign: "dark", stars: 8 }
  ]) {
    assert.equal(validateV3BannerRewardEligibility(input).ok, false);
  }
});

export const V3_BANNER_TIERS = Object.freeze({
  Classic: Object.freeze({ cost: 5, currency: "Classic Banner Gems", minStars: 1, maxStars: 3 }),
  Supreme: Object.freeze({ cost: 15, currency: "Supreme Banner Gems", minStars: 3, maxStars: 5, pityRolls: 100, pityRewardStars: 6 }),
  Master: Object.freeze({ cost: 30, currency: "Master Banner Gems", minStars: 3, maxStars: 7 })
});
export const V3_BANNER_CATEGORIES = Object.freeze(["Characters", "Weapons", "Tools", "Armour", "Pets"]);

export function validateV3BannerRoll({ tier, category, worldRank, available, publishedOdds, requestId }) {
  const config = V3_BANNER_TIERS[String(tier || "")];
  if (!config || !V3_BANNER_CATEGORIES.includes(String(category || ""))) return { ok: false, error: "Unknown banner tier or category." };
  if (Math.floor(Number(worldRank) || 0) < 5) return { ok: false, error: "Banner gems unlock at World Rank 5." };
  if (!available) return { ok: false, error: "This banner is not currently available." };
  if (!publishedOdds || typeof publishedOdds !== "object" || !Object.keys(publishedOdds).length) return { ok: false, error: "Published reward probabilities are required before rolling." };
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(String(requestId || ""))) return { ok: false, error: "A valid unique roll identifier is required." };
  return { ok: true, cost: config.cost, currency: config.currency, pityRolls: config.pityRolls || null, requestId: String(requestId) };
}

export function validateV3CollectionParty({ members = [], mode = "standard" }) {
  const limit = mode === "world-event" ? 6 : 4;
  if (!Array.isArray(members) || members.length < 1 || members.length > limit) return { ok: false, limit, error: "The selected party size is invalid." };
  if (!members.some(member => member.role === "main")) return { ok: false, limit, error: "A player-created main character must be included." };
  return { ok: true, limit, count: members.length };
}

export function isV3SevenStarReleaseEligible({ stars, releaseActive = false, namedEventActive = false }) {
  return Number(stars) !== 7 || Boolean(releaseActive || namedEventActive);
}

const V3_CAMPAIGNS = Object.freeze(["light", "dark"]);

/**
 * Enforce account-side collection ownership before a banner reward is granted.
 * Ordinary shared rewards may be used by either campaign; faction rewards are
 * restricted to their campaign. Seven-star rewards must always be faction
 * aligned and cannot be published as shared rewards.
 */
export function validateV3BannerRewardEligibility({
  playerCampaign,
  rewardCampaign = "shared",
  stars,
  releaseActive = false,
  namedEventActive = false
}) {
  const playerSide = String(playerCampaign || "").toLowerCase();
  const rewardSide = String(rewardCampaign || "").toLowerCase();
  const rarity = Math.floor(Number(stars) || 0);

  if (!V3_CAMPAIGNS.includes(playerSide)) {
    return { ok: false, error: "Choose a valid Light or Dark campaign before claiming banner rewards." };
  }
  if (![...V3_CAMPAIGNS, "shared"].includes(rewardSide)) {
    return { ok: false, error: "This reward has an invalid faction assignment." };
  }
  if (rarity < 1 || rarity > 7) {
    return { ok: false, error: "This reward has an invalid star rarity." };
  }
  if (rarity === 7 && rewardSide === "shared") {
    return { ok: false, error: "Seven-star characters and items must belong to one campaign." };
  }
  if (rewardSide !== "shared" && rewardSide !== playerSide) {
    return { ok: false, error: "This reward is exclusive to the opposing campaign." };
  }
  if (rarity === 7 && !isV3SevenStarReleaseEligible({ stars: rarity, releaseActive, namedEventActive })) {
    return { ok: false, error: "Seven-star rewards are only available during their published release or named event." };
  }
  return { ok: true, campaign: playerSide, rewardCampaign: rewardSide, stars: rarity };
}

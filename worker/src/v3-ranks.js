import { xpRequiredForWorldRank as v2XpRequired } from "./v2-ranks.js";

export const V3_MAX_WORLD_RANK = 100;
export const V3_ENDGAME_START_RANK = 61;
export const V3_SPECIALIST_OFFER_HOURS = 442;
export const V3_SPECIALIST_OFFER_MS = V3_SPECIALIST_OFFER_HOURS * 60 * 60 * 1000;
export const V3_LIGHT_SPECIALIST_BRANCH = "Concordant Vanguard Corps";

export const V3_RANK_REWARDS = Object.freeze([
  {rank:10,wood:5,stone:4,essence:2,title:"Field Initiate Cache"},
  {rank:20,wood:8,stone:7,essence:4,title:"Realm Pathfinder Cache"},
  {rank:30,wood:11,stone:10,essence:6,title:"Veteran Commander Cache"},
  {rank:40,wood:14,stone:13,essence:8,title:"Middle Realms Laurels"},
  {rank:50,wood:18,stone:16,essence:10,title:"Concordance Warden Cache"},
  {rank:60,wood:22,stone:20,essence:13,title:"High Realm Champion Cache"},
  {rank:70,wood:27,stone:24,essence:16,title:"Ascendant Vanguard Cache"},
  {rank:80,wood:32,stone:29,essence:20,title:"Seven Realms Master Cache"},
  {rank:90,wood:38,stone:34,essence:25,title:"Grand Concordant Cache"},
  {rank:100,wood:50,stone:50,essence:50,title:"Grand Concordance Ascendant"}
]);


export function xpRequiredForV3Rank(rank) {
  const value = Math.max(1, Math.min(V3_MAX_WORLD_RANK, Math.floor(Number(rank) || 1)));
  if (value <= 60) return v2XpRequired(value);
  const steps = value - 60;
  return v2XpRequired(60) + 900 * steps + 35 * steps * (steps - 1);
}

export function getV3RankProgress(totalXp = 0) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let rank = 1;
  while (rank < V3_MAX_WORLD_RANK && xp >= xpRequiredForV3Rank(rank + 1)) rank++;
  const currentRankXp = xpRequiredForV3Rank(rank);
  const nextRankXp = rank < V3_MAX_WORLD_RANK ? xpRequiredForV3Rank(rank + 1) : null;
  return Object.freeze({
    xp, rank, worldRank: rank, currentRankXp, nextRankXp,
    xpIntoRank: xp - currentRankXp,
    xpForNextRank: nextRankXp === null ? 0 : nextRankXp - currentRankXp,
    xpToNextRank: nextRankXp === null ? 0 : Math.max(0, nextRankXp - xp),
    progressPercent: nextRankXp === null ? 100 : Math.max(0, Math.min(100, Math.floor((xp - currentRankXp) / (nextRankXp - currentRankXp) * 100))),
    tier: rank <= 20 ? "Easy" : rank <= 40 ? "Medium" : rank <= 60 ? "Hard" : "Endgame"
  });
}

export function createV3SpecialistOffer({ worldRank, campaign, offeredAt, branch = null }) {
  const rank = Math.floor(Number(worldRank));
  const timestamp = Math.floor(Number(offeredAt));
  if (rank !== 47 || !["light", "dark"].includes(String(campaign)) || !Number.isFinite(timestamp) || timestamp < 0) return null;
  const specialist = String(campaign) === "light" ? V3_LIGHT_SPECIALIST_BRANCH : String(branch || "");
  if (!specialist) return null;
  return Object.freeze({ campaign, branch: specialist, offeredAt: timestamp, expiresAt: timestamp + V3_SPECIALIST_OFFER_MS, durationHours: V3_SPECIALIST_OFFER_HOURS, status: "offered" });
}

export function resolveV3SpecialistOffer(offer, now = Date.now()) {
  if (!offer || !Number.isFinite(Number(offer.expiresAt))) return { status: "unavailable", eligible: false };
  const current = Math.max(0, Math.floor(Number(now) || 0));
  if (offer.acceptedAt != null) return { status: "accepted", eligible: true, branch: offer.branch };
  if (offer.locked || current >= Number(offer.expiresAt)) return { status: "locked", eligible: false, expiresAt: Number(offer.expiresAt) };
  return { status: "offered", eligible: true, branch: offer.branch, expiresAt: Number(offer.expiresAt), remainingMs: Number(offer.expiresAt) - current };
}

export function acceptV3SpecialistOffer(offer, now = Date.now()) {
  const state = resolveV3SpecialistOffer(offer, now);
  if (!state.eligible || state.status !== "offered") return { ok: false, error: "This specialist offer is no longer available." };
  return { ok: true, offer: { ...offer, acceptedAt: Math.max(0, Math.floor(Number(now) || 0)), status: "accepted" } };
}
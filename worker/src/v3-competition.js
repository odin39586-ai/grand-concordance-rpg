export const V3_PVP_PROTECTED_ZONE_TYPES = Object.freeze(["story", "academy", "safe-hub", "housing"]);
export const V3_PVP_MODES = Object.freeze(["arena", "territory-warfare"]);

export function canEnterV3Pvp({ mode, zoneType, optedIn = false, territoryMarked = false }) {
  if (!V3_PVP_MODES.includes(String(mode || ""))) return { allowed: false, reason: "Unknown competitive mode." };
  if (V3_PVP_PROTECTED_ZONE_TYPES.includes(String(zoneType || ""))) return { allowed: false, reason: "This area is protected from PvP." };
  if (mode === "arena" && !optedIn) return { allowed: false, reason: "Arena participation is optional; opt in before queueing." };
  if (mode === "territory-warfare" && !territoryMarked) return { allowed: false, reason: "Faction warfare is limited to clearly marked territories." };
  return { allowed: true, mode };
}

export const V3_COMPETITIVE_STAT_BUDGET = 120;

export function normalizeV3CompetitiveLoadout(value = {}) {
  const raw = ["power","defence","speed"].map(key => Math.max(25,Math.min(100,Math.floor(Number(value?.[key])||25))));
  const total = raw.reduce((sum,stat)=>sum+stat,0);
  const exact = raw.map(stat=>stat*V3_COMPETITIVE_STAT_BUDGET/total);
  const normalized = exact.map(Math.floor);
  let remainder = V3_COMPETITIVE_STAT_BUDGET-normalized.reduce((sum,stat)=>sum+stat,0);
  const order = exact.map((stat,index)=>({index,fraction:stat-normalized[index]})).sort((a,b)=>b.fraction-a.fraction||a.index-b.index);
  for(let i=0;remainder>0;i++,remainder--)normalized[order[i%order.length].index]++;
  return Object.freeze({
    power: normalized[0],
    defence: normalized[1],
    speed: normalized[2],
    ratingBand: Math.max(0, Math.min(10, Math.floor(Number(value?.ratingBand) || 0)))
  });
}

export function getV3CompetitiveDamage(attacker = {}, defender = {}, defenceAction = "attack") {
  const power = Math.max(1,Number(attacker.power)||1);
  const speedGap = Math.max(-20,Math.min(20,(Number(defender.speed)||20)-(Number(attacker.speed)||20)));
  const evade = Math.max(0.60,Math.min(0.76,0.68-speedGap*0.004));
  const guard = defenceAction === "guard" ? 0.52 : defenceAction === "evade" ? evade : 1;
  return Math.max(1,Math.min(38,Math.floor(Math.max(3,power-(Number(defender.defence)||1)*0.32)*guard)));
}

export function validateV3TournamentParty(members = [], mode = "standard") {
  const limit = mode === "world-event" ? 6 : 4;
  if (!Array.isArray(members) || members.length < 1 || members.length > limit) return { ok: false, error: "Invalid tournament party size.", limit };
  if (!members.some(member => member.role === "main")) return { ok: false, error: "A main character must be included." };
  return { ok: true, limit };
}

/**
 * Deterministic matchmaking eligibility. Ratings are normalized before
 * comparison so client-supplied extreme values cannot widen a queue band.
 */
export function getV3MatchmakingBand(loadout = {}) {
  const normalized = normalizeV3CompetitiveLoadout(loadout);
  return normalized.ratingBand;
}

export function canMatchV3Competitors(a = {}, b = {}, options = {}) {
  const requestedGap = Number(options.maxBandGap);
  const maxBandGap = Number.isFinite(requestedGap)
    ? Math.max(0, Math.min(3, Math.floor(requestedGap)))
    : 1;
  const left = normalizeV3CompetitiveLoadout(a);
  const right = normalizeV3CompetitiveLoadout(b);
  const leftCampaign = String(a.campaign || "");
  const rightCampaign = String(b.campaign || "");
  if (leftCampaign && rightCampaign && leftCampaign === rightCampaign && options.allowSameCampaign === false) {
    return { ok: false, reason: "This queue requires opposing campaigns." };
  }
  if (Math.abs(left.ratingBand - right.ratingBand) > maxBandGap) {
    return { ok: false, reason: "Competitors are outside the permitted rating range." };
  }
  return { ok: true, ratingGap: Math.abs(left.ratingBand - right.ratingBand) };
}

/**
 * Reject repeat pairings and shared-network/account signals supplied by the
 * trusted match service. This is a risk gate, not an automatic ban decision.
 */
export function assessV3MatchIntegrity({ playerId, opponentId, recentOpponentIds = [], sharedNetwork = false, recentSameGuild = false }) {
  if (!playerId || !opponentId || playerId === opponentId) {
    return { allowed: false, review: false, reason: "Invalid or self-referential opponent." };
  }
  if (sharedNetwork || recentSameGuild) {
    return { allowed: false, review: true, reason: "Potentially coordinated match requires review." };
  }
  const repeats = Array.isArray(recentOpponentIds)
    ? recentOpponentIds.filter(id => id === opponentId).length
    : 0;
  if (repeats >= 2) {
    return { allowed: false, review: true, reason: "Repeated opponent pairing requires review." };
  }
  return { allowed: true, review: false };
}

/**
 * A reconnecting player may resume only the same unexpired match. Expired or
 * mismatched sessions are settled as abandoned by the caller; this helper
 * never awards a victory or currency.
 */
export function resolveV3DisconnectRecovery({ matchId, activeMatchId, disconnectedAt, now = Date.now(), graceMs = 90000 }) {
  const grace = Math.max(0, Math.min(300000, Number(graceMs) || 0));
  const since = Number(disconnectedAt);
  if (!matchId || matchId !== activeMatchId || !Number.isFinite(since) || since <= 0) {
    return { resumable: false, reason: "No matching active match can be resumed." };
  }
  if (now < since || now - since > grace) {
    return { resumable: false, reason: "The reconnect window has expired." };
  }
  return { resumable: true, remainingMs: Math.max(0, grace - (now - since)) };
}

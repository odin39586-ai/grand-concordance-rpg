export const V3_PVP_PROTECTED_ZONE_TYPES = Object.freeze(["story", "academy", "safe-hub", "housing"]);
export const V3_PVP_MODES = Object.freeze(["arena", "territory-warfare"]);

export function canEnterV3Pvp({ mode, zoneType, optedIn = false, territoryMarked = false }) {
  if (!V3_PVP_MODES.includes(String(mode || ""))) return { allowed: false, reason: "Unknown competitive mode." };
  if (V3_PVP_PROTECTED_ZONE_TYPES.includes(String(zoneType || ""))) return { allowed: false, reason: "This area is protected from PvP." };
  if (mode === "arena" && !optedIn) return { allowed: false, reason: "Arena participation is optional; opt in before queueing." };
  if (mode === "territory-warfare" && !territoryMarked) return { allowed: false, reason: "Faction warfare is limited to clearly marked territories." };
  return { allowed: true, mode };
}

export function normalizeV3CompetitiveLoadout(value = {}) {
  return Object.freeze({
    power: Math.max(1, Math.min(100, Math.floor(Number(value.power) || 1))),
    defence: Math.max(1, Math.min(100, Math.floor(Number(value.defence) || 1))),
    speed: Math.max(1, Math.min(100, Math.floor(Number(value.speed) || 1))),
    ratingBand: Math.max(0, Math.min(10, Math.floor(Number(value.ratingBand) || 0)))
  });
}

export function validateV3TournamentParty(members = [], mode = "standard") {
  const limit = mode === "world-event" ? 6 : 4;
  if (!Array.isArray(members) || members.length < 1 || members.length > limit) return { ok: false, error: "Invalid tournament party size.", limit };
  if (!members.some(member => member.role === "main")) return { ok: false, error: "A main character must be included." };
  return { ok: true, limit };
}
// Companion progression is account-owned and never trusted from the browser.
export const V2_COMPANION_XP_PER_LEVEL = 100;
export const V2_COMPANION_MAX_LEVEL = 100;

export function v2CompanionLevelForXp(value) {
  const xp = Math.max(0, Math.floor(Number(value) || 0));
  return Math.min(V2_COMPANION_MAX_LEVEL, 1 + Math.floor(xp / V2_COMPANION_XP_PER_LEVEL));
}

export function normalizeV2CompanionProgress(row) {
  const xp = Math.max(0, Math.floor(Number(row?.xp) || 0));
  let gear = {};
  try {
    const parsed = JSON.parse(String(row?.gear_json || "{}"));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) gear = parsed;
  } catch {}
  return {
    slot: Math.max(2, Math.min(3, Math.floor(Number(row?.slot) || 2))),
    xp,
    level: v2CompanionLevelForXp(xp),
    gear,
    updatedAt: Math.max(0, Number(row?.updated_at) || 0)
  };
}

export const V3_CHARACTER_EVOLUTION_STAGES = Object.freeze([
  Object.freeze({ stage: 1, key: "awakening-form", label: "First Evolution" }),
  Object.freeze({ stage: 2, key: "ascendant-form", label: "Second Evolution" }),
  Object.freeze({ stage: 3, key: "apex-form", label: "Final Evolution" })
]);

export const V3_MAIN_CHARACTER_LIMIT = 3;
export const V3_STANDARD_PARTY_LIMIT = 4;
export const V3_WORLD_EVENT_PARTY_LIMIT = 6;

export function normalizeV3CharacterProgress(value = {}) {
  const role = value.role === "main" ? "main" : "companion";
  const stage = Math.max(0, Math.min(3, Math.floor(Number(value.evolutionStage) || 0)));
  const rarity = Math.max(1, Math.min(7, Math.floor(Number(value.rarity) || 1)));
  return Object.freeze({ role, evolutionStage: stage, rarity, awakened: Boolean(value.awakened), lineage: String(value.lineage || "human").slice(0, 48) });
}

export function getV3EvolutionRequirement(stage) {
  const next = Math.floor(Number(stage)) + 1;
  return V3_CHARACTER_EVOLUTION_STAGES.find(item => item.stage === next) || null;
}

export function validateV3Evolution({ progress, materials = {}, questComplete = false, bossDefeated = false }) {
  const current = normalizeV3CharacterProgress(progress);
  const next = getV3EvolutionRequirement(current.evolutionStage);
  if (!next) return { ok: false, error: "This character has completed all three evolution stages." };
  if (current.awakened) return { ok: false, error: "An awakened character cannot evolve again." };
  if (!questComplete || !bossDefeated) return { ok: false, error: "Complete the character's evolution quest and defeat its guardian first." };
  const required = { "evolution-seal": next.stage, "realm-essence": next.stage * 3 };
  for (const [id, amount] of Object.entries(required)) if (Math.max(0, Number(materials[id]) || 0) < amount) return { ok: false, error: "Missing required evolution materials.", required };
  return { ok: true, nextStage: next.stage, required };
}

export function validateV3Awakening({ progress, uniqueMaterialOwned = false, awakeningQuestComplete = false, finalBossDefeated = false }) {
  const current = normalizeV3CharacterProgress(progress);
  if (current.role !== "main") return { ok: false, error: "Only one of the player's main characters may awaken; companions are not eligible." };
  if (current.evolutionStage !== 3) return { ok: false, error: "Complete all three character evolutions before awakening." };
  if (current.rarity !== 7) return { ok: false, error: "Character Awakening requires a 7-star main character." };
  if (current.awakened) return { ok: false, error: "This character has already awakened." };
  if (!uniqueMaterialOwned || !awakeningQuestComplete || !finalBossDefeated) return { ok: false, error: "The character-specific awakening material, quest and final boss achievement are all required." };
  return { ok: true, consumesUniqueMaterial: true, awakened: true };
}

export function validateV3MainCharacterRoster(characters = []) {
  const list = Array.isArray(characters) ? characters : [];
  const mains = list.filter(item => item?.role === "main");
  if (mains.length > V3_MAIN_CHARACTER_LIMIT) return { ok: false, error: "An account may own up to three main characters." };
  if (mains.length < 1) return { ok: false, error: "At least one main character must remain on the account." };
  return { ok: true, mainCount: mains.length };
}

export function validateV3BattleParty(characters = [], mode = "standard") {
  const party = Array.isArray(characters) ? characters : [];
  const limit = mode === "world-event" ? V3_WORLD_EVENT_PARTY_LIMIT : V3_STANDARD_PARTY_LIMIT;
  if (party.length < 1 || party.length > limit) return { ok: false, error: "The selected party size is not valid for this encounter.", limit };
  if (!party.some(item => item?.role === "main")) return { ok: false, error: "A main character must lead every battle party." };
  return { ok: true, limit, count: party.length };
}
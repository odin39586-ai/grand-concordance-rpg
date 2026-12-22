import { V2_WORLD_MISSIONS } from "./v2-world.js";
import { normalizeV2CharacterJob } from "./v2-character-jobs.js";

export const V2_CHARACTER_REALMS = Object.freeze(["aether","verdant","pyra","tide","sky","umbra","frost"]);
export const V2_CHARACTER_SLOTS = Object.freeze([1,2,3]);
export const V2_HUMAN_VARIANTS = Object.freeze(["Hybrid","Mage","Knight","Ranger","Scholar"]);
export const V2_CREATURE_VARIANTS = Object.freeze(["Aetherwing Dragon","Ember Dragon","Frost Dragon","Verdant Dragon","Storm Dragon","Celestial Phoenix","Moon Phoenix","Griffin","Hippogriff","Kitsune","Celestial Fox","Shadow Wolf","Dire Wolf","Moon Stag","Crystal Elk","Thunder Roc","Basilisk","Wyvern","Drake","Serpent Wyrm","Leviathan","Siren","Naga","Faerie","Dryad","Golem","Stoneborn Giant","Unicorn","Pegasus","Manticore"]);
export function isV2CharacterAppearanceValid(kind,variant) {
  return kind === "Human" ? V2_HUMAN_VARIANTS.includes(String(variant)) : kind === "Magical Creature" ? V2_CREATURE_VARIANTS.includes(String(variant)) : false;
}


export function getV2CharacterUnlockStatus(worldRank, claimedMissionIds = []) {
  const claimed = new Set(Array.isArray(claimedMissionIds) ? claimedMissionIds.map(String) : []);
  const realmProgress = V2_CHARACTER_REALMS.map(realm => {
    const missionIds = Object.entries(V2_WORLD_MISSIONS)
      .filter(([,mission]) => mission.realm === realm)
      .map(([id]) => id);
    const completed = missionIds.filter(id => claimed.has(id)).length;
    return { realm, completed, total: missionIds.length, complete: missionIds.length > 0 && completed === missionIds.length };
  });
  const completedRealms = realmProgress.filter(item => item.complete).map(item => item.realm);
  const rank = Math.max(1, Math.min(60, Math.floor(Number(worldRank) || 1)));
  const secondUnlocked = completedRealms.length === V2_CHARACTER_REALMS.length;
  const thirdUnlocked = rank >= 60 && secondUnlocked;
  return { worldRank: rank, realmProgress, completedRealms, secondUnlocked, thirdUnlocked };
}

export function normalizeV2CharacterIdentity(value, slot = 1, existing = null) {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const safeSlot = Math.max(1, Math.min(3, Math.floor(Number(slot) || 1)));
  const previous = existing && typeof existing === "object" ? existing : {};
  const clean = text => String(text ?? "").replace(/[<>\u0000-\u001f]/g, "").trim();
  const name = clean(source.name || previous.name || (safeSlot === 1 ? "Commander" : "Companion")).slice(0, 24);
  const kind = source.kind === "Magical Creature" ? "Magical Creature" : source.kind === "Human" ? "Human" : previous.kind === "Magical Creature" ? "Magical Creature" : "Human";
  const proposedVariant = clean(source.variant || previous.variant || "Hybrid").slice(0, 40);
  const variant = isV2CharacterAppearanceValid(kind,proposedVariant) ? proposedVariant : (kind === "Human" ? "Hybrid" : "Aetherwing Dragon");
  const branch = clean(source.branch || previous.branch || "Unassigned").slice(0, 40);
  const specialty = clean(source.specialty || previous.specialty || "Tactician").slice(0, 40);
  const job = safeSlot === 1 ? "commander" : normalizeV2CharacterJob(source.job || previous.job);
  const bannerSource = source.banner && typeof source.banner === "object" && !Array.isArray(source.banner) ? source.banner : previous.banner || {};
  const banner = {
    color: clean(bannerSource.color || "Blue").slice(0, 24),
    insignia: clean(bannerSource.insignia || "Dragon").slice(0, 24),
    pattern: clean(bannerSource.pattern || "Chevron").slice(0, 24)
  };
  // Preserve the newer V3 opening identity when it passes through the legacy
  // character-roster storage contract. Older saves simply keep safe defaults.
  const archetype = clean(source.archetype || previous.archetype).slice(0, 40);
  const proposedGender = clean(source.gender || previous.gender).toLowerCase();
  const gender = ["male", "female"].includes(proposedGender) ? proposedGender : "male";
  const proposedColor = clean(source.primaryColor || previous.primaryColor).toLowerCase();
  const primaryColor = /^#[0-9a-f]{6}$/.test(proposedColor) ? proposedColor : "#3475bd";
  const proposedPattern = clean(source.pattern || previous.pattern).toLowerCase();
  const pattern = ["none", "stripe", "rune", "leaf", "chevron"].includes(proposedPattern) ? proposedPattern : "none";
  return { slot: safeSlot, name, kind, variant, branch, specialty, job, banner, archetype, gender, primaryColor, pattern };
}

export function normalizeV2CharacterSnapshot(value, maxBytes = 60000) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const encoded = JSON.stringify(value);
  if (encoded.length > maxBytes) return null;
  return JSON.parse(encoded);
}

export function normalizeV2CharacterLoadouts(value, maxBytes = 30000) {
  if (!Array.isArray(value) || value.length > 10) return null;
  const encoded = JSON.stringify(value);
  if (encoded.length > maxBytes) return null;
  return JSON.parse(encoded);
}

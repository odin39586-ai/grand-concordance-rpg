export const V3_STARTER_ARCHETYPES = Object.freeze([
  Object.freeze({ id: "human-berserker", label: "Human Berserker", lineage: "Human", role: "Vanguard", description: "A relentless close-combat fighter who breaks enemy formations." }),
  Object.freeze({ id: "human-bowman", label: "Human Bowman", lineage: "Human", role: "Marksman", description: "A precise ranged specialist who controls the field from a distance." }),
  Object.freeze({ id: "human-sorcerer", label: "Human Sorcerer", lineage: "Human", role: "Arcanist", description: "A versatile spellcaster who channels elemental forces." }),
  Object.freeze({ id: "elven-ranger", label: "Elven Ranger", lineage: "Elf", role: "Pathfinder", description: "An agile woodland scout skilled in ranged combat and exploration." }),
  Object.freeze({ id: "elven-mage", label: "Elven Mage", lineage: "Elf", role: "Spellweaver", description: "An elven scholar who shapes precise and powerful magic." }),
  Object.freeze({ id: "elven-healer", label: "Elven Healer", lineage: "Elf", role: "Restorer", description: "A life-attuned protector who restores allies and counters harmful effects." })
]);

export const V3_STARTER_COLORS = Object.freeze([
  "#b53c42", "#3475bd", "#39865d", "#c39a36", "#7754a5",
  "#aeb9c7", "#303641", "#e6dfc9", "#c36e8d", "#328f91"
]);
export const V3_BANNER_SHAPES = Object.freeze(["shield", "classic", "cut"]);
export const V3_STARTER_COMPANION_TYPES = Object.freeze(["dog", "cat", "bird"]);
export const V3_STARTER_COMPANION_SPECIALTIES = Object.freeze(["Power", "Defence", "Health"]);
export const V3_COMMANDER_PERSONALITIES = Object.freeze(["supportive", "strict", "excellence-focused"]);
export const V3_ONBOARDING_STAGES = Object.freeze([
  "main-character", "account-banner", "starter-companion", "faction-selection", "branch-selection", "academy"
]);

const clean = value => String(value ?? "").normalize("NFKC").trim();
const byId = id => V3_STARTER_ARCHETYPES.find(item => item.id === String(id || ""));
const validColor = value => V3_STARTER_COLORS.includes(String(value || "").toLowerCase());

export function validateV3StarterCharacter(input = {}) {
  const name = clean(input.name);
  const archetype = byId(input.archetype);
  const gender = String(input.gender || "").toLowerCase();
  const primaryColor = String(input.primaryColor || "").toLowerCase();
  const pattern = String(input.pattern || "none").toLowerCase();
  if (name.length < 2 || name.length > 24 || /[<>\u0000-\u001f]/.test(name)) return { valid: false, error: "Character name must be 2–24 safe characters." };
  if (!archetype) return { valid: false, error: "Choose one of the six available starter archetypes." };
  if (!["male", "female"].includes(gender)) return { valid: false, error: "Choose male or female character presentation." };
  if (!validColor(primaryColor)) return { valid: false, error: "Choose a basic primary character color." };
  if (!["none", "stripe", "rune", "leaf", "chevron"].includes(pattern)) return { valid: false, error: "Choose a supported optional character pattern." };
  return { valid: true, character: { name, archetype: archetype.id, archetypeLabel: archetype.label, lineage: archetype.lineage, role: archetype.role, gender, primaryColor, pattern } };
}

export function validateV3AccountBanner(input = {}) {
  const shape = String(input.shape || "").toLowerCase();
  const color = String(input.color || "").toLowerCase();
  const trimColor = String(input.trimColor || "").toLowerCase();
  if (!V3_BANNER_SHAPES.includes(shape)) return { valid: false, error: "Choose shield, classic, or cut banner shape." };
  if (!validColor(color) || !validColor(trimColor)) return { valid: false, error: "Choose basic banner and trim colors." };
  return { valid: true, banner: { shape, color, trimColor } };
}

export function validateV3StarterCompanion(input = {}) {
  const type = String(input.type || "").toLowerCase();
  const variant = String(input.variant || "classic").toLowerCase();
  const name = clean(input.name);
  const specialty = String(input.specialty || "");
  const primaryColor = String(input.primaryColor || "").toLowerCase();
  const pattern = String(input.pattern || "none").toLowerCase();
  if (!V3_STARTER_COMPANION_TYPES.includes(type)) return { valid: false, error: "Choose a dog, cat, or bird companion." };
  if (type === "bird" ? !["classic", "raven"].includes(variant) : variant !== "classic") return { valid: false, error: "That companion variant is not available for the selected animal." };
  if (name.length < 1 || name.length > 20 || /[<>\u0000-\u001f]/.test(name)) return { valid: false, error: "Companion name must be 1–20 safe characters." };
  if (!V3_STARTER_COMPANION_SPECIALTIES.includes(specialty)) return { valid: false, error: "Choose Power, Defence, or Health as the companion specialty." };
  if (!validColor(primaryColor)) return { valid: false, error: "Choose a basic companion color." };
  if (!["none", "stripe", "rune", "leaf", "chevron"].includes(pattern)) return { valid: false, error: "Choose a supported optional companion pattern." };
  return { valid: true, companion: { type, variant, name, specialty, primaryColor, pattern, stars: 0, potentialStars: 7, specialtyBonusPercent: 5 } };
}

export function getV3AcademyGrade(score) {
  const value = Number(score);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  if (value <= 50) return "F";
  if (value <= 60) return "D";
  if (value <= 70) return "C";
  if (value <= 80) return "B";
  if (value <= 95) return "A";
  return "S";
}

export function createV3CoMainCharacter(mainCharacter, random = Math.random) {
  const main = validateV3StarterCharacter({ ...mainCharacter, name: mainCharacter?.name || "Main Character" });
  if (!main.valid) return { valid: false, error: "A valid main character is required before selecting a co-main character." };
  const eligible = V3_STARTER_ARCHETYPES.filter(item => item.id !== main.character.archetype);
  const sample = Math.max(0, Math.min(0.999999999, Number(random()) || 0));
  const archetype = eligible[Math.floor(sample * eligible.length)];
  return {
    valid: true,
    character: {
      archetype: archetype.id,
      archetypeLabel: archetype.label,
      lineage: archetype.lineage,
      role: archetype.role,
      gender: main.character.gender === "male" ? "female" : "male",
      stars: 6,
      isStorySupport: true,
      finalBossEligible: false,
      cooldownHours: 24
    }
  };
}

// Combat consumes these server-derived values in both real-time and tactical battles.
// The browser never supplies or chooses the numeric bonus itself.
export function getV3StarterCompanionBonus(companion = {}) {
  const specialty = String(companion?.specialty || "");
  if (!V3_STARTER_COMPANION_SPECIALTIES.includes(specialty) || Number(companion?.specialtyBonusPercent) !== 5) return null;
  if (specialty === "Power") return Object.freeze({ damage: 0.05, damageReduction: 0, maxHealth: 0 });
  if (specialty === "Defence") return Object.freeze({ damage: 0, damageReduction: 0.05, maxHealth: 0 });
  return Object.freeze({ damage: 0, damageReduction: 0, maxHealth: 5 });
}

export function chooseV3CommanderPersonality(random = Math.random) {
  const sample = Math.max(0, Math.min(0.999999999, Number(random()) || 0));
  return V3_COMMANDER_PERSONALITIES[Math.floor(sample * V3_COMMANDER_PERSONALITIES.length)];
}

export function validateV3SupportUse({ isStoryMission, isFinalBoss, lastUsedAt, now = Date.now() }) {
  if (!isStoryMission) return { valid: false, error: "The story support character can only join story missions." };
  if (isFinalBoss) return { valid: false, error: "The story support character cannot join final boss encounters." };
  const used = Number(lastUsedAt);
  if (Number.isFinite(used) && used > 0 && now < used + 24 * 60 * 60 * 1000) {
    return { valid: false, cooldownUntil: used + 24 * 60 * 60 * 1000, error: "The story support character is recovering and is not available yet." };
  }
  return { valid: true };
}

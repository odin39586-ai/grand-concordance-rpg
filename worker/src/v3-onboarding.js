export const V3_STARTER_ARCHETYPES = Object.freeze([
  // Five human archetypes retained as the canonical human starter set.
  Object.freeze({ id: "hybrid", label: "Human Hybrid", kind: "Human", lineage: "Human", variant: "Hybrid", role: "Concordant", rigFamily: "humanoid", stats: [100,100,100,100,100], description: "A balanced combatant who combines martial discipline with elemental aptitude." }),
  Object.freeze({ id: "mage", label: "Human Mage", kind: "Human", lineage: "Human", variant: "Mage", role: "Arcanist", rigFamily: "humanoid", stats: [90,100,90,100,120], description: "A versatile spellcaster who channels elemental forces and arcane research." }),
  Object.freeze({ id: "knight", label: "Human Knight", kind: "Human", lineage: "Human", variant: "Knight", role: "Vanguard", rigFamily: "humanoid", stats: [120,100,120,85,85], description: "A heavily armoured defender trained to hold the line and protect allies." }),
  Object.freeze({ id: "ranger", label: "Human Ranger", kind: "Human", lineage: "Human", variant: "Ranger", role: "Pathfinder", rigFamily: "humanoid", stats: [95,100,90,120,95], description: "A mobile scout skilled with ranged weapons, tracking and fieldcraft." }),
  Object.freeze({ id: "scholar", label: "Human Scholar", kind: "Human", lineage: "Human", variant: "Scholar", role: "Sage", rigFamily: "humanoid", stats: [90,90,95,95,125], description: "A learned specialist who studies magic, relics and the deeper laws of the Concordance." }),
  // The three established elven starter archetypes remain available.
  Object.freeze({ id: "elven-ranger", label: "Elven Ranger", kind: "Elf", lineage: "Elf", variant: "Ranger", role: "Pathfinder", rigFamily: "humanoid", stats: [100,110,95,125,95], description: "An agile woodland scout skilled in ranged combat and exploration." }),
  Object.freeze({ id: "elven-mage", label: "Elven Mage", kind: "Elf", lineage: "Elf", variant: "Mage", role: "Spellweaver", rigFamily: "humanoid", stats: [90,115,95,100,125], description: "An elven scholar who shapes precise and powerful magic." }),
  Object.freeze({ id: "elven-healer", label: "Elven Healer", kind: "Elf", lineage: "Elf", variant: "Scholar", role: "Restorer", rigFamily: "humanoid", stats: [105,95,105,95,125], description: "A life-attuned protector who restores allies and counters harmful effects." }),
  // Thirty magical creature lineages. speciesId preserves the legacy gameplay species key.
  Object.freeze({ id: "aetherwing-dragon", label: "Aetherwing Dragon", kind: "Magical Creature", lineage: "Magical Creature", variant: "Aetherwing Dragon", speciesId: "dragon", role: "Sky Warden", rigFamily: "dragon", stats: [110,115,110,95,105], description: "A majestic sky-borne dragon with luminous scales and powerful wings." }),
  Object.freeze({ id: "ember-dragon", label: "Ember Dragon", kind: "Magical Creature", lineage: "Magical Creature", variant: "Ember Dragon", speciesId: "ember-dragon", role: "Flame Vanguard", rigFamily: "dragon", stats: [100,125,95,95,105], description: "A fire-aligned dragon whose scales glow with contained heat." }),
  Object.freeze({ id: "frost-dragon", label: "Frost Dragon", kind: "Magical Creature", lineage: "Magical Creature", variant: "Frost Dragon", speciesId: "frost-dragon", role: "Glacial Guardian", rigFamily: "dragon", stats: [115,105,125,80,100], description: "An ancient ice dragon adapted to frozen peaks and blizzards." }),
  Object.freeze({ id: "verdant-dragon", label: "Verdant Dragon", kind: "Magical Creature", lineage: "Magical Creature", variant: "Verdant Dragon", speciesId: "verdant-dragon", role: "Grove Sentinel", rigFamily: "dragon", stats: [115,95,110,95,115], description: "A guardian dragon bound to forests, roots and living magic." }),
  Object.freeze({ id: "storm-dragon", label: "Storm Dragon", kind: "Magical Creature", lineage: "Magical Creature", variant: "Storm Dragon", speciesId: "storm-dragon", role: "Tempest Striker", rigFamily: "dragon", stats: [95,115,90,125,105], description: "A thunderous dragon that rides violent winds and lightning." }),
  Object.freeze({ id: "celestial-phoenix", label: "Celestial Phoenix", kind: "Magical Creature", lineage: "Magical Creature", variant: "Celestial Phoenix", speciesId: "phoenix", role: "Solar Ascendant", rigFamily: "winged", stats: [100,115,95,115,120], description: "A radiant phoenix of celestial flame, renewal and rebirth." }),
  Object.freeze({ id: "moon-phoenix", label: "Moon Phoenix", kind: "Magical Creature", lineage: "Magical Creature", variant: "Moon Phoenix", speciesId: "moon-phoenix", role: "Lunar Seer", rigFamily: "winged", stats: [95,105,100,110,125], description: "A silver-feathered phoenix attuned to moonlight and dreams." }),
  Object.freeze({ id: "griffin", label: "Griffin", kind: "Magical Creature", lineage: "Magical Creature", variant: "Griffin", speciesId: "griffon", role: "Aerial Guardian", rigFamily: "winged", stats: [110,110,105,105,95], description: "A noble magical guardian with eagle wings and a powerful leonine body." }),
  Object.freeze({ id: "hippogriff", label: "Hippogriff", kind: "Magical Creature", lineage: "Magical Creature", variant: "Hippogriff", speciesId: "hippogriff", role: "Sky Pathfinder", rigFamily: "winged", stats: [95,105,90,125,100], description: "A swift sky guardian known for loyalty and precise aerial movement." }),
  Object.freeze({ id: "kitsune", label: "Kitsune", kind: "Magical Creature", lineage: "Magical Creature", variant: "Kitsune", speciesId: "kitsune", role: "Illusionist", rigFamily: "quadruped", stats: [90,100,90,115,125], description: "A fox spirit with illusion craft, clever instincts and ancient wisdom." }),
  Object.freeze({ id: "celestial-fox", label: "Celestial Fox", kind: "Magical Creature", lineage: "Magical Creature", variant: "Celestial Fox", speciesId: "fox", role: "Starbound Scout", rigFamily: "quadruped", stats: [90,95,90,125,110], description: "A star-touched fox spirit with luminous markings and uncanny senses." }),
  Object.freeze({ id: "shadow-wolf", label: "Shadow Wolf", kind: "Magical Creature", lineage: "Magical Creature", variant: "Shadow Wolf", speciesId: "wolf", role: "Umbral Tracker", rigFamily: "quadruped", stats: [110,110,105,115,85], description: "A magical wolf that moves through dim light and tracks arcane traces." }),
  Object.freeze({ id: "dire-wolf", label: "Dire Wolf", kind: "Magical Creature", lineage: "Magical Creature", variant: "Dire Wolf", speciesId: "dire-wolf", role: "Pack Vanguard", rigFamily: "quadruped", stats: [120,110,115,100,80], description: "An enchanted great wolf with exceptional endurance and pack instincts." }),
  Object.freeze({ id: "moon-stag", label: "Moon Stag", kind: "Magical Creature", lineage: "Magical Creature", variant: "Moon Stag", speciesId: "moon-stag", role: "Lunar Warden", rigFamily: "quadruped", stats: [105,95,110,105,120], description: "A luminous forest guardian whose antlers gather moonlight." }),
  Object.freeze({ id: "crystal-elk", label: "Crystal Elk", kind: "Magical Creature", lineage: "Magical Creature", variant: "Crystal Elk", speciesId: "crystal-elk", role: "Crystal Bastion", rigFamily: "quadruped", stats: [115,90,125,90,110], description: "A rare spirit elk with mineral antlers and protective resonance." }),
  Object.freeze({ id: "thunder-roc", label: "Thunder Roc", kind: "Magical Creature", lineage: "Magical Creature", variant: "Thunder Roc", speciesId: "thunder-roc", role: "Storm Sovereign", rigFamily: "winged", stats: [105,120,95,125,100], description: "A colossal storm bird capable of riding the highest winds." }),
  Object.freeze({ id: "basilisk", label: "Basilisk", kind: "Magical Creature", lineage: "Magical Creature", variant: "Basilisk", speciesId: "basilisk", role: "Petrifying Sentinel", rigFamily: "serpentine", stats: [115,115,125,85,100], description: "An ancient scaled mystic whose gaze carries powerful arcane force." }),
  Object.freeze({ id: "wyvern", label: "Wyvern", kind: "Magical Creature", lineage: "Magical Creature", variant: "Wyvern", speciesId: "wyvern", role: "Aerial Ravager", rigFamily: "dragon", stats: [95,120,95,125,95], description: "A swift two-legged draconic creature with a long tail and broad wings." }),
  Object.freeze({ id: "drake", label: "Drake", kind: "Magical Creature", lineage: "Magical Creature", variant: "Drake", speciesId: "drake", role: "Stonebreak Warden", rigFamily: "dragon", stats: [125,105,125,80,85], description: "A compact, heavily scaled dragonkin built for rugged terrain." }),
  Object.freeze({ id: "serpent-wyrm", label: "Serpent Wyrm", kind: "Magical Creature", lineage: "Magical Creature", variant: "Serpent Wyrm", speciesId: "serpent-wyrm", role: "Coil Mystic", rigFamily: "serpentine", stats: [105,110,100,95,120], description: "A long-bodied wyrm that coils through ruins and deep caverns." }),
  Object.freeze({ id: "leviathan", label: "Leviathan", kind: "Magical Creature", lineage: "Magical Creature", variant: "Leviathan", speciesId: "leviathan", role: "Tide Colossus", rigFamily: "aquatic", stats: [130,120,120,70,110], description: "A legendary deep-water giant with immense strength and tidal magic." }),
  Object.freeze({ id: "siren", label: "Siren", kind: "Magical Creature", lineage: "Magical Creature", variant: "Siren", speciesId: "siren", role: "Tideweaver", rigFamily: "aquatic", stats: [95,95,90,110,125], description: "An enchanted ocean being whose voice carries restorative and illusion magic." }),
  Object.freeze({ id: "naga", label: "Naga", kind: "Magical Creature", lineage: "Magical Creature", variant: "Naga", speciesId: "naga", role: "Serpent Sage", rigFamily: "serpentine", stats: [105,100,105,95,120], description: "A wise serpentine guardian skilled in ancient rites and water magic." }),
  Object.freeze({ id: "faerie", label: "Faerie", kind: "Magical Creature", lineage: "Magical Creature", variant: "Faerie", speciesId: "faerie", role: "Glamour Adept", rigFamily: "spirit", stats: [80,95,85,125,125], description: "A small but potent magical being attuned to glamour and wild places." }),
  Object.freeze({ id: "dryad", label: "Dryad", kind: "Magical Creature", lineage: "Magical Creature", variant: "Dryad", speciesId: "dryad", role: "Verdant Restorer", rigFamily: "spirit", stats: [105,90,110,90,125], description: "A woodland spirit connected to living trees and natural restoration." }),
  Object.freeze({ id: "golem", label: "Golem", kind: "Magical Creature", lineage: "Magical Creature", variant: "Golem", speciesId: "golem", role: "Runic Bulwark", rigFamily: "golem", stats: [130,105,130,65,90], description: "An awakened stone guardian shaped by runes and elemental force." }),
  Object.freeze({ id: "stoneborn-giant", label: "Stoneborn Giant", kind: "Magical Creature", lineage: "Magical Creature", variant: "Stoneborn Giant", speciesId: "stoneborn-giant", role: "Mountain Colossus", rigFamily: "golem", stats: [130,115,125,65,85], description: "An ancient giant formed from mountain stone and deep-earth magic." }),
  Object.freeze({ id: "unicorn", label: "Unicorn", kind: "Magical Creature", lineage: "Magical Creature", variant: "Unicorn", speciesId: "unicorn", role: "Radiant Protector", rigFamily: "quadruped", stats: [100,100,95,110,125], description: "A sacred creature with restorative magic and a radiant horn." }),
  Object.freeze({ id: "pegasus", label: "Pegasus", kind: "Magical Creature", lineage: "Magical Creature", variant: "Pegasus", speciesId: "pegasus", role: "Celestial Courier", rigFamily: "winged", stats: [95,100,90,130,105], description: "A winged celestial steed with graceful flight and swift movement." }),
  Object.freeze({ id: "manticore", label: "Manticore", kind: "Magical Creature", lineage: "Magical Creature", variant: "Manticore", speciesId: "manticore", role: "Spine Vanguard", rigFamily: "quadruped", stats: [115,125,110,100,90], description: "A formidable magical beast with a lionlike body and a barbed tail." })
]);

const LEGACY_STARTER_ARCHETYPE_ALIASES = Object.freeze({
  "human-berserker": "knight",
  "human-bowman": "ranger",
  "human-sorcerer": "mage"
});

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
const byId = id => { const key=String(id||""); const canonical=LEGACY_STARTER_ARCHETYPE_ALIASES[key]||key; return V3_STARTER_ARCHETYPES.find(item=>item.id===canonical); };
export function getV3StarterArchetype(id) { return byId(id) || null; }
const validColor = value => V3_STARTER_COLORS.includes(String(value || "").toLowerCase());

export function validateV3StarterCharacter(input = {}) {
  const name = clean(input.name);
  const archetype = byId(input.archetype);
  const gender = String(input.gender || "").toLowerCase();
  const primaryColor = String(input.primaryColor || "").toLowerCase();
  const pattern = String(input.pattern || "none").toLowerCase();
  if (name.length < 2 || name.length > 24 || /[<>\u0000-\u001f]/.test(name)) return { valid: false, error: "Character name must be 2–24 safe characters." };
  if (!archetype) return { valid: false, error: "Choose one of the 38 available starter archetypes." };
  if (!["male", "female"].includes(gender)) return { valid: false, error: "Choose male or female character presentation." };
  if (!validColor(primaryColor)) return { valid: false, error: "Choose a basic primary character color." };
  if (!["none", "stripe", "rune", "leaf", "chevron"].includes(pattern)) return { valid: false, error: "Choose a supported optional character pattern." };
  return { valid: true, character: { name, archetype: archetype.id, archetypeLabel: archetype.label, kind: archetype.kind, lineage: archetype.lineage, variant: archetype.variant, speciesId: archetype.speciesId || null, rigFamily: archetype.rigFamily, stats: [...archetype.stats], role: archetype.role, gender, primaryColor, pattern } };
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
      kind: archetype.kind,
      lineage: archetype.lineage,
      variant: archetype.variant,
      speciesId: archetype.speciesId || null,
      rigFamily: archetype.rigFamily,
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

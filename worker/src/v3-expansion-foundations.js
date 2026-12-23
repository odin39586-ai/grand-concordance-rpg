/**
 * Version 3 expansion foundations.
 *
 * This module defines enforceable content targets and account/story invariants.
 * It intentionally does not fabricate the 200 finished character records,
 * 5,400 finished items, or 24 authored campaign routes. Those content packages
 * must be authored and validated against these contracts.
 */

export const V3_CHARACTER_RARITIES = Object.freeze([
  Object.freeze({ stars: 1, id: "common", label: "Common", perFaction: 20, moves: [2] }),
  Object.freeze({ stars: 2, id: "uncommon", label: "Uncommon", perFaction: 20, moves: [2] }),
  Object.freeze({ stars: 3, id: "rare", label: "Rare", perFaction: 20, moves: [2, 3], movesTwoPerFaction: 10, movesThreePerFaction: 10 }),
  Object.freeze({ stars: 4, id: "epic", label: "Epic", perFaction: 10, moves: [3] }),
  Object.freeze({ stars: 5, id: "legendary", label: "Legendary", perFaction: 10, moves: [4] }),
  Object.freeze({ stars: 6, id: "mythic", label: "Mythic", perFaction: 10, moves: [4] }),
  Object.freeze({ stars: 7, id: "supreme", label: "Supreme", perFaction: 10, moves: [1, 2, 3, 4, 5], maximumMoves: 5, bespokeVisual: true })
]);

export const V3_CHARACTER_ROSTER_TARGETS = Object.freeze({
  perFaction: 100,
  total: 200,
  factions: Object.freeze(["light", "dark"]),
  rarities: V3_CHARACTER_RARITIES
});

export const V3_ITEM_CATEGORIES = Object.freeze([
  { id: "weapons", label: "Weapons", group: "equipment" },
  { id: "head-armor", label: "Head Armor", group: "equipment" },
  { id: "chest-armor", label: "Chest Armor", group: "equipment" },
  { id: "leg-armor", label: "Leg Armor", group: "equipment" },
  { id: "foot-armor", label: "Foot Armor", group: "equipment" },
  { id: "hand-armor", label: "Hand Armor", group: "equipment" },
  { id: "shields", label: "Shields", group: "equipment" },
  { id: "accessories", label: "Accessories", group: "equipment" },
  { id: "back-equipment", label: "Back Equipment", group: "equipment" },
  { id: "special-equipment", label: "Special Equipment", group: "equipment" },
  { id: "healing-items", label: "Healing Items", group: "consumables" },
  { id: "mana-energy-items", label: "Mana and Energy Items", group: "consumables" },
  { id: "food", label: "Food", group: "consumables" },
  { id: "drinks", label: "Drinks", group: "consumables" },
  { id: "buff-potions", label: "Buff Potions", group: "consumables" },
  { id: "antidotes-cleansing", label: "Antidotes and Cleansing", group: "consumables" },
  { id: "combat-consumables", label: "Combat Consumables", group: "consumables" },
  { id: "ores-minerals", label: "Ores and Minerals", group: "crafting-gathering" },
  { id: "wood-plant-materials", label: "Wood and Plant Materials", group: "crafting-gathering" },
  { id: "herbs-alchemy-materials", label: "Herbs and Alchemy Materials", group: "crafting-gathering" },
  { id: "monster-materials", label: "Monster Materials", group: "crafting-gathering" },
  { id: "gems-crystals", label: "Gems and Crystals", group: "crafting-gathering" },
  { id: "crafting-components", label: "Crafting Components", group: "crafting-gathering" },
  { id: "gathering-tools", label: "Gathering Tools", group: "crafting-gathering" },
  { id: "quest-items", label: "Quest Items", group: "progression-special" },
  { id: "companion-items", label: "Companion Items", group: "progression-special" },
  { id: "building-utility-items", label: "Building and Utility Items", group: "progression-special" }
].map(entry => Object.freeze(entry)));

export const V3_ITEM_RARITY_TARGETS = Object.freeze([
  Object.freeze({ stars: 1, id: "common", perCategory: 32 }),
  Object.freeze({ stars: 2, id: "uncommon", perCategory: 32 }),
  Object.freeze({ stars: 3, id: "rare", perCategory: 32 }),
  Object.freeze({ stars: 4, id: "epic", perCategory: 32 }),
  Object.freeze({ stars: 5, id: "legendary", perCategory: 31 }),
  Object.freeze({ stars: 6, id: "mythic", perCategory: 31 }),
  Object.freeze({ stars: 7, id: "supreme", perCategory: 10 })
]);

export const V3_ITEM_CATALOGUE_TARGETS = Object.freeze({
  categories: 27,
  itemsPerCategory: 200,
  totalItems: 5400,
  supremeItemsPerCategory: 10,
  rarityDistribution: V3_ITEM_RARITY_TARGETS
});

export const V3_CAMPAIGN_BRANCHES = Object.freeze({
  light: Object.freeze([
    Object.freeze({ id: "terrafort-legion", label: "Terrafort Legion", specialist: false }),
    Object.freeze({ id: "naval-defence", label: "Naval Defence", specialist: false }),
    Object.freeze({ id: "aerial-defence", label: "Aerial Defence", specialist: false }),
    Object.freeze({ id: "concordant-vanguard", label: "Concordant Vanguard", specialist: true, unlockWorldRank: 47 })
  ]),
  dark: Object.freeze([
    Object.freeze({ id: "dreadmarch-covenant", label: "Dreadmarch Covenant", specialist: false }),
    Object.freeze({ id: "abyssal-dominion", label: "Abyssal Dominion", specialist: false }),
    Object.freeze({ id: "ebonwing-host", label: "Ebonwing Host", specialist: false }),
    Object.freeze({ id: "eclipse-directorate", label: "Eclipse Directorate", specialist: true, unlockWorldRank: 47 })
  ])
});

export const V3_DIFFICULTIES = Object.freeze(["easy", "medium", "hard"]);
export const V3_REALM_IDS = Object.freeze(["aether", "verdant", "pyra", "tide", "sky", "umbra", "frost"]);

export const V3_CAMPAIGN_ROUTE_TARGETS = Object.freeze({
  factionBranchRoutes: 8,
  difficultyVariantsPerRoute: 3,
  totalDistinctCampaigns: 24,
  realmsPerCampaign: 7
});

const fail = (...errors) => ({ valid: false, errors });
const pass = () => ({ valid: true, errors: [] });

export function validateV3CharacterRecord(character) {
  const errors = [];
  if (!character || typeof character !== "object" || Array.isArray(character)) return fail("Character must be an object.");
  for (const field of ["id", "name", "faction", "rarity", "stars", "moves", "biography", "combatRole", "species", "visualDesign"]) {
    if (character[field] == null || character[field] === "") errors.push("Missing required character field: " + field + ".");
  }
  if (!["light", "dark"].includes(character.faction)) errors.push("Character faction must be light or dark.");
  const rarity = V3_CHARACTER_RARITIES.find(entry => entry.stars === Number(character.stars));
  if (!rarity || rarity.id !== character.rarity) errors.push("Character rarity and star rating do not match the approved rarity scale.");
  if (!Array.isArray(character.moves)) errors.push("Character moves must be an array.");
  else if (rarity && (rarity.stars === 7 ? character.moves.length < 1 || character.moves.length > 5 : !rarity.moves.includes(character.moves.length))) {
    errors.push("Character move count does not match its rarity requirements.");
  }
  if (rarity?.stars === 7 && character.bespokeVisual !== true) errors.push("Every 7-star character must have a bespoke visual design approval flag.");
  if (Array.isArray(character.moves)) {
    for (const move of character.moves) {
      const result = validateV3MoveDefinition(move);
      errors.push(...result.errors.map(error => "Move " + (move?.id || "unknown") + ": " + error));
    }
  }
  return errors.length ? fail(...errors) : pass();
}

export function validateV3CharacterRoster(characters) {
  if (!Array.isArray(characters)) return fail("Character roster must be an array.");
  const errors = [];
  if (characters.length !== V3_CHARACTER_ROSTER_TARGETS.total) errors.push("Roster must contain exactly 200 recruitable characters.");
  const ids = new Set();
  for (const character of characters) {
    const result = validateV3CharacterRecord(character);
    errors.push(...result.errors.map(error => (character?.id || "unknown") + ": " + error));
    if (character?.id && ids.has(character.id)) errors.push("Duplicate character id: " + character.id + ".");
    if (character?.id) ids.add(character.id);
  }
  for (const faction of V3_CHARACTER_ROSTER_TARGETS.factions) {
    const factionRoster = characters.filter(character => character?.faction === faction);
    if (factionRoster.length !== 100) errors.push(faction + " faction must have exactly 100 recruitable characters.");
    for (const rarity of V3_CHARACTER_RARITIES) {
      const entries = factionRoster.filter(character => character?.stars === rarity.stars && character?.rarity === rarity.id);
      if (entries.length !== rarity.perFaction) errors.push(faction + " faction must have " + rarity.perFaction + " " + rarity.id + " characters.");
      if (rarity.stars === 3) {
        const twoMoves = entries.filter(character => Array.isArray(character.moves) && character.moves.length === 2).length;
        const threeMoves = entries.filter(character => Array.isArray(character.moves) && character.moves.length === 3).length;
        if (twoMoves !== 10 || threeMoves !== 10) errors.push(faction + " rare roster must split evenly between ten 2-move and ten 3-move characters.");
      }
    }
  }
  return errors.length ? fail(...errors) : pass();
}

export function validateV3ItemCatalogue(items) {
  if (!Array.isArray(items)) return fail("Item catalogue must be an array.");
  const errors = [];
  const ids = new Set();
  for (const category of V3_ITEM_CATEGORIES) {
    const entries = items.filter(item => item?.categoryId === category.id);
    if (entries.length !== 200) errors.push(category.id + " must contain exactly 200 items.");
    for (const rarity of V3_ITEM_RARITY_TARGETS) {
      const count = entries.filter(item => item?.stars === rarity.stars && item?.rarity === rarity.id).length;
      if (count !== rarity.perCategory) errors.push(category.id + " must contain " + rarity.perCategory + " " + rarity.id + " items.");
    }
  }
  for (const item of items) {
    if (!item || typeof item !== "object" || !item.id || !item.name || !item.categoryId || !item.description) {
      errors.push("Every item needs an id, name, categoryId, and description.");
      continue;
    }
    if (ids.has(item.id)) errors.push("Duplicate item id: " + item.id + ".");
    ids.add(item.id);
    if (!V3_ITEM_CATEGORIES.some(category => category.id === item.categoryId)) errors.push(item.id + " uses an unknown item category.");
  }
  if (items.length !== V3_ITEM_CATALOGUE_TARGETS.totalItems) errors.push("Item catalogue must contain exactly 5,400 items.");
  return errors.length ? fail(...errors) : pass();
}

export function getV3CampaignRouteKey({ faction, branch, difficulty } = {}) {
  return [String(faction || ""), String(branch || ""), String(difficulty || "")].join(":");
}

export function validateV3CampaignRoutes(routes) {
  if (!Array.isArray(routes)) return fail("Campaign routes must be an array.");
  const errors = [];
  const routeKeys = new Set();
  const routeIds = new Set();
  const storySignatures = new Set();
  for (const route of routes) {
    if (!route || typeof route !== "object") {
      errors.push("Every campaign route must be an object.");
      continue;
    }
    const branches = V3_CAMPAIGN_BRANCHES[route.faction];
    if (!branches?.some(branch => branch.id === route.branch)) errors.push("Campaign route has an invalid faction and branch combination.");
    if (!V3_DIFFICULTIES.includes(route.difficulty)) errors.push("Campaign route must use Easy, Medium, or Hard difficulty.");
    if (!route.id || !route.storySignature) errors.push("Every campaign route needs a unique id and story signature.");
    const key = getV3CampaignRouteKey(route);
    if (routeKeys.has(key)) errors.push("Duplicate faction, branch, and difficulty route: " + key + ".");
    routeKeys.add(key);
    if (route.id && routeIds.has(route.id)) errors.push("Duplicate campaign route id: " + route.id + ".");
    if (route.id) routeIds.add(route.id);
    if (route.storySignature && storySignatures.has(route.storySignature)) errors.push("Campaign routes must have distinct authored storylines; repeated story signature: " + route.storySignature + ".");
    if (route.storySignature) storySignatures.add(route.storySignature);
    if (!Array.isArray(route.realmIds) || V3_REALM_IDS.some(realm => !route.realmIds.includes(realm))) errors.push("Every campaign route must cover all Seven Realms.");
    if (!Array.isArray(route.chapters) || route.chapters.length === 0) errors.push("Every campaign route needs authored chapters.");
    if (!Array.isArray(route.requiredMainQuestIds) || route.requiredMainQuestIds.length === 0) errors.push("Every campaign route needs required main-story quests.");
    if (!route.hardFinaleId) errors.push("Every campaign route needs a Hard-mode finale encounter.");
  }
  if (routes.length !== V3_CAMPAIGN_ROUTE_TARGETS.totalDistinctCampaigns) errors.push("There must be 24 distinct campaigns: eight faction/branch routes across three difficulties.");
  return errors.length ? fail(...errors) : pass();
}

export function isV3RebirthEligible(playthrough) {
  return Boolean(
    playthrough &&
    playthrough.isMain === true &&
    playthrough.difficulty === "hard" &&
    playthrough.mainStoryComplete === true &&
    playthrough.requiredMainQuestsComplete === true &&
    playthrough.hardFinaleComplete === true
  );
}

export function validateV3RebirthAccounts({ faction, mainAccountId, accounts } = {}) {
  const errors = [];
  if (!["light", "dark"].includes(faction)) errors.push("The permanent main account faction must be Light or Dark.");
  if (!Array.isArray(accounts) || accounts.length < 1 || accounts.length > 4) errors.push("A main game account must contain between one and four in-game accounts.");
  const ids = new Set();
  for (const account of Array.isArray(accounts) ? accounts : []) {
    if (!account?.id || ids.has(account.id)) errors.push("Every in-game account needs a unique id.");
    if (account?.id) ids.add(account.id);
    if (account?.faction !== faction) errors.push("Every in-game account must inherit the permanent main account faction.");
    if (!Number.isFinite(Number(account?.power)) || Number(account.power) < 0) errors.push("In-game account power must be a non-negative number.");
  }
  if (!ids.has(mainAccountId)) errors.push("The designated main in-game account must exist in the account collection.");
  return errors.length ? fail(...errors) : pass();
}

export function getV3OverallRecordedPower(accounts = []) {
  return accounts.reduce((total, account) => total + Math.max(0, Number(account?.power) || 0), 0);
}

export function getV3ActiveBattlePower(activeAccount) {
  return Math.max(0, Number(activeAccount?.power) || 0);
}


export const V3_BATTLE_STATUS_EFFECTS = Object.freeze([
  "burning", "bleeding", "poison", "frostbite", "paralysis", "stun", "freeze",
  "silence", "fear", "confusion", "attack-down", "defence-down", "speed-down",
  "vulnerability", "shield", "regeneration", "immunity", "resistance-up",
  "healing-reduction", "energy-drain", "cooldown-manipulation", "taunt",
  "counterattack", "ally-protection", "revival", "cleanse"
]);

export const V3_MOVE_TARGETS = Object.freeze([
  "self", "single-ally", "all-allies", "single-enemy", "all-enemies",
  "lowest-health-ally", "lowest-health-enemy", "all-units"
]);

export function validateV3MoveDefinition(move) {
  const errors = [];
  if (!move || typeof move !== "object") return fail("Move must be an object.");
  if (!move.id || !move.name) errors.push("Every move needs an id and name.");
  if (!V3_MOVE_TARGETS.includes(move.target)) errors.push("Move has an unsupported target selection.");
  if (!Number.isInteger(move.cooldownTurns) || move.cooldownTurns < 0) errors.push("Move cooldown must be a non-negative whole number.");
  if (!Array.isArray(move.effects) || move.effects.length === 0) errors.push("Every move must define at least one combat effect.");
  for (const effect of Array.isArray(move.effects) ? move.effects : []) {
    if (!V3_BATTLE_STATUS_EFFECTS.includes(effect?.type) && effect?.type !== "damage" && effect?.type !== "healing" && effect?.type !== "summon") {
      errors.push("Move contains an unknown combat effect: " + String(effect?.type || "missing") + ".");
    }
    if (!Number.isFinite(Number(effect?.potency)) || Number(effect.potency) < 0) errors.push("Combat effect potency must be a non-negative number.");
    if (!Number.isInteger(effect?.durationTurns) || effect.durationTurns < 0) errors.push("Combat effect duration must be a non-negative whole number.");
  }
  return errors.length ? fail(...errors) : pass();
}

export const V3_RECIPE_MINIMUM = 400;

export function validateV3RecipeCatalogue(recipes) {
  if (!Array.isArray(recipes)) return fail("Recipe catalogue must be an array.");
  const errors = [];
  const ids = new Set();
  if (recipes.length < V3_RECIPE_MINIMUM) errors.push("The game must contain at least 400 authored recipes.");
  for (const recipe of recipes) {
    if (!recipe || typeof recipe !== "object") {
      errors.push("Every recipe must be an object.");
      continue;
    }
    for (const field of ["id", "name", "description", "discipline", "station", "realmId"]) {
      if (!recipe[field]) errors.push("Recipe is missing " + field + ".");
    }
    if (!recipe.id || ids.has(recipe.id)) errors.push("Every recipe must have a unique id.");
    if (recipe.id) ids.add(recipe.id);
    if (!Array.isArray(recipe.inputs) || recipe.inputs.length === 0) errors.push("Every recipe must consume at least one ingredient.");
    for (const input of Array.isArray(recipe.inputs) ? recipe.inputs : []) {
      if (!input?.itemId || !Number.isInteger(input.quantity) || input.quantity < 1) errors.push("Recipe ingredients need an item id and positive whole-number quantity.");
    }
    if (!recipe.output?.itemId || !Number.isInteger(recipe.output.quantity) || recipe.output.quantity < 1) errors.push("Every recipe needs a valid item output and positive quantity.");
    if (!Number.isInteger(recipe.professionRank) || recipe.professionRank < 1) errors.push("Recipe profession rank must be a positive whole number.");
    if (!V3_REALM_IDS.includes(recipe.realmId)) errors.push("Recipe must be associated with one of the Seven Realms.");
  }
  return errors.length ? fail(...errors) : pass();
}

export const V3_ENCYCLOPEDIA_SECTIONS = Object.freeze([
  "world-history", "seven-realms", "factions", "military-branches",
  "characters", "combat", "status-effects", "equipment", "crafting-cooking",
  "professions-gathering", "companions", "guilds", "enemies-bosses",
  "campaigns", "difficulty-modes", "rebirth", "quests-achievements"
]);

export function validateV3Encyclopedia(entries) {
  if (!Array.isArray(entries)) return fail("Encyclopedia entries must be an array.");
  const errors = [];
  const ids = new Set();
  for (const section of V3_ENCYCLOPEDIA_SECTIONS) {
    if (!entries.some(entry => entry?.section === section)) errors.push("Encyclopedia is missing the " + section + " section.");
  }
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || !entry.id || !entry.title || !entry.body || !entry.section || !entry.unlockCondition) {
      errors.push("Every encyclopedia entry needs an id, section, title, body, and discovery unlock condition.");
      continue;
    }
    if (ids.has(entry.id)) errors.push("Duplicate encyclopedia entry id: " + entry.id + ".");
    ids.add(entry.id);
    if (!V3_ENCYCLOPEDIA_SECTIONS.includes(entry.section)) errors.push(entry.id + " uses an unknown encyclopedia section.");
  }
  return errors.length ? fail(...errors) : pass();
}

export function canV3TransferCharacterBetweenPlaythroughs() {
  return false;
}

export function promoteV3MainPlaythrough({ faction, currentMainAccountId, nextMainAccountId, accounts } = {}) {
  const valid = validateV3RebirthAccounts({ faction, mainAccountId: currentMainAccountId, accounts });
  if (!valid.valid) return { ...valid, mainAccountId: currentMainAccountId };
  if (!accounts.some(account => account.id === nextMainAccountId)) return fail("The selected playthrough does not exist.");
  return { valid: true, errors: [], mainAccountId: nextMainAccountId };
}

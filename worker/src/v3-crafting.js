export const V3_PROFESSIONS = Object.freeze([
  "Blacksmith", "Enchanter", "Alchemist", "Artificer", "Leatherworker", "Herbalist", "Shipwright", "Architect"
]);

const RECIPES = Object.freeze([
  { id: "iron-field-axe", profession: "Blacksmith", station: "forge", rank: 1, inputs: { "ore:common": 2, "wood:common": 2 }, output: { id: "field-axe", quantity: 1 } },
  { id: "warding-rune", profession: "Enchanter", station: "arcane-loom", rank: 2, inputs: { "crystal:uncommon": 2, "realm-essence:common": 1 }, output: { id: "warding-rune", quantity: 1 } },
  { id: "healing-draught", profession: "Alchemist", station: "alembic", rank: 1, inputs: { "herb:common": 2, "root:common": 1 }, output: { id: "healing-draught", quantity: 2 } },
  { id: "surveying-lens", profession: "Artificer", station: "workbench", rank: 2, inputs: { "crystal:rare": 1, "ore:uncommon": 2 }, output: { id: "surveying-lens", quantity: 1 } },
  { id: "reinforced-hide", profession: "Leatherworker", station: "tannery", rank: 1, inputs: { "hide:common": 3, "fibre:common": 1 }, output: { id: "reinforced-hide", quantity: 2 } },
  { id: "restorative-salve", profession: "Herbalist", station: "herbal-table", rank: 1, inputs: { "herb:uncommon": 2, "root:common": 1 }, output: { id: "restorative-salve", quantity: 1 } },
  { id: "branch-supply-planks", profession: "Shipwright", station: "shipyard", rank: 2, inputs: { "wood:uncommon": 4, "fibre:uncommon": 2 }, output: { id: "ship-plank", quantity: 2 } },
  { id: "realm-garden-kit", profession: "Architect", station: "stone-yard", rank: 1, inputs: { "stone:common": 3, "wood:common": 2 }, output: { id: "garden-kit", quantity: 1 } },
  { id: "starsteel-longsword", profession: "Blacksmith", station: "forge", rank: 3, inputs: { "ore:rare": 2, "wood:uncommon": 2 }, output: { id: "starsteel-longsword", quantity: 1 } },
  { id: "realmward-sigil", profession: "Enchanter", station: "arcane-loom", rank: 3, inputs: { "crystal:rare": 2, "ore:uncommon": 1 }, output: { id: "realmward-sigil", quantity: 1 } },
  { id: "greater-vitality-elixir", profession: "Alchemist", station: "alembic", rank: 3, inputs: { "herb:uncommon": 2, "root:rare": 1 }, output: { id: "greater-vitality-elixir", quantity: 1 } },
  { id: "astral-survey-compass", profession: "Artificer", station: "workbench", rank: 3, inputs: { "crystal:uncommon": 2, "ore:rare": 1 }, output: { id: "astral-survey-compass", quantity: 1 } },
  { id: "wyrmhide-breastplate", profession: "Leatherworker", station: "tannery", rank: 3, inputs: { "hide:rare": 2, "fibre:uncommon": 2 }, output: { id: "wyrmhide-breastplate", quantity: 1 } },
  { id: "verdant-restoration-tonic", profession: "Herbalist", station: "herbal-table", rank: 2, inputs: { "herb:uncommon": 2, "root:uncommon": 2 }, output: { id: "verdant-restoration-tonic", quantity: 2 } },
  { id: "abyssal-keel-planks", profession: "Shipwright", station: "shipyard", rank: 3, inputs: { "wood:uncommon": 3, "fibre:uncommon": 2 }, output: { id: "abyssal-keel-plank", quantity: 3 } },
  { id: "fortress-cut-stone", profession: "Architect", station: "stone-yard", rank: 3, inputs: { "stone:common": 3, "ore:uncommon": 2 }, output: { id: "fortress-cut-stone", quantity: 2 } },
  { id: "crownfire-ingot-blade", profession: "Blacksmith", station: "pyra-forge", rank: 4, inputs: { "ore:rare": 3, "crystal:rare": 2 }, output: { id: "crownfire-ingot-blade", quantity: 1 } },
  { id: "stormglass-focus", profession: "Enchanter", station: "sky-arcane-loom", rank: 4, inputs: { "crystal:epic": 2, "ore:epic": 1 }, output: { id: "stormglass-focus", quantity: 1 } },
  { id: "gloamwyrd-harness", profession: "Leatherworker", station: "umbra-tannery", rank: 4, inputs: { "hide:epic": 2, "wood:epic": 1 }, output: { id: "gloamwyrd-harness", quantity: 1 } },
  { id: "worldroot-architectural-core", profession: "Architect", station: "frost-stone-yard", rank: 5, inputs: { "wood:special": 1, "crystal:special": 1 }, output: { id: "worldroot-architectural-core", quantity: 1 } }
]);

export function getV3CraftingProfessions() { return [...V3_PROFESSIONS]; }
export function getV3CraftingRecipes(profession = null) {
  return RECIPES.filter(recipe => !profession || recipe.profession === String(profession)).map(recipe => ({ ...recipe, inputs: { ...recipe.inputs }, output: { ...recipe.output } }));
}

export function validateV3Craft({ recipeId, professionRanks = {}, stations = [], materials = {}, requestId }) {
  const recipe = RECIPES.find(item => item.id === String(recipeId || ""));
  if (!recipe) return { ok: false, status: 404, error: "Unknown crafting recipe." };
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(String(requestId || ""))) return { ok: false, status: 400, error: "A valid unique crafting request identifier is required." };
  if (!stations.includes(recipe.station)) return { ok: false, status: 403, error: "You are not at the required crafting station.", station: recipe.station };
  if (Math.max(0, Number(professionRanks[recipe.profession]) || 0) < recipe.rank) return { ok: false, status: 403, error: "Your profession rank is too low.", profession: recipe.profession, requiredRank: recipe.rank };
  for (const [material, quantity] of Object.entries(recipe.inputs)) if (Math.max(0, Number(materials[material]) || 0) < quantity) return { ok: false, status: 409, error: "Insufficient crafting materials.", missing: material, quantity };
  return { ok: true, recipe: { ...recipe, inputs: { ...recipe.inputs }, output: { ...recipe.output } }, requestId: String(requestId) };
}
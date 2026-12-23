/**
 * Version 3 Codex and five-tier campaign contracts.
 * Pure rules only; persistence and authenticated game-event integration are
 * implemented by the Worker API/database layer in a later integration slice.
 */
export const V3_DIFFICULTY_TIERS = Object.freeze([
  Object.freeze({ id: "awakening", name: "The Awakening", order: 1, baseDifficulty: "easy" }),
  Object.freeze({ id: "reckoning", name: "The Reckoning", order: 2, baseDifficulty: "medium" }),
  Object.freeze({ id: "cataclysm", name: "The Cataclysm", order: 3, baseDifficulty: "hard" }),
  Object.freeze({ id: "extinction-war", name: "The Extinction War", order: 4, baseDifficulty: "extreme" }),
  Object.freeze({ id: "eternal-concord", name: "The Eternal Concord", order: 5, baseDifficulty: "final" })
]);
export const V3_CAMPAIGN_ROUTE_TARGETS_V2 = Object.freeze({
  factionBranchRoutes: 8, difficultyVariantsPerRoute: 5, totalDistinctCampaigns: 40, realmsPerCampaign: 7
});
export const V3_CODEX_EVENT_TYPES = Object.freeze([
  "item-obtained", "item-used", "item-equipped", "item-gathered", "item-crafted",
  "recipe-discovered", "recipe-crafted", "enemy-encountered", "enemy-defeated",
  "material-analyzed", "location-discovered", "status-effect-observed",
  "companion-recruited", "companion-evolved", "quest-completed", "lore-observed"
]);
export const V3_CODEX_KNOWLEDGE_STAGES = Object.freeze(["rumour", "identified", "understood", "mastered"]);
export const V3_CODEX_ENTRY_TYPES = Object.freeze([
  "item", "material", "recipe", "enemy", "location", "character", "companion",
  "status-effect", "faction", "branch", "lore", "quest", "profession", "mechanic"
]);

const fail = (...errors) => ({ valid: false, errors });
const pass = () => ({ valid: true, errors: [] });

export function getV3CampaignRouteKeyV2({ faction, branch, difficulty } = {}) {
  return [String(faction || ""), String(branch || ""), String(difficulty || "")].join(":");
}

export function validateV3CampaignRoutesV2(routes, realmIds) {
  if (!Array.isArray(routes)) return fail("Campaign routes must be an array.");
  const errors = [], keys = new Set(), ids = new Set(), signatures = new Set();
  const branches = {
    light: ["terrafort-legion", "naval-defence", "aerial-defence", "concordant-vanguard"],
    dark: ["dreadmarch-covenant", "abyssal-dominion", "ebonwing-host", "eclipse-directorate"]
  };
  for (const route of routes) {
    if (!route || typeof route !== "object") { errors.push("Every campaign route must be an object."); continue; }
    if (!branches[route.faction]?.includes(route.branch)) errors.push("Invalid faction and branch combination.");
    if (!V3_DIFFICULTY_TIERS.some(tier => tier.id === route.difficulty)) errors.push("Campaign route must use one of the five canonical difficulty tiers.");
    const key = getV3CampaignRouteKeyV2(route);
    if (keys.has(key)) errors.push("Duplicate faction, branch, and difficulty route: " + key + ".");
    keys.add(key);
    if (!route.id || ids.has(route.id)) errors.push("Every campaign route needs a unique id.");
    if (route.id) ids.add(route.id);
    if (!route.storySignature || signatures.has(route.storySignature)) errors.push("Every route needs a distinct authored story signature.");
    if (route.storySignature) signatures.add(route.storySignature);
    if (!Array.isArray(route.realmIds) || !Array.isArray(realmIds) || realmIds.some(id => !route.realmIds.includes(id))) errors.push("Every route must cover all Seven Realms.");
    if (!Array.isArray(route.chapters) || !route.chapters.length) errors.push("Every route needs authored chapters.");
    if (!Array.isArray(route.requiredMainQuestIds) || !route.requiredMainQuestIds.length) errors.push("Every route needs required main-story quests.");
    if (!route.finaleId) errors.push("Every route needs its own finale encounter.");
  }
  if (routes.length !== 40) errors.push("There must be exactly 40 campaigns: eight faction/branch routes across five difficulty tiers.");
  return errors.length ? fail(...errors) : pass();
}

export function isV3RebirthEligibleV2(playthrough) {
  return Boolean(playthrough && playthrough.isMain === true &&
    playthrough.difficulty === "eternal-concord" && playthrough.mainStoryComplete === true &&
    playthrough.requiredMainQuestsComplete === true && playthrough.finalTierFinaleComplete === true);
}

export function getV3NextUnlockedDifficulty(completedTierId, completion = {}) {
  const index = V3_DIFFICULTY_TIERS.findIndex(tier => tier.id === completedTierId);
  if (index < 0 || completion.mainStoryComplete !== true || completion.finaleComplete !== true) return null;
  return V3_DIFFICULTY_TIERS[index + 1]?.id || null;
}

export function validateV3CodexEntry(entry) {
  const errors = [];
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return fail("Codex entry must be an object.");
  for (const field of ["id", "type", "title", "discoveryTriggers", "knowledge"]) {
    if (entry[field] == null || entry[field] === "") errors.push("Codex entry is missing " + field + ".");
  }
  if (!V3_CODEX_ENTRY_TYPES.includes(entry.type)) errors.push("Codex entry has an unsupported type.");
  if (!Array.isArray(entry.discoveryTriggers) || entry.discoveryTriggers.length === 0) errors.push("Codex entry needs at least one discovery trigger.");
  else for (const trigger of entry.discoveryTriggers) {
    if (!V3_CODEX_EVENT_TYPES.includes(trigger?.eventType) || !trigger?.targetId) errors.push("Every Codex trigger needs a supported eventType and targetId.");
  }
  if (!entry.knowledge || !V3_CODEX_KNOWLEDGE_STAGES.some(stage => typeof entry.knowledge[stage] === "string" && entry.knowledge[stage].trim())) {
    errors.push("Codex entry needs at least one staged knowledge description.");
  }
  return errors.length ? fail(...errors) : pass();
}

export function recordV3CodexDiscovery({ playthroughId, entry, event, records = [] } = {}) {
  if (!playthroughId || !validateV3CodexEntry(entry).valid) return { valid: false, errors: ["A valid playthrough and Codex entry are required."], records };
  if (!event || !V3_CODEX_EVENT_TYPES.includes(event.type) || !event.targetId) return { valid: false, errors: ["A supported discovery event is required."], records };
  const matched = entry.discoveryTriggers.some(trigger => trigger.eventType === event.type && trigger.targetId === event.targetId);
  if (!matched) return { valid: true, discovered: false, records };
  const existing = records.find(record => record.playthroughId === playthroughId && record.entryId === entry.id);
  const stage = event.knowledgeStage && V3_CODEX_KNOWLEDGE_STAGES.includes(event.knowledgeStage) ? event.knowledgeStage : "identified";
  const rank = V3_CODEX_KNOWLEDGE_STAGES.indexOf(stage);
  const oldRank = existing ? V3_CODEX_KNOWLEDGE_STAGES.indexOf(existing.knowledgeStage) : -1;
  const next = {
    playthroughId, entryId: entry.id, firstDiscoveredAt: existing?.firstDiscoveredAt ?? event.occurredAt ?? null,
    lastDiscoveredAt: event.occurredAt ?? null, discoveryCount: (existing?.discoveryCount || 0) + 1,
    knowledgeStage: rank > oldRank ? stage : existing.knowledgeStage,
    discoveryMethods: [...new Set([...(existing?.discoveryMethods || []), event.type])]
  };
  const nextRecords = existing
    ? records.map(record => record === existing ? next : record)
    : [...records, next];
  return { valid: true, discovered: true, firstDiscovery: !existing, record: next, records: nextRecords };
}

export function getV3CodexEntryView(entry, record) {
  if (!record) return { id: entry.id, type: entry.type, title: "Undiscovered " + entry.type, discovered: false, knowledgeStage: null, description: "Experiment, explore, or interact with the world to uncover this entry." };
  const stage = V3_CODEX_KNOWLEDGE_STAGES.includes(record.knowledgeStage) ? record.knowledgeStage : "identified";
  const revealed = V3_CODEX_KNOWLEDGE_STAGES.slice(0, V3_CODEX_KNOWLEDGE_STAGES.indexOf(stage) + 1)
    .map(key => entry.knowledge[key]).filter(Boolean);
  return { id: entry.id, type: entry.type, title: entry.title, discovered: true, knowledgeStage: stage, descriptions: revealed, discoveryCount: record.discoveryCount, discoveryMethods: record.discoveryMethods || [] };
}

export function evaluateV3RecipeExperiment({ recipe, ingredients, stationId, realmId, professionRank = 0 } = {}) {
  if (!recipe || !Array.isArray(recipe.inputs) || !Array.isArray(ingredients)) return { outcome: "invalid", clue: "The experiment could not be evaluated." };
  const supplied = new Map(ingredients.map(item => [item.itemId, Number(item.quantity) || 0]));
  const exactInputs = recipe.inputs.length === supplied.size && recipe.inputs.every(input => supplied.get(input.itemId) === input.quantity);
  if (exactInputs && stationId === recipe.station && realmId === recipe.realmId && professionRank >= recipe.professionRank) {
    return { outcome: "discovered", recipeId: recipe.id, reveal: "full-recipe" };
  }
  const matchingKinds = recipe.inputs.filter(input => supplied.has(input.itemId)).length;
  if (matchingKinds > 0) {
    const clueTypes = [];
    if (matchingKinds < recipe.inputs.length) clueTypes.push("ingredient-combination");
    if (stationId !== recipe.station) clueTypes.push("crafting-station");
    if (realmId !== recipe.realmId) clueTypes.push("regional-method");
    if (professionRank < recipe.professionRank) clueTypes.push("profession-knowledge");
    if (recipe.inputs.some(input => supplied.has(input.itemId) && supplied.get(input.itemId) !== input.quantity)) clueTypes.push("ingredient-quantity");
    return { outcome: "clue", clueTypes, reveal: "no-exact-formula" };
  }
  return { outcome: "unknown", clue: "The materials do not reveal a useful combination yet." };
}

export function validateV3CodexRecords(records, validPlaythroughIds, validEntryIds) {
  if (!Array.isArray(records)) return fail("Codex records must be an array.");
  const errors = [], keys = new Set();
  for (const record of records) {
    const key = record?.playthroughId + ":" + record?.entryId;
    if (!validPlaythroughIds?.includes(record?.playthroughId)) errors.push("Codex record references an unknown playthrough.");
    if (!validEntryIds?.includes(record?.entryId)) errors.push("Codex record references an unknown entry.");
    if (!V3_CODEX_KNOWLEDGE_STAGES.includes(record?.knowledgeStage)) errors.push("Codex record has an invalid knowledge stage.");
    if (keys.has(key)) errors.push("Duplicate Codex progress record: " + key + ".");
    keys.add(key);
  }
  return errors.length ? fail(...errors) : pass();
}

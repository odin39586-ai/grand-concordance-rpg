import test from "node:test";
import assert from "node:assert/strict";
import {
  V3_DIFFICULTY_TIERS, V3_CAMPAIGN_ROUTE_TARGETS_V2,
  V3_CODEX_EVENT_TYPES, V3_CODEX_KNOWLEDGE_STAGES,
  validateV3CampaignRoutesV2, isV3RebirthEligibleV2, getV3NextUnlockedDifficulty,
  validateV3CodexEntry, recordV3CodexDiscovery, getV3CodexEntryView,
  evaluateV3RecipeExperiment, validateV3CodexRecords
} from "../worker/src/v3-codex-system.js";

const realms = ["aether", "verdant", "pyra", "tide", "sky", "umbra", "frost"];
const branches = {
  light: ["terrafort-legion", "naval-defence", "aerial-defence", "concordant-vanguard"],
  dark: ["dreadmarch-covenant", "abyssal-dominion", "ebonwing-host", "eclipse-directorate"]
};
function routes() {
  return Object.entries(branches).flatMap(([faction, ids]) => ids.flatMap(branch =>
    V3_DIFFICULTY_TIERS.map(tier => {
      const id = faction + "-" + branch + "-" + tier.id;
      return { id, faction, branch, difficulty: tier.id, storySignature: "story-" + id,
        realmIds: realms, chapters: [{ id: id + "-chapter" }],
        requiredMainQuestIds: [id + "-quest"], finaleId: id + "-finale" };
    })));
}

test("five named tiers define exactly forty distinct faction and branch campaigns", () => {
  assert.deepEqual(V3_DIFFICULTY_TIERS.map(t => t.name), ["The Awakening", "The Reckoning", "The Cataclysm", "The Extinction War", "The Eternal Concord"]);
  assert.equal(V3_CAMPAIGN_ROUTE_TARGETS_V2.totalDistinctCampaigns, 40);
  assert.equal(routes().length, 40);
  assert.equal(validateV3CampaignRoutesV2(routes(), realms).valid, true);
  assert.equal(validateV3CampaignRoutesV2(routes().filter(r => r.difficulty !== "extinction-war"), realms).valid, false);
});

test("difficulty progression requires the previous tier story and finale", () => {
  assert.equal(getV3NextUnlockedDifficulty("awakening", { mainStoryComplete: true, finaleComplete: true }), "reckoning");
  assert.equal(getV3NextUnlockedDifficulty("cataclysm", { mainStoryComplete: true, finaleComplete: false }), null);
  assert.equal(getV3NextUnlockedDifficulty("eternal-concord", { mainStoryComplete: true, finaleComplete: true }), null);
});

test("rebirth is available only after the main playthrough completes The Eternal Concord", () => {
  const complete = { isMain: true, difficulty: "eternal-concord", mainStoryComplete: true, requiredMainQuestsComplete: true, finalTierFinaleComplete: true };
  assert.equal(isV3RebirthEligibleV2(complete), true);
  assert.equal(isV3RebirthEligibleV2({ ...complete, difficulty: "hard" }), false);
  assert.equal(isV3RebirthEligibleV2({ ...complete, difficulty: "extinction-war" }), false);
  assert.equal(isV3RebirthEligibleV2({ ...complete, finalTierFinaleComplete: false }), false);
});

const itemEntry = {
  id: "verdant-moonleaf", type: "material", title: "Verdant Moonleaf",
  discoveryTriggers: [{ eventType: "item-gathered", targetId: "verdant-moonleaf" }, { eventType: "item-used", targetId: "verdant-moonleaf" }],
  knowledge: { identified: "A pale leaf with a cool shimmer.", understood: "It reacts to moonlight and restorative mixtures.", mastered: "When properly refined, it strengthens restorative brews." }
};

test("Codex entry definitions validate and remain hidden until a matching discovery", () => {
  assert.equal(validateV3CodexEntry(itemEntry).valid, true);
  assert.equal(getV3CodexEntryView(itemEntry, null).discovered, false);
  const result = recordV3CodexDiscovery({ playthroughId: "run-1", entry: itemEntry, event: { type: "item-gathered", targetId: "verdant-moonleaf", occurredAt: 123 }, records: [] });
  assert.equal(result.firstDiscovery, true);
  assert.equal(getV3CodexEntryView(itemEntry, result.record).knowledgeStage, "identified");
  assert.equal(getV3CodexEntryView(itemEntry, result.record).descriptions.length, 1);
});

test("Codex progress is isolated by playthrough and knowledge grows without revealing future stages", () => {
  const first = recordV3CodexDiscovery({ playthroughId: "run-1", entry: itemEntry, event: { type: "item-gathered", targetId: "verdant-moonleaf" }, records: [] });
  const secondRun = recordV3CodexDiscovery({ playthroughId: "run-2", entry: itemEntry, event: { type: "item-gathered", targetId: "verdant-moonleaf" }, records: first.records });
  assert.equal(secondRun.records.length, 2);
  const mastered = recordV3CodexDiscovery({ playthroughId: "run-1", entry: itemEntry, event: { type: "item-used", targetId: "verdant-moonleaf", knowledgeStage: "mastered" }, records: secondRun.records });
  assert.equal(mastered.record.knowledgeStage, "mastered");
  assert.equal(getV3CodexEntryView(itemEntry, mastered.record).descriptions.length, 3);
  assert.deepEqual(V3_CODEX_KNOWLEDGE_STAGES, ["rumour", "identified", "understood", "mastered"]);
});

test("Codex only logs events matching the entry's discovery trigger", () => {
  const result = recordV3CodexDiscovery({ playthroughId: "run-1", entry: itemEntry, event: { type: "enemy-defeated", targetId: "verdant-moonleaf" }, records: [] });
  assert.equal(result.discovered, false);
});

test("recipe experiments reveal the formula only after exact inputs, station, region and rank match", () => {
  const recipe = { id: "moonleaf-tonic", station: "alchemy-table", realmId: "verdant", professionRank: 3, inputs: [{ itemId: "verdant-moonleaf", quantity: 2 }, { itemId: "clearwater", quantity: 1 }] };
  const partial = evaluateV3RecipeExperiment({ recipe, ingredients: [{ itemId: "verdant-moonleaf", quantity: 2 }], stationId: "alchemy-table", realmId: "verdant", professionRank: 3 });
  assert.equal(partial.outcome, "clue");
  assert.ok(partial.clueTypes.includes("ingredient-combination"));
  const wrongStation = evaluateV3RecipeExperiment({ recipe, ingredients: recipe.inputs, stationId: "forge", realmId: "verdant", professionRank: 3 });
  assert.equal(wrongStation.outcome, "clue");
  const success = evaluateV3RecipeExperiment({ recipe, ingredients: recipe.inputs, stationId: "alchemy-table", realmId: "verdant", professionRank: 3 });
  assert.deepEqual(success, { outcome: "discovered", recipeId: "moonleaf-tonic", reveal: "full-recipe" });
});

test("Codex progress records validate playthrough and entry ownership", () => {
  assert.equal(validateV3CodexRecords([{ playthroughId: "run-1", entryId: "entry-1", knowledgeStage: "identified" }], ["run-1"], ["entry-1"]).valid, true);
  assert.equal(validateV3CodexRecords([{ playthroughId: "run-2", entryId: "entry-1", knowledgeStage: "identified" }], ["run-1"], ["entry-1"]).valid, false);
  assert.ok(V3_CODEX_EVENT_TYPES.includes("recipe-crafted"));
});

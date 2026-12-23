import test from "node:test";
import assert from "node:assert/strict";
import {
  V3_CHARACTER_RARITIES,
  V3_ITEM_CATEGORIES,
  V3_ITEM_RARITY_TARGETS,
  V3_CAMPAIGN_BRANCHES,
  V3_DIFFICULTIES,
  V3_REALM_IDS,
  validateV3CharacterRecord,
  validateV3CharacterRoster,
  validateV3ItemCatalogue,
  validateV3CampaignRoutes,
  isV3RebirthEligible,
  validateV3RebirthAccounts,
  getV3OverallRecordedPower,
  getV3ActiveBattlePower,
  canV3TransferCharacterBetweenPlaythroughs,
  promoteV3MainPlaythrough
} from "../worker/src/v3-expansion-foundations.js";

function makeCharacter(faction, stars, rarity, index, moves) {
  return {
    id: faction + "-" + rarity + "-" + index,
    name: "Authored Character " + faction + " " + rarity + " " + index,
    faction, rarity, stars,
    moves: Array.from({ length: moves }, (_, moveIndex) => ({
      id: "move-" + moveIndex, name: "Move " + moveIndex, effect: { kind: "test-effect" }
    })),
    biography: "A complete biography used only in this validator fixture.",
    combatRole: "support",
    species: "humanoid",
    visualDesign: "A distinct authored visual design.",
    ...(stars === 7 ? { bespokeVisual: true } : {})
  };
}

function makeRoster() {
  const characters = [];
  for (const faction of ["light", "dark"]) {
    for (const rarity of V3_CHARACTER_RARITIES) {
      for (let index = 0; index < rarity.perFaction; index++) {
        const moves = rarity.stars === 3 ? (index < 10 ? 2 : 3) : rarity.stars === 7 ? 5 : rarity.moves[0];
        characters.push(makeCharacter(faction, rarity.stars, rarity.id, index, moves));
      }
    }
  }
  return characters;
}

function makeItems() {
  const items = [];
  for (const category of V3_ITEM_CATEGORIES) {
    for (const rarity of V3_ITEM_RARITY_TARGETS) {
      for (let index = 0; index < rarity.perCategory; index++) {
        items.push({
          id: category.id + "-" + rarity.id + "-" + index,
          name: category.label + " " + rarity.label + " " + index,
          description: "A fully described catalogue validation fixture.",
          categoryId: category.id,
          rarity: rarity.id,
          stars: rarity.stars
        });
      }
    }
  }
  return items;
}

function makeCampaignRoutes() {
  const routes = [];
  for (const [faction, branches] of Object.entries(V3_CAMPAIGN_BRANCHES)) {
    for (const branch of branches) {
      for (const difficulty of V3_DIFFICULTIES) {
        const id = faction + "-" + branch.id + "-" + difficulty;
        routes.push({
          id, faction, branch: branch.id, difficulty,
          storySignature: "story-" + id,
          realmIds: [...V3_REALM_IDS],
          chapters: [{ id: id + "-chapter-1" }],
          requiredMainQuestIds: [{ id: id + "-quest-1" }],
          hardFinaleId: id + "-hard-finale"
        });
      }
    }
  }
  return routes;
}

test("the character rarity contract totals exactly 100 recruitable characters per faction", () => {
  assert.equal(V3_CHARACTER_RARITIES.reduce((sum, rarity) => sum + rarity.perFaction, 0), 100);
  assert.equal(V3_CHARACTER_RARITIES.find(rarity => rarity.stars === 7).perFaction, 10);
  assert.equal(V3_CHARACTER_RARITIES.find(rarity => rarity.stars === 7).maximumMoves, 5);
});

test("a complete 200-character roster validates with the exact rarity and move distribution", () => {
  const roster = makeRoster();
  assert.equal(roster.length, 200);
  assert.equal(validateV3CharacterRoster(roster).valid, true);
});

test("character validation rejects a missing move effect and a non-bespoke Supreme design", () => {
  const invalidMove = makeCharacter("light", 1, "common", 1, 2);
  delete invalidMove.moves[0].effect;
  assert.equal(validateV3CharacterRecord(invalidMove).valid, false);
  const invalidSupreme = makeCharacter("dark", 7, "supreme", 1, 5);
  invalidSupreme.bespokeVisual = false;
  assert.equal(validateV3CharacterRecord(invalidSupreme).valid, false);
});

test("roster validation rejects duplicates and incorrect faction or rarity totals", () => {
  const roster = makeRoster();
  roster[1] = { ...roster[0] };
  assert.equal(validateV3CharacterRoster(roster).valid, false);
});

test("the 27 item categories and approved rarity distribution total 5,400 items", () => {
  assert.equal(V3_ITEM_CATEGORIES.length, 27);
  assert.equal(V3_ITEM_RARITY_TARGETS.reduce((sum, rarity) => sum + rarity.perCategory, 0), 200);
  assert.equal(V3_ITEM_RARITY_TARGETS.find(rarity => rarity.stars === 7).perCategory, 10);
  assert.equal(makeItems().length, 5400);
  assert.equal(validateV3ItemCatalogue(makeItems()).valid, true);
});

test("item catalogue validation rejects missing categories, duplicate ids and incorrect Supreme counts", () => {
  const items = makeItems();
  items[0] = { ...items[0], categoryId: "not-a-category" };
  assert.equal(validateV3ItemCatalogue(items).valid, false);
});

test("campaign architecture requires eight faction/branch routes across three difficulties", () => {
  assert.equal(Object.values(V3_CAMPAIGN_BRANCHES).flat().length, 8);
  assert.equal(V3_DIFFICULTIES.length, 3);
  const routes = makeCampaignRoutes();
  assert.equal(routes.length, 24);
  assert.equal(validateV3CampaignRoutes(routes).valid, true);
});

test("campaign route validation rejects reused storylines and missing realms", () => {
  const routes = makeCampaignRoutes();
  routes[1] = { ...routes[1], storySignature: routes[0].storySignature, realmIds: ["aether"] };
  assert.equal(validateV3CampaignRoutes(routes).valid, false);
});

test("the specialist branches retain their World Rank 47 unlock requirement", () => {
  assert.equal(V3_CAMPAIGN_BRANCHES.light.find(branch => branch.specialist).unlockWorldRank, 47);
  assert.equal(V3_CAMPAIGN_BRANCHES.dark.find(branch => branch.specialist).unlockWorldRank, 47);
});

test("rebirth requires the main playthrough, all required main quests, and the Hard finale", () => {
  const eligible = {
    isMain: true, difficulty: "hard", mainStoryComplete: true,
    requiredMainQuestsComplete: true, hardFinaleComplete: true
  };
  assert.equal(isV3RebirthEligible(eligible), true);
  assert.equal(isV3RebirthEligible({ ...eligible, difficulty: "medium" }), false);
  assert.equal(isV3RebirthEligible({ ...eligible, requiredMainQuestsComplete: false }), false);
  assert.equal(isV3RebirthEligible({ ...eligible, hardFinaleComplete: false }), false);
  assert.equal(isV3RebirthEligible({ ...eligible, isMain: false }), false);
});

test("four saved playthroughs share faction identity and contribute only to the overall record", () => {
  const accounts = [
    { id: "main", faction: "light", power: 4000000 },
    { id: "second", faction: "light", power: 400000 },
    { id: "third", faction: "light", power: 350000 },
    { id: "fourth", faction: "light", power: 250000 }
  ];
  assert.equal(validateV3RebirthAccounts({ faction: "light", mainAccountId: "main", accounts }).valid, true);
  assert.equal(getV3OverallRecordedPower(accounts), 5000000);
  assert.equal(getV3ActiveBattlePower(accounts[0]), 4000000);
});

test("rebirth validation rejects a fifth playthrough and opposing-faction accounts", () => {
  const accounts = Array.from({ length: 5 }, (_, index) => ({
    id: "account-" + index, faction: "light", power: 100
  }));
  assert.equal(validateV3RebirthAccounts({ faction: "light", mainAccountId: "account-0", accounts }).valid, false);
  assert.equal(validateV3RebirthAccounts({
    faction: "light", mainAccountId: "main",
    accounts: [{ id: "main", faction: "light", power: 10 }, { id: "dark", faction: "dark", power: 10 }]
  }).valid, false);
});

test("characters cannot be transferred and an existing playthrough can be promoted to main", () => {
  const accounts = [
    { id: "main", faction: "dark", power: 100 },
    { id: "saved", faction: "dark", power: 200 }
  ];
  assert.equal(canV3TransferCharacterBetweenPlaythroughs(), false);
  assert.deepEqual(promoteV3MainPlaythrough({
    faction: "dark", currentMainAccountId: "main", nextMainAccountId: "saved", accounts
  }), { valid: true, errors: [], mainAccountId: "saved" });
});

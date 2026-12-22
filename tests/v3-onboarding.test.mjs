import test from "node:test";
import assert from "node:assert/strict";
import {
  V3_STARTER_ARCHETYPES, V3_ONBOARDING_STAGES, validateV3StarterCharacter,
  validateV3AccountBanner, validateV3StarterCompanion, getV3AcademyGrade,
  createV3CoMainCharacter, chooseV3CommanderPersonality, validateV3SupportUse, getV3StarterCompanionBonus
} from "../worker/src/v3-onboarding.js";

test("starter roster contains five humans, three elves and thirty magical creature lineages", () => {
  assert.equal(V3_STARTER_ARCHETYPES.length, 38);
  assert.equal(new Set(V3_STARTER_ARCHETYPES.map(item => item.id)).size, 38);
  assert.equal(V3_STARTER_ARCHETYPES.filter(item => item.kind === "Human").length, 5);
  assert.equal(V3_STARTER_ARCHETYPES.filter(item => item.kind === "Elf").length, 3);
  assert.equal(V3_STARTER_ARCHETYPES.filter(item => item.kind === "Magical Creature").length, 30);
  assert.ok(V3_STARTER_ARCHETYPES.filter(item => item.kind === "Magical Creature").every(item => item.rigFamily && item.speciesId));
  assert.equal(V3_ONBOARDING_STAGES.length, 6);
});

test("main character validation accepts magical creatures and rejects ordinary animals or unsafe values", () => {
  const valid = validateV3StarterCharacter({
    name: "Arielle", archetype: "elven-healer", gender: "female",
    primaryColor: "#39865d", pattern: "leaf"
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.character.lineage, "Elf");
  const dragon = validateV3StarterCharacter({ name:"Astra", archetype:"aetherwing-dragon", gender:"female", primaryColor:"#3475bd", pattern:"none" });
  assert.equal(dragon.valid, true);
  assert.equal(dragon.character.kind, "Magical Creature");
  assert.equal(dragon.character.speciesId, "dragon");
  assert.equal(validateV3StarterCharacter({ ...valid.character, archetype: "dragon" }).valid, false);
  for (const animal of ["dog","cat","bird"]) assert.equal(validateV3StarterCharacter({ ...valid.character, archetype:animal }).valid, false);
  assert.equal(validateV3StarterCharacter({ ...valid.character, archetype:"human-berserker" }).character.archetype, "knight");
  assert.equal(validateV3StarterCharacter({ ...valid.character, gender: "other" }).valid, false);
  assert.equal(validateV3StarterCharacter({ ...valid.character, name: "<script>" }).valid, false);
});

test("account banner only accepts the three requested shapes and basic palette", () => {
  assert.deepEqual(validateV3AccountBanner({ shape: "shield", color: "#3475bd", trimColor: "#e6dfc9" }).valid, true);
  assert.equal(validateV3AccountBanner({ shape: "rounded", color: "#3475bd", trimColor: "#e6dfc9" }).valid, false);
  assert.equal(validateV3AccountBanner({ shape: "cut", color: "url(javascript:alert(1))", trimColor: "#e6dfc9" }).valid, false);
});

test("starter companion validation remains separate from magical creature main-character choices", () => {
  for (const type of ["dog", "cat", "bird"]) {
    assert.equal(validateV3StarterCompanion({
      type, variant: type === "bird" ? "raven" : "classic",
      name: "Companion", specialty: "Power", primaryColor: "#7754a5"
    }).valid, true);
  }
  assert.equal(validateV3StarterCompanion({
    type: "cat", variant: "raven", name: "Companion", specialty: "Power", primaryColor: "#7754a5"
  }).valid, false);
  assert.equal(validateV3StarterCompanion({
    type: "dog", name: "Companion", specialty: "Luck", primaryColor: "#7754a5"
  }).valid, false);
});

test("starter companion specialty grants exactly one server-derived five-percent combat bonus",()=>{
  const base={type:"dog",name:"Pip",primaryColor:"#3475bd",specialtyBonusPercent:5};
  assert.deepEqual(getV3StarterCompanionBonus({...base,specialty:"Power"}),{damage:0.05,damageReduction:0,maxHealth:0});
  assert.deepEqual(getV3StarterCompanionBonus({...base,specialty:"Defence"}),{damage:0,damageReduction:0.05,maxHealth:0});
  assert.deepEqual(getV3StarterCompanionBonus({...base,specialty:"Health"}),{damage:0,damageReduction:0,maxHealth:5});
  assert.equal(getV3StarterCompanionBonus({...base,specialty:"Power",specialtyBonusPercent:10}),null);
  assert.equal(getV3StarterCompanionBonus({...base,specialty:"Luck"}),null);
});
test("academy grade thresholds match the approved F through S scale", () => {
  assert.deepEqual([0, 50, 51, 60, 61, 70, 71, 80, 81, 95, 96, 100].map(getV3AcademyGrade),
    ["F", "F", "D", "D", "C", "C", "B", "B", "A", "A", "S", "S"]);
  assert.equal(getV3AcademyGrade(101), null);
});

test("co-main character is opposite gender and never duplicates the main archetype", () => {
  const main = { name: "Rowan", archetype: "human-berserker", gender: "male", primaryColor: "#3475bd" };
  const samples = Array.from({ length: 5 }, (_, index) => createV3CoMainCharacter(main, () => index / 5).character);
  assert.equal(new Set(samples.map(item => item.archetype)).size, 5);
  assert.ok(samples.every(item => item.gender === "female" && item.stars === 6 && item.finalBossEligible === false));
  assert.ok(samples.every(item => item.kind && item.variant && item.rigFamily));
  const creatureSupport=createV3CoMainCharacter(main,()=>0.999999).character;
  assert.equal(creatureSupport.kind,"Magical Creature");
  assert.ok(creatureSupport.speciesId);
  const female = createV3CoMainCharacter({ ...main, gender: "female" }, () => 0.5);
  assert.equal(female.character.gender, "male");
});

test("commander personality selector exposes three equal-probability outcomes", () => {
  const values = [0, 0.34, 0.67].map(sample => chooseV3CommanderPersonality(() => sample));
  assert.deepEqual(values, ["supportive", "strict", "excellence-focused"]);
});

test("story support is blocked outside story missions, at final bosses and during its cooldown", () => {
  assert.equal(validateV3SupportUse({ isStoryMission: false, isFinalBoss: false }).valid, false);
  assert.equal(validateV3SupportUse({ isStoryMission: true, isFinalBoss: true }).valid, false);
  assert.equal(validateV3SupportUse({ isStoryMission: true, isFinalBoss: false, lastUsedAt: 1000, now: 1001 }).valid, false);
  assert.equal(validateV3SupportUse({ isStoryMission: true, isFinalBoss: false, lastUsedAt: 1000, now: 1000 + 86400000 }).valid, true);
});

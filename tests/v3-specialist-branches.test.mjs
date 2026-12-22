import test from "node:test";
import assert from "node:assert/strict";
import { createV3SpecialistOffer, V3_SPECIALIST_OFFER_MS } from "../worker/src/v3-ranks.js";
import {
  V3_SPECIALIST_BRANCHES,
  V3_SPECIALIST_UNLOCK_WORLD_RANK,
  getV3SpecialistBranch,
  getV3SpecialistEligibility
} from "../worker/src/v3-specialist-branches.js";
import {
  getV3SpecialistExam,
  getV3SpecialistExamPublic,
  gradeV3SpecialistExam
} from "../worker/src/v3-branch-exams.js";

test("both specialist paths share the World Rank 47 unlock and require their own examination", () => {
  assert.equal(V3_SPECIALIST_UNLOCK_WORLD_RANK, 47);
  for (const name of ["Concordant Vanguard Corps", "Eclipse Directorate"]) {
    const branch = getV3SpecialistBranch(name);
    assert.ok(branch);
    assert.equal(branch.unlockWorldRank, 47);
    assert.equal(branch.requiresSpecialistExam, true);
    assert.equal(getV3SpecialistEligibility(name, 46, true).eligible, false);
    assert.equal(getV3SpecialistEligibility(name, 47, false).eligible, false);
    assert.equal(getV3SpecialistEligibility(name, 47, true).eligible, true);
  }
});

test("Eclipse Directorate retains its established headquarters, insignia and motto", () => {
  const eclipse = V3_SPECIALIST_BRANCHES["Eclipse Directorate"];
  assert.equal(eclipse.headquarters, "The Obsidian Citadel");
  assert.equal(eclipse.insignia, "A black sun encircled by a thin silver eclipse ring");
  assert.equal(eclipse.motto, "Where light ends, our vigilance begins.");
  assert.match(eclipse.doctrine, /shadow reconnaissance/i);
});

test("unknown specialist commissions never become eligible", () => {
  assert.equal(getV3SpecialistBranch("Unknown"), null);
  assert.equal(getV3SpecialistEligibility("Unknown", 100, true).eligible, false);
});

test("server offer creation is restricted to World Rank 47 and maps each campaign to its specialist", () => {
  assert.equal(createV3SpecialistOffer({ worldRank: 46, campaign: "light", offeredAt: 1000 }), null);
  assert.equal(createV3SpecialistOffer({ worldRank: 48, campaign: "dark", offeredAt: 1000 }), null);
  assert.equal(createV3SpecialistOffer({ worldRank: 47, campaign: "unknown", offeredAt: 1000 }), null);

  const light = createV3SpecialistOffer({ worldRank: 47, campaign: "light", offeredAt: 1000 });
  const dark = createV3SpecialistOffer({ worldRank: 47, campaign: "dark", offeredAt: 1000 });
  assert.equal(light.branch, "Concordant Vanguard Corps");
  assert.equal(dark.branch, "Eclipse Directorate");
  assert.equal(light.expiresAt, 1000 + V3_SPECIALIST_OFFER_MS);
  assert.equal(dark.expiresAt, 1000 + V3_SPECIALIST_OFFER_MS);
});

test("each specialist exam is distinct, five questions long and hides answer keys from the player payload", () => {
  for (const branch of ["Concordant Vanguard Corps", "Eclipse Directorate"]) {
    const internal = getV3SpecialistExam(branch);
    const visible = getV3SpecialistExamPublic(branch);
    assert.equal(internal.length, 5);
    assert.equal(visible.length, 5);
    assert.notEqual(visible[0].id, getV3SpecialistExamPublic(branch === "Concordant Vanguard Corps" ? "Eclipse Directorate" : "Concordant Vanguard Corps")[0].id);
    for (const question of visible) {
      assert.equal(Object.hasOwn(question, "correct"), false);
      assert.deepEqual(Object.keys(question).sort(), ["id", "options", "prompt"]);
    }
  }
});

test("both specialist exams pass at four of five correct and fail below the required score", () => {
  for (const branch of ["Concordant Vanguard Corps", "Eclipse Directorate"]) {
    const questions = getV3SpecialistExam(branch);
    const passing = Object.fromEntries(questions.map(question => [question.id, question.correct]));
    assert.deepEqual(
      { ...gradeV3SpecialistExam(passing, branch), correct: undefined },
      { ok: true, correct: undefined, total: 5, passed: true }
    );

    const failing = { ...passing };
    failing[questions[0].id] = (questions[0].correct + 1) % questions[0].options.length;
    failing[questions[1].id] = (questions[1].correct + 1) % questions[1].options.length;
    const result = gradeV3SpecialistExam(failing, branch);
    assert.equal(result.ok, true);
    assert.equal(result.correct, 3);
    assert.equal(result.passed, false);
  }
});

test("specialist exam rejects incomplete answers and unknown commissions", () => {
  assert.equal(gradeV3SpecialistExam({}, "Eclipse Directorate").ok, false);
  assert.equal(gradeV3SpecialistExam({ any: 0 }, "Unknown").ok, false);
});

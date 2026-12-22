import test from "node:test";
import assert from "node:assert/strict";
import {
  V3_SPECIALIST_BRANCHES,
  V3_SPECIALIST_UNLOCK_WORLD_RANK,
  getV3SpecialistBranch,
  getV3SpecialistEligibility
} from "../worker/src/v3-specialist-branches.js";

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

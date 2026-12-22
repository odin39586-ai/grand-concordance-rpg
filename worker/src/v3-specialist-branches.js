// Canonical Version 3 specialist-branch identity and unlock policy.
// Keep this data separate from the three ordinary campaign branches: specialist
// commissions are earned later and never appear as initial branch choices.

export const V3_SPECIALIST_UNLOCK_WORLD_RANK = 47;

export const V3_SPECIALIST_BRANCHES = Object.freeze({
  "Concordant Vanguard Corps": Object.freeze({
    id: "concordant-vanguard-corps",
    label: "Concordant Vanguard Corps",
    unlockWorldRank: V3_SPECIALIST_UNLOCK_WORLD_RANK,
    requiresSpecialistExam: true,
    doctrine: "Joint operations that coordinate ground, naval and aerial forces under one accountable command."
  }),
  "Eclipse Directorate": Object.freeze({
    id: "eclipse-directorate",
    label: "Eclipse Directorate",
    unlockWorldRank: V3_SPECIALIST_UNLOCK_WORLD_RANK,
    requiresSpecialistExam: true,
    headquarters: "The Obsidian Citadel",
    insignia: "A black sun encircled by a thin silver eclipse ring",
    motto: "Where light ends, our vigilance begins.",
    doctrine: "Shadow reconnaissance, counter-intelligence, discreet threat assessment and precise intervention in defence of the Concordance."
  })
});

export function getV3SpecialistBranch(branch) {
  return V3_SPECIALIST_BRANCHES[String(branch || "")] || null;
}

export function getV3SpecialistEligibility(branch, worldRank, examPassed = false) {
  const definition = getV3SpecialistBranch(branch);
  if (!definition) return { eligible: false, reason: "Unknown specialist commission." };
  const rank = Number(worldRank);
  if (!Number.isFinite(rank) || rank < definition.unlockWorldRank) {
    return {
      eligible: false,
      reason: "Reach World Rank " + definition.unlockWorldRank + " to request this specialist commission.",
      requiredWorldRank: definition.unlockWorldRank
    };
  }
  if (definition.requiresSpecialistExam && examPassed !== true) {
    return { eligible: false, reason: "Pass the specialist examination before accepting this commission.", requiredWorldRank: definition.unlockWorldRank };
  }
  return { eligible: true, branch: definition.label, requiredWorldRank: definition.unlockWorldRank };
}

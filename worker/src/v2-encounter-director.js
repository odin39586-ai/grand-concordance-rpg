// Server-authoritative guardian phase director shared by every authored encounter.
// Health thresholds and tuning stay on the Durable Object; clients only render the phase.
export const V2_GUARDIAN_PHASES = Object.freeze([
  Object.freeze({ id: "opening", label: "Opening", above: 0.66, damageScale: 1, windupScale: 1, cooldownScale: 1 }),
  Object.freeze({ id: "pressure", label: "Pressure", above: 0.33, damageScale: 1.08, windupScale: 0.94, cooldownScale: 0.92 }),
  Object.freeze({ id: "final-stand", label: "Final Stand", above: 0, damageScale: 1.16, windupScale: 0.86, cooldownScale: 0.84 })
]);

export function getV2GuardianPhase(hp, maxHp) {
  const maximum = Math.max(1, Number(maxHp) || 1);
  const health = Math.max(0, Math.min(maximum, Number(hp) || 0));
  const ratio = health / maximum;
  const index = ratio > 0.66 ? 0 : ratio > 0.33 ? 1 : 2;
  return { ...V2_GUARDIAN_PHASES[index], index, healthRatio: ratio };
}

export function getV2GuardianMove(encounter, moveIndex, phaseIndex = 0) {
  const moves = Array.isArray(encounter?.moves) ? encounter.moves : [];
  if (!moves.length) return null;
  const cursor = Math.max(0, Math.floor(Number(moveIndex) || 0));
  const phase = Math.max(0, Math.min(V2_GUARDIAN_PHASES.length - 1, Math.floor(Number(phaseIndex) || 0)));
  // Each phase changes the opening move, so players cannot rely on one repeating cycle.
  return moves[(cursor + phase) % moves.length];
}

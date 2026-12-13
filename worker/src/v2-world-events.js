export const V2_WORLD_EVENT_PHASES = Object.freeze([
  Object.freeze({ id: "scouting", durationMs: 2 * 60_000 }),
  Object.freeze({ id: "trial", durationMs: 4 * 60_000 }),
  Object.freeze({ id: "encounter", durationMs: 8 * 60_000 }),
  Object.freeze({ id: "recovery", durationMs: 4 * 60_000 }),
  Object.freeze({ id: "reporting", durationMs: 2 * 60_000 })
]);

const CONTRIBUTION_WEIGHTS = Object.freeze({
  contact: 2, trial: 3, relay: 2, collect: 2, enemyDamage: 1,
  bossDamage: 2, cache: 2, report: 3
});

export function normalizeV2SharedWorldEvent(eventState, now = Date.now(), missionCompleted = false) {
  if (!eventState || typeof eventState !== "object" || !eventState.id || !eventState.key || !Number.isFinite(Number(eventState.endsAt))) return null;
  const knownIndex = V2_WORLD_EVENT_PHASES.findIndex(phase => phase.id === eventState.phase);
  const phaseIndex = Number.isInteger(Number(eventState.phaseIndex)) && Number(eventState.phaseIndex) >= 0
    ? Math.min(V2_WORLD_EVENT_PHASES.length - 1, Number(eventState.phaseIndex))
    : Math.max(0, knownIndex);
  const contributions = eventState.contributions && typeof eventState.contributions === "object" && !Array.isArray(eventState.contributions)
    ? eventState.contributions : {};
  const completed = Boolean(eventState.completed || eventState.phase === "completed" || missionCompleted);
  const phase = completed ? "reporting" : V2_WORLD_EVENT_PHASES[phaseIndex].id;
  const phaseStartedAt = Number(eventState.phaseStartedAt) || Number(eventState.startedAt) || now;
  const nextPhaseAt = completed ? 0 : (Number(eventState.nextPhaseAt) > 0
    ? Number(eventState.nextPhaseAt)
    : Math.min(phaseStartedAt + V2_WORLD_EVENT_PHASES[phaseIndex].durationMs, Number(eventState.endsAt)));
  return {
    ...eventState,
    phase,
    phaseIndex,
    phaseStartedAt,
    nextPhaseAt,
    objectivePhase: String(eventState.objectivePhase || phase),
    participants: Object.keys(contributions),
    contributions,
    completed,
    ...(completed ? { completedAt: Number(eventState.completedAt) || now } : {}),
    rewardClaimKey: String(eventState.rewardClaimKey || String(eventState.key) + ":" + String(eventState.id))
  };
}

export function initializeV2SharedWorldEvent(eventState, now = Date.now()) {
  if (!eventState || !eventState.id || !eventState.key || !Number.isFinite(Number(eventState.endsAt))) return null;
  const first = V2_WORLD_EVENT_PHASES[0];
  return {
    ...eventState,
    phase: first.id,
    phaseIndex: 0,
    phaseStartedAt: now,
    nextPhaseAt: Math.min(now + first.durationMs, Number(eventState.endsAt)),
    objectivePhase: "scouting",
    progress: 0,
    participants: [],
    contributions: {},
    completed: false,
    rewardClaimKey: String(eventState.key) + ":" + String(eventState.id)
  };
}

export function advanceV2SharedWorldEvent(eventState, now = Date.now()) {
  if (!eventState || eventState.completed || eventState.phase === "closed") return eventState;
  if (now >= Number(eventState.endsAt)) return { ...eventState, phase: "closed", closedAt: Number(eventState.endsAt), nextPhaseAt: 0 };
  const next = { ...eventState };
  let changed = false;
  while (Number(next.nextPhaseAt) > 0 && now >= Number(next.nextPhaseAt) && !next.completed) {
    const nextIndex = Number(next.phaseIndex || 0) + 1;
    if (nextIndex >= V2_WORLD_EVENT_PHASES.length) {
      if (now >= Number(next.endsAt)) {
        next.phase = "closed";
        next.closedAt = Number(next.endsAt);
        next.nextPhaseAt = 0;
        changed = true;
      } else {
        next.nextPhaseAt = Number(next.endsAt);
      }
      break;
    }
    const phase = V2_WORLD_EVENT_PHASES[nextIndex];
    next.phaseIndex = nextIndex;
    next.phase = phase.id;
    next.phaseStartedAt = Number(next.nextPhaseAt);
    next.nextPhaseAt = Math.min(Number(next.phaseStartedAt) + phase.durationMs, Number(next.endsAt));
    changed = true;
    if (next.phaseIndex === V2_WORLD_EVENT_PHASES.length - 1) break;
  }
  return changed ? next : eventState;
}

export function recordV2WorldEventContribution(eventState, playerId, action, amount = 1, now = Date.now()) {
  if (!eventState || eventState.completed || eventState.phase === "closed" || now >= Number(eventState.endsAt) || !playerId || !Object.hasOwn(CONTRIBUTION_WEIGHTS, action)) return eventState;
  const value = Math.max(1, Math.min(10000, Math.floor(Number(amount) || 1)));
  const contributions = { ...(eventState.contributions || {}) };
  const current = contributions[playerId] || { score: 0, actions: {}, lastContributionAt: 0 };
  const actions = { ...(current.actions || {}) };
  actions[action] = Math.min(100000, (Number(actions[action]) || 0) + value);
  contributions[playerId] = {
    score: Math.min(1_000_000, (Number(current.score) || 0) + value * CONTRIBUTION_WEIGHTS[action]),
    actions,
    lastContributionAt: now
  };
  const participants = [...new Set([...(eventState.participants || []), playerId])];
  return { ...eventState, contributions, participants };
}

export function completeV2SharedWorldEvent(eventState, now = Date.now(), missionStage = 5) {
  if (!eventState) return eventState;
  if (now >= Number(eventState.endsAt)) return { ...eventState, phase: "closed", nextPhaseAt: 0, closedAt: Number(eventState.endsAt), completed: false };
  return {
    ...eventState,
    completed: true,
    phase: "reporting",
    objectivePhase: "completed",
    progress: Math.max(Number(eventState.progress) || 0, missionStage),
    completedAt: now,
    nextPhaseAt: 0
  };
}

export function getV2WorldEventContribution(eventState, playerId) {
  const contribution = eventState?.contributions?.[playerId];
  if (!eventState?.completed || !contribution || Number(contribution.score) <= 0) return null;
  return { score: Number(contribution.score), actions: { ...(contribution.actions || {}) } };
}

export function getV2WorldEventBonusReward(eventState) {
  const reward = eventState?.reward || {};
  return {
    xp: Math.max(10, Math.ceil((Number(reward.xp) || 0) * 0.25)),
    wood: 1,
    stone: 1,
    essence: 1
  };
}


export const V2_MONTHLY_WORLD_EVENT_MIN_RANK = 15;
export function getV2MonthlyWorldEventRoomId(modifier) {
  const key=String(modifier?.eventKey||"");
  const match=/^([0-9]{4})-(0[1-9]|1[0-2])$/.exec(key);
  return match ? "concordance_m"+Number(match[2])+"-"+match[1] : "";
}
export function canJoinV2MonthlyWorldEvent(roomEventId, worldRank, modifier, now=Date.now()) {
  const event=modifier?.event;
  return Boolean(
    getV2MonthlyWorldEventRoomId(modifier) &&
    String(roomEventId||"")===getV2MonthlyWorldEventRoomId(modifier) &&
    Number(worldRank)>=V2_MONTHLY_WORLD_EVENT_MIN_RANK &&
    event && Number.isFinite(Number(event.startAt)) && Number.isFinite(Number(event.endAt)) &&
    now>=Number(event.startAt) && now<Number(event.endAt)
  );
}

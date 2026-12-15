export const V3_WORLD_STATE_FIELDS = Object.freeze(["stability", "militaryReadiness", "economy", "supplies", "morale", "threat", "environment"]);
export const V3_OFFLINE_CATCHUP_CAP_MS = 6 * 60 * 60 * 1000;
const clamp = value => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

export function normalizeV3RealmState(value = {}) {
  const state = {};
  for (const field of V3_WORLD_STATE_FIELDS) state[field] = clamp(value[field] ?? (field === "threat" ? 20 : 70));
  return Object.freeze({
    realmId: String(value.realmId || "aether"),
    control: ["contested", "light", "dark", "neutral"].includes(value.control) ? value.control : "neutral",
    state,
    updatedAt: Math.max(0, Math.floor(Number(value.updatedAt) || 0)),
    version: Math.max(1, Math.floor(Number(value.version) || 1))
  });
}

export function advanceV3OfflineWorldState(value, now = Date.now()) {
  const current = normalizeV3RealmState(value);
  const timestamp = Math.max(current.updatedAt, Math.floor(Number(now) || 0));
  const elapsedMs = Math.min(V3_OFFLINE_CATCHUP_CAP_MS, Math.max(0, timestamp - current.updatedAt));
  const hours = elapsedMs / 3600000;
  const state = { ...current.state };
  // Offline drift is intentionally mild and bounded; it cannot change realm control.
  state.supplies = clamp(state.supplies - hours * 0.25);
  state.morale = clamp(state.morale - hours * 0.1);
  state.threat = clamp(state.threat + hours * 0.2);
  state.stability = clamp(state.stability - hours * 0.08);
  return Object.freeze({ ...current, state: Object.freeze(state), updatedAt: timestamp, simulatedMs: elapsedMs, version: current.version + (elapsedMs > 0 ? 1 : 0) });
}

export function applyV3RealmContribution(value, { metric, amount, actionId, actionType }, now = Date.now()) {
  const current = normalizeV3RealmState(value);
  if (!V3_WORLD_STATE_FIELDS.includes(String(metric))) return { ok: false, error: "Unknown realm metric." };
  const delta = Math.floor(Number(amount));
  if (!Number.isInteger(delta) || delta < 1 || delta > 10) return { ok: false, error: "Contribution must be between one and ten points." };
  if (!/^[A-Za-z0-9_-]{12,80}$/.test(String(actionId || ""))) return { ok: false, error: "A valid unique action identifier is required." };
  if (!["mission", "defence", "supply", "restoration", "reconnaissance"].includes(String(actionType || ""))) return { ok: false, error: "This action cannot affect shared realm state." };
  const advanced = advanceV3OfflineWorldState(current, now);
  const state = { ...advanced.state, [metric]: clamp(advanced.state[metric] + delta) };
  return { ok: true, state: Object.freeze({ ...advanced, state: Object.freeze(state), version: advanced.version + 1 }), actionId: String(actionId) };
}
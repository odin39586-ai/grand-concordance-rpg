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

export const V3_REALM_OPERATION_PROFILES = Object.freeze({
  supply: Object.freeze({ cost: Object.freeze({ wood: 2, stone: 1, essence: 0 }), effects: Object.freeze({ supplies: 4, economy: 1, morale: 1 }), influence: 2 }),
  defence: Object.freeze({ cost: Object.freeze({ wood: 0, stone: 2, essence: 1 }), effects: Object.freeze({ militaryReadiness: 4, stability: 1, threat: -2 }), influence: 2 }),
  restoration: Object.freeze({ cost: Object.freeze({ wood: 2, stone: 0, essence: 2 }), effects: Object.freeze({ environment: 4, stability: 2, economy: 1 }), influence: 2 }),
  reconnaissance: Object.freeze({ cost: Object.freeze({ wood: 0, stone: 0, essence: 1 }), effects: Object.freeze({ threat: -3, stability: 1, morale: 1 }), influence: 2 })
});

export function applyV3RealmOperation(value, operationType, now = Date.now()) {
  const profile = V3_REALM_OPERATION_PROFILES[String(operationType || "")];
  if (!profile) return { ok: false, error: "Choose a valid realm operation." };
  const advanced = advanceV3OfflineWorldState(value, now);
  const state = { ...advanced.state };
  for (const [metric, delta] of Object.entries(profile.effects)) {
    if (!V3_WORLD_STATE_FIELDS.includes(metric)) return { ok: false, error: "The operation contains an invalid realm effect." };
    state[metric] = clamp(state[metric] + delta);
  }
  return {
    ok: true,
    operationType: String(operationType),
    cost: profile.cost,
    effects: profile.effects,
    influence: profile.influence,
    state: Object.freeze({ ...advanced, state: Object.freeze(state), version: advanced.version + 1 })
  };
}

export function resolveV3RealmControl(lightInfluence, darkInfluence) {
  const light = Math.max(0, Math.floor(Number(lightInfluence) || 0));
  const dark = Math.max(0, Math.floor(Number(darkInfluence) || 0));
  const total = light + dark;
  const gap = Math.abs(light - dark);
  if (total < 10) return "neutral";
  if (gap < 10) return "contested";
  if (total < 20) return "contested";
  return light > dark ? "light" : "dark";
}


export function advanceV3SettlementState(value, now = Date.now()) {
  const current = {
    settlementId: String(value?.settlement_id || value?.settlementId || ""),
    realmId: String(value?.realm_id || value?.realmId || "aether"),
    name: String(value?.name || "Realm settlement"),
    stability: clamp(value?.stability ?? 70),
    supplies: clamp(value?.supplies ?? 70),
    defence: clamp(value?.defence ?? 70),
    environment: clamp(value?.environment ?? 70),
    updatedAt: Math.max(0, Math.floor(Number(value?.updated_at ?? value?.updatedAt) || 0)),
    version: Math.max(1, Math.floor(Number(value?.version) || 1))
  };
  const timestamp = Math.max(current.updatedAt, Math.floor(Number(now) || 0));
  const elapsedMs = Math.min(V3_OFFLINE_CATCHUP_CAP_MS, Math.max(0, timestamp - current.updatedAt));
  const hours = elapsedMs / 3600000;
  return Object.freeze({
    ...current,
    stability: clamp(current.stability - hours * 0.05),
    supplies: clamp(current.supplies - hours * 0.2),
    defence: clamp(current.defence - hours * 0.04),
    environment: clamp(current.environment - hours * 0.02),
    updatedAt: timestamp,
    simulatedMs: elapsedMs,
    version: current.version + (elapsedMs > 0 ? 1 : 0)
  });
}

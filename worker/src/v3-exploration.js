export const V3_REALM_IDS = Object.freeze(["aether", "verdant", "pyra", "tide", "sky", "umbra", "frost"]);

const DISCOVERIES = Object.freeze([
  { id: "aether-silent-observatory", realm: "aether", type: "ruin", proof: "observatory-inscription" },
  { id: "verdant-rootbound-vault", realm: "verdant", type: "hidden-cavern", proof: "root-seal" },
  { id: "pyra-glass-kingdom", realm: "pyra", type: "lost-city", proof: "glass-crown" },
  { id: "tide-drowned-archive", realm: "tide", type: "underwater-ruin", proof: "archive-tablet" },
  { id: "sky-broken-astrolabe", realm: "sky", type: "sky-ruin", proof: "star-alignment" },
  { id: "umbra-nameless-catacomb", realm: "umbra", type: "catacomb", proof: "veil-key" },
  { id: "frost-first-kingdom", realm: "frost", type: "buried-kingdom", proof: "frozen-seal" }
]);

export function getV3Discoveries(realm = null) {
  return DISCOVERIES.filter(item => !realm || item.realm === String(realm)).map(item => ({ ...item }));
}

export function validateV3Discovery({ discoveryId, currentRealm, proof, alreadyDiscovered = false }) {
  const entry = DISCOVERIES.find(item => item.id === String(discoveryId || ""));
  if (!entry) return { ok: false, status: 404, error: "Unknown discovery." };
  if (entry.realm !== String(currentRealm || "")) return { ok: false, status: 403, error: "Travel to the correct realm before recording this discovery." };
  if (alreadyDiscovered) return { ok: false, status: 409, error: "This discovery has already been recorded." };
  if (String(proof || "") !== entry.proof) return { ok: false, status: 400, error: "The required field evidence is incomplete." };
  return { ok: true, discovery: { id: entry.id, realm: entry.realm, type: entry.type } };
}

export function buildV3ExplorerCodex(discoveries = []) {
  const known = new Set((Array.isArray(discoveries) ? discoveries : []).map(item => String(item.discovery_id || item.id || "")));
  return Object.freeze({
    total: DISCOVERIES.length,
    discovered: DISCOVERIES.filter(item => known.has(item.id)).length,
    entries: DISCOVERIES.map(item => Object.freeze({
      id: item.id,
      realm: item.realm,
      type: item.type,
      discovered: known.has(item.id)
    }))
  });
}
export function validateV3DiscoveryEvidence({ discoveryId, currentRealm, completedMissionIds = [], alreadyDiscovered = false }) {
  const entry = DISCOVERIES.find(item => item.id === String(discoveryId || ""));
  if (!entry) return { ok: false, status: 404, error: "Unknown discovery." };
  if (entry.realm !== String(currentRealm || "")) return { ok: false, status: 403, error: "Travel to the correct realm before recording this discovery." };
  if (alreadyDiscovered) return { ok: false, status: 409, error: "This discovery has already been recorded." };
  const validMission = Array.isArray(completedMissionIds) && completedMissionIds.some(id => String(id).startsWith(entry.realm + "-"));
  if (!validMission) return { ok: false, status: 403, error: "Complete a field mission in this realm before recording its discovery." };
  return { ok: true, discovery: { id: entry.id, realm: entry.realm, type: entry.type } };
}

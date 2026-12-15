const VEHICLES = Object.freeze([
  { id: "terrafort-bastion-wagon", branches: ["Terrafort Legion"], type: "ground" },
  { id: "terrafort-stonebreaker", branches: ["Terrafort Legion"], type: "siege" },
  { id: "naval-tidecutter", branches: ["Naval Defence"], type: "ship" },
  { id: "naval-abyssal-skiff", branches: ["Naval Defence"], type: "underwater" },
  { id: "aerial-cloudgalleon", branches: ["Aerial Defence"], type: "airship" },
  { id: "aerial-stormwing", branches: ["Aerial Defence"], type: "flying-vessel" },
  { id: "dreadmarch-war-wagon", branches: ["Dreadmarch Covenant"], type: "ground" },
  { id: "abyssal-black-keel", branches: ["Abyssal Dominion"], type: "ship" },
  { id: "ebonwing-night-sailer", branches: ["Ebonwing Host"], type: "airship" }
]);

export function getV3VehicleBlueprints(branch = null) {
  return VEHICLES.filter(item => !branch || item.branches.includes(String(branch))).map(item => ({ ...item, branches: [...item.branches] }));
}

export function validateV3VehicleOperation({ blueprintId, branch, specialistUnlocked = false }) {
  const blueprint = VEHICLES.find(item => item.id === String(blueprintId || ""));
  if (!blueprint) return { ok: false, error: "Unknown vehicle blueprint." };
  if (blueprint.branches.includes(String(branch || "")) || (specialistUnlocked && ["Concordant Vanguard Corps"].includes(String(branch || "")))) return { ok: true, blueprint: { ...blueprint } };
  return { ok: false, error: "Your military branch is not authorized to operate this vehicle." };
}

export function normalizeV3Mount(value = {}) {
  return Object.freeze({ mountId: String(value.mountId || "").slice(0, 64), appearanceOnly: true, travelSpeedBonus: 0, combatBonus: 0, progressionBonus: 0 });
}
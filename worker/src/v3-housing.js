export const V3_HOUSING_PLOTS = Object.freeze([
  { id: "aether-solspire-terrace", realm: "aether", tier: 1, faction: "both" },
  { id: "verdant-heartwood-clearing", realm: "verdant", tier: 1, faction: "both" },
  { id: "pyra-cinder-ridge", realm: "pyra", tier: 2, faction: "both" },
  { id: "tide-pearl-coast", realm: "tide", tier: 2, faction: "both" },
  { id: "sky-cloudstep-ledge", realm: "sky", tier: 3, faction: "both" },
  { id: "umbra-gloam-garden", realm: "umbra", tier: 3, faction: "both" },
  { id: "frost-shiver-hollow", realm: "frost", tier: 4, faction: "both" }
]);

export function validateV3HousingClaim({ plotId, realmId, worldRank, ownedPlots = [] }) {
  const plot = V3_HOUSING_PLOTS.find(item => item.id === String(plotId || ""));
  if (!plot) return { ok: false, error: "Unknown housing plot." };
  if (plot.realm !== String(realmId || "")) return { ok: false, error: "Travel to the plot's realm before claiming it." };
  if (Math.floor(Number(worldRank) || 0) < plot.tier * 10) return { ok: false, error: "Your world rank is too low for this plot.", requiredRank: plot.tier * 10 };
  if (ownedPlots.includes(plot.id)) return { ok: false, error: "This plot is already owned." };
  return { ok: true, plot: { ...plot } };
}

export function calculateV3FarmYield({ level, elapsedMs, storageRemaining, hourlyRate = 2 }) {
  const farmLevel = Math.max(1, Math.min(10, Math.floor(Number(level) || 1)));
  const elapsed = Math.max(0, Math.min(24 * 3600000, Number(elapsedMs) || 0));
  const capacity = Math.max(0, Math.floor(Number(storageRemaining) || 0));
  const rate = Math.max(0, Math.min(10, Number(hourlyRate) || 0));
  const raw = Math.floor(elapsed / 3600000 * rate * (1 + (farmLevel - 1) * 0.1));
  return Math.min(capacity, raw);
}

export function getV3HouseUpgradeCost(level){
 const current=Math.max(1,Math.min(10,Math.floor(Number(level)||1)));
 if(current>=10)return null;
 return {wood:current*20,stone:current*15,essence:current*5,requiredRank:(current+1)*10};
}
export function getV3FarmUpgradeCost(level){
 const current=Math.max(1,Math.min(10,Math.floor(Number(level)||1)));
 if(current>=10)return null;
 return {wood:current*10,stone:current*5,essence:current*2,requiredRank:current*5};
}

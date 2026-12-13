import { V2_REALM_GATES } from "./v2-ranks.js";

export const V2_MAP_ROUTES = Object.freeze([
  ["aether","verdant"],["aether","sky"],["aether","tide"],
  ["aether","pyra"],["aether","umbra"],["aether","frost"],
  ["verdant","pyra"],["pyra","tide"],["tide","sky"],
  ["sky","umbra"],["umbra","frost"],["frost","verdant"]
].map(route => Object.freeze(route)));

const MAP_LAYOUT = Object.freeze({
  aether:{x:50,y:16,landmark:"Solspire, the Concordance capital",icon:"✧"},
  verdant:{x:50,y:43,landmark:"Sylvaris, the Heartwood sanctuary",icon:"❧"},
  pyra:{x:76,y:58,landmark:"Cindervault, the living forge",icon:"♨"},
  tide:{x:76,y:29,landmark:"Nerathis, the pearl harbour",icon:"≈"},
  sky:{x:25,y:28,landmark:"Aurelion, the sky citadel",icon:"⚡"},
  umbra:{x:20,y:61,landmark:"Noctharrow, the Veil archive",icon:"☾"},
  frost:{x:50,y:82,landmark:"Glaciera, the northern watch",icon:"❄"}
});

export function buildV2MapState(rank, explorationRows = [], bases = []) {
  const currentRank = Math.max(1,Math.min(60,Math.floor(Number(rank)||1)));
  const records = new Map((Array.isArray(explorationRows)?explorationRows:[]).map(row=>[String(row.realm_id),row]));
  const baseByRealm = new Map((Array.isArray(bases)?bases:[]).map(base=>[String(base.realm_id),String(base.tier)]));
  const realms = V2_REALM_GATES.map(realm => {
    const record = records.get(realm.id);
    const layout = MAP_LAYOUT[realm.id];
    const unlocked = currentRank >= realm.minRank;
    const discovered = Boolean(record);
    const current = Boolean(Number(record?.is_current));
    return Object.freeze({
      ...realm,
      ...layout,
      unlocked,
      discovered,
      current,
      visitCount: Math.max(0,Number(record?.visit_count)||0),
      firstDiscoveredAt: record?.first_discovered_at ?? null,
      lastVisitedAt: record?.last_visited_at ?? null,
      outpostTier: baseByRealm.get(realm.id) || null,
      travelAvailable: unlocked && !current
    });
  });
  const currentRealm = realms.find(realm=>realm.current)?.id || realms.find(realm=>realm.unlocked)?.id || "aether";
  return Object.freeze({
    currentRealm,
    rank:currentRank,
    realms:Object.freeze(realms),
    routes:V2_MAP_ROUTES,
    discoveredCount:realms.filter(realm=>realm.discovered).length,
    unlockedCount:realms.filter(realm=>realm.unlocked).length
  });
}

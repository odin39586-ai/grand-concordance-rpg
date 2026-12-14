// Authored patrol combat profiles. The Durable Object owns movement and damage.
export const V2_MISSION_ENEMY_PROFILES = Object.freeze({
  "aether-01": Object.freeze({ id: "aether-01-patrol", name: "Oathbound Page", style: "melee", healthScale: 1, moveSpeed: 0.0022, attackRange: 0.055, damage: 8, cooldownMs: 1950 }),
  "aether-02": Object.freeze({ id: "aether-02-patrol", name: "Standard-Breaker", style: "charge", healthScale: 1.12, moveSpeed: 0.0032, attackRange: 0.06, damage: 10, cooldownMs: 1750 }),
  "aether-03": Object.freeze({ id: "aether-03-patrol", name: "Censure Adept", style: "ranged", healthScale: 0.92, moveSpeed: 0.0018, attackRange: 0.115, damage: 9, cooldownMs: 2200 }),
  "verdant-01": Object.freeze({ id: "verdant-01-patrol", name: "Briar Stalker", style: "skirmish", healthScale: 0.9, moveSpeed: 0.0038, attackRange: 0.052, damage: 9, cooldownMs: 1550 }),
  "verdant-02": Object.freeze({ id: "verdant-02-patrol", name: "Memory Double", style: "feint", healthScale: 1, moveSpeed: 0.0028, attackRange: 0.065, damage: 10, cooldownMs: 1800 }),
  "verdant-03": Object.freeze({ id: "verdant-03-patrol", name: "Canopy Bulwark", style: "heavy", healthScale: 1.28, moveSpeed: 0.0016, attackRange: 0.06, damage: 13, cooldownMs: 2350 }),
  "pyra-01": Object.freeze({ id: "pyra-01-patrol", name: "Cinder Runner", style: "skirmish", healthScale: 1.04, moveSpeed: 0.0035, attackRange: 0.055, damage: 11, cooldownMs: 1650 }),
  "pyra-02": Object.freeze({ id: "pyra-02-patrol", name: "Forge Sentry", style: "heavy", healthScale: 1.3, moveSpeed: 0.0017, attackRange: 0.062, damage: 14, cooldownMs: 2300 }),
  "pyra-03": Object.freeze({ id: "pyra-03-patrol", name: "Magma Channeler", style: "ranged", healthScale: 1.12, moveSpeed: 0.0019, attackRange: 0.12, damage: 13, cooldownMs: 2050 }),
  "tide-01": Object.freeze({ id: "tide-01-patrol", name: "Undertow Raider", style: "charge", healthScale: 1.08, moveSpeed: 0.0031, attackRange: 0.07, damage: 12, cooldownMs: 1750 }),
  "tide-02": Object.freeze({ id: "tide-02-patrol", name: "Choir Cantor", style: "ranged", healthScale: 1, moveSpeed: 0.0018, attackRange: 0.125, damage: 12, cooldownMs: 2150 }),
  "tide-03": Object.freeze({ id: "tide-03-patrol", name: "Trench Lurker", style: "skirmish", healthScale: 1.16, moveSpeed: 0.0039, attackRange: 0.06, damage: 14, cooldownMs: 1500 }),
  "sky-01": Object.freeze({ id: "sky-01-patrol", name: "Gale Harrier", style: "skirmish", healthScale: 0.9, moveSpeed: 0.0042, attackRange: 0.055, damage: 11, cooldownMs: 1450 }),
  "sky-02": Object.freeze({ id: "sky-02-patrol", name: "Cloudwing Diver", style: "charge", healthScale: 1.08, moveSpeed: 0.0036, attackRange: 0.07, damage: 13, cooldownMs: 1650 }),
  "sky-03": Object.freeze({ id: "sky-03-patrol", name: "Storm Arbalist", style: "ranged", healthScale: 1.15, moveSpeed: 0.0017, attackRange: 0.135, damage: 15, cooldownMs: 2250 }),
  "umbra-01": Object.freeze({ id: "umbra-01-patrol", name: "Coldflame Shade", style: "feint", healthScale: 1.02, moveSpeed: 0.003, attackRange: 0.07, damage: 13, cooldownMs: 1700 }),
  "umbra-02": Object.freeze({ id: "umbra-02-patrol", name: "Prism Watcher", style: "ranged", healthScale: 1.12, moveSpeed: 0.0018, attackRange: 0.13, damage: 14, cooldownMs: 2150 }),
  "umbra-03": Object.freeze({ id: "umbra-03-patrol", name: "Mirror Reaver", style: "skirmish", healthScale: 1.2, moveSpeed: 0.0037, attackRange: 0.06, damage: 15, cooldownMs: 1500 }),
  "frost-01": Object.freeze({ id: "frost-01-patrol", name: "Rime Colossus", style: "heavy", healthScale: 1.25, moveSpeed: 0.0015, attackRange: 0.065, damage: 15, cooldownMs: 2400 }),
  "frost-02": Object.freeze({ id: "frost-02-patrol", name: "Lattice Sentinel", style: "melee", healthScale: 1.18, moveSpeed: 0.0024, attackRange: 0.06, damage: 14, cooldownMs: 1900 }),
  "frost-03": Object.freeze({ id: "frost-03-patrol", name: "Titanwake Herald", style: "charge", healthScale: 1.35, moveSpeed: 0.0028, attackRange: 0.075, damage: 17, cooldownMs: 2050 })
});

export function getV2MissionEnemyProfile(missionId) {
  return V2_MISSION_ENEMY_PROFILES[String(missionId)] || null;
}

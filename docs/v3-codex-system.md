# Version 3 Codex and Campaign Expansion

Status: contract and rule-engine slice on `v3-expansion-foundations`. This is not yet connected to authenticated Worker events, persistent D1 records, or the in-game Codex UI.

## Official campaign tiers

1. The Awakening — Easy (`awakening`)
2. The Reckoning — Medium (`reckoning`)
3. The Cataclysm — Hard (`cataclysm`)
4. The Extinction War — Extreme (`extinction-war`)
5. The Eternal Concord — final game difficulty (`eternal-concord`)

Eight faction/branch routes across five tiers produce 40 distinct campaigns. Every route must have its own authored story signature, chapters, required main quests, finale, and Seven Realms coverage. Difficulty unlocks only after the previous tier's main story and finale are complete. Rebirth eligibility requires the main playthrough, all required main quests, and the Eternal Concord finale.

## Grand Concordance Codex

The Codex is intended as a game-wide, discovery-driven knowledge system, not a static help page.

- Discovery event vocabulary includes obtaining, using, equipping, gathering, crafting, recipe discovery, enemy encounters/defeats, material analysis, location discovery, observed status effects, companion recruitment/evolution, quest completion, and lore observation.
- Entries are categorized by items, materials, recipes, enemies, locations, characters, companions, status effects, factions, branches, lore, quests, professions, and mechanics.
- Knowledge progresses through rumour, identified, understood, and mastered. The client receives only the description stages the playthrough has earned.
- A Codex entry is unlocked only by a matching game event and target. Repeated discoveries update the record rather than creating duplicate entries.
- Progress records are keyed by playthrough and entry, preserving separate knowledge across rebirth playthroughs.
- Recipe experimentation returns a full recipe only when ingredient identities and quantities, station, realm, and profession rank match. Partial attempts may return clue categories (missing ingredient combination, wrong station, regional method, profession knowledge, or quantity) without exposing the exact formula.
- Undiscovered entries can be represented as mysteries without exposing hidden descriptions.

## Required integration work still ahead

1. Add D1 tables for Codex entry definitions, per-playthrough discovery progress, discovery event audit/idempotency, and recipe experimentation clues.
2. Add authenticated Worker APIs that record trusted server-side game events. Client-submitted events must not be able to award discoveries or fabricate item ownership.
3. Connect item inventory, equipment, gathering, crafting, enemy, companion, quest, exploration, and lore systems to those events.
4. Build the in-game Codex UI with category browsing, search, filters, unknown-entry silhouettes, staged descriptions, and completion tracking.
5. Add tests for replay protection, duplicate events, ownership validation, account reset/deletion, rebirth isolation, and concurrent discoveries.
6. Author the actual entries and recipe clue paths; validators alone are not game content.

No production database, production Worker, GitHub Pages backup, merge, or deployment is changed by this slice.

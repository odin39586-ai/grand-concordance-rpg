# Version 3 Development Roadmap

Status: planning baseline for the remaining Version 3 work. Phases are not considered complete merely because a design or prototype exists; completion requires the acceptance evidence stated below. Development occurs on separate development branches. No production merge or deployment is authorized by this document.

## Completed foundations (previously verified)
- Phases 1–7: prior V1/V2 foundations and retained systems.
- Phase 8: crafting, professions, and resource economy.
- Phase 9: companion and banner foundations.
- Phase 10: guilds and leadership.
- Phase 11: PvP and competitive foundations.
- Phase 12: Seven Realms and persistent-world foundations.
- Phase 13: seasonal content and event foundations.

These entries preserve prior project records; they do not imply that every later expansion requirement is finished.

## Remaining phases

### Phase 14 — Production 3D Character Development
**Status: BLOCKED / NOT COMPLETE.**
- Produce 38 distinct, production-quality character lineage models.
- Deliver appropriate lineage-specific meshes, anatomy, silhouettes, materials, and PBR textures.
- Deliver production rigs and verify the seven required animations: idle, move, attack, dodge, hit, cast, and gather.
- Deliver four review views (front, side, back, three-quarter) per lineage.
- Deliver compatible weapon, armor, and gathering-tool equipment meshes/attachment points.
- Optimize and visually review each asset in-game or in a representative real-time viewer.
- Update the manifest only when actual assets exist and pass validation.
**Acceptance:** all 38 lineages have valid referenced GLB/GLTF assets, rigs, required animations, materials, renders, and equipment; strict validation passes; visual review is recorded. Procedural blockouts and preview landmarks do not satisfy this gate.

### Phase 15 — 3D World and Environment Development
- Build the Seven Realms as connected, navigable 3D environments.
- Add terrain, settlements, interiors, landmarks, weather, lighting, environmental audio, and realm-specific details.
- Add traversal, collision, streaming/LOD, and performance budgets.
**Acceptance:** all seven realms can be traversed in the target runtime with tested collision, transitions, and performance.

### Phase 16 — Combat and Battle System
- Complete real-time player movement, targeting, attacks, abilities, dodging, hit reactions, enemy AI, bosses, and encounter logic.
- Connect strategic party battles and companion effects to the shared combat rules without replacing the player character.
- Implement buffs, debuffs, damage-over-time, control, healing, shields, and support effects.
**Acceptance:** repeatable combat encounters pass automated rule tests and hands-on playtests.

### Phase 17 — Complete Item Catalogue
- Author 5,400 items across the approved 27 categories (200 per category).
- Preserve the seven rarity levels and the approved per-category rarity distribution.
- Implement compatibility, equipment restrictions, durability, repairs, enchantments, binding, upgrades, set bonuses, trading, sorting, and storage.
**Acceptance:** catalogue data validates, all items have usable definitions, and inventory/equipment actions work end-to-end.

### Phase 18 — Crafting, Professions, and Recipe Discovery
- Expand existing crafting and profession systems rather than duplicating them.
- Author at least 400 usable recipes across crafting, cooking, brewing, alchemy, refining, and utility.
- Add experimentation and ingredient/station/region/profession clues.
**Acceptance:** recipes can be discovered, crafted, consumed or equipped as appropriate, and persist correctly.

### Phase 19 — Grand Concordance Codex
- Connect server-validated discoveries to items, materials, recipes, enemies, locations, characters, companions, status effects, factions, branches, lore, quests, professions, and mechanics.
- Implement Rumour, Identified, Understood, and Mastered knowledge stages.
- Preserve per-playthrough discoveries, discovery history, recipe clues, search, categories, and unknown-entry mysteries.
**Acceptance:** authenticated gameplay events unlock the correct entries; replay protection, ownership validation, and rebirth isolation pass tests; the UI reads real saved records.

### Phase 20 — Recruitable Character Roster and Recruitment Economy
- Author 100 recruitable Light characters and 100 recruitable Dark characters, with the approved rarity counts and move counts.
- Preserve the rule that 7★ characters are obtainable **only** from an active temporary Master Banner. No mission, fragment, crafting, boss, guild, PvP, permanent banner, or direct gameplay reward may grant a 7★ character.
- Keep 7★ exclusive equipment and other designated 7★ banner items restricted to temporary banners as well.
- Implement permanent Classic Recruitment (1★–3★), permanent Supreme Recruitment (3★–6★, with the 100th pull guaranteeing a random 6★), and temporary Master Recruitment (3★–7★).
- Implement Recruitment Seals, Supreme Seals, Master Seals, Character Echoes for eligible non-7★ recruitment, activity rewards, faction-specific pools, and rotating events.
- Implement temporary banner schedules, displayed odds, featured rewards, pity milestones, featured-character guarantee, and carry-over of eligible pity progress between banners.
- Implement duplicate conversion into character-specific Awakening Cores and general materials; make character progression possible through gameplay as well.
- Connect recruitment records and character discoveries to the Grand Concordance Codex.
**Acceptance:** all 200 character records validate; faction pools cannot cross; banner time windows and odds are server-authoritative; no non-banner path can grant a 7★; pity and carry-over are deterministic and tested; duplicate conversion and Codex records persist per playthrough.

### Phase 21 — Five-Tier Campaign and Story System
- Complete 40 distinct campaigns: eight faction/branch routes across The Awakening, The Reckoning, The Cataclysm, The Extinction War, and The Eternal Concord.
- Give every route distinct chapters, quests, encounters, bosses, finales, rewards, and narrative consequences across the Seven Realms.
**Acceptance:** all 40 routes pass content validation and required progression/ending tests.

### Phase 22 — Guild, PvP, and Persistent-World Integration
- Integrate guild leadership, responsibilities, progression, PvP seasons, world events, economy, and shared-world state.
**Acceptance:** permissions, rewards, rankings, and persistence pass multiplayer and abuse-case tests.

### Phase 23 — Rebirth and Main Account Progression
- Implement the approved permanent-faction main account and up to four attached playthroughs.
- Require completion of The Eternal Concord and all required main quests before rebirth.
- Keep playthrough inventories, characters, discoveries, and progression isolated; calculate overall bragging-rights power separately from active battle power.
**Acceptance:** faction lock, promotion/demotion of main playthrough, isolation, and rebirth eligibility pass tests.

### Phase 24 — Account Security and Data Persistence
- Complete secure account/session handling, authorization, data validation, backups, reset/deletion, and recovery.
- Ensure account reset stops branch music immediately and clears sound preference.
**Acceptance:** security, persistence, reset, deletion, and recovery tests pass without losing unrelated player data.

### Phase 25 — Full Game Integration
- Connect UI, 3D runtime, accounts, campaign, combat, roster, recruitment, items, crafting, Codex, guilds, PvP, and world systems.
- Remove prototype-only paths from the player-facing release.
**Acceptance:** end-to-end playthroughs work across both factions and all branches without critical integration failures.

### Phase 26 — Final Testing, Optimization, and Release Preparation
- Run full automated tests, security checks, performance profiling, accessibility/usability review, save migration checks, and manual playtests.
- Verify the production Worker and GitHub Pages backup separately.
**Acceptance:** release checklist passes and the user explicitly approves release. No merge or deployment occurs before that approval.

## Phase tracking rules
- **Planned:** design accepted; implementation not yet verified.
- **In progress:** code/content work exists but acceptance gates remain.
- **Blocked:** required assets, access, or decisions prevent completion.
- **Complete:** every stated acceptance criterion has been verified with evidence.
- Prototype output is never labelled production-ready.

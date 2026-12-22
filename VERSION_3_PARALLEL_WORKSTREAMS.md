# Version 3 — Parallel Development Workstreams

This tracker coordinates all approved Version 3 phases (Phase 0 through Phase 16) as concurrent workstreams. It does not change the release gate: all work remains on `version-3-development`; production `main`, the production Worker and the GitHub Pages backup remain untouched until the user explicitly authorizes the combined release.

## Parallel execution model

Work proceeds in parallel across independent feature families, with integration dependencies respected:
- **Character and playable loop:** Phases 2, 3 and 4.
- **World and discovery:** Phases 5, 6 and 14.
- **Resources and construction:** Phases 7, 8, 9 and 10.
- **Collection and community:** Phases 11, 12 and 13.
- **Quality and release:** Phases 15 and 16.
- **Shared foundation:** Phase 0 supports every stream; Phase 1 is the completed first-player-journey baseline.

A feature may be coded in parallel but cannot be marked integrated until its dependencies and end-to-end tests pass. A phase status is never upgraded on the basis of documentation or a stub alone.

## Phase status

| Phase | Scope | Status | Existing foundation / next implementation focus |
|---|---|---|---|
| 0 | Project foundation, architecture and safety | In progress — readiness, backup/restore, accessibility budgets, telemetry configuration and shared schema gate implemented; Cloudflare account-monitor verification and runtime profiling remain | PR #147 provides database-backed readiness and isolated D1 backup/restore. PR #154 adds automated accessibility/source-size guardrails. PR #161 enables redacted Workers Logs (25% sampling), Traces (5% sampling) and Issues in both Wrangler configs and adds a dashboard runbook. PR #162 fixes the stale deployment schema regression test; its CI passed in run #50905882736. The development preflight and isolated deployment passed in run #50906567606, and a subsequent isolated deployment passed in #50907309089. Account-specific Cloudflare Monitors/notification destinations and runtime performance profiling still require dashboard verification. |
| 1 | Account identity, onboarding and faction entry | Original baseline complete; revised opening journey implemented, latest CI pending | Identity/onboarding, six starting branches, character/banner entry, moderation, seasonal presentation and pre-branch audio silence are verified. Automated browser coverage checks all 35 human/creature previews; Worker/D1 integration verifies registration, identity, uniqueness and reset. CI run #49888491176 passed all three jobs. |
| 2 | Character roster, lineage and personal progression | Original baseline complete; three Elven equipment kits and roster preservation added, latest CI pending | PR #97 adds server-controlled designation of up to three main characters while preserving at least one; three lineage-specific evolution stages and main-only 7-star Awakening with lineage-specific cores; individual Light/Dark character campaigns with sequential chapters and saved decisions; replay-safe relationship bonds from verified shared victories; anatomy-compatible persisted equipment loadout UI; and a personal skill tree with unique base techniques and one signature unlock for each of all 35 lineages. Character Growth and Skills screens expose these systems. GitHub CI run #49899555832 passed all three jobs (syntax/unit/migration suite, browser suite and Worker/D1 integration). Final rigged 3D meshes, GLB assets and animation-fit renders remain Phase 15 deliverables, not Phase 2 blockers. |
| 3 | Core playable world, movement and battle engine | Complete — merged and verified | Phase 3 merged to version-3-development in PR #98. Latest acceptance run #49920440520 passed all three jobs: browser onboarding, Worker/D1 integration and gathering. No production deployment. |
| 4 | Academy, campaigns, missions and rank progression | Original baseline complete; Academy report cards and evaluation extension implemented, latest CI pending | Academy, campaign gates, movement/combat telemetry, rank ladder, promotion exams, endgame contracts and both Rank 47 specialist paths are integrated. Eclipse Directorate and Concordant Vanguard Corps lore/UI are implemented. Latest full preflight/development deployment #50698307313 passed, including browser, Worker/D1, build, remote migrations and live health. Optional in-game review is deferred; production remains untouched. |
| 5 | Seven Realms exploration, secrets and archaeology | Complete — merged, automated checks passed, isolated development deployment and health check verified | PR #106 is merged to `version-3-development` as `f1cbde15bdb880428e32143bd22864f61cf05994`. Adds 14 hidden sites (two per realm), server-graded clues with hidden answer keys, current-realm and completed-mission proof, persistent replay-safe excavation records, one-time world-skill/material rewards, persistent field camps with resource-guarded upgrades, adjacent-realm route planning and the player-facing Field Journal. Post-merge CI run #50388729972 passed all three jobs. Isolated deployment run #50402853094 applied migration 0043, verified Phase 5 tables, deployed `gc-rpg-dev` and passed the health check. Optional in-game visual review is deferred to the user and does not block phase completion. Production `main`, production Worker/D1 and GitHub Pages remain untouched. |
| 6 | Shared-world simulation and realm consequences | Complete — merged, automated checks passed, isolated development deployment and health check verified | PR #108 merged to `version-3-development` as `824d5aadb314f57d598bb132d21d3f359b5e1d53`. Migration 0044 applied successfully to isolated `gc-rpg-dev-db`; persistent Seven Realms state and influence, bounded offline simulation, four mission-backed operations, resource costs, Light/Dark influence and realm control states, operation ledger and Shared World board are included. Post-merge CI run #50670428304 passed all three jobs (browser onboarding, Worker/D1 integration and gathering). Isolated deployment run #50670428253 passed preflight, local D1 integration, build, remote migration, deployment and live `/api/health` check. Cloudflare development Worker `gc-rpg-dev` version `979e0ea1-7dc7-47b0-8b81-c3dfcacf5bd2`. User-requested in-game visual/gameplay smoke checks are deferred to the user's own later review and are not blockers. Production `main`, production `gc-rpg`, production D1 and GitHub Pages remain untouched. |
| 7 | Active resource gathering and tool progression | Complete — merged, automated checks passed, isolated development deployment and health check verified | PR #109 merged to `version-3-development` as `fb8f89a8bb128c81b2bca054a9b4e4c0ee949558`. Adds the player-facing Gathering & Tools tab; 44 resource sites across all Seven Realms with 1–7-star rarity gates and Common through Special material grades; shared regenerating node ecology; server-atomic stock reservation with per-player cooldown protection; five starter tool families including Skinning Knife; account-owned materials; rarity-based upgrades; durability and repairs; and replay-safe operations. Unit, migration, real Worker/D1 gathering-to-upgrade/repair integration and browser checks passed. Deployment preflight run #50671983493 and post-merge Version 3 checks run #50671983488 both succeeded. Migration 0045 applied to isolated `gc-rpg-dev-db`; all Phase 4–7 tables verified; `gc-rpg-dev` deployed and live health check passed. Cloudflare development Worker version `3ad93e0a-6925-4edb-b40e-09ac506193c7`. PR #110 corrected deployment-preflight regression assertions and merged as `8c1c9de542066444e5d294c8911481acd418d74c`. Optional in-game visual/gameplay review is deferred to the user and is not a phase blocker. Production `main`, production `gc-rpg`, production D1 and GitHub Pages remain untouched. |
| 8 | Crafting, professions and resource economy | Core systems merged and deployed; marketplace/refining replay and multi-input transaction guards merged and verified in latest development deployment | PR #111 merged as 8f43de8478c8c137c8486725f64651570880e4da. Adds eight realm-specific crafting stations, sixteen profession recipes, eight grade-aware refining chains and an escrow-backed player market. Isolated deployment #50674670823 applied migration 0046, verified Phase 8 tables, deployed gc-rpg-dev and passed health. PR #186 merged as f8d743855e0aee3f3fb2d25b2d082efa037d2a93; it adds atomic market request-key guards, replay recovery, exact multi-input refining row-count gates and regression coverage. Its gathering, browser and Worker/D1 jobs passed in run #50939290563; the latest family-specific Blender build #50937345755 already validated the unchanged asset pipeline. Subsequent banner/replay hardening was included in the successful full development preflight and isolated deployment #50941449527. Production main, production Worker/D1 and GitHub Pages remain untouched. |
| 9 | Command posts, housing, farms and settlements | Complete — merged, automated checks passed, isolated development deployment and health check verified | PR #114 merged to `version-3-development` as `faf38ef0d9d66cec8e02bfd325410cabcadb8ce7`. Adds five persistent homestead modules with rank/resource-gated construction and upgrades; six placeable decorations with bounded coordinates, a 20-placement cap and saved multi-plot layout previews; eight visually distinct Light/Dark command-post blueprints with construction and five-level upgrades; and four module-gated daily services (Quartermaster, Training Hall, Infirmary and Trade Office) with once-per-UTC-day claims. Migration 0047 and full migration-stack, catalogue, ownership and browser checks passed. Pre-merge CI #50675396685 and post-merge checks #50675667584 passed all three jobs. Isolated deployment #50675667669 applied migration 0047, deployed `gc-rpg-dev` and passed the live health check. Cloudflare development Worker version `c6990e9b-3c99-44e8-8a69-77692d2e2b7f`. Optional in-game review is deferred to the user. Production `main`, production Worker/D1 and GitHub Pages remain untouched. |
| 10 | Fleets, vehicles, mounts and transportation | Complete — merged, automated checks passed, isolated development deployment and health check verified | PR #123 merged as `9ef4f78d3fac5296858d3b52e88dd15b9054d4f7`; PRs #124 and #125 corrected deployment preflight coverage and are merged. Migration 0055 creates a persistent account-owned mount collection. A player earns one realm-guardian mount per completed seasonal spectacle after contributing to the guardian defeat and claiming the event reward. The Hangar exposes collected mounts and eligible claim actions. Mounts are strictly cosmetic: zero travel-speed, combat or progression bonuses. Version 3 unit, browser, Worker/D1 integration and full development preflight passed; migration 0055 and all Phase 4–15 tables were applied/verified in isolated `gc-rpg-dev-db`. Development Worker `gc-rpg-dev` deployed successfully and live `/api/health` passed. Worker version `2fffae29-20cb-4179-915c-d962523240e0`. Production `main`, `gc-rpg`, production D1 and Pages remain untouched. |
| 11 | Companions, collection banners and item advancement | Core collection and companion progression merged; banner roll/exchange replay and concurrent pity hardening merged and verified in development CI | PR #151 adds the Companions & Banners screen and support slots 2/3 while preserving the main character. PR #156 enforces Supreme 3-5-star normal odds and a random eligible six-star guarantee on pull 100. PR #163 adds mission-backed companion training, levels capped at 100 and three Essence-funded evolution stages; migration 0062 and player-facing controls are included. PR #188 adds migration 0065 to persist banner ID context, rejects request-key reuse across banner/tier/category or exchange amount, guards concurrent duplicate pulls/exchanges, and compare-and-swaps pity so simultaneous pulls cannot use stale counters. Its complete Version 3 checks passed in run #50941449572; the merged head was included in isolated deployment #50941449527, which also passed the live health check. Classic remains 1-3 stars; Master remains 3-7 with release-gated seven-star rewards. Remaining: final economy balance and production 3D showcases for limited items. |
| 12 | Guilds, social systems and community responsibilities | Core treasury/workshop request-context safeguards merged and CI-verified; broader economy/load audit remains | PR #152 adds persisted 24-hour guild XP/workshop XP bonuses with a 50% aggregate cap. PR #160 makes direct joins and invitation acceptance recheck level-based capacity atomically and adds treasury abuse tests for self-approval, duplicate approvals, approval thresholds, insufficient funds and requester-only payout. PR #166 corrects workshop contribution history to persist the actual bonus-adjusted XP and adds a capped-bonus regression test; all three required CI jobs passed in run #50907545168. PR #180 atomically guards contribution request replay, verifies current guild membership at the Gold debit boundary and only awards XP when a new contribution insert succeeds; all three required CI jobs passed in run #50932717113 and is merged. PR #179 closes treasury membership/approval time-of-check gaps, recomputes approval counts from the authoritative table, records approvers from the settlement-time ledger and rejects underfunded withdrawals atomically; all four required project CI jobs passed in run #50934341551 and the PR is merged as `7b776dacbd54d95fc8e62e611831ee0fdf6581f5`. The separate Cloudflare Workers Builds integration check failed and is not counted as a deployment. PR #190 rebases the workshop request-context validation and concurrent replay recovery plus treasury request-key amount binding onto the latest development head. An additional cross-account replay regression test was added. All four required Version 3 CI jobs passed in run #50947117216; PR #190 was squash-merged as `a31f5219d5b7d5ad7c20300d70239c99ca02e67d`. Remaining: complete cross-system treasury/workshop abuse and economy-load audit. |
| 13 | Optional PvP, faction warfare and tournaments | Complete for the approved formats — weekly Guild Territory League and competitive balance audit merged and tested | PR #157 adds weekly guild standings based only on verified territory-war victories, with guild membership snapshotted at victory time. PR #165 fixes strict same-rating-band matchmaking and adds 10,000 adversarial stat-normalization checks plus standard/world-event party validation; all three required CI jobs passed in run #50906786963. Existing opt-in arena and eight-player Concordance Cup remain intact. No additional team format has been approved for this release. |
| 14 | Seasonal events, world spectacles and ongoing content | Complete — replay-safe activities and eleven annual event windows merged and tested | PR #155 adds scouting, ward reinforcement and supply-delivery activities to named spectacles, with active-event, current-realm and verified guardian-victory checks plus one-time account-bound rewards. PR #164 adds Winter Starfall Vigil, Springtide Awakening, Sunfire Games and Lanterns of the Veiled, expanding the annual calendar to eleven distinct events with separate missions, guardians, UTC windows and rewards. All three required CI jobs passed in run #50906977789. |
| 15 | Procedural prototype pipeline merged and CI-generated; final production art remains outstanding; anatomy refinement awaits rebase and review | PR #177 merged as `ea3e3baec62be1e61301dc810ef2a84cabaa2df9`. The free Blender pipeline generates 38 lineage-specific GLB prototype packages (5 legacy human variants, 3 elven starter archetypes and 30 magical creature lineages), with weighted armatures, seven named animation tracks, PBR maps and four review renders per lineage. Hosted builds #50923997212 and #50932718777 succeeded; the latest family-specific build #50937345755 also generated, validated and uploaded the 27.4 MB review bundle. PR #184 merged as `40b6593ef8cb560dae105ea18db5fc6520f70387` with eight anatomy families, including distinct dragon/quadruped forelegs and hindlegs, serpentine coils, aquatic fins, and spirit/winged rigs. PR #181 adds human head cores, species-specific Kitsune/Fox tails, antlers/horns/stingers, and anatomy landmark validation; its Blender CI build passed (#50933136630), but the PR is now behind the active branch and conflicts, so it is not merged. A clean rebase is required before integration. These remain low-poly technical prototypes, not individually sculpted/approved production art; production-ready count stays 0/38 until anatomy, equipment attachments, deformation, animation and visual polish pass the art gates. Fal's connected account has no free 3D generation balance, so Blender is the no-credit workaround. |
| 16 | In progress — previous preflight/deployment passed; latest onboarding, roster and asset changes have not yet received a fresh full CI/deployment run | PR #169 merged and isolated deployment #50932718739 passed syntax, unit/regression, browser, Worker/D1, backup/restore, migrations, schema, health/readiness and private-path probes; /.git/config, /.git/HEAD and /.wrangler/cache/cf.json returned HTTP 404. PR #183 and PR #184 merged, fixing the published banner fixture and family-specific 3D rig pipeline. PR #186 merged as f8d743855e0aee3f3fb2d25b2d082efa037d2a93. PR #188 corrected the rank-2 refining fixture and added banner roll/exchange context and pity concurrency safeguards. Full checks passed in [run #50941449572](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50941449572). The merged `version-3-development` head `e2689f6fbb3ac6057e07823ec97613b0b950f3ab` then passed isolated deployment [#50941449527](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50941449527): syntax, unit/regression, browser journeys, Worker/D1 integration, build, pre-migration backup and restore rehearsal, migrations, Phase 4–15 table verification, `gc-rpg-dev` deployment, live health and private-path 404 checks. Remaining: Cloudflare account-level monitors/notification destinations, cross-system security/economy/load audit, runtime profiling, rollback rehearsal and release notes. Production release still requires explicit user authorization. |

## Shared acceptance gates

Every stream must include:
1. Server-authoritative ownership, permissions, progression, rewards and costs.
2. Versioned D1 migrations that preserve existing Version 2 accounts and saves.
3. Unit and Worker/D1 integration tests; browser tests for player-facing flows.
4. Idempotency/replay protection for actions that grant or spend resources.
5. Keyboard, touch and controller behavior where relevant; reduced-motion and readable feedback.
6. Explicit status labels: Planned, In progress, Implemented, Tested, Integrated, Released.

## Current verified baseline

- Branch: `version-3-development`.
- Phase 1 automated acceptance gate: passed in CI run [#49888491176](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49888491176). All three jobs passed: browser onboarding (including all six starter archetypes), Worker/D1 registration and reset integration, and gathering/syntax regression. Phase 1 is complete on `version-3-development`.
- Phase 2 acceptance gate: PR [#97](https://github.com/odin39586-ai/grand-concordance-rpg/pull/97), CI run [#49899555832](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49899555832), all three GitHub Actions jobs passed. The separate Cloudflare Workers Builds integration check reported failure; it is not counted as a deployment, and production remains unchanged.

- Progression API slice: `worker/src/v3-progression-api.js` exposes server-derived world rank, selected campaign/branch, branch progress and Light/Dark specialist-offer state/acceptance. The Eclipse Directorate lore is returned with the Dark specialist commission.
- Skill-point awards now include server-verified Academy graduation and first-clear mission milestones, using unique claim records and separate personal/world wallets. The mission reward settlement path creates persistent after-action reports in `v3_battle_reports`; the existing authenticated history endpoint retrieves them. Current reports contain mission/realm/campaign/branch, objectives, rewards and duration; per-action combat telemetry, injuries, equipment durability and companion changes still need integration.
- Species equipment foundation: `worker/src/v3-equipment.js` defines anatomy/rig families, attachment points and 38 lineage-specific kits (5 legacy human variants + 3 elven archetypes + 30 magical creature lineages). PR [#35](https://github.com/odin39586-ai/grand-concordance-rpg/pull/35) is merged into `version-3-development`; per-character equipment inventory/loadouts, lineage starter kits and server-side fit/ownership validation are present. Final GLB meshes, turntable renders and animation-fit evidence remain outstanding.
- 3D art deliverables specified in `docs/V3_3D_CHARACTER_EQUIPMENT_ART_MANIFEST.md`: five human variants, thirty magical creature lineages, and species-specific weapons, armor and gathering tools. Final 3D meshes/renders are not yet produced; Version 3's approved target is a full 3D fantasy RPG; the current client still needs the production 3D world, rigs, animation and integration.
- Dark specialist branch naming is resolved: Eclipse Directorate is the canonical Dark specialist commission, with a dedicated lore profile, doctrine, headquarters, insignia and motto.
- Full character animation coverage remains part of Phase 15 quality work.

- Latest fully completed Phase 1 acceptance CI: [#49888491176](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49888491176) — all three jobs passed: `v3-gathering`, `v3-worker-d1-integration` and `v3-browser-onboarding`.
- The equipment implementation and migration 0024 are merged. Automated tests validate lineage-specific fit and the complete migration stack; final 3D art assets are still production work.
- Draft incoming synchronization PR [#34](https://github.com/odin39586-ai/grand-concordance-rpg/pull/34) proposes syncing the four newer `main` commits into `version-3-development`; it does not target production and remains unmerged pending review.
- No Version 3 deployment or production merge is authorized.


## Newly approved progression requirements

- Every character lineage has unique base moves and a personal skill tree. Unlockable moves must respect lineage, anatomy, role and prerequisites; dragons do not receive human weapon techniques as their default kit.
- A separate World Skill Tree develops exploration, realm restoration, settlement building, trade and Concordance-wide progression. Track personal and world skill points separately.
- Award skill points for server-verified milestones: Academy/story chapters, first-clear quests and bosses, realm discoveries and hidden-site puzzles, profession milestones, companion bonds, settlement projects and realm restoration. Claims must be idempotent. Repeating the same battle cannot farm skill points indefinitely; practice/mastery and bounded diminishing material rewards can remain. Avoid punitive daily hard locks; pace progress through meaningful content, prerequisites and reasonable costs.
- Every completed battle produces an after-action report: outcome/duration, party/enemies, XP and rank progress, skill points, currency/materials/loot, companions encountered/recruited and relationship changes, discoveries/codex clues, objectives/bonus conditions, performance metrics, injuries/status effects, equipment durability, unlocks/achievements, realm consequences and next leads. The server calculates rewards and report contents from authoritative battle settlement.
- Rules are in `worker/src/v3-skills.js`; persistence is in `worker/migrations/0023_v3_skills_and_battle_reports.sql`; authenticated endpoints are in `worker/src/v3-skills-api.js`. Academy and first-quest milestone award integration and mission-clear report creation are implemented on the development branch. Still required: additional verified milestone sources (boss, discovery, profession, bonds, settlement/restoration), full battle telemetry, report UI, balance pass and cross-system end-to-end verification.


## Newly approved strategic battle and character typing requirements

- Battles must require preparation and tactical decisions rather than a simple attack loop. Enemies have roles (bulwark, striker, flanker, controller, disruptor, marksman and support), coordinated tactics, readable telegraphs, boss phases, battlefield hazards and counterplay.
- Easy/Medium/Hard combat profiles change telegraph windows, coordination, adaptation, focus-fire and combo/phase complexity. Enemy base-stat multiplier remains 1.0 in all three profiles; difficulty is not a health/damage sponge.
- The custom Concordance typing wheel has ten original non-elemental disciplines: Bastion, Hunt, Veil, Echo, Oracle, Rift, Crown, Wyrd, Concord and Hollow. Each type has two matchup advantages and two vulnerabilities. Characters may have a primary type and optional secondary type; dual-type effectiveness is multiplicative with safe bounds.
- Typing should eventually influence attacks, defensive mitigation, status effects, companion synergy and enemy telegraphs. Players should be able to inspect enemy types and plan party composition, equipment and moves before major encounters.
- Current integration: `worker/src/v3-affinities.js` assigns authored primary/secondary non-elemental types by species family and `/api/v3/skills` returns the type profile and matchup chart. Authenticated V3 world sessions receive server-derived types; live player attacks and incoming enemy/boss damage apply bounded matchup multipliers. `worker/src/v3-tactics.js` supplies Easy/Medium/Hard profiles, role-based encounter briefs and counterplay options; co-op mission state carries the brief and the field HUD displays difficulty warnings and counterplay. Still required: richer role-specific enemy AI, coordinated combo execution, player-facing type/formation planning screens, status-effect synergy and complete combat telemetry.

## Current development snapshot — 15 December 2026

- Automated Section 1 onboarding/browser checks passed in run #49674036281; complete animation polish remains open.
- Mission clear rewards now create persistent after-action reports and first-clear skill-point claims. Academy graduation awards its own one-time personal skill point.
- The custom Concordance typing system is connected to authenticated V3 world combat, with lineage-derived player types and typed enemy/guardian defenses. Tactical encounter briefs and difficulty-aware telegraphs are integrated into the shared field flow.
- Species-specific equipment inventory/loadout persistence is merged into `version-3-development` through PR #35. Each character receives a lineage-specific starter kit and server validation rejects incompatible equipment.
- Other sections remain in progress. The 3D asset manifest exists, but actual 3D meshes, rigs, textures and rendered equipment showcases have not been produced.
- No production merge or deployment has occurred.

## Development update — 15 December 2026 (continued)

- Character equipment inventory/loadout PR [#35](https://github.com/odin39586-ai/grand-concordance-rpg/pull/35) passed all three CI jobs and was squash-merged into `version-3-development` as `e833b933673995459d0bd7b9234ee1e99f5bbdb8`. This integrates per-character persisted inventory, signature weapon/armor/tool starter kits and server-side anatomy/lineage/ownership validation. Equipment acquisition through crafting, gathering and mission rewards remains outstanding.
- New exploration work is on `version-3-exploration-api`, proposed for development only. It adds authenticated `GET/POST /api/v3/exploration`, a Seven Realms codex response, and discovery claims requiring both a current visit to the matching realm and a server-recorded completed mission in that realm. Client-supplied proof strings are ignored; hidden evidence is not returned by the codex.
- A successful first discovery grants one world-skill point through the existing unique milestone claim ledger. The award is tied to the persistent codex record and is protected against duplicate claims.
- Added pure tests for Seven Realms coverage, correct-realm/mission evidence and codex output, plus Worker integration coverage that checks the default Aether visit and rejects forged discovery evidence. The branch is awaiting CI; do not mark this stream tested or integrated until the workflow passes and the PR is merged.
- Production `main`, the production Worker and GitHub Pages backup remain unchanged. No production deployment has been authorized.


## Development update — 15 December 2026 (continued)

- Shared-world simulation API work is on `version-3-shared-world-api`, awaiting CI. It adds an authenticated Seven Realms state read and a server-authoritative contribution route.
- A player can contribute only by referencing a mission already claimed on their account in the current realm. The server applies a fixed, bounded effect (morale +1, stability +1, threat -1); client-supplied metrics or amounts are ignored.
- Contribution IDs are deterministic per player/mission and stored in `v3_realm_action_claims`; shared state updates and simulation log records are written in a D1 batch. Replays cannot grant another contribution.
- Shared realm reads apply capped six-hour offline drift and persist only at hourly boundaries to avoid needless version churn. No client can directly set realm control or metrics.
- This is a backend integration slice; a visible world map/status UI, faction control objectives, settlement consequences and full simulation scheduling remain outstanding.


## Development update — 15 December 2026 (continued)

- Crafting integration was rebased onto the latest development base after the shared-world API merge. The original draft PR #37 is superseded by the current branch.
- Added 114 lineage-specific masterwork items (weapon, armor and tool for each of 38 lineages), three authenticated crafting recipes, server-checked materials and profession rank, per-character inventory acquisition, profession XP and replay protection.
- CI includes catalogue compatibility tests and a real Worker/D1 gathering-to-crafting flow with replay and duplicate ownership checks.
- The Founder Command Room browser test fixture closes the unrelated character-creation overlay before navigating to staff tools, isolating moderation coverage from onboarding behavior.


## Development update — 15 December 2026 (continued)

- Character evolution/awakening implementation rebased onto the latest development base after crafting integration.
- Migration 0025 persists per-character unique material claims, evolution-stage claims and Awakening claims.
- Authenticated progression reads initialize and return role, rarity, evolution stage, materials and next-stage requirements. Material claims require a claimed mission and server-generated guardian victory report.
- Three evolution stages consume exact seal and realm-essence costs through conditional D1 batch statements. Awakening is limited to 7-star main characters after all stages, with a unique awakening core and the Frost final guardian mission.
- Dedicated evolution questlines and rarity advancement remain outstanding; current proof uses existing guardian mission reports.


## Development update — 15 December 2026 (continued)

- Housing/farming API work rebased onto the latest development branch after character evolution integration.
- Adds authenticated plot state and claim endpoints with server-derived current realm and rank gates, one plot per player per realm, and unique per-player plot instance IDs.
- Farm collection applies a 24-hour production cap, credits produce into gathering materials and uses optimistic timestamp checks to prevent duplicate collection.
- This backend slice does not yet include construction, decor, crops, upgrades, storage expansion or social visits.


## Development checkpoint — 16 December 2026

- PR #46 (housing plot state/claims and farm collection) is now merged into `version-3-development` after all three CI jobs passed.
- The earlier guild-management PR #47 was superseded by merged PR #49, which integrated guild directory, founding/joining/leaving, rank appointments and duty delegation.
- The earlier transport PR #48 was superseded and closed after its functionality was integrated and expanded on `version-3-development`: branch-authorized vehicle ownership, rank/resource gates, travel routes, ETA settlement and cosmetic-only mount flags are present. Vehicle repair, crew operations, route events and mount collections remain.
- Production `main`, the production Worker and GitHub Pages backup remain untouched. Version 3 is not yet a release candidate.


## Development update — 16 December 2026 (continued)

- Guild management API rebased onto the latest development branch after housing integration.
- Adds authenticated guild directory, founding, joining, leaving, membership details, rank appointments and duty delegation.
- Founders receive Guild Warden authority and cannot leave or lose the founder position before leadership transfer exists.
- Officer and enlisted appointments are constrained by the existing rank hierarchy and position caps. Duties use server-side delegation checks and a 30-day due-date limit.
- Migration 0026 enforces one active guild membership per player at the database level.
- Guild treasury read/deposit/withdrawal approvals, leadership transfer and guild progression foundations are integrated. Remaining guild work includes invitations, alliances, workshops, richer social messaging and full duty/economy balancing.



## Development update — Guild treasury integration slice (16 December 2026)

- Guild management PR #49 was merged into `version-3-development` after the three CI jobs passed on its verified head.
- Rebased the treasury implementation onto the resulting development branch as `version-3-guild-treasury-integrated` to avoid a stacked PR with a stale base.
- Added migration 0027 for player gold wallets, withdrawal requests and distinct officer approvals; added authenticated treasury read/deposit/request/approve routes and CI syntax/integration/migration coverage.
- Large withdrawals (1,000 gold or more) require two different officers. A requester cannot approve their own request. Deposits use conditional balance updates and completed transfers are recorded in the existing guild treasury audit log.
- Treasury backend operations are integrated with the Guilds & Alliances screen. Gold-earning loops, richer guild rewards and economy balancing remain; this is not yet a finished guild economy.
- Production `main`, the production Worker and GitHub Pages backup remain untouched.


## Development update — Guild leadership transfer (16 December 2026)

- Added a Guild Warden-only leadership transfer endpoint to an existing guild member.
- Uses a conditional D1 batch to update the guild founder record, incoming Warden rank and outgoing Guild Archon rank together.
- Added an integration scenario that registers a second player, joins them to the guild, transfers leadership and verifies the resulting ranks.
- Guild progression/rewards, warfare and full social UI remain outstanding.


## Development update — Guild progression and duty rewards (16 December 2026)

- Added migration 0028 for persistent guild experience and duty completion timestamps.
- Added server-authoritative duty completion: only the assigned member can complete a live duty, completion is one-time, and the guild receives 50 experience (25 if the deadline was missed).
- Guild level advances every 500 experience, capped at level 20. Members can receive at most three newly assigned duties per 24-hour window to limit reward farming.
- Added D1 migration checks and unit coverage for XP awards and replay protection.
- Guild level reward catalogue, guild UI, warfare and a full member activity/contribution system remain outstanding.


## Development update — Transport ownership rebased after guild progression (16 December 2026)

- Rebased the transport ownership API onto the latest development branch after guild progression merged.
- Adds authenticated branch-specific vehicle state and rank/resource-gated ownership claims; Concordant Vanguard access is tied to accepted specialist status.
- Mounts remain cosmetic-only. Unit and Worker integration coverage verify branch-specific blueprint visibility and rank restrictions.
- Vehicle travel/navigation, damage/repair, mount collection and player-facing UI remain outstanding.


## Development update — Role-aware strategic enemy AI (rebased 16 December 2026)

- Reapplied the tested enemy-role implementation on the latest development head, retaining the newer transport integration.
- Strikers prioritize low-health players; flankers seek isolated targets; disruptors prioritize guarded targets; marksmen pressure distant targets; controllers seek clustered groups.
- Support units heal nearby wounded allies; bulwarks protect nearby enemies; role-specific movement and guard interactions are applied server-side.
- The previous implementation passed all three CI jobs, including browser onboarding and Worker/D1 integration. This rebased branch requires its own fresh CI run before merge.
- Coordinated combo telegraphs/execution, battlefield control zones, formation planning UI and additional authored boss phases remain outstanding.


## Development update — Seven Realms authored guardian encounters (16 December 2026)

- Added a distinct named guardian encounter for each of the Seven Realms, with three authored phases, phase-specific move sets, readable mechanics and multiple counterplay choices.
- Integrated phase/move selection into the server-authoritative WorldRoom boss telegraph and damage flow. Difficulty changes warning windows and tactical complexity, not enemy health inflation.
- Added unit coverage for all seven encounter definitions and WorldRoom telegraph integration.
- Fixed an unrelated stale browser regression assertion: the V2 browser test attempted to assert a revive command without first placing a downed ally in range. Revival remains covered by the dedicated WorldRoom test `a nearby party member can revive a downed commander`.
- Fresh full CI is required on this rebased branch before merge.


## Development update — Phase 3 playable-world completion pass (16 December 2026)

- Added a browser Gamepad API adapter for the top-down world: left-stick and D-pad movement, sprint, attack, interaction, signature ability, tonic, guard, dodge and revive. Analog deadzones and edge-triggered actions prevent held buttons from repeatedly firing; disconnects clear prior button state.
- Wired controller input into the existing movement/combat loop without replacing keyboard or touch input.
- Added server-side mission party limits: four commanders for standard missions and six only when the active mission is a designated, active shared-world event. Connection admission and mission-start admission both enforce the cap.
- Added unit coverage for controller mapping and mission party limits. These changes are on `version-3-phase-3-completion`; they are not merged yet.
- Phase 3 remains in progress until full success/failure/extraction/recovery/report flows and active-character party validation pass integrated browser and Worker tests. No production deployment.

 
## Development update — Phase 3 tactical squad and mission lifecycle integration (16 December 2026)

- Added worker/src/v3-turn-battle.js, a server-authoritative turn engine with role-based initiative, stable turn order, target validation, normal strikes, signature abilities, cooldowns, guard, evade, rally, healing, cleansing, revival, buffs, debuffs, poison/burning ticks and readable enemy telegraphs. Enemy support units can heal; controller/disruptor effects create counterable pressure.
- Integrated the turn engine into the WorldRoom. It initializes from the authenticated mission roster, accepts only the current connected commander's turn, synchronizes party/enemy/guardian health back to the shared field and pauses the real-time guardian loop while Tactical Squad mode is active.
- Added a responsive in-field Tactical Squad panel with lineup/turn order, target selection, status effects, cooldowns and action controls. Existing keyboard/touch/controller strike, signature, guard, dodge and revive inputs route into the turn engine while tactical mode is active.
- Added server-verified main/companion role metadata. A party mission cannot start without at least one designated main character. Companion-only parties are rejected.
- Completed mission outcomes: victory stores the participating active-character roster, extraction timestamp, and reward summary; defeat stores a no-reward report, restores the party at the field camp after a full wipe, and the reward API rejects victory claims for defeated missions.
- Added tests for turn order, target validation, abilities/cooldowns, buffs/debuffs, status effects, guard/evade, healing/cleanse/revive, victory/defeat, WorldRoom integration, party rules, and browser Tactical Squad controls.
- Latest code is on version-3-phase-3-completion and PR #98. Phase 3 is not marked complete until the fresh browser and Worker/D1 CI jobs pass on the latest commit and the PR is merged into version-3-development. No production deployment.


## Phase 4 development update — Academy foundation (16 December 2026)

- Added ten ordered Academy lessons covering Seven Realms history, movement, interactions, combat, mission objectives, loot, species-compatible equipment, healing/recovery, gathering tools, and party coordination/reporting.
- Added a five-scenario final practical exam. A score of at least four correct answers is required; failed attempts may be repeated.
- Added authenticated `/api/v3/academy` and `/api/v3/academy/answer` endpoints, per-account progress persistence, optimistic step validation, replay-safe request IDs, and idempotent XP award claims.
- Academy answers are validated on the Worker. Correct-answer keys are not included in the lesson or exam state returned to the browser.
- Added D1 migration `0036_v3_academy_progress.sql` (kept sequential after Phase 3's `0035_v3_mission_room_binding.sql`), automated API tests, and a dedicated responsive Academy screen.
- Phase 4 remains in progress: the Academy currently uses interactive tactical scenario decisions; practical movement/combat/gathering tasks still need direct integration with the playable field. Campaign chapters, difficulty-specific narrative, branch exams and full rank-award rules remain outstanding.
- Phase 3 is still awaiting successful full acceptance CI and merge. Phase 4 work is on `version-3-phase-4-development`, stacked on the Phase 3 completion branch. No production deployment.

- Follow-up campaign work: authored distinct Light/Dark stories for each of the Seven Realms, six branch operation mandates, difficulty-specific tactical briefings, and a Campaign Chronicle API/screen that derives chapter progress from verified mission claims. Verified campaign mission rewards now add branch XP and advance branch rank through the server's unique mission-claim settlement. Added campaign API/content tests.

- Rank and branch promotion follow-up: added one-time resource reward claims at World Ranks 10 through 100; campaign and Academy XP now increases branch XP without automatically bypassing branch certification. Six distinct Light/Dark ordinary branch exam banks are server-graded, require 4/5, and only a passing exam advances branch rank. Career now displays the 100-rank ladder, milestone reward claims and eligible branch exam questions.
- Added browser coverage for Academy, Campaign Chronicle, the 100-rank ladder and branch exam submission. Phase 4 remains in progress until all new checks pass and the remaining playable-field Academy/campaign integration is complete.

- Phase 3 release gate completed: PR #98 merged into `version-3-development` as commit `541f8d7955a404d9579e32f78b88997a60bceab6` after browser acceptance, Worker/D1 integration and gathering checks all passed in CI run #49920440520. Production `main`, the live Worker and GitHub Pages backup were not changed.

- Academy practical-proof update: the Worker now gates selected lessons on real account records: verified realm mission claims, three mission completions, recovered world resources, acquired character equipment, a successful gathering harvest and a completed field mission report. These proofs are checked server-side before lesson XP is awarded. Direct movement-specific telemetry and additional fully playable Academy field missions remain to be built.

- Branch promotion reward update: passing each ordinary branch's server-graded examination now advances its branch rank and atomically grants a branch-specific material bundle. Light and Dark branch bundles differ by doctrine; XP alone cannot raise branch rank.

- Specialist progression update: the Light-campaign Rank 47 Concordant Vanguard Corps offer now exposes a five-question server-graded qualification exam; at least four correct answers are required before the offer can be accepted. Failed exams leave the offer open for another attempt, while existing expiry/decline locking remains account-scoped. The Dark specialist identity and its separate path remain deliberately unassigned pending approved design.
- Campaign integration update: live WorldRoom missions now carry the selected Light/Dark realm chapter briefing, branch operation order and rank-tier difficulty briefing into the playable field HUD. The WorldRoom now accepts the full 100-rank world rank for gate evaluation.


## Phase 4 development update — Academy, campaign and rank progression (17 December 2026)

- Phase 3 was confirmed complete: PR #98 merged to `version-3-development`; final CI run 49920440520 passed browser onboarding, Worker/D1 integration and gathering validation.
- Continued PR #101 on `version-3-phase-4-final`; no production branch or deployment changes.
- Fixed the campaign briefing integration test to begin from an idle shared field rather than inheriting an already active mission from the common test fixture.
- Fixed the browser branch-exam assertion to scope the five ordinary branch questions separately from the five specialist questions.
- Added migration 0038 for persistent branch-exam attempts, records pass/fail score and timestamp, and exposes the latest ten attempts in the Career screen.
- Added server-authoritative movement telemetry (steps, distance, sprint seconds and moving seconds) to WorldRoom party mission reports; added bounds validation in the battle-summary builder and tests for telemetry capture.
- Fresh Phase 4 browser, Worker/D1 and gathering CI must pass on the latest commit before PR #101 can merge. Remaining design-dependent item: Dark specialist branch identity is intentionally not invented without approval.


## Phase 4 follow-up — campaign gates and telemetry (17 December 2026)

- Added side-specific campaign mission claims in migration 0039. The Campaign Chronicle reads only the selected campaign's claim ledger; Light progress cannot unlock Dark chapters and vice versa.
- WorldRoom enforces sequential mission claims for selected V3 campaign identities. Each operation requires the preceding operation; the first mission in a new realm requires the previous realm's final operation. Legacy V2 room sessions without a selected V3 campaign identity are not subjected to these new gates.
- Authored campaign objectives are attached to the active mission, advance as verified field stages are completed, and are displayed in the field HUD. The Chronicle reports each realm's lock reason and next operation.
- Tactical party action events are retained in mission reports and summarized as damage dealt, damage received, healing and action count. Event types and fields are allowlisted and bounded before persistence.
- Fresh CI after these final additions is pending; no merge or production deployment until the latest required checks pass.


## Phase 4 endgame progression update — 17 December 2026

- Added daily Frontier Rotation (two different realm operations), daily Guardian's Last Stand (a realm's twentieth operation), and weekly Seven Realms Expedition (five completed operations). Contracts unlock at World Rank 61.
- Claims are verified against completed account-owned mission attempts, cannot be replayed within the same period, and award both World XP and the selected branch's XP. Added migration 0040 and Career UI claim controls.
- Endgame contract API tests cover rank gating, eligibility, attempt validation, one-time claims and XP settlement. Latest full CI for this addition is pending.


## Phase 4 solo movement and difficulty integration (17 December 2026)

- Added migration 0041 and an authenticated movement-intent endpoint for solo mission attempts. The server normalizes direction, clamps movement time/speed, calculates position delta, distance, sprint seconds and moving seconds, and rejects inactive attempts or forged direction values.
- The 2D field sends movement input at a bounded cadence only when no co-op room socket is active. Solo movement summaries are attached to the account's completed battle report.
- The Academy movement lesson now requires a report containing server-verified movement evidence.
- Added four distinct campaign difficulty arcs and Endgame scaling for tactical and real-time enemies/guardians; Endgame has faster telegraphs, stronger coordination, more complex phases, and increased durability/damage beyond Hard.
- Latest fresh acceptance after these changes remains pending; merge is blocked until browser, Worker/D1 and gathering checks all pass.

## Phase 4 update — solo combat evidence and Academy practical validation (17 December 2026)

- Added migration 0042 for account-scoped solo combat action records, with a per-attempt index, constrained action vocabulary and replay-safe event IDs.
- Added authenticated combat telemetry. It accepts only an active mission attempt owned by the session, rejects unknown actions, rate-limits repeat actions, and records server timestamps. It does not accept client-supplied damage or hit totals.
- Connected solo field attacks that hit, signature abilities, guard, evade and successful field-supply use to the telemetry endpoint.
- Added accepted solo action counts to after-action reports, clearly distinguished from server-authoritative tactical party event logs.
- The Academy combat lesson now requires at least two recorded strikes and one defensive action. Added tests for replay protection, action allowlisting, rate limits, ownership/active-attempt checks, migration constraints and the Academy field-proof gate.
- Phase 4 remains open until the newest browser, Worker/D1 and gathering jobs pass and the Dark specialist branch has an approved distinct name/doctrine for its rank-47 offer and specialist exam. No production deployment.

## Phase 4 specialist completion update — 18 December 2026

- Approved the Dark specialist identity as **Eclipse Directorate**, an intelligence-led force focused on covert operations, strategic interdiction, precision disruption and counter-guardian tactics.
- Implemented the Eclipse Directorate rank ladder, server-graded five-question specialist exam (4/5 pass mark), Rank 47 Dark specialist offer/acceptance path, and branch-specific promotion rewards.
- Added tests for the Dark specialist rank ladder, exam secrecy and grading, Rank 47 offer/acceptance, and rejection of mismatched specialist offers.
- PR [#103](https://github.com/odin39586-ai/grand-concordance-rpg/pull/103) was squash-merged into `version-3-development` as `228ccb286bfccaf77e55d027f36dfbfda39cc6d7` after all three required CI jobs passed in run [#50236686779](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50236686779): gathering/syntax, browser onboarding, and Worker/D1 integration.
- The Cloudflare Rollout History reports a Ready version (`e77b003e`) according to the user. The supplied SHA `d85914d49ebae05029011b23658c17cdf07373b8` does not match PR #103's head SHA or the merge commit; its relationship to the Cloudflare version is not yet established. Confirm the deployed service/Worker name and preview URL, then smoke-test the preview before marking the Cloudflare development-environment gate complete.
- Production `main`, the production `gc-rpg` Worker, D1 data, and GitHub Pages backup remain untouched. Phase 5 remains on hold until Phase 4's preview verification is complete.


## Phase 4 verification and Phase 5 start — 18 December 2026

- Phase 4's latest isolated Version 3 development deployment workflow [#50375622099](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50375622099) completed successfully from `version-3-development` at commit `51ae5cc93cde07e139c8363320bda276a5b93402`.
- The preflight passed syntax, Version 3 unit/regression, browser journey, local Worker/D1 integration and dry-run build checks. The deployment job applied migrations 0014–0042 to the separate `gc-rpg-dev-db`, verified all eight Phase 4 tables, deployed the isolated `gc-rpg-dev` Worker and passed its live `/api/health` check. Production `main`, production `gc-rpg`, production D1 and GitHub Pages backup were not changed.
- Phase 5 work begins on `version-3-phase-5-development`, branched from the verified Version 3 development line.
- Initial Phase 5 implementation adds 14 hidden archaeology sites (two per realm), clue/puzzle validation that keeps answers out of field responses, realm-adjacency route planning, persistent archaeology records, one-time world-skill/material rewards and persistent field-camp establishment/upgrades. Migration 0043 adds the archaeology and field-camp tables.
- The player-facing Field Journal tab now presents current-realm clues, puzzle answer entry, excavation status, field-camp controls and authored route connections.
- Unit and API tests cover seven-realm site coverage, hidden answer keys, normalized puzzle validation, current-realm and mission proof, replay-safe reward settlement, route adjacency, and field-camp establishment/upgrades. The existing `test:v3:exploration` command now includes both new archaeology test files.
- CI and isolated preview deployment/acceptance remain pending; this slice is not yet marked tested or integrated.


## Phase 5 integration checkpoint — 18 December 2026

- PR [#106](https://github.com/odin39586-ai/grand-concordance-rpg/pull/106) was squash-merged into `version-3-development` as `f1cbde15bdb880428e32143bd22864f61cf05994`. The PR-branch push and pull-request CI runs [#50385856411](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50385856411) and [#50385862278](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50385862278) completed successfully across gathering/syntax and exploration tests, browser onboarding, and Worker/D1 migration/integration.
- Phase 5 includes migration `0043_v3_archaeology_and_field_camps.sql`, 14 hidden sites across all Seven Realms, secret server-side puzzle answers, mission-backed excavation proof, persistent replay-safe records and rewards, field camps and upgrades, realm adjacency routes, and the Field Journal UI.
- The Phase 5 PR also adds a push-triggered isolated development deployment configuration, but GitHub only automatically triggers workflows that are present on the default branch. The Version 3 development deploy workflow currently exists on `version-3-development`, not production `main`; no production workflow change was made.
- Post-merge Version 3 development CI run [#50388729972](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50388729972) passed all three jobs. The isolated development deployment run [#50402853094](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50402853094) applied migration 0043, verified `v3_archaeology_records` and `v3_field_camps`, deployed `gc-rpg-dev` and passed the live health check (Cloudflare version `c75ce2db-82b4-47f0-9b4a-72a48e6bc265`). Per the user's decision, optional in-game visual/gameplay smoke checks are deferred to the user's own later review and are not Phase 5 completion blockers. Phase 5 is therefore marked complete on the development branch. Production `main`, production `gc-rpg`, production D1 and GitHub Pages backup remain untouched.


## Phase 6 development update — 18 December 2026

- Created the isolated branch `version-3-phase-6-development` from the current `version-3-development` baseline. No production branch, Worker, D1 database or GitHub Pages deployment is targeted.
- Added migration `0044_v3_shared_realm_simulation.sql`: durable realm-state and simulation-log tables, campaign influence totals, an idempotent per-player operation ledger, indexes and initial state for all Seven Realms.
- Expanded the simulation model with four bounded operation profiles: supply convoy, defensive deployment, realm restoration and reconnaissance. Each profile defines material costs, metric effects and campaign influence. Offline catch-up remains capped at six hours and metric values remain clamped.
- Added server-side operation settlement. A player must have a verified current-realm mission claim and a Light/Dark campaign identity. Costs are deducted from the server resource ledger; duplicate mission/operation claims are rejected; shared metrics, influence, control and the simulation log are updated from the same operation.
- Added influence thresholds for neutral, contested, Light-controlled and Dark-controlled realm states. Control does not flip on a single small contribution.
- Added a player-facing Shared World tab with all Seven Realms' conditions, Light/Dark influence, current control and a mission-backed operation form.
- Added automated coverage for offline catch-up bounds, all operation effects/costs, influence thresholds, migration idempotency, seven-realm seeding, unique operation claims and account-deletion cascades.
- Full CI and isolated development deployment have not yet run on this Phase 6 branch. Phase 6 remains in progress until those checks pass and the implementation is merged/deployed to `gc-rpg-dev`. User-requested in-game checks are deferred and are not phase completion blockers.


## Phase 6 completion record — 20 December 2026

- PR [#108](https://github.com/odin39586-ai/grand-concordance-rpg/pull/108) merged as `824d5aadb314f57d598bb132d21d3f359b5e1d53`.
- Post-merge Version 3 checks [#50670428304](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50670428304) passed: `v3-browser-onboarding`, `v3-worker-d1-integration` and `v3-gathering`.
- Isolated development deployment [#50670428253](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50670428253) passed all preflight and deployment steps. Migration `0044_v3_shared_realm_simulation.sql` applied to `gc-rpg-dev-db`; `gc-rpg-dev` deployed and its live health endpoint returned `{"ok":true}`. Cloudflare version `979e0ea1-7dc7-47b0-8b81-c3dfcacf5bd2`.
- Phase 6 is complete on `version-3-development`. Optional player-facing in-game smoke review is deferred at the user's request. Production `main`, production Worker/D1 and GitHub Pages backup remain untouched.


## Phase 7 completion record — 20 December 2026

- Feature PR [#109](https://github.com/odin39586-ai/grand-concordance-rpg/pull/109) merged as `fb8f89a8bb128c81b2bca054a9b4e4c0ee949558`; pre-merge CI [#50671418211](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50671418211) passed all three jobs.
- Deployment-preflight regression PR [#110](https://github.com/odin39586-ai/grand-concordance-rpg/pull/110) updated the Phase 4–7 D1 table assertions and merged as `8c1c9de542066444e5d294c8911481acd418d74c`.
- Post-merge Version 3 checks [#50671983488](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50671983488) passed all three jobs: gathering, Worker/D1 integration and browser onboarding.
- Isolated development deployment [#50671983493](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50671983493) passed preflight, syntax, regression, browser, local Worker/D1 integration, dry-run build, Cloudflare configuration, remote D1 migration 0045, all Phase 4–7 table checks, deployment and live `/api/health` verification. The health check returned `{"ok":true}`. Cloudflare version: `3ad93e0a-6925-4edb-b40e-09ac506193c7`.
- Phase 7 is complete on `version-3-development`. Optional in-game visual/gameplay smoke checks are deferred at the user's request. Production `main`, production Worker/D1 and GitHub Pages backup remain untouched.


## Phase 8 completion record — 20 December 2026

- PR [#111](https://github.com/odin39586-ai/grand-concordance-rpg/pull/111) merged into `version-3-development` as `8f43de8478c8c137c8486725f64651570880e4da`.
- Pre-merge acceptance CI [#50674336751](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50674336751) passed all three jobs: `v3-gathering`, `v3-worker-d1-integration` and `v3-browser-onboarding`.
- Post-merge Version 3 checks [#50674670815](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50674670815) passed all three jobs.
- Isolated deployment [#50674670823](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50674670823) passed preflight, local Worker/D1 integration, build, remote migration, Phase 8 table verification, deployment and live `/api/health` check. Migration `0046_v3_crafting_economy.sql` applied to `gc-rpg-dev-db`; all four Phase 8 tables verified. Cloudflare development Worker version `62713a2c-6817-4c5d-8c18-807298c64edf`.
- Phase 8 is complete on `version-3-development`. Optional in-game review is deferred at the user's request. Production `main`, production Worker/D1 and GitHub Pages backup remain untouched.


## Phase 9 completion record — 20 December 2026

- PR [#114](https://github.com/odin39586-ai/grand-concordance-rpg/pull/114) merged into `version-3-development` as `faf38ef0d9d66cec8e02bfd325410cabcadb8ce7`.
- Pre-merge Version 3 CI [#50675396685](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50675396685) passed all three jobs, including settlement catalogue/migration validation, Worker/D1 integration and browser onboarding.
- Post-merge Version 3 checks [#50675667584](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50675667584) passed all three jobs.
- Isolated deployment [#50675667669](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50675667669) passed preflight, local Worker/D1 integration, build, remote migration application, deployment and live `/api/health` check. Migration `0047_v3_settlements_and_command_posts.sql` was applied to `gc-rpg-dev-db`. Cloudflare development Worker version `c6990e9b-3c99-44e8-8a69-77692d2e2b7f`.
- Phase 9 is complete on `version-3-development`. Optional in-game review is deferred at the user's request. Production `main`, production Worker/D1 and GitHub Pages backup remain untouched.


## Phase 4 specialist lore and player-facing integration — 20 December 2026

- Canonical Dark specialist branch: **Eclipse Directorate**, headquartered at **The Obsidian Citadel**. Insignia: a black sun encircled by a thin silver eclipse ring. Motto: **“Where light ends, our vigilance begins.”**
- Doctrine: shadow reconnaissance, counterintelligence, battlefield disruption, forbidden-knowledge containment and precision operations.
- History: formed after an invasion exposed hidden fractures in the Concordance; scouts, cipher-keepers and field commanders created an independent commission to detect and contain threats before they endanger the Seven Realms. It is a protective force, not an evil faction, and its secrecy is governed by oversight.
- The Light specialist commission is also documented as the Concordant Vanguard Corps, headquartered at the Argent Spire, with distinct doctrine and history.
- The authenticated progression response now returns the selected specialist's lore. Career UI renders its headquarters, insignia, motto, history and doctrine and dynamically labels the selected specialist examination.
- Added unit and browser regression coverage for the Eclipse Directorate commission. Phase 4 remains pending until the current CI run passes; no production deployment.


## Latest integrated development checkpoint — 21 December 2026, after PRs #147–149

- PR #147 merged the database-backed readiness probe, separate liveness/readiness semantics, guild-duty acceptance tests and development D1 backup/restore automation.
- PR #148 merged seven annual named spectacle windows, covering Aether, Verdant, Tide, Pyra, Sky, Umbra and Frost with distinct guardian identities and verified realm missions.
- PR #149 merged fixed-budget competitive loadouts: power, defence and speed now normalize to 120 total stat points, and speed affects server-side evasion resolution.
- PR #147–149 pull-request CI passed all three required jobs: gathering/unit/migration checks, Worker/D1 integration and real-browser onboarding.
- Development deployment run #50703732680 passed full preflight, remote D1 backup export, isolated local restore rehearsal, backup artifact retention, remote migrations, Phase 4–15 table verification, gc-rpg-dev deployment and liveness/readiness verification. This deployment corresponds to the PR #147 checkpoint; deployment for the later PR #148/#149 final branch head is still queued/running and must pass before the latest head is reported as deployed.
- Production main, production gc-rpg, production D1 and GitHub Pages remain untouched.
- Phase 15 production-quality GLB/glTF meshes, lineage-specific rigs, PBR equipment models and complete animation/audio package remain outstanding. Procedural preview geometry is not counted as production assets.
- Version 3 is not marked 100% complete or released. Phase 0's remaining architecture/observability/accessibility/performance audit, Phase 11/12/13/14 final content and balance work, Phase 15 production assets and Phase 16 latest-head integration/release verification remain open.

## Latest integrated development checkpoint — 21 December 2026

- PR #127 merged the guild leadership-cap and invitation-response fixes. PR #128 merged the persistent three-phase realm-invasion lifecycle and realm-restoration effects. PR #136 merged the seasonal starter-banner rotation publisher. PR #139 merged guild activity tracking, inactivity succession and leadership-history auditing (migration 0058). PR #140 removed a superseded banner test file that referenced a replaced helper.
- Version 3 development checks #50698307277 passed all three jobs: v3-gathering, v3-worker-d1-integration and v3-browser-onboarding.
- Isolated development deployment #50698307313 passed preflight, JavaScript syntax, unit/regression tests, browser journeys, local Worker/D1 integration and build. It applied the development D1 migrations, verified the Phase 4–15 table set, deployed gc-rpg-dev and passed the live /api/health check.
- The current development branch is verified and deployed to the isolated gc-rpg-dev Worker. Production main, production gc-rpg, production D1 and GitHub Pages remain untouched.
- Version 3 is not marked 100% complete or released. Phase 0, remaining Phase 11/12/13/14 acceptance items, production-quality Phase 15 3D assets and Phase 16 release-readiness work remain open.

## Latest integrated development checkpoint — 21 December 2026, after PRs #162–166

- PR #162 merged the Phase 0 deployment schema-test correction as `094abe21c12467328962a0de30f87669c3b33cab`; the updated deployment regression checks passed in run #50905882736.
- PR #163 merged companion training and evolution as `b466ded7c0cfa9ee55d4eeee4fac715ab2833f40`. It adds migration 0062, verified-mission training claims, 75 XP per companion per eligible mission, level progression capped at 100, and three rank/rarity/Essence-gated evolution stages. Its latest three-job CI run #50907068996 passed.
- PR #164 merged the eleven-event annual seasonal calendar as `da0dd157311e18a115ff3e0cf4c37abee86f6f02`; its three-job CI run #50906977789 passed.
- PR #165 merged the competitive matchmaking fix and 10,000-case normalization audit as `13a5416bf132cf9f9c0ca4de3e341e2aff20443a`; its three-job CI run #50906786963 passed.
- PR #166 merged the workshop bonus-accounting correction as `b6e646d075488319cdba2e46d71e4f051534a83d`; its three-job CI run #50907545168 passed.
- Development-head CI #50907581011 passed all three jobs on the preceding head. The latest merged head `b6e646d0` has CI run #50908048232 and isolated deployment run #50908048281 pending at this checkpoint.
- Production `main`, the production `gc-rpg` Worker/D1 database and GitHub Pages backup remain untouched.
- Phase 15 remains a real release blocker: the manifest now tracks 38 lineages and records 0/38 production-ready packages. Procedural previews are not accepted as final GLB meshes, rigs, PBR materials, renders and animations.


## Latest integrated development checkpoint — 21 December 2026, after PR #168

- PR #168 merged into `version-3-development` as `83bfc61be55b0391d38aef542e2214f1bb9e4ca7`. It adds a regression test proving insufficient personal Gold cannot create a guild workshop contribution or award guild workshop XP; the test checks the successful-debit guard and downstream contribution existence guard.
- PR #168 required CI run [#50908348501](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50908348501) passed all three required jobs: gathering/syntax, Worker/D1 integration, and browser onboarding.
- The push-triggered Version 3 development CI run [#50913190829](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50913190829) is queued. The isolated development deployment run [#50913190664](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50913190664) is in progress. Do not report the new head as deployed until the run completes successfully and its live health check is verified.
- Phase 12 remains in progress: PR #168 closes the insufficient-personal-Gold reward path, but the broader cross-system treasury/workshop abuse and economy-load audit remains.
- Phase 15 remains blocked on production-quality 3D assets. Fal's connected account reported `balance_exhausted` when the first Hunyuan 3D generation was submitted; no model job was accepted and no generation credits were spent. The Meshy rigging route was separately fit-checked for a GLB humanoid input, but cannot proceed until a real mesh exists.
- Production `main`, production `gc-rpg` Worker/D1 and GitHub Pages backup remain untouched.


## Isolated development deployment verification — 21 December 2026

- Version 3 development CI run [#50913190829](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50913190829) passed all three jobs on code commit `83bfc61be55b0391d38aef542e2214f1bb9e4ca7`: `v3-gathering`, `v3-worker-d1-integration` and `v3-browser-onboarding`.
- Isolated deployment run [#50913190664](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50913190664) completed successfully. Preflight syntax, unit/regression, browser, local Worker/D1 and dry-run build checks passed; the remote development D1 backup export and local restore rehearsal passed; migrations applied; the Phase 4–15 schema gate passed; `gc-rpg-dev` deployed; and both live `/api/health` and `/api/ready` checks passed.
- The successful run targeted only `gc-rpg-dev` and `gc-rpg-dev-db`. Production `main`, production `gc-rpg` Worker/D1 and GitHub Pages backup remain untouched.
- The deployment confirms the code head at PR #168's merge commit. The documentation-only tracker commit following that code head does not change Worker code.
- Phase 12 remains in progress pending broader cross-system treasury/workshop abuse and economy-load audit. Phase 15 remains blocked: the manifest now has 0/38 production-ready lineage packages; Fal previously rejected the first generation with `balance_exhausted`, so no 3D generation job exists. Phase 0/16 account-level monitoring, performance, security, rollback and release-readiness checks remain open.


## Latest development checkpoint — 21 December 2026, after PR #177

- PR #177 merged into `version-3-development` as `ea3e3baec62be1e61301dc810ef2a84cabaa2df9`, adding the free Blender-based procedural asset pipeline and its CI validation workflow. Hosted asset build [#50923997212](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50923997212) completed successfully and retained the 35-lineage prototype package as a 30-day review artifact (27.4 MB). The artifact is prototype output only; final art remains 0/35.
- The superseded JavaScript-only prototype PR #178 was closed after review because it duplicated the richer Blender pipeline and did not add production-quality assets.
- The new development-head Version 3 checks [#50932718686](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50932718686), isolated development Worker deployment [#50932718739](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50932718739), and regenerated asset build [#50932718777](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50932718777) were still running at this checkpoint. Do not call this head deployed until the isolated deployment finishes and both live health/readiness checks pass.
- PR #179 (atomic guild treasury approval authority recheck) and PR #180 (replay- and membership-safe guild workshop contributions) remain open pending their required CI checks. Phase 12 remains open until the wider economy-abuse/load audit is complete.
- Production `main`, production `gc-rpg` Worker/D1 and GitHub Pages backup remain untouched. Version 3 is not complete or released; Phase 0 account monitoring/performance work, Phase 11 balance, Phase 12 audit, Phase 15 final 3D art/audio polish and Phase 16 release verification remain tracked.


## Guild economy safety checkpoint — 21 December 2026

- PR #180 merged into `version-3-development` as `f6e0c0f8b8626fce92b4ce0aa8a57df7a4ca8e1f`. The contribution path now guards duplicate request IDs inside the atomic debit and rechecks guild membership at the debit boundary. Its three required CI jobs passed in [run #50932717113](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50932717113). The separate Cloudflare Workers Builds integration check failed again; it is not counted as a successful deployment.
- PR #179 merged into `version-3-development` as `7b776dacbd54d95fc8e62e611831ee0fdf6581f5`. Its four project CI jobs passed in [run #50934341551](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50934341551). It rechecks membership/authority at write boundaries, recomputes approval counts from current approval rows, records the settlement-time approver list, and rejects underfunded withdrawals atomically. The separate Cloudflare Workers Builds check failed on the old `grand-concordance-rpg` production target; it is not counted as a successful deployment.
- PR #183 merged as `0e44c1221734c7e3b82ecf60ab6349f8c75e2f71`, adding the published reward pools required for summon availability. PR #184 merged as `40b6593ef8cb560dae105ea18db5fc6520f70387`, fixing the banner fixture and adding the validated family-specific rig pipeline. The latest 35-lineage artifact is [run #50937345755](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50937345755).
- PR #186 merged as f8d743855e0aee3f3fb2d25b2d082efa037d2a93, including the selected-character Character Growth test correction and marketplace/refining replay hardening.
- PR #186 merged as f8d743855e0aee3f3fb2d25b2d082efa037d2a93, including marketplace/refining transaction hardening and the selected-character Character Growth test correction.
- Development deployment [run #50939862086](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50939862086) passed syntax but failed the unit/regression suite because the multi-input refining test fixture used profession rank 1 for a rank-2 recipe. PR #187 now corrects the fixture to rank 2 while adding banner roll/exchange request-context and pity compare-and-swap safeguards.
- The PR #187 checks are rerunning against the updated branch; its migration and Worker/D1 integration passed in the previous run, while browser and Blender checks remain to be verified. The separate Cloudflare Workers Builds check failed on its grand-concordance-rpg production target and is not counted as a deployment.
- PR #188 adds banner roll/exchange request-context checks and pity compare-and-swap. Its latest run [#50940536806](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/50940536806) passed gathering; Worker/D1 integration, browser and Blender checks are in progress. The separate Cloudflare Workers Builds check failed on its grand-concordance-rpg production target and is not counted as a deployment.


## Development update — 22 December 2026

- Revised opening onboarding now persists the main character, account banner and starter companion in order. It supports three human and three elven archetypes, plus dog/cat/bird companions (including raven bird variant), and introduces a generated opposite-gender six-star story-support character with a 24-hour cooldown rule and final-boss exclusion metadata.
- Academy lesson attempts now produce graded report cards; graduation records a principal award and the final exam records a commander evaluation. These are implemented in the development branch; final browser/Worker verification remains pending.
- Login accepts email, username or account ID; five failed attempts trigger a 15-minute lockout, and staff can review unlock requests. Account reset now clears the new login lockout record.
- Added migrations 0066 and 0067 for onboarding profiles, login throttling and staff unlock requests. These require a full latest-head migration and Worker/D1 CI pass before being considered verified.
- The starter companion's chosen 5% Power/Defence/Health specialty bonus is now derived from the saved server-side onboarding profile and applied in real-time and tactical combat; tests cover damage, damage reduction and maximum health. The three Elven starter archetypes now also have distinct lineage-locked base moves and signature skills, bringing the skill-kit catalogue to 38 lineages. These changes are implemented; the latest CI run is in progress.
- The procedural Blender bundle now generates 38 prototype packages (5 legacy human variants, 3 elven starter archetypes and 30 magical creature lineages). The canonical asset manifest and strict count were aligned to 38 after the previous CI build exposed a manifest mismatch. The prototypes remain low-poly and production-ready count remains 0/38.
- A mobile browser test had a strict-selector failure because two page-level H1 elements matched. The test now targets the unique onboarding heading; it still needs a fresh CI run.
- Remaining non-secret work includes server-authoritative co-main support-character deployment and 24-hour cooldown/final-boss enforcement, production 3D environments and playable world, animation/rig/art approval, full release/security/performance audit and a clean latest-head test/deployment run.
- External service credentials are not being requested in chat. Email delivery, encrypted TOTP MFA and secure account-recovery delivery remain unverified until their required service configuration is available; do not substitute insecure in-app claims for those controls.

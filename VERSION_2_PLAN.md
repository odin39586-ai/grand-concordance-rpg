# The Grand Concordance RPG — Version 2.0 Development Record

## Confirmed creative direction — updated 2026-12-08
- Camera and gameplay: 2D top-down action RPG.
- Visual direction: detailed, atmospheric fantasy with expressive character/creature sprites, animated environments, spell effects, and readable combat telegraphs.
- Delivery: hybrid; retain the existing account, menu, profile, inventory, and progression interface while adding a 2D explorable world.
- Runtime: HTML Canvas 2D for the initial no-build game foundation; production art should use authored sprite sheets and animation state sets.
- The previous Babylon.js third-person field is archived as a reference only and is no longer loaded by the game.

## Development principles
1. Keep all Version 2 work on `version-2-development`; do not change production `main` during development.
2. Preserve the existing save key and cloud account service. New prototype progress uses a separate local key until a deliberate authenticated save schema is designed and migrated.
3. Ship vertical slices that can be run and tested before expanding content.
4. Do not claim a planned feature is complete until code and tests verify it.
5. Production deployment is a separate release gate. The Worker auto-deploy workflow is triggered by pushes to `main`, not this development branch.

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 0 | Repository, account, save, and deployment audit; isolate development branch | Repository audit and isolated branch complete; deeper account/save compatibility testing remains open |
| 1 | Canvas 2D top-down action RPG field and first explorable environment | Initial playable 2D field implemented; fresh CI/browser verification pending |
| 2 | Character creation, human and magical creature variants, player banners | Complete in development branch: 5 human variants and 30 magical creature choices have distinct original vector sprites in a 35-character atlas; live creator preview and 2D field rendering are integrated; idle/run/attack/dodge/hit pose animation states are applied to the selected character. Browser verification is running; physical-device review remains part of release testing |
| 3 | Specialties and Concordant Vanguard Corps qualification | Prototype exam flow added: practice cap 3, official cap 2, 20-question official pool, 90% threshold, hidden normal branch option; server-side validation and production integration pending |
| 4 | Branch academies and commander relationships | Branch-specific academy onboarding gate, 10 lesson checklist, 80% graduation exam, commander style/approval prototype added; full branch-specific curriculum and commander event writing pending |
| 5 | Starter equipment, inventory, and loadouts | Compatible starter gear and loadout selection prototype added; complete starter equipment screen and full item ownership/inventory integration pending |
| 6 | Equipment catalog, crafting, rarity, and power progression | Expanded outposts through level 12; server-gated level 9–12 Masterwork Forge, Aetheric Workshop, Concordant Armory and Sevenfold Foundry; 23 server-validated recipes; centralized server-side upgrade costs, hourly production and account-wide storage capacity; companion training progression. Automated coverage added; real-account economy balancing remains a release gate |
| 7 | 60 world ranks and expanded realm progression | Implemented, automated tests passed and isolated development deployment verified; real signed-in promotion reward verification and live economy balancing remain release checks |
| 8 | 2D mission framework and 140–280 unique missions | Implemented: 140 playable mission entries (20 per realm), 119 new five-node trials, 119 additional named guardians with three server-owned attacks each, full Worker/co-op allowlisting and reward definitions; 107 automated tests, all 10 Playwright browser tests, static audits and isolated development deployment passed. Real signed-in reward playtesting and final art/map polish remain release gates |
| 9 | Second and third characters | Development implementation complete: account-bound roster, Worker-enforced unlock gates and active slot, separate character identity/equipment/loadout cloud saves, four server-defined combat paths and level-gated moves, companion XP/gear integration, and a hand-authored 4-job × 4-pose SVG animation atlas. Automated checks and isolated development deployment passed; real-account cross-device and physical-device review remain release gates |
| 10 | Interactive map and three player bases | Implemented and deployed to isolated development Worker; static audit, Worker build, all 95 Node tests and all 10 Playwright browser tests passed; D1 migration/table/health checks passed. Real signed-in account and physical-device review remain |
| 11 | Branch/seasonal backgrounds, monthly events, co-op world events | Four branch backdrops now display on days 1–15 after branch selection; four seasonal backdrops replace them from day 16 through month-end. Twelve UTC monthly scenarios, server-claimed reward ladder/shop, seasonal modifiers and 10-player Durable Object co-op presence are implemented; shared live world-event state, timed event orchestration and real-account multiplayer validation remain |
| 12 | Achievements, balancing, regression testing, release candidate | Planned |

## Current 2D prototype scope
- The active menu entry opens **2D Adventure**.
- Canvas 2D top-down field with keyboard movement, sprinting, touch controls, a 2.2× scrolling world area, and a camera that follows the player.
- Seven realm selectors with different palettes, biome-specific environmental silhouettes, and a unique major landmark in each realm.
- Scout encounter and dialogue, a supply cache, three collectible realm sigils, and a completion condition.
- Real-time branch-specific combat abilities for Terrafort, Naval Defence, Aerial Defence, and Concordant Vanguard; specialty bonuses affect damage, defence, healing, and interaction range.
- Third mission in each realm spawns its named realm boss with a second, enraged combat phase and faster telegraphed attacks.
- The mission board and 2D selector now expose all 140 assignments (20 per realm). The original 21 missions retain their individually authored puzzle and guardian scripts; the additional 119 missions each have a unique five-node puzzle order, one of six supported field mechanics, a realm-specific brief/objectives and rewards, plus a named guardian with three unique attacks. All 140 guardians are registered in the Worker and co-op encounter system.
- Responsive controls and status display.
- The primary character and magical-creature variants continue to use the existing 35-design roster atlas with procedural movement/combat styling. Additional human playable characters now use a hand-authored 4-row × 4-pose job sprite sheet (Commander, Vanguard, Pathfinder, Spellkeeper; idle, run, attack and signature poses). Creature-specific hand-animated job sheets and broader production-quality creature/environment polish remain future visual work.

## Important known limitations
- The 2D field is an initial vertical slice, not seven complete maps or a complete campaign.
- Field state is currently client-side. Server-authoritative mission attempts, objective/combat event verification, anti-replay protection, and server-issued rewards remain required.
- Existing account save and Version 2 progression bridges are present, but a real signed-in cross-device save round-trip remains unverified.
- Mission rewards, crafting, equipment ownership, and combat are not yet fully server-authoritative; production enemy AI, multiplayer, and anti-cheat remain incomplete.
- The 140-mission catalog and trial proofs are integrated; the additional 119 missions still share six core field-mechanic families and use the existing realm patrol loop. They do not add 119 bespoke boss encounters or production-quality hand-animated maps.

## Release gates
- Run existing Version 1 unit/audit and Playwright regression tests.
- Add and run Version 2 prototype smoke tests.
- Verify the active game loads the 2D field without requesting the archived 3D engine.
- Verify save/authentication/profile flows are unaffected.
- Review the branch diff and open a pull request.
- Merge/deploy only after the release candidate is reviewed. Do not push this development branch to `main`.


## Initial verification record
- Clean integration branch `version-2-integration-dec-2026` was created directly from current `main`; comparison reports 14 commits ahead and zero behind.
- Draft PR #17 (`https://github.com/odin39586-ai/grand-concordance-rpg/pull/17`) contains the Version 2 foundations integrated on top of current `main`, including the latest string-led branch music and account-reset audio behavior.
- PR #17 static audit passed: JavaScript syntax, Version 1 and Version 2 static audits, and Wrangler Worker dry-run build.
- PR #17 Playwright checks passed: 10/10 tests in the Version 2 workflow and 10/10 in the Version 1 regression workflow, including the 3D field, academy onboarding, and equipment rendering.
- The equipment UI fallback defect was fixed; the latest browser run confirms the equipment icon and progression flow.
- Production `main` remains unchanged. PR #17 is still a draft and has not been merged or deployed.
- Cloudflare deployment remains blocked: the last Worker workflow failed with Cloudflare authentication error 9106 and malformed Authorization header error 6111. The GitHub `CLOUDFLARE_API_TOKEN` secret must be replaced before production deployment can succeed.


## Current Version 2 prototype additions
- Added `version2.js` as a dedicated progression module, a separate Version 2 Systems screen, and a persistent player-banner marker in the sidebar.
- Version 2 state is stored under the existing authenticated `grandConcordanceSave` object and rehydrated after cloud-save loading. The existing legacy save fields remain intact.
- Ordinary branch selection now omits the Concordant Vanguard Corps. The separate Version 2 qualification flow can enlist a player after passing its official exam.
- New branch selections require academy graduation before navigating to the other game areas. Existing saves are not forcibly reset into the new academy.
- The official Corps exam uses a 20-question pool and 90% threshold; practice uses 10 questions and a 70% prototype threshold. Practice is capped at three attempts; the official exam is capped at two.
- Academy graduation uses 10 questions and an 80% threshold. Commander temperament changes the approval penalty on a failed attempt.
- The 140-mission campaign is now integrated as playable 2D field assignments: the original 21 bespoke missions plus 119 additional realm-specific missions, each with a distinct five-node field trial and server-validated solution. The additional missions reuse six mechanic families and the existing patrol encounter loop; they are not 119 bespoke boss fights.
- Equipment entries are generated by species and category, with rarity counts and crafting material requirements. These generated entries need authored art, tested balance, and server-side grant validation before release.
- Monthly event selection is stable per calendar month, not yet coordinated by a live multiplayer server.


## Verification fixes made during continued development
- Corrected the initial mission renderer syntax issue and made the browser regression suite exercise the new mandatory academy graduation before using legacy game areas.
- Corrected the Version 2 browser test to select the character tab before editing the banner.
- Restored the academy tab automatically if a player reloads while academy graduation is still required.
- Removed accidental literal escaped-newline text from the document script section.
- The earlier 3D iteration added `world3d.js` to the deployment workflow; the 2D pivot adds `world2d.js` to syntax validation and the active page.


## Latest development iteration — authored realm campaign foundations
- Added `version2-content.js`, a structured world bible for all seven established realms: Aetherion Crown, Verdant Reach, Pyraxis Dominion, Tidemarch Expanse, Skyrend Heights, Umbral Veil, and Frostbound Marches.
- Authored three mission briefs per realm (21 total) with named acts, narrative setup, four objectives, story revelations, and resource reward definitions.
- Added distinct environmental palettes and realm identities, including capital, biome, landmark, threats, boss encounter identity, and military base.
- Added four seasonal event concepts and room/facility plans for the four military branch bases.
- The archived 3D iteration integrated a seven-realm palette selector; the active 2D renderer now uses seven realm palettes and distinct biome silhouettes.
- This is authored content and a palette-driven environment foundation, not a claim that seven fully modeled realms, all missions, or production assets are complete.


## Server-side progression and realm briefing iteration
- Added an authenticated world-state endpoint backed by dedicated D1 tables for XP, completion count, resources, mission claims and owned equipment.
- Added a server-owned allowlist of 140 realm missions with rank restrictions and fixed XP/material reward amounts. Reward claims are recorded once per account; duplicate claims are rejected.
- Added three server-owned crafting recipes. Material costs are validated and deducted server-side before equipment ownership is recorded.
- Exposed browser API bridge methods for world-state reads, authored mission reward claims and crafting.
- Added a visible realm briefing panel that presents each realm's first authored mission, story setup and four objectives.
- Important security limitation: mission reward claims are currently whitelisted and idempotent, but actual mission objective/combat completion is not yet attested by a server simulation. This must be implemented before treating rewards or combat as fully server-authoritative.
- Existing world-event room membership supports a capped group foundation, but real-time cooperative movement/combat synchronization is still a major release blocker.


## 2D direction pivot — 2026-12-08
The user changed the Version 2 target from third-person 3D to a 2D RPG. Development continues from the clean integration head on branch `version-2-2d-development`; the existing Version 1/main branch and production deployment are untouched.

### Initial 2D vertical slice
- Replaced the game navigation entry with **2D Adventure** and removed the Babylon.js CDN and 3D runtime from the active game page.
- Added `world2d.js`, a canvas-based top-down real-time field with keyboard and touch movement, sprinting, an arcane burst, proximity interactions, a scout encounter, supply cache, collectible realm sigils, enemy pursuit, telegraphed enemy wind-ups, vitality, and a field-completion condition.
- Added seven selectable realm color identities and responsive HUD/mobile controls.
- Added a 2D browser regression path and static source checks.
- The former `world3d.js` and related assets remain in the repository as archived reference material; they are not loaded by the active game.
- This is a first playable foundation, not seven finished maps or a complete campaign. Production sprite art, frame-by-frame animation, realm-specific layouts, authored mission chains, boss patterns, server-verified rewards, and online co-op remain outstanding.


## 2D environment expansion
- Added distinct environmental silhouettes for Aetherion, Pyraxis, Tidemarch, Skyrend, Umbral, and Frostbound rather than reusing a single tree set across all realms; Verdant Reach retains its woodland vegetation. These are early procedural shapes pending production sprite art.


## 2D gameplay development update — 2026-12-08
- Added selectable mission entries for each realm and a live quest journal with completed/current/future objective states.
- Added scrollable realm fields at approximately 2.2× the viewport dimensions with player-following camera behavior.
- Added unique realm landmarks and biome prop silhouettes.
- Added named bosses for each realm's third mission, with a telegraphed first phase and faster enraged second phase.
- Added four branch-specific combat styles and applied character specialty effects to damage, mitigation, regeneration, and interaction range.
- Added basic walk-cycle animation to the player and enemy silhouettes.
- The mission system is a first-pass reusable loop; it does not yet implement every individual authored objective, bespoke boss mechanics, or verified server-issued rewards.


## Realm hazards and military base progression — 2026-12-08
- Added a distinct environmental hazard/restoration mechanic per realm: Aetherion ward fields, Verdant healing springs, Pyraxis lava fissures, Tidemarch undertows, Skyrend crosswinds, Umbral shadow rifts, and Frostbound ice sheets.
- Expanded outpost cards into five unlockable facilities: Command Hall, Quartermaster Stores, Forge & Workshop, Infirmary & Barracks, and Realm Gate.
- Added passive outpost benefits to player max vitality, ability damage, damage mitigation, and recovery.
- Corrected the Version 2 atlas realm labels to match the seven realm names in the authored world registry.
- Base charters, facility levels, material deductions, and owned equipment are now stored in the authenticated server ledger. Migration of legacy local base/material/equipment data is still required, and the mission objective event names remain client-originated until server simulation is implemented.


## Server-backed progression and outposts — 2026-12-08
- Added authenticated server mission start and objective-step endpoints. Attempts are persisted in D1; the server enforces ordered stages, three collection events, minimum time between stages, and requires a completed attempt before issuing the fixed mission reward.
- Added a unique server-owned base charter per difficulty tier, rank-gated realm placement, and atomic server material deductions for level upgrades (levels 1–5).
- Added a server-owned equipment crafting panel for three fixed recipes. Crafting checks server resources and records owned equipment in D1.
- Added a server state sync for bases, materials and owned equipment; base facilities feed passive player vitality, damage, mitigation and recovery bonuses.
- Security limitation: mission step names and client-originated event claims are still supplied by the browser. The server currently validates order and timing, but does not simulate player position, combat, enemy health, or objective completion. Full authoritative simulation and anti-cheat are still required.


## Automated verification — 2026-12-08
- GitHub Actions run `48152010202` passed both jobs on commit `dd21bab2788af062322873cb129d2a7c883cf1ff`.
- Static audit passed, including JavaScript syntax checks, Worker dry-run build, Version 1 audit, and Version 2 progression/content/server audits.
- Playwright browser suite passed 10/10 tests, including the active 2D adventure and legacy Version 1 regression coverage.
- Manual device testing, production sprite art, bespoke mission objectives, full server simulation/anti-cheat, seasonal event loops, and real-time co-op remain incomplete.


## Live co-op presence foundation — 2026-12-08
- Added a Cloudflare Durable Object room with up to ten concurrent commanders, live player join/leave, normalized 2D position updates, branch identity, and attack/interaction action broadcasts.
- Added authenticated room-membership checks and single-use, 60-second connection tickets. The WebSocket route validates the browser origin before forwarding the handshake to the Durable Object.
- Connected monthly event room membership to a live co-op connection and added a player roster/leave control in the event interface.
- The 2D field sends player presence at 10 updates per second and renders allied commanders in the local realm.
- This is a live-presence/action relay foundation, not finished cooperative gameplay: enemy state, mission objectives, loot, party progression, reconnect handling, anti-cheat movement simulation, and load testing still need implementation.


## Section 7 — 60 world ranks and expanded realm progression (development update)
- Added a dedicated server-side rank progression module with exactly 60 ordered ranks and three 20-rank difficulty tiers.
- World rank is derived from the authenticated account's server-owned `v2_world_progress.xp`; client-submitted save values no longer authorize mission, outpost or companion equipment rank gates.
- Mission completion and existing server-claimed daily, weekly, seasonal and holiday XP rewards feed the same XP ledger; the rank is recalculated from the ledger on every world-state read.
- Added rank 1–60 cumulative XP thresholds, bounded rank-60 cap, tier milestones at ranks 1/21/41, and named realm campaign milestones.
- World state now returns authoritative rank, current/next threshold, XP-to-next-rank and progress percentage. The mission board synchronizes and displays this progress.
- Added unit and static-audit coverage for all 60 ranks, threshold boundaries, tier transitions, maximum rank and server-owned rank gates.
- Follow-up: run full CI/browser tests and verify promotion awards against isolated development D1. The server XP ledger remains the sole rank authority: existing ledger XP is retained; a browser-saved rank without server-verifiable XP is not converted into progression, preventing edited saves from granting arbitrary realm access. Daily/weekly, seasonal and holiday reward claims all feed the same cumulative XP ledger; final live-economy tuning remains a playtest gate.


### Section 7 promotion and realm progression implementation
- Added explicit server-returned unlock status for Aetherion Crown (rank 1), Verdant Reach (6), Pyraxis Dominion (21), Tidemarch Expanse (26), Skyrend Heights (31), Umbral Veil (36) and Frostbound Marches (41).
- Added account-bound, idempotent milestone promotion rewards at ranks 5, 10, 15, 20, 21, 25, 30, 35, 40, 41, 45, 50, 55 and 60. Resource caches, earned titles and cosmetic markers are persisted in a dedicated D1 ledger and shown in the mission board.
- Added migration 0011 and base-schema support for the promotion ledger. Repeat world-state refreshes do not re-award a previously granted milestone.
- XP thresholds were tuned against the 3,780 XP available across the 21 one-time authored missions plus repeatable daily/weekly, seasonal and holiday sources. The current cumulative curve uses `20 × step + floor(5 × step × (step − 1) / 4)`, reaching rank 6 at 600 XP, rank 21 at 3,900 XP, rank 41 at 11,800 XP and rank 60 at 23,010 XP. This lets the two starter realms support progression into the Medium tier without a multi-month daily-only grind; the rank 60 cap remains. Live-economy playtesting is still required.
- Verification is not yet complete: the latest branch commit still requires a CI/browser run and isolated development D1 migration/reward test.


### Section 7 verification result — 2026-12-13
- Latest implementation commit: `9a2546e83f9ec92c2fbce94970b2834bd6125ae6`.
- GitHub Actions run #1755 passed the static audit, Worker dry-run build, unit/regression/migration tests and full Playwright browser suite: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49167284779.
- Development deployment run #52 applied and verified the isolated D1 migration stack, confirmed the `v2_rank_rewards` table, deployed `gc-rpg-dev`, and passed the development health check: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49167284783.
- The earlier Section 6 starter crafting browser failure was fixed by aligning the Concordant Fieldblade II unlock to outpost level 2 in both the server recipe and UI; the full browser suite then passed.
- Section 7 implementation and automated/development-environment verification are complete. A real signed-in account reward progression check remains a broader release verification item; production `main`, production Worker, production D1 and GitHub Pages backup remain untouched.


## Section 8 — 140-mission realm campaign (development update)
- Preserved the original 21 individually authored missions and added 119 additional authored assignments: 17 new missions in each of the seven realms, for 20 missions per realm and 140 total.
- Each new mission has its own title, realm-specific narrative brief, act placement, four-step objective text, reveal, material/XP reward and five-node field trial.
- The extended trials use six supported field mechanics (ordered sequence, moving trail, timed pulse, conductor chain, true-shadow capture and watchfire relay). Each mission receives a unique five-node permutation; the Worker stores and validates the exact ordered solution proof.
- The server mission whitelist now includes all 140 missions. Realm rank requirements, mission attempts, ordered trial proof validation and server-issued XP/material rewards remain enforced by the Worker.
- The mission board displays all 140 entries and the 2D field creates a mission-specific script for each added assignment. The original 21 guardian boss encounters remain intact; the 119 new assignments use the existing realm patrol/field encounter loop rather than claiming 119 additional bespoke bosses.
- Rank XP pacing was raised to reflect the much larger campaign: rank 6 = 600 XP, rank 21 = 3,900 XP, rank 41 = 11,800 XP, rank 60 = 23,010 XP. Full economy balancing still requires playtesting.
- Automated test/browser verification and isolated development deployment passed; live signed-in mission reward checks and production art/accessibility/device gates remain pending.


### Section 8 verification record — 2026-12-13
- Latest verified implementation branch: `version-2-2d-development`.
- GitHub Actions run #1808 passed the static audit, Worker/static build, all 107 Node regression/contract/migration tests, and all 10 Playwright browser tests. The 2D browser test iterated all 140 missions and verified distinct mission scripts, guardians and three-move encounter sets: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49169029838.
- Development deployment run #105 applied/verified the isolated D1 migration stack, deployed `gc-rpg-dev`, and passed the development Worker health check: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49169029859.
- Production `main`, production Worker `gc-rpg`, production D1 and GitHub Pages backup remain unchanged.
- Outstanding release validation: real signed-in account testing of mission completion/reward claims, economy pacing in actual play, and the separate production-quality animated art/environment/accessibility/device review.


## Section 9 — Additional playable characters and companion progression (development implementation complete)
- Added a dedicated account-bound D1 roster (v2_character_roster) and active-slot record (v2_character_accounts), with migration 0012 and matching reference schema definitions.
- The Worker now owns roster eligibility and switching. The second playable character unlocks only after server-recorded reward claims for all 20 campaign missions in each of the seven realms (140 claims total). The third requires world rank 60 and an unlocked second character.
- Added authenticated Worker routes to read the roster, unlock eligible slots, save the primary identity, and switch the active character while storing the outgoing identity, equipment selection and loadouts. Snapshots are bounded and loadout arrays are validated; saves are debounced from the client.
- Mission rewards, companion XP/gear operations and co-op job selection now read the server-owned active slot and roster rather than trusting the browser's active-character flag.
- Added four combat paths: Commander, Vanguard, Pathfinder and Spellkeeper. Each has a distinct server combat profile and signature ability, plus four moves unlocked at character levels 1, 5, 10 and 20. Character XP levels are capped at 100; companion XP and gear remain in account-owned progression tables.
- Added a hand-authored SVG sprite atlas with four job rows and four poses per row (idle, run, attack, signature ability). The 2D renderer uses these frames for additional human playable characters; creature characters retain their species artwork and role-based procedural movement styling.
- Development sign-in and Version 2 API calls now use the isolated development Worker when opened at its development hostname, preventing a development account from being sent to the production account service.
- Added unit tests for the seven-realm unlock gate, rank-60 third-character gate, appearance validation, bounded cloud snapshots and loadout arrays; added migration and API contract coverage. Static audit, Worker build and Playwright browser checks passed; the browser suite verifies the new job atlas loads.
- Deployed to the isolated development Worker and verified its health check. Production Worker, production D1, main, and GitHub Pages backup were not changed.
- Remaining release gates: sign in with a separate development test account to verify unlock denial/eligibility, active-character switching, companion XP/gear and cross-device cloud recovery; review on physical desktop/mobile devices. These require live account/device interaction and have not been claimed as completed.


## Section 10 development update — interactive map and three bases
- Added an account-owned seven-realm exploration ledger in migration 0013. It records first discovery, last visit, visit count and the current destination; the unique-current index prevents an account from having multiple current realms.
- Added a shared seven-realm map model with named landmarks, distinct map positions, connected route lines, discovery state, rank-gated travel availability and markers for the account's outposts.
- The authenticated world-state response now returns map progress. A new authenticated travel endpoint checks the server-owned 60-rank progression before recording a destination; browser-supplied rank values are not accepted.
- Replaced the simple realm tiles in the Version 2 strategic atlas with a connected, responsive map. All seven regions remain visible, locked destinations explain their required rank, and unlocked destinations can be selected for travel. Current destination and discovery count are displayed.
- Integrated the three existing difficulty-tier charters into the map view: First Watch Outpost (Easy), Middle Realm Citadel (Medium), and High Realm Stronghold (Hard). Their existing server-owned realm placement, 12-level facility progression, hourly production, storage capacity, decoration purchases, crafting and companion facility requirements are preserved.
- Added unit coverage for the seven-realm network, rank gates, discovery history, current destination, base markers and the authenticated travel contract. Added browser coverage for seven map nodes and travel from Aetherion Crown to Verdant Reach.
- Verification update: JavaScript syntax, static audit and Worker build passed; all 95 Node regression/migration tests and all 10 Playwright browser tests passed. CI run #1877: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49174644478. Migration 0013 applied to isolated development D1, required-table checks passed, development Worker deployed and health check passed in deployment run #174: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49174644503. Real signed-in travel/base validation and physical desktop/mobile review remain. Production remains untouched.


## Section 11 development update — shared monthly world events
- Connected the four branch backdrop themes to the selected branch for days 1–15, then rotate to the seasonal backdrop from day 16 through month-end; spring, summer, autumn and winter treatments are in place.
- Preserved the twelve UTC monthly scenarios, seasonal encounter modifiers, monthly keepsake claims, seasonal shop/reward ladder and ten-player Durable Object co-op rooms.
- Added one Durable Object-owned shared monthly event state. All connected room members receive the same event phase and objective progress; the welcome snapshot restores the event state after reconnect.
- Added timed event phases (scouting, trial, encounter, recovery and reporting) scheduled through Durable Object alarms rather than browser clocks.
- Added weighted contribution records for accepted objectives, relays, enemy damage and guardian damage. Room presence alone does not qualify a player for the event bonus.
- Added an event completion reward bonus to the existing authenticated mission-completion claim. It uses the existing per-account D1 claim ledger and ordered batch updates so retrying a completed claim cannot award the event bonus twice.
- Remaining Section 11 release gates: real-account party formation and shared event completion/reward recovery, plus physical desktop/mobile review. Production remains untouched; implementation is on the Version 2 development branch pending automated verification.


### Section 6 economy consistency update
- Centralized outpost upgrade costs, hourly resource production thresholds and storage-capacity calculations in a single server-owned progression module.
- Corrected inconsistent storage-capacity formulas across the world-state and reward-claim endpoints. All endpoints now use the same 1,000 base capacity plus 250 per level above 1 for each owned outpost.
- Added regression coverage for all production unlock thresholds (levels 6–12), all eleven upgrade costs, level-12 cap behavior, storage aggregation/clamping and all 23 equipment recipe definitions and advanced facility gates.
- CI run for this final update is pending; real-account economy and existing-save verification remain release gates.


## Section 12 — Achievements, balancing, regression testing and release candidate
- Added a server-derived 13-achievement catalogue covering mission milestones, realm exploration, world-rank milestones, military bases, character/companion slots and equipment crafting.
- Achievement progress is calculated from authenticated D1 records returned by the Worker world-state endpoint. Client-edited save values cannot award or inflate these achievements.
- Added achievement points (10 per earned achievement) and five deterministic prestige tiers: Initiate, Bronze, Silver, Gold and Mythic.
- Replaced the achievements panel's local-only checks with account-verified progress, point totals, prestige status and accessible progress indicators. Signed-out players are prompted to sign in for verification.
- Added unit tests for first-account defaults, exact thresholds, rank/base/companion/equipment awards, prestige boundaries and hostile numeric input clamping.
- Added static-audit and Playwright coverage and included the new module/tests in development CI and development deployment preflight.
- Corrected legacy inventory migration precedence so the latest account save is read before a stale in-memory inventory snapshot; this preserves existing Version 1 items when entering Version 2 equipment.
- Companion Commander achievement progress now counts unlocked server-owned character roster slots, not whether a companion has already trained.
- Section 12 remains in progress: review and tune XP/material/crafting/combat rewards against the full 140-mission campaign; extend regression coverage; complete security, performance and accessibility audits; perform physical desktop/mobile checks; and prepare a release candidate only after all gates pass.
- Production main, production Worker, production D1 and GitHub Pages backup remain unchanged.

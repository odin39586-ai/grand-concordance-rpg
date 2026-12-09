# Version 2.0 — Development Readiness Checklist

This checklist records what has actually been implemented and what still requires verification. A checked item is not a claim that the full Version 2.0 roadmap is complete.

## Repository and protection
- [x] Confirmed the GitHub repository and current `main` branch.
- [x] Preserved the original isolated branch `version-2-development`.
- [x] Created clean integration branch `version-2-integration-dec-2026` directly from current `main`.
- [x] Kept production `main` unchanged.
- [x] Recorded the existing Worker deployment workflow; it deploys on `main`, not this branch.
- [x] Existing Version 1 static audit test passed in the Version 2 GitHub Actions static-audit job.
- [ ] Verify a real signed-in account can still cloud-save and restore after the Version 2 branch is merged.

## Archived 3D prototype reference (not part of the active game)
- [x] Added a seven-realm authored world bible with distinct biome palettes, capitals, landmarks, faction threats, boss identities, and 21 mission briefs across a connected twelve-act campaign outline.
- [x] Added a seven-realm selector to the 3D field; changing realms rebuilds the environment using the selected realm's sky, fog, terrain, vegetation, stone, water, trail, and accent palette.
- [x] Added seasonal event concepts and four branch-specific military base room/facility plans to the shared world-content registry.
- [ ] Expand each realm brief into fully playable multi-stage missions with unique mechanics, dialogue trees, boss phases, cinematics, and bespoke art/audio assets.
- [ ] Replace palette-swapped placeholder geometry with unique production environment kits and optimized terrain/vegetation meshes.
- [x] Added a separate 3D Field Prototype menu entry and screen.
- [x] Added a Babylon.js canvas and CDN loader.
- [x] Added third-person orbit camera.
- [x] Added WASD movement, running, jumping, and mouse look.
- [x] Added a procedural woodland environment and landmark.
- [x] Added a friendly scout NPC and dialogue.
- [x] Added an interactable supply cache.
- [x] Added a hostile sentinel stand-in.
- [x] Added an arcane burst ability and basic enemy health.
- [x] Added a telegraphed sentinel heavy attack, visible warning ring, attack cooldown, and evade feedback.
- [x] Added health/objective HUD and local prototype progress.
- [x] Added fullscreen, reset, and engine-load error handling.
- [x] JavaScript syntax checks and static prototype audit passed in GitHub Actions.
- [x] Complete Playwright browser regression job after academy-gate and equipment fixes (10/10 tests passed on the Version 2 development branch).
- [x] PR #17 Version 2 Playwright workflow passed 10/10 tests on the clean integration branch.
- [x] Earlier PR #17 Version 1 regression workflow passed 10/10 tests on the clean integration branch.
- [x] Automated Chromium smoke test confirms the 3D engine initializes, the canvas and HUD render, and the loading/error states clear.
- [ ] Manually verify pointer-lock behavior, movement, interactions, performance, and resize on desktop and mobile browsers.
- [ ] Replace primitive placeholder geometry with production-quality models, rigs, animation, materials, and sound.
- [x] Added a save bridge for field-trial state and first-completion records into the existing `grandConcordanceSave` object.
- [ ] Verify a real signed-in account can cloud-save and restore Version 2 character and field-trial progress across sessions/devices.

## Active 2D adventure foundation
- [x] Replaced the 3D field navigation entry with a 2D Adventure screen.
- [x] Removed the Babylon.js CDN and 3D runtime from the active game page; the old 3D source remains archived only.
- [x] Added a Canvas 2D top-down field with keyboard movement, sprinting, touch controls, and responsive HUD.
- [x] Added seven realm palette identities and a realm selector.
- [x] Added a scout interaction, supply cache, collectible realm sigils, enemy pursuit, telegraphed attacks, arcane burst, vitality, and expedition completion condition.
- [x] Updated browser regression coverage and static audits for the 2D runtime.
- [~] Add simple procedural player walk animation, branch combat silhouettes, realm landmarks and biome props.
- [ ] Replace placeholder vector shapes with production-quality authored character, creature, environment, and effects sprite sheets.
- [~] Expand each realm into a scrolling field with unique palettes, environmental silhouettes, and a realm landmark.
- [ ] Build seven complete hand-authored maps with unique terrain routes, points of interest, NPC populations, and traversal mechanics.
- [~] Add selectable mission entries for all 21 authored briefs, a four-step journal and reusable field mission loop; bespoke objective mechanics and unique mission scripting remain open.
- [~] Add named bosses to each realm's third mission with a second enraged phase; individual boss move sets and encounter arenas remain open.
- [~] Add basic player walk-cycle animation and four branch-specific abilities; full sprite animation state machines, sound effects, accessibility controls, and controller support remain open.
- [ ] Verify combat, mission completion, and reward issuance through server-observed events before enabling authoritative rewards.
- [~] Add Durable Object co-op rooms, authenticated one-use connection tickets, ten-player presence, movement sync, and action broadcasts. Shared enemy/mission state, party progression, reconnect handling, anti-cheat simulation, and load testing remain open.

## Server-side Version 2 progression foundations
- [x] Added authenticated world-state read endpoint backed by dedicated D1 progression, resources, mission-claim, and owned-equipment tables.
- [x] Added a server-owned 21-mission allowlist with rank gates, fixed XP/material rewards, and idempotent claim records; clients cannot choose reward amounts.
- [x] Added server-owned crafting recipes with atomic material sufficiency checks and server-recorded equipment ownership.
- [x] Added browser API bridge functions for reading server world state, claiming an authored mission reward, and crafting an authored item.
- [ ] Connect actual mission objective/combat events to server-verified mission attempts; the current claim endpoint records a whitelisted claim but does not yet prove that the player completed the 2D objectives.
- [ ] Reconcile server-owned world progression with existing save migration and make all gameplay rewards use the server ledger exclusively.

## Full roadmap
### Prototype scaffolding now present (not full release completion)
- [x] Dedicated Version 2 Systems screen and save bridge into the existing authenticated player save.
- [x] Five human variants, 30 magical creature variants, 10 banner colors, five insignia, and five patterns.
- [x] Five specialties and a persistent banner indicator in the sidebar.
- [x] Vanguard Corps removed from ordinary branch selection; separate practice/official exam flow with attempt limits.
- [x] Branch academy onboarding gate, ten lessons, 80% graduation threshold, commander approval, and temperament-based penalties.
- [x] Six rarity tiers and generated 120-item armor, weapon, and tool catalogues per character type; starter gear and material-cost crafting prototype.
- [x] 60-rank tier model, 140 realm-specific mission briefing entries, and one earlier 3D prototype field trial (archived, not active).
- [x] Companion unlock rules, seven-realm completion tracking, and three-tier base slots with upgrades.
- [x] Four branch backdrops and seasonal backdrop themes.

### Still required before release
- [ ] Production character and creature models, skinning/rigs, locomotion/combat animation sets, facial animation, and bespoke environment asset kits.
- [ ] Realm-specific playable mission mechanics, boss phases, cinematics, NPC dialogue trees, and audio implementation for all 21 authored mission briefs.
- [ ] Server-authoritative combat simulation, objective event validation, anti-replay/anti-cheat, and economy abuse testing.
- [ ] Real-time multiplayer session transport, authoritative world snapshots, interpolation, reconnect/recovery, party management, and cross-region load testing.
- [ ] Server-authoritative validation for exams, progression, crafting, rewards, and equipment ownership.
- [ ] Full production-quality 2D character/creature sprite sheets, frame animation, environment art, sound, and optimization.
- [ ] Complete authored 2D missions (140–280), unique NPC dialogue, exploration mechanics, combat AI, boss encounters, and replay rewards.
- [ ] Fully playable second/third characters with unique jobs, movesets, gear, and character-level progression.
- [ ] Complete base storage, resource production, crafting stations, decorations, and companion management.
- [ ] Monthly event automation, holiday shop/reward ladder, and Durable Objects-based real-time cooperative rooms for up to ten players.
- [ ] Full achievement balancing, anti-cheat/security review, cross-device save testing, and regression testing.
- [ ] Pull request review, production migration/rollback plan, and authorized release deployment.

## Latest verification (2026-12-08)
- [ ] Latest available PR #17 static audit did not pass: it exposed a stale undefined variable in the audit test. The reference has been corrected on the 2D branch; a fresh CI run is still required to verify the correction.
- [x] Earlier PR #17 Version 2 Chromium browser suite passed: 10/10 tests (this does not validate the new 2D runtime).
- [x] Earlier PR #17 Version 1 regression browser suite passed: 10/10 tests.
- [x] Equipment rendering fallback fixed and verified by the browser suite.
- [x] Current-main string-led branch music and account-reset audio behavior preserved in the integration branch.
- [ ] Full feature, security, real-account cloud-save migration, manual device/performance, and release gates remain open.

## Production release
- [ ] Pull request reviewed.
- [x] Version 1 browser regression suite passes on PR #17 (10/10).
- [x] Version 2 browser regression suite passes on PR #17 (10/10).
- [x] Worker dry-run build passes on PR #17.
- [ ] Cloud save migration and rollback plan verified.
- [ ] Production Worker and static assets deployed and health-checked.
- [ ] Final game advertisement and live URL verified.


## 2D pivot release note
- Active game direction is now 2D top-down action RPG, per the user's decision on 2026-12-08.
- The 3D prototype is not the active gameplay target and must not be presented as the current Version 2 direction.
- The first 2D canvas field is a playable foundation only; all production-art, seven-map, complete mission, server-authority, multiplayer, and final release gates remain open.


## 2D branch verification status
- [x] GitHub Actions static audit and Worker dry-run passed on commit `dd21bab2788af062322873cb129d2a7c883cf1ff` (run `48152010202`).
- [x] Playwright browser suite passed 10/10, including the 2D adventure, realm switching, server-owned bases/crafting, and existing Version 1 regression flows (run `48152010202`).
- [ ] Manual keyboard and touch-control playtest across desktop and mobile sizes.
- [x] Static/browser checks confirm the active game page does not load the 3D engine and Version 1 regression flows remain intact.


## 2D gameplay implementation update — 2026-12-08
- [x] Add a mission selector populated from each realm's authored mission briefs.
- [x] Add a live quest journal with current/completed objective states.
- [x] Add a scrolling world field and player-following camera.
- [x] Add a unique landmark renderer for all seven realms.
- [x] Add realm-named bosses for each realm's third mission with an enraged phase.
- [x] Add distinct branch combat abilities for Terrafort, Naval Defence, Aerial Defence, and Concordant Vanguard.
- [x] Apply character specialty bonuses to ability damage, damage reduction, healing regeneration, and interaction reach.
- [x] Add simple procedural movement animation.
- [x] Fresh CI/static audit and browser tests passed on run `48152010202`.
- [ ] Replace placeholder artwork with authored sprite sheets and frame animation.
- [ ] Replace the generic four-step mission loop with bespoke objective mechanics for all 21 authored missions.


## Realm hazards and military base milestone
- [x] Add a distinct traversal hazard or restorative field for each of the seven realms.
- [x] Add five staged military base facilities with unlock levels and descriptions.
- [x] Connect base levels to passive vitality, combat, mitigation and recovery bonuses in the 2D field.
- [x] Align the strategic atlas realm labels with the authored seven-realm world registry.
- [x] Move base charters, facility upgrades and material deductions to authenticated server-owned transactions.
- [ ] Add automated seasonal event schedules, event objectives, reward tracks and server-coordinated event sessions.


## Server-owned mission, base and crafting milestone
- [x] Persist mission attempts in D1 and validate ordered objective stages with timing gates.
- [x] Require a completed server-tracked mission attempt before fixed rewards can be claimed.
- [x] Add rank-gated server-owned base charters for Easy, Medium and Hard tiers.
- [x] Add atomic server material deductions for base upgrades up to level 5.
- [x] Add authenticated server-owned crafting for three fixed equipment recipes and persist ownership.
- [x] Synchronize server resources, outposts and owned equipment into the Version 2 interface.
- [ ] Replace client-submitted objective event names with server-simulated player/combat state and independently verified objectives; current ordered/timed events are not full anti-cheat.
- [ ] Complete migration of legacy local materials and equipment into the server ledger without data loss.


## Live co-op presence milestone
- [x] Add a Cloudflare Durable Object for ten-player co-op room presence.
- [x] Authenticate room membership before issuing a short-lived single-use WebSocket ticket.
- [x] Validate allowed browser origins before WebSocket upgrade.
- [x] Synchronize player positions and branch identities and broadcast attack/interaction actions.
- [x] Add monthly event room connection, live player roster, and leave controls.
- [ ] Synchronize enemy health, mission objectives, loot, party rewards and shared world events.
- [ ] Add reconnection, disconnect recovery, room load tests, and server-side movement/combat simulation.


## Current 2D completion pass — 2026-12-08

This section supersedes older 2D prototype status notes above where they conflict. These are implementation statuses on the development branch, not claims of production release.

### Mission mechanics and boss encounters
- [x] Implement 21 individually authored puzzle grammars with distinct rules, node layouts, target/order states and instructions.
- [x] Require trial completion, authored-order sigil recovery, guardian/patrol defeat, cache recovery and final report progression.
- [x] Add 21 mission-specific guardian identities, each with three individually authored attacks.
- [x] Move the co-op guardian move sets to server-owned scripts, including per-move wind-up, cooldown, bounded damage, range and radial/targeted/sweeping hit shapes.
- [ ] Complete final gameplay balance passes and manual playthroughs of every puzzle and boss encounter.

### Artwork, effects, environments and sound
- [x] Add seven realm-specific guardian SVG illustrations and seven realm-specific field-creature SVG illustrations.
- [x] Add seven realm-specific environment backdrops and integrate them into the 2D renderer.
- [x] Integrate the existing four branch commander illustrations.
- [x] Add animated canvas movement/guardian presentation, attack/dodge/hit reactions, guardian attack telegraphs, field particles and defensive visual feedback.
- [x] Add optional layered string/harp cues for attacks, guardian telegraphs, revives, sigils, caches and victories; cues respect the existing sound/effects settings.
- [~] Full frame-by-frame player/creature/enemy animation sheets, all animation states, cinematic effects and final audio mastering remain unfinished.

### Multiplayer combat, party rewards and recovery
- [x] Calculate co-op movement and clamp field positions on the server.
- [x] Resolve co-op guardian and patrol damage on the Durable Object server.
- [x] Add server-owned guard/dodge windows with cooldowns, damage reduction/evade windows and anti-spam checks.
- [x] Add downed-player states, persisted health across reconnects, proximity-checked party revives, and a 30-second server recovery when no ally is available.
- [x] Create the matching authenticated D1 mission attempt before the co-op mission starts.
- [x] Verify party room membership, shared mission completion and actual participant membership before awarding the individual co-op bonus.
- [x] Preserve idempotent reward claims and pending-claim recovery.
- [ ] Complete real-account multiplayer tests, reconnect/reload recovery tests, anti-cheat review and multi-region/load testing.

### Legacy inventory and playable characters
- [x] Keep legacy weapons, armour and tools available in the Version 2 equipment selector.
- [x] Make remaining legacy consumables usable from the Version 2 inventory with bounded vitality/mana effects and saved item consumption.
- [x] Allow legacy quest objects, artifacts and keepsakes to be registered in the Concordance Codex without deleting their original records.
- [x] Make unlocked companions selectable as the active playable character; all 30 creature variants map to realm-specific creature artwork in the field.
- [~] Unique character-specific jobs, complete movesets, separate progression/gear and companion management remain to be developed.

### Seasonal events, bases and crafting
- [x] Author twelve monthly event scenarios with distinct story briefings, mission mechanics and objectives.
- [x] Connect each monthly event to its selected shared mission and expose earned seasonal banner flourishes in customization.
- [x] Add a server-verified three-step seasonal reward ladder: supply cache, Codex sigil and banner flourish.
- [~] Full holiday shop, event encounter modifiers, broad reward ladder and recurring seasonal automation remain unfinished.
- [x] Expand server-backed outposts to eight levels with hourly wood/essence/stone production and storage capacity.
- [x] Add seven additional server-validated equipment recipes to the crafting workshop.
- [~] Base decorations, deeper crafting tiers, complete companion facilities and resource economy balancing remain unfinished.
- [x] Add D1 migration 0002 to preserve existing outposts while expanding the level constraint to eight.
- [ ] Apply and verify the D1 migration on a staging database before any production release.

### Security, performance, accessibility and device testing
- [x] Add server combat cooldowns, server-measured attack proximity, bounded damage/healing, participant checks and idempotent rewards.
- [x] Cache static realm terrain/backdrops instead of redrawing the full environment tile field every frame.
- [x] Add skip navigation, visible keyboard focus, reduced-motion styling and 44px+ touch controls.
- [x] Add Node tests for co-op movement/combat/revive and all 21 server guardian move sets.
- [~] Browser tests now cover legacy item use, active-character state, realm art loading, mobile viewport sizing and keyboard navigation; the latest complete CI run is still pending.
- [ ] Perform real desktop/mobile device playtests, accessibility audit, security review, performance profiling and multiplayer load tests.

### Current branch and release state
- Development branch: version-2-2d-development.
- Pull request: #18, draft and not merged.
- Production main remains unchanged.
- Production Cloudflare Worker and GitHub Pages backup remain unchanged.
- D1 migration is authored but not applied.
- [ ] All latest CI checks must pass on one final commit before review/merge.
- [ ] Real-account cloud save, cross-device migration, staging migration/rollback, deployment and live health checks remain release gates.


### Latest verification — development head c4a7aa60ff52a88ef0d4563af49f4e9390d63217
- [x] JavaScript syntax validation passed.
- [x] Repository Worker dry-run build passed; this does not deploy.
- [x] Version 2 static audit and Node tests passed, including 21 server-authored guardian move sets, combat/recovery tests and base migration checks.
- [x] Version 2 Playwright browser suite passed: 10/10 (46.2 seconds).
- [x] Version 1 headless browser regression suite passed: 10/10 (44.2 seconds).
- [ ] Cloudflare Workers Builds integration check failed on the preceding checkpoint. The private dashboard build log was inaccessible from this session, so the cause remains unknown and production Worker state must be checked in the Cloudflare dashboard.
- [ ] Apply D1 migration 0002 to staging and verify existing outposts, production and rollback before production.
- [ ] Perform real-account, real-device, accessibility, security and multiplayer load testing.

The PR remains draft #18 and is not merged. Production main remains at 23323b45242a2eb62b91bf488a17657e0a1752e7. No manual deployment was initiated.

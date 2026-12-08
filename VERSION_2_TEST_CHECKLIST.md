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

## 3D prototype slice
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
- [x] PR #17 Version 1 regression workflow passed 10/10 tests on the clean integration branch.
- [x] Automated Chromium smoke test confirms the 3D engine initializes, the canvas and HUD render, and the loading/error states clear.
- [ ] Manually verify pointer-lock behavior, movement, interactions, performance, and resize on desktop and mobile browsers.
- [ ] Replace primitive placeholder geometry with production-quality models, rigs, animation, materials, and sound.
- [x] Added a save bridge for field-trial state and first-completion records into the existing `grandConcordanceSave` object.
- [ ] Verify a real signed-in account can cloud-save and restore Version 2 character and field-trial progress across sessions/devices.

## Server-side Version 2 progression foundations
- [x] Added authenticated world-state read endpoint backed by dedicated D1 progression, resources, mission-claim, and owned-equipment tables.
- [x] Added a server-owned 21-mission allowlist with rank gates, fixed XP/material rewards, and idempotent claim records; clients cannot choose reward amounts.
- [x] Added server-owned crafting recipes with atomic material sufficiency checks and server-recorded equipment ownership.
- [x] Added browser API bridge functions for reading server world state, claiming an authored mission reward, and crafting an authored item.
- [ ] Connect actual mission objective/combat events to server-verified mission attempts; the current claim endpoint records a whitelisted claim but does not yet prove that the player completed the 3D objectives.
- [ ] Reconcile server-owned world progression with existing save migration and make all gameplay rewards use the server ledger exclusively.

## Full roadmap
### Prototype scaffolding now present (not full release completion)
- [x] Dedicated Version 2 Systems screen and save bridge into the existing authenticated player save.
- [x] Five human variants, 30 magical creature variants, 10 banner colors, five insignia, and five patterns.
- [x] Five specialties and a persistent banner indicator in the sidebar.
- [x] Vanguard Corps removed from ordinary branch selection; separate practice/official exam flow with attempt limits.
- [x] Branch academy onboarding gate, ten lessons, 80% graduation threshold, commander approval, and temperament-based penalties.
- [x] Six rarity tiers and generated 120-item armor, weapon, and tool catalogues per character type; starter gear and material-cost crafting prototype.
- [x] 60-rank tier model, 140 realm-specific mission briefing entries, and one playable 3D field trial.
- [x] Companion unlock rules, seven-realm completion tracking, and three-tier base slots with upgrades.
- [x] Four branch backdrops and seasonal backdrop themes.

### Still required before release
- [ ] Production character and creature models, skinning/rigs, locomotion/combat animation sets, facial animation, and bespoke environment asset kits.
- [ ] Realm-specific playable mission mechanics, boss phases, cinematics, NPC dialogue trees, and audio implementation for all 21 authored mission briefs.
- [ ] Server-authoritative combat simulation, objective event validation, anti-replay/anti-cheat, and economy abuse testing.
- [ ] Real-time multiplayer session transport, authoritative world snapshots, interpolation, reconnect/recovery, party management, and cross-region load testing.
- [ ] Server-authoritative validation for exams, progression, crafting, rewards, and equipment ownership.
- [ ] Full production-quality 3D character/creature rigs, animation, environment art, sound, and optimization.
- [ ] Complete authored 3D missions (140–280), unique NPC dialogue, exploration, combat AI, chests, and replay rewards.
- [ ] Fully playable second/third characters with unique jobs, movesets, gear, and character-level progression.
- [ ] Complete base storage, resource production, crafting stations, decorations, and companion management.
- [ ] Monthly event automation, holiday shop/reward ladder, and Durable Objects-based real-time cooperative rooms for up to ten players.
- [ ] Full achievement balancing, anti-cheat/security review, cross-device save testing, and regression testing.
- [ ] Pull request review, production migration/rollback plan, and authorized release deployment.

## Latest verification (2026-12-08)
- [x] PR #17 static audit passed, including Version 1 and Version 2 static checks, JavaScript syntax validation, and Wrangler Worker dry-run build.
- [x] PR #17 Version 2 Chromium browser suite passed: 10/10 tests.
- [x] PR #17 Version 1 regression browser suite passed: 10/10 tests.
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

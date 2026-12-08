# Version 2.0 — Development Readiness Checklist

This checklist records what has actually been implemented and what still requires verification. A checked item is not a claim that the full Version 2.0 roadmap is complete.

## Repository and protection
- [x] Confirmed the GitHub repository and current `main` branch.
- [x] Created isolated branch `version-2-development` from current `main`.
- [x] Kept production `main` unchanged.
- [x] Recorded the existing Worker deployment workflow; it deploys on `main`, not this branch.
- [x] Existing Version 1 static audit test passed in the Version 2 GitHub Actions static-audit job.
- [ ] Verify a real signed-in account can still cloud-save and restore after the Version 2 branch is merged.

## 3D prototype slice
- [x] Added a separate 3D Field Prototype menu entry and screen.
- [x] Added a Babylon.js canvas and CDN loader.
- [x] Added third-person orbit camera.
- [x] Added WASD movement, running, jumping, and mouse look.
- [x] Added a procedural woodland environment and landmark.
- [x] Added a friendly scout NPC and dialogue.
- [x] Added an interactable supply cache.
- [x] Added a hostile sentinel stand-in.
- [x] Added an arcane burst ability and basic enemy health.
- [x] Added health/objective HUD and local prototype progress.
- [x] Added fullscreen, reset, and engine-load error handling.
- [x] JavaScript syntax checks and static prototype audit passed in GitHub Actions.
- [x] Complete Playwright browser regression job after the academy-gate test updates (all 8 browser tests passed).
- [x] Automated Chromium smoke test confirms the 3D engine initializes, the canvas and HUD render, and the loading/error states clear.
- [ ] Manually verify pointer-lock behavior, movement, interactions, performance, and resize on desktop and mobile browsers.
- [ ] Replace primitive placeholder geometry with production-quality models, rigs, animation, materials, and sound.
- [ ] Connect prototype character and progress to the authenticated game save safely.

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
- [ ] Server-authoritative validation for exams, progression, crafting, rewards, and equipment ownership.
- [ ] Full production-quality 3D character/creature rigs, animation, environment art, sound, and optimization.
- [ ] Complete authored 3D missions (140–280), unique NPC dialogue, exploration, combat AI, chests, and replay rewards.
- [ ] Fully playable second/third characters with unique jobs, movesets, gear, and character-level progression.
- [ ] Complete base storage, resource production, crafting stations, decorations, and companion management.
- [ ] Monthly event automation, holiday shop/reward ladder, and Durable Objects-based real-time cooperative rooms for up to ten players.
- [ ] Full achievement balancing, anti-cheat/security review, cross-device save testing, and regression testing.
- [ ] Pull request review, production migration/rollback plan, and authorized release deployment.

## Latest verification (2026-12-07)
- [x] GitHub Actions static-audit job passed, including Version 1 and Version 2 static checks and JavaScript syntax validation.
- [x] GitHub Actions Chromium browser job passed: 8 tests passed, including the mandatory academy onboarding flow and the 3D prototype smoke test.
- [ ] Full feature, security, cloud-save migration, and release gates remain open.

## Production release
- [ ] Pull request reviewed.
- [x] Version 1 browser regression tests pass within the combined Playwright suite.
- [x] Version 2 browser smoke test passes within the combined Playwright suite.
- [ ] Cloud save migration and rollback plan verified.
- [ ] Production Worker and static assets deployed and health-checked.
- [ ] Final game advertisement and live URL verified.

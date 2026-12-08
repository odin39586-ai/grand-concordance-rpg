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
- [ ] Complete Playwright browser regression job (Chromium installation was still running at last check).
- [ ] Verify actual browser rendering, pointer-lock behavior, movement, interactions, and resize.
- [ ] Replace primitive placeholder geometry with production-quality models, rigs, animation, materials, and sound.
- [ ] Connect prototype character and progress to the authenticated game save safely.

## Full roadmap
- [ ] Phase 2 — character creation and banners.
- [ ] Phase 3 — specialties and Vanguard Corps exam.
- [ ] Phase 4 — branch academies and commander relationships.
- [ ] Phase 5 — starter equipment and loadouts.
- [ ] Phase 6 — full rarity catalog, crafting, and power progression.
- [ ] Phase 7 — 60 world ranks and realm progression.
- [ ] Phase 8 — full 3D mission framework and unique mission library.
- [ ] Phase 9 — second and third characters.
- [ ] Phase 10 — world map and three player bases.
- [ ] Phase 11 — seasonal visuals, monthly events, and cooperative multiplayer.
- [ ] Phase 12 — full balancing, security review, regression tests, and release candidate.

## Production release
- [ ] Pull request reviewed.
- [ ] Version 1 regression suite passes.
- [ ] Version 2 browser tests pass.
- [ ] Cloud save migration and rollback plan verified.
- [ ] Production Worker and static assets deployed and health-checked.
- [ ] Final game advertisement and live URL verified.

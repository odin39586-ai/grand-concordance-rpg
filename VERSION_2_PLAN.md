# The Grand Concordance RPG — Version 2.0 Development Record

## Confirmed creative direction
- Camera: third-person.
- Visual direction: realistic fantasy.
- Delivery: hybrid; retain the existing account, menu, profile, inventory, and progression interface while adding 3D gameplay.
- Proposed engine: Babylon.js, loaded from its official CDN for the initial no-build prototype.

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
| 1 | Babylon.js third-person prototype and first explorable environment | First playable slice implemented; static CI passed; browser CI pending |
| 2 | Character creation, human and magical creature variants, player banners | Planned |
| 3 | Specialties and Concordant Vanguard Corps qualification | Planned |
| 4 | Branch academies and commander relationships | Planned |
| 5 | Starter equipment, inventory, and loadouts | Planned |
| 6 | Equipment catalog, crafting, rarity, and power progression | Planned |
| 7 | 60 world ranks and expanded realm progression | Planned |
| 8 | 3D mission framework and 140–280 unique missions | Planned |
| 9 | Second and third characters | Planned |
| 10 | Interactive map and three player bases | Planned |
| 11 | Branch/seasonal backgrounds, monthly events, co-op world events | Planned |
| 12 | Achievements, balancing, regression testing, release candidate | Planned |

## Current prototype scope
- A new menu entry opens The Verdant Frontier.
- Third-person orbit camera and keyboard movement.
- Walking, running, jumping, mouse look.
- Procedural woodland clearing, path, hills, rocks, trees, pool, and stone arch.
- Scout NPC encounter and dialogue.
- Supply cache interaction.
- Frontier sentinel and arcane burst combat.
- Basic health display, objective text, fullscreen, and local prototype progress.
- The 3D scene uses procedural placeholder geometry; production-quality character, creature, animation, and environment assets remain future work.

## Important known limitations
- Prototype progress is stored locally under `gc3dPrototypeProgress`; it is not yet synchronized to the authenticated cloud save.
- It does not yet read the player's selected character, banner, branch, equipment, rank, or character stats.
- There is no production mission reward grant, authoritative combat, enemy AI system, multiplayer, or anti-cheat.
- The Babylon.js runtime is loaded from a CDN, so the first 3D load requires network access.
- The current 3D models are functional stand-ins, not final realistic assets.
- The 60-rank progression, content catalog, and full mission library are not part of this first slice.

## Release gates
- Run existing Version 1 unit/audit and Playwright regression tests.
- Add and run Version 2 prototype smoke tests.
- Verify the game still loads when the 3D view is never opened.
- Verify save/authentication/profile flows are unaffected.
- Review the branch diff and open a pull request.
- Merge/deploy only after the release candidate is reviewed. Do not push this development branch to `main`.


## Initial verification record
- GitHub Actions static-audit job passed on the first Version 2 prototype commit: JavaScript syntax checks and both Version 1 and Version 2 static audit tests completed successfully.
- Browser regression job was still installing Chromium at the time of this update; its final result is not yet confirmed.
- The development branch is 11 commits ahead of `main`, with no commits behind it. Production `main` remains unchanged.

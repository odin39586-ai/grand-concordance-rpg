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
| 1 | Babylon.js third-person prototype and first explorable environment | First playable slice implemented; static CI passed; browser regression being corrected |
| 2 | Character creation, human and magical creature variants, player banners | Prototype workshop added: 5 human variants, 30 magical creature choices, banner palette/insignia/patterns, 5 specialties; 3D creature rigs and full integration pending |
| 3 | Specialties and Concordant Vanguard Corps qualification | Prototype exam flow added: practice cap 3, official cap 2, 20-question official pool, 90% threshold, hidden normal branch option; server-side validation and production integration pending |
| 4 | Branch academies and commander relationships | Branch-specific academy onboarding gate, 10 lesson checklist, 80% graduation exam, commander style/approval prototype added; full branch-specific curriculum and commander event writing pending |
| 5 | Starter equipment, inventory, and loadouts | Compatible starter gear and loadout selection prototype added; complete starter equipment screen and full item ownership/inventory integration pending |
| 6 | Equipment catalog, crafting, rarity, and power progression | Procedural catalogue generator defines 120 armor, 120 weapons, and 120 tools per character type across six rarities; material-cost crafting and 10T power curve prototype added; authored item art and balance pending |
| 7 | 60 world ranks and expanded realm progression | 60-rank tier model added (Easy 1–20, Medium 21–40, Hard 41–60); server-authoritative progression gates and paced campaign rewards pending |
| 8 | 3D mission framework and 140–280 unique missions | 140 unique realm-prefixed mission briefings and reward odds added; one playable 3D field trial syncs to progression; full 140–280 authored, explorable missions remain pending |
| 9 | Second and third characters | Unlock rules and companion records added (second after seven realm completions, third at rank 60); separate 3D rigs, job systems, movesets, and per-character saves pending |
| 10 | Interactive map and three player bases | Seven-realm atlas and one base slot per difficulty tier with material-cost upgrades added; storage, crafting production, decorations, and companion management pending |
| 11 | Branch/seasonal backgrounds, monthly events, co-op world events | Four branch/season backdrop themes and monthly event preview added; timed asset orchestration, event shop/reward ladder, and real-time 10-player multiplayer pending |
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


## Current Version 2 prototype additions
- Added `version2.js` as a dedicated progression module, a separate Version 2 Systems screen, and a persistent player-banner marker in the sidebar.
- Version 2 state is stored under the existing authenticated `grandConcordanceSave` object and rehydrated after cloud-save loading. The existing legacy save fields remain intact.
- Ordinary branch selection now omits the Concordant Vanguard Corps. The separate Version 2 qualification flow can enlist a player after passing its official exam.
- New branch selections require academy graduation before navigating to the other game areas. Existing saves are not forcibly reset into the new academy.
- The official Corps exam uses a 20-question pool and 90% threshold; practice uses 10 questions and a 70% prototype threshold. Practice is capped at three attempts; the official exam is capped at two.
- Academy graduation uses 10 questions and an 80% threshold. Commander temperament changes the approval penalty on a failed attempt.
- Mission catalogue entries are generated with realm-specific titles and reward odds. Completing all 20 entries for a realm records that realm as complete; these are still briefing/progression entries, not 140 finished 3D missions.
- Equipment entries are generated by species and category, with rarity counts and crafting material requirements. These generated entries need authored art, tested balance, and server-side grant validation before release.
- Monthly event selection is stable per calendar month, not yet coordinated by a live multiplayer server.


## Further work completed after the first browser pass
- Vanguard and academy examinations now use authenticated Worker endpoints. The server owns the question answer key, scores submissions, enforces practice and official attempt caps, applies the 90%/80% thresholds, and stores commander approval.
- The browser no longer contains the exam answer bank. Worker source and test files are excluded from public static assets using `.assetsignore`.
- Added a Wrangler dry-run build to CI. It successfully bundles the Worker and static assets without deploying.
- The 3D field-trial objective state is saved through the account save bridge. The first completion adds the mission record, achievement, and starter crafting resources, with a completion report.
- Removed the development-only rank-grant control and stopped unfinished mission concepts from granting fake mission completions or rewards.
- Automated browser coverage now exercises the scout, cache, enemy encounter, completion report, rewards, and Vanguard lockout.

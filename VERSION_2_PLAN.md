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
- Sentinel combat now includes a visible wind-up warning, a timed heavy strike, a cooldown, and an evade window; this is prototype AI, not final production enemy AI.
- Basic health display, objective text, fullscreen, and local prototype progress.
- The 3D scene uses procedural placeholder geometry; production-quality character, creature, animation, and environment assets remain future work.

## Important known limitations
- Field-trial state and first-completion records are written through the Version 2 save bridge into the existing `grandConcordanceSave` object and queued for cloud synchronization when signed in; a real signed-in cloud round-trip is still unverified.
- The 3D avatar reads the selected character identity, creature type, banner, branch, and specialty. Equipment and progression attributes are not yet fully applied to 3D combat statistics.
- Mission rewards, crafting, equipment ownership, and combat are not yet fully server-authoritative; the prototype does not yet include production enemy AI, multiplayer, or anti-cheat.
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
- Mission catalogue entries are generated with realm-specific titles and reward odds. Completing all 20 entries for a realm records that realm as complete; these are still briefing/progression entries, not 140 finished 3D missions.
- Equipment entries are generated by species and category, with rarity counts and crafting material requirements. These generated entries need authored art, tested balance, and server-side grant validation before release.
- Monthly event selection is stable per calendar month, not yet coordinated by a live multiplayer server.


## Verification fixes made during continued development
- Corrected the initial mission renderer syntax issue and made the browser regression suite exercise the new mandatory academy graduation before using legacy game areas.
- Corrected the Version 2 browser test to select the character tab before editing the banner.
- Restored the academy tab automatically if a player reloads while academy graduation is still required.
- Removed accidental literal escaped-newline text from the document script section.
- Added `version2.js` and `world3d.js` to the Cloudflare deployment workflow's watched asset paths and added `version2.js` to JavaScript syntax validation.


## Latest development iteration — authored realm campaign foundations
- Added `version2-content.js`, a structured world bible for all seven established realms: Aetherion Crown, Verdant Reach, Pyraxis Dominion, Tidemarch Expanse, Skyrend Heights, Umbral Veil, and Frostbound Marches.
- Authored three mission briefs per realm (21 total) with named acts, narrative setup, four objectives, story revelations, and resource reward definitions.
- Added distinct environmental palettes and realm identities, including capital, biome, landmark, threats, boss encounter identity, and military base.
- Added four seasonal event concepts and room/facility plans for the four military branch bases.
- Integrated a realm selector into the 3D field and made its environment palette respond to the selected realm.
- This is authored content and a palette-driven environment foundation, not a claim that seven fully modeled realms, all missions, or production assets are complete.


## Server-side progression and realm briefing iteration
- Added an authenticated world-state endpoint backed by dedicated D1 tables for XP, completion count, resources, mission claims and owned equipment.
- Added a server-owned allowlist of 21 realm missions with rank restrictions and fixed reward amounts. Reward claims are recorded once per account; duplicate claims are rejected.
- Added three server-owned crafting recipes. Material costs are validated and deducted server-side before equipment ownership is recorded.
- Exposed browser API bridge methods for world-state reads, authored mission reward claims and crafting.
- Added a visible realm briefing panel that presents each realm's first authored mission, story setup and four objectives.
- Important security limitation: mission reward claims are currently whitelisted and idempotent, but actual 3D objective/combat completion is not yet attested by a server simulation. This must be implemented before treating rewards or combat as fully server-authoritative.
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

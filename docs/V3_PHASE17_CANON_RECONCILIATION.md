# Version 3 Phase 17 — Canon Reconciliation Register

**Branch:** `v3-phase17-canon-reconciliation`  
**Status:** Development decision record; not a release approval.  
**Purpose:** Resolve continuity questions using the latest recorded player-facing decisions while keeping unresolved design items visible.

## 1. Non-negotiable continuity

- Continue the existing Version 3 implementation. Do not replace the existing game or restart the repository.
- Keep production `main`, the production Cloudflare Worker/D1 database, and GitHub Pages backup separate from V3 development until release gates pass.
- Preserve all working Version 1/2 features and the V3 systems already integrated.
- Distinguish implemented/tested/deployed features from prototypes and planned work.
- Keep the existing Sound On/Sound Off controls. Do not start branch music before branch selection. Reset must stop playback and clear the sound preference.
- The full V3 target remains a fantasy RPG with a persistent shared world, not a menu-only update.

## 2. Locked decisions from the latest project record

| Area | Canonical decision |
|---|---|
| Shared world | Seven Realms are shared by all players. |
| PvP | Both shared and faction/branch-specific PvP are in scope. |
| Crafting | Both shared and faction/branch-specific crafting are in scope. |
| Character stories | Main-character stories are character-specific. |
| World simulation | Persistent shared-world simulation. |
| Core military branches | Terrafort Legion, Naval Defence, Aerial Defence, Concordant Vanguard. |
| Specialist branches | Light specialist path and Eclipse Directorate are separate specialist paths. |
| Specialist unlock | Both specialist paths unlock at World Rank 47. |
| Eclipse Directorate identity | Headquarters: The Obsidian Citadel. Insignia: black sun with a thin silver eclipse ring. Motto: “Where light ends, our vigilance begins.” Doctrine: shadow reconnaissance and related covert vigilance operations. |
| Seven-star systems | Seven-star progression remains a separate progression tier; the procedural 3D catalogue's 1–6-star restriction must not silently remove it from gameplay. |
| Creature identity | Playable creature options remain fantasy creatures; ordinary animals are not creature lineages. |

## 3. Decisions to preserve rather than silently rewrite

1. **Core branch selection vs specialist paths:** Keep the four core branches as the initial military choice. Light specialist and Eclipse Directorate remain later unlock paths, not extra initial branch buttons.
2. **Concordant Vanguard:** Preserve its special-exam requirement and the existing rank-47 specialist unlock canon. Do not make it freely selectable at account creation.
3. **Commander generation:** Preserve the existing four-commander-per-branch, equal 25% random selection behavior unless a later approved change explicitly replaces it. The roadmap's newer three-personality proposal must be implemented as personality/voice archetypes, not used to silently change the commander count or odds.
4. **Character roster:** Keep the broad creature/lineage collection and equipment compatibility system. New starter choices must not delete existing lineage options.
5. **3D assets:** Procedural GLBs, runtime meshes and generated renders are prototypes until each lineage passes art, rig, animation, attachment, visual and performance review. The production-ready count remains 0/38 until the strict asset gate passes.
6. **Game presentation:** A 3D preview or showcase is not proof that the complete playable world, academy, hub or battle loop is production 3D.

## 4. Recommended integration defaults where the roadmap conflicts

These are engineering recommendations for implementation continuity, not claims that the user has separately approved a new design:

- Treat the six onboarding archetypes in the latest opening roadmap (Human Berserker, Human Bowman, Human Sorcerer, Elven Ranger, Elven Mage, Elven Healer) as the first-time starter creator. Retain the five legacy human variants and 30 creature lineages in the wider collection/3D asset catalogue.
- Keep branch commanders as four per core branch with equal odds; give each commander one of the three personality/voice archetypes.
- Keep the specialist paths separate from the four core branches and enforce World Rank 47 on the server.
- Teach future systems in the academy without unlocking them early; use the central server-side World Rank unlock matrix as the authority.
- Treat the current top-down playable world and preview-only 3D showcase as distinct until the staged 3D battle/hub integration is complete.

## 5. Known remaining release blockers

### Production 3D art
- The procedural Blender workflow can generate and validate prototype GLBs, rig descriptions, seven animation tracks, PBR maps and four review renders for 38 lineages.
- Those files are low-poly procedural prototypes, not individually sculpted final art.
- The current production manifest intentionally contains no accepted final lineage assets. The strict asset validator must continue failing until genuine accepted files are present.
- Text-to-3D hosted generation has previously been blocked by account billing/access. Continue with the free Blender workflow where useful; do not claim it replaces final art review.

### V3 opening and integration
- The updated roadmap defines supplemental Phases 17–27. The earlier Phase 0–16 baseline is not the same as completing the new opening, academy, hub, production-art, audit and release-candidate work.
- Phase 17 must map the revised opening to existing UI, APIs, D1, assets and tests before broad rewrites.
- Account/MFA/recovery, revised onboarding, faction cinematics, academy, hub and three-stage battle work require implementation and browser/Worker/D1 verification.
- Economy, security, accessibility, low-powered-device performance, backup/restore, rollback and Cloudflare account-monitor verification remain release gates.

## 6. Verification baseline

The most recently inspected Version 3 development workflow run (#51107999716) reported successful jobs for:
- Version 3 gathering and related migration checks.
- Procedural 3D prototype generation and validation.
- Browser onboarding.
- Worker/D1 integration, including local migrations and registration/onboarding/reset integration.

A successful baseline workflow does not prove that later changes or the full V3 release candidate are complete. Re-run the full required checks after every integration batch.

## 7. Phase 17 completion checklist

- [x] Preserve existing V3 baseline and production/development separation.
- [x] Record locked Seven Realms, PvP, crafting, story and persistent-world decisions.
- [x] Record four core branches and World Rank 47 specialist canon.
- [x] Record the Eclipse Directorate identity.
- [x] Record the distinction between 3D prototypes and production-ready art.
- [ ] Map every Phase 17 opening requirement to current UI/API/D1/assets/tests.
- [ ] Produce and test a single World Rank unlock matrix.
- [ ] Complete the feature conflict register for every remaining roadmap item.
- [ ] Confirm both Light and Dark player journeys have equivalent acceptance coverage.
- [ ] Pass Phase 17 review and integration tests.

## 8. Release policy

Do not merge this register as evidence of feature completion. Do not deploy it to production. It is a traceability aid for subsequent implementation and acceptance work. The V3 release remains blocked until Phases 17–27 are implemented, audited and verified, and the required production art has passed its acceptance gates.

# Version 3 Updated Development Plan — Design Revision and Remaining Work

**Status:** Active Version 3 development reference. The user has authorized continued implementation; production deployment remains gated by release acceptance.  
**Game version:** Version 3 — revised opening and systems integration (not a new version).  
**Base:** Existing `version-3-development` work, with the opening-design revision attached.  
**Review branch:** `version-3-opening-design-review`

## 1. Continuity and release policy

This plan extends the existing Version 3 program. Phases 0–16 and all merged V3 work remain in scope and must be included in the eventual V3 release. The new phases below add the user's opening experience, resolve design conflicts, improve older systems, integrate the faction paths, and finish remaining production-quality and release work.

This plan does not declare V3 complete or turn prototypes into production-ready assets. Development is authorized to continue on development branches. Production deployment remains blocked until the complete release candidate passes the documented acceptance, security, performance, migration, backup and rollback gates.

## 2. Existing Version 3 baseline — preserved

The existing tracker records:
- Phase 0: architecture, safety, readiness, backup/restore and accessibility foundations implemented; Cloudflare account-monitor verification and runtime profiling remain.
- Phase 1: account identity/onboarding/faction entry tested and complete against the earlier design; this phase must be revised to match the new opening specification.
- Phase 2: roster, lineage progression, character campaigns, bonds, equipment, skills and awakening tested/complete; integrate the approved 38 playable lineages (five human, three elven and thirty magical-creature choices) without deleting existing progression, collection, creature or equipment systems.
- Phase 3: core playable world, movement and battle engine merged and verified.
- Phase 4: academy, campaigns, missions, rank progression and specialist paths merged/tested/development-deployed; redesign the academy presentation and ten-class flow while preserving its progression foundation.
- Phase 5: Seven Realms exploration, secrets, archaeology, field camps and journal merged/tested/deployed.
- Phase 6: persistent shared-world simulation, faction influence, operations and realm states merged/tested/deployed.
- Phase 7: gathering, 44 resource sites, tool rarity, node ecology, durability, upgrades and repairs merged/tested/deployed.
- Phase 8: crafting, professions, refining, marketplace and transaction safeguards merged/tested/deployed.
- Phase 9: homestead, command posts, buildings, decorations and daily services merged/tested/deployed.
- Phase 10: mounts/transport collection merged/tested/deployed; mounts are cosmetic under the current approved design.
- Phase 11: companion collection, banners, training, evolution, banner pity and replay safeguards integrated; final economy balance and limited-item 3D showcases remain.
- Phase 12: guilds, treasury and workshop safeguards integrated; broad economy/load abuse audit remains.
- Phase 13: approved PvP formats and competitive safeguards integrated.
- Phase 14: seasonal activities and eleven annual event windows integrated.
- Phase 15: Blender procedural prototype pipeline and anatomy families integrated; assets remain low-poly technical prototypes, not approved production art. PR #181 is still open/behind/conflicted and must be reconciled carefully, not blindly merged.
- Phase 16: isolated deployment and release-preflight foundations have passed previous runs; account-level Cloudflare monitors, cross-system security/economy/load audit, runtime profiling, rollback rehearsal and release notes remain.

The most recent post-PR #190 verification was refreshed during this planning update:
- Full Version 3 CI run #50958130200: all four jobs completed successfully (Worker/D1 integration, procedural 3D prototypes, browser onboarding and gathering).
- Isolated development deployment run #50958130160: preflight and deployment jobs completed successfully.
- These results verify the pre-pause baseline only. They do not verify any of the new design changes.
- Production `main`, production Worker/D1 and GitHub Pages backup remain untouched.

## 3. New supplemental phases

These are additions to Version 3, not replacements for Phases 0–16.

### Phase 17 — Design reconciliation, system mapping and acceptance specification
**Purpose:** Turn the user's opening design and existing V3 systems into one consistent, testable specification before code changes.

Work:
- Map every item from Sections 1–6 to the current UI, APIs, D1 schema, assets and tests.
- Inventory each existing feature as Keep, Improve, Rework, or Retire only with explicit user approval.
- Reconcile branch names and unlock ranks, commander probability, support cooldown scope, starter companion bonus stacking, academy retry rules and recovery-file scope.
- Define the Light and Dark journeys side by side with equal content scope.
- Define progression gates and identify systems taught in the academy but unlocked later.
- Define acceptance criteria, data migration impact, performance budgets and accessibility requirements.

Exit criteria:
- Approved end-to-end onboarding map and both faction flowcharts.
- Approved feature mapping and conflict register.
- World Rank unlock matrix and branch/rank decision record.
- No existing V3 system is silently removed or reset.

### Phase 18 — Account creation, authentication, recovery, moderation and account settings
**Purpose:** Upgrade the earlier account experience to the new security and UX specification.

Work:
- Responsive, asset-aware account creation/login cinematic and lightweight fallback.
- Username, optional nickname, unique account ID, verified email, password confirmation and rules/policy acceptance.
- Genuine MFA enrollment, login challenge, recovery codes and step-up authentication for sensitive settings.
- One-time Banner Gem enrollment reward with server-side idempotency.
- Rate-limited login failure handling, temporary lock and staff-reviewed unlock process.
- Restricted staff audit log for account creation and sensitive account-detail changes; never log passwords, MFA codes or secrets.
- Account-violation appeals with the requested punishment categories and permanent-ban/blacklist policy.
- Account reset and deletion confirmation, data consequences, secure verification and immediate audio/preference reset.
- Optional signed/encrypted recovery packet with revocation, strict limited scope and no login/authentication bypass.
- Security tests for enumeration, brute force, replay, CSRF/session abuse, privilege boundaries, recovery-file theft/replay and staff access.

Exit criteria:
- Browser, Worker/D1, security and migration tests pass.
- MFA/recovery flows work without storing plaintext secrets.
- Staff cannot view user passwords or MFA secrets.
- Account reset/deletion correctly handle progress, music and sound preference.
- Existing accounts remain compatible.

### Phase 19 — Main-character creator, account banner and starter companion
**Purpose:** Deliver the revised first-time character setup and connect it to the existing roster systems.

Work:
- Canonical playable roster: five human archetypes (Hybrid, Mage, Knight, Ranger and Scholar), three elven archetypes, and thirty magical-creature archetypes. Ordinary real-world animals are not main-character archetypes.
- Gender-aware 3D rotating preview; basic primary and optional pattern colors.
- Archetype stats, three starting abilities, pre-7-star status and final confirmation.
- Account banner shapes/colors and dynamic account name, faction and World Rank fields.
- Starter dog/cat/bird/raven companion creator, optional pattern, name and Power/Defence/Health specialty.
- Apply the selected +5% specialty bonus through server-authoritative, capped stat logic.
- Enforce main-character appearance lock until World Rank 30, banner edit lock until World Rank 10 and companion edit/switch lock until World Rank 20.
- Preserve the existing collection, evolution, skills, equipment and awakening systems while integrating all 38 playable lineages. Starter companion pets remain separate from the main-character lineage roster.

Exit criteria:
- All 38 playable archetypes render correctly across the supported character presentation options.
- Preview and save values match server-owned character data.
- Banner updates automatically after name/faction/rank changes.
- Starter companion persists and bonus cannot be duplicated or stacked by replay.
- World Rank customization gates are tested.

### Phase 20 — Light and Dark faction cinematic/story opening
**Purpose:** Build two equally complete opening experiences with distinct identities.

Work:
- Light faction introduction, story context, environment, music and cinematic.
- Dark faction introduction, story context, environment, music and cinematic.
- Permanent faction confirmation and reset-only change behavior.
- Opposite-gender co-main character selection from the five other eligible archetypes at equal 20% odds.
- Keep this separately defined six-archetype co-main selection pool and its five-other-options/equal-20% rule; it does not restrict the 38-option main-character creator.
- Twelve co-main character presentation variants (six archetypes × two genders) with distinct voice direction, personality, trailer scenes, models, banners, descriptions and movesets, adapted to each faction's story context.
- Six-star story support character; story-only eligibility, final-boss exclusion and server-authoritative 24-hour cooldown.
- Dialogue, relationship and campaign hooks into existing character story systems.
- Ensure faction choice changes narrative and relationships without making one faction mechanically superior.

Exit criteria:
- Both faction routes complete the same required onboarding milestones.
- Random selection distribution is statistically tested and excludes the player's own archetype.
- Opposite-gender rule is enforced.
- Support use/cooldown/final-boss restrictions are server-authoritative and replay-safe.
- Both faction flows have browser and narrative acceptance coverage.

### Phase 21 — Military branch selection, commander personalities, letters and voice
**Purpose:** Integrate branch selection and commander relationship into the revised first-player journey.

Work:
- Branch inspection UI with sidegrade descriptions and transparent perks.
- Finalize Terrafort/Land naming and Concordant Vanguard/joint-specialist rank gate before implementation.
- Preserve existing Naval Defence, Aerial Defence, Terrafort Legion, Concordant Vanguard Corps, Light specialist and Eclipse Directorate canon unless the user approves changes.
- Three commander personality archetypes, approved probability distribution, distinct voice and dialogue.
- Personalized branch acceptance letters with faction/branch visual treatments.
- Main-character voice reads the letter with expressive timing.
- Initial commander relationship 50/100 and report-card evaluation hooks.
- Preserve existing special exam and World Rank 47 specialist paths unless Phase 17 resolves a revised rule.

Exit criteria:
- Branch options, locks, requirements and benefits are consistent across UI, API and progression.
- Commander generation is deterministic per account and probability-tested.
- Letters and voices match selected faction, branch, gender and commander personality.
- No branch has an unintended dominant advantage.

### Phase 22 — Faction-specific 3D academy and ten-class tutorial
**Purpose:** Turn the academy into a hands-on 3D tutorial that teaches the whole game without prematurely unlocking every system.

Work:
- Light and Dark academy environments with branch-specific details.
- Camera look-around interaction, ten classroom doors and visited/unvisited visual states.
- Ten teacher characters, portraits/models, dialogue, demonstrations and guided practical exercises.
- Lessons cover inventory, combat, character abilities, collection, gathering, tools, crafting, construction, guilds, PvP, world events and other major V3 mechanics as appropriate.
- Systems taught remain rank-locked until their actual unlock rank.
- Grade each class with the supplied F/D/C/B/A/S thresholds and explain the scoring.
- Store ten report cards in inventory; introduce inventory interaction after the first card.
- Principal ceremony and commander evaluation based on grades, commander personality and relationship.
- World Rank 1 transition after successful academy completion.

Exit criteria:
- Ten lessons are playable and correctly scored.
- Each faction has complete academy content and matching branch presentation.
- Inventory and report cards persist through reload.
- Classroom completion cannot be spoofed by skipping demonstrations.
- Academy completion grants the intended award and World Rank 1 exactly once.
- Browser performance and accessibility budgets pass.

### Phase 23 — Main hub, command center and staged 3D battle presentation
**Purpose:** Present the existing game systems through a cohesive, polished RPG hub and battle loop.

Work:
- Main hub with interactive 3D buildings, command panel, quests, objectives, event navigation and side tabs.
- Connect existing command posts, homestead, services, guild, collection, crafting, gathering, world map and events to actual player state.
- Introduce a three-stage normal battle with moving 3D characters, ability use, stage transitions and a third-stage mini-boss.
- Preserve the existing battle engine and server-authoritative outcome/reward rules; do not create a disconnected demo battle.
- Add combat feedback, enemy telegraphs, target/ability selection, animation timing, victory/defeat results and rewards.
- Rank-gate buildings, services and systems rather than exposing everything at once.

Exit criteria:
- A new player can finish the academy, arrive at the hub and complete the first real mission.
- Hub navigation is connected to existing V3 endpoints and saved progress.
- Three-stage battle is repeatable, replay-safe and compatible with character progression.
- UI works on Chromebook/low-powered devices with fallbacks.

### Phase 24 — Progression, unlock pacing and cross-system integration
**Purpose:** Rebalance and improve how all existing V3 systems work together after the new tutorial.

Work:
- Create a single World Rank unlock matrix for buildings, gathering, tools, crafting, professions, marketplace, companions, banners, guilds, PvP, seasonal events, mounts, specialist paths and other features.
- Ensure academy lessons preview future systems without granting premature access.
- Review reward pacing, currency sinks/sources, item rarity, companion odds, banner pity, 7-star progression, guild economy, resource regeneration and market integrity.
- Integrate faction and branch bonuses with existing PvP, world simulation, crafting and character systems without creating dominant builds.
- Reconcile Rank 10 banner, Rank 20 companion and Rank 30 main-character customization gates.
- Preserve the user's existing specialist unlock canon and all completed system features.
- Complete the accepted specialist commission journey beyond the entrance exam: provide its own branch progression, promotion examinations and rewards without overwriting the player's original core-branch identity.

Exit criteria:
- Unlock matrix is implemented consistently on server and client.
- No bypass via direct API calls, replayed requests or stale client state.
- Economy simulations and progression tests show sustainable rewards/costs.
- All previous V3 features remain reachable and usable at their intended ranks.

### Phase 25 — Production-quality 3D characters, environments, animation, cinematics and audio
**Purpose:** Move the existing procedural 3D work from technical prototypes toward approved game-ready assets.

Work:
- Reconcile PR #181's missing anatomy improvements with the current Phase 15 generator without regressing PR #184.
- Improve all 38 playable lineage rigs/models, starter pet models, co-main characters, teachers, commanders, faction environments, academy rooms, hub buildings and battle stages.
- Improve creature lineage models, attachments, deformations, materials, silhouettes and animation quality.
- Use the existing Blender pipeline as a repeatable generation/validation tool; prototypes are not counted as production-ready until each art gate passes.
- Create distinct Light/Dark and branch music, varied neutral fantasy onboarding score, account cinematic score, voice sets and sound effects.
- Preserve Sound On/Sound Off, stop/reset behavior and branch-specific music identity.
- Build asset budgets, texture compression, LODs, streaming and animation fallback.

Exit criteria:
- Every release-critical asset has a reviewed visual, rig, animation and performance pass.
- 3D previews, academy, hub and battles remain responsive on target low-powered devices.
- Audio/voice tracks are original or appropriately licensed and pass mixing/accessibility checks.
- No low-poly prototype is mislabeled as final production art.

### Phase 26 — Security, reliability, accessibility, performance and economy audit
**Purpose:** Perform cross-system quality work after all new flows are integrated.

Work:
- Full account/authentication, permissions, staff access, appeal, recovery and moderation security review.
- Cross-system economy abuse/load audit across banners, crafting, marketplace, guild treasury/workshops, gathering, events, PvP and progression.
- Concurrency, idempotency, replay, race-condition and account-isolation testing.
- Runtime profiling, load tests, database query/index review, Worker CPU and storage budgets.
- Browser tests for new-player and returning-player journeys in both factions and all 38 playable archetypes.
- Keyboard, touch, controller, reduced-motion, subtitles, readable contrast and screen-reader coverage.
- Backup/restore, migration rollback, incident response, monitoring and alerting verification.

Exit criteria:
- No open critical/high security or data-integrity defects.
- Required CI suites pass from a clean checkout.
- Performance budgets pass on agreed target devices.
- Backup/restore and rollback rehearsals are verified.
- Cloudflare account monitors and notification destinations are confirmed in the actual dashboard.

### Phase 27 — Full Version 3 integration, release candidate and final acceptance
**Purpose:** Combine Phases 0–26 into one complete V3 release candidate and verify it end to end.

Work:
- Merge approved V3 development PRs into `version-3-development` only after review and checks.
- Verify all migrations from the supported existing account schema through the final schema.
- Run complete new-player Light and Dark paths, returning-player login, account recovery, academy, first mission, later rank unlocks, collection, crafting, gathering, guild, PvP, seasonal, shared-world and endgame acceptance.
- Verify all features from Phases 0–16 remain implemented and integrated.
- Produce final release notes, known-issues list, deployment/rollback instructions and backup verification.
- Obtain explicit user approval before production merge/deployment.

Exit criteria:
- All Phase 0–26 acceptance gates pass.
- No critical/high bugs remain; lower-priority issues are documented and accepted.
- Production release candidate is reproducible and rollback-ready.
- User explicitly approves the release.
- Production Worker, production D1 and GitHub Pages are changed only after that approval.

## 4. Parallel workstreams and dependencies

Development is authorized to proceed on development branches. Independent workstreams may advance in parallel where their requirements are settled:
- Account security: Phase 18.
- Character/banner/starter companion: Phase 19.
- Faction cinematic/co-main character: Phase 20.
- Branch/commander/voice: Phase 21.
- Academy: Phase 22.
- Hub/battle presentation: Phase 23.
- Existing progression/economy integration: Phase 24.
- Production art/audio: Phase 25.

Unresolved design decisions below block only the affected feature details; they do not pause unrelated work. Phases 26 and 27 depend on integration of the feature work. Any database or progression change must preserve existing accounts and existing V3 systems.

## 5. Canon decisions and remaining design questions

Confirmed direction to preserve during implementation:
1. “Terrafort Legion” remains the branch's canonical display name; “Land Defence” describes its operational domain.
2. Both specialist commissions — Concordant Vanguard Corps and Eclipse Directorate — unlock at World Rank 47 and require their own specialist examination. Do not substitute a Rank 30 unlock.
3. Eclipse Directorate identity remains The Obsidian Citadel, the black sun with a thin silver eclipse ring, and “Where light ends, our vigilance begins.”
4. The main-character creator uses five human archetypes (Hybrid, Mage, Knight, Ranger and Scholar), three elven archetypes, and thirty magical-creature archetypes. Ordinary real-world animals are excluded from the main-character roster; starter companion pets are a separate system.
5. Preserve the rule that branch-specific music does not play before branch selection; preserve Sound On/Sound Off and immediate audio/preference reset behavior.

The following details remain unresolved and must be implemented conservatively without inventing a user decision:
- Commander personality odds and how they relate to the existing commander-generation distribution.
- Whether the 24-hour story-support cooldown is per support character or account-wide.
- Whether academy lessons can be retaken for improved grades and how best/current grades are recorded.
- Whether the starter companion's +5% specialty bonus is additive or multiplicative; any implementation must be a single server-authoritative, capped modifier.
- The exact secure recovery-file proof/revocation flow. It must never contain passwords or MFA secrets and must never bypass normal authentication.
- Whether a separate neutral onboarding score is wanted before faction choice. Until clarified, keep the established no-music-before-branch-choice behavior.


## 6. Current state and next action

- This is an active Version 3 development program, not a new game version.
- Existing Version 3 phases 0–16 and merged work remain in scope and must be preserved.
- The specialist-branch canon and shared World Rank 47 threshold are now formalized in the active development PR; the shared constant is wired into the existing progression logic.
- On PR #193 commit `c4186f2`, Worker/D1 integration, gathering and browser onboarding checks passed. The procedural 3D job is still running; those results do not certify later code commits.
- PR #194 carries the current 38-lineage anatomy refinement and stricter GLB landmark validation. Its Blender generation/validation run must complete against the final PR head before those changes can be treated as verified.
- The separate Cloudflare Workers Builds check for the `grand-concordance-rpg` production service reported failure. Its dashboard build details are not exposed through the repository check output, so this remains an external deployment-pipeline investigation; no manual production deployment was issued.
- PR #181 remains unmerged and must be reconciled against the current asset generator and PR #184, not blindly merged.
- Production `main`, production Worker/D1 and GitHub Pages remain untouched. No production deployment is authorized by this roadmap update.
- Continue implementation and testing on development branches. Resolve remaining questions only when their affected feature is reached.
- Final production merge/deployment remains gated by complete acceptance, security, performance, backup/rollback checks and explicit user approval.

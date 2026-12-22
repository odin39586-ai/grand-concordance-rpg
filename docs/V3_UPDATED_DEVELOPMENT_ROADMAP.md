# Version 3 Updated Development Plan — Design Revision and Remaining Work

**Status:** Draft for user review; no new gameplay implementation authorized yet.  
**Game version:** Version 3 — revised opening and systems integration (not a new version).  
**Base:** Existing `version-3-development` work, with the opening-design revision attached.  
**Review branch:** `version-3-opening-design-review`

## 1. Continuity and release policy

This plan extends the existing Version 3 program. Phases 0–16 and all merged V3 work remain in scope and must be included in the eventual V3 release. The new phases below add the user's opening experience, resolve design conflicts, improve older systems, integrate the faction paths, and finish remaining production-quality and release work.

This plan does not declare V3 complete. It does not turn prototypes into production-ready assets. It does not authorize production deployment. Development remains paused until the user reviews and approves this plan.

## 2. Existing Version 3 baseline — preserved

The existing tracker records:
- Phase 0: architecture, safety, readiness, backup/restore and accessibility foundations implemented; Cloudflare account-monitor verification and runtime profiling remain.
- Phase 1: account identity/onboarding/faction entry tested and complete against the earlier design; this phase must be revised to match the new opening specification.
- Phase 2: roster, lineage progression, character campaigns, bonds, equipment, skills and awakening tested/complete; integrate the six starter archetypes without deleting the larger lineage/creature systems.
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
- Six starter archetypes: Human Berserker, Human Bowman, Human Sorcerer, Elven Ranger, Elven Mage, Elven Healer.
- Gender-aware 3D rotating preview; basic primary and optional pattern colors.
- Archetype stats, three starting abilities, pre-7-star status and final confirmation.
- Account banner shapes/colors and dynamic account name, faction and World Rank fields.
- Starter dog/cat/bird/raven companion creator, optional pattern, name and Power/Defence/Health specialty.
- Apply the selected +5% specialty bonus through server-authoritative, capped stat logic.
- Enforce main-character appearance lock until World Rank 30, banner edit lock until World Rank 10 and companion edit/switch lock until World Rank 20.
- Preserve the wider 35-lineage creature roster, existing collection, evolution, skills, equipment and awakening features.

Exit criteria:
- All six archetypes and both genders render correctly.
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

Exit criteria:
- Unlock matrix is implemented consistently on server and client.
- No bypass via direct API calls, replayed requests or stale client state.
- Economy simulations and progression tests show sustainable rewards/costs.
- All previous V3 features remain reachable and usable at their intended ranks.

### Phase 25 — Production-quality 3D characters, environments, animation, cinematics and audio
**Purpose:** Move the existing procedural 3D work from technical prototypes toward approved game-ready assets.

Work:
- Reconcile PR #181's missing anatomy improvements with the current Phase 15 generator without regressing PR #184.
- Improve six starter archetype rigs/models, starter pet models, co-main characters, teachers, commanders, faction environments, academy rooms, hub buildings and battle stages.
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
- Browser tests for new-player and returning-player journeys in both factions and all starter archetypes.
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

After Phase 17 design decisions are approved, independent work may proceed in parallel:
- Account security: Phase 18.
- Character/banner/starter companion: Phase 19.
- Faction cinematic/co-main character: Phase 20.
- Branch/commander/voice: Phase 21.
- Academy: Phase 22.
- Hub/battle presentation: Phase 23.
- Existing progression/economy integration: Phase 24.
- Production art/audio: Phase 25.

Phases 26 and 27 depend on integration of the feature work. Phase 17 is the design gate for all streams. Any database or progression change must preserve existing accounts and existing V3 systems.



### Decisions already established by the project's canonical history

These points should no longer be treated as open questions:

1. **Terrafort Legion remains the canonical branch name.** Do not replace it with “Land Defence” in saved data, APIs, or player-facing branch identity. A descriptive subtitle may explain its land/territorial role, but the established name remains.
2. **Specialist branch access remains World Rank 47 plus the required exam.** This applies to the Concordant Vanguard Corps and Eclipse Directorate. Do not lower the specialist unlock to World Rank 30 or conflate the specialist exam with initial core-branch selection.
3. **Branch-specific music remains locked until a player chooses a branch.** The existing Sound On/Sound Off control is retained, and account reset immediately stops playback and clears the sound preference. A neutral pre-branch onboarding score is not authorized by the current canon and must not be introduced unless the user explicitly changes this rule.

These decisions preserve the established branch identity, rank gate, and audio behavior. They do not resolve the remaining design questions below.

## 5. Review decisions required from the user

Before feature implementation begins, review these specific conflicts and proposals:
1. Is “Land Defence” the display name for Terrafort Legion, or should Terrafort Legion remain the branch name?
2. Should the joint specialist/Concordant Vanguard preview unlock at World Rank 30 as in the new opening description, or retain the earlier special-exam/Rank 47 rule?
3. Are the three commander personalities equally likely (one-third each)? The original “50/50” wording does not define a three-way distribution.
4. Is the 24-hour support cooldown per support character or account-wide? Proposed: per support character.
5. Can academy classes be retaken to improve grades? Proposed: yes, with a clear record of best/current grade and no duplicate rewards.
6. Confirm the +5% starter companion specialty bonus and whether it is additive or multiplicative. Proposed: apply as a single capped modifier in the server stat calculation.
7. Approve the secure recovery-file model: no passwords/MFA secrets inside; file is not a login credential; any recovery proof is revocable and tightly limited.
8. Confirm that original neutral fantasy music may play before faction/branch selection, while branch-specific music remains locked until branch selection. This revises the older “no music before branch choice” rule only for neutral onboarding music.
9. Confirm the six archetypes are the only starter main-character choices while creature lineages remain available in the broader roster/collection/world.

## 6. Current state and next action

- This is a planning revision, not a new game version.
- Existing Version 3 phases 0–16 and merged work are preserved.
- Latest pre-pause full CI run #50958130200 passed all four jobs.
- Latest pre-pause isolated development deployment #50958130160 passed both preflight and deployment.
- PR #181 remains unmerged and must be reconciled, not blindly merged.
- Production `main`, production Worker/D1 and GitHub Pages remain untouched.
- No new gameplay code, database migration, production deployment or merge is included in this review branch.

**Next action:** User reviews this design attachment and roadmap, then approves corrections or confirms the plan. Only after that approval should implementation resume on the Version 3 development branch.

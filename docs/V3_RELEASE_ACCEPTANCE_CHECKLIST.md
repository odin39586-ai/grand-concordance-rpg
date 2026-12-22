# Version 3 Release Acceptance Checklist

**Status:** Development in progress — not a release candidate.
**Production:** No production merge or deployment has been issued from this work.
**Rule:** A feature is not marked verified until its relevant commit-specific check, integration test, and acceptance evidence are available.

## Verified on the current development effort

- [x] Specialist commission definitions formalize Concordant Vanguard Corps and Eclipse Directorate at World Rank 47, each with its own entrance examination.
- [x] Eclipse Directorate canon is recorded: The Obsidian Citadel, black sun with a thin silver eclipse ring, and “Where light ends, our vigilance begins.”
- [x] Specialist unlock constant is wired into the existing rank offer and progression threshold.
- [x] Worker/D1 integration checks passed on PR #193 run #1233. The separate full run #1238 belongs to PR #194 and passed all four jobs, including the 3D prototype job.
- [x] Gathering and specialist-branch tests passed on PR #193 run #1233 (91 tests, 0 failures). PR #194 run #1238 also passed its gathering job.
- [x] The earlier PR #193 run #1229 passed browser onboarding after correcting a test fixture that incorrectly used the Rank 47 Eclipse Directorate as a starting branch.
- [x] Development roadmap now distinguishes confirmed canon from unresolved decisions and no longer says development is paused.

## In progress

- [ ] PR #193 — specialist branch canon and Rank 47 integration: the latest full check on its current head has passed gathering/specialist tests, browser onboarding and Worker/D1 integration; the procedural 3D job remains in progress. The separate Cloudflare Workers Builds dashboard still requires review before any production release.
- [ ] PR #194 — lineage anatomy and GLB validation: strict build run #49 passed generation and GLB/rig/animation/PBR/render validation for all 38 lineage prototype packages; full check run #1238 passed all four jobs. Visual inspection confirms the models remain low-poly blockouts, with 0/38 production-approved. The latest full run #1240 has passed gathering, browser onboarding and Worker/D1 integration; its 3D job is still running. Follow-up geometry/PBR and animation refinements in commit `5675389` are being rebuilt in asset run #52; do not count them as validated until that build passes. CI path filters include `scripts/**`.
- [ ] PR #181 — older anatomy refinement: keep this stale/conflicted PR out of the merge path; close it as superseded after PR #194's newer refinements and checks are complete.
- [ ] PR #195 — branch-rank schema alignment: migration 0068 expands saved branch ranks from 1–50 to 1–100 while preserving existing rows. The regression test and full numbered migration-stack test passed on the previous head; D1 schema-gate coverage now also requires `v3_branch_progress` and `v3_specialist_offers`. Fresh full checks for the newest head are queued/running.

## Remaining release blockers

### Player journey and progression
- [ ] Complete and verify both Light and Dark first-player journeys from account creation through the first real mission.
- [ ] Complete branch selection, commander introduction, personalized letters, and all specialist unlock/acceptance flows.
- [ ] Finish specialist-commission progression beyond the entrance exam, including dedicated branch XP, promotion exams and rewards, without overwriting the player's core-branch identity.
- [ ] Complete the faction-specific ten-class academy presentation and ensure lessons, report cards, retry rules and rewards persist correctly.
- [ ] Connect the main hub, command centre, buildings, mission selection and staged battle presentation to saved player progress and server-authoritative rewards.
- [ ] Verify the World Rank unlock matrix across all V3 systems.

### Accounts and security
- [ ] Implement and security-test genuine MFA, recovery codes, step-up authentication and sensitive-setting protection.
- [ ] Complete rate-limited login lockouts, staff-reviewed unlocks, moderation appeals and restricted audit logging.
- [ ] Finish the secure recovery-packet design and implementation without storing passwords/MFA secrets or bypassing authentication.
- [ ] Verify reset and deletion behavior, including immediate music stop and clearing saved sound preference.

### Art, animation and audio
- [ ] Review every lineage prototype visually; the 38 front renders have now been inspected as a contact sheet and remain low-poly blockouts. See `docs/V3_PROCEDURAL_ASSET_REVIEW.md`; prototypes do not count as production-ready assets.
- [ ] Produce and approve release-quality character, companion, commander, teacher, environment, hub, academy and battle assets.
- [x] Zero-cost constraint confirmed by the user: all development, hosting, assets, music, tools and workflows must remain free. Do not use paid credits, paid tiers, paid assets or paid services. Build with open-source tools, procedural generation, original work and genuinely free resources only.
- [ ] Validate rigs, deformation, animation, texture budgets, LODs, loading fallbacks and low-powered-device performance.
- [ ] Complete distinct original branch music, onboarding/cinematic audio, voice direction and sound effects while preserving the no-music-before-branch-choice rule and Sound On/Sound Off controls.

### Economy, reliability and accessibility
- [ ] Complete cross-system economy and abuse review for banners, crafting, marketplace, guilds, gathering, events, PvP and progression.
- [ ] Test concurrency, idempotency, replay protection, account isolation, migrations and data recovery.
- [ ] Complete keyboard, touch, controller, reduced-motion, subtitles, contrast and screen-reader checks.
- [ ] Profile runtime, Worker CPU, database queries, asset sizes and load behavior on supported Chromebook-class hardware.
- [ ] Verify backups, restore, rollback rehearsal, monitoring and Cloudflare account alerts.

### Release
- [ ] Reconcile all development PRs against the latest `version-3-development` branch and merge only after review and passing checks.
- [ ] Run all migrations and full acceptance tests from a clean checkout.
- [ ] Produce release notes, known-issues list and deployment/rollback instructions.
- [ ] Verify the release candidate and obtain explicit user approval before changing production `main`, the production Worker/D1 database or the GitHub Pages backup.

## Production safety

The development PRs do not authorize a production release. Keep the production Worker and GitHub Pages backup unchanged until every release gate above is satisfied and the user explicitly approves deployment.


## Verification refresh — 2026-12-22

- [x] PR #194 refined generator commit `5675389` passed full Version 3 check run #1240, including all four jobs: gathering, real-browser onboarding, Worker/D1 integration and procedural 3D generation/GLB validation.
- [x] The strict 38-lineage build run #49 remains the current downloadable review artifact. A later CI job label incorrectly said 35; the workflow label has now been corrected to 38 in PR #194 commit `2049403`. That label-only commit is awaiting its own run.
- [ ] PR #194 dedicated asset build run #52 is still pending at Blender installation; do not mark it passed until it completes.
- [ ] PR #193 current full check run ID `51132791735` has gathering, browser onboarding and Worker/D1 integration passed; its procedural 3D job is still running.
- [ ] PR #195 current full run ID `51132640610` has gathering and Worker/D1 integration passed; browser onboarding and procedural 3D are still running.
- [ ] PR #195 migration 0068 remains development-only. It has passed the gathering/migration/D1 schema regression checks on its latest observed run, but must still pass the complete workflow and be reviewed before merge.

The generator's successful automated validation does not change the visual-art gate: 0/38 lineage models are production-approved. No production merge, D1 migration, Worker deployment or Pages update has occurred.


### Completed CI refresh

- [x] PR #193 full Version 3 check run ID `51132791735` completed successfully across all four jobs: gathering/specialist tests, browser onboarding, Worker/D1 integration and procedural 3D generation/GLB validation. Its 38-lineage prototype artifact uploaded successfully (artifact ID `17579666752`; 29,999,841 bytes).
- [ ] PR #194 follow-up CI run #1252 and dedicated asset build #53 are running for the workflow-label correction commit `2049403`.
- [ ] PR #195 run ID `51132640610` has gathering and Worker/D1 integration passed; browser onboarding and procedural 3D remain in progress at the latest poll.


### Latest follow-up state

- [ ] PR #194 check run #1252 (ID `51133933121`) passed gathering and Worker/D1 integration but failed browser onboarding in the existing collection-screen visibility test (14 passed, 1 failed; the collection view remained hidden after the test's direct navigation call). Its 3D job was still running at the latest poll. Do not describe this run as fully green.
- [ ] PR #194 check run #1256 (ID `51134486131`) is running against the lofted humanoid torso mesh refinement; all four jobs were in progress at the latest poll.
- [ ] PR #194 dedicated asset build #55 (ID `51134486135`) is running; Blender setup/generation/validation have not yet completed.
- [ ] PR #195 full run #1249 (ID `51132640610`) has gathering, browser onboarding and Worker/D1 integration passed; its procedural 3D job remains in progress.
- [ ] The successful PR #193 run ID `51132791735` remains valid for its tested head. A subsequent documentation-only checklist commit has its own workflow run and must be checked separately before that newest head is called fully green.


### Specialist promotion reward audit

- [x] Found and corrected a specialist progression gap: the Concordant Vanguard Corps had an approved specialist exam and rank ladder but was missing from the branch-promotion reward table. Its promotion endpoint therefore could not issue the required branch supplies.
- [x] Added a defined Vanguard reward package (6 wood, 6 stone, 6 essence at rank 2) and verified the existing rank-based scaling through a regression test; Eclipse Directorate reward behavior is also covered.
- [ ] New commit `07a5bc4` requires a fresh full CI run before this fix is considered validated.

## Latest repository reconciliation — 2026-12-22

- [x] PR #193 merged into `version-3-development` as commit `a529beca765878a3ed2d9576c9091ddf41753e8a`. Its latest head-specific full CI run #1261 passed all four jobs: gathering/specialist progression, browser onboarding, Worker/D1 integration, and procedural 3D prototype validation.
- [x] PR #194 merged into `version-3-development` as commit `991258fccf24b34557df3d45921e69ed0c96f04f`. Its latest head-specific full CI run #1260 and dedicated prototype build #56 passed. This verifies the procedural build and validation pipeline only; the 38 lineage models remain technical blockouts, with 0/38 approved as production art.
- [ ] PR #195 remains open and draft. Migration 0068 and its migration/schema regression coverage have passed gathering, browser onboarding, and Worker/D1 checks on run #1249; its procedural 3D workflow job was still running at this reconciliation. Do not merge until the full run completes successfully and the PR is reviewed.
- [ ] The new development-branch merge commits have fresh full CI runs queued/running; verify those runs before treating the updated development branch as green.
- [ ] PR #192 remains a documentation-only draft based on an earlier development head; reconcile it against the latest development branch before considering it for merge.
- [ ] The stale anatomy PR #181 remains excluded from the merge path pending a deliberate supersession/closure decision.
- [ ] Account MFA, recovery codes, and step-up authentication; complete Light/Dark player journeys; production-quality art/audio; cross-system economy/security/load audit; Chromebook performance/accessibility; backup/restore/rollback rehearsal; and final release acceptance remain open.

**Production safety reaffirmed:** `main` remains at `d85914d49ebae05029011b23658c17cdf07373b8`. No production Worker deployment, production D1 migration, or GitHub Pages update was performed. All work above remains on `version-3-development`.

## Parallel development reconciliation — 2026-12-22 (latest pass)

- [ ] **PR #198 — branch rank cap refresh:** refreshed migration 0068 and its tests onto the current development base. In run 51148125080, gathering, Worker/D1 integration and browser onboarding passed; procedural 3D validation was still running at the latest poll. The PR is open/draft and mergeable; no merge has been performed.
- [ ] **PR #199 — readiness route deduplication:** removed the second duplicate /api/ready handler and added a one-handler regression test. The first run exposed a missing closing }); in the new test. That syntax error has been corrected in commit 6ebe6ec. In the fresh run 51149073035, gathering and Worker/D1 integration passed; browser onboarding and procedural 3D validation were still running. Do not mark the PR green until all jobs complete.
- [ ] **PR #196 — account reset ownership audit:** extended the audit from migration structure into route-level review of guilds, treasury, marketplace/crafting, PvP/tournaments, events, transport, housing/settlement, banners, companions, exploration, campaigns, academy, skills, equipment, character stories and mission rooms. The audit remains partial; no reset SQL has been changed. Reset is still a release blocker.
- [ ] **PR #200 — MFA specification:** the free-only TOTP design and security gates are documented; MFA is not implemented, enabled or tested as a complete flow. Secret configuration must be handled in Cloudflare settings, never in chat.
- [ ] **PR #197 — this verification document:** status refresh only; it does not implement game systems.

The previous PR #195 branch is superseded for active review by refreshed PR #198. Keep PR #195 out of the merge path. Do not merge any of these PRs automatically.

### Reset audit conclusions

The route audit confirms that a correct reset cannot be a generic DELETE WHERE user_id=? sweep. Guild leadership and history, pending marketplace escrow, active PvP/mission participation, shared events, indirect housing/farm rows and V2 roster mirrors require explicit lifecycle handling. The reset implementation must be a fixed reviewed table list, atomic, and tested with multiple accounts plus shared-world fixtures.

### Current production boundary

All these changes remain in development pull requests. Production main, the production Cloudflare Worker/D1 database, and the GitHub Pages backup remain unchanged. No paid services, paid credits or paid assets have been used.

### CI results refreshed — 2026-12-22

- [x] PR #199 duplicate readiness handler fix — head `6ebe6ec4fb5c47bcd97b08a1099a06986ff65fb2`; full Version 3 run `51149073035` completed successfully across all four jobs (gathering, Worker/D1 integration, browser onboarding and procedural 3D prototypes).
- [ ] PR #198 branch rank 1–100 schema refresh — head `6eb037651e359c8f150869bb48bdcddec70da7ad`; run `51148125080` has gathering, Worker/D1 integration and browser onboarding passed; procedural 3D validation remains in progress at this check. Keep it unmerged until the final job completes and migration review is complete.
- [x] PR #199's first test edit had a syntax error; corrected before the successful full run. Its readiness test now asserts exactly one route declaration.
- [ ] Account reset remains audit-only; no deletion implementation is approved by these checks.

### Additional regression coverage — 2026-12-22

- [ ] PR #201 — account-reset audio timing test: adds an assertion that branch music stops at the start of reset, before the client waits for pending cloud saves. It is test-only and does not alter reset behavior. The PR is open/draft; its workflow run `51150383079` was queued at the latest check.
- [ ] PR #198 — full check run `51148125080` still has only the procedural 3D prototype job outstanding; the other three jobs remain successful.
- [x] PR #199 — all four jobs in run `51149073035` completed successfully. The duplicate readiness handler fix and its one-route regression assertion are verified on that PR head.
- [ ] The expanded account reset audit now also covers the initial V1/V2 migration stack and distinguishes personal world-action receipts from persistent shared realm simulation. The audit is not yet a complete reset implementation.


### Verification refresh — latest poll, 2026-12-22

- [x] PR #199 run `51149073035`: all four jobs completed successfully. The readiness route deduplication and one-route regression test are verified on PR #199's head.
- [ ] PR #198 run `51148125080`: gathering, Worker/D1 integration and browser onboarding completed successfully. Procedural 3D job `157961114657` remains in progress at this poll, currently installing the free open-source Blender environment. Do not call the full run complete yet.
- [ ] PR #201 run `51150383079`: gathering, Worker/D1 integration and browser onboarding completed successfully. Procedural 3D job `157969018237` remains in progress, generating the 38 lineage-specific prototype assets. Do not call the full run complete yet.
- [x] PR #201's test-only change asserts branch audio stops immediately when reset begins, before waiting for pending cloud saves; successful reset still clears the sound preference. No reset implementation was changed.
- [x] PR #196 route-level audit extended to mission combat/movement telemetry, persistent shared-world effects, housing/farm ownership, transport and mount lifecycle. The audit remains partial and documentation-only; no reset SQL or migration has been written.
- [ ] The next reset work remains a complete route/schema cross-check followed by an explicit atomic lifecycle plan and multi-account/shared-world integration tests. Generic user_id deletion remains prohibited.
- [ ] PR #200 still documents MFA only; the TOTP/recovery-code flow is not implemented or enabled.

All these are development-branch/draft-PR activities. No merge to production `main`, Worker deployment, production D1 migration or Pages update occurred.


### Latest CI completion — 2026-12-22

- [x] PR #201 — reset audio timing regression guard: run `51150383079` completed successfully across all four jobs (gathering, Worker/D1 integration, browser onboarding and procedural 3D prototype validation). This verifies the test-only change on that PR head; it does not mean the account-reset implementation is complete.
- [ ] PR #198 — branch-rank cap migration: run `51148125080` still has its procedural 3D job in progress at the latest poll. The other three jobs passed. The migration remains unmerged pending full CI and schema/migration review.
- [x] PR #199 — readiness route deduplication: run `51149073035` completed successfully across all four jobs.
- [ ] PR #196 — reset audit has gained another route-level pass, but remains documentation-only and incomplete. No reset SQL/migration or destructive behavior has been introduced.
- [ ] PR #200 — MFA remains a design specification, not an implemented security feature.

All PRs remain draft/open and based on `version-3-development`. Production `main`, Cloudflare Worker/D1 and GitHub Pages backup remain unchanged.


### Procedural asset artifact verification — PR #201 head

- [x] Run `51150383079` generated and validated 38 distinct lineage-specific GLB prototype packages, rig descriptions, seven animation tracks, PBR maps and four review renders per prototype.
- [x] The 381-file artifact uploaded successfully: [grand-concordance-v3-procedural-3d-prototypes](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51150383079/artifacts/17586836244) (artifact ID `17586836244`, 54,506,081 bytes).
- [ ] Production-ready lineage assets remain **0/38**. The successful automated geometry/rig/export validation is a technical prototype gate, not an art-direction or final-quality approval.
- [ ] PR #198 head-specific run `51153632252` completed successfully across all four jobs (gathering, Worker/D1 integration, browser onboarding and procedural 3D prototypes). This validates the migration test head, not production deployment.

### Reset audit follow-up

- [x] PR #196 now records the exact existing reset handler deletion list and flags pending account-deletion requests and temporary login-throttle state for explicit policy. Reset remains incomplete; no SQL or API behavior changed.


### Additional cross-system lifecycle audit — 2026-12-22

- [x] PR #196 now includes direct route-semantic review of guild invitations and Warden succession, treasury withdrawals/deposits, marketplace escrow, PvP queues/active matches/tournaments, seasonal rewards and shared event/world state.
- [x] Reset test requirements now explicitly cover multi-account guild succession, pending treasury payout cancellation, one-time marketplace escrow return, PvP forfeit handling, and preservation of shared boss/invasion/world progress.
- [ ] All of these remain audit/test-plan work. The existing reset endpoint still does not perform the required complete lifecycle cleanup.
- [ ] PR #198's strengthened migration test was committed as `2e09d2352e91738a51cb11902790eecb5e29315a`. New full CI run `51153632252` completed successfully across all four jobs for the current PR head.
- [x] Phase 17 roadmap review branch now records the established Terrafort Legion name, World Rank 47 specialist exam gate, and no-music-before-branch-selection rule. This branch is 104 commits behind development and is not merge-ready; the current PR #192 canon register already carries the important decisions.

No merge to production `main`, production D1 migration, Worker deployment or Pages update occurred.


## Latest parallel-work reconciliation — 2026-12-22

- [x] PR #193 is merged into `version-3-development`; specialist branch definitions, Rank 47 entrance exams and the missing Concordant Vanguard promotion reward were integrated and validated by the head-specific CI recorded above.
- [x] PR #194 is merged into `version-3-development`; the procedural 3D generator and validation workflow passed. This verifies the pipeline, not final art quality: 38 lineage packages remain blockout/prototype assets and 0/38 are approved production art.
- [ ] PR #198 replaces superseded PR #195 on the current development base. Its latest head is `2e09d2352e91738a51cb11902790eecb5e29315a`; run `51153632252` has gathering, Worker/D1 integration and browser onboarding passed, while procedural 3D remains in progress at the latest poll. Migration 0068 must not be considered fully verified until that fourth job passes and the diff is reviewed.
- [ ] PR #196 remains an audit-only draft. Its latest audit commit `a1eccbebb7deaaaf5ee4a93e02dd2bedc9704c95` adds source-level tracing for character material/evolution/awakening claims, companion progression mirrors, skill wallets/unlocks, equipment loadouts, academy reward writes, campaign claims and endgame XP writes. The audit remains incomplete; no reset SQL, migration or endpoint behavior has changed.
- [ ] PR #197 is the documentation-only checklist branch receiving this reconciliation; verify its own workflow run before treating the checklist update as CI-validated.
- [ ] PR #198's branch-rank migration test covers multiple users, existing-row preservation, foreign-key integrity, rank 100 acceptance, rank 101 rejection, and account-delete cascade isolation. Review migration behavior and full workflow result before merge.
- [ ] PR #199's duplicate-readiness-route fix remains separately verified by its four-job passing run; reconcile it with the latest development base before merge.
- [ ] PR #200 is an MFA implementation specification only. TOTP enrollment, encrypted secret storage, recovery codes, challenge-before-session login, replay protection and browser settings remain unimplemented.
- [ ] PR #201 adds a reset-audio timing regression guard and passed its four-job workflow. It is test-only; it does not complete account-reset cleanup.

Production boundary remains unchanged: no development PR is automatically merged to `main`; no production D1 migration, Worker deployment or GitHub Pages backup update is authorized. Free-only development remains mandatory.


### Latest verification and live-room reset boundary — 2026-12-22

- [x] PR #198 head `2e09d2352e91738a51cb11902790eecb5e29315a` completed run [#1268](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51153632252) successfully: all four jobs passed. Migration 0068 is still an open draft PR and has not been merged or deployed.
- [x] PR #196 audit advanced to `649d6f8b44e1e284ae28f1901eab2e3c19d9d171`; the latest review traced Durable Object shared mission state, companion V2/V3 roster mirrors, transport travel reconciliation, and housing/farm indirect ownership.
- [ ] New reset blocker: live mission state is stored in the `WorldRoom` Durable Object's shared-world object (mission participants, character records, player positions and combat state). Reset must coordinate a player-scoped removal/forfeit operation without erasing other players' shared mission/boss/turn-battle state. D1-only cleanup is insufficient.
- [ ] The audit is still documentation-only. No reset SQL, Durable Object operation, migration or API behavior was changed.
- [ ] Production art approval remains 0/38. Procedural pipeline success is not a production-quality art approval.


## Verification refresh — 2026-12-22 (latest development pass)

- [x] PR #198 run [#1268](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51153632252) passed all four CI jobs for head `2e09d2352e91738a51cb11902790eecb5e29315a`. Its 1–100 branch-rank migration and multi-account preservation test are verified in CI; PR remains open/draft and is not merged.
- [x] PR #196 audit now includes the Durable Object shared mission-room boundary and companion/roster, vehicle travel and housing/farm indirect ownership. Latest recorded audit head before this checklist refresh: `649d6f8b44e1e284ae28f1901eab2e3c19d9d171`. Still audit-only; no executable reset behavior.
- [x] PR #200 MFA specification now includes the actual login/session integration points in `worker/src/index.js`: password-login's only session-creation point, registration's initial session, shared `sessionUser()` guard, and policy rechecks required before MFA challenge session issuance.
- [ ] PR #202 introduces isolated TOTP, AES-256-GCM secret encryption, account/purpose AAD, and salted recovery-code hashing primitives. It is not a complete MFA implementation. An early CI run caught test/validation defects; those were corrected, and the latest head `89ec86cfcab17f89913791a01e27f88b0e3742cc` is undergoing a fresh four-job CI run. Gathering (including the recovery-code tests) and Worker/D1 integration have passed; browser onboarding and procedural 3D are still running. Do not mark the PR verified until that exact head passes.
- [ ] PR #202 does not add MFA schema, enrollment/login endpoints, challenge issuance/consumption, recovery-code lifecycle, browser UI, rate limits or enforcement. MFA remains disabled.
- [ ] Production art remains 0/38 approved. Prototype pipeline validation is not final art approval.

All work remains on development branches. No production `main` merge, production D1 migration, Worker deployment or GitHub Pages update occurred. Free-only constraint remains in force.


### MFA crypto CI update

- [x] Latest PR #202 head `89ec86cfcab17f89913791a01e27f88b0e3742cc` has passed the gathering suite (including RFC TOTP vectors, AES-GCM account/purpose isolation, tamper rejection, and salted recovery-code tests) and Worker/D1 integration.
- [ ] Browser onboarding and procedural 3D jobs are still in progress on run [#1277](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51156204948). The crypto primitives are not complete/accepted until all four jobs finish successfully.


### Cross-workstream verification refresh — 2026-12-22 (latest observed)

- [x] PR #198 branch-rank migration 0068 and multi-account/FK-preservation regression tests passed all four workflow jobs on exact head `2e09d2352e91738a51cb11902790eecb5e29315a` (run ID `51153632252`). PR remains open/draft for review; migration has not been applied to production.
- [ ] PR #202 MFA crypto primitives are partially verified on exact head `89ec86cfcab17f89913791a01e27f88b0e3742cc`, run ID `51156204948`: gathering, browser onboarding and Worker/D1 integration passed; procedural 3D job was still running at the latest poll. Do not mark the PR fully green until that fourth job completes. This PR remains isolated crypto primitives, not end-to-end MFA.
- [ ] PR #196 account-reset ownership audit has an additional permanent-account-deletion route finding. The current deletion route directly removes founder-owned guild rows and duty assignments before deleting the user, without the full shared-lifecycle reconciliation described in the audit. This is documentation-only; neither reset nor permanent deletion behavior has changed.
- [ ] The 38 lineage GLB outputs remain technical prototype blockouts, with 0/38 production-approved. Successful generator/validation CI is not an art-quality approval.
- [ ] All work remains on development branches. No production `main` merge, production D1 migration, Worker deployment or GitHub Pages backup update has occurred.


### Latest MFA hardening check — 2026-12-22

- PR #202 advanced to head `b8c16d754115b1d9f9d474b85b9c5d7b957273e6`. The Base32 decoder now rejects impossible encoded-length classes in addition to invalid characters and non-zero residual padding bits; regression cases cover impossible 1-, 3- and 6-symbol inputs.
- CI run `51157671492` (run #1279) is active for this exact head. Gathering tests/syntax have passed; Worker/D1, browser onboarding and Blender/procedural 3D checks were still running at the latest poll. Do not mark the full run green yet.


### MFA primitive verification refresh — 2026-12-22 (run #1279)

- [x] PR #202 exact head `b8c16d754115b1d9f9d474b85b9c5d7b957273e6`: gathering/syntax, Worker/D1 integration, and real-browser onboarding jobs passed in run [#1279](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51157671492).
- [ ] The procedural 3D job is still generating the 38 lineage prototype packages; validation and artifact upload have not yet run. The full four-job run is therefore not complete.
- [ ] PR #202 remains cryptographic primitives only. It does not enable MFA or implement enrollment, challenge/session flow, recovery-code lifecycle, UI, rate limits or enforcement.
- [ ] The 38 generated lineage assets remain blockouts; automated export success does not count as production-art approval.

No merge, production migration, Worker deployment or Pages update was performed.


### Parallel development refresh — 2026-12-22

- [ ] PR #202 run #1279 remains active. Gathering, Worker/D1 integration and browser onboarding passed; the 3D prototype job is still generating its 38 lineage packages. MFA remains crypto primitives only.
- [ ] PR #203 adds branch-rank progress boundary and invalid-input regression tests. Run #1280: gathering and Worker/D1 integration passed; browser onboarding and procedural 3D checks were still running at the latest poll.
- [ ] PR #204 adds negative-case tests for invalid TOTP parameters/timestamps, malformed AES-GCM context/ciphertext, and bounded recovery-code issuance. It is a stacked draft containing PR #202's primitives; review #202 before #204. CI has not yet appeared for the updated head/base.
- [ ] PR #196 audit now specifies a recoverable cross-system reset sequence spanning D1 and the shared-world Durable Object, including idempotent retry and failure-injection requirements. Documentation only; no reset implementation has changed.
- [ ] PR #203 and PR #204 remain unmerged drafts. No production deployment or migration has been performed.

### Verified parallel checks and MFA hardening — 2026-12-22

- [x] PR #202 exact head `b8c16d754115b1d9f9d474b85b9c5d7b957273e6` passed all four CI jobs in run [#1279](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51157671492): gathering, Worker/D1 integration, browser onboarding and procedural 3D validation.
- [x] PR #203 exact head `1fcb78daf3b770b24cd08d9a846de190746d86d0` passed all four CI jobs in run [#1280](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51158694988).
- [x] PR #204's MFA crypto branch now rejects non-canonical base64url encodings before key/recovery material is accepted. The negative-case test helper's over-escaped base64 replacement regex was corrected, and a non-canonical key encoding case was added.
- [ ] PR #204 latest head `056b6653769728c2c3b7ce76a8459eb4a42d8289` has no GitHub Actions workflow run recorded yet. The branch compares cleanly against `version-3-development` (21 commits ahead, 0 behind); its checks must still be triggered and pass before it can be considered verified. It remains a stacked draft dependent on PR #202.
- [ ] PR #202 remains isolated MFA cryptography only; enrollment, schema, login challenge/session integration, recovery-code consumption, UI, throttling and enforcement are not implemented. MFA remains disabled.
- [ ] PR #203 is test coverage only; it does not implement additional rank progression behavior.
- [ ] 3D lineage assets remain 0/38 production-approved. The procedural job validates technical packages, not final art quality.

All of the above remains development-only. No PR was merged by this update; production `main`, D1, Worker and GitHub Pages remain untouched.

### Latest security and branch-audio verification — 2026-12-22

- [x] PR #202 exact head `b8c16d754115b1d9f9d474b85b9c5d7b957273e6`, run [#1279](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51157671492): all four repository CI jobs passed.
- [x] PR #203 exact head `1fcb78daf3b770b24cd08d9a846de190746d86d0`, run [#1280](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51158694988): all four repository CI jobs passed.
- [x] PR #204 now hardens base64url decoding against non-canonical encodings and TOTP verification against invalid persisted replay-step state. Regression cases cover malformed keys and invalid replay-state values.
- [ ] PR #204 exact head `acb6c23cead30ff9c3d426635616a723deb8c034`, run [#1283](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161105222): gathering and Worker/D1 passed; browser onboarding and procedural 3D checks are still running. Its separate Cloudflare Workers Builds status is failed and needs dashboard investigation before release; no deployment was initiated by this work.
- [x] PR #201 now includes a test that Terrafort, Naval, Aerial and Vanguard use four distinct eight-chord progressions, in addition to the immediate-reset audio guard.
- [ ] PR #201's earlier run [#1285](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161285671) exposed a test-file editing error; the test file was corrected and the new head `6360cd35e8d5dfc170c72c879f32810d26c57677` is running fresh CI [#1286](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161655480). Do not treat this PR as green until all four jobs pass.
- [ ] MFA remains disabled and incomplete as an end-to-end account feature. PR #202/#204 cover isolated cryptographic primitives and tests only; schema, enrollment, login challenge/session integration, recovery-code consumption, UI, throttling and enforcement remain.
- [ ] The 38 lineage GLBs remain technical blockouts, 0/38 production-approved. Automated procedural validation is not final art approval.

No PR was merged by this refresh. Production `main`, production D1, Worker deployment and GitHub Pages backup remain unchanged.

### CI poll — latest observed 2026-12-22

- PR #204 run #1283 now has gathering, Worker/D1 integration and browser onboarding passed; procedural 3D generation is still running. The separate Cloudflare Workers Builds check remains failed at build ID `05df3d16-fe4b-4d07-9b13-b681c123f664`; its dashboard provides no failure detail in the GitHub check summary.
- PR #201 latest head `55d5edd1d5794bd94ffe2b64fa861effaf68c192`, run [#1287](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161816260): gathering passed; Worker/D1 and browser onboarding are still running; procedural 3D generation is queued/running. An earlier run failed due to a test-file syntax issue; the latest head removes the orphaned fragment and restores the full existing music regression test.
- Do not treat either PR as fully verified until all four jobs complete successfully. The 3D job is still generating assets and has not reached GLB validation or artifact upload.

### Completed CI poll and 3D validator expansion — 2026-12-22

- [x] PR #204 exact head `acb6c23cead30ff9c3d426635616a723deb8c034`, run [#1283](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161105222): all four repository CI jobs passed, including browser onboarding and procedural 3D generation.
- [x] PR #201 exact head `55d5edd1d5794bd94ffe2b64fa861effaf68c192`, run [#1287](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161816260): all four repository CI jobs passed. The four primary branch music progression checks and immediate reset-stop guard are green.
- [x] PR #204 generated and validated 38 procedural prototype packages; artifact [17590104071](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51161105222/artifacts/17590104071), 54,418,454 bytes. The validator reports distinct GLBs, rigs, seven animation tracks, PBR maps and four review renders per lineage. This remains prototype output, 0/38 production-approved.
- [ ] PR #205 adds stricter checks for real vertex geometry, non-degenerate bounds, per-vertex four-influence skin weights and mesh-to-skin binding. Its run [#1290](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51162854190) is still running; gathering passed and the other three jobs are in progress.
- [ ] The separate Cloudflare Workers Builds check on PR #204 remains failed for build `05df3d16-fe4b-4d07-9b13-b681c123f664`. GitHub exposes no diagnostic annotations or failure text; this is not the repository's four-job CI workflow and requires Cloudflare dashboard access to diagnose. No production deployment was triggered by these PRs.
- [ ] MFA remains a crypto-only foundation. End-to-end enrollment, persistent MFA schema, login challenge/session integration, recovery lifecycle, UI, throttling and enforcement are not implemented. MFA remains disabled.
- [ ] Account reset remains incomplete at implementation level; PR #196 is an ownership/lifecycle audit, not a reset cleanup implementation.

No PR merged to production. `main`, production D1, the Cloudflare Worker and GitHub Pages backup remain unchanged.

### New parallel regression work — 2026-12-22

- [ ] PR #205 [3D geometry and rig validation](https://github.com/odin39586-ai/grand-concordance-rpg/pull/205), run [#1290](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51162854190): gathering passed; Worker/D1 passed; browser onboarding and procedural 3D generation remain in progress. The validator now checks real POSITION geometry, finite non-degenerate bounds, JOINTS_0/WEIGHTS_0 coverage and skin-bound mesh nodes.
- [ ] PR #206 [cross-account reset isolation](https://github.com/odin39586-ai/grand-concordance-rpg/pull/206), run [#1291](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51163127520): all four jobs are running. Adds a second account to the Worker integration scenario and verifies resetting the first account does not remove the second account's save or session.
- [x] PR #201 branch music/reset regression and PR #204 MFA crypto negative cases both have all four repository CI jobs green.
- [ ] PR #205 and #206 remain test/validation-only proposals until their full CI runs pass and code review is complete. No merges or production changes.


### Follow-up CI results — 2026-12-22

- [x] PR #206 [cross-account reset isolation](https://github.com/odin39586-ai/grand-concordance-rpg/pull/206), exact head `1cb2c8dc82f2025b31818e3001891b362e74b59b`, run [#1291](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51163127520): all four repository CI jobs passed. The integration test confirms resetting one account leaves the second account's saved character and authenticated session intact. This is a focused isolation regression, not proof that the broader reset lifecycle is complete.
- [ ] PR #205 [3D geometry and rig validation](https://github.com/odin39586-ai/grand-concordance-rpg/pull/205), exact head `5b49c1d8062eb6a73f0a89fb50e4900cc50d9588`, run [#1290](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51162854190): gathering and Worker/D1 passed; browser onboarding failed at the collection-banner test because the expected eligible Light Classic recruit button was present in the DOM but reported hidden. The procedural 3D job was still running at the latest poll. Investigate the rendered visibility state; do not waive the test or claim this PR green.
- [ ] PR #205's browser failure is not yet classified as a code regression or a test-environment issue. The failure occurred at `tests/browser/v3-onboarding.spec.js:307`; the test expects the Light Classic CTA to be visible after loading a mocked light-campaign profile with World Rank 8 and five Classic Gems. Fourteen earlier browser tests passed.

No merge or deployment was performed. Production `main`, D1, Worker and Pages remain untouched.


### Account-reset security boundary follow-up — 2026-12-22

- [ ] PR #207 [preserve account security state during character reset](https://github.com/odin39586-ai/grand-concordance-rpg/pull/207), head `2def5fa5210ac913ef1b32176e9a6fdbe263f175`: Worker/D1 integration job passed, including the regression that a character reset does not clear the failed-login lockout. Browser onboarding and procedural 3D CI were still running at checklist update time. Full PR verification remains pending.
- PR #207 keeps pending account-deletion requests and account-deletion attempt throttles outside the character-reset deletion batch. This preserves the distinction between resetting a character and cancelling/deleting an account.
- PR #196's audit document now records this policy decision. The broader account-reset implementation remains incomplete: cross-system ownership cleanup and Durable Object reconciliation are still required.


### Latest 3D validation and onboarding roster results — 2026-12-22

- [x] PR #205 [3D geometry, skinning and animation-channel validation](https://github.com/odin39586-ai/grand-concordance-rpg/pull/205), exact head `a77b5f22fa1eddf753f9229bbe828be3db90d8f6`, Version 3 CI run [#1294](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166166546): all four repository jobs passed, including browser onboarding, gathering, Worker/D1 and procedural 3D validation. The earlier collection-banner visibility failure did not reproduce in this run. Diagnostic output is now emitted only if the button is hidden.
- PR #205's validator now checks that every required GLB animation is not merely named: each animation must contain channels and samplers, valid time/value accessors, at least two keyframes, valid target nodes/paths, and at least one animated rig joint. The separate prototype-build workflow remains subject to its own final status.
- [ ] PR #207 [preserve account security during character reset](https://github.com/odin39586-ai/grand-concordance-rpg/pull/207): browser onboarding, Worker/D1 and gathering passed; procedural 3D job was still running. Full CI pending.
- [ ] PR #209 [restore all 38 playable character lineages in onboarding](https://github.com/odin39586-ai/grand-concordance-rpg/pull/209): full CI queued/running. Scope includes five human, three elven and thirty magical creature choices, family-specific 3D onboarding previews, and legacy archetype compatibility. Not yet verified.
- [ ] PR #208 corrects the art manifest count and formatting; documentation-only, still open.

The 38 generated GLB packages remain prototypes and the production-approved count remains 0/38 until individual visual, deformation, animation and equipment review is completed.


### Free 3D prototype generation artifact

- [x] Free/open-source Blender prototype build [#60](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166049686) completed successfully on earlier head `39781ff12c25f36460f0f4c07ee882a290e0a902`. It produced the `grand-concordance-v3-procedural-3d-prototypes` artifact (54,396,798 bytes; SHA-256 `89d3a401b00d4bf6f9969dc857fc4106e972e13b8c9932cea6ba243d22b4d5c2`). This is a prototype package, not a production asset approval.
- [ ] Re-run the free prototype build against PR #205's latest animation-channel validator (build run #61) before treating the newest validator and generated output as a jointly verified pair.
- Production art review remains 0/38 approved. Each model still needs silhouette, topology, materials, deformation, animation, equipment and in-game scale review.


### Character roster integration verification update — 2026-12-22

- PR #209's browser suite passed on head `3b03362e2065866fe1b8a80306fb0fcf415f1749` in run [#1309](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51169211025), including the Version 1 and Version 2 browser fixtures updated for the 38-option creator. Worker/D1 and gathering also passed on that head. Its procedural 3D job was still running.
- Latest PR #209 head `c5a8e7b7aea9485c88e78bb03f5d92a40a7fecee`, run [#1310](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51169822595): Worker/D1 and gathering passed; browser onboarding and procedural 3D were still running. This head additionally asserts that all 38 playable archetype IDs exactly match the 3D asset manifest.
- PR #207 account-reset security boundary: browser onboarding, Worker/D1 and gathering passed; procedural 3D remained in progress. The reset-specific Worker integration regression passed, but the PR's full four-job check is not yet complete.


### Completed onboarding, reset-security and 3D validation refresh — 2026-12-22

- [x] PR #209 exact head `c5a8e7b7aea9485c88e78bb03f5d92a40a7fecee`, Version 3 run [#1310](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51169822595): all four jobs passed (gathering, Worker/D1 integration, real-browser onboarding, and procedural 3D generation/validation). The tested onboarding roster contains five human, three elven and thirty magical-creature lineages, and the roster IDs are checked against the 3D manifest. This is a verified PR head, not a merge.
- [x] PR #209 run #1310 generated, validated and uploaded its 38-lineage procedural prototype bundle. The pipeline result confirms technical package validation only; production art approval remains 0/38.
- [x] PR #207 exact head `2def5fa5210ac913ef1b32176e9a6fdbe263f175`, Version 3 run [#1306](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166299707): all four jobs passed. Character reset preserves failed-login throttling and pending account-deletion requests; its Worker/D1 regression passed. This is a security-boundary improvement, not completion of cross-system character reset.
- [x] PR #205 exact head `a77b5f22fa1eddf753f9229bbe828be3db90d8f6`, Version 3 run [#1294](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166166546): all four repository CI jobs passed. The separate asset build run [#61](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166166495) was cancelled before Blender installation; it did not validate an additional standalone build. PR #209's successful run #1310 independently exercised the generator and strict validator on its own head.
- [ ] PRs #205, #207 and #209 remain open/draft and require code review and deliberate integration. No merge or production deployment is implied by green CI.

The full release blockers above remain active: production-quality 3D art, complete reset lifecycle, end-to-end MFA, complete player journeys and integrated endgame, accessibility/performance, backup/restore and release acceptance. No production `main`, Worker, D1 or GitHub Pages changes were made.


### Accessibility and final roster documentation follow-up — 2026-12-22

- [x] PR #208 corrects the 38-lineage asset manifest and 38-cell sprite atlas documentation. The PR is documentation-only; it does not change the generated models or their approval status.
- [ ] PR #210 [keyboard-accessible 3D preview](https://github.com/odin39586-ai/grand-concordance-rpg/pull/210), exact head `6ca470fd7bb5f3610407cc87d1d2a6a7e11f24e3`, full Version 3 run [#1314](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51181979829) has been queued and started. It makes the 3D canvas focusable, documents arrow-key rotation and plus/minus zoom, clamps camera motion to existing bounds, and adds a visible focus ring plus regression tests. Do not mark it verified until all four jobs pass.
- [ ] Keyboard accessibility for the 3D preview is a focused improvement only. Full keyboard/controller coverage, screen-reader testing, contrast review and reduced-motion acceptance remain release gates.

No PR was merged and no production deployment was performed.


### Roadmap and art-review reconciliation — 2026-12-22

- [ ] PR #211 [roadmap alignment](https://github.com/odin39586-ai/grand-concordance-rpg/pull/211) updates superseded six-archetype/35-lineage references to the current 38-choice creator (five human, three elven and thirty magical-creature archetypes). Documentation-only and still open/draft.
- [ ] PR #212 [latest 3D visual review](https://github.com/odin39586-ai/grand-concordance-rpg/pull/212) records inspection of the PR #209 / run #1310 artifact (ID `17595046134`, 54,470,091 bytes; SHA-256 `bf0b3055f6b171d14d54ef370b82cece6fb80398bdb43c5c45159d0dc2e8db26`). The 38-model contact sheet still shows primitive-heavy blockouts; 0/38 production-approved.
- [ ] PR #210 [keyboard-accessible 3D previews](https://github.com/odin39586-ai/grand-concordance-rpg/pull/210) now covers both the main 3D showcase and onboarding character preview. Latest head `f2922663f7d90e2528c79e52b88063c994f88a4a` has a fresh four-job CI run [#1318](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51182813962) in progress. Earlier runs caught two test assertion-location errors; those assertions were corrected. Do not mark this PR green until the latest exact head passes all four jobs.

The 3D prototype generator remains a technical blockout pipeline. The next art milestone is one substantially redesigned representative per rig family, followed by deformation, motion, material, equipment and in-game review—not a bulk status promotion.


### Latest verified accessibility CI — 2026-12-22

- [x] PR #210 exact head `f2922663f7d90e2528c79e52b88063c994f88a4a`, Version 3 run [#1315](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51182813962): all four jobs passed (gathering, Worker/D1 integration, browser onboarding, and procedural 3D prototype validation). Keyboard camera rotation/zoom and focus indicators are covered by this PR's tests.
- [x] PR #209 exact head `c5a8e7b7aea9485c88e78bb03f5d92a40a7fecee`, run [#1310](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51169822595): all four jobs passed, including 38-lineage procedural prototype generation/validation.
- [x] PR #207 exact head `2def5fa5210ac913ef1b32176e9a6fdbe263f175`, run [#1295](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/51166299707): all four jobs passed; character reset preserves account login throttling and pending deletion requests.
- [ ] PRs #207, #209 and #210 remain open/draft. Green CI does not mean reviewed, merged, deployed or production-ready.
- [ ] PR #211 and #212 remain documentation-only follow-ups awaiting review. The 3D approval count remains 0/38.

Keyboard canvas controls are not a complete accessibility audit: screen-reader semantics, full keyboard/controller coverage, contrast, reduced-motion behavior and Chromebook/mobile performance still need end-to-end validation.

# Version 2 Release Checklist

Last updated: 2026-12-13

This checklist separates implemented code from work that has been tested, merged, migrated, deployed and verified. A checked code item is not a claim that the live game has been released.

## Implemented in the Version 2 development branch

- [x] 2D world renderer and seven realm environments.
- [x] 140 playable campaign missions across seven realms: the original 21 bespoke field missions and 119 additional realm-specific missions with unique five-node trial permutations, six field mechanic families and server-owned reward definitions.
- [x] Server-owned ordered solution fingerprints for all 21 authored field trials, checked by solo mission progression and co-op room state.
- [x] Mission board showing realm rank gates, objectives, rewards and direct entry into playable field missions.
- [x] Seven realm-specific guardian illustrations and seven realm-specific field-creature illustrations.
- [x] Seven distinct animated realm ambience layers: golden treaty motes, forest spores/fireflies, volcanic embers/heat haze, tidal caustics/bubbles, drifting sky clouds/gusts, umbral wisps/runes, and falling frost.
- [x] Seven discoverable environmental lore echoes with unique realm-specific story text, proximity interaction, and a persistent in-field 'Echo Heard' visual state until the next mission reset.
- [x] Four branch commander illustrations and animated player idle/run/attack/dodge/hit presentation states.
- [x] Server-owned co-op movement, guardian/patrol combat resolution, guard/dodge windows, bounded damage, party participation checks, revives and idempotent reward recovery.
- [x] All 21 guardian encounters transition through three server-owned phases (Opening, Pressure and Final Stand), with phase-specific attack ordering, damage, telegraph and cooldown tuning.
- [x] All 21 missions have individually authored patrol archetypes with server-owned health, movement, attack range, damage and cooldown profiles.
- [x] Twenty-one distinct patrol enemy sprite designs are bundled in a dedicated atlas and rendered with idle, movement, wind-up, hit-flash and defeat presentation states.
- [x] Guardian phase changes have distinct visual auras, on-screen phase labels, attack telegraph labels and transition effects in the 2D renderer.
- [x] Guardian and six patrol combat styles have distinct layered impact sound cues, with enemy defeat bursts and guardian victory effects.
- [x] Legacy equipment and consumables available to Version 2 systems; legacy quest objects retained in the Codex; unlocked companions selectable as active characters.
- [x] Vanguard, Pathfinder and Spellkeeper companion jobs have named signature-move sets and distinct bounded server-side movement, reach and damage profiles.
- [x] Commander, Vanguard, Pathfinder and Spellkeeper each have a distinct active signature ability with server-validated target range, damage, and cooldown; keyboard and mobile touch controls are wired.
- [x] Twelve UTC-calendar seasonal scenarios with distinct monthly realm objectives, encounter modifiers, resource bonuses and one-time server-claimed unique rewards; four broader seasonal profiles remain layered beneath them.
- [x] Rotating twelve-item seasonal exchange with server-recorded, one-time purchases.
- [x] Twelve-level server-backed outposts, twelve server-purchased decorations per outpost, and twenty-three server-validated equipment recipes.
- [x] Level 9–12 facility progression: Masterwork Forge, Aetheric Workshop, Concordant Armory and Sevenfold Foundry, with server-derived companion training XP and recovery improvements.
- [x] Unit coverage for locked facility access, all seven facility thresholds, training rewards/cooldowns and the level-12 cap.
- [x] SQLite transaction regression coverage for sequential outpost upgrades, exact material deductions, insufficient-resource rejection, level-12 cap, advanced crafting facility gates, storage aggregation and production caps.
- [x] Include the Section 6 economy transaction suite in both the standard Version 2 CI workflow and isolated development deployment preflight.
- [x] Verify twelve-level outpost migration preservation, upgrade-cost charging, underfunded-upgrade rejection, level-12 cap, advanced recipe facility gates, no-spend failures, multi-outpost storage aggregation and hourly production/storage caps with automated SQLite regression tests. CI and isolated development deployment workflows both run these tests.
- [ ] Complete a real signed-in development-account playthrough of levels 9–12, including elapsed-time production claims, all 23 equipment recipes and consumable use; adjust resource rates/costs only after collecting actual play data.
- [x] Accessibility foundations: skip navigation, visible keyboard focus, reduced-motion support and touch controls sized for mobile use.
- [x] Automated tests for mission/combat logic, staff permissions, D1 migration idempotence, seasonal shop catalogue/UI, player reports, mobile layout and simulated cross-device cloud-save recovery.

## Section 7 — 60 world ranks and expanded realm progression
- [x] Add an authoritative 60-rank registry split into Easy (1–20), Medium (21–40) and Hard (41–60).
- [x] Derive world rank from server-owned account XP rather than browser-submitted save rank for mission, outpost and companion gear gates.
- [x] Return rank, XP thresholds, XP-to-next-rank and progress percentage in authenticated world state.
- [x] Display server-verified rank and XP progress on the mission board.
- [x] Add unit and static-audit coverage for all ranks, threshold boundaries, tier changes and rank cap.
- [x] Verify Section 7 CI/browser suite on its development commit; all static, regression, migration and Playwright checks passed.
- [x] Preserve existing server-owned XP-ledger progression; do not convert editable browser rank fields into XP. Accounts with no server-verifiable XP record start at rank 1 until they earn verified progression.
- [x] Tune cumulative XP thresholds against the 3,780 XP available across the 21 one-time authored missions plus repeatable daily/weekly and seasonal/holiday sources: rank 6 = 600 XP, rank 21 = 3,900 XP, rank 41 = 11,800 XP, rank 60 = 23,010 XP. Rank 60 remains capped; live-economy playtesting remains a release gate.
- [x] Add idempotent server-awarded promotion caches, titles and cosmetic markers at milestone ranks, including tier laurels and the rank-60 ascendant reward.
- [x] Expose all seven named realm gates and unlock status in authenticated world state; mission-start and outpost placement enforce server rank requirements.
- [x] Apply migration 0011 and verify the rank reward ledger exists in isolated development D1; SQLite regression coverage confirms duplicate promotion claims cannot grant materials twice.
- [ ] Verify earned promotion rewards on a real signed-in development account and confirm the displayed realm unlocks against that account's live XP.

## Staff Command Room work

- [x] Founder-only role model and requested executive/branch hierarchy implemented in the development PR.
- [x] Staff access-code gate, lockout/audit, branch-scoped role management, punishment logs and executive appeals.
- [x] Server-timed Surveillance Watch with off-duty pause and moderation/report-handling restrictions.
- [x] Periodically refreshed staff chat.
- [x] Player report submission, rate limiting, Moderation report queue and supervisor/executive review.
- [x] Missing-evidence flags for punishment logs.
- [x] Personnel termination case queue, branch-restricted executive review, approval/rejection, and staff-privilege removal while preserving player accounts.
- [x] No-cost written staff evidence notes remain in the existing D1 database behind authenticated staff endpoints.
- [x] Private Supabase Storage attachments for personnel cases: authenticated staff uploads, five-minute private signed viewing links, a 50 MB per-file limit, MIME allowlist and D1 audit metadata.
- [x] Evidence review: approval deletes the file; rejection preserves and flags it for Founder / Head of Game Direction investigation.
- [x] Flagged-evidence queue restricted to Founder and Head of Game Direction, with Dismiss (delete) and Accept (required report plus 1-day, 1-week or 1-month leave).
- [x] Active investigation leave blocks staff authentication while preserving the underlying assigned role for expiry recovery.
- [x] Automated tests cover staff-badge suppression during active leave and restoration of the assigned role after expiry.
- [x] Initial evidence review is restricted to Chief Executive of Staff, Head of Game Direction and Founder; Chief Executive Administrator and Chief Executive Moderator are denied.
- [ ] Verify that leave expiry restores the staff badge and access, and that the badge is hidden during leave.
- [ ] Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as Cloudflare Worker secrets and verify the private `staff-evidence` bucket before enabling uploads. Keep the service-role key server-only; never expose it in browser code, GitHub files or chat.
- [ ] Real-account upload, private viewing, deletion and denied-role tests.
- [ ] Physical-device, real-account and load testing.

## Still required before Version 2 can be called complete

- [x] Complete the 21-archetype patrol sprite atlas, patrol animation presentation, guardian phase visuals and transition effects. Character and playable-creature artwork/field integration are implemented. Physical-device visual review remains a release gate.
- [x] Add realm-specific ambient effects and discoverable lore echoes across all seven environments.
- [ ] Complete further environmental detail/effects and final branch audio mastering; physical-device visual review remains required.
- [x] Active companions gain server-owned mission XP and levels, persisted per account and synchronized into the character roster.
- [x] Add a dedicated Companion Workshop tab with three equipment slots per companion, a 12-item rank-gated equipment catalogue, account-owned purchases, and server-persisted loadouts.
- [x] Gate companion gear and training behind a level-4 outpost (Infirmary & Barracks); training awards 50 server-owned XP, costs materials, and enforces a five-minute per-companion rest interval.
- [x] Add four distinct server-authoritative companion job ability effects: Commander Battle Rally, Vanguard Fracture, Pathfinder Mark and Spellkeeper Arcane Slow.
- [x] Load account-owned companion gear into authenticated co-op rooms and apply bounded passive damage, ability damage, damage reduction, cooldown, range, movement and mission XP bonuses.
- [x] Add tiered companion facility benefits at outpost levels 4, 6 and 8, including improved training XP and shorter recovery at the highest tier.
- [ ] Complete CI/browser verification of companion gear, training, facility upgrades and co-op combat integration.
- [x] Integrate bounded passive companion gear bonuses into server-authoritative combat and mission XP calculations.
- [x] Expand companion facilities with level 4 Infirmary & Barracks, level 6 Veteran Training Yard and level 8 Concordant Sanctuary.
- [x] Add distinct animated tactical burst visuals for Commander Battle Rally, Vanguard Fracture, Pathfinder Mark and Spellkeeper Arcane Slow; retain the 35-design character/creature atlas and idle/run/attack/dodge/hit animation states.
- [ ] Complete physical-device visual review during the consolidated Section 9 device-testing pass.
- [x] Four season-specific server-owned encounter profiles, twelve monthly scenario profiles, co-op guardian scaling and mission resource bonuses.
- [x] Add server-verified UTC daily orders (one completed mission) and weekly multi-realm campaigns (five unique missions across three realms), with idempotent account-owned reward claims and a weekly Codex medallion.
- [x] Expand the seasonal field-report ladder from three to five server-claimed milestones, including a Seven Realms Reliquary and Concordance Warden Aura.
- [x] Expand the seasonal exchange to five unique purchases per season (20 seasonal rewards total), retaining per-account, per-season purchase limits.
- [x] Add four limited-time seasonal story festivals, each active for the first seven UTC days of its season and rewarding a unique keepsake after three distinct missions across two realms.
- [x] CI/browser verification of daily and weekly operation claims, annual holiday claims, festival recovery, and the expanded seasonal exchange (run #1690 passed; 10 Playwright tests passed).
- [x] Deterministic UTC calendar tests cover winter/year rollover, monthly windows, seven-day festival boundaries, annual holiday windows/recovery, UTC daily resets, ISO-week rollover and invalid-date handling.
- [x] SQLite transaction tests verify monthly, festival and annual holiday keepsake rewards are idempotent per account; recurring daily/weekly reward claims are also covered.
- [ ] Verify reward claims and duplicate-claim protection against the isolated development D1 database.
- [x] Add three annual one-off holiday story events (Founding of the Concordance, Remembrance of the First Watch and Long Night's Eve), with fixed UTC windows, distinct story objectives, account-owned keepsakes and post-window reward recovery.
- [x] Expand the weekly Concordance campaign into three sequential server-verified stages: Frontier Scouting (1 mission / 1 realm), Cross-Realm Supply Lines (3 / 2), and Seven Realms Concordance (5 / 3), with stage progress displayed in the Events board.
- [ ] Expand crafting tiers, companion facilities and economy balancing beyond the initial decoration catalogue.
- [ ] Run authenticated multiplayer tests with separate real accounts, including party formation, combat, rewards, disconnect/reconnect and recovery.
- [ ] Verify cloud save restoration on a genuinely separate browser/device with a real account. The automated browser test is a simulation, not a live-account result.
- [ ] Complete security review, performance profiling, accessibility audit and desktop/mobile physical-device tests.
- [ ] Apply and verify production D1 migrations 0002, 0003, 0004, 0005, 0006, 0007 and 0008.
- [x] Merge the Staff Command Room integration into the Version 2 development branch (PR #23).
- [x] Merge executive-reviewed personnel termination case management into the Version 2 development branch (PR #24).
- [ ] Review the Version 2 release PR and merge into main only after all real-account and deployment gates pass.
- [ ] Deploy the production Worker, verify its live health endpoint and separately verify the GitHub Pages backup.

## Isolated development Worker

- [x] Separate Wrangler configuration added for Worker `gc-rpg-dev` and D1 database `gc-rpg-dev-db`.
- [x] Manual-only development deployment workflow added; it accepts only the `version-2-2d-development` branch and does not run from `main`.
- [x] Development setup guide documents the isolated database, GitHub Actions variable and server-side Supabase secrets.
- [x] Create Cloudflare D1 database `gc-rpg-dev-db` and set GitHub Actions variable `GC_RPG_DEV_D1_DATABASE_ID`.
- [ ] Confirm GitHub Actions Cloudflare credentials permit deploying the development Worker and migrating its separate D1 database.
- [ ] Run the development deployment workflow and verify `https://gc-rpg-dev.grandconcordance.workers.dev/api/health`.
- [ ] Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only to the `gc-rpg-dev` Worker, then run real evidence lifecycle tests.

## Production and deployment status

- Production GitHub `main`: unchanged by this development work.
- Production Worker: unchanged; the previously verified live deployment remains in place.
- GitHub Pages backup: unchanged.
- Production D1 database `gc-rpg-db`: no migration has been applied by this work.
- Draft pull requests are not production releases.

The production deployment workflow is configured to run preflight checks, apply pending D1 migrations to `gc-rpg-db`, verify the expanded outpost constraint and feature tables, deploy the Worker, and check the live health endpoint. It will stop before deployment if the D1 migration or schema verification fails.

## Required private configuration before release

1. Set `ADMIN_EMAIL` as a Cloudflare Worker secret for the Founder account. It is intentionally no longer stored in `wrangler.toml`.
2. Replace the previously disclosed `STAFF_ROOM_ACCESS_CODE` with a newly generated high-entropy Cloudflare Worker secret. Never paste it into chat or commit it.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as Cloudflare Worker secrets for the private `staff-evidence` bucket. Never expose the service-role key to browser code, GitHub files or chat.
4. Ensure the GitHub Actions `CLOUDFLARE_API_TOKEN` has both Workers deployment and D1 migration permissions, and that `CLOUDFLARE_ACCOUNT_ID` is present. Update these through GitHub repository secret settings if needed.

## Release rule

Do not announce Version 2 as released until the required checks pass, migrations are verified, the Worker deployment and health check succeed, and real-account multiplayer/save recovery plus device testing have been completed. Keep the production Worker and GitHub Pages backup statuses separate.


### Section 7 verification record — 2026-12-13
- [x] Latest development branch commit 9a2546e83f9ec92c2fbce94970b2834bd6125ae6 passed GitHub Actions run #1755: static audit, Worker dry-run, all regression/migration tests, and Playwright browser suite.
- [x] Development deployment run #52 applied/verified the isolated D1 migration stack, deployed Worker `gc-rpg-dev`, and passed its health check.
- [x] Production `main`, production Worker `gc-rpg`, production D1 and GitHub Pages backup remain unchanged.
- [ ] Real signed-in account validation of promotion cache award display and rank-to-realm progression remains a release verification item.


## Section 9 — Additional playable characters and companion progression
- [x] Preserve the second-character milestone and enforce it on the Worker: all 20 reward-claimed campaign missions in each of the seven realms must be recorded (140 total).
- [x] Enforce the third-character gate on the Worker: world rank 60 and an unlocked second character.
- [x] Add account-bound D1 roster and active-slot tables in migration 0012; update the reference schema and dev deployment table checks.
- [x] Add authenticated roster read, unlock, primary-identity save and active-character switch endpoints. The Worker validates eligibility, appearance and slot ownership.
- [x] Store separate identity, equipment selection and loadout snapshots for each character; debounce active-character cloud saves and restore the selected character from the account roster.
- [x] Use the server-owned active slot for mission reward companion XP, companion gear/training authorization and co-op combat job selection.
- [x] Add four combat paths (Commander, Vanguard, Pathfinder, Spellkeeper), each with a server combat profile, signature ability and four moves gated at character levels 1, 5, 10 and 20; cap character levels at 100.
- [x] Add a hand-authored 4-job × 4-pose SVG animation atlas (idle, run, attack, signature ability) and wire it into the 2D renderer for additional human characters. Magical-creature characters retain species artwork with job-based procedural movement styling.
- [x] Route development sign-in and Version 2 API requests to the isolated development Worker when using the dev hostname.
- [x] Pass roster unlock, rank gate, appearance, snapshot and loadout unit tests; migration and API contract tests; static audit and Worker build.
- [x] Pass all 10 Playwright browser tests on the Section 9 build, including loading the job animation atlas (CI run #1856).
- [x] Deploy to the isolated development Worker and verify D1 migration/table checks and Worker health (deployment run #154).
- [ ] Use a separate signed-in development test account to verify unlock denial/eligibility, active-character switching, companion XP/gear, and cloud save recovery on a second browser/device.
- [ ] Review animation, controls and character readability on physical desktop and mobile devices. Automated browser checks do not replace physical-device review.

### Section 9 verification record — 2026-12-13
- [x] Migration 0012 applied to the isolated development D1 database; both roster tables verified.
- [x] Development Worker deployment run #154 completed successfully and health check passed.
- [x] Static audit and Worker build passed; all 10 Playwright browser tests passed on run #1856.
- [x] Production main, production Worker, production D1 and GitHub Pages backup remain untouched.
- [ ] Real signed-in cross-device account validation and physical-device review remain release gates.

## Section 8 — 140-mission campaign
- [x] Preserve the original 21 authored missions and their guardian encounters.
- [x] Add 119 realm-specific missions (17 per realm) for a total of 140 playable campaign entries.
- [x] Give each added mission a distinct title, brief, objectives, reveal, XP/material reward and five-node field trial.
- [x] Add six field trial mechanics with unique five-node ordered solutions for the 119 new missions.
- [x] Add 119 named guardian encounters with three distinct server-owned attacks each; preserve the original 21 guardians for 140 total.
- [x] Extend the co-op mission allowlist, shared guardian combat and party reward records to all 140 campaign missions.
- [x] Register all 140 mission IDs in the server mission whitelist and validate every trial solution server-side.
- [x] Expose all 140 assignments in the mission board and 2D mission selector.
- [ ] Verify every extended mission can be started, completed and rewarded through the authenticated Worker using isolated development D1.
- [x] Pass static audit, Worker build, all 107 Node contract/regression/migration tests and all 10 Playwright browser tests on the Section 8 build (run #1808). The browser test iterated all 140 missions.
- [x] Deploy the Section 8 build to the isolated development Worker and verify health (deployment run #105).
- [ ] Balance XP/material economy and perform signed-in mission playtests before production release.


### Section 8 verification record — 2026-12-13
- [x] CI run #1808: static audit and Worker build passed; 107 Node tests passed; all 10 Playwright tests passed, including a browser iteration over all 140 mission entries and their unique guardians/attacks.
- [x] Development deployment run #105: D1 access, migrations, required-table verification, development Worker deployment and health check all passed.
- [ ] Real signed-in account validation of a mission completion, reward claim/recovery and co-op party payout remains a release gate.
- [ ] Final XP/material economy tuning and production-quality bespoke animation/environment polish remain release gates.
- Production Worker, production D1 and GitHub Pages backup remain untouched.


## Section 10 — Interactive seven-realm map and three player bases
- [x] Add account-bound realm exploration records for first discovery, visit history and current destination (migration 0013).
- [x] Add a shared seven-realm map model with connected routes, named landmarks, map positions, realm rank gates and base markers.
- [x] Include map state in the authenticated world-state response; initialize new accounts at Aetherion Crown.
- [x] Add an authenticated travel endpoint that validates the destination against server-owned world rank before updating exploration records.
- [x] Replace the simple strategic atlas tiles with a responsive interactive map; keep locked destinations visible with their required rank.
- [x] Show the three difficulty-tier bases alongside the map and preserve their server-owned placement, upgrades up to level 12, facilities, resource production, storage, decorations and crafting integrations.
- [x] Add unit tests for map layout, route network, rank gates, discovery, visit history and base markers.
- [x] Add Playwright coverage for all seven map nodes and travel/discovery state.
- [x] Pass Section 10 JavaScript syntax, static audit, Worker build and all Node regression/migration tests (development preflight run #171).
- [x] Pass all 10 Playwright browser tests, including seven map nodes, travel to Verdant Reach and discovery-counter refresh (CI run #1877).
- [x] Apply migration 0013 to isolated development D1, verify the exploration table, deploy the development Worker and pass its health check (deployment run #174).
- [ ] Validate realm travel, locked-realm denial, three base charters, facility upgrades, storage and production with a signed-in development account.
- [ ] Review map readability, travel controls and base layout on physical desktop and mobile devices.
- Production main, production Worker, production D1 and GitHub Pages backup must remain untouched until all release gates pass.


### Section 10 verification record — 2026-12-13
- [x] Static audit, JavaScript syntax checks and Worker build passed.
- [x] All 95 Node regression and migration tests passed in development deployment preflight.
- [x] All 10 Playwright browser tests passed, including the new map travel/discovery path and the existing 140-mission campaign coverage (CI run #1877: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49174644478).
- [x] Migration 0013 applied to isolated development D1; required-table checks, Worker deployment and health check passed (deployment run #174: https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49174644503).
- [ ] Validate travel, locked-realm denial, three base charters, upgrades and production using a real signed-in development account.
- [ ] Review the map, travel controls and base layout on physical desktop and mobile devices.
- Production main, production Worker, production D1 and GitHub Pages backup remain untouched.


## Section 11 — Branch and seasonal presentation, monthly and co-op world events
- [x] Apply the selected branch's distinct backdrop during days 1–15 after branch selection.
- [x] Rotate to the matching seasonal world backdrop from day 16 through the end of each month (spring, summer, autumn and winter variants).
- [x] Preserve the twelve UTC monthly scenarios, server-owned encounter modifiers, monthly reward claims, seasonal shop and reward ladder.
- [x] Retain ten-player Durable Object co-op room presence and server-owned combat foundations.
- [x] Add a shared Durable Object world-event state so all connected players in a co-op room receive the same event phase, objective phase and progress; reconnect welcome restores the saved state.
- [x] Add scheduled event-phase transitions (scouting, trial, encounter, recovery and reporting) driven by the Durable Object alarm.
- [x] Track weighted individual objective/combat contributions and eligible contributors separately from simple room presence.
- [x] Add an idempotent shared-event reward bonus to the authenticated mission-completion claim, with per-account deduplication through the existing server claim ledger.
- [x] Enforce the monthly event's active UTC window and rank-15 eligibility on both room joining and room-ticket redemption; stale or fabricated event IDs are rejected server-side.
- [x] Carry the authenticated account's server-derived world rank into the Durable Object session and enforce mission and realm rank gates again when a co-op mission starts.
- [ ] Verify real-account party formation, event participation, reconnect and reward recovery; perform physical desktop/mobile review.


## Section 12 — Achievements, balancing, regression testing and release candidate
- [x] Add 13 account-verified achievements covering mission completion, realm exploration, rank milestones, bases, companions and equipment.
- [x] Derive achievement progress from authenticated server-side D1 records; do not trust client save values for achievement awards.
- [x] Add achievement points and five prestige tiers (Initiate, Bronze, Silver, Gold and Mythic).
- [x] Add responsive achievement progress indicators and accessible progressbar semantics.
- [x] Count Companion Commander progress from authenticated unlocked character roster slots.
- [x] Preserve the latest account-save legacy inventory when migrating Version 1 equipment into Version 2.
- [x] Add threshold, prestige-boundary and untrusted-input tests.
- [x] Add browser and static-audit coverage and include the new tests in CI/development deployment preflight.
- [x] Record the initial static balance baseline in `VERSION_2_BALANCE_REVIEW.md`: 140 missions award 25,914 total one-time XP versus 23,010 required for rank 60; 140 guardian encounters have three bounded attacks each; 23 equipment recipes range from 16–88 power. This is a baseline review, not live-play balance sign-off.
- [ ] Complete a documented balance review of rank XP, all 140 mission rewards, combat difficulty, materials, crafting costs, base production and companion progression; tune only where evidence supports a change.
- [ ] Expand regression coverage for cross-system reward interactions, account reset/save preservation, reconnect/recovery and multiplayer reward idempotency.
- [ ] Complete security review (authorization boundaries, input validation, anti-cheat and abuse/rate-limit coverage).
- [ ] Profile Worker and browser performance, including 2D rendering, large account saves and co-op room load.
- [ ] Complete accessibility review (keyboard navigation, screen-reader labels, contrast, reduced motion and touch target sizing).
- [ ] Complete physical desktop, tablet and mobile device testing.
- [ ] Produce a release-candidate report with passing CI, verified development deployment, migration review, known limitations and rollback plan.
- [ ] Keep production main, production Worker, production D1 and GitHub Pages backup unchanged until the release candidate is approved.

### Section 12 verification record — 2026-12-13
- [x] Commit `817a4ed07d7274d11e9a498b8679ec65aa4958ca` passed JavaScript syntax, static audit and Worker dry-run build.
- [x] CI run #49179904837 passed 114 Node contract tests and all 10 Playwright browser tests, including the achievement panel and legacy inventory preservation path.
- [x] Development deployment run #49179904777 passed 130 Node regression/migration tests, isolated D1 access/migration/table checks, development Worker deployment and health check.
- [ ] Real signed-in progression/economy playtests and physical desktop/mobile checks remain outstanding; security, performance and accessibility release audits are not yet signed off.
- Production main, production Worker, production D1 and GitHub Pages backup remain untouched.

## Section 6 — Equipment, crafting, rarity, bases and progression
- [x] Twelve-level outpost charters and level-12 database constraint/migration with existing charter preservation.
- [x] Eleven server-owned outpost upgrade costs and maximum-level enforcement.
- [x] Server-owned hourly production progression from levels 6–12.
- [x] Consistent account-wide storage capacity: 1,000 base plus 250 per outpost level above 1, shared by state, recurring rewards and event-claim endpoints.
- [x] Twenty-three server-validated equipment recipes with facility-level gates, plus server-validated consumable recipes.
- [x] Four advanced companion facility tiers (levels 9–12) and server-derived training XP/rest periods.
- [x] Automated tests for facility thresholds, storage capacity, production rates, upgrade costs and recipe catalogue/facility gates.
- [ ] Confirm the latest GitHub Actions run passes after the economy centralization and Section 11 event additions.
- [ ] Verify all three base charters, upgrade costs, production accrual, storage caps, recipe crafting and companion facilities with a signed-in development account; verify existing account data is preserved.
- [ ] Balance late-game resource income and crafting costs from real play data.

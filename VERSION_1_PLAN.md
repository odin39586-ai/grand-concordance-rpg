# The Grand Concordance RPG — Version 1 Development Plan

This branch is the working development branch for the first official update.

## Release rule
Do not begin in-game testing until all planned Version 1 implementation work is complete. After implementation and review, create a separate in-game verification checklist and test each item individually.

## Development stages

1. **Accounts and profiles** — profile hub, player statistics, secure account reset, email-verified account deletion, and character recreation handoff.
2. **Character creation and branches** — human/creature choice, character customization, branch selection, and the Concordant Vanguard Corps examination lockout rules.
3. **Study and examinations** — reusable study materials and examination framework.
4. **Commanders and letters** — four randomized commanders per branch, personality-driven behavior, rank-15 departure, and personalized branch letters.
5. **Seven realms and storyline** — realm map, capitals, rank-based unlocking, escalating difficulty, and the main story.
6. **Missions and exploration** — rank gates, secret missions, dungeons, discovery requirements, and story difficulty tiers.
7. **Achievements and events** — 100+ achievement categories, five stages, three prestige resets, world events, and annual seasonal events.
8. **Equipment and economy** — species-compatible armor and weapons, pets, shops, standard and rare currencies, and clans.
9. **Administration and moderation** — administrator/moderator badges and server-enforced permissions.
10. **Presentation and expansion** — screen effects, transitions, music, sound effects, and final expansion content.

## Stage 1 — Account and profile systems

Implementation work on the development branch now includes:

- Corner profile button and dedicated Commander Profile screen.
- Profile statistics sourced from the player's current save, with future-only metrics clearly labelled as not yet ranked/rated rather than displaying invented values.
- Authenticated profile API returning account username, email, account creation date, account role, online-save status, and a summary of saved progression.
- Account reset endpoint clears the online player save and any pending deletion verification challenge while preserving the login account and its role.
- Client reset flow clears pending cloud-save work before requesting the reset, then initializes a fresh save and opens the current branch-selection handoff.
- Account deletion flow requests an eight-digit email code, expires it after 15 minutes, hashes it with PBKDF2, limits requests and incorrect attempts, compares hashes in constant time, and deletes the account only after code verification. User/session-related records are removed through the database's user foreign-key cascades.
- Deletion email uses Resend and fails closed when email delivery is not configured.
- New accounts without a cloud save initialize from a fresh default state rather than inheriting another account's browser-local save.
- Database schema documents the account deletion challenge table.
- A GitHub Actions workflow performs JavaScript syntax checks. These are static code checks, not in-game gameplay tests.

**Stage 1 implementation status:** Code changes are in place on `version-1`. Email deletion cannot be enabled in the deployed Worker until `RESEND_API_KEY` and `MAIL_FROM` are configured; `MAIL_FROM` must be a sender verified in Resend. The actual in-game profile, reset, and deletion flow remains untested by design until all Version 1 implementation is complete.

## Current implementation notes

- Working branch: `version-1`
- Production account API: `https://gc-rpg.grandconcordance.workers.dev`
- Account/profile UI is being added to the existing HTML/CSS/JavaScript game.
- Account reset keeps the login and clears the online player save.
- Account deletion is designed to require a short-lived, single-account email verification code before the user record and related data are deleted.
- Email delivery uses Resend. Before account deletion can operate in a deployed environment, configure the Worker secrets/variables `RESEND_API_KEY` and `MAIL_FROM`; `MAIL_FROM` must be a sender verified with Resend.
- Do not deploy this working branch to production until the planned Version 1 implementation is complete and the user approves the deployment step.
- No in-game testing is authorized during implementation.

## Stage 2 — Character creation and branches

Implemented on the Stage 2 working branch:

- New accounts and reset accounts begin with guided character creation rather than a pre-filled default character.
- Players choose Human or Creature. Creature species include Dragon, Griffon, Wolf, Phoenix, Fox, and Feline.
- Customization includes name, primary color, eye color, markings/style, and specialty. Species and appearance are stored with the character save for later equipment and visual systems.
- Standard branch choices are Terrafort Legion, Naval Defence, and Aerial Defence.
- Concordant Vanguard Corps remains a separate examination-gated branch. The five-question entrance examination requires at least 4/5.
- If the player reaches Rank 47 without passing, Vanguard becomes locked for that account. Resetting the account restarts character creation and the eligibility window.
- Rank progression records the lockout when a promotion reaches Rank 47. The branch-selection screen explains the deadline.

**Testing policy:** static source review and syntax checks only. No in-game testing has been performed; defer all gameplay testing until every Version 1 stage is complete.


## Stage 3 — Study and Examinations

Implemented on the Stage 3 working branch:

- Added a dedicated Study & Examinations navigation section.
- Added five Vanguard preparation lessons: Joint Command Principles, Intelligence & Verification, Civilian Protection, The Vanguard Corps Charter, and Field Adaptation & Reporting.
- Players can mark lessons reviewed; reviewed lessons and study progress are stored in the player save.
- Added a five-question Vanguard practice examination using the existing official exam question bank. Practice attempts and best score are saved.
- Practice scores do not automatically pass the official examination or grant Vanguard membership. The existing official entrance examination remains separate and still requires at least 4/5.
- Added future curriculum placeholders for rank advancement and quest qualification examinations; these will be connected in their respective later stages.

**Testing policy:** static source review and syntax checks only. No in-game testing until all Version 1 stages are complete.


## Stage 4 — Commanders and personalized branch letters

Implemented on the Stage 4 branch:

- Added four distinct commander profiles for each of the four branches: Terrafort Legion, Naval Defence, Aerial Defence, and the examination-gated Concordant Vanguard Corps.
- A commander is assigned automatically at enlistment using a uniform four-way random selection (25% per commander). Players cannot choose their commander; the assignment is saved in the character record so it does not reroll on reload.
- Added commander names, titles, personalities, characteristic reactions, and a persistent commander overview on the Command Hall.
- Added a personalized branch welcome letter using the character's name, branch, commander, and commander signature.
- When promotion moves a character from a rank above 15 to Rank 15, the assigned commander becomes inactive, the mentorship is recorded, and the overview explains that the player now begins their own command path. The historical commander record remains saved.

**Testing policy:** static source review and syntax checks only. No in-game testing until all Version 1 implementation stages are complete.


## Stage 5 — Seven Realms and central storyline

Implemented on the Stage 5 branch:

- Retained the existing illustrated Seven Realms map and added explicit rank gates for all seven realms: Aetherion Crown opens at Rank 50; Verdant Reach at Rank 45; Pyraxis Dominion at Rank 30; Tidemarch Expanse at Rank 25; Skyrend Heights at Rank 20; Umbral Veil at Rank 15; and Frostbound Marches at Rank 10.
- Realm access is enforced both in the map presentation and in the location-discovery action. A player cannot bypass a realm gate by selecting a locked map node or calling its discovery action.
- Destination access now also respects its parent realm's gate. The interface displays the actual rank required rather than the internal legacy threshold value.
- Quest availability now respects both the quest's own rank requirement and its realm's rank gate.
- Added a seven-chapter central story spanning Solspire, Sylvaris, Cindervault, Nerathis, Aurelion, Noctharrow, and Glaciera. Chapters track capital discoveries, show rank requirements, and reveal each story beat as its capital record is secured.
- Established Glaciera in the Frostbound Marches as the peaceful military capital where the seven realms assemble for the final confrontation. The story's final objective is to defeat the gathered enemy forces and secure lasting peace; the detailed mission/battle sequence belongs to later campaign implementation.

**Testing policy:** static source review and syntax checks only. No in-game testing until all Version 1 implementation stages are complete.


## Stages 6–8 — Campaign, achievements/events, and economy

Implemented together on the combined Stage 6–8 branch:

- **Stage 6 — Missions and exploration:** added three story difficulty tiers. The next tier unlocks only after all seven chapter objectives have been completed in the previous tier; each objective requires its realm capital record and follows the seven-chapter order. Hidden relic discoveries reveal secret missions, and secret mission completion grants Merit and currency. Hard difficulty adds hunger, feeding, health-care supplies, and a tactical feint attack in combat; the easier tiers do not use hunger.
- **Stage 7 — Achievements and annual events:** added 100 named achievement categories, five levels per category, and up to three prestige resets. Added a thirteen-event annual calendar, including Mother's Day with event windows beginning seven days before each target date and lasting four weeks. Event difficulty is selected once per event recurrence; overlapping event windows can be active together; rewards scale with difficulty and include five event-only item types. Seasonal presentation is refreshed on the first day of each month and event styling takes precedence.
- **Stage 8 — Equipment and economy:** added species-compatible weapons and armor across head, chest, legs, and feet slots; a shop; companion pets; standard coins and rare seals, discounted purchases using rare seals, equipment slots, and clan creation at Rank 30 for 500 coins.
- All new campaign, achievement, event, equipment, currency, pet, and clan data is stored in the existing player save object and therefore follows the existing local/cloud save flow.
- These stages received source-level implementation and static syntax review only. No in-game testing has been performed, in accordance with the Version 1 release rule.

**Implementation notes:** Event dates use the United States calendar conventions for movable dates (Easter, Father's Day, Labor Day, and Thanksgiving). The annual event schedule includes the founder's day on May 17 and the August 1 No Fighting Day. Event missions are one-time per recurrence; the difficulty choice is retained for that event year.


**Final-scope branch addition:** cross-server annual-event rooms now use D1-backed matchmaking and a database-enforced ten-player cap; live concurrent-account verification remains required after Worker deployment.


## Stage 9 — Administration and moderation

Implemented on the combined Version 1 Stage 9–10 branch:

- The account service remains the authority for administrator and moderator identity. The administrator is resolved from the configured `ADMIN_EMAIL`; moderator roles can only be granted or removed by the administrator.
- Added server-enforced kick, permanent ban, timeban (1–365 days), and timeout (1–1,440 minutes) actions. Kick invalidates active sessions; ban prevents future sign-in; timeban and timeout create expiring account restrictions and invalidate active sessions.
- Session validation and login both check permanent bans and active temporary restrictions, so hiding or bypassing a client-side button cannot bypass moderation.
- Moderator actions are limited to standard player accounts. Moderators cannot moderate themselves, the administrator, or another moderator. Moderator permissions do not include role assignment or unban; those remain administrator-only.
- Added the Command & Staff directory actions and distinct administrator/moderator/player badge styling. Temporary restriction status and expiry are shown in the staff directory.
- Added `account_restrictions` to the Worker’s automatic schema initialization and `worker/schema.sql`.
- **Deployment prerequisite:** configure the Worker variable `ADMIN_EMAIL` to the administrator account’s exact login email before expecting the admin badge and controls to appear. Account-deletion email also continues to require `RESEND_API_KEY` and a Resend-verified `MAIL_FROM` sender.

## Stage 10 — Presentation and endgame expansion

Implemented on the combined Version 1 Stage 9–10 branch:

- Added player-controlled presentation settings for optional original ambient audio and interface sound cues. Audio is off by default and starts only after a player action; browser autoplay restrictions are respected.
- Added restrained screen transitions, panel entrance effects, button feedback, and a dedicated effects toggle. The effects toggle and operating-system reduced-motion preference disable animations.
- Added post-story Peacekeeper Dispatches after completion of all seven chapters in the Eclipse Chronicle. Dispatches can be completed once per local calendar day, grant Merit and coins, and award three unique legendary collectibles; every third completed dispatch also grants a rare seal.
- Endgame progress and presentation preferences are stored in the existing player save object.

**Testing policy:** static source review and syntax checks only. No in-game testing or production deployment is performed as part of this branch.


## Version 1 audit corrections

A post-implementation source audit identified and corrected several gaps before live gameplay testing:

- Added the missing Mother's Day annual event alongside Father's Day. Both use the requested June Father's Day date, so their four-week event windows overlap and are displayed independently.
- Annual event difficulty now establishes a progress baseline. Easy requires one repeatable training victory; Medium requires three victories; Hard requires five victories. The baseline is captured when the player selects the difficulty, so objectives remain repeatable in future event recurrences even after one-time quests and discoveries are exhausted. Rewards remain locked until the selected objectives are met, and the difficulty is fixed for that event recurrence.
- Players are prompted at login when an annual event is active and no difficulty has been selected for that recurrence.
- Replaced placeholder achievement progress that made 48 categories claimable on a fresh account with counters tied to actual game progress, including event completions, logins, battles, rank, Merit, exploration, study, species, equipment, survival actions, trading, pets, clans, and story completion.
- Quest acceptance and completion now enforce both the quest's own rank requirement and its realm gate. Completion also requires that the assignment was accepted.
- Discovering all seven capitals no longer bypasses the explicit chapter-recording objectives; each of the seven chapter objectives must be recorded in order before the next story tier unlocks.
- Corrected hard-mode survival so hunger-related health loss is applied by the daily survival tick, not repeatedly on every page reload.
- Seasonal themes now refresh whenever the player returns in a new calendar month, even if they did not open the game on the first day.
- Added automated source-level system audit tests and connected them to the Version 1 GitHub Actions workflow.

These corrections are source-level changes. The automated workflow and later in-game verification must pass before the release can be considered fully verified.


## Automated browser verification

A Playwright headless Chromium suite has been added to GitHub Actions. It uses a mocked account-service API and exercises registration, character creation, branch selection, the Vanguard examination, commander letters, Academy study, annual event selection/rewards, achievement rendering, species-compatible gear, pet adoption, clan creation, profile details, account reset/deletion UI, and endgame dispatches. These are local UI regression tests, not production Worker/D1 integration tests.

## Remaining scope gaps identified by the full audit

- The Glaciera five-wave final battle is now implemented on the final-scope branch; it gates Eclipse completion and Peacekeeper Dispatches, pending browser and live integration verification.
- Cross-server event alliances and the ten-player cap are implemented on the final-scope branch; production concurrency verification remains outstanding.
- Profile avatar/frame cosmetics and clan tag, motto, and color customization are implemented on the final-scope branch.
- Power rating and D1-backed world/branch leaderboards are implemented on the final-scope branch; rankings require live multi-account validation.
- Real account-deletion email delivery still requires Cloudflare Worker configuration for `RESEND_API_KEY` and a verified `MAIL_FROM` sender.
- Production integration with real Worker/D1 accounts must still be checked separately from the mocked browser suite.

## Final Version 1 scope implementation (in progress)
The final-scope branch adds the previously identified missing systems:
- Glaciera final battle: five consecutive enemy forces; the Eclipse Chronicle's seventh chapter and Peacekeeper Dispatches are gated on a recorded victory.
- Cross-server annual-event alliances: shared D1 event rooms with a hard ten-player capacity, join/leave endpoints, and a roster display.
- Profile cosmetics: selectable avatar insignia, validated PNG/JPEG/WebP profile-picture upload, and profile-frame colors, saved in player data.
- Clan customization: clan tag, motto, and accent color.
- Power score and leaderboards: deterministic service-power calculation and D1-backed world/branch rank positions for accounts with online saves.
- Account deletion email: the existing Resend verification flow remains in place; production delivery still requires Worker secrets RESEND_API_KEY and MAIL_FROM (a verified sender).

These additions are developed on version-1-final-scope; they are not production-live until reviewed, merged, and separately deployed to the Pages frontend and Cloudflare Worker. Browser tests mock the account API and do not certify real D1, Resend, or concurrent multiplayer operation.

### Resend setup required before production account deletion
Do not paste API credentials into source files, GitHub commits, or chat. In the Cloudflare dashboard, open Workers & Pages, select the production Worker named gc-rpg, open Settings → Variables and Secrets, and add encrypted secrets:
- RESEND_API_KEY: the API key created in the Resend account.
- MAIL_FROM: a sender address/domain verified in Resend (for example, a verified Grand Concordance sender).
After saving both secrets, deploy the Worker and test the request/verify flow with a disposable account. The application deliberately returns a configuration error when either secret is absent.

### Deploy the updated account service to the intended Worker
The repository's production Worker configuration is worker/wrangler.toml and explicitly names gc-rpg (the API used by the game). From the repository root, after authenticating Wrangler to the correct Cloudflare account, deploy with:
`npx wrangler deploy --config worker/wrangler.toml`
Do not deploy the separate legacy Worker named grand-concordance-rpg; the current production API hostname is gc-rpg.grandconcordance.workers.dev. The repository's Cloudflare build check has reported against that legacy script name, so verify the target shown by Wrangler before confirming deployment.

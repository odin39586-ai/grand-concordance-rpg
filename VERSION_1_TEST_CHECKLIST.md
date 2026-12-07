# The Grand Concordance RPG — Version 1 In-Game Test Checklist

## Testing status

**No live in-game testing against the deployed site and Worker has been performed yet.** The automated browser suite runs the local frontend with a mocked account service; it does not replace live D1/Worker integration checks.

Test one item at a time. Record Pass, Fail, or Blocked beside each item. Do not use a primary account for destructive account-deletion tests.

## Before testing

- [ ] Deploy the latest `main` frontend to the intended website/Pages host.
- [ ] Deploy the latest `main` Worker code to Cloudflare.
- [ ] Confirm the Worker is connected to the existing D1 database.
- [ ] Configure the Worker variable `ADMIN_EMAIL` to the exact administrator login email.
- [ ] For account-deletion testing, configure `RESEND_API_KEY` and a Resend-verified `MAIL_FROM` sender.
- [ ] Prepare separate test accounts for administrator, moderator, and ordinary player roles.
- [ ] Confirm the account API health endpoint responds successfully.
- [ ] Keep a copy of any save data that must not be lost.

## Stage 1 — Accounts and profiles

- [ ] Register a new account and sign in.
- [ ] Confirm the Commander Profile shows the correct account identity and role.
- [ ] Confirm power rating and world/branch leaderboard positions reflect saved player progress.
- [ ] Make a small progress change, reload, and confirm the online save is restored.
- [ ] Reset a disposable test account; confirm the login remains and character creation restarts.
- [ ] On a disposable account only, request account deletion, receive the email code, and verify deletion.

## Stage 2 — Character creation and branches

- [ ] Confirm a new/reset account enters character creation.
- [ ] Create a Human character and verify the selected name, colors, markings, and specialty persist.
- [ ] Create a Creature character and check each species option: Dragon, Griffon, Wolf, Phoenix, Fox, and Feline.
- [ ] Confirm standard branch selection offers Terrafort Legion, Naval Defence, and Aerial Defence.
- [ ] Confirm Concordant Vanguard Corps is exam-gated.
- [ ] Pass the official Vanguard exam with at least 4/5 and confirm eligibility.
- [ ] On a separate test save, reach Rank 47 without passing and confirm the account lockout.
- [ ] Reset that test account and confirm the Vanguard eligibility window restarts.

## Stage 3 — Study and examinations

- [ ] Open all five Academy lessons and mark each reviewed.
- [ ] Reload and confirm lesson progress persists.
- [ ] Complete a practice examination and confirm attempts and best score are saved.
- [ ] Confirm a practice pass does not automatically pass the official Vanguard entrance exam.

## Stage 4 — Commanders and branch letters

- [ ] Enlist in each branch using test characters and confirm a commander is assigned automatically.
- [ ] Reload and confirm the assigned commander does not reroll.
- [ ] Confirm the branch welcome letter includes the character name, branch, commander, and signature.
- [ ] Confirm the four commander variants are available for each branch.
- [ ] On a test save, promote to Rank 15 and confirm the commander mentorship ends while the history remains visible.

## Stage 5 — Seven realms and central storyline

- [ ] Confirm realm gates: Aetherion 50, Verdant 45, Pyraxis 30, Tidemarch 25, Skyrend 20, Umbral 15, Frostbound 10.
- [ ] Try selecting a locked realm and confirm access is denied.
- [ ] Try discovering a destination inside a locked realm and confirm access is denied.
- [ ] Discover capitals in story order and confirm each chapter becomes available only when its requirements are met.
- [ ] Confirm Glaciera/Frostbound Marches is presented as the peaceful military capital and final gathering point.
- [ ] Play the five-wave Glaciera final battle and verify only victory completes the Eclipse Chronicle and unlocks Peacekeeper Dispatches.

## Stage 6 — Missions and exploration

- [ ] Confirm ordinary missions respect both their own rank requirement and their realm's rank gate.
- [ ] Discover each hidden relic and confirm the corresponding secret mission appears.
- [ ] Complete a secret mission and confirm Merit, coins, and completion history update.
- [ ] Complete the seven chapter objectives in Wayfarer Chronicle and confirm Warden unlocks.
- [ ] Complete the seven chapter objectives in Warden Chronicle and confirm Eclipse unlocks.
- [ ] Confirm hunger and feeding are absent in Easy and Medium.
- [ ] In Hard/Eclipse, confirm hunger, feeding, health-care supplies, and tactical enemy behavior are active.
- [ ] In Hard/Eclipse at zero hunger, reload more than once on the same day and confirm health is not repeatedly reduced by each reload; daily survival damage should occur only on the daily tick.
- [ ] Return after missing the first day of a new month and confirm the current seasonal theme is still applied.

## Stage 7 — Achievements and annual events

- [ ] Confirm the achievement ledger contains 100 categories.
- [ ] Confirm each category has five levels and up to three prestige resets.
- [ ] Confirm a fresh account cannot claim achievements without earning progress.
- [ ] Earn progress in several different categories and confirm levels update and persist.
- [ ] Check all 13 annual calendar events, including Founder’s Day on May 17, both Mother’s Day and Father’s Day on the requested June Father’s Day date, and August 1 No Fighting Day.
- [ ] Confirm event windows begin seven days before their target date and last four weeks.
- [ ] At first login during an event, confirm the player is prompted to choose a difficulty.
- [ ] During an event, select a difficulty and confirm it stays fixed for that event recurrence.
- [ ] Confirm Easy requires 1 repeatable training victory; Medium requires 3 victories; Hard requires 5 victories.
- [ ] Confirm event rewards remain locked until the selected objectives are completed.
- [ ] Confirm event rewards include the five event-only item types and scale with selected difficulty.
- [ ] Confirm seasonal presentation appears at the start of a month and event styling takes precedence during an active event.
- [ ] Join cross-server event rooms and verify the D1-enforced ten-player cap with concurrent accounts after Worker deployment.

## Stage 8 — Equipment and economy

- [ ] Customize profile avatar/frame and clan tag/motto/accent color; confirm persistence after reload.

- [ ] Confirm Human and Creature characters see only compatible equipment.
- [ ] Check Head, Chest, Leg, and Feet armor slots plus the Weapon slot.
- [ ] Buy and equip a compatible item; confirm it remains equipped after reload.
- [ ] Adopt a pet and confirm currency and inventory update.
- [ ] Earn and spend standard coins and rare seals.
- [ ] Confirm rare seals can be traded for standard currency and used for discounted gear purchases.
- [ ] Confirm clan creation is unavailable before Rank 30 and costs 500 coins at Rank 30 or better.

## Stage 9 — Administration and moderation

- [ ] Sign in using the configured administrator account and confirm the ADMIN badge and Command & Staff controls appear.
- [ ] As administrator, grant moderator status to a test account and confirm its badge appears.
- [ ] As administrator, remove moderator status and confirm it returns to Player.
- [ ] As moderator, kick an ordinary player and confirm the player's session is invalidated but the account can sign in again.
- [ ] As moderator, ban an ordinary player and confirm the player cannot sign in.
- [ ] As moderator, timeban an ordinary player and confirm login is blocked until the expiry.
- [ ] As moderator, apply a short timeout to an ordinary player and confirm login is blocked until the expiry.
- [ ] Confirm moderators cannot act against themselves, the administrator, or another moderator.
- [ ] Confirm moderators cannot assign roles or unban accounts.
- [ ] Confirm only the administrator can unban or lift restrictions.
- [ ] Confirm the account service—not just the interface—rejects unauthorized moderation requests.

## Stage 10 — Presentation and endgame

- [ ] Confirm ambient audio is off by default.
- [ ] Turn sound on using the in-game control and confirm original ambient audio/interface cues play.
- [ ] Turn sound off and confirm audio stops.
- [ ] Turn screen effects off and confirm transitions/animations stop.
- [ ] Turn effects back on and confirm they return.
- [ ] With operating-system reduced-motion enabled, confirm animations remain disabled.
- [ ] Complete all seven Eclipse Chronicle chapter objectives and confirm Peacekeeper Dispatches unlock.
- [ ] Complete each dispatch and confirm the correct rewards and legendary collectible are granted.
- [ ] Confirm each dispatch can only be completed once per local calendar day.
- [ ] Confirm every third completed dispatch grants one rare seal.
- [ ] Reload and confirm endgame records, relics, and presentation preferences persist.

## Completion record

- [ ] Automated Version 1 audit tests pass in GitHub Actions.
- [ ] All required in-game tests passed.
- [ ] Any failures were documented and fixed.
- [ ] Retest all repaired failures.
- [ ] Confirm final frontend and Worker deployment versions.


## Known gaps and deployment blockers

- **Final battle:** The seventh realm is presented as the peaceful military capital, but the playable final battle against all enemy types is not implemented. Peacekeeper Dispatches currently unlock after the Eclipse chapter objectives, without that battle.
- **Cross-server world events:** D1-backed alliance rooms and a ten-player cap are implemented on the final-scope branch; live concurrency checks remain.
- **Profile cosmetics:** Avatar/frame and clan identity customization are implemented on the final-scope branch.
- **Rankings:** Power score and D1-backed world/branch leaderboards are implemented on the final-scope branch; live multi-account validation remains.
- **Account deletion email:** The UI and Worker endpoints exist, but real email delivery is blocked until `RESEND_API_KEY` and a Resend-verified `MAIL_FROM` are configured.
- **Live integration:** Automated browser tests mock the account API. A separate live test with disposable accounts is still needed to verify real Worker, D1, Resend, and Cloudflare production behavior.

## Final Version 1 additions — verification checklist
- [ ] Complete the Eclipse Chronicle's first six chapter objectives and discover Glaciera.
- [ ] Fight all five final enemy forces; confirm defeat/withdrawal does not unlock the ending.
- [ ] Win the final battle; confirm the seventh chapter completes and Peacekeeper Dispatches unlock.
- [ ] Confirm endgame dispatches remain locked on old saves that have not recorded final-battle victory.
- [ ] Choose a profile avatar, upload a PNG/JPEG/WebP profile picture (maximum 100 KB), and set a border; reload and confirm all persist.
- [ ] Create a clan, set tag/motto/accent color, reload and confirm the clan identity persists.
- [ ] Confirm power score calculation and online world/branch ranking with multiple real accounts.
- [ ] Join a shared event room from different accounts; verify no room exceeds ten members, and verify leave/rejoin behavior.
- [ ] Configure Cloudflare Worker secrets RESEND_API_KEY and MAIL_FROM; send and verify a real deletion email before enabling account deletion in production.
- [ ] Deploy the Worker only after confirming worker/wrangler.toml targets gc-rpg and the intended D1 database.
- [ ] Run production integration checks separately from mocked browser tests.

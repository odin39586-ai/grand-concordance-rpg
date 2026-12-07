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

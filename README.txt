THE GRAND CONCORDANCE OF ARCANE ARMIES
Independent browser RPG - First playable build

HOW TO PLAY
1. Download and extract the grand-concordance.zip file.
2. Open the extracted folder.
3. Double-click index.html to open the game in Chrome, Edge, Firefox, or another modern browser.
4. No installation, Base44 account, or payment is required.

SAVING
The game keeps a local backup and, after you sign in, automatically synchronizes your player progress to your account's Cloudflare D1 cloud save. This allows the same account to continue on another device. Cloud saving requires the Worker and D1 database to be deployed and configured.

WHAT IS PLAYABLE IN THIS BUILD
- Command Hall dashboard and service record
- Seven-realm continent map and rank-gated destinations
- Character career with a 50-rank ladder
- Acceptable assignments, exploration objectives, and Merit Mark rewards
- Elemental spell reference and mana system
- Turn-based training combat
- Basic inventory and exploration collectibles

CURRENT CHARACTER PRESET
Human | Terrafort Legion | Elemental Magic | Rank 50 | 0 Merit Marks | 0 successful missions
This preset carries forward the career details previously selected for the project. Rank changes and promotion exams are not yet implemented.

NOT YET IMPLEMENTED
- Online accounts, cloud saves, real multiplayer, guild chat, and live leaderboards
- Full campaign story, all regional questlines, dungeon/boss encounters, and complete economy
- Full 50-rank promotion exam system and branch-specific rank insignias
- Equipment management, item use, expanded skill trees, and character customization

TECHNICAL NOTES
This is a lightweight HTML/CSS/JavaScript project with no build step and no third-party runtime dependencies. The Google Fonts import is optional; the game falls back to local system fonts if offline. The game can be edited in a text editor. Keep index.html, styles.css, and game.js in the same folder.

UPDATE 2 - SEVEN REALMS EXPANSION
- Expanded the world from 21 to 35 named destinations (five in each realm).
- Added 14 regional campaign assignments, bringing the mission list to 19.
- Added per-realm survey progress to the destination heading.
- Preserved the existing browser save key and added safer loading for older save data.
- Existing rank gates remain attached to each destination and assignment.

To update an existing copy, extract this ZIP into a NEW folder and open its index.html.
The game keeps using the same local save key, but browsers can handle local-file storage
differently when the folder path changes. Keep your previous folder as a backup; if your
old progress does not appear, open the old copy before making further changes.


UPDATE 3 — ONLINE ACCOUNT FOUNDATION
- Added a username/email/password registration and sign-in screen to the browser client.
- Added a Cloudflare Worker API for registration, login, session validation, and logout.
- Passwords are salted and hashed with PBKDF2-SHA-256; session tokens are random and only their hashes are stored.
- Added a Cloudflare D1 schema and Wrangler configuration template.
- IMPORTANT: The account service is not live until the Worker is deployed and a D1 database is created and bound. Replace the database_id placeholder in worker/wrangler.toml, apply worker/schema.sql, then deploy the Worker. Until then, the game will show the account screen but registration requests will fail.
- The existing local game save remains on the device for now; cloud save synchronization and the Vanguard Corps entrance examination are separate next implementation steps.

UPDATE 4 — ACCOUNT CLOUD SAVES
- Added automatic cloud save synchronization after account authentication.
- Saves are uploaded after gameplay changes with a short debounce and are restored from the account when signing in.
- Local browser storage remains as a fallback/backup.
- Added authenticated GET/PUT /api/save endpoints and a player_saves D1 table.
- Cloud saving is not active until the Cloudflare Worker is deployed and the updated worker/schema.sql is applied to the D1 database.


VERSION 2 — UPDATED CREATIVE DIRECTION (2026-12-08)
- Version 2 is now being developed as a 2D top-down fantasy action RPG, replacing the earlier third-person 3D direction.
- The first Canvas 2D adventure field includes keyboard/touch movement, arcane combat, enemy attack warnings, a scout encounter, a supply cache, and realm sigils.
- Seven realm visual identities are being developed: Aetherion Crown, Verdant Reach, Pyraxis Dominion, Tidemarch Expanse, Skyrend Heights, Umbral Veil, and Frostbound Marches.
- The previous 3D prototype source remains archived for reference but is not loaded by the active game page.
- The new 2D work is under development and has NOT been merged into production main or deployed to the Cloudflare Worker or GitHub Pages.
- Production-quality character/creature sprites, complete realm maps, full missions, server-verified progression/rewards, co-op multiplayer, and final release testing remain in progress.

2D GAMEPLAY DEVELOPMENT UPDATE (2026-12-08)
- The active 2D field now uses a scrolling world and player-following camera.
- Each realm has its own major landmark and environmental silhouettes.
- All 21 authored realm mission briefs are selectable with a live four-step field journal.
- Each realm's third mission features its named boss and a second enraged combat phase.
- Terrafort, Naval Defence, Aerial Defence and Concordant Vanguard have distinct combat abilities; character specialties modify combat and field utility.
- Player movement now includes a simple procedural walk cycle. These remain early vector placeholders; production sprite art and bespoke mission mechanics are not yet complete.

SERVER PROGRESSION UPDATE (2026-12-08)
- Mission attempts now have authenticated server start and ordered objective-step tracking; rewards require a completed server attempt.
- Military base charters and upgrades are stored in D1, with rank gates and server-side material spending.
- Three fixed equipment recipes can be crafted against the server resource ledger and owned equipment is recorded server-side.
- Mission event names are still client-submitted; server-simulated combat and full anti-cheat remain required before this can be called fully authoritative.

AUTOMATED CHECKS (2026-12-08)
- GitHub Actions run 48152010202 passed static audit, Worker dry-run build, and browser tests (10/10).
- This verifies the current development branch only; the full Version 2 game is not yet released or deployed.

LIVE CO-OP UPDATE (2026-12-08)
- Monthly event rooms now have a Cloudflare Durable Object presence relay for up to ten commanders.
- Room entry uses authenticated membership and short-lived single-use WebSocket tickets; allowed origins are checked.
- The 2D field shares commander positions and branch identity and broadcasts attack/interaction actions.
- This is an early co-op presence foundation, not shared mission/combat simulation or a production multiplayer release.

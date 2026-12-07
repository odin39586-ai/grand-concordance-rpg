THE GRAND CONCORDANCE OF ARCANE ARMIES
Independent browser RPG - First playable build

HOW TO PLAY
1. Download and extract the grand-concordance.zip file.
2. Open the extracted folder.
3. Double-click index.html to open the game in Chrome, Edge, Firefox, or another modern browser.
4. No installation, Base44 account, or payment is required.

SAVING
The game saves automatically in the browser's local storage when you make progress. Use the Save button in the top-right corner as an extra save. Progress is stored only in this browser on this computer. Clearing browser site data may erase the save. This version has no cloud backup or cross-device sync.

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

# The Grand Concordance RPG — Version 3

Status: approved development direction. This is a major new version built on the released Version 2 foundation. Version 2 remains the stable production release. Version 3 work belongs on `version-3-development` and must not be deployed to production until its release gates pass.

## Core vision
A 2D fantasy action RPG with two opposing campaigns:
- **Light:** defend and protect the Seven Realms.
- **Dark:** defeat the forces of good and conquer the Seven Realms.

Each side has three starting military branches and one high-difficulty specialist branch that can be unlocked temporarily later. Each side has distinct commanders, storylines, missions, bases, music, visual identity and progression.

## Player journey
1. Create a unique account.
2. Create a character and customize its banner.
3. Choose Light or Dark.
4. Choose one of that side's three starting branches.
5. Receive an illustrated commander introduction and a scroll-style welcome letter.
6. Optionally take the screen-guided commander tour.
7. Complete the mandatory in-world Academy: ten playable basic quests and a final practical exam.
8. Enter the main world; unlock rooms, crafting, bases, equipment, skills and quests as progression and materials permit.

## Account creation and identity
- Usernames must be unique case-insensitively, enforced in the database and server-side registration.
- Permit letters, digits and at most one underscore; no leading/trailing underscore; enforce documented length limits.
- Block staff-impersonation terms including founder, admin and staff, including case and separator variants.
- Exception: only the verified email `odin39586@gmail.com` may claim the exact founder username `OJ_Founder`. Validate this using the authenticated/normalized server-side email, never a client-provided role or email assertion.
- Do not expose account-existence information in public username/email lookup responses.

## Character creation, identity and banners
- Replace generic placeholders with recognizable silhouettes for every mythical creature lineage and human variant.
- Public profiles show a compact character-specific emblem and creature/human type label, not the full creation silhouette.
- Every lineage has a balanced stat profile: health, attack/power, defence/resistances, speed, resource efficiency and other relevant traits. Show a readable chart and strengths/trade-offs before selection.
- Starting characters should be competitively balanced with different strengths, not a single best choice. Advanced lineages can be progression-locked.
- Enforce duplicate lineage/character restrictions according to roster and unlock rules on the server.
- Banner editor supports shape, colors, symbol and rendered pattern. Patterns such as stripes must visibly render; remove symbol/pattern names from the banner face.
- Unlock a character-specific banner emblem after character creation; allow the player to switch between the original and unlocked emblem.
- Remove explanatory placeholder text about counts of variants/lineages; let the artwork and labels communicate choices.

## Onboarding visuals and music
- Account creation and character/banner creation use a calm blue base theme with smoothly moving cinematic visuals: battle previews, landscapes, creatures and magical details.
- UTC days 1–15: base onboarding visuals and dedicated opening-page music.
- UTC day 16 through month end: seasonal animated onboarding visuals and seasonal music on both registration and character/banner creation.
  - Spring: calm, restorative strings and orchestration.
  - Summer: bright, celebratory, enjoyable music.
  - Autumn: eerie, suspenseful, spooky music.
  - Winter: warm festive/holiday orchestration.
- After faction/branch selection, the main game uses side-and-branch-specific art and music in the first half of the month. The second half uses seasonal presentation while retaining side/branch identity.
- Music controls live in Settings, not as intrusive on-screen controls. Preserve Sound On/Off, respect browser autoplay restrictions, crossfade tracks, avoid short repetitive loops, and stop/clear preference on account reset.
- Respect reduced-motion settings and provide static/low-bandwidth fallbacks.

## Factions and branches
### Light
Protect the Seven Realms. Starting branches:
- Terrafort Legion — land defence.
- Naval Defence — sea and underwater defence.
- Aerial Defence — air and sky defence.

### Dark
Conquer the Seven Realms. Create three genuinely new dark military branches with distinct doctrines, commanders, stories, missions, music, art and progression. Do not simply rename the Light branches.

### Specialist fourth branch
- One high-difficulty specialist branch on each side.
- Unlock at the specified mid-game point, with a temporary offer window and clear warning that difficulty increases.
- User requested a 442-hour window; keep this configurable pending confirmation that 442 hours is intentional.
- Display exact expiry and timezone; server enforces eligibility and expiry.
- Specialist branches receive spaced branch-specific missions and parallel story arcs. Example: a Naval Defence arc to rescue an underwater kingdom.

## Story and progression
- Light story: understand threats and protect the realms.
- Dark story: understand the opposing perspective and conquer the realms.
- Branch missions must reflect branch role, geography and doctrine.
- Easy, Medium and Hard each have distinct storylines, missions, realms/scenarios and enemy progression; do not replay the Easy storyline as later difficulties.
- Preserve the existing Version 2 ranks 1–60 and their established storyline.
- Expand overall world rank to 100. Ranks 61–100 are endgame progression through extra/repeatable missions, dungeons and other quests after Hard-mode progression.
- Add distinct branch rank ladders and promotion rewards for all branches.
- Commanders have distinct personalities; bounded, transparent traits may influence guidance, status and rewards without creating one mandatory best choice.
- Show a portrait and illustrated presentation when a commander is assigned.
- Commander tour is optional and guides through real screens, not blocking popups. Core Academy tutorial remains mandatory.
- Welcome letter is a designed scroll scene, not a generic modal.

## Academy
- In-world academy teaches world lore, faction and branch history.
- Ten mandatory playable quests teach movement, interaction, combat, objectives, loot, equipment, healing, tools, squad/party basics and mission reporting.
- Final exam is a practical playable assessment; server verifies objective evidence before unlocking the main world.

## Command post and progression-gated rooms
- Command Center offers a room-navigation interface and a fully visualized explorable command-post scene.
- Light headquarters: bright fortified castle-like post with animated birds, flags, foliage, personnel and clickable buildings.
- Dark headquarters: visually distinct stronghold with its own architecture and atmosphere.
- Buildings lead to functional destinations: hospital/infirmary, supplies, training, armory, crafting, research, command and base construction.
- Rooms unlock progressively; crafting/base systems remain unavailable until rank, quest and material requirements are met.
- Add character-specific food, healing supplies and equipment with meaningful costs and trade-offs (e.g. dragon food may cost more than human rations).

## Exploration and tactical battles
- Players physically control their character in compact explorable mission zones using keyboard, supported controllers and mobile touch controls.
- Missions require navigation, interaction, puzzles/objectives, discovery, combat and extraction/reporting; never accept self-reported checkbox completion.
- Encounters transition into squad-based turn-driven tactical battles inspired by the genre: team lineups, turn order, target selection, abilities, cooldowns, status effects and enemy telegraphs. Do not copy third-party assets or exact UI.
- Every character has a distinct character skill tree, moves, character-specific quests, armor, food and equipment.
- Separate world skill tree provides account-wide stat improvements and selected utility/economy bonuses with transparent caps.
- Mission outcomes and rewards are derived and validated by the server.

## Collection banners, gacha and limited-time releases
- Replace the single-character-only progression model with an account-owned collection/roster. Players can collect and use multiple characters, weapons, tools, armour pieces and pets; the active battle team is assembled from owned eligible units.
- Build three summon banner tiers: **Classic**, **Supreme** and **Master**. Each tier has separate category banners for **Characters, Weapons, Tools, Armour and Pets** (15 category/tier banner combinations).
- Classic banner: 1–3 star rewards; costs 5 Classic Banner Gems per roll.
- Supreme banner: 3–5 star featured pool; costs 15 Supreme Banner Gems per roll. A 100-roll pity counter guarantees one random 6-star reward. Track pity server-side and display progress clearly.
- Master banner: 3–7 star featured pool; costs 30 Master Banner Gems per roll.
- Banner gems are distinct currencies for their corresponding banner tier. They are classified as 6-star-quality resources and are unavailable before World Rank 5.
- Banner gems are earned through conversion/exchange using the game's premium in-game currency, Diamonds, at deliberately high, clearly displayed exchange costs; also through world events, final bosses and special monthly events. They must not be easy to accumulate. No real-money purchase is assumed by this specification.
- Star rarity mapping: 1-star Common; 2-star Uncommon; 3-star Rare; 4-star Epic; 5-star Legendary; 6-star rarity name is **provisionally Mythic** pending final naming; 7-star Special.
- 7-star characters, weapons, tools, armour and pets are limited releases only: available when explicitly released by the game owner or through designated special monthly events. They are not part of the ordinary permanent pool.
- Limited-time featured characters, weapons, tools and pets have unique original 3D showcase displays. Permanent collection content uses the game's regular 2D presentation unless separately approved.
- Banner screens must show featured items, start/end times, eligible categories, exact costs, rarity pools, published probability/rate information, and pity rules before a roll. Never imply an item is guaranteed unless the stated guarantee applies.
- All rolls, currency balances, exchanges, pity counters, duplicate handling, collection ownership, event eligibility and rewards are server-authoritative, transactional and protected against replay/double-spend exploits.
- Define transparent duplicate compensation so repeated pulls remain useful; show the conversion before a roll. Do not silently delete or reroll duplicates.
- Keep banner rotations and limited releases configurable and auditable. Expired limited items remain visible in collection records but cannot be newly obtained unless explicitly rerun.
- Prevent pay-to-win imbalance: rarity alone must not make a unit mandatory; balance power, team roles, upgrade paths and accessible gameplay acquisition routes.
- Provide accessible, non-animated/static previews and reduced-motion options for the 3D limited-item displays.

## Security and anti-cheat
- Server owns faction/branch, XP/ranks, unlocks, character stats, skills, inventory, currencies, mission/battle outcomes, rewards, cooldowns and event claims.
- Validate action order, target/range, turn order, ability costs/cooldowns, damage bounds, objective sequence, timestamps and ownership.
- Use rate limits, replay protection/idempotency keys, transactions and audit trails.
- Detect suspicious patterns carefully; provide review/appeal rather than punishing on one weak signal.
- Never trust client-supplied staff status, rank, unlocks, email identity or completion claims.
- Gacha rolls and currency exchanges must use atomic server-side transactions, unique request IDs, server-generated randomness and immutable audit records; clients must never choose or predict roll outcomes.

## Delivery phases
A. Onboarding and character creator: username rules, calendar-aware moving visuals/music, silhouettes, profile emblems, stat charts, banners, settings audio.
B. Faction architecture: Light/Dark choice, three branches each, specialist offer, commander roster/portraits, migrations preserving existing Light accounts.
C. Academy and progression: scroll letter, optional commander tour, ten playable quests/final exam, 100 ranks, branch ranks, distinct difficulty campaigns.
D. Immersive world: Light/Dark command posts, interactive buildings, unlock-gated rooms, bases/crafting/healing/food/equipment, character quests and skill trees.
E. Gameplay/security: explorable missions, tactical battles, enemy AI, authoritative resolution and anti-cheat.
F. Collection and banners: collection inventory, 15 category/tier banners, banner-gem economy, rarity tables, pity, duplicate compensation, limited releases and showcase displays.
G. Release validation: automated tests, migrations, security, accessibility, performance, fresh-account playthroughs for both sides and all six starting branches, specialist routes, all difficulties, banner economy/pity/duplicate tests, desktop/mobile, production Worker/D1 verification and rollback readiness.

## Release discipline
- Version 2 remains the production baseline throughout Version 3 development.
- Preserve working features and migrate existing accounts safely.
- Treat visuals, audio, new factions, mission loops, command-post scenes and collection banners as requirements until assets and code exist and tests verify them.
- No Version 3 production deployment until the full release checklist passes. Keep development Worker, production Worker and GitHub Pages backup status separate.

## Known design decisions still open
- Names, doctrines, commanders and full story concepts for the three Dark branches.
- Exact specialist branch unlock rank and whether the 442-hour offer duration is intended.
- Final character stat budgets, unlock levels and duplicate-character policy.
- Exact seasonal calendar mapping and commissioned/original music assets.
- Final name for 6-star rarity (currently provisionally Mythic).
- Exact banner probability tables, banner-gem-to-Diamond exchange rates, banner rotation schedule and duplicate compensation values; these require balancing and clear disclosure before implementation/release.

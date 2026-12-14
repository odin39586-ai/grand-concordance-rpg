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

## Character evolution and awakening
- Every character, including standard companion characters and main characters, can undergo exactly three difficult evolution stages. Each evolution changes the character's physical appearance in a visible, distinctive way and should feel like a meaningful achievement.
- Main characters follow the same three evolution stages. After reaching the third/final evolution, a main character may undertake a further **Awakening** transformation that creates an exceptional final appearance and grants a carefully balanced advancement. Awakening is exclusive to main characters; standard companions cannot awaken.
- Awakening is deliberately very difficult and requires character-specific awakening materials for each character type/lineage, alongside challenging quests or boss achievements. Materials and requirements must be visible before players commit resources.
- Any 7-star character may be awakened, subject to the main-character rule: a 7-star companion remains ineligible, while a 7-star character designated/owned as a main character can awaken.
- Seven-star weapons, armour, pets and tools may each have their own rare, item-appropriate evolution/awakening-style advancement and visual transformation. These are **item awakenings**, not character awakenings, and do not change the rule that only main characters can undergo character Awakening. Define unique materials and balanced effects for each eligible 7-star item type.
- Evolution and awakening must not be purchasable shortcuts; progression is earned through play. Server validates eligibility, material ownership, costs and one-time stage transitions.

## Academy
- In-world academy teaches world lore, faction and branch history.
- Ten mandatory playable quests teach movement, interaction, combat, objectives, loot, equipment, healing, tools, squad/party basics and mission reporting.
- Final exam is a practical playable assessment; server verifies objective evidence before unlocking the main world.

## Guilds, ranks and delegated responsibilities
- Players may create or join guilds. Creating a guild requires a substantial, configurable payment of the game's standard **Gold** currency; the exact cost and any upkeep are balancing decisions to set before implementation. Show all costs clearly before confirmation.
- Guild hierarchy has two ordered divisions. Enlisted ranks, lowest to highest: **Entry Men, Guardsmen, Senior Guardsmen, Sentinel, Senior Sentinel, Master Sentinel, Guild's Chief Sentinel** (highest enlisted rank).
- Officer ranks, lowest to highest: **Commander Junior Grade, Commander, Commander Senior Grade, Chief Commander, Assistant Company Commander, Company Commander, Guild High Commander, Guild Nobel, Guild Archon, Guild Warden** (highest guild rank).
- Guilds have a limited number of positions at each rank. Position caps scale with guild size/level and are configurable; no guild may promote unlimited members into senior ranks. Publish the cap and promotion requirements.
- The four highest-ranking guild members form the senior leadership group. They can appoint eligible members to specific guild responsibilities, assign duties and review completion. The Guild Warden retains final authority and the system must define delegation and succession rules so leadership cannot become permanently stuck if an officer leaves.
- Ranks and appointments must carry real gameplay responsibilities, not just titles. Build duty systems such as recruitment and member onboarding, training and readiness checks, mission/raid scheduling, supplies and treasury management, crafting/resource contributions, defence and patrol coordination, event participation, and guild diplomacy/communications.
- Give each duty an in-game workflow, permissions, objectives, deadlines or recurring schedule, contribution tracking and clear completion status. Examples: quartermasters manage approved guild supply allocations; training officers organize drills; mission officers schedule operations; sentinels coordinate patrols and defence.
- Guild health responds to performance: neglected duties can reduce readiness, morale, supply reserves, defensive strength or event preparation; completed duties improve those measures and unlock guild benefits. Consequences should be gradual, understandable and recoverable—not a punishment for one inactive member or a single missed task.
- Protect the guild from abuse: server-authoritative permissions, transaction/audit logs for treasury and resource actions, approval thresholds for high-value spending, member-visible records, leadership transfer rules, inactivity safeguards and an appeal/report path. Rank alone must not permit arbitrary theft or destructive actions.
- Guild progression, shared facilities, guild missions, company competitions and alliance features can build on these systems. Keep individual player progression viable for players who prefer solo play.

## Command post and progression-gated rooms
- Remove the previous system in which players freely chose where to place a base. Replace it with a personal **3D realm housing and customization system**: players visit an available realm, choose a location/background within its permitted plots, select a house, establish resource farms and decorate the surrounding property.
- Housing realms, house styles, backgrounds, farms and decorations should be fantasy-themed, discoverable/unlockable and compatible with the player's faction/branch identity. Farms produce crafting materials on balanced timers with storage limits and meaningful upkeep/collection interactions; they must not become an unattended infinite resource exploit.
- Command Center offers a room-navigation interface and a fully visualized explorable command-post scene. The personal housing realm is separate from the military command post and does not replace branch headquarters.
- Light headquarters: bright fortified castle-like post with animated birds, flags, foliage, personnel and clickable buildings.
- Dark headquarters: visually distinct stronghold with its own architecture and atmosphere.
- Buildings lead to functional destinations: hospital/infirmary, supplies, training, armory, crafting, research, command and base construction.
- Rooms unlock progressively; crafting/base systems remain unavailable until rank, quest and material requirements are met.
- Add character-specific food, healing supplies and equipment with meaningful costs and trade-offs (e.g. dragon food may cost more than human rations).

## Military fleets, vehicles and mounts
- Military fleets and vehicles are the game's transportation and operational mobility system, and must remain grounded in the fantasy setting (sailing ships, magical/arcane-powered vessels, airships, siege engines, wagons and other fantasy-appropriate craft; no futuristic science-fiction vehicles or technology aesthetic).
- Vehicle construction and ownership are branch-restricted: players may build and operate the fleet/vehicle types assigned to their chosen branch. The specialist fourth branch on each side is the exception and may build/operate all approved branch vehicle types.
- Each branch receives distinct vehicle blueprints, roles, upgrades, crew requirements, resource costs and missions. Naval branches focus on ships and sea-going craft; land branches on ground transport and siege craft; aerial branches on fantasy flying vessels. The exact roster must be authored per branch.
- Mounts are cosmetic companions/appearances only. They do not replace military fleets/vehicles as the transportation system and provide no travel-speed, combat or progression advantage.

## Exploration and tactical battles
- Players physically control their character in compact explorable mission zones using keyboard, supported controllers and mobile touch controls.
- Missions require navigation, interaction, puzzles/objectives, discovery, combat and extraction/reporting; never accept self-reported checkbox completion.
- Encounters transition into squad-based turn-driven tactical battles inspired by the genre: team lineups, turn order, target selection, abilities, cooldowns, status effects and enemy telegraphs. Do not copy third-party assets or exact UI.
- Every character has a distinct character skill tree, moves, character-specific quests, armor, food and equipment.
- Separate world skill tree provides account-wide stat improvements and selected utility/economy bonuses with transparent caps.
- Mission outcomes and rewards are derived and validated by the server.

## Collection banners, gacha and limited-time releases
- The player's original character(s) created at the start remain the account's **main characters** and are never replaced by banner pulls. Players may own up to **three main characters**. Banner characters are companions only; they join the roster and can be commanded in battle, but cannot replace a main character.
- Standard main-story and branch-story battles require the player to field at least one of their own main characters and allow up to **four total characters** in the battle party (main character(s) plus companions).
- World events and other explicitly designated large encounters use parties of up to **six characters**. The battle rules must clearly show which party size applies before entry.
- Build an account-owned collection/roster for companions, weapons, tools, armour pieces and pets. The active team is assembled from owned eligible units, subject to the mandatory-main-character and party-size rules.
- Build three summon banner tiers: **Classic**, **Supreme** and **Master**. Each tier has separate category banners for **Characters, Weapons, Tools, Armour and Pets** (15 category/tier banner combinations).
- Classic banner: 1–3 star rewards; costs 5 Classic Banner Gems per roll.
- Supreme banner: 3–5 star featured pool; costs 15 Supreme Banner Gems per roll. A 100-roll pity counter guarantees one random 6-star reward. Track pity server-side and display progress clearly.
- Master banner: 3–7 star featured pool; costs 30 Master Banner Gems per roll.
- Banner gems are distinct currencies for their corresponding banner tier. They are classified as 6-star-quality resources and are unavailable before World Rank 5.
- Banner gems are earned through conversion/exchange using the game's premium in-game currency, Diamonds, at deliberately high, clearly displayed exchange costs; also through world events, final bosses and special monthly events. They must not be easy to accumulate. No real-money purchase is assumed by this specification.
- Star rarity mapping: 1-star Common; 2-star Uncommon; 3-star Rare; 4-star Epic; 5-star Legendary; 6-star rarity name is **provisionally Mythic** pending final naming; 7-star Special.
- All banner tiers and category banners operate on scheduled limited availability/rotation windows; they are not permanently open. Clearly publish each banner's opening and closing times so players can save gems between appearances.
- 7-star characters, weapons, tools, armour and pets are limited releases only: available when explicitly released by the game owner or through designated named events (for example, the Christmas Event). They are not part of the ordinary permanent pool.
- Limited-time featured characters, weapons, tools and pets have unique original 3D showcase displays. Permanent collection content uses the game's regular 2D presentation unless separately approved.
- Banner screens must show featured items, start/end times, eligible categories, exact costs, rarity pools, published probability/rate information, and pity rules before a roll. Never imply an item is guaranteed unless the stated guarantee applies.
- All rolls, currency balances, exchanges, pity counters, duplicate handling, collection ownership, event eligibility and rewards are server-authoritative, transactional and protected against replay/double-spend exploits.
- Define transparent duplicate compensation so repeated pulls remain useful; show the conversion before a roll. Do not silently delete or reroll duplicates.
- Keep banner rotations and limited releases configurable and auditable. Expired limited items remain visible in collection records but cannot be newly obtained unless explicitly rerun.
- Prevent pay-to-win imbalance: rarity alone must not make a unit mandatory; balance power, team roles, upgrade paths and accessible gameplay acquisition routes. The gacha is an optional, rotating collection opportunity—not the sole way to obtain ordinary useful equipment or companions. Players must be able to find, craft, earn or otherwise grind for meaningful weapons, tools, armour and companions through gameplay. Banner rotations give players time to save tier-specific gems between availability windows. **Seven-star items remain the exception and are obtainable only through the gacha/explicit limited-release system**, never ordinary world drops or crafting.
- Provide accessible, non-animated/static previews and reduced-motion options for the 3D limited-item displays.

## Seasonal and named world events
- Retain the existing seasonal and monthly event content, but do not use the generic label **Monthly Event** as the event's player-facing name. Each event is titled by its actual theme or celebration (for example, **Christmas Event** for December); apply the same naming principle to all other events.
- Events may feature unique story missions, realm transformations, bosses, activities, limited banners, rewards, cosmetics, music and decorations. Clearly publish schedules, eligibility, reward rules and expiry times.
- Keep 7-star releases exclusive to explicitly announced owner releases or these designated named events; never silently add them to permanent pools.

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


## Additional systems approved for Version 3 planning
- **Living Seven Realms:** realm states can change through campaign/world outcomes (prosperous, damaged, occupied, liberated, corrupted). World status affects available missions, settlements, enemies and resources. Light and Dark campaign actions should create visible consequences in shared world-state presentation, while keeping faction-specific progression fair.
- **Guild alliances and company identity:** guilds can develop custom emblems/banners, shared headquarters/facilities, alliance relationships, cooperative operations and seasonal company competitions, built on the rank/duty permissions above.
- **World bosses:** large cooperative encounters with multi-stage objectives, telegraphed attacks, participation/contribution-based reward bands and server-validated results. Rewards must not unfairly exclude lower-power participants.
- **Companion bonds:** pets can follow the player, develop visible bond levels/personality interactions and provide balanced exploration, tracking or support utility. Combat benefits must be capped and server-authoritative.
- **Player arena:** optional competitive tactical battles with matchmaking, seasonal rankings, fair team rules and rewards that do not create pay-to-win advantages.
- **Exploration discoveries and codex:** hidden dungeons, ancient ruins, secret quests, rare materials, lore, creature records, character biographies, weapon histories, boss records and location discoveries. Collection rewards are optional and should not gate core story completion.
- **Guilds, housing, realm changes, fleets and world bosses must share coherent resource/economy rules** and be designed to avoid runaway resource generation or mandatory daily chores.


## Confirmed world and gameplay decisions (2026-12-13)

These decisions resolve the corresponding open design questions and are binding direction for Version 3 implementation:

- **Seven Realms model — shared world.** Light and Dark campaigns inhabit one shared, persistent Seven Realms world. Realm conditions and major world events are visible across both campaigns. Faction control, access, mission availability and local consequences may differ by location, but the underlying world history is shared. Ensure asymmetric campaigns remain fair and neither side can permanently lock the other out of core progression.
- **PvP — both modes.** Include optional competitive arena PvP and faction warfare in designated territories. Arena matchmaking/rating and territory warfare objectives/rewards are separate systems. PvP is opt-in or confined to clearly marked PvP zones; protect non-PvP story/exploration spaces. Apply server-authoritative combat and anti-cheat rules, fair matchmaking and non-pay-to-win rewards.
- **Crafting — both personal professions and guild-led advanced crafting.** Players can develop personal professions and contribute materials/knowledge to guild workshops for advanced recipes, coordinated projects and shared facilities. Define recipe permissions, contribution records, ownership/output rules and treasury safeguards. Guild crafting must complement rather than make solo crafting obsolete.
- **Main-character stories — individual campaigns.** Each main character can have their own personal campaign, with origin, lineage/heritage, ambitions, fears, relationships and character-specific decisions. These personal arcs coexist with the shared account/faction campaign; they do not replace the main campaign or require players to repeat the entire account storyline for every character.
- **World simulation — persistent while players are offline.** The shared world simulation continues to advance while an individual player is offline. Use bounded, explainable time-based updates for political stability, military strength, economic conditions, threats, settlement needs and player influence. Major realm-changing outcomes should be driven by validated player/community actions and scheduled world events rather than arbitrary offline punishment. On return, show a concise world-state report and meaningful ways to respond. Use catch-up caps, deterministic rules and server timestamps to prevent resource inflation, runaway conflict or time-manipulation exploits.

## Additional proposed systems for Version 3

These systems are approved for design and planning. They are requirements for implementation only when their scope, balance and dependencies are specified; listing them here does not mean they are already implemented.

### Grand Concordance World Simulation and political strategy
- Maintain a shared simulation model for each realm and important settlement: political stability, military readiness, economic health, supply, morale, threat level, environmental condition and current control/influence.
- Player missions, guild operations, faction campaigns and named world events contribute validated changes. NPC/world processes may progress between player sessions, but major occupation, liberation or corruption transitions require defined player/community thresholds or authored event outcomes.
- Add military strategy operations such as territory campaigns, defensive positions, supply caravans, naval expeditions, reconnaissance, sieges and outpost support. Mission outcomes should affect the shared simulation in visible, bounded ways.
- Publish status, causes, contribution thresholds and likely consequences. Avoid hidden decay that punishes casual players; use recovery paths and contribution windows.
- Provide a return-from-offline briefing that explains what changed, why, what was protected/lost and which operations are available.

### Faction warfare and competitive arena
- Territory PvP takes place only in designated contested zones or scheduled operations, with clear entry warnings, objectives, rules and exit/recovery conditions.
- Arena PvP is an optional separate queue with matchmaking, seasonal ladders, team formats and practice modes. Keep it out of mandatory story progression.
- Use normalized or tightly bounded competitive loadouts where appropriate; separate PvE and PvP tuning for skills where needed. Do not make limited/gacha rarity a decisive PvP advantage.
- Reward participation, objective play and fair contribution, not only eliminations. Use server-validated results, anti-collusion checks, disconnect/reconnect handling and appeals.

### Crafting professions and guild workshops
- Expand personal professions to include Blacksmith, Enchanter, Alchemist, Artificer, Leatherworker, Herbalist, Shipwright and Architect, with recipes, specialization paths, resource requirements and meaningful trade-offs.
- Guild workshops support advanced or collaborative recipes, large projects, shared facilities and guild commissions. Contribution and output ownership must be visible before materials are committed.
- Keep a viable solo route to useful gear and progression. Guild access may add specialization and scale, but must not gate essential campaign completion.
- Integrate housing farms, realm resources, fleets, guild treasuries and crafting into one auditable economy with storage caps, upkeep and anti-exploit limits.

### Character identity, relationships and personal campaigns
- Give every main character a personal story arc reflecting origin, lineage, heritage, ambitions, fears, branch/faction experiences and meaningful choices.
- Add character relationships, friendships and rivalries with shared-history scenes, relationship quests and optional duo dialogue or team abilities. Effects must be balanced and must not force a single optimal relationship path.
- Add a lineage/heritage system with lore, visual identity and balanced gameplay traits. Do not make ancestry a mandatory power choice.
- Character-specific story progress, evolution, awakening, equipment and relationship state must be stored and validated per character while account-level campaign state remains coherent.

### Dungeons, magical mastery and discovery
- Create authored dungeons with exploration, puzzles, hidden rooms, enemy encounters, mini-bosses, a final boss, extraction and optional modifiers.
- Expand magical mastery around Fire, Water, Earth, Wind, Lightning, Nature, Light, Shadow, Arcane and Spirit. Elemental interactions can create tactical combinations (for example, Water interacting with Lightning), with readable rules, counterplay and PvE/PvP balance.
- Add an exploration codex for discoveries, ancient ruins, hidden quests, creatures, biographies, weapon histories, bosses and locations. Optional collection rewards should not block the main campaign.
- Include an overarching mystery involving ancient history and a lost civilization, revealed through exploration and campaign choices rather than exposition alone.

### World invasions and cooperative operations
- Run authored invasions with settlement defence, outpost protection, rescue, supply and invasion-command objectives. Shared-world outcomes can alter realm condition and unlock follow-up operations.
- Include large cooperative world bosses with staged mechanics, telegraphed attacks, role/objective contribution and reward bands that let lower-power players participate meaningfully.
- Provide clear event schedules, participation requirements, reward rules, contribution tracking and recovery from disconnects.

### Companion bonds and pets
- Pets and companions can build visible bond levels through play, with personality interactions, follow behaviours, tracking and exploration support.
- Any combat support must have strict caps, clear descriptions and server-side validation. Bond progression must not become a mandatory daily chore or a pay-to-win multiplier.

### Reputation, honour and legacy
- Track optional reputation dimensions such as Honour, Courage, Loyalty, Leadership, Exploration and Generosity. These can influence NPC dialogue, commander reactions, special quests, guild recruitment and cosmetic recognition without replacing rank progression.
- Create a Hall of Legends for notable milestones such as first boss victories, realm liberation, World Rank 100, branch exams and character awakenings. Records should be verifiable and resistant to fabricated client claims.

### Military tournaments and weather
- Add optional tournaments for duels, four-character teams, six-character encounters, guilds, branches and factions. Use fair rulesets and prestige/cosmetic rewards rather than exclusive power advantages.
- Dynamic weather may affect visibility, terrain, travel, creatures and resource availability. Weather effects must be legible, accessible and balanced across devices and input methods.

### Delivery and implementation safeguards
- Treat the shared-world simulation, territory warfare, arena PvP, personal professions, guild workshops and per-main-character stories as confirmed design decisions, not optional alternatives.
- Design shared world state and offline progression before implementing systems that depend on them (territory warfare, invasions, guild operations, realm economy and world bosses).
- Define persistence, conflict resolution, catch-up limits, economy sinks, audit records and recovery behaviour before enabling offline simulation on production data.
- Keep all systems modular and testable. Add automated tests for faction fairness, world-state transitions, offline catch-up, PvP isolation, crafting ownership, guild permissions, character-specific story isolation and exploit resistance.

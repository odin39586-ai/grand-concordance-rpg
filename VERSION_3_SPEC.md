# The Grand Concordance RPG — Version 3

## Version 3 standby, testing and release policy
- All Version 3 implementation remains staged on Version 3 development branches while the 17 planned phases (Phase 0 through Phase 16) are completed and verified.
- Do not merge Version 3 into `main`, replace the Version 2 product, deploy Version 3 to the production Worker, or update the public backup as Version 3 until the user explicitly authorizes the final release after Phase 16's release-readiness gate passes.
- The existing Version 2 production game remains the live product during development. The user has explicitly authorized using the game and test accounts for development testing and fixes. Keep production and local/CI test data clearly separated, preserve recoverable source history, and never claim a deployment that has not been verified.
- Each phase should receive a substantial development and verification session, with 20 minutes as the user's requested minimum target where active tools and task scope allow. Do not pad work merely to satisfy a timer. ChatGPT cannot continue executing independently while the user is away; progress must be committed so the next session resumes from the latest verified state.
- At the end of each phase, report implemented work, test results, remaining blockers and the next step. A phase is not complete merely because its code has been committed.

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
- Founder exception: only the configured `ADMIN_EMAIL` may use the exact founder username `OJ_Founder`. Because player email addresses are not ownership-verified and no email is delivered, Founder account creation additionally requires a one-time `FOUNDER_BOOTSTRAP_SECRET` stored as a Worker secret. Reserve the configured Founder email for that exact username, reject attempts to claim it under another username, and refuse Founder registration after the Founder account already exists. After bootstrap, the Founder signs in normally; the setup secret is never used for ordinary players or stored in the account record.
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

## Species-specific equipment and 3D visual deliverables
- Equipment is character-lineage-specific, not a human equipment model rescaled for every creature. Every one of the five human variants and thirty magical creature lineages must have its own signature weapon, armor set and gathering tool.
- Each item must declare its compatible lineage/species family, exact anatomical attachment point, rig, equipment slot and animation constraints. The server must reject cross-lineage equipment assignment.
- Dragons use dragon anatomy: claw- or jaw-mounted weapons, breath foci, horn regalia, scale/wing/tail armor and claw/tail-braced gathering tools. They do not equip ordinary human swords, helmets, chestplates or hand-held pickaxes.
- Winged, quadrupedal, serpentine, aquatic, insectoid, golem and spirit lineages each require equipment designed for their own joints, appendages and locomotion.
- Preserve articulation and clearance during idle, movement, attack, dodge, casting, gathering, flight and swimming animations.
- Produce 3D character and equipment assets for a visual showcase: GLB/glTF meshes, lineage-specific rigs, PBR materials, turntable renders, equipment close-ups and animation/clipping review. Clearly label concept art, prototypes and final assets.
- The 3D asset showcase is a visual deliverable. The current playable-world direction remains the approved top-down 2D action RPG unless a separate engine/camera change is explicitly approved.


## Onboarding visuals and music
- Account creation and character/banner creation use a calm blue base theme with smoothly moving cinematic visuals: battle previews, landscapes, creatures and magical details.
- UTC days 1–15: calm blue onboarding visuals on registration and character/banner creation; remain silent until the player chooses a branch.
- UTC day 16 through month end: seasonal animated onboarding visuals on both registration and character/banner creation. Audio remains silent before branch choice; after the player chooses a branch, the selected branch receives its seasonal music arrangement.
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
- Players may create or join guilds. Creating a guild requires a substantial, configurable payment of the game's standard **Gold** currency. The initial founding fee is **1,000 Gold** by default (configurable through the Worker variable `GUILD_CREATION_GOLD_COST`, bounded from 1,000 to 1,000,000); show the active cost before confirmation. New accounts receive a one-time 1,000 Gold starter grant, and account resets do not reissue it.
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
- Banner gems are earned through conversion/exchange using the game's premium in-game currency, Diamonds, at deliberately high, clearly displayed exchange costs: **10 Diamonds per Classic gem, 25 per Supreme gem and 50 per Master gem**. They may also be earned through world events, final bosses and special monthly events. They must not be easy to accumulate. No real-money purchase is assumed by this specification.
- Star rarity mapping: 1-star Common; 2-star Uncommon; 3-star Rare; 4-star Epic; 5-star Legendary; 6-star rarity name is **provisionally Mythic** pending final naming; 7-star Special.
- All banner tiers and category banners operate on scheduled limited availability/rotation windows; they are not permanently open. Starter rotations schedule Classic and Supreme twice monthly (first and second half-month windows); Master rotations align with named seasonal event windows and gate seven-star rewards to that event's release ID. Clearly publish each banner's opening and closing times so players can save gems between appearances.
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


## Active resource gathering and tool progression

- Add an active gathering loop in the explorable Seven Realms. Players discover resource nodes and physically use the appropriate tool to harvest them; resources are not collected merely by clicking a generic "gather" button or waiting for an automatic timer.
- Support a broad range of fantasy-appropriate gathering tools, including **axes** for wood, **pickaxes** for ores and stone, **shovels** for soil, roots, buried deposits and excavation, and additional specialized tools such as sickles, fishing tools, mining hammers, herbalist shears and prospecting instruments as the world requires.
- Each resource family has distinct node types, locations, environmental conditions and tool requirements. Examples include forests and ancient groves, mineral veins and crystal caverns, clay/stone deposits, herb patches, rare roots, fishing grounds, buried ruins and magical resource sites.
- Tool category determines what can be harvested; tool quality/rank determines which grades of that resource can be accessed. A pickaxe cannot harvest trees, and a low-grade axe cannot obtain the rarest timber simply by repeated attempts.
- Tools use the existing 1–7 star rarity scale. Higher rarity unlocks access to higher-grade resource nodes/materials and may improve yield efficiency or durability within balanced limits:
  - **1-star tools:** basic/common gathering; for example, a basic axe obtains poor-quality/common wood.
  - **2–3-star tools:** improved ordinary materials and some uncommon/rare deposits.
  - **4–5-star tools:** advanced resource grades, stronger deposits and specialist gathering locations.
  - **6-star tools:** exceptional materials from difficult or rare resource sites.
  - **7-star tools:** access to the supreme/special material grades, such as supreme and special wood from ancient or event-specific groves, subject to the node's location and eligibility.
- Tool rarity must not make gathering entirely automatic. Players still need the correct tool type, sufficient tool rating, access to the location, and any required gathering skill, quest or environmental condition. High-grade nodes may require a challenge, hazard management, puzzle or group operation.
- Show the required tool category and minimum star rating, expected material grades, node condition and any hazards before players commit to a difficult gathering attempt. Failed attempts should have understandable causes and fair costs.
- Gathering should have responsive animations and feedback: tool swings/strikes, node damage or progress, resource effects, sound, visible drops and clear inventory updates. Provide keyboard, controller and mobile touch support, plus reduced-motion/accessibility options.
- Tools have durability or another carefully balanced use/maintenance limit, with repair and upkeep costs shown clearly. Avoid frustrating breakage that destroys rare tools or makes essential progression dependent on repetitive chores. High-rarity tools should have meaningful advantages without unlimited resource generation.
- Seven-star tools follow the existing limited-release rule: they are obtainable only through explicitly announced owner releases or designated named events and their approved banner pools, never ordinary permanent drops or routine crafting. Seven-star tools may still receive their separately defined item-advancement/awakening progression. Lower-rarity tools must remain useful and obtainable through ordinary gameplay.
- Gathering skill/profession progression may improve efficiency, unlock specialist techniques and reveal hidden nodes, but must not bypass the tool-rarity ceiling for material grades. Keep profession levels, tool requirements and node eligibility server-authoritative.

### Resource grades and material families

- Give gathered resources readable grades and uses, not just arbitrary rarity colors. Example wood grades can progress from poor/common timber to sound, fine, rare, exceptional, supreme and special timber. Equivalent grade ladders should exist for ores, stone, crystals, plants, fibres, hides, earth/clay and other resource families.
- Resource quality should reflect both the node and the tool used. A top-tier tool used on an ordinary tree should not magically produce special wood; special materials come from appropriate rare nodes, and the tool is the access requirement.
- Resource nodes have authored spawn rules, regional ecology, depletion/regrowth or event schedules, and server-side limits. Rare deposits should be discoverable and contestable without allowing one player or guild to monopolize them indefinitely.
- Some materials may require refining, smelting, seasoning, drying, cutting, distilling, enchanting or other profession processes before use. Recipes must list inputs, output quantities, quality effects, station requirements and failure/consumption rules before crafting.

### What gathered materials are used for

- **Weapons, armour and tools:** forge and upgrade weapons, armour, shields, gathering tools and repair components. Better material grades can affect durability, weight, resistance, affinity or other clearly explained properties—not simply provide an unconditional damage increase.
- **Housing and decoration:** construct and improve houses, furniture, walls, roofs, bridges, gardens, decorative objects and realm-specific structures. Rare woods, stones and crystals unlock distinctive visual styles and advanced building plans.
- **Resource farms and homesteads:** build farm plots, irrigation, greenhouses, storage, fences, animal/pet habitats and processing stations. Materials support upgrades and maintenance, while farm output remains capped and cannot replace exploration.
- **Military fleets and vehicles:** construct, repair and upgrade branch-restricted ships, airships, wagons, siege engines, crew facilities and operational equipment. Shipwright and other relevant professions consume suitable wood, metal, cloth, rope, crystals and specialist components.
- **Guild workshops and shared projects:** contribute resources to advanced recipes, guild facilities, defences, banners, supply reserves, alliance projects and large construction efforts. Contributions, required quantities, ownership and approval rules must be visible and audited.
- **Crafting professions:** feed Blacksmith, Enchanter, Alchemist, Artificer, Leatherworker, Herbalist, Shipwright and Architect recipes. Plants and roots support potions, food and remedies; ores and crystals support metalwork and enchantment; hides and fibres support armour, clothing, sails and equipment.
- **Character needs and equipment:** produce suitable food, healing supplies, ammunition/consumables, protective equipment and lineage-appropriate supplies. Keep costs and effects balanced across species and character types.
- **Quests, research and progression:** supply specific materials for story quests, Academy projects, research, realm restoration, dungeon mechanisms, branch operations and selected character evolution/awakening requirements. Character-specific awakening materials remain authored and clearly identified; ordinary bulk resources should not silently replace their unique requirements.
- **Realm restoration and world simulation:** rebuild damaged settlements, repair defences, restore forests or infrastructure, replenish supply routes and support liberation/defence operations. Material contributions can influence shared-world recovery thresholds, with visible community goals and contribution records.
- **Trade and economy:** allow permitted player-to-player or market exchange of eligible gathered materials, with clear binding rules, transaction logs and anti-bot/anti-duplication protections. Bound quest/event materials and limited-release items must retain their restrictions.
- **Exploration and collections:** rare resources can unlock codex entries, discoveries, recipes, decorative trophies and optional collection milestones. Do not make optional collection completion mandatory for the main campaign.

### Gathering fairness, economy and security

- Make the gathering loop purposeful but not a mandatory repetitive grind. Provide multiple viable ways to obtain ordinary crafting supplies (gathering, quests, guild contributions, events and fair trading where enabled); reserve some rare grades and unique components for exploration, difficult nodes, bosses or named events.
- Balance resource sinks and sources across personal crafting, guild projects, housing, farms, fleets, repairs and world restoration. Publish costs and avoid runaway passive production, infinite vendor loops or one dominant farming route.
- Apply branch/faction rules to operational blueprints and military construction as already specified; general gathering should remain accessible to both campaigns, while some region-specific resources may require a safe alternative route for the opposing faction.
- The server validates tool ownership/equipped state, tool type and star rating, node location and availability, player proximity, gathering action timing, profession requirements, node depletion, yield, inventory capacity and all material grants. Never accept client-supplied resource amounts or harvest success.
- Use atomic inventory updates, request idempotency, rate limits and audit records to prevent duplicate harvests, teleport/range exploits, automated bot farming and replayed rewards. Provide sensible disconnect recovery so a completed valid harvest is neither duplicated nor unfairly lost.
- Test every tool category across all seven rarity levels, node eligibility, resource grade outputs, durability/repair, inventory capacity, gathering accessibility, market/trade restrictions and all crafting/housing/fleet/guild/world-simulation material sinks.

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


## Version 3 phased development plan

This section organizes the complete approved Version 3 scope into dependency-ordered development phases. It is the master implementation sequence and does not replace or remove the detailed requirements above. Version 2 remains the production game throughout development. All Version 3 implementation stays on `version-3-development` until the final release gates are satisfied.

### Phase 0 — Project foundation, architecture and safety
**Goal:** Establish the technical foundations so later systems can be added without destabilizing Version 2.
- Audit the current repository, development Worker, development D1 database, existing Version 2 modules and shared infrastructure before each major implementation area.
- Keep production and development Workers, databases, migrations, secrets and deployment workflows isolated.
- Define modular Version 3 service boundaries, database ownership, API contracts, versioned migrations, observability and rollback/recovery.
- Establish server-authoritative identity, session, permission, inventory, currency, progression, combat and world-state patterns.
- Add automated syntax, migration, unit, integration, security and regression checks; maintain a Version 3 feature and release checklist.
- Define accessibility, responsive input, reduced-motion, low-bandwidth and performance budgets as cross-cutting acceptance requirements.
**Exit gate:** Development environment and migration process are verified; baseline regression checks pass; no Version 3 change is deployed to production.

### Phase 1 — Account identity, onboarding and faction entry
**Goal:** Build the first complete player journey.
- Unique case-insensitive usernames, registration validation, impersonation protections and the authenticated founder-name exception.
- Calm blue account-creation backdrop with smoothly moving cinematic battle previews; seasonal onboarding visuals and music on the specified UTC calendar.
- Character creation presentation, human and mythical lineage choices, silhouette previews, balanced visible stat comparisons and profile emblems.
- Banner editor with shapes, colours, symbols and rendered patterns; character-specific emblem unlock after creation.
- Light/Dark campaign choice and three starting branches per side, with distinct branch identity, commanders, letters, backgrounds and music.
- Keep specialist branches out of initial character creation. The rank-gated specialist offer and expiry system is implemented in Phase 4 alongside server-authoritative progression.
- Settings-based sound controls, autoplay compliance, crossfades, branch identity, reset audio clearing, seasonal audio and accessible fallbacks.
**Exit gate:** New accounts can complete the full identity and faction journey; invalid identity cases are rejected server-side; audio and visual preferences behave correctly.

### Phase 2 — Character roster, lineage and personal progression
**Goal:** Make the player's characters meaningful and mechanically distinct.
- Up to three player-owned main characters; preserve the rule that a main character must participate in standard main-story/branch battles.
- Character lineage/species stat profiles, balanced starting choices and rank-locked advanced lineages.
- Three physical evolutions for every character; main-character-only Awakening after the final evolution.
- Character-specific awakening materials, quests, bosses, visible requirements and server-validated advancement.
- Character personal campaigns, origins, ambitions, fears, relationships, decisions and unique dialogue.
- Character relationships, friendship/rivalry progression, duo dialogue and bounded duo abilities.
- Individual character skill trees, abilities, equipment, armour, food and personal progression.
**Exit gate:** Character ownership, lineage, evolution, awakening eligibility and personal-story state are persistent and server-validated.

### Phase 3 — Core playable world, movement and battle engine
**Goal:** Deliver the repeatable moment-to-moment game.
- Responsive 2D explorable mission zones with keyboard, controller and mobile touch controls.
- Character movement, interaction, traversal, environmental puzzles, objective discovery, combat, extraction and mission reporting.
- Turn-driven tactical squad encounters with lineups, turn order, target selection, abilities, cooldowns, buffs, debuffs, status effects and enemy telegraphs.
- Server-validated battle outcomes, loot, mission rewards, recovery and multiplayer combat authority.
- Standard party rules: one or more main characters required, up to four total party members; designated world events may support six.
- Accessibility options, readable combat effects, reduced motion and responsive layouts.
**Exit gate:** A complete mission can be entered, explored, fought, completed or failed, extracted from and recorded without trusting client-reported outcomes.

### Phase 4 — Academy, campaigns, missions and rank progression
**Goal:** Deliver the structured story and long-term military progression.
- Ten mandatory playable Academy quests covering lore, history, movement, interactions, combat, objectives, loot, equipment, healing, tools, parties and mission reporting.
- Practical final exam; main-world access is granted only after server-verified evidence.
- Distinct Light and Dark campaign narratives and distinct branch missions, commanders, bases, music and visual identity.
- Preserve the existing World Rank 1–60 storyline; expand progression to World Rank 100.
- Branch-specific rank ladders, exams, rewards, achievements and Commander Profile systems.
- Server-authoritative specialist-branch offers and lockouts: use the requested World Rank 47 cutoff and a configurable 442-hour offer window measured in UTC; a missed/expired offer locks that specialist branch until account reset. The Light specialist remains Concordant Vanguard Corps; author a genuinely distinct Dark specialist branch and finalize any side-specific gate differences before release.
- Easy, Medium and Hard with genuinely separate storylines, missions and realm scenarios.
- Ranks 61–100 through endgame missions, dungeons, quests and other repeatable activities.
- Illustrated scroll welcome letter, commander portrait introduction and optional screen-guided tour.
**Exit gate:** Academy completion, rank progression, branch exams and campaign rewards are validated and regression-tested.

### Phase 5 — Seven Realms exploration, secrets and archaeology
**Goal:** Make the shared continent worth exploring beyond mission markers.
- Seven discoverable realms with distinct geography, ecology, settlements, hazards, landmarks and points of interest.
- Hidden caves, secret passages, underground lakes, lost cities, ancient temples, forgotten kingdoms and concealed dungeons.
- Archaeology and excavation puzzles, ancient artifacts, ruins, lost-civilization mysteries and secret quests.
- Explorer's journal/codex recording discovered places, creatures, materials, bosses, weapons, legends and biographies.
- Discovery rewards, recipes, lore records, decorative trophies and optional collection milestones.
- Exploration parties, route planning, field camps, supplies, rest, repairs, companion interactions and extraction.
**Exit gate:** Exploration discoveries persist, unlock the correct content and cannot be fabricated by client requests.

### Phase 6 — Shared-world simulation and realm consequences
**Goal:** Make the Seven Realms a persistent world shared by both campaigns.
- Shared world state with faction control/access differences that do not permanently lock out progression.
- Realm and settlement stability, military readiness, economy, supplies, morale, threat, influence and environmental state.
- Bounded server-time offline simulation, deterministic updates, catch-up caps and return-from-absence world reports.
- Player/community actions drive major occupation, liberation, corruption and restoration through explicit thresholds or authored events.
- Territory campaigns, defensive positions, supply caravans, naval expeditions, reconnaissance, sieges and outpost support.
- World invasions, cooperative operations, settlement defence, rescues, supply missions and staged world bosses.
- Weather and environmental conditions affect visibility, terrain, travel, creatures and resource availability fairly.
**Exit gate:** Offline catch-up, conflict resolution, world-state transitions, recovery and player-visible cause/effect reports pass simulation and exploit tests before live use.

### Phase 7 — Active resource gathering and tool progression
**Goal:** Make gathering a physical, satisfying activity with meaningful tool progression.
- Axes, pickaxes, shovels, sickles, fishing tools, mining hammers, herbalist shears and prospecting instruments.
- Resource nodes and appropriate environments across all Seven Realms; visible requirements, expected grades, hazards and node state.
- Seven tool rarities, with rarity setting the maximum material grade and the node's own quality limiting the result.
- Poor/common through sound, fine, rare, exceptional, supreme and special material grades.
- Supreme and special materials from eligible rare nodes, including event or ancient groves; a high-star tool cannot turn an ordinary node into a rare one.
- Gathering animations, node damage/progress, sound, inventory feedback, durability, maintenance and repair.
- Gathering skills and professions improve efficiency or discovery but cannot bypass tool-grade limits.
- Regional ecology, node depletion/regrowth, event schedules, storage limits, anti-monopoly rules and server-side ownership/range/timing validation.
- Starter tools, tool upgrades and repair routes that keep lower rarities useful and make high tiers aspirational.
**Exit gate:** All tool families and rarity tiers pass node eligibility, grade, durability, inventory, replay, rate-limit and anti-cheat tests. Player-facing gathering UX is complete.

### Phase 8 — Crafting, professions and the resource economy
**Goal:** Give every gathered material useful, balanced purposes.
- Personal professions: Blacksmith, Enchanter, Alchemist, Artificer, Leatherworker, Herbalist, Shipwright and Architect.
- Refining processes such as smelting, seasoning, drying, cutting, distilling and enchanting.
- Recipe data records inputs, outputs, material grades, stations, skill requirements and costs.
- Craft and maintain weapons, armour, tools, consumables, food, healing supplies, ammunition and species-appropriate provisions.
- Materials support housing, farms, decorations, military fleets, vehicles, guild workshops, settlement restoration, research and selected progression.
- Guild-led advanced crafting and shared workshops alongside viable solo crafting.
- Player trading and permitted market systems with transaction logs, ownership rules and anti-duplication protections.
- Balance sources, sinks, storage, repair costs, passive production and vendor interactions; avoid mandatory repetitive grinding and infinite resource loops.
**Exit gate:** Every material family has documented sinks and acquisition routes; crafting, trading and inventory changes are atomic, auditable and exploit-resistant.

### Phase 9 — Command posts, housing, farms and settlements
**Goal:** Make player and guild development visible in the world.
- Distinct Light castle-like and Dark fortress command posts with animated personnel, flags, wildlife, foliage and interactive buildings.
- Explorable command-post mode and traditional room-navigation mode.
- Hospital, supplies, training, armory, crafting, research, command and construction buildings with progressive unlocks.
- Replace old free base placement with personal housing in permitted plots across selected realms.
- Houses, farms, gardens, decorations, storage, irrigation, greenhouses, habitats and processing stations.
- Farm timers, storage limits, meaningful interaction and bounded production.
- Player and guild settlement construction with markets, libraries, workshops, hospitals, barracks, defences, docks and shipyards.
- Settlement upgrades visibly change the environment, attract NPCs, expand services and unlock missions.
**Exit gate:** Housing, farms, command posts and settlement projects persist correctly, consume the intended resources and respect permissions and storage caps.

### Phase 10 — Fleets, vehicles, mounts and transportation
**Goal:** Give branches distinct ways to travel and conduct operations.
- Fantasy sailing ships, underwater vessels where appropriate, magical/arcane-powered ships, airships, wagons and siege engines.
- Branch-restricted vehicle construction and operation; specialist branches may use approved types across branches.
- Branch-specific blueprints, crew, roles, upgrades, costs, facilities and mission use.
- Shipwright and other profession integration with wood, metal, cloth, rope and crystals.
- Cosmetic-only mounts; no movement-speed, combat or progression advantage.
**Exit gate:** Vehicle ownership, branch permissions, crew, costs, upgrades and mission effects are server-validated and balanced.

### Phase 11 — Companions, collection banners and item advancement
**Goal:** Add an optional collection system without replacing player-created main characters.
- Character, weapon, tool, armour and pet categories across Classic, Supreme and Master banner tiers.
- Separate tier-specific banner gems, costs, disclosed probabilities, featured pools, expiry times and server-controlled pity.
- Supreme 100-roll pity for a random 6-star reward; finalize carry-over/reset and exact probability rules before implementation.
- 7-star items and characters remain limited-time owner releases or named event rewards; never ordinary permanent drops or routine crafting.
- Duplicate compensation disclosed before rolling; ownership, currencies, rolls, pity and eligibility handled atomically server-side.
- Companions remain companions and cannot replace main characters; ordinary equipment remains earnable through play.
- Three evolutions for all characters; only eligible main characters can undergo character Awakening. Seven-star weapons, armour, tools and pets may have item-specific advancements.
- Unique original 3D showcases for approved limited-time featured rewards, with reduced-motion/static alternatives.
**Exit gate:** Collection rules, probability disclosures, pity, duplicate handling, limited-item eligibility, ownership and spending protections pass audit and abuse tests.

### Phase 12 — Guilds, social systems and community responsibilities
**Goal:** Make guild membership meaningful and manageable.
- Guild creation costs, enlisted and officer hierarchy, position caps and published eligibility.
- Four highest-ranking eligible members form senior leadership; Guild Warden retains final authority with succession and inactivity safeguards.
- Recruitment, onboarding, training, mission scheduling, supplies, treasury, crafting, defence, event coordination and diplomacy duties.
- Duty assignment, objectives, deadlines, recurring schedules, contribution records and visible completion status.
- Shared workshops, guild projects, facilities, missions, competitions, alliances and member-visible treasury records.
- High-value spending approval, permission boundaries, leadership transfer, appeals, reporting and anti-abuse systems.
- Character relationships, companion bonds, optional reputation and social recognition.
**Exit gate:** Guild permissions, rank caps, treasury, delegated duties, succession and contribution records are tested against unauthorized actions and exploit cases.

### Phase 13 — Optional PvP, faction warfare and tournaments
**Goal:** Add competitive play without harming exploration or story play.
- Clearly marked, opt-in arena PvP and designated faction-warfare territories.
- Separate matchmaking, queues, practice, seasonal ladders, rewards and rulesets.
- Normalized or bounded loadouts, PvP-specific tuning and server-authoritative outcomes.
- Anti-collusion, disconnect recovery, appeals and safeguards against pay-to-win.
- Tournaments for duels, four-character teams, six-character encounters, guilds, branches and factions.
- Prestige and cosmetic rewards rather than exclusive power advantages.
**Exit gate:** PvP cannot leak into protected non-PvP spaces; matchmaking, reward fairness, disconnect recovery and anti-collusion tests pass.

### Phase 14 — Seasonal events, world spectacles and ongoing content
**Goal:** Give the world memorable changes and reasons to return.
- Seasonal UTC calendar with Spring restorative, Summer joyful, Autumn eerie/spooky and Winter festive orchestration and visuals.
- Moving seasonal backdrops on account/character/banner pages and branch/faction-specific first-half-month presentation.
- Named limited-time events, event-only resource nodes and 7-star releases under the established restrictions.
- Magical storms, eclipses, realm crises, invasions, festivals, seasonal bosses and cooperative community goals.
- Event storylines, rewards, leaderboards where fair, event codex records and transparent start/end times.
- World disasters and realm consequences must be bounded, recoverable and explained to players.
**Exit gate:** Event schedules, timezones, rewards, expiry, re-entry and world-state effects are server-controlled and tested.

### Phase 15 — Visual, audio, animation and interaction polish
**Goal:** Make the entire game feel cohesive, responsive and memorable.
- Finished original animated character, creature, enemy, boss, NPC, environment, weapon, vehicle and building artwork.
- Distinct realm environments, lighting, shadows, particles, weather, magic effects, battle previews and cinematic transitions.
- Branch and faction identity in backgrounds, music, architecture, uniforms, banners and effects.
- Diverse evolving string-led fantasy music, distinct branch themes, seasonal arrangements, sound effects and adaptive crossfades.
- Responsive interfaces, controller and touch support, readable text, clear feedback, reduced motion, static alternatives and low-bandwidth fallbacks.
- Explorer's photo mode, trophy displays and polished codex/journal presentation.
**Exit gate:** Asset coverage, audio behavior, accessibility, responsive layout, performance and device compatibility meet defined quality budgets.

### Phase 16 — Full integration, security, balance and release readiness
**Goal:** Verify the complete Version 3 product before any public release.
- Integrate all phase systems without removing working Version 2 functionality.
- Full end-to-end tests for registration, onboarding, Academy, campaigns, ranks, combat, multiplayer, gathering, crafting, housing, guilds, world simulation, collection, events and PvP.
- Security review of authentication, authorization, economy, inventory, trading, rewards, rate limits, request replay, automation and client/server trust boundaries.
- Performance/load tests, database query/index review, migration rehearsal, backups and recovery tests.
- Accessibility checks, reduced-motion checks, keyboard/controller/mobile input testing and supported-device/browser testing.
- Economy and progression balance review; exploit, duplication, griefing, collusion and unfair-lockout testing.
- Production deployment rehearsal, monitoring/health checks, rollback plan, release notes and separate verification of Worker and GitHub Pages backup.
**Exit gate:** Every critical feature has passing automated and manual evidence; no release-blocking security, data-loss, migration, gameplay or accessibility defects remain; production deployment and live smoke tests succeed.

## Cross-phase tracking and completion rules
For every phase, maintain an implementation checklist with these states:
- **Planned:** documented but no implementation committed.
- **In progress:** code or assets are actively being developed.
- **Implemented:** code/assets exist in the development branch.
- **Tested:** relevant automated and manual checks passed.
- **Integrated:** dependencies and end-to-end flows work together in development.
- **Released:** approved production deployment completed and verified.

A phase is not complete merely because its specification or code exists. Record its tests, outstanding defects, dependencies and evidence. Run relevant regression checks after each phase. Do not skip a phase's exit gate to accelerate the schedule, and do not deploy an incomplete Version 3 prototype as the finished game.

## Initial implementation status note
The first Version 3 gathering backend slice has been committed to `version-3-development`: tool categories, a starter resource-node catalogue, material-grade rules, authenticated gathering endpoints, database tables and isolated automated checks. This is an initial implementation only; it is not yet a complete player-facing gathering feature, integrated crafting economy, or production release. Track it under Phase 7 and continue to verify subsequent commits and tests before changing its status.

## Phase 1 implementation status note

<badge color="success">Complete in development</badge>

Phase 1 implementation is complete on `version-3-development`. It has been integrated with the existing Version 2 application structure while preserving the legacy account path.

Implemented:
- Server-side username validation with 3–24 character rules, letters/digits and at most one internal underscore; reserved staff/founder impersonation terms are rejected.
- Case-insensitive username collision protection through database triggers. The triggers prevent new collisions without silently renaming legacy accounts.
- A separate persistent Version 3 identity table and authenticated endpoints to read and select a Light/Dark campaign branch. Campaign/branch selection is server-validated, saved once, and cleared by account reset.
- Three Light starting branches and three newly authored Dark branches: Dreadmarch Covenant, Abyssal Dominion and Ebonwing Host. The Concordant Vanguard Corps is excluded from ordinary campaign selection and remains a later specialist unlock.
- Separate Dark commander rosters and branch welcome-letter text; seven original branch commander portrait SVGs; illustrated parchment-scroll welcome letters; distinct procedural string-led music profiles for all seven branches. Music uses evolving 64-step phrases, eight-harmony cycles, changing melodic contours and layered violin/viola/cello/harp parts.
- A registration gate with an original animated SVG fantasy scene containing a dragon, fortress, airship, naval ship, soldiers and spell effects; a calm blue base theme, UTC seasonal colour treatments from day 16 onward, and reduced-motion handling. Seasonal ambience continues through full-screen character and banner creation before branch selection. After selection, a separate animated environment layer provides distinct motion, lighting and particles for all seven branch identities and all four seasons. Music remains silent until branch selection.
- Email-only account registration for ordinary players: username, email address and password; no outbound email, verification codes or confirmation links. Passwords remain salted and hashed. The configured Founder email is reserved for the exact `OJ_Founder` username. Initial Founder account creation requires a one-time Worker secret (`FOUNDER_BOOTSTRAP_SECRET`, at least 32 random characters) because an unverified email string cannot prove ownership. Existing Founder accounts sign in normally.
- Founder-only Command Room controls for email bans, permanent account bans and IP bans. Bans can be lifted. Account and email bans revoke sessions; IP bans block registration, login and authenticated requests from the restricted address. The Founder can inspect a player's recorded IP history. IP history is limited to the 30 most recently observed distinct addresses per account.
- Character creation with five human variants and thirty magical creature lineages, a 35-entry original SVG silhouette atlas, and starting attributes normalized to an equal 525-point budget across Vitality, Power, Defence, Speed and Resource Efficiency.
- Banner editor with ten colours, five insignias, five rendered patterns and five rendered silhouettes. A character-specific emblem unlocks after character creation.
- Authenticated onboarding-stage progression for the commander introduction, welcome letter, optional guided tour and mandatory Academy handoff. The tour is skippable and non-blocking.
- Campaign selection and onboarding recovery after refresh or interrupted requests; the server's persisted identity is checked before the next step. A client-side concurrency guard prevents duplicate campaign-selection overlays. Existing Version 2 accounts without a Version 3 identity retain their legacy path.
- Sound, effects and reduced-motion preferences in a dedicated Settings screen. Branch and seasonal arrangements crossfade, refresh at UTC midnight and when a suspended tab resumes. Explicit player gesture unlocks Web Audio, but no audible music plays before branch selection. Account reset stops music and clears the sound preference.

**Verification evidence:** the latest full development workflow, [#49479542978](https://github.com/odin39586-ai/grand-concordance-rpg/actions/runs/49479542978), completed successfully with all three jobs passing:
- Version 3 identity tests: 7 passed; presentation/settings tests: 8 passed; gathering tests: 19 passed.
- Version 1 and Version 2 baseline regression suite: 200 passed, 0 failed, including the prototype, progression and academy/branch qualification audits.
- Local Worker/D1 integration: 2 integration tests passed, covering registration, Founder bootstrap, identity progression, email/account/IP bans, session revocation, unbans and restrictions on non-Founder staff.
- Browser regression: 19 Playwright tests passed, including email-only signup, Founder controls, ban/unban flows, seasonal character-creation ambience, no music before branch choice, reduced-motion handling, keyboard focus and narrow viewport checks at 320px, 390px and 768px.
- JavaScript syntax and database migration checks passed.

**Phase 1 status:** implemented, tested and integrated in development. The exit gate has passed. It is not merged to `main`, deployed to a Cloudflare Worker, or released to players.

**Release-stage follow-up (not blockers to Phase 1 development completion):**
- Cloudflare-hosted staging and real-account verification remain deferred until all 17 development phases are complete and you authorize the combined release.
- If a fresh database needs a new Founder account, configure `FOUNDER_BOOTSTRAP_SECRET` as a Cloudflare Worker Secret with at least 32 random characters. The existing Founder account does not need this code to sign in.
- Final subjective audio listening/tuning should be performed against the staging build before release. The current branch music is original procedural Web Audio, not prerecorded orchestral recordings.

Specialist branch rank and examination unlock work remains scheduled for Phase 4, when the rank progression system exists.

## Founder-managed network bans
- Existing permanent account bans remain the primary way to remove a specific player from the game; they revoke all active sessions and block future sign-ins.
- The founder-only IP restriction panel records the Cloudflare connecting IP at registration and login, lets the founder inspect a player's recent recorded addresses, and ban/unban individual IPv4 or IPv6 addresses.
- An IP ban blocks registrations, logins and authenticated requests from that address. It does not automatically ban every account that has ever shared that address; this avoids automatically punishing households, schools or public networks.
- IP addresses are personal data. They are visible only through founder-authorized management endpoints. Retain only each account’s 30 most recently observed distinct IP addresses; account deletion removes its linked history. Shared or dynamic IPs can cause collateral blocking or allow evasion when an address changes.


### Founder bootstrap security
- Configure `FOUNDER_BOOTSTRAP_SECRET` as a Cloudflare Worker Secret containing at least 32 random characters, separate from `ADMIN_EMAIL` and `STAFF_ROOM_ACCESS_CODE`. Do not commit it, put it in a public variable, or send it in chat.
- The Founder setup code is requested only when registering the exact `OJ_Founder` username. The Worker compares it server-side, reserves the configured Founder email for that username, and rejects a second Founder registration.
- CI uses an isolated test-only bootstrap value. It is not a production credential and must never be copied into the live Worker.

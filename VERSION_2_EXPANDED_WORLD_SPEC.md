# Version 2 Expanded World — Product Specification

Status: approved direction from the player; implementation not yet complete.
Development branch: `version-2-expanded-world`
Production: do not deploy this expansion until its release gates pass.

## Product pillars

1. Preserve the released 2D RPG foundation and current account service.
2. Make the campaign a two-faction conflict: Light protects the Seven Realms; Dark seeks to conquer them.
3. Make character creation, onboarding, combat, exploration, progression and rewards visible, interactive and server-validated.
4. Keep all progression, identity, unlock, rewards and moderation decisions authoritative on the Worker/D1 side. Client visuals are presentation, never proof of completion.

## Player journey

1. Create a unique account.
2. Create a character and personal banner.
3. Choose Light or Dark.
4. Choose one of that side's three starting branches.
5. Receive an illustrated commander and a scroll-style welcome letter.
6. Optionally take the commander tour, which guides the player through actual screens and controls.
7. Complete the mandatory ten-quest Academy tutorial and final exam.
8. Enter the main world and unlock systems, rooms, crafting, bases, equipment and quests at their intended progression gates.

## Account creation and identity

- Registration names must be unique, case-insensitively, enforced by a database unique constraint and server validation (not only a client-side check).
- Username alphabet: letters, digits and at most one underscore; no leading/trailing underscore; define and test a reasonable minimum and maximum length.
- Reject reserved/staff impersonation terms such as founder, admin and staff for ordinary accounts, including common case and separator variations.
- The sole exception is the verified account whose email is exactly `odin39586@gmail.com`, which may use the exact founder identity `OJ_Founder`. This exception must be checked server-side after email normalization; never trust a client-supplied email or role.
- Keep email and username uniqueness as separate identity rules; never expose whether an arbitrary email is registered through public lookup responses.

## Visual identity and banners

- Replace generic character placeholders with recognizable creature/human silhouettes and a corresponding compact profile emblem. Public profiles show the emblem and type label, not the full creator silhouette.
- Each character selection has a balanced base-stat profile: health, attack/power, defence/resistances, speed, resource efficiency and other relevant traits. Display a readable radar/stat chart and explanatory strengths/trade-offs before selection.
- Starting options should be competitively balanced, not identical. Higher-impact lineages and characters may be progression-locked.
- Prevent duplicate character ownership/selection where the game rules require unique lineages; enforce roster and unlock rules server-side.
- Expand banner editor: shape, colors, symbol, and visible rendered patterns (stripes must render as stripes). Do not print symbol/pattern names on the banner face.
- Unlock a character-specific emblem after character creation; allow switching between original and unlocked emblem. Keep emblem ownership tied to that character.
- Remove explanatory placeholder copy about the number of human variants/creature lineages; communicate options through the visuals and labels.

## Atmosphere, music and calendar

- Account registration and character/banner creation use a calm blue base presentation with a smoothly animated cinematic background and dedicated opening-page music.
- The first half of each month (UTC days 1–15) uses the base onboarding presentation and music.
- The second half (UTC day 16 through month end) uses a seasonal animated cinematic backdrop and seasonal score on registration and character/banner creation:
  - Spring: calm, restorative orchestral/string-led music.
  - Summer: bright, celebratory, enjoyable music.
  - Autumn: eerie, suspenseful, spooky music.
  - Winter: warm festive/holiday orchestral music.
- After faction and branch selection, the main game uses side-and-branch-specific backdrops/music during the first half of the month, and seasonal presentation during the second half while retaining faction/branch identity in the art direction.
- Settings owns music controls. Preserve Sound On/Off preference, do not autoplay before user interaction where browser policy requires a gesture, stop immediately and clear preference on account reset. Crossfade tracks and avoid short repetitive loops.
- Respect reduced-motion and provide low-bandwidth/static fallback artwork.

## Faction and branch structure

### Light
Light protects the Seven Realms. Three starting branches retain the established defence identities:
- Terrafort Legion (land defence)
- Naval Defence (sea and underwater defence)
- Aerial Defence (air and sky defence)

A fourth high-difficulty specialist branch is unlocked later and grants access to its own campaign and branch stories.

### Dark
Dark seeks to conquer the Seven Realms. It has three new starting branches, each with a distinct military doctrine, commander, soundtrack, environment, missions and progression. Names and detailed identities are design work to be completed before implementation; do not silently reuse Light branches.

A fourth high-difficulty Dark specialist branch follows the same timed qualification structure as the Light specialist branch.

### Specialist branch window
- Specialist branch access is deliberately temporary and is a high-skill choice that increases difficulty.
- Preserve the user's requested 442-hour availability window as a configurable value pending confirmation of its intended duration.
- The offer appears at the appropriate mid-game progression point, remains available for that window, then closes.
- Display the exact deadline and timezone; enforce eligibility and expiry on the server.
- Specialist branch missions are spaced through progression and have their own parallel story arcs (e.g. Naval Defence's underwater kingdom rescue), rather than replacing the main campaign.

## Story, ranks and progression

- Light campaign: understand threats, defend the realms and protect their people.
- Dark campaign: understand the world from the opposing perspective, defeat defenders and conquer the realms.
- Branch-specific missions reflect branch role and geography (naval, aerial, land, and each Dark doctrine).
- Specialist branches unlock additional side campaigns with independent story arcs.
- Easy, Medium and Hard each have distinct campaigns, missions, realms/scenarios and enemy progression. Do not replay the Easy storyline as the Medium or Hard storyline.
- Preserve the current rank 1–60 progression and its existing story structure.
- Expand the overall world-rank ladder to 100. Ranks 61–100 are endgame progression earned through extra missions, repeatable missions, dungeons and other quests after Hard-mode progression.
- Add branch-specific rank ladders and promotion rewards for every branch.
- Commanders have distinct personalities that can affect guidance, status modifiers and reward opportunities. Effects must be transparent, bounded, tested and not create an unavoidable best commander.
- Present each assigned commander with an original portrait and an illustrated introduction.
- Commander tutorial is optional and screen-guided, not a sequence of blocking popups. The core game Academy tutorial is mandatory.
- Welcome letter is a designed, readable scroll scene, not a generic modal popup.

## Academy and mandatory tutorial

- Tutorial is an in-world Academy with lore about the world, faction, branch and military history.
- Ten mandatory basic quests teach movement, interaction, combat, objectives, loot, equipment, healing, tools, party/squad systems and mission reporting.
- The final exam is a playable assessment, not a self-reported checkbox. The server validates objective evidence and completion before unlocking the main world.
- The Academy must feel like a short opening campaign, not a generic help overlay.

## Main world, command post and unlock pacing

- Replace immediate access to every room with a progression-driven unlock map and clear requirements.
- Command Center offers two presentation modes: a room/navigation interface and an immersive explorable command-post scene.
- Light command post: bright fortified castle-like headquarters with animated birds, flags, foliage, staff and interactive buildings.
- Dark command post: visually distinct opposing-faction stronghold with its own architecture, atmosphere and interactive locations.
- Buildings open actual destinations such as hospital/infirmary, supply quartermaster, training grounds, armory, crafting, research, command rooms and base construction.
- Healing supplies, character-specific food and equipment have ownership, costs, availability and meaningful trade-offs. For example, dragon food may be more costly than human rations, balanced against the creature's needs and benefits.
- Crafting and base construction remain locked until rank, quest and material requirements are satisfied. Do not show unavailable high-tier systems as usable prematurely.

## Tactical combat and explorable missions

- Combat presentation should take inspiration from squad-based, turn-driven collection RPGs: readable team lineup, turn order, abilities, status effects, target selection and enemy telegraphs. Do not copy another game's assets or exact UI.
- Outside battles, players physically control their character in compact explorable mission zones using keyboard, controller where supported, and mobile touch controls.
- Missions require movement, navigation, interaction, puzzle/objective completion, combat, discovery and extraction/reporting. A player cannot finish by clicking a self-attested checkbox.
- Encounters transition into a tactical battle screen with character-specific moves, cooldowns, status effects and meaningful team strategy.
- Every character has a distinct character skill tree and character-specific abilities, quests, armor, food and equipment.
- A separate world skill tree improves account-wide attributes and selected utility/economy rates. World-tree bonuses must be capped and transparent.
- Mission, exam, battle, dungeon, loot and reward results are validated server-side with replay protection, rate limits, and audit trails.

## Anti-cheat, security and reliability

- Server owns XP, ranks, faction/branch, unlocks, character stats, skill points, inventory, currencies, mission outcomes, battle resolution, rewards, cooldowns and event claims.
- Validate action sequence, target/range, turn order, ability costs/cooldowns, damage bounds, objective order, timestamps and account ownership.
- Use idempotency keys and transaction boundaries for rewards; reject duplicate/replayed claims.
- Rate-limit sensitive endpoints; log suspicious patterns without automatically punishing on a single weak signal.
- Add automated abuse tests and a review/appeal path for enforcement.
- Never trust client-side staff flags, character unlocks, rank, email identity or submitted completion claims.

## Implementation phases and release gates

### Phase A — foundations and onboarding
- Account uniqueness/name rules and verified founder exception.
- Opening and seasonal onboarding visuals/music.
- Character silhouettes, profile emblems, balanced stat comparison, banner editor.
- Settings-based audio controls and reset behavior.

### Phase B — faction and campaign architecture
- Light/Dark faction choice and three branches each.
- Specialist branch timed offer, qualification, expiry and branch-specific rank/story.
- Commander roster/portraits, branch music and side/branch art.
- Server-side faction/branch schema and migration preserving existing Light accounts.

### Phase C — Academy and progression
- Scroll letter, optional screen-guided commander tour.
- Ten playable Academy quests and final server-verified exam.
- 100 world ranks, branch ranks, distinct Easy/Medium/Hard storylines and endgame activities.
- Commander personality effects with balancing tests.

### Phase D — immersive world and systems
- Light/Dark explorable command posts and interactive buildings.
- Progression-gated rooms, bases, crafting, healing, food, equipment and resource loops.
- Character-specific quests, gear and character/world skill trees.

### Phase E — tactical RPG combat and anti-cheat
- Tactical squad battles integrated with explorable field missions.
- Character-specific abilities, skill trees, status effects and enemy AI.
- Server-authoritative battle and mission resolution, anti-cheat, security and recovery.

### Phase F — validation and release
- Automated unit, migration, API, security, accessibility, performance and browser tests.
- Playthroughs for fresh Light and Dark accounts, all six starting branches, both specialist paths, all difficulty tiers, mobile and desktop.
- Verify production Worker and D1 separately from GitHub Pages backup.
- Release only after migrations, rollback plan, deployment health and real-player acceptance checks pass.

## Current known gaps to close first

- The currently released game remains the Light/legacy-branch experience; this document does not claim the new faction system exists.
- Current seasonal/branch backdrop logic in the development record does not yet meet the full onboarding cinematic, music, Light/Dark and seasonal soundtrack requirements.
- Current creator assets do not yet meet the requested full recognizable lineage silhouette, profile emblem and balanced stat comparison experience.
- Current branch model has no complete Dark faction, three Dark branches or timed fourth-branch path.
- Existing 60-rank implementation does not yet provide the complete 100-rank, three-distinct-campaign progression described here.
- Current 2D field is a foundation, not the full explorable mission-to-tactical-battle loop.
- Current command interface is not yet the requested immersive, explorable faction-specific command post.
- Existing anti-cheat protections are partial; comprehensive server-authoritative tactical battle validation is still required.

## Design decisions to preserve
- Current game is 2D, not 3D.
- Preserve the released game and migrate existing Light accounts safely.
- Do not invent Dark branch names or final character/stat balance without a deliberate content-design pass.
- Treat all visuals/audio listed as requirements, not completed assets.
- Keep the specialist window configurable at 442 hours until the user confirms whether that number is intentional.

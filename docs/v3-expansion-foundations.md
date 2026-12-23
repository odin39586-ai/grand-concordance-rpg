# Version 3 Expansion Foundations

Status: initial implementation slice on `v3-expansion-foundations`. This document records contracts, not completed game content.

## Approved targets

- 200 recruitable characters: 100 Light and 100 Dark.
- Per faction: 20 Common (1★), 20 Uncommon (2★), 20 Rare (3★), 10 Epic (4★), 10 Legendary (5★), 10 Mythic (6★), 10 Supreme (7★).
- Moves: 1★/2★ have two; each faction's 3★ roster has ten two-move and ten three-move characters; 4★ have three; 5★/6★ have four; 7★ have at most five.
- Every Supreme character requires a bespoke visual-design approval flag.
- 27 item categories, 200 items per category, 5,400 total.
- Per item category: 32 Common, 32 Uncommon, 32 Rare, 32 Epic, 31 Legendary, 31 Mythic, and 10 Supreme.
- 400 or more authored crafting, cooking, brewing, alchemy, refining, and utility recipes.
- Eight distinct faction-and-branch storylines, each with Easy, Medium, and Hard campaigns: 24 distinct campaign routes.

## Faction and branch identifiers

The three starting Dark branches use the existing Version 3 identity identifiers: Dreadmarch Covenant, Abyssal Dominion, and Ebonwing Host. Eclipse Directorate is the Dark specialist branch and unlocks at World Rank 47. The Light starting branches are Terrafort Legion, Naval Defence, and Aerial Defence; Concordant Vanguard is the Light specialist branch and unlocks at World Rank 47.

This retains the existing specialist-branch progression instead of making specialist branches selectable at initial character creation.

## Seven Realms

Campaign route records must cover all existing realm identifiers:

- Aether: `aether`
- Verdant: `verdant`
- Pyra: `pyra`
- Tide: `tide`
- Sky: `sky`
- Umbra: `umbra`
- Frost: `frost`

Every faction/branch/difficulty combination needs authored chapters, required main-story quest IDs, a Hard finale encounter, and a unique story signature. A reused story signature fails validation.

## Rebirth rules

- The permanent main game account selects Light or Dark. All attached playthroughs inherit that faction.
- A maximum of four in-game playthroughs may be attached to one main game account.
- Rebirth is eligible only for the main playthrough after its full main storyline, all required main-story quests, and its Hard finale are complete.
- Optional side quests, collecting every character, and collecting every item are not required for this 100% main-story completion gate.
- Each playthrough retains separate characters, inventory, equipment, and campaign progression.
- Character transfers between playthroughs are prohibited.
- Overall recorded power is the sum of playthrough power records. Active battle power is read only from the active playthrough.
- Promoting a saved playthrough to main changes the main-playthrough designation without deleting or merging playthrough data.

## Implementation boundaries

The first code slice provides:
- Shared rarity, roster, category, route, difficulty, and realm contracts.
- Validators for authored character rosters, item catalogues, campaign routes, tactical moves, recipes, and discovery-gated encyclopedia entries.
- A controlled combat-effect vocabulary and supported move-target contract.
- Rebirth eligibility, faction/account-count validation, aggregate-power calculation, active-battle-power calculation, and main-playthrough promotion helpers.
- A dedicated Node test suite wired into the Version 3 checks workflow.

It does not yet provide:
- 200 authored recruitable character records or their finished 3D models.
- 5,400 authored item definitions.
- 400 finished working recipes.
- The full strategic battle-effect engine.
- The 24 authored campaign route datasets and quest chains.
- Database migrations, account-switching APIs, rebirth UI, or encyclopedia UI/data.
- Production-ready character art or completed Phase 14 assets.

All future data migrations must preserve existing player records. No production database, production Worker, GitHub Pages backup, or production branch is changed by this work.

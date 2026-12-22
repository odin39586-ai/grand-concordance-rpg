# Version 3 Design Revision — Opening Experience and Faction Paths

**Status:** Proposed design attachment for review; not gameplay implementation.  
**Game version:** The Grand Concordance RPG — Version 3 (this is not Version 4).  
**Review branch:** `version-3-opening-design-review`  
**Source:** User-provided “Pasted text.txt”, Sections 1–6, plus the user's clarifications in the design-review conversation.

## 1. Purpose and continuity

This document revises and expands the opening experience, onboarding order, system presentation, and unlock timing for Version 3. It does not replace Version 3, restart development, or discard systems already implemented.

The supplied description covers the opening through the academy and the first arrival at the main game. It is not a complete description of all post-tutorial, midgame, endgame, or live-world content. Existing Version 3 systems remain in scope and are to be integrated into the revised experience. Their mechanics, user interface, balance, presentation, and unlock conditions may be improved to fit this design.

The user wants a large, fully developed fantasy RPG, with Raid: Shadow Legends as inspiration for collection depth, hub presentation, character progression, and 3D staged battles, while retaining the Grand Concordance's own world, factions, branches, lore, and systems.

## 2. Player journey — opening sequence

1. Account creation or existing-account login.
2. New-player main-character creation.
3. Account banner customization.
4. Starter companion creation.
5. Light or Dark faction selection.
6. Faction-specific cinematic and randomized opposite-gender co-main/support character introduction.
7. Military branch inspection and selection.
8. Personalized commander's letter, voiced by the player's main character.
9. Faction- and branch-specific academy.
10. Ten interactive academy classes, graded report cards, inventory introduction, principal ceremony, and commander evaluation.
11. World Rank 1 arrival at the main game hub.

Returning players who log into an existing account proceed to the main menu, not through new-account character creation. A new account must finish the first-time character setup before entering the banner and companion steps.

## 3. Account creation, login, and account safety

### Account creation fields and flow
- Username (required), nickname (optional), and a unique account ID generated automatically when the account-creation screen loads.
- Email address used as a verified security and recovery contact.
- Account password and password confirmation.
- Separate account-deletion confirmation credential or stronger step-up confirmation.
- Explicit acceptance of the game's rules, policies, copyright notices, and enforcement outcomes before account creation.
- The account-creation/login experience uses a fantasy cinematic background/video and an original score. Loading should wait for essential assets or use a lightweight fallback so the form remains responsive.

### Login
- Provide account lookup fields for username, account ID, and email as appropriate, plus password.
- Login should not require all three identifiers if one verified identifier is sufficient; avoid account enumeration through different error messages.
- Accounts with multi-factor authentication enabled must complete the second factor. Accounts without it must not be forced to provide one.
- Existing account settings, character data, and progress load after successful authentication.

### Multi-factor authentication
The user's “2FA password” wording is retained as the intention for a second authentication step, but implementation should use genuine multi-factor authentication, such as an authenticator-generated TOTP code or a passkey/security key, rather than a second static password. Require step-up authentication for sensitive account settings, reset, and deletion. Show a clear confirmation before enrollment and award the announced Banner Gem reward once, idempotently, after successful enrollment. Provide recovery codes and a safe lost-device recovery process.

### Failed login and unlock review
- The user requests account protection after more than five incorrect login attempts and an account-unlock form.
- Design a temporary lock/rate-limit with escalating delays and abuse protections. A permanent or easily triggered lock could let an attacker deny service to another player's account.
- Unlock requests enter a restricted staff review queue. Staff must never receive plaintext passwords, 2FA codes, or recovery secrets. Verify identity through safe proofs and log reviewer actions.
- Staff audit logs record account creation and sensitive account-detail changes without storing password values or authentication secrets.

### Appeals and enforcement
- Login page includes an account-violation appeal form with: appeal subject, punishment issuer, reason the player believes the action is incorrect, and optional commitment not to repeat the behavior.
- Punishment type dropdown: warning, kick, timeout, time ban, ban.
- Permanently banned or blacklisted accounts are not eligible for ordinary appeals, as stated by the user. Any exceptional review policy must be explicitly defined by game staff.
- Rules/policy acceptance is versioned and timestamped. Enforcement and appeal decisions are auditable.

### Account deletion and reset
- Deletion and reset require clear “are you sure?” confirmations, an explanation of consequences, and step-up authentication. Require the deletion confirmation credential and MFA only when configured.
- Account deletion should show what data/progress will be lost and what, if anything, is retained for legal/security reasons.
- Reset warns that progression and character/faction decisions are affected and states precisely what is retained.
- Reset must immediately stop all game music and clear the saved sound preference, consistent with the existing project requirement.

### Optional account information/recovery file
The user wants a downloadable, account-specific file after account creation, containing useful account identifiers/details and acting as a convenience shortcut in eligible forms. It must never contain the account password, deletion secret, MFA secret, or active session token. It must not be accepted as a login credential or bypass authentication.

Recommended safe design: a signed, encrypted recovery/identity packet with a revocable, high-entropy, preferably single-use recovery proof whose verifier is stored server-side as a hash. Uploading it can prefill or verify non-secret account details after normal authentication; it cannot independently unlock, log in, reset, or delete an account. Warn users that anyone possessing the file may gain access to the limited recovery capability. Provide revocation/rotation after suspected exposure. Do not claim the game can delete a copy already downloaded to the player's device. The “continue without copying” action may clear only a temporary server-side generation copy; clearly explain that the user's downloaded copy is outside the game's control. Login remains manual and does not offer this file as a login shortcut.

## 4. Main character creation

- Remove mythical-creature variants from the *starter main-character creator*. This does not remove fantasy creatures from the world, companion collection, enemy roster, NPCs, or the existing 35-lineage/procedural asset work.
- Six starter main-character archetypes:
  1. Human Berserker
  2. Human Bowman
  3. Human Sorcerer
  4. Elven Ranger
  5. Elven Mage
  6. Elven Healer
- Choose male or female; the selected gender changes the character model and presentation.
- Choose a basic main color and optional pattern/secondary color. Patterns are optional; no cosmic/advanced palettes in this starter creator.
- A live 3D character preview rotates smoothly and updates as the player changes gender and colors.
- Show archetype stats and starting abilities before confirmation.
- The main character is a special pre-7-star/7-star-potential character, initially limited to three abilities and not fully mastered.
- Allow a final review/edit before confirmation. After entering the game, main-character appearance customization is locked until World Rank 30, unless a separately approved exception exists.
- Main-character archetype affects story dialogue, combat role, and later character-specific content.

## 5. Account banner

- Create the account banner after main-character creation.
- Display account username or nickname, World Rank, and faction; update these fields automatically when they change.
- Three shapes: shield, classic banner, and cut banner.
- Separate main-color and trim-color selections, limited to basic colors at creation.
- Include a 3D/animated preview.
- Confirm before saving; explain that banner customization is locked until World Rank 10.

## 6. Starter companion

- Starter companion options: dog, cat, or bird; bird has classic bird and raven variants.
- Choose primary color and optional pattern/secondary color; name the companion.
- Choose one specialty: Power, Defence, or Health. The described starting benefit is +5% to the selected stat. Final stacking, caps, and balance must be tested against the existing combat formulas.
- Starter companion is a permanent account companion and a pre-7-star/7-star-potential unit that can later be upgraded and evolved.
- Include a final confirmation and explain that companion editing/switching unlocks at World Rank 20.
- Starter pet does not replace the larger companion collection and banner systems already developed.

## 7. Faction selection and story identity

- The player chooses Light or Dark. This is a major story decision and cannot be changed except through the account-reset process.
- Both factions must have equally substantial, fully developed opening experiences, academy content, military structures, character interactions, rewards, and long-term story paths.
- Faction choice changes the storyline, cinematics, co-main character scenes, dialogue, relationships, music, visual environments, and faction-specific context. It must not make one faction inherently superior.
- Before faction selection, use neutral fantasy presentation/music as approved by the updated audio direction. Once a military branch is selected, use its distinct branch identity. No branch-specific music should play before branch selection.
- Give a confirmation warning explaining the permanence of faction selection.

## 8. Co-main character and support character

- The faction introduction features a randomized co-main character whose gender is opposite the player's main character.
- Select from the five eligible archetypes other than the player's selected archetype, with equal 20% probability per eligible archetype. The character is a different archetype, not a duplicate of the player's selected class.
- Create distinct introduction scenes/trailers, 3D model/banner presentation, descriptions, voice direction, personality, combat role, and moveset for all six archetypes and both genders.
- The first co-main character is a six-star support character. It is a powerful story companion, not a replacement for the player's main character.
- Support character use is restricted to story quests, excluded from final boss fights, and subject to a 24-hour cooldown after use in a battle or mission. The cooldown and eligibility must be server-authoritative and clearly shown.
- The user describes the support as very powerful and capable of making ordinary story battles much easier. Preserve the power fantasy while balancing ordinary encounters; do not allow it to invalidate final-boss or competitive content.
- Both Light and Dark paths receive their own complete equivalent co-main character system. Character voice, personality, story scenes, and presentation should be faction-aware.

## 9. Military branch selection and commander's letter

The opening branch selection must present the three standard military specializations described in the supplied document:
- Land / Terrafort Legion (the exact display name needs confirmation against the established Terrafort Legion identity).
- Naval Defence.
- Aerial Defence.
- A joint/specialist branch preview, shown as locked at the intended rank.

Existing V3 canon includes Terrafort Legion, Naval Defence, Aerial Defence, and Concordant Vanguard Corps. Existing canon also includes Concordant Vanguard special-exam requirements and a World Rank 47 specialist-path framework for the Light specialist branch and Eclipse Directorate. The supplied document describes a joint specialist preview at World Rank 30. These rank/name differences are a required Phase 17 reconciliation item; do not silently overwrite established V3 rules.

- Branches are sidegrades with different benefits, not a simple strongest-to-weakest ladder.
- Benefits should be relevant to branch identity and later roster/world systems.
- Provide branch-specific customized acceptance letters with unique visual design, commander signature, academy details, and the player's own main-character voice reading the letter with expressive delivery.
- The user describes three commander personalities: supportive, strict, and excellence-focused. The supplied “50/50%” rate cannot describe three equally possible types. Proposed default for review: equal one-third chance per personality, unless a weighted distribution is approved.
- Commander personality affects dialogue, feedback, relationship development, evaluation and reward quality, but should not unfairly make progression impossible. Any material rewards/rates must be transparent and balanced.
- Initial commander relationship is 50/100, as stated in the supplied description. The commander reacts to academy report cards and the player's conduct.

## 10. Academy tutorial

- A 3D academy environment with camera look-around; player does not freely walk around during this tutorial unless separately approved.
- Separate visual identity for each faction and military branch.
- Ten clickable classroom doors. Unvisited rooms glow gold; after a room has been entered and completed, it returns to the normal academy appearance.
- Each room has a teacher, dialogue, character portrait/model, demonstration visuals, guided hands-on practice, and a completion report card.
- Lessons cover the major game mechanics, including systems players will only unlock at later World Ranks. Teaching a system does not unlock it prematurely.
- The ten report cards are moved into the player's inventory. After the first report card, introduce the inventory icon and provide a guided inventory tutorial.
- Grades and score thresholds:
  - F: 50% or lower
  - D: 51–60%
  - C: 61–70%
  - B: 71–80%
  - A: 81–95%
  - S: 96–100%
- Grade each class from demonstrated performance and correct procedure, not simply a “continue” click. Provide clear scoring criteria and accessible retry/feedback rules.
- After ten classes, visit the principal's office for an academy completion award, then meet the commander's evaluation. The commander's response uses all ten grades, personality, and relationship context.
- The player reaches World Rank 1 after academy completion and begins the world adventure.

## 11. Main hub and battle presentation

- The post-academy main screen is a substantial RPG hub inspired by the readability and activity of Raid: Shadow Legends: clickable 3D buildings, side navigation, world events, command panel, quests, objectives, and player progression.
- Systems should unlock at appropriate World Ranks rather than all being exposed immediately.
- Battle presentation uses a 3D stage with player characters moving and using abilities. A normal battle has three stages, with the third stage serving as a mini-boss encounter as described by the user. Encounters need distinct mechanics, camera/animation feedback, enemy waves, ability selection, victory/defeat results, and rewards.
- Preserve and integrate the existing world, battle, PvP, collection, guild, crafting, gathering, construction, seasonal and progression foundations rather than building a separate isolated hub or combat demo.

## 12. Audio, visuals, performance, and accessibility

- Account creation/login: cinematic fantasy video/background and original music.
- Character, banner, pet, faction, and other pre-branch setup screens: varied, non-repetitive fantasy visuals and neutral music.
- After branch selection: distinct branch music and presentation. Maintain existing Sound On/Sound Off controls, stop audio on account reset, and persist sound preference only while appropriate.
- Voice options for the player's main character and companion; dialogue should use selected voices consistently. Co-main characters, teachers, principal and commanders have distinct voices.
- Use lightweight loading, streaming/lazy asset loading, fallbacks, reduced-motion settings, subtitles, volume controls, keyboard/touch/controller accessibility, and performance budgets. A polished visual experience must not make account creation unusable on Chromebook or low-powered devices.

## 13. Preserve and integrate the existing Version 3 work

All existing V3 systems remain part of the release unless explicitly revised by the user. The opening redesign must integrate with, not delete or orphan:
- Existing account identity, onboarding, moderation, and seasonal presentation.
- Main-character roster, lineage-specific growth/evolution, skills, awakening, campaigns, bonds and equipment.
- Academy/campaign/mission/rank progression and both established Rank 47 specialist paths.
- Seven Realms exploration, secrets, archaeology, field journal and camps.
- Persistent shared-world simulation, faction influence and realm operations.
- Resource gathering, node ecology, tools, durability, upgrades, repairs and material rarity.
- Crafting, professions, refining, escrow-backed marketplace and transaction safety.
- Homestead, command posts, buildings, decorations, daily services and upgrades.
- Mounts, vehicles and transportation collection.
- Companions, banners, item advancement, training, evolution and limited-time displays.
- Guilds, responsibilities, treasury, workshops and social systems.
- PvP, arena, tournaments, guild territory competition and matchmaking.
- Seasonal events, annual event calendar, guardians, world spectacles and rewards.
- Procedural 3D asset generation and anatomy/rig pipeline.
- Security, observability, backups, migrations, CI, deployment isolation and release gates.

The new starter creator is a narrower player-avatar setup; it does not remove the broader fantasy creature roster or collection systems. The user's six starter archetypes should be represented in the existing character/progression framework, while creature lineages remain available in their intended companion, NPC, enemy, or future playable roster roles.

## 14. Decisions that must be resolved before implementation

1. Confirm the standard branch display name: “Land Defence” or “Terrafort Legion”.
2. Resolve the joint specialist/Concordant Vanguard unlock conflict: supplied opening document says World Rank 30; earlier V3 canon says special exam and a Rank 47 lock/eligibility condition.
3. Confirm the commander personality probability. Proposed default is one-third each.
4. Confirm the final specialist-path naming and rank gates for the Light specialist path and Eclipse Directorate (existing V3 canon: Rank 47).
5. Define exactly which account details are included in the optional encrypted recovery file and its one-time/revocable security model.
6. Confirm the starter companion +5% bonus stacking/cap and interaction with existing character stat formulas.
7. Confirm retry policy and whether report-card grades can be improved by retaking academy lessons.
8. Confirm whether support cooldown is per support character or account-wide; proposed default is per support character, with server-authoritative 24-hour cooldown.
9. Confirm whether the account cinematic music begins before or after account creation/login input. This revision permits original neutral fantasy music before faction/branch selection, while branch-specific music remains gated until branch selection.

## 15. Approval boundary

This is a design and planning attachment only. No feature code is authorized by this document. Do not merge to `main`, deploy production, change production D1, or alter the GitHub Pages backup. Wait for the user's review of the updated Version 3 development plan before resuming implementation.

# Version 3 Character Recruitment and Banner System

Status: approved design specification; implementation is assigned to Phase 20. This document defines intended behaviour, not a claim that the system is already implemented.

## 1. Recruitment sources

### Classic Recruitment — permanent
- Eligible character rarities: 1★, 2★, and 3★.
- Currency: Recruitment Seals.
- Available continuously.
- Intended for early roster building and ordinary character collection.

### Supreme Recruitment — permanent
- Eligible character rarities: 3★, 4★, 5★, and 6★.
- Currency: Supreme Seals.
- The 100th consecutive Supreme Recruitment pull guarantees a random 6★ character.
- This banner never contains 7★ characters.

### Master Recruitment — temporary
- Eligible character rarities: 3★ through 7★.
- Currency: Master Seals.
- Rotating limited-time banners, proposed default duration 14 days.
- Each featured banner has one featured 7★ character, with additional featured 5★/6★ characters where configured.
- 7★ characters and designated 7★ exclusive items are available only while an eligible temporary Master Banner is active.
- When a banner ends, its exclusive rewards leave the active pool. Reruns may occur later; no permanent or gameplay acquisition route is permitted.

## 2. Strict 7★ exclusivity invariant

A 7★ character must only be granted by a successful server-authoritative pull against an active temporary Master Banner that explicitly includes that character. The same banner-only rule applies to designated 7★ exclusive items.

Forbidden sources include missions, quests, achievements, crafting, fragments/Echoes, boss drops, guild rewards, PvP rewards, exploration, permanent banners, duplicate conversion, direct store grants, and administrative gameplay rewards. Tests must assert that every non-banner grant path rejects 7★ rewards. Client-submitted rarity or reward data must never be trusted.

## 3. Currency and gameplay earning

- Recruitment Seals: main story, side quests, daily tasks, exploration, and achievements.
- Supreme Seals: weekly challenges, higher-difficulty milestones, boss challenges, and selected guild/PvP season rewards.
- Master Seals: selected high-value events, difficult milestones, seasonal achievements, and banner-event participation rewards.
- Event-specific currency may be used only during its event and must not bypass the 7★ banner-only rule.
- Rewards must be balanced through playtesting; exact drop amounts and rates are content tuning values, not hard-coded assumptions.

No real-money purchase is required by this design. Recruitment must remain earnable through gameplay.

## 4. Character Echoes

Character Echoes are fragments for eligible non-7★ characters. Proposed full-recruitment thresholds:
- 1★: 10 Echoes
- 2★: 20 Echoes
- 3★: 30 Echoes
- 4★: 50 Echoes
- 5★: 75 Echoes
- 6★: 100 Echoes

Echoes may be earned from relevant realm encounters, faction missions, bosses, exploration, and events. Character-specific Echoes can be used only for the matching character. Echoes must never be created for 7★ characters or combined into a 7★ character.

## 5. Banner odds, pity, and featured guarantees

The initial proposal is:
- Pulls 1–49: published base odds.
- Pull 50: first increased-odds milestone.
- Pull 75: further increased-odds milestone.
- Pull 100: guaranteed 7★ character.
- Pull 120: guaranteed featured 7★ character if not already obtained.

The final numerical odds and exact reset rules must be authored and displayed before launch. Pity counters and guarantee state are server-owned. Eligible pity/featured-guarantee progress carries between Master Banners, including when a banner expires. The server must define and test how a successful 7★ pull affects the 100-pull and 120-pull counters; no ambiguous client-side counter logic is allowed.

## 6. Duplicate handling and awakening

- A duplicate character converts to character-specific Awakening Cores and general Awakening Materials.
- Duplicate conversion never creates a 7★ character or banner-exclusive item.
- Awakening materials can also be earned through gameplay.
- Awakening may improve stats, passive abilities, existing abilities, and cosmetic appearances, subject to character-specific progression caps.
- Character identity, rarity, faction, and ownership are validated server-side.

## 7. Faction and branch pools

The player's permanent main-account faction determines eligible recruitment pools:
- Light: Terrafort Legion, Naval Defence, Aerial Defence, Concordant Vanguard.
- Dark: Dreadmarch Covenant, Abyssal Dominion, Ebonwing Host, Eclipse Directorate.

Recruitment must not grant opposing-faction characters to the active main account. Specialist branch availability follows the established World Rank 47 unlock rule.

## 8. Rotating events

Supported event types:
- Realm Recruitment
- Branch Recruitment
- Commander Recruitment
- Eclipse Recruitment (Dark faction)
- Concordance Recruitment (Light faction)
- Anniversary Recruitment

Events may increase the rate or focus of eligible featured characters. Events cannot create a non-banner 7★ acquisition path.

## 9. Codex and recruitment history

Each successful recruitment records the character, rarity, faction, branch, banner identifier, timestamp, pull number, and whether it was a duplicate. The Codex records the first discovery and updates repeat-discovery history without duplicating the entry. Recruitment and discovery history remain isolated per playthrough under the rebirth rules.

## 10. Required implementation and tests

- Server-authoritative banner schedule, eligibility, reward pool, odds, pull resolution, currency deduction, pity, guarantees, and duplicate conversion.
- Idempotent pull requests to prevent double charges or duplicate grants on retries.
- Faction and playthrough ownership checks.
- Tests for banner expiry boundaries, reruns, carry-over, pity milestones, guaranteed featured reward, duplicate rewards, Echo thresholds, and all forbidden 7★ grant paths.
- UI displays banner expiry, eligible rewards, exact odds, pity progress, and guarantee state before a player spends currency.
- Audit history for pulls and reward grants.

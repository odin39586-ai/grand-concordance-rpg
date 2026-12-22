# Version 3 Account Reset and Data Ownership Audit

**Status:** audit findings documented; reset endpoint changes are not yet implemented.
**Scope:** character/account reset while retaining the registered account and credentials.
**Safety:** do not run this as a production migration or deployment.

## Confirmed defect

The current `POST /api/account/reset` handler deletes only:
- `player_saves`
- `v3_player_identity`
- `v3_onboarding_profiles`
- the matching `v3_login_attempts` row
- `account_deletion_requests`

It leaves numerous player-owned Version 1, Version 2 and Version 3 records behind. A reset can therefore recreate a character while old progression, currency, equipment, companions, guild membership, claims, PvP state and other state remains attached to the same account.

## Reset ownership rules

1. **Retain account/security identity:** keep the `users` row, username/email, password hash/salt, email/IP bans, account restrictions, account roles, staff records, staff audit records and security unlock history. Resetting a character must not evade sanctions or erase staff accountability.
2. **Clear account-owned game state:** clear the player's saves, identity/onboarding profile, character progression, ranks, branch/specialist state, inventories, currency, skills, companions, mounts, vehicles, housing/command-post ownership, gathering/crafting state, quests/claims, personal PvP rating/queue/cosmetics, event rewards, and personal guild records as appropriate.
3. **Preserve shared world state:** do not delete realm/settlement simulation state, world logs, shared event definitions, global banners, PvP match records, tournament definitions, or other shared records simply because one player resets.
4. **Reconcile shared relationships:** a reset must remove the player from guild membership and clean up or transfer their leadership/duty assignments, invitations, pending purchases/listings, contributions and active match participation without deleting other players' data or shared guild/world history.
5. **Use a single atomic operation:** a reset should either complete all account-owned cleanup or leave the account unchanged. D1 foreign-key cascades alone are insufficient because reset retains the `users` row.
6. **Clear client preferences:** stop any active branch music immediately, clear the stored sound preference, clear stale local character/session presentation state, and return to character creation only after the server confirms reset success.

## Tables requiring explicit classification

The migration audit found user-owned records in these groups:

- **Legacy/V1/V2:** `sessions`, `player_saves`, `user_roles`, `account_bans`, `player_presence`, `account_restrictions`, `account_deletion_requests`, `account_deletion_attempts`, `v2_exam_progress`, `v2_exam_attempts`, `world_event_members`, `v2_world_progress`, `v2_world_resources`, `v2_mission_claims`, `v2_owned_equipment`, `v2_inventory_items`, `v2_base_outposts` / replacement table, `v2_mission_attempts`, `v2_room_tickets`, `v2_season_shop_purchases`, `v2_operation_claims`, `v2_rank_rewards`, `v2_character_roster`, `v2_character_accounts`, `v2_realm_exploration`, `v2_base_decorations`.
- **Identity, progression and skills:** `v3_player_identity`, `v3_character_progression`, `v3_character_materials`, `v3_character_stories`, `v3_character_relationships`, `v3_branch_progress`, `v3_specialist_offers`, `v3_codex_discoveries`, `v3_skill_wallets`, `v3_skill_point_claims`, `v3_character_skill_unlocks`, `v3_world_skill_unlocks`, `v3_battle_reports`, `v3_onboarding_profiles`.
- **Inventory and activities:** gathering tools/materials/claims/requests/ecology ownership, profession progress, crafting/refining requests, equipment inventory/loadouts, character material/evolution/awakening claims, wallet, crafted inventory, archaeology, field camps, realm action/operation claims, academy progress/attempts/claims, rank rewards, branch exam attempts, campaign/endgame claims, mission movement/combat actions, vehicle ownership/travel/operations/crew, housing plots/projects, command posts, settlement services/claims, banner wallet/pity/rolls/exchanges/duplicate compensation, companion collection/training claims, mount collection, event claims/activity/cosmetic unlocks, and PvP queue/actions/ratings/integrity flags/territory contributions/cosmetics/tournament entries.
- **Guild-linked records:** membership, duties, treasury approvals/requests, workshop contributions, invitations, messages and related player assignments need explicit handling. Guild-level history and shared treasury/workshop state must not be casually erased.
- **Special case:** `v3_character_progression`, `v3_character_materials`, `v3_character_stories`, `v3_character_skill_unlocks`, `v3_character_equipment_inventory`, `v3_character_equipment_loadouts`, `v3_character_material_claims`, `v3_character_evolution_claims`, and `v3_character_awakening_claims` were created without a direct `users(id) ON DELETE CASCADE` relationship in their original migration definitions. They need explicit user-scoped cleanup and dedicated regression coverage.
- **Shared/global tables to preserve:** `v3_realm_state`, `v3_world_simulation_log`, `v3_realm_influence`, `v3_farm_state`, `v3_pvp_matches`, `v3_named_events`, settlement state, global banner/event definitions, shared PvP territories/matches/tournaments, guild-wide records and global simulation tables.

This is a migration-level inventory, not a final executable deletion list. Some records use ownership columns other than `user_id` (for example `assigned_to`, `assigned_by`, `created_by`, or guild/room identifiers), and several tables are shared. Those relationships must be inspected in their full schema and route usage before implementing cleanup.

## Required implementation and regression tests

- Build an explicit, reviewed reset plan from every table's complete schema and all write/read paths. Never generate dynamic SQL from untrusted table/column names.
- Remove the resetting user's active room/world-event membership and stale sessions or invitations safely; retain the account and sanctions.
- Handle guild departure and leadership/duty succession without affecting other members.
- Remove or release personal marketplace listings and pending requests without deleting other players' listings.
- Clear all account-scoped progression and idempotency/claim rows so a reset character cannot inherit old rewards or exploit replay protection.
- Clear branch music and sound preference in the client on successful reset; preserve the Sound On/Off controls during ordinary play.
- Add tests proving: account credentials survive; the user's old game state is gone; another user's state survives; shared realm/guild state survives; no orphaned player-owned rows remain; reset is atomic on failure; music stops and preference clears.
- Run the full existing Worker/D1, browser onboarding, gathering/progression and procedural asset CI checks after implementation.

## Current release blockers

- MFA is not implemented; do not ship a partial MFA gate. It requires encrypted TOTP secrets, one-time hashed recovery codes, replay/rate-limit protection, enrollment confirmation, challenge-before-session issuance and a safely configured Worker secret.
- Current procedural lineage GLBs are technical blockouts, not production-ready character art.
- This audit does not authorize a production migration, merge to `main`, or deployment.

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


## Migration ownership scan addendum — 2026-12-22

A second pass inspected the numbered migrations from 0014 through 0067 on `version-3-development`. This pass is a structural inventory of declared table columns, not yet a route-by-route proof of ownership. Tables introduced or reshaped through `ALTER TABLE`, indirect keys, and runtime JSON ownership still require separate inspection.

### Additional account-scoped tables confirmed

The migration scan confirmed these additional user-keyed families that must be considered by the eventual reset plan:

- **Gathering and crafting:** `v3_gathering_tools`, `v3_gathering_materials`, `v3_gathering_node_claims`, `v3_gathering_harvest_requests`, `v3_gathering_tool_operations`, `v3_gathering_tools_phase7`, `v3_profession_progress`, `v3_crafting_requests`, `v3_crafting_station_visits`, `v3_refining_requests`, `v3_player_crafted_inventory`, `v3_crafting_market_listings`, `v3_market_purchase_requests`.
- **Progression, skills and character state:** `v3_character_progression`, `v3_character_materials`, `v3_character_stories`, `v3_character_relationships`, `v3_branch_progress`, `v3_specialist_offers`, `v3_codex_discoveries`, `v3_skill_wallets`, `v3_skill_point_claims`, `v3_character_skill_unlocks`, `v3_world_skill_unlocks`, `v3_character_equipment_inventory`, `v3_character_equipment_loadouts`, `v3_character_material_claims`, `v3_character_evolution_claims`, `v3_character_awakening_claims`, `v3_character_relationship_claims`, `v3_battle_reports`.
- **Academy, quests and rewards:** `v3_academy_progress`, `v3_academy_attempts`, `v3_academy_claims`, `v3_rank_reward_claims`, `v3_branch_exam_attempts`, `v3_campaign_mission_claims`, `v3_endgame_contract_claims`, `v3_realm_action_claims`, `v3_realm_operation_claims`, `v3_event_claims`, `v3_event_activity_claims`.
- **Economy and collections:** `v3_player_wallets`, `v3_banner_wallet`, `v3_banner_pity`, `v3_banner_rolls`, `v3_collection_items`, `v3_banner_exchange_requests`, `v3_banner_duplicate_compensation`, `v3_companion_collection`, `v3_companion_training_claims`, `v3_mount_collection`.
- **World activities and property:** `v3_housing_plots`, `v3_housing_project_requests`, `v3_command_posts`, `v3_settlement_services`, `v3_settlement_service_claims`, `v3_vehicle_ownership`, `v3_vehicle_travel_requests`, `v3_vehicle_operation_requests`, `v3_vehicle_crew_assignments`, `v3_archaeology_records`, `v3_field_camps`.
- **PvP and events:** `v3_pvp_participants`, `v3_pvp_queue`, `v3_pvp_match_actions`, `v3_pvp_ratings`, `v3_pvp_integrity_flags`, `v3_pvp_territory_contributions`, `v3_pvp_cosmetics`, `v3_pvp_tournament_entries`, `v3_event_spectacle_contributions`, `v3_event_cosmetic_unlocks`.

### Shared records and indirect relationships requiring special handling

The schema scan identified ownership columns beyond a simple `user_id`. These must not be swept into a generic deletion list:

- Guilds: `v3_guilds.founder_user_id`; `v3_guild_duties.assigned_to/assigned_by`; `v3_guild_treasury_log.actor_user_id`; `v3_guild_invitations.inviter_user_id/invitee_user_id`; `v3_guild_workshop_contributions.user_id`; `v3_guild_messages.sender_user_id`; `v3_guild_leadership_history.previous_warden_user_id/new_warden_user_id`.
- Marketplace: `v3_crafting_market_listings.seller_user_id/buyer_user_id` and `v3_market_purchase_requests.buyer_user_id`. Pending transactions need cancellation/refund/release semantics; completed history may need retention.
- Competitive records: `v3_pvp_tournaments.champion_user_id`, `v3_pvp_tournament_matches.winner_user_id`, and match-linked state/actions. A reset must not delete shared matches or rewrite historical results.
- Staff/security records: report and staff case tables reference reporter, reported, assigned, target, imposing, resolving or creating staff accounts. Preserve staff accountability and security history; do not erase these as ordinary player progression.
- Shared banner definitions, event spectacle definitions, realm state, settlement state, guild treasury/workshop state, territory state, tournament definitions and world simulation logs are not personal inventory.

### Important caution

The presence of a user identifier in a shared/history table does not mean the row should be deleted. In particular, guild history, tournament results, completed PvP matches, staff audit history and completed marketplace transactions need an explicit retention/anonymization policy. Active queue entries, pending purchases, open invitations and assigned duties need safe cancellation or reassignment before personal state is cleared.

The next implementation step is a route-by-route reference audit for each table family, including every read/write path and every foreign-key/unique constraint. Only after that can the explicit atomic reset statement list be finalized. No reset SQL has been changed by this addendum.

## Route-level ownership review — 2026-12-22 (partial)

The first route-level pass traced the following API modules on the development base. This is deliberately a partial review; it does not yet authorize a reset deletion list.

### Guild lifecycle

- `v3-guilds-api.js` reads the member's guild through `v3_guild_members.user_id`; it also reads invitations by `invitee_user_id`, and exposes guild-wide duties, workshop contributions, messages, alliances and leadership history.
- Personal relationship rows include membership, incoming/outgoing invitations, duty assignments (`assigned_to`, `assigned_by`), workshop contributions (`user_id`), and guild message authorship (`sender_user_id`).
- Guild-wide rows include the guild, workshop state, treasury, alliance state, duty effects, and shared message/leadership history. Do not delete these simply because one member resets.
- The existing leave route deletes only the member row. A reset needs a dedicated succession/reconciliation path: if the resetting member is Warden/founder, select and promote a valid successor atomically; if there is no eligible successor, define a safe guild disposition before reset can proceed. Remove/reassign active duties, cancel invitations involving the player, and preserve historical authorship/accountability.
- `v3-guild-treasury-api.js` records personal actors/requesters/approvers in shared guild ledger and approval rows. Do not erase guild gold or treasury history. Pending requests created by the resetting player need an explicit cancellation policy; completed ledger entries should remain.

### Marketplace and crafting

- `v3-crafting-economy-api.js` scopes open listings by `seller_user_id`, purchases by `buyer_user_id`, and transfers materials/resources between buyer and seller. Open seller listings must be cancelled and escrowed materials returned before clearing inventory. A listing with a buyer or completed status is history and must not be rewritten as though it never happened.
- Refining requests, crafting station visits, profession progress, player-crafted inventory, and gathering materials/tools are player-owned. Request/idempotency rows are also player-owned and must be cleared so a fresh character does not inherit replay protection or old results.
- Pending purchase requests should be reconciled against listing status and resource transfer before cleanup; do not refund twice or delete another player's completed transaction.

### PvP, tournaments and events

- `v3-competition-api.js` ties queue rows and participants/actions to the player, while match records are shared. Reset should remove queued matchmaking entries and prevent an active participant from continuing with a deleted character. For an active match, define a forfeit/disconnect outcome through the normal match rules; do not delete the match or opponent's participation.
- Personal rating/cosmetics and tournament entry rows are player-owned progression. Completed tournament matches, champion results, match participants, winner fields and integrity flags are shared competitive history; retain them or apply a separately designed privacy/anonymization policy.
- `v3-events-api.js` stores per-player reward claims, activity claims, spectacle/invasion contributions and cosmetic unlocks. Preserve event definitions, shared boss/spectacle health and world event state. Personal claim/contribution cleanup must not roll back the shared event's progress or grant duplicate rewards after reset.

### Transport, housing and settlement

- `v3-transport-api.js` stores personal vehicle ownership, crew assignments, travel/operation request history, and personal realm exploration. Clear active travel safely before deleting the vehicle; remove only the resetting user's crew rows.
- `v3-housing-api.js` and `v3-settlement-api.js` connect player-owned housing plots to farm state, modules, decorations, command posts, settlement services, and request records. Housing module/decoration/farm rows are reached indirectly through `plot_id`, not necessarily by `user_id`; delete only rows whose plot belongs to the resetting user. Confirm whether any farm rows are shared before deleting them.
- Shared settlement services/catalogues and realm simulation must survive. Personal settlement service claims and housing request/idempotency records should be reset with the character.

### Current result and remaining review

This pass confirms why a broad `DELETE WHERE user_id=?` sweep is unsafe: guild, marketplace, PvP, event, housing and settlement records mix personal rows with shared world/history. Next, inspect every remaining V1/V2/V3 API module, full migration definitions (including ALTER TABLE changes), indirect foreign keys, and reset-related client behavior. Then define transaction ordering and tests for each lifecycle. No reset implementation or migration has been changed.

## Additional route-level ownership review — 2026-12-22

The next pass traced character, banner, progression, exploration and academy endpoints.

- **Banners and collection:** `v3-banners-api.js` stores personal banner wallet, pity counters, collection items, exchange requests, roll records and duplicate compensation. These are character progression and must reset together. Roll/request rows are tied by `user_id`; preserve global banner definitions and rotation schedules. Before deleting any row, verify whether a request identifier is globally unique and whether the reset cleanup is scoped by owner to avoid affecting another account.
- **Companions:** `v3-companions-api.js` stores personal companion collection, training claims and slot progression; active-slot state is also mirrored in the V2 character roster/account tables. Reset must clear both representations and equipment/progression associated with each slot.
- **Exploration:** `v3-exploration-api.js` stores personal codex discoveries, archaeology records, field camps, skill point claims and resources. Realm definitions/current shared realm simulation remain; personal discovery and camp rows reset.
- **Campaign/endgame:** campaign claims, weekly endgame claims, mission attempts and reward receipts are account-scoped. Clear all related claims and idempotency records together with world XP/branch XP so the new character cannot inherit a prior campaign or rank reward.
- **Academy:** academy progress JSON, attempt receipts and claim rows are player-owned. The academy's static curriculum and requirements are shared definitions and must remain.
- **Skills and equipment:** skill wallets, point claims, character/world unlocks, equipment inventory and loadouts are player-owned. Some tables have no direct FK cascade to `users`; explicit cleanup is required.
- **Character progression and stories:** `v3_character_progression`, `v3_character_materials`, evolution/awakening claims, character stories, relationship rows and relationship claims are keyed by user and slot. Clear every slot and its claims together; do not infer ownership from slot number alone.
- **V2 roster mirror:** `v2_character_roster`, `v2_character_accounts`, `v2_companion_progress`, `v2_world_progress`, `v2_world_resources`, `v2_exam_progress`, `v2_mission_claims`, `v2_mission_attempts`, `v2_owned_equipment`, `v2_inventory_items`, `v2_realm_exploration` and related V2 base/shop records are still read by V3 routes. A V3-only reset would therefore leave legacy progress that can repopulate or influence the new character.

### Additional implementation constraints

1. Reset must be a deliberate transaction-level workflow, not just a list of independent API calls. Reconcile active guild leadership/duties, market listings/purchases, queued/active PvP, and in-flight vehicle travel before clearing the player's rows.
2. Clear both normalized tables and any player-specific state embedded in `player_saves.save_json`; deleting the whole save row is currently the simplest safe behavior.
3. Preserve the registered user, password hash/salt, username/email, staff roles and staff/security history. Review whether pending account-deletion requests should be retained or cancelled; do not silently erase a security workflow without a documented policy.
4. Confirm every reset-table name exists in every supported migration stack before adding it to SQL. Use a fixed explicit statement list with tests against a fully migrated SQLite database.
5. Add multi-account fixtures: one resetter, one guildmate, one market counterparty, one PvP opponent, and shared world/event records. Assert that only the resetter's personal state changes and that shared records remain coherent.

This remains a partial route audit. No executable reset SQL has been added.

### Mission rooms and active operation state

- `v3-mission-telemetry-api.js` scopes combat-action and movement telemetry by `user_id` and `attempt_id`; clear these personal telemetry rows along with the matching mission attempt.
- `world-room.js` binds a player's active mission to `world_event_members` and `v2_mission_attempts.room_id`. Reset must remove the player's active room/event membership and release any room ticket or reservation using the actual room lifecycle rules.
- Do not delete the shared room, event, or other participants. If a reset interrupts an active mission, mark/forfeit that player's attempt through a consistent server-side outcome before removing the character state; avoid leaving the remaining party in a permanently waiting state.

## Legacy V1/V2 and account/security schema review — 2026-12-22

The initial migration stack (0001–0014) adds important reset boundaries that a V3-only inventory would miss.

### Legacy player progression

- V2 personal rows include `v2_exam_progress`, `v2_exam_attempts`, `v2_world_progress`, `v2_world_resources`, `v2_mission_claims`, `v2_owned_equipment`, `v2_inventory_items`, `v2_base_outposts`, `v2_mission_attempts`, `v2_room_tickets`, `v2_season_shop_purchases`, `v2_base_decorations`, `v2_operation_claims`, `v2_rank_rewards`, `v2_character_roster`, `v2_character_accounts`, and `v2_realm_exploration`.
- These rows are tied to the retained user and therefore do not disappear when only `player_saves` is deleted. Clear personal progression and request receipts only after confirming the corresponding V3/legacy API reads and any shared room/operation effects.
- `world_event_members` is personal participation and should be removed for the resetting player. `world_event_rooms` is shared room state; do not delete it while other members or an active event still depend on it. `v2_room_tickets` are personal and must be reconciled with room membership.
- V2 base outposts and decorations are player-owned, while realm/world definitions and shared event rooms are not. Any room or operation being left mid-session needs a consistent completion/forfeit/cleanup path.

### Account identity and security boundary

- Keep `users`, password hashes/salts, username/email, and the active authenticated account. The current client reset keeps the current login token/session, so the reset must not accidentally delete `sessions` or force a logout unless that behavior is explicitly designed.
- Preserve `user_roles`, `account_bans`, `account_restrictions`, staff positions/watch/suspensions, staff audit logs, staff appeals, player reports and personnel cases. Some of these records refer to the user through target/reporter/assigned/reviewer fields and are intentionally historical/accountability data.
- Preserve `staff_access_attempts`, staff chat history and staff evidence/investigation history; do not treat the target account's staff/security role or records as game progression.
- `account_deletion_requests` and `account_deletion_attempts` are account-security workflows, not character progression. Their treatment on reset needs an explicit policy; deleting a request can erase an in-flight deletion process, while retaining a stale attempt can affect future behavior. Do not silently sweep either table.
- `player_presence` is ephemeral presence rather than progression. Decide whether to preserve the current session's presence or refresh it; it should not be confused with shared world state.

### Reset-specific test cases added to the audit plan

- Preserve the user's session and ability to call `/api/me` after reset, if current product behavior remains a character reset rather than logout.
- Preserve role, ban, restriction, moderation, staff and security records.
- Remove the user's personal V2 exam, mission, roster, inventory, resource, base and exploration rows.
- Remove the user's room membership/ticket while preserving the shared room and every other participant.
- Verify all personal legacy and V3 tables are empty after reset, while a second account's records and shared world/event/guild history remain unchanged.

No executable reset SQL was added. This inventory is still subject to a final cross-check against all migration alterations, indirect foreign keys and API lifecycle behavior.

### Shared realm simulation versus personal action receipts

- `v3-world-state-api.js` reads and updates shared `v3_realm_state`, `v3_realm_influence`, `v3_settlement_state` and appends `v3_world_simulation_log` entries after verified player actions.
- Personal replay/eligibility receipts `v3_realm_action_claims` and `v3_realm_operation_claims` are account-scoped and should be cleared with the player's progression.
- The shared realm/settlement changes caused by a completed action are already part of the persistent world simulation. Reset must not reverse those metrics or delete the corresponding shared simulation log, because doing so would undo history that may have affected other players.
- Shared gathering node ecology is likewise not personal inventory; preserve its stock/regeneration state. Remove only the resetting player's node claims, harvest receipts, tools, materials and tool-operation idempotency rows.
- The same distinction applies to shared event spectacle/boss state and guild treasury/world influence: personal claims may reset, but completed shared effects and historical logs remain.


## Route-level ownership review — mission telemetry, shared-world operations, housing and transport — 2026-12-22

This pass inspected the current handlers in `v3-mission-telemetry-api.js`, `v3-world-state-api.js`, `v3-housing-api.js`, and `v3-transport-api.js`. It confirms the following reset boundaries and adds several concrete lifecycle checks to the implementation plan.

### Mission combat and movement telemetry

- `v3_mission_combat_actions` is keyed by `user_id` and `attempt_id`; event de-duplication is scoped to the user. These are personal telemetry/idempotency records and should be removed with the matching player's mission attempt.
- `v3_mission_movement` is keyed by `user_id` and `attempt_id`, and stores the player's position/input timing and movement totals. Remove only the resetting user's movement rows.
- Both handlers validate the attempt against `v2_mission_attempts.id` and `user_id`, and reject completed/inactive attempts. Reset must first close or forfeit any active attempt using the mission lifecycle, then remove its telemetry. Do not delete room-wide state or another participant's telemetry.

### Shared realm simulation and operation receipts

- The world-state GET handler reads the user's current realm from `v2_realm_exploration`, while returning global `v3_realm_state`, `v3_realm_influence` and `v3_settlement_state`. The first is personal exploration state; the latter three are shared simulation state.
- Verified mission contribution requires the player's personal `v2_mission_claims` receipt and writes a personal `v3_realm_action_claims` idempotency row, then updates shared realm metrics and appends `v3_world_simulation_log`.
- Realm operations consume the player's `v2_world_resources`, record a personal `v3_realm_operation_claims` receipt, and update shared realm metrics, settlement metrics, faction influence/control and the shared simulation log.
- On reset, clear personal realm exploration, mission claim/progression and action/operation receipts. Preserve the resulting shared metrics, influence, control, settlement state and world simulation log. Reversing a completed contribution would rewrite persistent world history and could undo effects experienced by other players.

### Housing and farms

- A plot's ownership is established by `v3_housing_plots.user_id`; its farm row is attached through `v3_farm_state.plot_id`. The API uses a compound plot instance ID derived from the plot definition and user ID.
- Farm collection updates the plot's farm state and credits `v3_gathering_materials` only after a guarded successful update. House/farm upgrades consume the player's `v2_world_resources` and write user-scoped `v3_housing_project_requests` receipts.
- Reset must delete farm state only through the exact plot IDs owned by the resetting user, then delete those housing plots and personal project requests. Do not delete shared plot definitions, settlement catalogues or another player's farm state. Any pending project request must be checked against whether its resource debit/upgrade committed, so cleanup does not refund or charge twice.

### Transport and mounts

- Vehicle ownership, travel requests, operation requests and crew assignments are user-scoped. The transport handler settles completed travel before presenting current state; an active `traveling` vehicle must be resolved through the same travel lifecycle before ownership is cleared.
- Vehicle operation request IDs are user-scoped idempotency records. Vehicle ownership rows contain the vehicle state JSON, so reset must clear both ownership and all related request/crew rows after active travel is reconciled.
- Mount collection is personal, but eligibility is derived from shared spectacle status plus the player's personal event claim and contribution. Remove the player's mount collection and personal event participation/claims while preserving the defeated spectacle and shared boss/world state.

### Treasury and guild-linked reset caution

- Guild treasury requests and ledger entries are shared guild records with personal requester/actor/approver references. Pending requests involving the resetting player need explicit cancellation/reassignment according to the approval lifecycle; completed ledger entries and guild balances must remain intact.
- This pass does not authorize deleting treasury rows or altering balances. A separate test must prove that a resetter's pending request is safely resolved while guild treasury state and other members' requests remain unchanged.

### Added integration assertions required before implementation

1. Resetting one player removes only their combat and movement telemetry, and closes their active attempt without disturbing another party member or shared room.
2. A completed realm contribution/operation remains reflected in shared realm and settlement state after reset; the personal receipt is cleared and cannot be used to replay a reward or debit.
3. A reset removes only farms/housing rows whose plot belongs to the resetter; a second account's plot/farm and shared plot definitions survive.
4. An in-flight vehicle trip is reconciled before vehicle ownership is removed; another player's transport and shared event spectacle state survive.
5. Pending guild treasury requests are handled by an explicit lifecycle rule; completed treasury ledger entries and balances are preserved.

This is still an audit and test-plan update only. No executable reset SQL, migration, API behavior, production database, or deployment was changed. The final reset implementation remains blocked on completing the remaining route/schema cross-check and specifying atomic reconciliation for active guild, marketplace, PvP, mission, treasury and travel lifecycles.


## Existing reset-handler behavior cross-check — 2026-12-22

The current `POST /api/account/reset` handler in `worker/src/index.js` was re-read directly against the audit. It currently performs a single D1 batch deleting:
- `player_saves` for the authenticated user;
- `v3_player_identity` for the authenticated user;
- `v3_onboarding_profiles` for the authenticated user;
- `v3_login_attempts` matching the hash of `login-user:<user id>`;
- `account_deletion_requests` for the authenticated user.

It does not currently clear the broader V1/V2/V3 personal progression and inventory records listed elsewhere in this audit. Therefore the endpoint's success response must not be interpreted as a complete character reset.

Two existing deletion choices need an explicit policy in the future implementation:
1. `v3_login_attempts` is a temporary login-throttle record keyed by a derived identity hash. Clearing it on character reset may be intentional if reset is explicitly allowed to clear temporary lockout state, but it should not be described as erasing account-security history. Decide whether the throttle record should be retained, reset, or recreated with a cooldown.
2. `account_deletion_requests` represents a separate account-deletion workflow. A character reset should not silently erase a pending account-deletion request unless the user explicitly confirms cancellation. Prefer an explicit cancellation transition with an audit event, or preserve the pending request and block reset until the user resolves it.

The reset batch currently preserves the account row, password hash/salt and authenticated session. That is consistent with a character reset rather than account deletion. Keep this distinction explicit in API/UI copy and regression tests.

No executable code, SQL, migration or production data was changed in this review. The reset implementation remains incomplete and must not be marked release-ready.


## Guild and treasury route semantics verified — 2026-12-22

A direct review of the current guild handlers adds these implementation constraints:

- The guild founder cannot use the ordinary leave route while still the founder; the API returns a conflict until leadership is transferred. Resetting a founder therefore needs a deliberate successor-selection/transfer transaction before membership removal, not a blind delete.
- Manual leadership transfer updates the guild founder ID, promotes the successor to Guild Warden, demotes the former Warden to an available officer rank, and appends a leadership-history record. Preserve that shared history and validate the entire transition before removing the resetting player.
- A non-founder member leaves by deleting only their guild membership row. The reset flow must additionally remove/reconcile their assigned duties and personal workshop contributions, while preserving guild-level workshop state and historical treasury/social records.
- Invitations have separate inviter and invitee identities and statuses. Pending invitations involving the resetting user should be explicitly cancelled/expired; accepted/declined history should remain available as guild history unless retention policy says otherwise.
- Treasury withdrawal requests are created in a pending state, require approvals, and on approval credit the original requester's personal wallet. A reset must cancel any pending withdrawal requested by the resetting player before personal wallet/progression cleanup, or the request could later credit a freshly reset character. Preserve completed/rejected requests, approval history and treasury ledger rows; never refund a completed deposit or withdrawal during character reset.
- Treasury deposits are idempotently recorded in the guild ledger and debit the player's wallet. Completed deposit ledger rows are shared guild financial history and must remain, even when the depositor resets.

Required multi-account tests are now more specific:
1. Resetting a Guild Warden transfers leadership to an eligible existing member, preserves the guild and history, then removes only the old Warden's membership/duties.
2. Resetting a regular member removes their membership, duties and pending invitations without changing another member's role or guild balance.
3. A pending withdrawal requested by the resetter cannot later pay their recreated character; another member's pending request remains unaffected.
4. Completed treasury deposits/withdrawals and their approval/ledger history remain unchanged by a character reset.

This remains a documentation-only audit. The current reset endpoint does not yet implement these lifecycle rules.


## Marketplace, PvP and event route semantics verified — 2026-12-22

The current economy/competition/event handlers confirm additional lifecycle rules:

### Marketplace escrow

- Creating a market listing atomically debits the seller's `v3_gathering_materials` and creates an open listing with a seller-scoped idempotency key.
- Purchasing an open listing atomically debits the buyer's `v2_world_resources`, marks the listing completed with `buyer_user_id`, credits the seller's resources and records the buyer request.
- The seller cancellation route only accepts an open listing owned by that seller. It marks the listing cancelled and returns the escrowed material to the seller's gathering inventory.
- During reset, cancel each still-open listing through equivalent guarded logic before clearing the resetter's personal inventory. Completed/cancelled listings and purchase receipts are transaction history and must remain. If purchase and reset race, only one guarded state transition may win; never refund a listing already completed or cancelled.

### PvP participation

- A queued player can cancel their own queued entry. Queue rows distinguish queued, matched, expired and cancelled states.
- Once a queue entry is matched, the system has created a shared active match and participant state. Reset cannot simply delete the queue row or shared match.
- Active matches have disconnect/reconnect handling and a bounded grace period; after expiry the match is cancelled without a reward. Reset needs an explicit immediate forfeit/disconnect outcome using the existing match resolution rules, then remove only personal queue/action/ratings-related state according to the retention policy.
- Preserve shared match records, opponent actions, tournament brackets/results and shared territory state. If a resetting player is a tournament entrant or champion, preserve the historical record and resolve only any currently active bracket participation.

### Seasonal events and world spectacles

- Personal event rewards/activity claims, invasion contribution receipts and mount/cosmetic unlocks are tied to the user. Shared spectacle health/status, invasion phase/state and event definitions are global.
- Reset removes the player's personal claims, contribution rows, mounts and cosmetic entitlements only after the active contribution/claim lifecycle is reconciled.
- Preserve defeated guardian status, shared boss health changes, invasion progress and event history. Do not roll back shared progress because one participant resets.

Required additional tests:
1. Open market listing reset returns escrow exactly once, while completed listings and seller/buyer receipts remain unchanged.
2. A simultaneous purchase/cancel/reset race cannot duplicate or destroy escrow.
3. Reset while queued cancels only the player's queue entry; reset during an active match records a valid forfeit and preserves the opponent's result/history.
4. Reset during an active tournament preserves the bracket and other players' outcomes while resolving only the resetter's entry.
5. Personal event rewards/claims are cleared while shared spectacle/invasion state and other participants' contributions remain unchanged.

This remains an audit and test-plan update only; no marketplace, PvP, event or reset endpoint behavior was changed.


## Progression, claims and cross-version write-path review — 2026-12-22

A further source-level pass inspected the character-progression, skills, equipment, academy, campaign, endgame and onboarding API modules on `version-3-development`. These observations refine the reset dependency map; they do not authorize deletion SQL.

### Verified write-path dependencies

- **Character material claims:** `v3-character-progression-api.js` inserts a per-user/per-slot `v3_character_material_claims` receipt before adding evolution seals, realm essence and (for an eligible Rank 7 frost mission) a lineage awakening material. The material inventory is stored separately in `v3_character_materials`. Both receipt and balance must reset together or a new character can inherit old materials or be blocked from legitimately reclaiming them.
- **Evolution and awakening:** evolution and awakening claim receipts are separate from `v3_character_progression` and `v3_character_materials`. The API uses guarded batch statements to record the claim, consume materials and advance the character. All three record families must be cleared together after any active request has completed; clearing only the progression row can leave spent-material or replay state behind.
- **Companion evolution mirror:** character progression updates the matching `v3_companion_collection` row's rarity/evolution/awakening/level. Reset must clear the companion collection and its related slot/progression records together, not just the main-character progression table.
- **Skill unlocks:** `v3-skills-api.js` stores personal and world skill unlocks in distinct tables and spends from `v3_skill_wallets`. A complete reset must include both unlock tables, the wallet, and point-claim receipts; preserve static skill definitions.
- **Equipment loadouts:** `v3-equipment-api.js` persists per-user/per-slot loadout JSON independently from equipment inventory. Clear both inventory and saved loadouts, including every character slot. Preserve shared equipment catalogues and item definitions.
- **Academy progression:** `v3-academy-api.js` stores mutable lesson/report-card state in `v3_academy_progress` and uses `v3_academy_claims` as reward receipts. A successful academy claim also increments `v2_world_progress.xp` and the selected `v3_branch_progress.xp` in the same guarded batch. Reset must clear the academy state and claim receipts as well as both progression balances, or academy rewards can be inherited or replayed.
- **Campaigns:** `v3-campaigns-api.js` derives completed campaign missions from `v3_campaign_mission_claims`; these receipts are the authoritative personal completion state and must be cleared with world/branch progression.
- **Endgame contracts:** `v3-endgame-api.js` stores claims by user, contract and period. Claiming a contract increments both `v2_world_progress.xp` and `v3_branch_progress.xp`. Clear personal claim receipts with both XP records; preserve shared contract definitions and period schedules.
- **Onboarding:** `v3-onboarding-api.js` uses optimistic concurrency on the player's onboarding profile. The profile is personal state and should reset only after the reset workflow has resolved active character setup writes. Preserve the global onboarding definitions and static choice catalogues.

### Cross-system reset invariants made explicit

1. Delete all personal reward/claim receipts and their corresponding balances/progression in the same atomic reset transaction. Do not clear only one side of a receipt/balance relationship.
2. Treat V2 world XP and V3 branch XP as coupled progression outputs: several V3 systems update both. A V3-only cleanup leaves the new character with legacy rank progress.
3. Treat character slots as a unit across progression, materials, skills, equipment, loadouts, companions and claims. Never assume slot 1 is the only owned character.
4. Preserve static definitions/catalogues and shared world/contract state; only account-owned progress and receipts are candidates for reset.
5. Before implementing the reset transaction, continue checking every API route that mutates these rows, and test failed/interrupted reset behavior against a multi-user fixture.

This source review adds no executable SQL, migration, API behavior or production change. The audit remains incomplete until the remaining write paths, schema constraints and lifecycle cleanup rules have been reviewed.


## Live mission-room, companion-mirror and property ownership review — 2026-12-22

A further read-only review of the current Worker route implementations confirms additional reset dependencies and one important shared-state boundary.

### Mission room / Durable Object state

- `WorldRoom` persists a single `shared-world` object containing mission participants, participant character records, player positions, player combat states, enemies, boss state and optional turn-based battle state.
- On WebSocket join, the room adds the authenticated player ID to an active mission's participant list and writes the updated shared-world object. The player's character slot/name/role are also stored in the mission's participant-character records.
- Player positions and combat states are keyed by player ID inside the shared object, not stored in ordinary D1 user rows. An account reset therefore cannot be made complete by deleting D1 tables alone.
- Reset must coordinate with the Durable Object through a purpose-built authenticated internal operation: remove the resetter's live socket/session and personal position/combat/participant-character entries, then resolve their active mission participation using the same authoritative forfeit/disconnect rules as normal gameplay. Preserve the mission, enemies, boss, turn battle and every other participant.
- Do not delete or reset the entire `shared-world` Durable Object record to remove one player. That would erase other players' active mission state and persistent shared encounter progress.
- This is a new explicit blocker: the existing reset endpoint's current D1 cleanup does not by itself prove that the live Durable Object state is cleared.

### Companion collection and roster mirrors

- `v3-companions-api.js` reads the companion collection from `v3_companion_collection`, while the active character roster and slot are mirrored in `v2_character_roster` and `v2_character_accounts`.
- Assigning a companion updates the selected V2 roster slot and resets its equipment/loadout JSON, writes V3 character progression for the slot, and writes companion progress. The API also supports per-companion training receipts and evolution that consumes the shared personal V2 Essence balance.
- A character reset must clear companion collection, companion training receipts, companion evolution/progression, V2 roster mirrors, active-slot account state, V2 companion progress and per-slot V3 equipment/skills/materials. Clearing only the V3 collection could leave a companion active in the roster; clearing only the roster could leave it collectible and reassignable from stale data.
- Companion evolution currently uses V2 world resources, so reset must clear the personal resource wallet together with companion progression and any pending/idempotent companion requests.

### Transport and housing confirmation

- Vehicle travel is represented by user-owned travel request rows and vehicle state JSON. A GET of transport state may settle an arrived trip by updating the travel request, the player's current realm, and the vehicle state in a guarded batch. Reset must reconcile any in-flight trip before clearing personal vehicle and exploration rows.
- Vehicle crew assignments are per-user/per-vehicle character-slot rows; remove only the resetting player's assignments. Mount collections are personal rewards, but the event spectacle and contribution state used to earn them are shared and must remain.
- Housing plots use a compound plot ID containing the owner identity. Farm state is keyed by that plot ID and therefore must be removed by joining through plots owned by the resetter, not by a direct `user_id` predicate on the farm table.
- Housing upgrades mutate personal resource balances, plot/farm levels and idempotency receipts. Clear those personal rows together, but preserve shared realm definitions and settlement/world state.

### Reset implementation gate

The account-reset design must include both D1 and Durable Object cleanup in a defined order with recoverable failure behavior. A D1-only transaction is not sufficient while a character can remain connected to a shared mission room. No reset endpoint, migration or SQL behavior has been changed by this review.


## Adjacent account-deletion route finding — 2026-12-22

The permanent account-deletion route in `worker/src/index.js` is a separate lifecycle from character reset and also needs a dedicated review before release:

- After password verification, the route currently deletes rows from `v3_guild_duties` where the account is assignee or assigner, deletes any `v3_guilds` row whose `founder_user_id` matches, then deletes the `users` row.
- This is not a complete guild departure workflow. Deleting a founder-owned guild directly can affect remaining members, guild treasury/workshop state, alliances, active requests, and historical references. Deleting duty rows also removes assignment history rather than reconciling active duties and preserving shared audit context.
- The route does not visibly perform the marketplace escrow, active PvP/mission-room, vehicle travel, housing, pending treasury, invitation, or other shared-relationship reconciliation identified in the character-reset audit.
- These findings do not mean permanent deletion should preserve all personal data: account deletion has different privacy/retention requirements from character reset. It needs its own explicit policy for personal data erasure, legal/security audit retention, shared transaction history, guild succession/disposition, and active multiplayer outcomes.
- Before implementing either lifecycle, separate the two workflows clearly: **character reset retains account/security identity and sanctions**; **permanent account deletion removes or irreversibly anonymizes eligible personal data while preserving only justified shared/history records**. Do not reuse a character-reset deletion list as an account-deletion policy.

Required follow-up tests for permanent deletion include a founder with active guild members and treasury, an ordinary guild member, open marketplace escrow, pending treasury withdrawal, active PvP/mission participation, vehicle travel, a second account's shared records, and preserved security/audit records under the approved retention policy. No permanent-deletion behavior is changed by this audit.


### Cross-system reset sequencing and retry contract

The reset lifecycle spans D1, the authenticated session layer, and the shared-world Durable Object. These systems do not share one transaction, so the eventual implementation must behave as a small idempotent saga rather than pretending that a single D1 batch makes the whole reset atomic.

Recommended contract for implementation and integration tests:

1. **Create a reset operation identity.** Generate a server-side opaque operation ID and persist a pending reset record with the authenticated account ID, creation time, and lifecycle state. Repeated requests for the same active operation must return or resume that operation rather than starting a second cleanup.
2. **Block new character mutations.** While reset is pending, reject new character-scoped writes and new mission joins for that account. Keep account authentication/security identity and sanctions intact; do not globally disable the account unless the separate account-deletion workflow is being used.
3. **Reconcile active shared activity.** Ask the authoritative Durable Object to close this player's live connection and resolve their active participation using the same forfeit/disconnect semantics as ordinary gameplay. The operation must be idempotent: retrying it cannot forfeit twice, award duplicate rewards, or mutate another participant. Preserve the room, encounter, boss, and other players.
4. **Perform guarded personal D1 cleanup.** Only after the live-world operation has acknowledged a terminal player state, run the explicit, reviewed personal-row cleanup and escrow/treasury/guild reconciliation. Use guarded state transitions and idempotency keys for refunds and payouts. Never use an unrestricted DELETE WHERE user_id sweep.
5. **Finalize and unlock.** Mark the reset operation complete only after all required D1 cleanup and relationship reconciliation succeeds. Clear the pending-reset write block and require the client to rebuild its character presentation from the reset baseline; preserve the authenticated account/session only if that remains the approved reset policy.
6. **Recover safely after partial failure.** Persist enough progress to resume after a Worker restart. If the Durable Object step succeeds but D1 cleanup fails, retry D1 cleanup without replaying the world forfeit. If the world step is unavailable, keep the reset pending and character writes blocked; do not claim success or silently proceed with D1-only deletion.

Minimum failure-injection coverage before release:

- Reset requested while the player has a live mission socket and another participant remains in the room.
- Durable Object acknowledgement succeeds but the Worker fails before D1 cleanup; retry completes without a second forfeit or reward.
- D1 cleanup fails after the world participant is terminal; retry resumes at D1 and preserves the shared encounter.
- Two concurrent reset requests for the same account resolve to one operation and one cleanup.
- A resetter's pending marketplace refund or guild treasury request is reconciled exactly once.
- A second account's character, inventory, room membership, guild membership and shared history remain unchanged.

This is an implementation contract proposal for review, not a claim that the reset workflow currently behaves this way. No route, schema, migration, Durable Object behavior or production data has been changed by adding this section.


### Character-reset security-state policy decision — 2026-12-22

The character-reset boundary is now explicit in development PR [#207](https://github.com/odin39586-ai/grand-concordance-rpg/pull/207): character reset clears character save, V3 identity and onboarding profile only; it must preserve account-level security state.

- Preserve the account's `v3_login_attempts` row. A character reset must not bypass a temporary failed-login lockout or erase the state that supports staff-reviewed unlock requests.
- Preserve `account_deletion_requests` and `account_deletion_attempts`. A character reset is not an account-deletion cancellation and must not silently invalidate an email-verified deletion workflow or its password-attempt throttle.
- Preserve the active session, password credentials, bans, restrictions, roles and security history as before.
- PR #207 removes the two account-security deletes from the reset batch and adds a regression assertion that a locked account remains locked after its character is reset. Its CI result is pending; this is not yet merged behavior.

This decision resolves the earlier policy questions in the route audit. It does not solve the larger missing cleanup of personal V1/V2/V3 progression and cross-system lifecycle reconciliation.

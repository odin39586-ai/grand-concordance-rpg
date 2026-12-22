export const REQUIRED_V3_D1_TABLES = Object.freeze([
  "users","v3_player_identity","v3_branch_progress","v3_specialist_offers","v3_academy_progress","v3_branch_exam_attempts","v3_campaign_mission_claims","v3_endgame_contract_claims",
  "v3_mission_movement","v3_mission_combat_actions","v3_archaeology_records","v3_field_camps","v3_gathering_tools","v3_gathering_materials",
  "v3_gathering_node_claims","v3_gathering_harvest_requests","v3_gathering_tool_operations","v3_gathering_node_ecology","v3_crafting_station_visits",
  "v3_refining_requests","v3_crafting_market_listings","v3_market_purchase_requests","v3_housing_modules","v3_housing_decorations",
  "v3_command_posts","v3_settlement_services","v3_settlement_service_claims","v3_vehicle_ownership","v3_vehicle_travel_requests",
  "v3_vehicle_operation_requests","v3_vehicle_crew_assignments","v3_companion_collection","v3_banner_wallet","v3_banner_pity",
  "v3_banner_rolls","v3_banner_definitions","v3_collection_items","v3_banner_exchange_requests","v3_banner_duplicate_compensation",
  "v3_guilds","v3_guild_members","v3_guild_duties","v3_guild_treasury_requests","v3_guild_treasury_approvals","v3_guild_treasury_log",
  "v3_guild_invitations","v3_guild_alliances","v3_guild_workshops","v3_guild_workshop_contributions","v3_guild_messages",
  "v3_guild_leadership_history","v3_guild_duty_effects","v3_companion_training_claims","v3_pvp_queue","v3_pvp_match_state","v3_pvp_match_actions",
  "v3_pvp_round_resolutions","v3_pvp_ratings","v3_pvp_integrity_flags","v3_pvp_territories","v3_pvp_territory_contributions",
  "v3_pvp_cosmetics","v3_pvp_tournaments","v3_pvp_tournament_entries","v3_pvp_tournament_matches","v3_event_spectacles",
  "v3_event_spectacle_contributions","v3_event_cosmetic_unlocks","v3_event_activity_claims","v3_mount_collection",
  "v3_realm_invasions","v3_realm_invasion_contributions","v3_banner_system_definitions"
]);

export function getV3D1SchemaQuery() {
  const tables = REQUIRED_V3_D1_TABLES.map(name => "'" + name + "'").join(",");
  return "SELECT 'table' AS kind,name AS object_name FROM sqlite_master WHERE type='table' AND name IN (" + tables + ") " +
    "UNION ALL SELECT 'column' AS kind,name AS object_name FROM pragma_table_info('v3_pvp_territory_contributions') WHERE name='guild_id'";
}

export function validateV3D1SchemaRows(rows) {
  const foundTables = new Set((rows || []).filter(row => row.kind === "table").map(row => row.object_name));
  const hasGuildSnapshot = (rows || []).some(row => row.kind === "column" && row.object_name === "guild_id");
  return {
    ok: REQUIRED_V3_D1_TABLES.every(name => foundTables.has(name)) && hasGuildSnapshot,
    missingTables: REQUIRED_V3_D1_TABLES.filter(name => !foundTables.has(name)),
    hasGuildSnapshot
  };
}

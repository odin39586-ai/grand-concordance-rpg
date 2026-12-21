import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(
  new URL("../.github/workflows/deploy-cloudflare-dev-worker.yml", import.meta.url),
  "utf8",
);

test("Version 3 preview preflight and deployment both check out the V3 branch", () => {
  assert.equal((workflow.match(/ref: version-3-development/g) || []).length, 2);
  assert.doesNotMatch(workflow, /ref: version-2-2d-development/);
});

test("preview deployment is isolated from the production Worker and database", () => {
  assert.match(workflow, /^name: Deploy Grand Concordance Version 3 Development Worker$/m);
  assert.match(workflow, /name = "gc-rpg-dev"/);
  assert.match(workflow, /database_name = "gc-rpg-dev-db"/);
  assert.match(workflow, /worker\/wrangler\.dev\.toml/);
  assert.doesNotMatch(workflow, /worker\/wrangler\.toml/);
  assert.doesNotMatch(workflow, /gc-rpg-db/);
  assert.match(workflow, /https:\/\/gc-rpg-dev\.grandconcordance\.workers\.dev\/api\/health/);
});

test("preview deployment supports manual dispatch and automatic Version 3 updates", () => {
  assert.match(workflow, /^on:\n  workflow_dispatch:\n  push:/m);
  assert.match(workflow, /branches: \[version-3-development\]/);
  assert.match(workflow, /"worker\/migrations\/\*\*"/);
  assert.match(workflow, /"version2\.js"/);
  assert.match(workflow, /deploy:\n    needs: preflight/);
  assert.match(workflow, /secrets\.CLOUDFLARE_API_TOKEN/);
  assert.match(workflow, /secrets\.CLOUDFLARE_ACCOUNT_ID/);
  assert.match(workflow, /vars\.GC_RPG_DEV_D1_DATABASE_ID/);
  assert.match(workflow, /if \[\[ -z "\$CLOUDFLARE_API_TOKEN" \|\| -z "\$CLOUDFLARE_ACCOUNT_ID" \]\]/);
  assert.match(workflow, /if \[\[ -z "\$GC_RPG_DEV_D1_DATABASE_ID" \]\]/);
});

test("Phase 4 through Phase 15 database tables are checked after migrations and before deployment", () => {
  const migrationStep = workflow.indexOf("Apply migrations to the development database only");
  const schemaStep = workflow.indexOf("Verify Phase 4 through Phase 15 tables in the development database");
  const deployStep = workflow.indexOf("Deploy the isolated Version 3 development Worker");
  assert.ok(migrationStep >= 0 && schemaStep > migrationStep && deployStep > schemaStep);
  for (const table of [
    "users",
    "v3_player_identity",
    "v3_academy_progress",
    "v3_branch_exam_attempts",
    "v3_campaign_mission_claims",
    "v3_endgame_contract_claims",
    "v3_mission_movement",
    "v3_mission_combat_actions",
    "v3_archaeology_records",
    "v3_field_camps",
    "v3_gathering_tools",
    "v3_gathering_materials",
    "v3_gathering_node_claims",
    "v3_gathering_harvest_requests",
    "v3_gathering_tool_operations",
    "v3_gathering_node_ecology",
    "v3_crafting_station_visits",
    "v3_refining_requests",
    "v3_crafting_market_listings",
    "v3_market_purchase_requests",
    "v3_housing_modules",
    "v3_housing_decorations",
    "v3_command_posts",
    "v3_settlement_services",
    "v3_settlement_service_claims",
    "v3_vehicle_ownership",
    "v3_vehicle_travel_requests",
    "v3_vehicle_operation_requests",
    "v3_vehicle_crew_assignments",
    "v3_companion_collection",
    "v3_mount_collection",
    "v3_banner_system_definitions",
    "v3_realm_invasions",
    "v3_realm_invasion_contributions",
    "v3_pvp_queue",
    "v3_pvp_match_state",
    "v3_pvp_match_actions",
    "v3_pvp_round_resolutions",
    "v3_pvp_ratings",
    "v3_pvp_integrity_flags",
    "v3_pvp_territories",
    "v3_pvp_territory_contributions",
    "v3_pvp_cosmetics",
    "v3_pvp_tournaments",
    "v3_pvp_tournament_entries",
    "v3_pvp_tournament_matches",
    "v3_event_spectacles",
    "v3_event_spectacle_contributions",
    "v3_event_cosmetic_unlocks",
    "v3_banner_wallet",
    "v3_banner_pity",
    "v3_banner_rolls",
    "v3_banner_definitions",
    "v3_collection_items",
    "v3_banner_exchange_requests",
    "v3_banner_duplicate_compensation",
    "v3_guilds",
    "v3_guild_members",
    "v3_guild_duties",
    "v3_guild_treasury_requests",
    "v3_guild_treasury_approvals",
    "v3_guild_treasury_log",
    "v3_guild_invitations",
    "v3_guild_alliances",
    "v3_guild_workshops",
    "v3_guild_workshop_contributions",
    "v3_guild_messages",
  ]) {
    assert.ok(workflow.includes(table), `Missing required Version 3 verification table: ${table}`);
  }
});

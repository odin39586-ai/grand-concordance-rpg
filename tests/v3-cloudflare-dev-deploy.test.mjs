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

test("the isolated development deployment runs the shared Phase 4 through Phase 15 schema verifier after migrations and before deployment", () => {
  const migrationStep = workflow.indexOf("Apply migrations to the development database only");
  const schemaStep = workflow.indexOf("Verify Phase 4 through Phase 15 tables in the development database");
  const deployStep = workflow.indexOf("Deploy the isolated Version 3 development Worker");
  assert.ok(migrationStep >= 0 && schemaStep > migrationStep && deployStep > schemaStep);

  const verifier = readFileSync(
    new URL("../scripts/v3-d1-schema.js", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /scripts\/verify-v3-d1-schema\.mjs --query/);
  assert.match(workflow, /\| node scripts\/verify-v3-d1-schema\.mjs/);
  for (const table of [
    "v3_player_identity",
    "v3_academy_progress",
    "v3_archaeology_records",
    "v3_gathering_tools",
    "v3_crafting_station_visits",
    "v3_housing_modules",
    "v3_vehicle_ownership",
    "v3_companion_collection",
    "v3_mount_collection",
    "v3_event_spectacles",
    "v3_banner_wallet",
    "v3_guilds",
    "v3_guild_duties",
    "v3_guild_leadership_history",
    "v3_pvp_tournaments",
    "v3_pvp_territories",
    "v3_realm_invasions",
  ]) {
    assert.ok(verifier.includes(table), `Missing required Version 3 schema verification table: ${table}`);
  }
  assert.match(verifier, /sqlite_master/);
  assert.match(verifier, /validateV3D1SchemaRows/);
  assert.match(verifier, /guild_id/);
});


test("post-deployment verification probes private repository and Wrangler paths", () => {
  assert.match(workflow, /Verify private repository and Wrangler paths are not publicly served/);
  assert.ok(workflow.includes('"/.git/config"'));
  assert.ok(workflow.includes('"/.git/HEAD"'));
  assert.ok(workflow.includes('"/.wrangler/cache/cf.json"'));
  assert.ok(workflow.includes('[[ "$status" != "404" && "$status" != "403" ]]'));
});

test("static asset exclusions block repository metadata, local tool state and secret files", () => {
  const ignore = readFileSync(new URL("../.assetsignore", import.meta.url), "utf8");
  for (const pattern of [
    ".git/",
    ".git/**",
    ".wrangler/",
    ".wrangler/**",
    "node_modules/",
    ".env",
    ".env.*",
    ".dev.vars",
    ".dev.vars.*",
    "*.pem",
    "*.key",
    "*.log",
  ]) {
    assert.ok(ignore.split("\n").some(line => line.trim() === pattern), `Missing static asset exclusion: ${pattern}`);
  }
});

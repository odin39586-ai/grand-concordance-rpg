import test from "node:test";
import assert from "node:assert/strict";
import { REQUIRED_V3_D1_TABLES, getV3D1SchemaQuery, validateV3D1SchemaRows } from "../scripts/v3-d1-schema.js";

test("development release schema gate includes Phase 12, 13 and 14 persistence",()=>{
  assert.ok(REQUIRED_V3_D1_TABLES.includes("v3_guild_duty_effects"));
  assert.ok(REQUIRED_V3_D1_TABLES.includes("v3_event_activity_claims"));
  assert.ok(REQUIRED_V3_D1_TABLES.includes("v3_pvp_territory_contributions"));
  assert.ok(REQUIRED_V3_D1_TABLES.includes("v3_branch_progress"));
  assert.ok(REQUIRED_V3_D1_TABLES.includes("v3_specialist_offers"));
  assert.match(getV3D1SchemaQuery(),/pragma_table_info\('v3_pvp_territory_contributions'\)/);
});

test("schema gate passes only when every required table and guild snapshot column exist",()=>{
  const rows=REQUIRED_V3_D1_TABLES.map(name=>({kind:"table",object_name:name}));
  rows.push({kind:"column",object_name:"guild_id"});
  assert.deepEqual(validateV3D1SchemaRows(rows),{ok:true,missingTables:[],hasGuildSnapshot:true});
  const missing=validateV3D1SchemaRows(rows.filter(row=>row.object_name!=="v3_event_activity_claims"&&row.object_name!=="guild_id"));
  assert.equal(missing.ok,false);
  assert.ok(missing.missingTables.includes("v3_event_activity_claims"));
  assert.equal(missing.hasGuildSnapshot,false);
});

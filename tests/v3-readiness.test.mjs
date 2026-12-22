import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker/src/index.js", import.meta.url), "utf8");

test("Worker exposes separate liveness and database-backed readiness probes", () => {
  assert.match(worker, /url\.pathname === "\/api\/health"/);
  assert.match(worker, /url\.pathname === "\/api\/ready"/);
  assert.match(worker, /SELECT 1 AS ready/);
  assert.match(worker, /v3_player_identity/);
  assert.match(worker, /v3_mount_collection/);
  assert.match(worker, /v3_event_spectacles/);
  assert.match(worker, /v3_pvp_tournaments/);
  assert.match(worker, /v3_guild_leadership_history/);
  assert.match(worker, /schema:"incomplete"/);
  assert.match(worker, /database:"unavailable"/);
});

test("Worker defines the database readiness route only once", () => {
  assert.equal((worker.match(/url\\.pathname === \\"\\/api\\/ready\\"/g) || []).length, 1);
  assert.equal((worker.match(/url\.pathname === "\/api\/ready"/g) || []).length, 1);

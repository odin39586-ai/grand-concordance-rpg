import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { buildV2MapState, V2_MAP_ROUTES } from "../worker/src/v2-map.js";

test("the strategic map defines all seven realms and a connected route network", () => {
  const map=buildV2MapState(21,[{realm_id:"aether",is_current:1,visit_count:1}]);
  assert.equal(map.realms.length,7);
  assert.equal(map.unlockedCount,3);
  assert.equal(map.discoveredCount,1);
  assert.equal(map.currentRealm,"aether");
  assert.ok(V2_MAP_ROUTES.length>=7);
  for(const realm of map.realms) {
    assert.ok(Number.isFinite(realm.x)&&Number.isFinite(realm.y));
    assert.ok(realm.landmark);
  }
});

test("map access follows the server's world-rank gates and retains locked destinations", () => {
  const map=buildV2MapState(21,[{realm_id:"aether",is_current:1,visit_count:2}]);
  const pyra=map.realms.find(realm=>realm.id==="pyra");
  const tide=map.realms.find(realm=>realm.id==="tide");
  assert.equal(pyra.unlocked,true);
  assert.equal(pyra.travelAvailable,true);
  assert.equal(tide.unlocked,false);
  assert.equal(tide.travelAvailable,false);
  assert.equal(tide.minRank,26);
  assert.equal(map.realms.length,7);
});

test("discovery, visit history, current destination and base locations are account state", () => {
  const map=buildV2MapState(41,[
    {realm_id:"aether",is_current:0,visit_count:4,first_discovered_at:10,last_visited_at:30},
    {realm_id:"frost",is_current:1,visit_count:2,first_discovered_at:20,last_visited_at:40}
  ],[{tier:"Hard",realm_id:"frost"}]);
  const frost=map.realms.find(realm=>realm.id==="frost");
  assert.equal(map.currentRealm,"frost");
  assert.equal(frost.discovered,true);
  assert.equal(frost.visitCount,2);
  assert.equal(frost.outpostTier,"Hard");
  assert.equal(map.discoveredCount,2);
});

test("Worker exposes authenticated rank-gated travel and D1 persists exploration", async () => {
  const worker=await readFile(new URL("../worker/src/index.js",import.meta.url),"utf8");
  const migration=await readFile(new URL("../worker/migrations/0013_realm_exploration.sql",import.meta.url),"utf8");
  const schema=await readFile(new URL("../worker/schema.sql",import.meta.url),"utf8");
  assert.match(worker,/\/api\/v2\/world\/map\/travel/);
  assert.match(worker,/rank<realm\.minRank/);
  assert.match(worker,/buildV2MapState\(rankProgress\.rank/);
  assert.match(migration,/PRIMARY KEY\(user_id,realm_id\)/);
  assert.match(migration,/v2_realm_exploration_one_current_idx/);
  assert.match(schema,/CREATE TABLE IF NOT EXISTS v2_realm_exploration/);
});

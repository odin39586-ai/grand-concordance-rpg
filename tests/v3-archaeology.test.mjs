import test from "node:test";
import assert from "node:assert/strict";
import { V3_ARCHAEOLOGY_SITES, getV3ArchaeologySites, getV3ExplorationRoutes, validateV3ArchaeologyPuzzle } from "../worker/src/v3-archaeology.js";

test("every realm has two authored hidden archaeology sites", () => {
  const counts = new Map();
  for (const site of V3_ARCHAEOLOGY_SITES) counts.set(site.realm,(counts.get(site.realm)||0)+1);
  assert.equal(V3_ARCHAEOLOGY_SITES.length,14);
  assert.equal(counts.size,7);
  for (const count of counts.values()) assert.equal(count,2);
});

test("field site responses do not reveal puzzle answers and preserve discovery state", () => {
  const sites = getV3ArchaeologySites("aether",["aether-silent-observatory"]);
  assert.equal(sites.length,2);
  assert.equal(sites[0].discovered,true);
  assert.equal(sites[1].discovered,false);
  for (const site of sites) assert.equal(Object.hasOwn(site,"answer"),false);
});

test("archaeology puzzles accept normalized answers only in the authored realm", () => {
  const correct = validateV3ArchaeologyPuzzle({siteId:"aether-silent-observatory",realm:"aether",answer:"  CONCORDANCE! "});
  assert.equal(correct.ok,true);
  assert.deepEqual(correct.site.reward,{wood:2,stone:2,essence:1});
  const wrongAnswer = validateV3ArchaeologyPuzzle({siteId:"aether-silent-observatory",realm:"aether",answer:"empire"});
  assert.equal(wrongAnswer.status,422);
  const wrongRealm = validateV3ArchaeologyPuzzle({siteId:"aether-silent-observatory",realm:"verdant",answer:"concordance"});
  assert.equal(wrongRealm.status,403);
  const unknown = validateV3ArchaeologyPuzzle({siteId:"not-a-site",realm:"aether",answer:"concordance"});
  assert.equal(unknown.status,404);
});

test("route planning exposes only adjacent authored connections", () => {
  const aether = getV3ExplorationRoutes("aether");
  assert.equal(aether.length,4);
  assert.ok(aether.every(route=>route.from==="aether"));
  assert.ok(getV3ExplorationRoutes("unknown").length===0);
});

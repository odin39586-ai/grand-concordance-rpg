import test from "node:test";
import assert from "node:assert/strict";
import { getV3Discoveries, buildV3ExplorerCodex, validateV3DiscoveryEvidence } from "../worker/src/v3-exploration.js";

test("the codex contains one authored discovery for each of the Seven Realms", () => {
  const discoveries = getV3Discoveries();
  assert.equal(discoveries.length, 7);
  assert.deepEqual(new Set(discoveries.map(item => item.realm)), new Set(["aether","verdant","pyra","tide","sky","umbra","frost"]));
});

test("discovery evidence requires the matching current realm and a completed mission in that realm", () => {
  assert.equal(validateV3DiscoveryEvidence({discoveryId:"aether-silent-observatory",currentRealm:"aether",completedMissionIds:["aether-01"]}).ok,true);
  assert.equal(validateV3DiscoveryEvidence({discoveryId:"aether-silent-observatory",currentRealm:"verdant",completedMissionIds:["aether-01"]}).status,403);
  assert.equal(validateV3DiscoveryEvidence({discoveryId:"aether-silent-observatory",currentRealm:"aether",completedMissionIds:[]}).status,403);
  assert.equal(validateV3DiscoveryEvidence({discoveryId:"unknown",currentRealm:"aether",completedMissionIds:["aether-01"]}).status,404);
  assert.equal(validateV3DiscoveryEvidence({discoveryId:"aether-silent-observatory",currentRealm:"aether",completedMissionIds:["aether-01"],alreadyDiscovered:true}).status,409);
});

test("codex summaries expose discovered state without losing undiscovered entries", () => {
  const codex = buildV3ExplorerCodex([{discovery_id:"tide-drowned-archive"}]);
  assert.equal(codex.total,7);
  assert.equal(codex.discovered,1);
  assert.equal(codex.entries.find(item=>item.id==="tide-drowned-archive").discovered,true);
  assert.equal(codex.entries.find(item=>item.id==="aether-silent-observatory").discovered,false);
});

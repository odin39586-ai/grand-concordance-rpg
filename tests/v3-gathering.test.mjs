import test from "node:test";
import assert from "node:assert/strict";
import { getV3GatheringNodes, getV3GatheringToolTypes, getV3MaterialGrade, validateV3Harvest, getV3ToolUpgradeCost, getV3ToolRepairCost, getV3NodeEcologyState } from "../worker/src/v3-gathering.js";

test("gathering exposes distinct tool categories", () => {
  assert.deepEqual(getV3GatheringToolTypes().map(tool => tool.id).sort(), ["axe", "pickaxe", "shovel", "sickle", "skinning-knife"]);
});

test("node catalogue is filtered by realm", () => {
  assert.ok(getV3GatheringNodes("aether").every(node => node.realm === "aether"));
  assert.equal(getV3GatheringNodes("unknown").length, 0);
});

test("tool rarity caps material grade while node quality remains authoritative", () => {
  assert.equal(getV3MaterialGrade(1, "common"), "common");
  assert.equal(getV3MaterialGrade(2, "rare"), "uncommon");
  assert.equal(getV3MaterialGrade(7, "special"), "special");
  assert.equal(getV3MaterialGrade(7, "common"), "common");
});

test("harvest validation rejects wrong tool, insufficient rarity, wrong realm and broken tools", () => {
  const node = getV3GatheringNodes("pyra")[0];
  assert.equal(validateV3Harvest({ node, tool: { tool_type: "axe", rarity: 5, durability: 5 }, currentRealm: "pyra", requestId: "harvest_request_001" }).ok, false);
  assert.equal(validateV3Harvest({ node, tool: { tool_type: "pickaxe", rarity: 1, durability: 5 }, currentRealm: "pyra", requestId: "harvest_request_002" }).ok, false);
  assert.equal(validateV3Harvest({ node, tool: { tool_type: "pickaxe", rarity: 3, durability: 0 }, currentRealm: "pyra", requestId: "harvest_request_003" }).ok, false);
  assert.equal(validateV3Harvest({ node, tool: { tool_type: "pickaxe", rarity: 3, durability: 5 }, currentRealm: "aether", requestId: "harvest_request_004" }).ok, false);
});

test("valid tool can harvest matching node", () => {
  const node = getV3GatheringNodes("aether")[0];
  const result = validateV3Harvest({ node, tool: { id: "axe", tool_type: "axe", rarity: 1, durability: 10 }, currentRealm: "aether", requestId: "harvest_request_005" });
  assert.equal(result.ok, true);
  assert.equal(result.grade, "common");
});

test("harvest request identifiers must be unique-format opaque IDs", () => {
  const node = getV3GatheringNodes("aether")[0];
  const result = validateV3Harvest({ node, tool: { tool_type: "axe", rarity: 1, durability: 5 }, currentRealm: "aether", requestId: "short" });
  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
});

test("top-tier tools unlock supreme and special resource grades", () => {
  const supremeNode = getV3GatheringNodes("pyra").find(node => node.id === "pyra-crownfire-ore");
  const specialNode = getV3GatheringNodes("frost").find(node => node.id === "frost-worldroot-heartwood");
  assert.equal(validateV3Harvest({ node: supremeNode, tool: { tool_type: "pickaxe", rarity: 6, durability: 10 }, currentRealm: "pyra", requestId: "supreme_harvest_001" }).grade, "supreme");
  assert.equal(validateV3Harvest({ node: specialNode, tool: { tool_type: "axe", rarity: 7, durability: 10 }, currentRealm: "frost", requestId: "special_harvest_001" }).grade, "special");
});


test("gathering catalogue supplies every material grade required by the eight profession recipes",async()=>{
 const {getV3CraftingRecipes}=await import("../worker/src/v3-crafting.js");
 const nodes=["aether","verdant","pyra","tide","sky","umbra","frost"].flatMap(realm=>getV3GatheringNodes(realm));
 const available=new Set(nodes.map(node=>node.material+":"+node.grade));
 for(const recipe of getV3CraftingRecipes())for(const material of Object.keys(recipe.inputs))assert.ok(available.has(material),recipe.id+" requires ungatherable "+material);
 assert.ok(nodes.some(node=>node.material==="hide"&&node.tool==="skinning-knife"));
});


test("tool upgrades use the current rarity grade and repairs use the tool's own common material",()=>{
 assert.deepEqual(getV3ToolUpgradeCost(1),[{material:"ore",grade:"common",quantity:3},{material:"crystal",grade:"common",quantity:2}]);
 assert.deepEqual(getV3ToolUpgradeCost(3),[{material:"ore",grade:"rare",quantity:3},{material:"crystal",grade:"rare",quantity:2}]);
 assert.equal(getV3ToolUpgradeCost(7),null);
 assert.deepEqual(getV3ToolRepairCost("skinning-knife"),[{material:"hide",grade:"common",quantity:1}]);
 assert.deepEqual(getV3ToolRepairCost("pickaxe"),[{material:"ore",grade:"common",quantity:1}]);
});

test("expanded gathering routes cover all Seven Realms and rare-to-special material tiers", () => {
  const realms = ["aether","verdant","pyra","tide","sky","umbra","frost"];
  const all = realms.flatMap(realm => getV3GatheringNodes(realm));
  assert.ok(all.length >= 40);
  for (const realm of realms) assert.ok(all.some(node => node.realm === realm), "Missing gathering route in " + realm);
  for (const rarity of [2,3,4,5,6,7]) assert.ok(all.some(node => node.minimumRarity === rarity), "Missing " + rarity + "-star route");
  assert.ok(all.some(node => node.tool === "skinning-knife"));
});

test("shared node ecology regenerates gradually and never exceeds its capacity", () => {
  const node = getV3GatheringNodes("aether")[0];
  const row = { stock: 2, max_stock: 10, regen_interval_ms: 300000, updated_at: 1000000 };
  assert.equal(getV3NodeEcologyState(node,row,1000000).stock,2);
  assert.equal(getV3NodeEcologyState(node,row,1300000).stock,3);
  assert.equal(getV3NodeEcologyState(node,row,1000000+20*300000).stock,10);
  assert.equal(getV3NodeEcologyState(node,row,1300000).nextRegenAt,1600000);
});

test("Umbral epic hide has a matching rank-four gathering source for frontier leatherworking",()=>{
  const node=getV3GatheringNodes("umbra").find(item=>item.id==="umbra-gloamwyrd-epic-hide");
  assert.ok(node);
  assert.equal(node.material,"hide");
  assert.equal(node.grade,"epic");
  assert.equal(node.minimumRarity,4);
});

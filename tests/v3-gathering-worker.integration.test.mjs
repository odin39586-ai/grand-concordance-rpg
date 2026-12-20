import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.V3_WORKER_URL || "http://127.0.0.1:8787";
const unique = "v3gather" + Date.now().toString(36);
const email = unique + "@example.test";
const password = "GatheringIntegrationPassword!42";
let token = "";

async function api(path, {method="GET",body,auth=true}={}) {
  const headers = {"content-type":"application/json"};
  if (auth && token) headers.authorization = "Bearer " + token;
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const data = await response.json().catch(()=>({}));
  return {status:response.status,data};
}

test("Version 3 gathering supports five starter tools, shared ecology, cooldowns and tool progression", async () => {
  const registered = await api("/api/register",{method:"POST",auth:false,body:{username:unique,email,password}});
  assert.equal(registered.status,201);
  token = registered.data.token;
  assert.ok(token);

  const initial = await api("/api/v3/gathering/state");
  assert.equal(initial.status,200);
  for (const type of ["axe","pickaxe","shovel","sickle","skinning-knife"]) {
    assert.ok(initial.data.tools.some(tool=>tool.tool_type===type), "Missing starter tool: "+type);
  }
  assert.ok(initial.data.nodes.length >= 10);
  assert.ok(initial.data.nodes.every(node=>node.ecology && node.ecology.maxStock===10));

  const pickaxe = initial.data.tools.find(tool=>tool.tool_type==="pickaxe");
  const axe = initial.data.tools.find(tool=>tool.tool_type==="axe");
  const harvests = [
    ["aether-dawnmeadow-ore",pickaxe.id,"phase7gatherore001"],
    ["aether-eastfield-ore",pickaxe.id,"phase7gathereastore1"],
    ["aether-clearcrystal",pickaxe.id,"phase7gathercrystal1"],
    ["aether-crownwatch-pine",axe.id,"phase7gatherwood0001"]
  ];
  for (const [nodeId,toolId,requestId] of harvests) {
    const result = await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId,toolId,requestId}});
    assert.equal(result.status,200,nodeId+" should harvest successfully");
  }

  const replay = await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId:"aether-crownwatch-pine",toolId:axe.id,requestId:"phase7gatherwood0001"}});
  assert.equal(replay.status,200,"The same request ID should return its saved result");
  const beforeCooldown = await api("/api/v3/gathering/state");
  const stockBeforeCooldown = beforeCooldown.data.nodes.find(node=>node.id==="aether-crownwatch-pine").ecology.stock;
  const cooldown = await api("/api/v3/gathering/harvest",{method:"POST",body:{nodeId:"aether-crownwatch-pine",toolId:axe.id,requestId:"phase7gatherwood0002"}});
  assert.equal(cooldown.status,409,"A different request must respect the per-player node cooldown");
  const afterCooldown = await api("/api/v3/gathering/state");
  assert.equal(afterCooldown.data.nodes.find(node=>node.id==="aether-crownwatch-pine").ecology.stock,stockBeforeCooldown,"A rejected cooldown attempt must not consume shared node stock");

  const upgraded = await api("/api/v3/gathering/tools/upgrade",{method:"POST",body:{toolId:pickaxe.id,requestId:"phase7upgrade0001"}});
  assert.equal(upgraded.status,201);
  assert.equal(upgraded.data.rarity,2);
  const upgradeReplay = await api("/api/v3/gathering/tools/upgrade",{method:"POST",body:{toolId:pickaxe.id,requestId:"phase7upgrade0001"}});
  assert.equal(upgradeReplay.status,200);
  assert.equal(upgradeReplay.data.rarity,2,"An upgrade replay must not upgrade twice");

  const repaired = await api("/api/v3/gathering/tools/repair",{method:"POST",body:{toolId:pickaxe.id,requestId:"phase7repair00001"}});
  assert.equal(repaired.status,201);
  assert.equal(repaired.data.durability,repaired.data.maxDurability);

  const refreshed = await api("/api/v3/gathering/state");
  const persistedPickaxe = refreshed.data.tools.find(tool=>tool.id===pickaxe.id);
  assert.equal(persistedPickaxe.rarity,2);
  assert.equal(persistedPickaxe.durability,persistedPickaxe.max_durability);
});

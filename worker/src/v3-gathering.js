const TOOL_TYPES = Object.freeze({
  axe: { label: "Axe", materials: ["wood"] },
  pickaxe: { label: "Pickaxe", materials: ["ore", "stone", "crystal"] },
  shovel: { label: "Shovel", materials: ["earth", "root"] },
  sickle: { label: "Sickle", materials: ["herb", "fibre"] },
  "skinning-knife": { label: "Skinning Knife", materials: ["hide"] }
});

const NODES = Object.freeze([
  { id: "aether-crownwatch-pine", realm: "aether", name: "Crownwatch Pine", tool: "axe", material: "wood", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 60000 },
  { id: "aether-dawnmeadow-ore", realm: "aether", name: "Dawnmeadow Iron Vein", tool: "pickaxe", material: "ore", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-archive-stone", realm: "aether", name: "Archive Foundation Stone", tool: "pickaxe", material: "stone", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-resonance-well", realm: "aether", name: "Resonance Spring", tool: "pickaxe", material: "realm-essence", grade: "common", minimumRarity: 1, amount: 1, cooldownMs: 120000 },
  { id: "aether-eastfield-ore", realm: "aether", name: "Eastfield Iron Vein", tool: "pickaxe", material: "ore", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-westfield-ore", realm: "aether", name: "Westfield Iron Vein", tool: "pickaxe", material: "ore", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-clearcrystal", realm: "aether", name: "Clearcrystal Shards", tool: "pickaxe", material: "crystal", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-southfield-ore", realm: "aether", name: "Southfield Iron Vein", tool: "pickaxe", material: "ore", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-eastfield-pine", realm: "aether", name: "Eastfield Pine", tool: "axe", material: "wood", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 60000 },
  { id: "aether-iron-shelf", realm: "aether", name: "Lower Iron Shelf", tool: "pickaxe", material: "ore", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 150000 },
  { id: "aether-mooncrystal", realm: "aether", name: "Mooncrystal Shards", tool: "pickaxe", material: "crystal", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "aether-mooncrystal-bed", realm: "aether", name: "Mooncrystal Bed", tool: "pickaxe", material: "crystal", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "verdant-whisperleaf-herbs", realm: "verdant", name: "Whisperleaf Herbs", tool: "sickle", material: "herb", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 60000 },
  { id: "verdant-elderroot", realm: "verdant", name: "Elderroot Patch", tool: "shovel", material: "root", grade: "uncommon", minimumRarity: 2, amount: 1, cooldownMs: 180000 },
  { id: "verdant-tenderroot", realm: "verdant", name: "Tenderroot Beds", tool: "shovel", material: "root", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "verdant-moonbloom-herb", realm: "verdant", name: "Moonbloom Terrace", tool: "sickle", material: "herb", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "verdant-silkgrass", realm: "verdant", name: "Silkgrass Meadow", tool: "sickle", material: "fibre", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 90000 },
  { id: "tide-sailweave-reeds", realm: "tide", name: "Sailweave Reeds", tool: "sickle", material: "fibre", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "umbra-wyrdscale-molt", realm: "umbra", name: "Wyrdscale Molt", tool: "skinning-knife", material: "hide", grade: "common", minimumRarity: 1, amount: 2, cooldownMs: 180000 },
  { id: "umbra-gloamwyrd-epic-hide", realm: "umbra", name: "Gloamwyrd Elder Molting Grounds", tool: "skinning-knife", material: "hide", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "pyra-emberglass-crystal", realm: "pyra", name: "Emberglass Crystal Seam", tool: "pickaxe", material: "crystal", grade: "rare", minimumRarity: 3, amount: 1, cooldownMs: 300000 },
  { id: "tide-saltwind-driftwood", realm: "tide", name: "Saltwind Driftwood", tool: "axe", material: "wood", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "sky-thunderstep-ore", realm: "sky", name: "Thunderstep Storm-Iron", tool: "pickaxe", material: "ore", grade: "rare", minimumRarity: 3, amount: 1, cooldownMs: 300000 },
  { id: "umbra-gloamwood-bark", realm: "umbra", name: "Gloamwood Bark", tool: "axe", material: "wood", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "frost-shiverdeep-crystal", realm: "frost", name: "Shiverdeep Crystal", tool: "pickaxe", material: "crystal", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "umbra-nightglass-ore", realm: "umbra", name: "Nightglass Ore", tool: "pickaxe", material: "ore", grade: "epic", minimumRarity: 4, amount: 2, cooldownMs: 600000 },
  { id: "umbra-starcrystal", realm: "umbra", name: "Starfall Crystal", tool: "pickaxe", material: "crystal", grade: "legendary", minimumRarity: 5, amount: 2, cooldownMs: 900000 },
  { id: "frost-ancient-ore", realm: "frost", name: "Ancient Frost-Iron", tool: "pickaxe", material: "ore", grade: "legendary", minimumRarity: 5, amount: 2, cooldownMs: 900000 },
  { id: "sky-celestial-crystal", realm: "sky", name: "Celestial Crystal", tool: "pickaxe", material: "crystal", grade: "supreme", minimumRarity: 6, amount: 2, cooldownMs: 1200000 },
  { id: "pyra-crownfire-ore", realm: "pyra", name: "Crownfire Ore", tool: "pickaxe", material: "ore", grade: "supreme", minimumRarity: 6, amount: 2, cooldownMs: 1800000 },
  { id: "frost-worldroot-heartwood", realm: "frost", name: "Worldroot Heartwood", tool: "axe", material: "wood", grade: "special", minimumRarity: 7, amount: 1, cooldownMs: 3600000 },
  { id: "aether-sunsteel-ore", realm: "aether", name: "Sunsteel Vein", tool: "pickaxe", material: "ore", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "aether-heartwood-grove", realm: "aether", name: "Heartwood Grove", tool: "axe", material: "wood", grade: "uncommon", minimumRarity: 2, amount: 2, cooldownMs: 180000 },
  { id: "verdant-elderheartwood", realm: "verdant", name: "Elderheart Canopy", tool: "axe", material: "wood", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "verdant-deepmoon-root", realm: "verdant", name: "Deepmoon Root Hollow", tool: "shovel", material: "root", grade: "rare", minimumRarity: 3, amount: 2, cooldownMs: 300000 },
  { id: "pyra-obsidian-seam", realm: "pyra", name: "Obsidian Crown Seam", tool: "pickaxe", material: "ore", grade: "rare", minimumRarity: 3, amount: 2, cooldownMs: 300000 },
  { id: "pyra-cinderbark-wood", realm: "pyra", name: "Cinderbark Thicket", tool: "axe", material: "wood", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "tide-abyssal-wyrdhides", realm: "tide", name: "Abyssal Wyrd Molting Grounds", tool: "skinning-knife", material: "hide", grade: "rare", minimumRarity: 3, amount: 2, cooldownMs: 300000 },
  { id: "tide-pearlglass-bed", realm: "tide", name: "Pearlglass Bed", tool: "pickaxe", material: "crystal", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "sky-cloudiron-ridge", realm: "sky", name: "Cloudiron Ridge", tool: "pickaxe", material: "ore", grade: "epic", minimumRarity: 4, amount: 1, cooldownMs: 600000 },
  { id: "sky-tempest-hide", realm: "sky", name: "Tempest Drake Molt", tool: "skinning-knife", material: "hide", grade: "legendary", minimumRarity: 5, amount: 1, cooldownMs: 900000 },
  { id: "umbra-voidroot-hollow", realm: "umbra", name: "Voidroot Hollow", tool: "shovel", material: "root", grade: "legendary", minimumRarity: 5, amount: 1, cooldownMs: 900000 },
  { id: "umbra-nightbloom-terrace", realm: "umbra", name: "Nightbloom Terrace", tool: "sickle", material: "herb", grade: "supreme", minimumRarity: 6, amount: 1, cooldownMs: 1200000 },
  { id: "frost-glacierroot-cavern", realm: "frost", name: "Glacierroot Cavern", tool: "shovel", material: "root", grade: "supreme", minimumRarity: 6, amount: 1, cooldownMs: 1200000 },
  { id: "frost-aurora-crystal-spire", realm: "frost", name: "Aurora Crystal Spire", tool: "pickaxe", material: "crystal", grade: "special", minimumRarity: 7, amount: 1, cooldownMs: 1800000 }
]);

const GRADE_BY_RARITY = Object.freeze([
  "common", "uncommon", "rare", "epic", "legendary", "supreme", "special"
]);

const REPAIR_MATERIAL=Object.freeze({axe:"wood",pickaxe:"ore",shovel:"stone",sickle:"fibre","skinning-knife":"hide"});
export function getV3ToolUpgradeCost(rarity){
 const current=Math.max(1,Math.min(7,Math.floor(Number(rarity)||1)));
 if(current>=7)return null;
 const grade=GRADE_BY_RARITY[current-1];
 return [{material:"ore",grade,quantity:3},{material:"crystal",grade,quantity:2}];
}
export function getV3ToolRepairCost(toolType){
 const material=REPAIR_MATERIAL[String(toolType||"")];
 return material?[{material,grade:"common",quantity:1}]:null;
}

export function getV3GatheringToolTypes() {
  return Object.entries(TOOL_TYPES).map(([id, value]) => ({ id, ...value }));
}

export function getV3GatheringNodes(realmId) {
  return NODES.filter(node => node.realm === realmId).map(node => ({
    ...node,
    availableToolRarity: node.minimumRarity,
    requiredTool: TOOL_TYPES[node.tool].label
  }));
}

export function getV3NodeEcologyState(node, ecologyRow, now = Date.now()) {
  const interval = Math.max(1, Number(ecologyRow?.regen_interval_ms) || 300000);
  const maximum = Math.max(1, Number(ecologyRow?.max_stock) || 10);
  const stored = Math.max(0, Number(ecologyRow?.stock) || 0);
  const updatedAt = Math.max(0, Number(ecologyRow?.updated_at) || 0);
  const elapsedIntervals = Math.max(0, Math.floor((now - updatedAt) / interval));
  const stock = Math.min(maximum, stored + elapsedIntervals);
  const nextRegenAt = stock >= maximum ? null : updatedAt + (elapsedIntervals + 1) * interval;
  return { nodeId: node.id, stock, maxStock: maximum, regenIntervalMs: interval, nextRegenAt };
}

export function getV3MaterialGrade(toolRarity, nodeGrade) {
  const rarity = Math.max(1, Math.min(7, Math.floor(Number(toolRarity) || 1)));
  const ceiling = GRADE_BY_RARITY[rarity - 1];
  const gradeIndex = GRADE_BY_RARITY.indexOf(nodeGrade);
  return GRADE_BY_RARITY[Math.min(gradeIndex < 0 ? 0 : gradeIndex, GRADE_BY_RARITY.indexOf(ceiling))];
}

export function validateV3Harvest({ node, tool, currentRealm, requestId }) {
  if (!node) return { ok: false, status: 404, error: "That resource location does not exist." };
  if (!tool || !TOOL_TYPES[tool.tool_type]) return { ok: false, status: 409, error: "You do not own the required gathering tool." };
  if (tool.tool_type !== node.tool) return { ok: false, status: 409, error: "This resource requires a " + TOOL_TYPES[node.tool].label + "." };
  if (Number(tool.rarity) < node.minimumRarity) return { ok: false, status: 403, error: "This resource requires at least a " + node.minimumRarity + "-star " + TOOL_TYPES[node.tool].label + "." };
  if (Number(tool.durability) < 1) return { ok: false, status: 409, error: "This tool needs repair before it can be used." };
  if (currentRealm !== node.realm) return { ok: false, status: 403, error: "Travel to the resource's realm before gathering it." };
  if (typeof requestId !== "string" || !/^[A-Za-z0-9_-]{12,80}$/.test(requestId)) return { ok: false, status: 400, error: "A valid unique harvest request ID is required." };
  return { ok: true, grade: getV3MaterialGrade(tool.rarity, node.grade) };
}

export function getV3GatheringNode(nodeId) {
  return NODES.find(node => node.id === nodeId) || null;
}

export async function handleV3Gathering(request, env, url, user, headers) {
  if (url.pathname === "/api/v3/gathering/state" && request.method === "GET") {
    const now = Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO v3_gathering_tools(id,user_id,tool_type,rarity,durability,max_durability,created_at) VALUES(?,?,'axe',1,100,100,?), (?,?,'pickaxe',1,100,100,?), (?,?,'shovel',1,100,100,?), (?,?,'sickle',1,100,100,?), (?,?,'skinning-knife',1,100,100,?)")
      .bind(user.id + ":starter-axe", user.id, now, user.id + ":starter-pickaxe", user.id, now, user.id + ":starter-shovel", user.id, now, user.id + ":starter-sickle", user.id, now, user.id + ":starter-skinning-knife", user.id, now).run();
    const tools = await env.DB.prepare("SELECT id,tool_type,rarity,durability,max_durability FROM v3_gathering_tools WHERE user_id=? ORDER BY tool_type,rarity DESC").bind(user.id).all();
    const realm = await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(user.id).first();
    const materials = await env.DB.prepare("SELECT material_id,grade,quantity FROM v3_gathering_materials WHERE user_id=? AND quantity>0 ORDER BY material_id,grade").bind(user.id).all();
    const ecology = await env.DB.prepare("SELECT node_id,stock,max_stock,regen_interval_ms,updated_at FROM v3_gathering_node_ecology").all();
    const ecologyByNode = new Map((ecology.results || []).map(row => [row.node_id, row]));
    const nodes = getV3GatheringNodes(realm?.realm_id || "aether").map(node => ({
      ...node,
      ecology: getV3NodeEcologyState(node, ecologyByNode.get(node.id), now)
    }));
    return new Response(JSON.stringify({ ok: true, realmId: realm?.realm_id || "aether", tools: (tools.results || []).map(tool=>({...tool,upgradeCost:getV3ToolUpgradeCost(tool.rarity),repairCost:getV3ToolRepairCost(tool.tool_type)})), nodes, materials: materials.results || [] }), { status: 200, headers });
  }

  if ((url.pathname === "/api/v3/gathering/tools/upgrade" || url.pathname === "/api/v3/gathering/tools/repair") && request.method === "POST") {
    const operation=url.pathname.endsWith("/upgrade")?"upgrade":"repair";
    const body=await request.json().catch(()=>({}));
    const toolId=String(body?.toolId||""),requestId=String(body?.requestId||"");
    if(!toolId||!/^[A-Za-z0-9_-]{12,80}$/.test(requestId))return new Response(JSON.stringify({error:"A valid tool and unique request ID are required."}),{status:400,headers});
    const prior=await env.DB.prepare("SELECT result_json FROM v3_gathering_tool_operations WHERE user_id=? AND request_id=?").bind(user.id,requestId).first();
    if(prior)return new Response(prior.result_json,{status:200,headers});
    const tool=await env.DB.prepare("SELECT id,tool_type,rarity,durability,max_durability FROM v3_gathering_tools WHERE user_id=? AND id=?").bind(user.id,toolId).first();
    if(!tool)return new Response(JSON.stringify({error:"That tool is not in your inventory."}),{status:404,headers});
    let cost,updateSql,updateArgs,result;
    const rarity=Number(tool.rarity)||1,durability=Number(tool.durability)||0,maxDurability=Number(tool.max_durability)||100;
    if(operation==="upgrade"){
      cost=getV3ToolUpgradeCost(rarity);
      if(!cost)return new Response(JSON.stringify({error:"This tool has already reached maximum rarity."}),{status:409,headers});
      if(durability<1)return new Response(JSON.stringify({error:"Repair this tool before upgrading it."}),{status:409,headers});
      updateSql="UPDATE v3_gathering_tools SET rarity=rarity+1,max_durability=max_durability+20,durability=MIN(max_durability+20,durability+20) WHERE user_id=? AND id=? AND rarity=? AND durability>0 AND changes()>0";
      updateArgs=[user.id,toolId,rarity];
      result={ok:true,operation,toolId,toolType:tool.tool_type,previousRarity:rarity,rarity:rarity+1,durability:Math.min(maxDurability+20,durability+20),maxDurability:maxDurability+20};
    }else{
      cost=getV3ToolRepairCost(tool.tool_type);
      if(!cost)return new Response(JSON.stringify({error:"This tool type cannot be repaired."}),{status:409,headers});
      if(durability>=maxDurability)return new Response(JSON.stringify({error:"This tool is already fully repaired."}),{status:409,headers});
      updateSql="UPDATE v3_gathering_tools SET durability=max_durability WHERE user_id=? AND id=? AND durability<max_durability AND changes()>0";
      updateArgs=[user.id,toolId];
      result={ok:true,operation,toolId,toolType:tool.tool_type,rarity,durability:maxDurability,maxDurability};
    }
    const entries=cost.map(item=>({key:item.material+":"+item.grade,quantity:item.quantity}));
    const cases=entries.map(()=> "WHEN material_id=? AND grade=? THEN ?");
    const caseArgs=entries.flatMap(item=>{const [material,grade]=item.key.split(":");return [material,grade,item.quantity]});
    const where=entries.map(()=>"(material_id=? AND grade=? AND quantity>=?)");
    const whereArgs=entries.flatMap(item=>{const [material,grade]=item.key.split(":");return [material,grade,item.quantity]});
    const toolCondition=operation==="upgrade"?"AND EXISTS(SELECT 1 FROM v3_gathering_tools WHERE user_id=? AND id=? AND rarity=? AND durability>0)":"AND EXISTS(SELECT 1 FROM v3_gathering_tools WHERE user_id=? AND id=? AND durability<max_durability)";
    const consumeSql="UPDATE v3_gathering_materials SET quantity=quantity-(CASE "+cases.join(" ")+" ELSE 0 END),updated_at=? WHERE user_id=? AND ("+where.join(" OR ")+") AND (SELECT COUNT(*) FROM v3_gathering_materials WHERE user_id=? AND ("+where.join(" OR ")+"))=? "+toolCondition;
    const consumeArgs=[...caseArgs,Date.now(),user.id,...whereArgs,user.id,...whereArgs,entries.length,user.id,toolId,...(operation==="upgrade"?[rarity]:[])];
    const resultJson=JSON.stringify({...result,requestId,cost,completedAt:Date.now()});
    const batch=await env.DB.batch([
      env.DB.prepare(consumeSql).bind(...consumeArgs),
      env.DB.prepare(updateSql).bind(...updateArgs),
      env.DB.prepare("INSERT INTO v3_gathering_tool_operations(user_id,request_id,tool_id,operation,result_json,created_at) SELECT ?,?,?,?,?,? WHERE changes()=1").bind(user.id,requestId,toolId,operation,resultJson,Date.now())
    ]);
    if(!batch[0]?.meta?.changes||!batch[1]?.meta?.changes||!batch[2]?.meta?.changes)return new Response(JSON.stringify({error:"Required materials are missing or the tool changed. Refresh and try again."}),{status:409,headers});
    return new Response(resultJson,{status:201,headers});
  }

  if (url.pathname === "/api/v3/gathering/harvest" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const node = getV3GatheringNode(String(body.nodeId || ""));
    const requestId = String(body.requestId || "");
    const existing = await env.DB.prepare("SELECT result_json FROM v3_gathering_harvest_requests WHERE user_id=? AND request_id=?").bind(user.id, requestId).first();
    if (existing) return new Response(existing.result_json, { status: 200, headers });
    const tool = await env.DB.prepare("SELECT id,tool_type,rarity,durability,max_durability FROM v3_gathering_tools WHERE user_id=? AND id=?").bind(user.id, String(body.toolId || "")).first();
    const realm = await env.DB.prepare("SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1").bind(user.id).first();
    const validation = validateV3Harvest({ node, tool, currentRealm: realm?.realm_id || "aether", requestId });
    if (!validation.ok) return new Response(JSON.stringify({ error: validation.error }), { status: validation.status, headers });
    const now = Date.now();
    const result = {
      ok: true,
      nodeId: node.id,
      nodeName: node.name,
      material: node.material,
      grade: validation.grade,
      quantity: node.amount,
      toolId: tool.id,
      durabilityRemaining: Number(tool.durability) - 1
    };
    const resultJson = JSON.stringify(result);
    const batch = await env.DB.batch([
      env.DB.prepare("UPDATE v3_gathering_node_ecology SET stock=MIN(max_stock,stock+MAX(0,CAST((?-updated_at)/regen_interval_ms AS INTEGER)))-?,updated_at=updated_at+MAX(0,CAST((?-updated_at)/regen_interval_ms AS INTEGER))*regen_interval_ms WHERE node_id=? AND MIN(max_stock,stock+MAX(0,CAST((?-updated_at)/regen_interval_ms AS INTEGER)))>=? AND NOT EXISTS(SELECT 1 FROM v3_gathering_node_claims WHERE user_id=? AND node_id=? AND harvested_at>?) AND EXISTS(SELECT 1 FROM v3_gathering_tools WHERE user_id=? AND id=? AND durability>0 AND tool_type=? AND rarity>=?)")
        .bind(now, node.amount, now, node.id, now, node.amount, user.id, node.id, now - node.cooldownMs, user.id, tool.id, node.tool, node.minimumRarity),
      env.DB.prepare("INSERT INTO v3_gathering_node_claims(user_id,node_id,harvested_at) SELECT ?,?,? WHERE changes()=1 ON CONFLICT(user_id,node_id) DO UPDATE SET harvested_at=excluded.harvested_at")
        .bind(user.id, node.id, now),
      env.DB.prepare("UPDATE v3_gathering_tools SET durability=durability-1 WHERE user_id=? AND id=? AND durability>0 AND changes()=1").bind(user.id, tool.id),
      env.DB.prepare("INSERT INTO v3_gathering_materials(user_id,material_id,grade,quantity,updated_at) SELECT ?,?,?,?,? WHERE changes()=1 ON CONFLICT(user_id,material_id,grade) DO UPDATE SET quantity=quantity+excluded.quantity,updated_at=excluded.updated_at").bind(user.id, node.material, validation.grade, node.amount, now),
      env.DB.prepare("INSERT INTO v3_gathering_harvest_requests(user_id,request_id,node_id,result_json,created_at) SELECT ?,?,?,?,? WHERE changes()=1").bind(user.id, requestId, node.id, resultJson, now)
    ]);
    if (!batch[0]?.meta?.changes || !batch[1]?.meta?.changes || !batch[2]?.meta?.changes || !batch[3]?.meta?.changes || !batch[4]?.meta?.changes) {
      return new Response(JSON.stringify({ error: "This resource is resting or depleted, your tool needs repair, or the harvest could not be recorded. Shared stock replenishes over time; please refresh and try again." }), { status: 409, headers });
    }
    return new Response(resultJson, { status: 200, headers });
  }
  return null;
}

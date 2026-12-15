import { getV3Discoveries, buildV3ExplorerCodex, validateV3DiscoveryEvidence } from "./v3-exploration.js";

const json = (data, status, headers) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
});
const parse = value => { try { return JSON.parse(value || "{}"); } catch { return {}; } };

async function currentRealmFor(env, userId) {
  const row = await env.DB.prepare(
    "SELECT realm_id FROM v2_realm_exploration WHERE user_id=? AND is_current=1"
  ).bind(userId).first();
  return row?.realm_id || null;
}

export async function handleV3Exploration(request, env, url, user, headers) {
  if (url.pathname !== "/api/v3/exploration") return null;
  if (request.method === "GET") {
    const currentRealm = await currentRealmFor(env, user.id);
    const [rows, identity] = await Promise.all([
      env.DB.prepare(
        "SELECT discovery_id,realm_id,discovered_at,evidence_hash FROM v3_codex_discoveries WHERE user_id=? ORDER BY discovered_at,discovery_id"
      ).bind(user.id).all(),
      env.DB.prepare(
        "SELECT campaign,branch FROM v3_player_identity WHERE user_id=?"
      ).bind(user.id).first()
    ]);
    return json({
      ok: true,
      currentRealm,
      identity: identity || null,
      codex: buildV3ExplorerCodex(rows.results || [])
    }, 200, headers);
  }
  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const discoveryId = String(body?.discoveryId || "");
    const entry = getV3Discoveries().find(item => item.id === discoveryId);
    if (!entry) return json({ error: "Unknown discovery." }, 404, headers);

    const currentRealm = await currentRealmFor(env, user.id);
    const existing = await env.DB.prepare(
      "SELECT discovery_id FROM v3_codex_discoveries WHERE user_id=? AND discovery_id=?"
    ).bind(user.id, discoveryId).first();
    if (existing) return json({ error: "This discovery has already been recorded." }, 409, headers);

    const mission = await env.DB.prepare(
      "SELECT mission_id,claimed_at FROM v2_mission_claims WHERE user_id=? AND mission_id LIKE ? ORDER BY claimed_at DESC LIMIT 1"
    ).bind(user.id, entry.realm + "-%").first();
    const proof = validateV3DiscoveryEvidence({
      discoveryId,
      currentRealm,
      completedMissionIds: mission ? [mission.mission_id] : [],
      alreadyDiscovered: false
    });
    if (!proof.ok) return json({ error: proof.error }, proof.status, headers);

    // A field discovery requires both a current visit and a server-recorded clear
    // of a mission in that realm. No client-provided evidence string is trusted.
    const now = Date.now();
    const evidenceHash = await hashEvidence(user.id, discoveryId, mission.mission_id, mission.claimed_at);
    const claimId = "realm-discovery:" + user.id + ":" + discoveryId;
    const batch = await env.DB.batch([
      env.DB.prepare(
        "INSERT OR IGNORE INTO v3_codex_discoveries(user_id,discovery_id,realm_id,discovered_at,evidence_hash) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM v2_realm_exploration WHERE user_id=? AND realm_id=? AND is_current=1) AND EXISTS(SELECT 1 FROM v2_mission_claims WHERE user_id=? AND mission_id=? AND claimed_at=?)"
      ).bind(user.id, discoveryId, entry.realm, now, evidenceHash, user.id, entry.realm, user.id, mission.mission_id, mission.claimed_at),
      env.DB.prepare(
        "INSERT OR IGNORE INTO v3_skill_wallets(user_id,personal_points,world_points,updated_at) VALUES(?,0,0,?)"
      ).bind(user.id, now),
      env.DB.prepare(
        "INSERT OR IGNORE INTO v3_skill_point_claims(id,user_id,point_pool,milestone,source_id,points,created_at) SELECT ?,?,'world','realmDiscovery',?,1,? WHERE EXISTS(SELECT 1 FROM v3_codex_discoveries WHERE user_id=? AND discovery_id=?)"
      ).bind(claimId, user.id, discoveryId, now, user.id, discoveryId),
      env.DB.prepare(
        "UPDATE v3_skill_wallets SET world_points=world_points+1,updated_at=? WHERE user_id=? AND changes()=1"
      ).bind(now, user.id)
    ]);
    if (!batch[0]?.meta?.changes) {
      return json({ error: "The discovery evidence changed or was already claimed. Refresh your codex." }, 409, headers);
    }
    const wallet = await env.DB.prepare(
      "SELECT personal_points,world_points FROM v3_skill_wallets WHERE user_id=?"
    ).bind(user.id).first();
    return json({
      ok: true,
      discovery: { id: entry.id, realm: entry.realm, type: entry.type, discoveredAt: now },
      worldSkillPointAwarded: Boolean(batch[2]?.meta?.changes),
      skillWallet: wallet ? {
        personalPoints: Number(wallet.personal_points) || 0,
        worldPoints: Number(wallet.world_points) || 0
      } : null
    }, 201, headers);
  }
  return json({ error: "Method not allowed." }, 405, headers);
}

async function hashEvidence(userId, discoveryId, missionId, claimedAt) {
  const bytes = new TextEncoder().encode([userId, discoveryId, missionId, claimedAt].join(":"));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

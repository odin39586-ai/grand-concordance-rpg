import test from "node:test";
import assert from "node:assert/strict";
import { handleV3Exploration } from "../worker/src/v3-exploration-api.js";

function explorationDb({ realm = "aether", missionId = "aether-01" } = {}) {
  const state = { realm, missionId, discoveries: [], claims: [], wallet: null };
  const DB = {
    prepare(sql) {
      let args = [];
      const statement = {
        sql,
        bind(...values) { args = values; return statement; },
        async first() {
          if (sql.includes("SELECT realm_id FROM v2_realm_exploration")) return state.realm ? { realm_id: state.realm } : null;
          if (sql.includes("SELECT discovery_id FROM v3_codex_discoveries WHERE user_id=? AND discovery_id=?")) return state.discoveries.find(row => row.discovery_id === args[1]) || null;
          if (sql.includes("SELECT mission_id,claimed_at FROM v2_mission_claims")) return state.missionId && state.missionId.startsWith(String(args[1]).replace("%","")) ? { mission_id: state.missionId, claimed_at: 123 } : null;
          if (sql.includes("SELECT personal_points,world_points FROM v3_skill_wallets")) return state.wallet;
          if (sql.includes("SELECT campaign,branch FROM v3_player_identity")) return { campaign: "light", branch: "Terrafort Legion" };
          return null;
        },
        async all() {
          if (sql.includes("FROM v3_codex_discoveries")) return { results: state.discoveries };
          return { results: [] };
        }
      };
      return statement;
    },
    async batch(statements) {
      const results = [];
      let changes = 0;
      for (const item of statements) {
        const a = item.sql;
        const v = item.bind ? [] : [];
        // D1 statement arguments are captured by the bound statement below.
        const args = item.__args || [];
        if (a.includes("INSERT OR IGNORE INTO v3_codex_discoveries")) {
          if (state.realm === args[6] && state.missionId === args[8] && !state.discoveries.some(row => row.discovery_id === args[1])) {
            state.discoveries.push({ discovery_id: args[1], realm_id: args[2], discovered_at: args[3], evidence_hash: args[4] });
            changes = 1;
          } else changes = 0;
        } else if (a.includes("INSERT OR IGNORE INTO v3_skill_wallets")) {
          if (!state.wallet) state.wallet = { personal_points: 0, world_points: 0 };
          changes = 0;
        } else if (a.includes("INSERT OR IGNORE INTO v3_skill_point_claims")) {
          if (state.discoveries.some(row => row.discovery_id === args[5]) && !state.claims.includes(args[0])) {
            state.claims.push(args[0]);
            changes = 1;
          } else changes = 0;
        } else if (a.includes("UPDATE v3_skill_wallets SET world_points=world_points+1")) {
          if (changes === 1 && state.wallet) state.wallet.world_points += 1;
          changes = changes === 1 ? 1 : 0;
        }
        results.push({ meta: { changes } });
      }
      return results;
    }
  };
  // Wrap bind so the batch can inspect the exact bound values.
  const originalPrepare = DB.prepare.bind(DB);
  DB.prepare = sql => {
    const statement = originalPrepare(sql);
    const originalBind = statement.bind;
    statement.bind = (...args) => { originalBind(...args); statement.__args = args; return statement; };
    return statement;
  };
  return { DB, state };
}

const headers = {};
const user = { id: "explorer-1" };
const request = (method = "GET", body) => new Request("https://game.test/api/v3/exploration", {
  method,
  headers: { "content-type": "application/json" },
  body: body === undefined ? undefined : JSON.stringify(body)
});

test("exploration API records a verified discovery and grants exactly one world skill point", async () => {
  const { DB, state } = explorationDb();
  const env = { DB };
  const getUrl = new URL("https://game.test/api/v3/exploration");
  const before = await handleV3Exploration(request(), env, getUrl, user, headers);
  const beforeData = await before.json();
  assert.equal(beforeData.codex.total, 7);
  assert.equal(beforeData.codex.discovered, 0);
  const response = await handleV3Exploration(request("POST", { discoveryId: "aether-silent-observatory", proof: "forged" }), env, getUrl, user, headers);
  const data = await response.json();
  assert.equal(response.status, 201);
  assert.equal(data.worldSkillPointAwarded, true);
  assert.equal(data.skillWallet.worldPoints, 1);
  assert.equal(state.discoveries.length, 1);
  const duplicate = await handleV3Exploration(request("POST", { discoveryId: "aether-silent-observatory" }), env, getUrl, user, headers);
  assert.equal(duplicate.status, 409);
  assert.equal(state.wallet.world_points, 1);
});

test("exploration API rejects discoveries outside the current realm or without a realm mission clear", async () => {
  const getUrl = new URL("https://game.test/api/v3/exploration");
  const wrongRealm = explorationDb({ realm: "verdant", missionId: "aether-01" });
  const wrong = await handleV3Exploration(request("POST", { discoveryId: "aether-silent-observatory" }), { DB: wrongRealm.DB }, getUrl, user, headers);
  assert.equal(wrong.status, 403);
  const noMission = explorationDb({ realm: "aether", missionId: null });
  const missing = await handleV3Exploration(request("POST", { discoveryId: "aether-silent-observatory" }), { DB: noMission.DB }, getUrl, user, headers);
  assert.equal(missing.status, 403);
});

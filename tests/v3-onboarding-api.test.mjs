import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { handleV3OnboardingProfile } from "../worker/src/v3-onboarding-api.js";

class D1Statement {
  constructor(db, sql) { this.db = db; this.sql = sql; this.args = []; }
  bind(...args) { this.args = args; return this; }
  async first() { return this.db.prepare(this.sql).get(...this.args) || null; }
  async run() {
    const result = this.db.prepare(this.sql).run(...this.args);
    return { meta: { changes: Number(result.changes) } };
  }
}
class D1Database {
  constructor(db) { this.db = db; }
  prepare(sql) { return new D1Statement(this.db, sql); }
}

test("onboarding profile persists the six-archetype opening in order and rejects tampering", async () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    sqlite.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES ('player-a');");
    sqlite.exec(readFileSync(new URL("../worker/migrations/0066_v3_onboarding_profiles.sql", import.meta.url), "utf8"));
    const env = { DB: new D1Database(sqlite) };
    const user = { id: "player-a" };
    const headers = {};
    const call = async (method, body) => {
      const request = new Request("https://game.test/api/v3/onboarding/profile", {
        method, headers: { "Content-Type": "application/json" },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
      const response = await handleV3OnboardingProfile(request, env, new URL(request.url), user, headers);
      return { status: response.status, data: await response.json() };
    };

    const empty = await call("GET");
    assert.equal(empty.status, 200);
    assert.equal(empty.data.profile, null);

    const skipped = await call("POST", {
      step: "starter-companion",
      data: { type: "dog", name: "Pip", specialty: "Power", primaryColor: "#3475bd" }
    });
    assert.equal(skipped.status, 409);

    const main = await call("POST", {
      step: "main-character",
      data: { name: "Arielle", archetype: "elven-healer", gender: "female", primaryColor: "#39865d", pattern: "leaf" }
    });
    assert.equal(main.status, 200);
    assert.equal(main.data.profile.mainCharacter.lineage, "Elf");
    assert.equal(main.data.profile.nextStage, "account-banner");

    const banner = await call("POST", {
      step: "account-banner",
      data: { shape: "shield", color: "#3475bd", trimColor: "#e6dfc9" }
    });
    assert.equal(banner.status, 200);
    assert.equal(banner.data.profile.accountBanner.shape, "shield");
    assert.equal(banner.data.profile.nextStage, "starter-companion");

    const companion = await call("POST", {
      step: "starter-companion",
      data: { type: "bird", variant: "raven", name: "Ash", specialty: "Health", primaryColor: "#303641", pattern: "none" }
    });
    assert.equal(companion.status, 200);
    assert.equal(companion.data.profile.starterCompanion.specialtyBonusPercent, 5);
    assert.equal(companion.data.profile.nextStage, "faction-selection");

    const persisted = await call("GET");
    assert.equal(persisted.data.profile.mainCharacter.archetype, "elven-healer");
    assert.equal(persisted.data.profile.accountBanner.shape, "shield");
    assert.equal(persisted.data.profile.starterCompanion.name, "Ash");

    const lateEdit = await call("POST", {
      step: "main-character",
      data: { name: "Changed", archetype: "human-berserker", gender: "male", primaryColor: "#3475bd" }
    });
    assert.equal(lateEdit.status, 409);
  } finally {
    sqlite.close();
  }
});

test("parallel first-character submissions cannot overwrite each other", async () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    sqlite.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY); INSERT INTO users(id) VALUES ('player-race');");
    sqlite.exec(readFileSync(new URL("../worker/migrations/0066_v3_onboarding_profiles.sql", import.meta.url), "utf8"));

    let initialReads = 0;
    let releaseReads;
    const bothReads = new Promise(resolve => { releaseReads = resolve; });
    const DB = {
      prepare(sql) {
        const statement = new D1Statement(sqlite, sql);
        if (sql.includes("SELECT profile_json,stage,created_at,updated_at FROM v3_onboarding_profiles")) {
          const originalFirst = statement.first.bind(statement);
          statement.first = async () => {
            initialReads += 1;
            if (initialReads === 2) releaseReads();
            await bothReads;
            return originalFirst();
          };
        }
        return statement;
      }
    };
    const env = { DB };
    const user = { id: "player-race" };
    const headers = {};
    const submit = name => {
      const request = new Request("https://game.test/api/v3/onboarding/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: "main-character",
          data: { name, archetype: "human-berserker", gender: "male", primaryColor: "#3475bd" }
        })
      });
      return handleV3OnboardingProfile(request, env, new URL(request.url), user, headers);
    };

    const responses = await Promise.all([submit("FirstHero"), submit("SecondHero")]);
    const statuses = responses.map(response => response.status).sort();
    assert.deepEqual(statuses, [200, 409]);

    const saved = sqlite.prepare("SELECT profile_json,stage FROM v3_onboarding_profiles WHERE user_id=?").get("player-race");
    const profile = JSON.parse(saved.profile_json);
    assert.ok(["FirstHero", "SecondHero"].includes(profile.mainCharacter.name));
    assert.equal(saved.stage, "account-banner");
    assert.equal(sqlite.prepare("SELECT COUNT(*) AS count FROM v3_onboarding_profiles WHERE user_id=?").get("player-race").count, 1);
  } finally {
    sqlite.close();
  }
});

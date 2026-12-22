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

test("onboarding profile publishes all 38 archetypes and persists the opening in order", async () => {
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
    assert.equal(empty.data.archetypes.length, 38);
    assert.equal(empty.data.archetypes.filter(item=>item.kind==="Human").length, 5);
    assert.equal(empty.data.archetypes.filter(item=>item.kind==="Elf").length, 3);
    assert.equal(empty.data.archetypes.filter(item=>item.kind==="Magical Creature").length, 30);

    const skipped = await call("POST", {
      step: "starter-companion",
      data: { type: "dog", name: "Pip", specialty: "Power", primaryColor: "#3475bd" }
    });
    assert.equal(skipped.status, 409);

    const main = await call("POST", {
      step: "main-character",
      data: { name: "Arielle", archetype: "aetherwing-dragon", gender: "female", primaryColor: "#39865d", pattern: "leaf" }
    });
    assert.equal(main.status, 200);
    assert.equal(main.data.profile.mainCharacter.lineage, "Magical Creature");
    assert.equal(main.data.profile.mainCharacter.kind, "Magical Creature");
    assert.equal(main.data.profile.mainCharacter.speciesId, "dragon");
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
    assert.equal(persisted.data.profile.mainCharacter.archetype, "aetherwing-dragon");
    assert.equal(persisted.data.profile.accountBanner.shape, "shield");
    assert.equal(persisted.data.profile.starterCompanion.name, "Ash");

    const legacyProfile={...persisted.data.profile,mainCharacter:{...persisted.data.profile.mainCharacter,archetype:"human-berserker"}};
    sqlite.prepare("UPDATE v3_onboarding_profiles SET profile_json=? WHERE user_id=?").run(JSON.stringify(legacyProfile),user.id);
    const normalizedLegacy=await call("GET");
    assert.equal(normalizedLegacy.data.profile.mainCharacter.archetype,"knight");
    assert.equal(normalizedLegacy.data.profile.mainCharacter.variant,"Knight");

    const lateEdit = await call("POST", {
      step: "main-character",
      data: { name: "Changed", archetype: "human-berserker", gender: "male", primaryColor: "#3475bd" }
    });
    assert.equal(lateEdit.status, 409);
  } finally {
    sqlite.close();
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/src/index.js";

function emptyDatabase() {
  return {
    prepare(sql) {
      const statement = {
        sql,
        bind() { return statement; },
        async run() { return { meta: { changes: 0 } }; },
        async first() { return null; },
        async all() { return { results: [] }; }
      };
      return statement;
    }
  };
}

test("competition API routes are registered and require an authenticated account", async () => {
  const paths = [
    "/api/v3/competition/state",
    "/api/v3/competition/queue",
    "/api/v3/competition/territories",
    "/api/v3/competition/tournaments",
    "/api/v3/competition/guild-league"
  ];
  for (const path of paths) {
    const response = await worker.fetch(
      new Request("https://game.test" + path),
      { DB: emptyDatabase(), ASSETS: { fetch: async () => new Response("not found", { status: 404 }) } }
    );
    assert.equal(response.status, 401, path + " must be routed to the authenticated competition handler");
    assert.deepEqual(await response.json(), { error: "Please sign in again." });
  }
});

test("competition API rejects unauthenticated matchmaking actions before processing input", async () => {
  const response = await worker.fetch(
    new Request("https://game.test/api/v3/competition/queue", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "arena", optIn: true })
    }),
    { DB: emptyDatabase(), ASSETS: { fetch: async () => new Response("not found", { status: 404 }) } }
  );
  assert.equal(response.status, 401);
});

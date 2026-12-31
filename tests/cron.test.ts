import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { fakeDatabase } from "./fake-database";

const secret = "cron-secret-cron-secret";
process.env.CRON_SECRET = secret;

const TEXT = 25;
const TIMESTAMP = 1184;

/** Runs the cron at noon with these [user id, last synced] rows. Nobody has a token that works. */
async function runCron(t: TestContext, authorization: string | null, users: [string, string | null][] = []) {
  const logged = t.mock.method(console, "error", () => {});
  const queries = fakeDatabase(t, "2026-12-31T12:00:00Z", ({ query, params }) => {
    if (query.startsWith("select distinct on")) {
      return { rows: users.map(([id, synced]) => [id, `account-${id}`, synced]), types: [TEXT, TEXT, TIMESTAMP] };
    }
    const isClaim = query.startsWith('insert into "integrations"') && query.includes("returning");
    if (isClaim && !params.includes("busy")) return { rows: [["integration"]] };
  });
  const { GET } = await import("@/app/api/cron/sync/route");
  const headers = authorization === null ? undefined : { authorization };
  return { response: await GET(new Request("http://localhost/api/cron/sync", { headers })), queries, logged };
}

test("the cron only runs with its secret", async (t) => {
  for (const authorization of [null, "", secret, "Bearer wrong", `Bearer ${secret}x`]) {
    await t.test(`refuses ${authorization}`, async (t) => {
      const { response, queries } = await runCron(t, authorization);
      assert.equal(response.status, 401);
      assert.equal(queries.length, 0);
    });
  }
});

test("one user failing doesn't stop the rest, and anyone fresh or already syncing is skipped", async (t) => {
  const { response, logged } = await runCron(t, `Bearer ${secret}`, [
    ["fresh", "2026-12-31 08:00:00+00"],
    ["no-token", "2026-12-30 08:00:00+00"],
    ["busy", "2026-12-30 09:00:00+00"],
    ["never", null],
  ]);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { synced: 0, skipped: 2, failed: 2 });
  // The one who never synced goes first, and the missing token is the only thing that went wrong.
  const reason = "Error: No usable GitHub access token stored";
  assert.deepEqual(logged.mock.calls.map((call) => call.arguments), [
    ["Cron sync failed for user never:", reason],
    ["Cron sync failed for user no-token:", reason],
  ]);
});

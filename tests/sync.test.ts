import assert from "node:assert/strict";
import { test } from "node:test";

import { fakeDatabase } from "./fake-database";

const now = "2026-12-31T12:00:00Z";
const claimed = ({ query }: { query: string }) =>
  query.startsWith('insert into "integrations"') && query.includes("returning") ? { rows: [["integration"]] } : undefined;

test("a sync that's already running or just finished never calls GitHub", async (t) => {
  // The claim gives no row back: someone else has it.
  const queries = fakeDatabase(t, now, () => undefined);
  const { syncGitHubUser } = await import("@/lib/sync");
  const result = await syncGitHubUser("me", async () => assert.fail("asked for a GitHub client"));
  assert.equal(result, null);
  assert.equal(queries.length, 1);
});

test("a failed sync is saved as failed, and the caller still hears about it", async (t) => {
  const queries = fakeDatabase(t, now, claimed);
  const { syncGitHubUser } = await import("@/lib/sync");
  const noToken = new Error("No usable GitHub access token stored");
  await assert.rejects(
    syncGitHubUser("me", async () => {
      throw noToken;
    }),
    noToken,
  );
  const last = queries.at(-1);
  assert.match(last?.query ?? "", /^insert into "integrations"/);
  assert.ok(last?.params.includes("error"));
  assert.ok(last?.params.includes("Error: No usable GitHub access token stored"));
});

test("a commit that arrives in two pushes is stored once", async (t) => {
  const queries = fakeDatabase(t, now, ({ query }) =>
    query.startsWith('insert into "projects"') ? { rows: [["project", "7"]] } : undefined,
  );
  const { storeActivity } = await import("@/db/queries/activity");
  const commit = {
    type: "commit" as const,
    title: "a1 subject",
    url: null,
    occurredAt: new Date(now),
    externalId: "a1",
    repo: { externalId: "7", name: "app", fullName: "me/app" },
  };
  await storeActivity("me", [commit, { ...commit }]);
  const insert = queries.find(({ query }) => query.startsWith('insert into "activity_events"'));
  assert.equal(insert?.params.filter((param) => param === "a1").length, 1);
  assert.match(insert?.query ?? "", /on conflict .* do nothing/);
  // Marked as synced last, so a failure before it is never reported as a good sync.
  assert.match(queries.at(-1)?.query ?? "", /^insert into "integrations"/);
});

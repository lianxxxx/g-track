import type { TestContext } from "node:test";

/* Settings for importing server code in a test. Nothing here reaches a real database or GitHub. */
Object.assign(process.env, {
  DATABASE_URL: "postgresql://test:test@db.example.test/test",
  BETTER_AUTH_SECRET: "test-secret-test-secret",
  BETTER_AUTH_URL: "http://localhost:3000",
  GITHUB_CLIENT_ID: "test",
  GITHUB_CLIENT_SECRET: "test",
});

const TEXT = 25;

type Sent = { query: string; params: unknown[] };
/** `types` are Postgres type ids, one per column. Without them every column is text. */
type Answer = { rows: (string | null)[][]; types?: number[] };

/**
 * Clock at `now` and a database that answers each query with `answer`, or with no rows. Import the
 * code under test after calling this. Returns every query sent.
 */
export function fakeDatabase(t: TestContext, now: string, answer: (sent: Sent) => Answer | undefined) {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse(now) });
  const queries: Sent[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string, init: { body: string }) => {
    const sent: Sent = JSON.parse(init.body);
    queries.push(sent);
    const { rows, types } = answer(sent) ?? { rows: [] };
    const fields = (rows[0] ?? []).map((_, index) => ({ name: `column${index}`, dataTypeID: types?.[index] ?? TEXT }));
    return Response.json({ command: "", rowCount: rows.length, rows, fields });
  });
  return queries;
}

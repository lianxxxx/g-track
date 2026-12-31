import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { fakeDatabase } from "./fake-database";

const DATE = 1082;
const INT = 23;

async function badge(t: TestContext, profile: string[] | null, days: [string, string][] = []) {
  const queries = fakeDatabase(t, "2026-12-31T12:00:00Z", ({ query }) => {
    if (query.includes('from "profiles"')) return { rows: profile ? [profile] : [] };
    if (query.includes('from "contribution_days"')) return { rows: days, types: [DATE, INT] };
  });
  const { GET } = await import("@/app/badge/[login]/route");
  const response = await GET(new Request("http://localhost/badge/me"), { params: Promise.resolve({ login: "me" }) });
  return { response, svg: await response.text(), queries };
}

test("a public profile's badge has the total and the streak", async (t) => {
  const { response, svg } = await badge(t, ["user", "me", "Me", ""], [
    ["2026-06-01", "1200"],
    ["2026-12-30", "3"],
    ["2026-12-31", "1"],
  ]);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^image\/svg\+xml/);
  assert.ok(svg.includes("1,204 contributions · 2 day streak"));
});

test("an unknown or private profile gets the grey badge, and no counts are read", async (t) => {
  const { response, svg, queries } = await badge(t, null);
  // 200, so a README shows the badge and not a broken image.
  assert.equal(response.status, 200);
  assert.ok(svg.includes("g-track: private"));
  assert.ok(queries.every(({ query }) => !query.includes("contribution_days")));
  assert.ok(queries.some(({ query }) => query.includes('"is_public" =')));
});

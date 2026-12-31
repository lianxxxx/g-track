import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";

import { Octokit } from "@octokit/rest";

import { fakeDatabase } from "./fake-database";

const DATE = 1082;
const INT = 23;

/** New Year 2027, and a database that holds `days`. */
const atNewYear = (t: TestContext, days: [string, string][] = []) =>
  fakeDatabase(t, "2027-01-01T00:00:00Z", ({ query }) => {
    if (query.startsWith("select") && query.includes('from "contribution_days"')) return { rows: days, types: [DATE, INT] };
    if (query.startsWith('insert into "integrations"') && query.includes("returning")) return { rows: [["integration"]] };
  });

test("a sync in 2027 updates the days it brings and never deletes older ones", async (t) => {
  const queries = atNewYear(t);
  const { syncGitHubUser } = await import("@/lib/sync");
  const contributionDays = [
    { date: "2026-12-31", contributionCount: 9 },
    { date: "2027-01-01", contributionCount: 3 },
  ];
  const answer = (url: string) => {
    if (url.endsWith("/graphql")) {
      const contributionCalendar = { weeks: [{ contributionDays }] };
      return { data: { viewer: { contributionsCollection: { contributionCalendar } } } };
    }
    return url.includes("/events") ? [] : { login: "me" };
  };
  const octokit = new Octokit({
    request: { fetch: async (url: string) => Response.json(answer(url)) },
  });

  const result = await syncGitHubUser("me", async () => octokit);
  assert.equal(result?.days, 2);

  const touching = queries.filter(({ query }) => query.includes('"contribution_days"'));
  assert.equal(touching.length, 1);
  assert.match(
    touching[0].query,
    /^insert into "contribution_days" .* on conflict \("user_id","day"\) do update set "count" = excluded\.count,/,
  );
  assert.ok(touching[0].params.includes("2026-12-31"));
});

test("the stored 2026 opens by default at New Year, and years with no data are refused", async (t) => {
  atNewYear(t, [["2026-01-01", "4"], ["2026-12-31", "6"]]);
  const { getYearWrapped } = await import("@/db/queries/wrapped");

  const wrapped = await getYearWrapped("me");
  assert.equal(wrapped?.year, 2026);
  assert.equal(wrapped?.total, 10);
  assert.deepEqual(wrapped?.years, [2026]);
  assert.equal((await getYearWrapped("me", "2026"))?.total, 10);
  assert.equal(await getYearWrapped("me", "2027"), null);
  assert.equal(await getYearWrapped("me", "2019"), null);
});

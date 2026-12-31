import assert from "node:assert/strict";
import { test } from "node:test";

import { Octokit } from "@octokit/rest";

import { fetchContributionCalendar } from "@/lib/github/contributions";

/** Octokit whose GraphQL answer holds these weeks. Also returns the variables it was asked with. */
function fakeGraphql(weeks: { date: string; contributionCount: number }[][]) {
  const asked: { to: string }[] = [];
  const contributionCalendar = { weeks: weeks.map((contributionDays) => ({ contributionDays })) };
  const octokit = new Octokit({
    request: {
      fetch: async (_url: string, init: { body: string }) => {
        asked.push(JSON.parse(init.body).variables);
        return Response.json({ data: { viewer: { contributionsCollection: { contributionCalendar } } } });
      },
    },
  });
  return { octokit, asked };
}

test("the calendar's weeks become one list of days, zeros included", async () => {
  const { octokit } = fakeGraphql([
    [{ date: "2026-12-26", contributionCount: 0 }],
    [{ date: "2026-12-27", contributionCount: 4 }, { date: "2026-12-28", contributionCount: 1 }],
  ]);
  assert.deepEqual(await fetchContributionCalendar(octokit), [
    { day: "2026-12-26", count: 0 },
    { day: "2026-12-27", count: 4 },
    { day: "2026-12-28", count: 1 },
  ]);
});

test("it asks past UTC now, so a morning in Manila is already in", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-12-31T23:00:00Z") });
  const { octokit, asked } = fakeGraphql([]);
  await fetchContributionCalendar(octokit);
  assert.equal(asked[0].to, "2027-01-01T13:00:00.000Z");
});

test("a day that isn't a date is refused instead of stored", async () => {
  const { octokit } = fakeGraphql([[{ date: "yesterday", contributionCount: 1 }]]);
  await assert.rejects(fetchContributionCalendar(octokit));
});

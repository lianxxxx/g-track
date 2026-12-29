import assert from "node:assert/strict";
import { test } from "node:test";

import { countRepos, parsePeriod, periods, summarizePeriod } from "@/lib/insights";

const now = Date.UTC(2026, 11, 25, 12);
const event = (hoursAgo: number, projectId = "1", projectFullName = "me/app") => ({
  type: "commit" as const,
  occurredAt: new Date(now - hoursAgo * 3_600_000),
  project: projectFullName.split("/")[1],
  projectFullName,
  projectId,
});

test("repos with the same name but different owners stay apart", () => {
  const repos = countRepos([
    event(1),
    event(2, "2", "work/app"),
    event(3, "2", "work/app"),
    event(4, "3", "me/site"),
  ]);
  assert.deepEqual(repos, [
    { id: "2", label: "work/app", count: 2 },
    { id: "1", label: "me/app", count: 1 },
    { id: "3", label: "site", count: 1 },
  ]);
});

test("only events inside the window count", () => {
  const { total } = summarizePeriod(periods[0], [event(1), event(23), event(25)], now);
  assert.equal(total, 2);
});

test("types without events are left out", () => {
  const { byType } = summarizePeriod(periods[1], [event(1), event(2), { ...event(3), type: "review" as const }], now);
  assert.deepEqual(byType, [{ label: "Commits", count: 2 }, { label: "Reviews", count: 1 }]);
  assert.deepEqual(summarizePeriod(periods[1], [], now).byType, []);
});

test("an unknown period falls back to the week", () => {
  assert.equal(parsePeriod("day").key, "day");
  assert.equal(parsePeriod("nope").key, "week");
  assert.equal(parsePeriod(["day", "week"]).key, "week");
  assert.equal(parsePeriod(undefined).key, "week");
});

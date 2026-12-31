import assert from "node:assert/strict";
import { test } from "node:test";

import { countByMonth, currentDay, summarizeContributions } from "@/lib/contribution-stats";

const at = new Date("2026-12-25T23:30:00Z");
const days = (counts: Record<string, number>) =>
  Object.entries(counts).map(([day, count]) => ({ day, count }));

test("no activity at all", () => {
  const stats = summarizeContributions([], at);
  assert.equal(stats.streak, 0);
  assert.equal(stats.longestStreak, 0);
  assert.equal(stats.busiestDay, "None");
  assert.equal(stats.monthTrend.percent, null);
});

test("an empty today doesn't break the streak yet", () => {
  const stats = summarizeContributions(days({ "2026-12-23": 1, "2026-12-24": 2 }), at);
  assert.equal(stats.streak, 2);
});

test("a missed day ends the streak but keeps the longest one", () => {
  const stats = summarizeContributions(
    days({ "2026-12-18": 1, "2026-12-19": 1, "2026-12-20": 1, "2026-12-25": 1 }),
    at,
  );
  assert.equal(stats.streak, 1);
  assert.equal(stats.longestStreak, 3);
});

test("a morning ahead of UTC counts as today", () => {
  const daily = days({ "2026-12-24": 1, "2026-12-25": 1, "2026-12-26": 1 });
  assert.equal(currentDay(daily, at), Date.UTC(2026, 11, 26));
  assert.equal(summarizeContributions(daily, at).streak, 3);
});

test("an empty future day doesn't move today forward", () => {
  assert.equal(currentDay(days({ "2026-12-26": 0 }), at), Date.UTC(2026, 11, 25));
});

test("the month trend compares the same days of last month", () => {
  const { monthTrend } = summarizeContributions(
    days({ "2026-11-10": 4, "2026-11-28": 50, "2026-12-10": 6 }),
    at,
  );
  assert.deepEqual(monthTrend, { percent: 50, up: true, note: "vs Nov, same days" });
});

test("months run from a year back to the current one", () => {
  const months = countByMonth(days({ "2025-12-31": 9, "2026-01-01": 2, "2026-12-25": 3 }), at);
  assert.equal(months.length, 12);
  assert.deepEqual(months[0], { month: "Jan", count: 2 });
  assert.deepEqual(months[11], { month: "Dec", count: 3 });
});

test("a month level with the last one isn't called up 0%", () => {
  const { monthTrend } = summarizeContributions(days({ "2026-11-10": 4, "2026-12-10": 4 }), at);
  assert.deepEqual(monthTrend, { percent: null, up: false, note: "About the same as Nov by this day" });
});

test("a month with nothing to compare against says so instead of dividing by zero", () => {
  const note = (counts: Record<string, number>) => summarizeContributions(days(counts), at).monthTrend.note;
  assert.equal(note({ "2026-12-10": 6 }), "Up from 0 in Nov");
  assert.equal(note({ "2026-11-28": 6 }), "Quiet since Nov");
});

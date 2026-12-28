import assert from "node:assert/strict";
import { test } from "node:test";

import { summarizeYear } from "@/lib/wrapped";
import { dayLevel, filledCells, monthHeights, snakePath, wrappedCards } from "@/lib/wrapped-cards";
import { sampleWrapped } from "@/lib/wrapped-sample";

const now = new Date("2027-01-01T00:00:00Z");
const event = { type: "commit" as const, project: "secret-app", projectFullName: "me/secret-app", projectId: "1" };

test("one fact per card, and the roast is last", () => {
  const wrapped = sampleWrapped(2026);
  const cards = wrappedCards(wrapped);
  assert.deepEqual(
    cards.map(({ id }) => id),
    ["total", "active", "streak", "month", "weekday", "day", "roast"],
  );
  assert.equal(cards.at(-1)?.say, wrapped.roast);
});

test("only the repo card names a repo", () => {
  const days = [{ day: "2026-12-30", count: 2 }];
  const cards = wrappedCards(summarizeYear({ year: 2026, days, events: [event], now }));
  const naming = cards.filter((card) => JSON.stringify(card).includes("secret-app"));
  assert.deepEqual(naming.map(({ id }) => id), ["repo"]);
});

test("a year with nothing in it only gets the roast", () => {
  const cards = wrappedCards(summarizeYear({ year: 2026, days: [], events: [], now }));
  assert.deepEqual(cards.map(({ id }) => id), ["roast"]);
});

test("one of something is not plural", () => {
  const days = [{ day: "2026-12-30", count: 1 }];
  const text = wrappedCards(summarizeYear({ year: 2026, days, events: [], now }))
    .map(({ say, sub }) => `${say} ${sub}`)
    .join(" ");
  assert.doesNotMatch(text, /\b1 (contributions|days)\b/);
});

test("the year has a square for every day, empty ones for days not covered", () => {
  const days = [{ day: "2026-01-02", count: 3 }, { day: "2026-01-03", count: 0 }];
  const { daily } = summarizeYear({ year: 2026, days, events: [], now: new Date("2026-01-03T12:00:00Z") });
  assert.equal(daily.length, 365);
  assert.deepEqual(daily.slice(0, 4), [null, 3, 0, null]);
  assert.equal(summarizeYear({ year: 2028, days: [], events: [], now }).daily.length, 366);
});

test("the streak snake is as long as the streak, until it runs out of card", () => {
  assert.equal(snakePath(1).length, 1);
  assert.equal(snakePath(23).length, 23);
  assert.equal(snakePath(400).length, 44);
  const path = snakePath(44);
  for (let i = 1; i < path.length; i++) {
    const step = Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]);
    assert.equal(step, 1, `gap in the snake at ${i}`);
  }
});

test("the sample reads like a real year", () => {
  const wrapped = sampleWrapped(2026);
  assert.equal(wrapped.isOver, true);
  assert.equal(wrapped.total, wrapped.months.reduce((sum, { count }) => sum + count, 0));
  assert.match(wrapped.roast, /main character/);
});

const year = (counts: Record<string, number>, events: (typeof event)[] = [], at = now) =>
  summarizeYear({ year: 2026, days: Object.entries(counts).map(([day, count]) => ({ day, count })), events, now: at });

test("a tie has no winner", () => {
  // One Sunday in February, one Wednesday in June.
  const tied = year({ "2026-02-01": 1, "2026-06-03": 1 });
  assert.equal(tied.busiestMonth, null);
  assert.equal(tied.busiestWeekday, null);
  const cards = wrappedCards(tied);
  assert.deepEqual(cards.map(({ id }) => id), ["total", "active", "streak", "day", "roast"]);
  assert.doesNotMatch(tied.roast, /Sunday/);
});

test("the other weekdays are only called asleep when they were", () => {
  const sub = (counts: Record<string, number>) =>
    wrappedCards(year(counts)).find(({ id }) => id === "weekday")?.sub;
  assert.equal(sub({ "2026-06-02": 10, "2026-06-03": 2 }), "Everyone else was asleep.");
  assert.equal(sub({ "2026-06-02": 10, "2026-06-03": 9 }), "The other days tried.");
});

test("a streak longer than the snake says so", () => {
  const days = Object.fromEntries(
    Array.from({ length: 60 }, (_, index) => [new Date(Date.UTC(2026, 2, 1 + index)).toISOString().slice(0, 10), 1]),
  );
  assert.equal(wrappedCards(year(days)).find(({ id }) => id === "streak")?.sub, "The snake ran out of card.");
});

test("the heart is only full when every day was active", () => {
  assert.equal(filledCells(40, 1, 365), 1);
  assert.equal(filledCells(40, 361, 365), 39);
  assert.equal(filledCells(40, 365, 365), 40);
});

test("a tiny month still gets a square next to a huge one, an empty one doesn't", () => {
  assert.deepEqual(monthHeights([1000, 1, 0, 500]), [10, 1, 0, 5]);
});

test("a square is solid only on the biggest day", () => {
  const wrapped = year({ "2026-01-01": 1, "2026-01-02": 4, "2026-01-03": 40 });
  assert.deepEqual([0, 1, 40].map((count) => dayLevel(wrapped, count)), [0, 1, 4]);
});

test("early in the year the repo card doesn't claim 90 days", () => {
  const early = summarizeYear({
    year: 2027,
    days: [{ day: "2027-01-01", count: 2 }],
    events: [event],
    now: new Date("2027-01-10T12:00:00Z"),
  });
  assert.equal(wrappedCards(early).find(({ id }) => id === "repo")?.sub, "Your top repo so far this year.");
});

test("a very long repo name is shortened, not the sentence", () => {
  const long = { ...event, project: "a-really-long-repo-name-".repeat(4) };
  const say = wrappedCards(year({ "2026-06-02": 1 }, [long])).find(({ id }) => id === "repo")?.say ?? "";
  assert.ok(say.length <= 58);
  assert.match(say, /… is basically home$/);
});

test("the last card is signed with the GitHub username when there is one", () => {
  const wrapped = year({ "2026-06-02": 1 });
  assert.equal(wrappedCards(wrapped, "sam-dev").at(-1)?.sub, "@sam-dev's 2026 on GitHub");
  assert.equal(wrappedCards(wrapped).at(-1)?.sub, "Your 2026 on GitHub");
});

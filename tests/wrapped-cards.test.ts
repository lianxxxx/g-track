import assert from "node:assert/strict";
import { test } from "node:test";

import { summarizeYear } from "@/lib/wrapped";
import { snakePath, wrappedCards } from "@/lib/wrapped-cards";
import { sampleWrapped } from "@/lib/wrapped-sample";

const now = new Date("2027-01-01T00:00:00Z");
const event = { type: "commit" as const, project: "secret-app", projectFullName: "me/secret-app", projectId: "1" };

test("one fact per card, and the roast is last", () => {
  const wrapped = sampleWrapped(2026);
  const cards = wrappedCards(wrapped);
  assert.deepEqual(
    cards.map(({ id }) => id),
    ["total", "active", "streak", "month", "weekday", "day", "repo", "roast"],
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

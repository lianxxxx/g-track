import assert from "node:assert/strict";
import { test } from "node:test";

import { coverage, eventWindow, pickYear, recapYear, summarizeYear, wrappedYears } from "@/lib/wrapped";

const newYear = new Date("2027-01-01T00:00:00Z");
const DAY_MS = 86_400_000;

/** One row per calendar day, the way a sync stores them, zeros included. */
function calendar(from: string, to: string, count: (day: string) => number) {
  const rows = [];
  for (let ms = Date.parse(from); ms <= Date.parse(to); ms += DAY_MS) {
    const day = new Date(ms).toISOString().slice(0, 10);
    rows.push({ day, count: count(day) });
  }
  return rows;
}

const all2026 = calendar("2026-01-01", "2026-12-31", (day) => (day === "2026-12-31" ? 9 : 1));

test("on January 1, 2027 the full 2026 still shows", () => {
  const wrapped = summarizeYear({ year: 2026, days: all2026, events: [], now: newYear });
  assert.equal(wrapped.total, 373);
  assert.equal(wrapped.activeDays, 365);
  assert.equal(wrapped.daysSoFar, 365);
  assert.equal(wrapped.longestStreak, 365);
  assert.deepEqual(wrapped.topDay, { day: "2026-12-31", count: 9 });
  assert.equal(wrapped.currentMonth, 11);
  assert.equal(wrapped.isOver, true);
});

test("2026 doesn't change as 2027 fills up", () => {
  const days = [...all2026, ...calendar("2027-01-01", "2027-02-10", () => 50)];
  const now = new Date("2027-02-10T12:00:00Z");
  assert.deepEqual(
    summarizeYear({ year: 2026, days, events: [], now }),
    summarizeYear({ year: 2026, days: all2026, events: [], now: newYear }),
  );
  const next = summarizeYear({ year: 2027, days, events: [], now });
  assert.equal(next.total, 41 * 50);
  assert.equal(next.daysSoFar, 41);
  assert.equal(next.isOver, false);
});

test("a morning ahead of UTC already belongs to the new year", () => {
  const days = [...all2026, { day: "2027-01-01", count: 2 }];
  const now = new Date("2026-12-31T23:00:00Z");
  assert.equal(summarizeYear({ year: 2026, days, events: [], now }).isOver, true);
  const next = summarizeYear({ year: 2027, days, events: [], now });
  assert.equal(next.total, 2);
  assert.equal(next.daysSoFar, 1);
});

test("a year g-track only has part of starts at its first stored day", () => {
  const days = [...calendar("2025-12-22", "2025-12-31", () => 1), ...all2026];
  const wrapped = summarizeYear({ year: 2025, days, events: [], now: newYear });
  assert.equal(wrapped.since, "2025-12-22");
  assert.equal(wrapped.daysSoFar, 10);
  assert.equal(summarizeYear({ year: 2026, days, events: [], now: newYear }).since, "2026-01-01");
});

test("a finished year's roast doesn't say it isn't over", () => {
  const days = calendar("2026-01-01", "2026-12-31", (day) => (Number(day.slice(8)) % 3 === 0 ? 1 : 0));
  const during = summarizeYear({ year: 2026, days, events: [], now: new Date("2026-12-30T00:00:00Z") });
  const after = summarizeYear({ year: 2026, days, events: [], now: newYear });
  assert.match(during.roast, /isn't over/);
  assert.doesNotMatch(after.roast, /isn't over/);
});

test("only years with contributions are listed, newest first", () => {
  const days = [
    ...calendar("2025-08-22", "2025-12-31", () => 1),
    ...all2026,
    ...calendar("2027-01-01", "2027-01-05", () => 0),
  ];
  assert.deepEqual(wrappedYears(days, newYear), [2026, 2025]);
  assert.deepEqual(wrappedYears([...days, { day: "2027-01-06", count: 1 }], newYear), [2027, 2026, 2025]);
});

test("a finished year with under 30 days is left out, the current one never is", () => {
  const from = (start: string) => wrappedYears([...calendar(start, "2025-12-31", () => 1), ...all2026], newYear);
  assert.deepEqual(from("2025-12-02"), [2026, 2025]);
  assert.deepEqual(from("2025-12-03"), [2026]);
  assert.deepEqual(wrappedYears([{ day: "2027-01-01", count: 1 }], newYear), [2027]);
  // Ahead of UTC, already in the next year.
  assert.deepEqual(wrappedYears([{ day: "2027-01-01", count: 1 }], new Date("2026-12-31T23:00:00Z")), [2027]);
});

test("last year is the recap through January", () => {
  assert.equal(recapYear(new Date("2026-12-31T23:59:59Z")), 2026);
  assert.equal(recapYear(newYear), 2026);
  assert.equal(recapYear(new Date("2027-01-31T23:59:59Z")), 2026);
  assert.equal(recapYear(new Date("2027-02-01T00:00:00Z")), 2027);
});

test("no year asked for opens the recap year, or the newest one with data", () => {
  const february = new Date("2027-02-01T00:00:00Z");
  assert.equal(pickYear(undefined, [2027, 2026, 2025], newYear), 2026);
  assert.equal(pickYear("2027", [2027, 2026], newYear), 2027);
  assert.equal(pickYear(undefined, [2027, 2026], february), 2027);
  assert.equal(pickYear(undefined, [2026, 2025], february), 2026);
  assert.equal(pickYear(undefined, [2027], newYear), 2027);
  assert.equal(pickYear(undefined, [], newYear), 2027);
});

test("a year with no data is refused", () => {
  assert.equal(pickYear("2026", [2026], newYear), 2026);
  for (const value of ["2027", "2019", "", "abc", "2026.0", " 2026", ["2026", "2025"]]) {
    assert.equal(pickYear(value, [2026], newYear), null, JSON.stringify(value));
  }
});

test("events cover 90 days, and stay inside the year", () => {
  const iso = (year: number, now: string) => {
    const { from, to } = eventWindow(year, new Date(now));
    return [from.toISOString(), to.toISOString()];
  };
  assert.deepEqual(iso(2026, "2027-03-01T00:00:00Z"), ["2026-10-03T00:00:00.000Z", "2027-01-01T00:00:00.000Z"]);
  assert.deepEqual(iso(2027, "2027-01-02T00:00:00Z"), ["2027-01-01T00:00:00.000Z", "2027-01-02T00:00:00.000Z"]);
});

test("the days covered are said plainly", () => {
  assert.equal(coverage({ year: 2026, since: "2026-01-01", isOver: false }), "since January 1");
  assert.equal(coverage({ year: 2026, since: "2026-01-01", isOver: true }), "in 2026");
  assert.equal(coverage({ year: 2025, since: "2025-08-22", isOver: true }), "from August 22 to December 31");
  assert.equal(coverage({ year: 2027, since: "2027-03-02", isOver: false }), "since March 2");
});

test("a partial year's roast only speaks for the days it has", () => {
  const days = calendar("2025-12-22", "2025-12-31", (day) => (day === "2025-12-23" ? 1 : 0));
  const { roast } = summarizeYear({ year: 2025, days, events: [], now: newYear });
  assert.match(roast, /^Showed up 1 day out of 10\./);
});

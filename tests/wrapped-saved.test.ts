import assert from "node:assert/strict";
import { test } from "node:test";

import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import { wrappedPoster } from "@/components/wrapped-poster";
import { jpegToPdf } from "@/lib/pdf";
import { summarizeYear } from "@/lib/wrapped";
import { savedName, savedWrapped } from "@/lib/wrapped-saved";

const now = new Date("2027-01-01T00:00:00Z");
const repo = (name: string, projectId: string) => ({ project: name, projectFullName: `acme-corp/${name}`, projectId });
const events: Parameters<typeof summarizeYear>[0]["events"] = [
  { type: "commit", ...repo("secret-client-app", "1") },
  { type: "commit", ...repo("hidden-side-project", "2") },
  // Same name, other owner: these two show up with their full names.
  { type: "review", ...repo("payroll", "3") },
  { type: "review", ...repo("payroll", "4"), projectFullName: "other-org/payroll" },
];
const wrapped = summarizeYear({
  year: 2026,
  days: [
    { day: "2026-01-01", count: 2 },
    { day: "2026-10-05", count: 30 },
    { day: "2026-10-06", count: 7 },
  ],
  events,
  now,
});

/** Days in a row from a date, all with the same count. */
const run = (from: string, length: number, count = 1) =>
  Array.from({ length }, (_, index) => ({
    day: new Date(Date.parse(from) + index * 86_400_000).toISOString().slice(0, 10),
    count,
  }));

test("saved files never contain a repo name, whichever roast they get", () => {
  const every = (step: number, count: number) => run("2026-01-01", 365).filter((_, i) => i % step === 0).map((d) => ({ ...d, count }));
  const pr = { type: "pr_opened" as const, ...repo("secret-client-app", "1") };
  const review = events[2];
  const years = [
    wrapped,
    summarizeYear({ year: 2026, days: run("2026-01-01", 40), events, now }),
    summarizeYear({ year: 2026, days: [{ day: "2026-10-04", count: 5 }], events, now }),
    summarizeYear({ year: 2026, days: run("2026-10-05", 2, 3), events: [review], now }),
    summarizeYear({ year: 2026, days: [...run("2026-01-01", 365)].filter((_, i) => i % 7 !== 3), events: [...events, pr, pr], now }),
    summarizeYear({ year: 2026, days: run("2026-10-05", 2, 3), events: [events[0], pr], now }),
    summarizeYear({ year: 2026, days: every(3, 2), events: [events[0], pr], now }),
    summarizeYear({ year: 2026, days: [], events, now }),
  ];
  // Every line roastFor can say, so a new one with a repo name in it can't slip through.
  assert.equal(new Set(years.map(({ roast }) => roast.replace(/\d+/g, "").slice(0, 12))).size, 8);
  for (const year of years) {
    assert.ok(year.topRepos.length > 0);
    const saved = savedWrapped(year);
    const output = (JSON.stringify(saved) + renderToStaticMarkup(wrappedPoster({ name: "Sam", login: "sam-dev" }, saved))).toLowerCase();
    for (const name of ["secret-client-app", "hidden-side-project", "payroll", "acme-corp", "other-org"]) {
      assert.ok(!output.includes(name), `${name} is in the saved file with "${year.roast}"`);
    }
  }
});

test("a name the font can't draw is left out, never sent out for another font", () => {
  assert.equal(savedName(" Zoë Peña "), "Zoë Peña");
  for (const name of ["山田 太郎", "Sam 🎉", "Łukasz", "", "  "]) assert.equal(savedName(name), "");
});

test("the busiest weekday isn't called most of the year, and one day isn't a streak", () => {
  const { facts } = savedWrapped(summarizeYear({ year: 2026, days: [{ day: "2026-01-01", count: 0 }, { day: "2026-06-02", count: 4 }], events: [], now }));
  assert.deepEqual(facts, ["4 contributions in 2026", "4 on June 2 alone", "Busiest on Tuesdays"]);
});

test("month counts too wide for their column are shortened", () => {
  const html = renderToStaticMarkup(
    wrappedPoster({ name: "Sam", login: "sam-dev" }, savedWrapped(summarizeYear({ year: 2026, days: [{ day: "2026-06-02", count: 29_400 }, { day: "2026-07-02", count: 9_999 }], events: [], now }))),
  );
  assert.ok(html.includes(">29K<") && html.includes(">9,999<"));
});

test("the saved picture has the year, the facts, all twelve months and the roast", () => {
  const html = renderToStaticMarkup(wrappedPoster({ name: "Sam", login: "sam-dev" }, savedWrapped(wrapped))).replaceAll("&#x27;", "'");
  for (const text of ["Sam", "@sam-dev", "2026", "39 contributions in 2026", "2 days in a row", wrapped.roast]) {
    assert.ok(html.includes(text), `missing: ${text}`);
  }
  for (const { month } of wrapped.months) assert.ok(html.includes(`>${month}<`), `missing: ${month}`);
});

test("the PDF is one page holding the JPEG, with offsets that point at its objects", async () => {
  const jpeg = await sharp({ create: { width: 1080, height: 1920, channels: 3, background: "#060a08" } })
    .jpeg()
    .toBuffer();
  const pdf = jpegToPdf(jpeg, { width: 1080, height: 1920 });
  const text = pdf.toString("latin1");
  assert.match(text, /^%PDF-1\.4/);
  assert.match(text, /\/Count 1/);
  assert.match(text, /\/MediaBox \[0 0 1080 1920\]/);
  assert.ok(pdf.includes(jpeg));

  const offsets = [...text.matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]));
  assert.equal(offsets.length, 5);
  offsets.forEach((offset, index) => assert.ok(text.startsWith(`${index + 1} 0 obj`, offset)));
  const xref = Number(text.match(/startxref\n(\d+)/)?.[1]);
  assert.ok(text.startsWith("xref", xref));
});

test("months without data are left blank, not shown as zero", () => {
  const partial = summarizeYear({
    year: 2026,
    days: [
      { day: "2026-09-27", count: 0 },
      { day: "2026-10-05", count: 3 },
      { day: "2026-12-31", count: 1 },
    ],
    events: [],
    now,
  });
  const html = renderToStaticMarkup(wrappedPoster({ name: "Sam", login: "sam-dev" }, savedWrapped(partial)));
  // September and November are covered and empty. January to August aren't covered.
  assert.equal(html.match(/>0</g)?.length, 2);
});

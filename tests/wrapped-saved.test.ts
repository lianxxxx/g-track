import assert from "node:assert/strict";
import { test } from "node:test";

import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import { wrappedPoster } from "@/components/wrapped-poster";
import { jpegToPdf } from "@/lib/pdf";
import { summarizeYear } from "@/lib/wrapped";
import { savedWrapped } from "@/lib/wrapped-saved";

const now = new Date("2027-01-01T00:00:00Z");
const repo = (name: string, projectId: string) => ({ project: name, projectFullName: `acme-corp/${name}`, projectId });
const wrapped = summarizeYear({
  year: 2026,
  days: [
    { day: "2026-01-01", count: 2 },
    { day: "2026-10-05", count: 30 },
    { day: "2026-10-06", count: 7 },
  ],
  events: [
    { type: "commit", ...repo("secret-client-app", "1") },
    { type: "commit", ...repo("hidden-side-project", "2") },
    // Same name, other owner: these two show up with their full names.
    { type: "review", ...repo("payroll", "3") },
    { type: "review", ...repo("payroll", "4"), projectFullName: "other-org/payroll" },
  ],
  now,
});

test("saved files never contain a repo name", () => {
  assert.equal(wrapped.topRepos.length, 3);
  const saved = savedWrapped(wrapped);
  const output = (JSON.stringify(saved) + renderToStaticMarkup(wrappedPoster("Sam", saved))).toLowerCase();
  for (const name of ["secret-client-app", "hidden-side-project", "payroll", "acme-corp", "other-org"]) {
    assert.ok(!output.includes(name), `${name} is in the saved file`);
  }
});

test("the saved picture has the year, the facts, all twelve months and the roast", () => {
  const html = renderToStaticMarkup(wrappedPoster("Sam", savedWrapped(wrapped))).replaceAll("&#x27;", "'");
  for (const text of ["Sam", "2026", "39 contributions in 2026", "2 days in a row", wrapped.roast]) {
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

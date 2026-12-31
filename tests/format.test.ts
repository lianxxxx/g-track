import assert from "node:assert/strict";
import { test } from "node:test";

import { plural, shareOf, timeAgo } from "@/lib/format";

test("one is singular, everything else is plural, and thousands get a comma", () => {
  assert.equal(plural(1, "day"), "1 day");
  assert.equal(plural(0, "day"), "0 days");
  assert.equal(plural(2220, "contribution"), "2,220 contributions");
});

test("time ago moves to the next unit instead of saying 60 minutes or 24 hours", () => {
  const now = Date.UTC(2026, 11, 31, 12);
  const ago = (seconds: number) => timeAgo(new Date(now - seconds * 1000), now);
  assert.equal(ago(0), "now");
  assert.equal(ago(59), "59 seconds ago");
  assert.equal(ago(3_599), "59 minutes ago");
  assert.equal(ago(3_600), "1 hour ago");
  assert.equal(ago(86_399), "23 hours ago");
  assert.equal(ago(86_400), "1 day ago");
  assert.equal(ago(47 * 3_600), "1 day ago");
  assert.equal(ago(59 * 86_400), "1 month ago");
  assert.equal(ago(3 * 86_400), "3 days ago");
});

test("a small share says less than 1%, never 0%", () => {
  assert.equal(shareOf(2, 3), "67%");
  assert.equal(shareOf(1, 400), "<1%");
  assert.equal(shareOf(0, 400), "0%");
});

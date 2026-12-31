import assert from "node:assert/strict";
import { test } from "node:test";

import { plural, timeAgo } from "@/lib/format";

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
  assert.equal(ago(86_400), "yesterday");
  assert.equal(ago(3 * 86_400), "3 days ago");
});

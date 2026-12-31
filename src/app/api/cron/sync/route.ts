import { timingSafeEqual } from "node:crypto";

import { listGitHubSyncTargets } from "@/db/queries/cron";
import { env } from "@/lib/env";
import { getGitHubClientForUser } from "@/lib/github/client";
import { describeError } from "@/lib/github/errors";
import { syncGitHubUser } from "@/lib/sync";

// One run syncs everyone in a row, so it gets the longest window Vercel allows.
export const maxDuration = 300;

// No new syncs start after this. One can take about a minute (the manual sync's limit), so the last
// one still finishes before maxDuration.
const TIME_BUDGET_MS = 230_000;
/** Anyone synced this recently (by hand or by the last run) is left alone. */
const FRESH_MS = 12 * 60 * 60 * 1000;

function isAuthorized(request: Request, secret: string) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Daily auto-sync, called by Vercel Cron (vercel.json) with `Authorization: Bearer <CRON_SECRET>`. */
export async function GET(request: Request) {
  if (!env.CRON_SECRET) {
    return Response.json({ error: "Cron is not configured" }, { status: 503 });
  }
  if (!isAuthorized(request, env.CRON_SECRET)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = Date.now();
  const targets = await listGitHubSyncTargets();
  const counts = { synced: 0, skipped: 0, failed: 0 };

  for (const [index, target] of targets.entries()) {
    if (Date.now() - startedAt > TIME_BUDGET_MS) {
      // Out of time: whoever is left gets picked up first next run.
      counts.skipped += targets.length - index;
      break;
    }

    if (target.lastSyncedAt && startedAt - target.lastSyncedAt.getTime() < FRESH_MS) {
      counts.skipped++;
      continue;
    }

    try {
      const result = await syncGitHubUser(target.userId, () =>
        getGitHubClientForUser(target.userId, target.accountId),
      );
      if (result) counts.synced++;
      else counts.skipped++;
    } catch (error) {
      console.error(`Cron sync failed for user ${target.userId}:`, describeError(error));
      counts.failed++;
    }
  }

  return Response.json(counts);
}

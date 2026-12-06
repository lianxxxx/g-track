import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { integrations } from "@/db/schema/app";
import { account } from "@/db/schema/auth";

/**
 * Everyone the daily cron could sync: users with a GitHub integration row and a
 * linked GitHub account. Least recently synced first (never-finished first), so
 * if the run stops early the stalest boards got their turn.
 */
export async function listGitHubSyncTargets() {
  const rows = await db
    // One row per user even if they have two GitHub account rows (relinked, or older
    // Better Auth rows): the newest account wins, so nobody is synced twice in a run.
    .selectDistinctOn([integrations.userId], {
      userId: integrations.userId,
      accountId: account.id,
      lastSyncedAt: integrations.lastSyncedAt,
    })
    .from(integrations)
    .innerJoin(
      account,
      and(eq(account.userId, integrations.userId), eq(account.providerId, "github")),
    )
    .where(eq(integrations.source, "github"))
    .orderBy(integrations.userId, desc(account.updatedAt));

  // DISTINCT ON needs the user id first in ORDER BY, so the stalest-first order is applied here.
  return rows.sort(
    (a, b) => (a.lastSyncedAt?.getTime() ?? 0) - (b.lastSyncedAt?.getTime() ?? 0),
  );
}

import { and, eq, gte, lt } from "drizzle-orm";

import { db } from "@/db";
import { getSyncState } from "@/db/queries/activity";
import { activityEvents, contributionDays, projects } from "@/db/schema/app";
import { eventWindow, pickYear, summarizeYear, wrappedYears } from "@/lib/wrapped";

/**
 * Everything the Wrapped page and its share image show for one year. `requestedYear` is the raw
 * `?year=` value; without one it's the newest year with data. Null for a year with no data.
 */
export async function getYearWrapped(userId: string, requestedYear?: string | string[]) {
  const now = new Date();

  // Every stored day, not just one year: 365 small rows a year, and they also say which years exist.
  const [sync, days] = await Promise.all([
    getSyncState(userId),
    db
      .select({ day: contributionDays.day, count: contributionDays.count })
      .from(contributionDays)
      .where(eq(contributionDays.userId, userId)),
  ]);

  const years = wrappedYears(days);
  const year = pickYear(requestedYear, years, now);
  if (year === null) return null;

  const { from, to } = eventWindow(year, now);
  const events = await db
    .select({
      type: activityEvents.type,
      project: projects.name,
      projectFullName: projects.fullName,
      projectId: projects.id,
    })
    .from(activityEvents)
    .innerJoin(projects, eq(activityEvents.projectId, projects.id))
    .where(
      and(
        eq(activityEvents.userId, userId),
        gte(activityEvents.occurredAt, from),
        lt(activityEvents.occurredAt, to),
      ),
    );

  return {
    years,
    hasSynced: Boolean(sync?.lastSyncedAt) || days.length > 0,
    ...summarizeYear({ year, days, events, now }),
  };
}

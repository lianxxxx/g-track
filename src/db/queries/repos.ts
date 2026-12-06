import { and, desc, eq, gte } from "drizzle-orm";

import { db } from "@/db";
import { INSIGHTS_DAYS } from "@/db/queries/activity";
import { activityEvents, projects } from "@/db/schema/app";

/** One of the user's repos, or null when it doesn't exist or belongs to someone else. */
export async function getRepoForUser(userId: string, projectId: string) {
  const [row] = await db
    .select({ id: projects.id, name: projects.name, fullName: projects.fullName })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** The repo's events in the insights window, newest first. */
export async function getRepoEvents(userId: string, projectId: string) {
  return db
    .select({
      id: activityEvents.id,
      type: activityEvents.type,
      title: activityEvents.title,
      url: activityEvents.url,
      occurredAt: activityEvents.occurredAt,
      project: projects.name,
    })
    .from(activityEvents)
    .innerJoin(projects, eq(activityEvents.projectId, projects.id))
    .where(
      and(
        eq(activityEvents.userId, userId),
        eq(activityEvents.projectId, projectId),
        gte(
          activityEvents.occurredAt,
          new Date(Date.now() - INSIGHTS_DAYS * 86_400_000),
        ),
      ),
    )
    .orderBy(desc(activityEvents.occurredAt));
}

import { and, eq, gte } from "drizzle-orm";

import { db } from "@/db";
import {
  activityEvents,
  contributionDays,
  integrations,
  projects,
  type ActivityType,
} from "@/db/schema/app";
import { currentDay, INSIGHTS_DAYS } from "@/lib/contribution-stats";
import { plural } from "@/lib/format";
import { countRepos } from "@/lib/insights";

const DAY_MS = 86_400_000;
const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const typeGroups: Record<ActivityType, "commits" | "prs" | "reviews" | "issues"> = {
  commit: "commits",
  pr_opened: "prs",
  pr_merged: "prs",
  review: "reviews",
  issue_opened: "issues",
  issue_closed: "issues",
};

/**
 * Everything the Wrapped page and its share image show for the current year (it rolls over at UTC midnight).
 * Year facts come from the contribution calendar (Jan 1 to today). Repos and the
 * type mix come from the events table, which only reaches back 90 days.
 */
export async function getYearWrapped(userId: string) {
  const now = new Date();
  const year = now.getUTCFullYear();

  const integrationQuery = db
    .select({ lastSyncedAt: integrations.lastSyncedAt })
    .from(integrations)
    .where(and(eq(integrations.userId, userId), eq(integrations.source, "github")))
    .limit(1);

  const daysQuery = db
    .select({ day: contributionDays.day, count: contributionDays.count })
    .from(contributionDays)
    .where(and(eq(contributionDays.userId, userId), gte(contributionDays.day, `${year}-01-01`)));

  const eventsQuery = db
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
        // The last 90 days, but never before Jan 1, so last year's events stay out of this year.
        gte(
          activityEvents.occurredAt,
          new Date(Math.max(Date.UTC(year, 0, 1), now.getTime() - INSIGHTS_DAYS * DAY_MS)),
        ),
      ),
    );

  const [[integration], days, events] = await Promise.all([
    integrationQuery,
    daysQuery,
    eventsQuery,
  ]);

  // Someone ahead of UTC can already be on the next day, but never past this year's page.
  const todayMs = Math.min(currentDay(days, now), Date.UTC(year, 11, 31));
  const today = new Date(todayMs).toISOString().slice(0, 10);

  const counts = new Map(days.filter((row) => row.day <= today).map((row) => [row.day, row.count]));

  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;
  let topDay: { day: string; count: number } | null = null;
  const months = Array.from({ length: 12 }, () => 0);
  const weekdays = Array.from({ length: 7 }, () => 0);

  // Walk every day of the year so far: gaps break the streak even when they have no row.
  const daysSoFar = Math.floor((todayMs - Date.UTC(year, 0, 1)) / DAY_MS) + 1;
  for (let offset = 0; offset < daysSoFar; offset++) {
    const date = new Date(Date.UTC(year, 0, 1) + offset * DAY_MS);
    const count = counts.get(date.toISOString().slice(0, 10)) ?? 0;
    total += count;
    months[date.getUTCMonth()] += count;
    weekdays[date.getUTCDay()] += count;
    if (count > 0) activeDays++;
    run = count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
    if (count > 0 && (!topDay || count > topDay.count)) {
      topDay = { day: date.toISOString().slice(0, 10), count };
    }
  }

  const busiestMonth = total > 0 ? monthNames[months.indexOf(Math.max(...months))] : null;
  const busiestWeekday = total > 0 ? weekdayNames[weekdays.indexOf(Math.max(...weekdays))] : null;

  const mix = { commits: 0, prs: 0, reviews: 0, issues: 0 };
  for (const event of events) mix[typeGroups[event.type]]++;
  const topRepos = countRepos(events).slice(0, 3);

  const facts = {
    total,
    activeDays,
    daysSoFar,
    longestStreak,
    busiestMonth,
    busiestWeekday,
    topDay,
    currentMonth: new Date(todayMs).getUTCMonth(),
    months: months.map((count, index) => ({ month: monthNames[index].slice(0, 3), count })),
    topRepos,
    mix,
  };

  return {
    year,
    hasSynced: Boolean(integration?.lastSyncedAt) || days.length > 0,
    ...facts,
    roast: roastFor(facts),
  };
}

/** One playful line from whatever stands out most. Teasing, never mean. */
function roastFor(facts: {
  total: number;
  activeDays: number;
  daysSoFar: number;
  longestStreak: number;
  busiestWeekday: string | null;
  mix: { commits: number; prs: number; reviews: number };
}) {
  const { total, activeDays, daysSoFar, longestStreak, busiestWeekday, mix } = facts;

  if (total === 0) return "A whole year of nothing. Saving yourself for next year, huh?";
  if (longestStreak >= 30) return `${plural(longestStreak, "day")} in a row. Do you sleep, or is that a myth?`;
  if (busiestWeekday === "Saturday" || busiestWeekday === "Sunday") {
    return `${busiestWeekday}s are your busiest. Weekends are just weekdays to you.`;
  }
  if (mix.reviews > mix.commits) return "More reviews than commits. Professional opinion haver.";
  if (mix.commits > 0 && mix.prs === 0) return "Plenty of commits, zero PRs. Straight to main, no fear.";
  if (activeDays / daysSoFar >= 0.6) {
    return `Active ${plural(activeDays, "day")} out of ${daysSoFar}. You're the main character.`;
  }
  if (activeDays / daysSoFar < 0.2) {
    return `Showed up ${plural(activeDays, "day")} this year. Mysterious. Hard to pin down.`;
  }
  return `${plural(total, "contribution")}. Solid. Not legendary yet, but the year isn't over.`;
}

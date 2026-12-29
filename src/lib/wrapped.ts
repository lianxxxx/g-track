import type { ActivityType } from "@/db/schema/app";
import { currentDay, INSIGHTS_DAYS } from "@/lib/contribution-stats";
import { plural } from "@/lib/format";
import { countRepos, type RepoEvent } from "@/lib/insights";

/* One year of contributions turned into the facts on the Wrapped page and its share image. */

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

type Day = { day: string; count: number };

const toDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Index of the highest value, or -1 when it's zero or tied: a tie has no winner. */
function winner(values: number[]) {
  const top = Math.max(...values);
  const index = values.indexOf(top);
  return top > 0 && index === values.lastIndexOf(top) ? index : -1;
}

/** A finished year needs this many days covered, or its Wrapped is about a few days in December. */
const MIN_PAST_DAYS = 30;

/**
 * Years with at least one contribution, newest first. GitHub only goes a year back, so someone new
 * can have the last few days of the year before: finished years that short are left out.
 */
export function wrappedYears(days: Day[], now = new Date()) {
  const years = new Set(days.filter(({ count }) => count > 0).map(({ day }) => Number(day.slice(0, 4))));
  return [...years]
    .filter((year) => {
      if (year >= now.getUTCFullYear()) return true;
      const lastStart = toDay(Date.UTC(year + 1, 0, 1) - MIN_PAST_DAYS * DAY_MS);
      return days.some(({ day }) => day.startsWith(`${year}-`) && day <= lastStart);
    })
    .sort((a, b) => b - a);
}

/** The year people want a recap of: last year through January, then the current one. */
export function recapYear(now = new Date()) {
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
}

/**
 * The year to show for a `?year=` value. Without one it's the recap year, or the newest year with
 * data when that one is empty. Null for a year there is nothing for.
 */
export function pickYear(value: string | string[] | undefined, years: number[], now = new Date()) {
  if (value === undefined) {
    const recap = recapYear(now);
    return years.includes(recap) ? recap : (years[0] ?? now.getUTCFullYear());
  }
  return years.find((year) => String(year) === value) ?? null;
}

/** "March 14" for a stored day. */
export function formatDay(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Which days a total covers: "since January 1", "in 2026", or the part g-track has of a finished year. */
export function coverage({ year, since, isOver }: { year: number; since: string; isOver: boolean }) {
  if (!isOver) return `since ${formatDay(since)}`;
  return since === `${year}-01-01` ? `in ${year}` : `from ${formatDay(since)} to December 31`;
}

/** The 90 days of events behind the repos and the mix. A finished year keeps its own last 90 days. */
export function eventWindow(year: number, now = new Date()) {
  const to = Math.min(now.getTime(), Date.UTC(year + 1, 0, 1));
  const from = Math.max(Date.UTC(year, 0, 1), to - INSIGHTS_DAYS * DAY_MS);
  return { from: new Date(from), to: new Date(to) };
}

/**
 * Year facts come from the contribution calendar, up to today or December 31. Repos and the type
 * mix come from `events`, which only cover the window above.
 */
export function summarizeYear({
  year,
  days,
  events,
  now = new Date(),
}: {
  year: number;
  days: Day[];
  events: (RepoEvent & { type: ActivityType })[];
  now?: Date;
}) {
  const yearEnd = Date.UTC(year, 11, 31);
  // Someone ahead of UTC can already be on the next day, or in the next year.
  const today = currentDay(days, now);
  const isOver = today > yearEnd;
  const lastMs = Math.min(today, yearEnd);

  const counts = new Map(
    days.filter(({ day }) => day.startsWith(`${year}-`)).map(({ day, count }) => [day, count]),
  );
  // Syncs store every day, zeros too, so a later first row means g-track only has part of the year.
  const since = [...counts.keys()].sort()[0] ?? `${year}-01-01`;
  const daysSoFar = Math.floor((lastMs - Date.parse(since)) / DAY_MS) + 1;

  let total = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;
  let topDay: Day | null = null;
  const months = Array.from({ length: 12 }, () => 0);
  const weekdays = Array.from({ length: 7 }, () => 0);

  // Walk every day: gaps break the streak even when they have no row.
  for (let offset = 0; offset < daysSoFar; offset++) {
    const date = new Date(Date.parse(since) + offset * DAY_MS);
    const day = toDay(date.getTime());
    const count = counts.get(day) ?? 0;
    total += count;
    months[date.getUTCMonth()] += count;
    weekdays[date.getUTCDay()] += count;
    if (count > 0) activeDays++;
    run = count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
    if (count > 0 && (!topDay || count > topDay.count)) topDay = { day, count };
  }

  // One entry per calendar day of the whole year, null for the days not covered.
  const daily = Array.from({ length: (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY_MS }, (_, index) => {
    const day = toDay(Date.UTC(year, 0, 1) + index * DAY_MS);
    return day < since || day > toDay(lastMs) ? null : (counts.get(day) ?? 0);
  });

  const mix = { commits: 0, prs: 0, reviews: 0, issues: 0 };
  for (const event of events) mix[typeGroups[event.type]]++;

  const facts = {
    year,
    /** The year has ended, so nothing here changes anymore. */
    isOver,
    /** First day covered, January 1 unless g-track only has part of the year. */
    since,
    total,
    activeDays,
    daysSoFar,
    longestStreak,
    busiestMonth: monthNames[winner(months)] ?? null,
    /** Contributions per weekday, Sunday first. */
    weekdays,
    busiestWeekday: weekdayNames[winner(weekdays)] ?? null,
    topDay,
    daily,
    currentMonth: new Date(lastMs).getUTCMonth(),
    months: months.map((count, index) => ({ month: monthNames[index].slice(0, 3), count })),
    topRepos: countRepos(events).slice(0, 3),
    mix,
  };

  return { ...facts, roast: roastFor(facts) };
}

/** Everything known about one year. */
export type Wrapped = ReturnType<typeof summarizeYear>;

/** One playful line from whatever stands out most. Teasing, never mean. */
function roastFor(facts: {
  year: number;
  isOver: boolean;
  total: number;
  activeDays: number;
  daysSoFar: number;
  longestStreak: number;
  busiestWeekday: string | null;
  mix: { commits: number; prs: number; reviews: number };
}) {
  const { year, isOver, total, activeDays, daysSoFar, longestStreak, busiestWeekday, mix } = facts;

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
    return `Showed up ${plural(activeDays, "day")} out of ${daysSoFar}. Mysterious. Hard to pin down.`;
  }
  return `${plural(total, "contribution")}. Solid. Not legendary yet, but ${
    isOver ? `there's always ${year + 1}` : "the year isn't over"
  }.`;
}

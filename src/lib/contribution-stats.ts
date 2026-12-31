/* Stats from the contribution calendar (contribution_days): streaks, the month trend,
   and the busiest weekday. Shared by the dashboard, the public profile, and Wrapped. */

const DAY_MS = 86_400_000;
/** The heatmap window (52 weeks plus the current partial week). The activity query loads this
    many days too, so the longest streak covers everything on the heatmap. */
export const HEATMAP_DAYS = 371;
/** How far back the Events API reaches, so the insights window never claims more. */
export const INSIGHTS_DAYS = 90;

const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export type MonthTrend = { percent: number | null; up: boolean; note: string };

type Day = { day: string; count: number };

/**
 * The user's current calendar day, as UTC midnight in ms. GitHub dates commits in the author's
 * timezone, so someone ahead of UTC can already have contributions on a day the server hasn't
 * reached. The newest day with any wins over the server's date.
 */
export function currentDay(daily: Day[], now = new Date()) {
  const utcToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return daily.reduce(
    (latest, entry) => (entry.count > 0 ? Math.max(latest, Date.parse(entry.day)) : latest),
    utcToday,
  );
}

/** Contributions per calendar month, the last 12 with the current one at the end. */
export function countByMonth(daily: Day[], at = new Date()) {
  const today = new Date(currentDay(daily, at));
  return Array.from({ length: 12 }, (_, index) => {
    const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11 + index, 1));
    const prefix = month.toISOString().slice(0, 7);
    return {
      month: month.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      count: daily.reduce((sum, { day, count }) => (day.startsWith(prefix) ? sum + count : sum), 0),
    };
  });
}

/** Streaks, the month trend, and the busiest weekday. `daily` is one row per calendar day. */
export function summarizeContributions(daily: Day[], at = new Date()) {
  const counts = new Map(daily.map((entry) => [entry.day, entry.count]));
  const today = currentDay(daily, at);
  const now = new Date(today);
  const countOn = (daysAgo: number) =>
    counts.get(new Date(today - daysAgo * DAY_MS).toISOString().slice(0, 10)) ?? 0;

  // Today still counts toward the streak until it's over, so an empty today starts from yesterday.
  let streak = 0;
  for (let daysAgo = countOn(0) > 0 ? 0 : 1; countOn(daysAgo) > 0; daysAgo++) streak++;

  let longestStreak = 0;
  let run = 0;
  for (let daysAgo = HEATMAP_DAYS - 1; daysAgo >= 0; daysAgo--) {
    run = countOn(daysAgo) > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }

  // Month to date against the same stretch of last month, so a fresh month isn't unfairly behind.
  const dayOfMonth = now.getUTCDate();
  const lastMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0));
  let thisMonth = 0;
  let lastMonth = 0;
  for (let day = 1; day <= dayOfMonth; day++) {
    thisMonth += countOn(dayOfMonth - day);
    if (day <= lastMonthEnd.getUTCDate()) {
      lastMonth +=
        counts.get(
          new Date(Date.UTC(lastMonthEnd.getUTCFullYear(), lastMonthEnd.getUTCMonth(), day))
            .toISOString()
            .slice(0, 10),
        ) ?? 0;
    }
  }
  const monthName = lastMonthEnd.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const percent = Math.round((Math.abs(thisMonth - lastMonth) / lastMonth) * 100);
  const monthTrend: MonthTrend =
    lastMonth === 0
      ? {
          percent: null,
          up: thisMonth > 0,
          note: thisMonth > 0 ? `Up from 0 in ${monthName}` : `Quiet since ${monthName}`,
        }
      : percent === 0
        ? { percent: null, up: false, note: `About the same as ${monthName} by this day` }
        : { percent, up: thisMonth > lastMonth, note: `vs ${monthName}, same days` };

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  for (const entry of daily) {
    const weekday = new Date(`${entry.day}T00:00:00Z`).getUTCDay();
    weekdayTotals[(weekday + 6) % 7] += entry.count;
  }
  const peak = Math.max(...weekdayTotals);
  const busiestDay = peak > 0 ? weekdayNames[weekdayTotals.indexOf(peak)] : "None";

  return { streak, longestStreak, monthTrend, busiestDay };
}

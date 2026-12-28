import { plural } from "@/lib/format";
import { coverage, formatDay, type Wrapped } from "@/lib/wrapped";

/* What each Wrapped story card says. The drawings are in src/components/wrapped-art.tsx. */

export type CardId = "total" | "active" | "streak" | "month" | "weekday" | "day" | "repo" | "roast";
export type WrappedCard = { id: CardId; say: string; sub: string };

/** The story: one fact per card, only the ones this year has, and the roast to finish. */
export function wrappedCards(wrapped: Wrapped, login?: string): WrappedCard[] {
  const { year, total, activeDays, daysSoFar, longestStreak, busiestMonth, busiestWeekday, topDay } = wrapped;
  const roast: WrappedCard = {
    id: "roast",
    say: wrapped.roast,
    sub: `${login ? `@${login}'s` : "Your"} ${year} on GitHub`,
  };
  if (total === 0) return [roast];

  const share = activeDays / daysSoFar;
  const repo = wrapped.topRepos[0]?.label;
  const repoWindow = wrapped.isOver
    ? `in the last 90 days of ${year}`
    : daysSoFar < 90 ? "so far this year" : "in the last 90 days";
  const cards: (WrappedCard | null)[] = [
    {
      id: "total",
      say: `${plural(total, "contribution")} ${coverage(wrapped)}`,
      sub: "Every square is a day.",
    },
    {
      id: "active",
      say: `You showed up ${plural(activeDays, "day")} out of ${daysSoFar}`,
      sub: share >= 0.6 ? "That's love." : share >= 0.2 ? "Healthy boundaries, honestly." : "It's complicated.",
    },
    {
      id: "streak",
      say: longestStreak === 1 ? "Your longest streak was 1 day" : `${longestStreak} days in a row`,
      sub: longestStreak > SNAKE_CELLS ? "The snake ran out of card." : longestStreak >= 30 ? "Somebody check on this one." : longestStreak >= 7 ? "Look at it go." : "Short, but it has a face.",
    },
    busiestMonth
      ? {
          id: "month",
          say: `${busiestMonth} did the heavy lifting`,
          sub: `${plural(Math.max(...wrapped.months.map(({ count }) => count)), "contribution")} in one month.`,
        }
      : null,
    busiestWeekday
      ? {
          id: "weekday",
          say: `${busiestWeekday}s were your thing`, sub: wrapped.weekdays.some((_, day) => isAwake(wrapped.weekdays, day) && !isBest(wrapped.weekdays, day)) ? "The other days tried." : "Everyone else was asleep.",
        }
      : null,
    topDay
      ? {
          id: "day",
          say: `${plural(topDay.count, "contribution")} on ${formatDay(topDay.day)}`,
          sub: topDay.count >= 10 ? "One day. Are you okay?" : "Your biggest day. Small, but yours.",
        }
      : null,
    repo
      ? {
          id: "repo",
          say: `${repo.length > 40 ? `${repo.slice(0, 39)}…` : repo} is basically home`,
          sub: `Your top repo ${repoWindow}.`,
        }
      : null,
    roast,
  ];
  return cards.filter((card) => card !== null);
}

/** The best weekday of the week, and the ones that did at least half as much. The rest sleep. */
export const isBest = (weekdays: number[], day: number) => weekdays[day] === Math.max(...weekdays);
export const isAwake = (weekdays: number[], day: number) => weekdays[day] >= Math.max(1, ...weekdays) / 2;

/** How many of `cells` to fill for `part` out of `whole`. Never empty, and only full at the full amount. */
export const filledCells = (cells: number, part: number, whole: number) =>
  Math.max(1, Math.floor((cells * part) / whole));

/** Squares per month, 10 for the busiest. Any month with something in it gets at least one. */
export function monthHeights(counts: number[]) {
  const peak = Math.max(1, ...counts);
  return counts.map((count) => (count > 0 ? Math.max(1, Math.round((count / peak) * 10)) : 0));
}

/** How dark a day's square is: 0 empty, 1 to 3 against the usual active day, 4 for the biggest day. */
export function dayLevel({ total, activeDays, topDay }: Wrapped, count: number) {
  if (count === 0) return 0;
  if (count === topDay?.count) return 4;
  const usual = total / activeDays;
  return count > usual * 1.3 ? 3 : count > usual * 0.7 ? 2 : 1;
}

/** The most squares the snake has room for. */
const SNAKE_CELLS = 44;

/** Grid cells [column, row] of the streak snake: back and forth, 8 wide and 9 tall, tail first. */
export function snakePath(streak: number) {
  const path: [number, number][] = [];
  for (let row = 0; row < 9; row++) {
    const goesRight = row % 4 === 0;
    if (row % 2 === 1) path.push([row % 4 === 1 ? 7 : 0, row]);
    else for (let step = 0; step < 8; step++) path.push([goesRight ? step : 7 - step, row]);
  }
  return path.slice(0, streak);
}

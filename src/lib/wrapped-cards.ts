import { plural } from "@/lib/format";
import { coverage, formatDay, type Wrapped } from "@/lib/wrapped";

/* What each Wrapped story card says. The drawings are in src/components/wrapped-art.tsx. */

export type CardId = "total" | "active" | "streak" | "month" | "weekday" | "day" | "repo" | "roast";
export type WrappedCard = { id: CardId; say: string; sub: string };

/** The story: one fact per card, only the ones this year has, and the roast to finish. */
export function wrappedCards(wrapped: Wrapped): WrappedCard[] {
  const { year, total, activeDays, daysSoFar, longestStreak, busiestMonth, busiestWeekday, topDay } = wrapped;
  const roast: WrappedCard = { id: "roast", say: wrapped.roast, sub: `Your ${year} on GitHub` };
  if (total === 0) return [roast];

  const share = activeDays / daysSoFar;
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
      sub: longestStreak >= 30 ? "Somebody check on this one." : longestStreak >= 7 ? "Look at it go." : "Short, but it has a face.",
    },
    busiestMonth
      ? {
          id: "month",
          say: `${busiestMonth} did the heavy lifting`,
          sub: `${plural(Math.max(...wrapped.months.map(({ count }) => count)), "contribution")} in one month.`,
        }
      : null,
    busiestWeekday
      ? { id: "weekday", say: `${busiestWeekday}s were your thing`, sub: "Everyone else was asleep." }
      : null,
    topDay
      ? {
          id: "day",
          say: `${plural(topDay.count, "contribution")} on ${formatDay(topDay.day)}`,
          sub: topDay.count >= 10 ? "One day. Are you okay?" : "Your biggest day. Small, but yours.",
        }
      : null,
    wrapped.topRepos[0]
      ? { id: "repo", say: `${wrapped.topRepos[0].label} is basically home`, sub: `Your top repo in the last 90 days${wrapped.isOver ? ` of ${year}` : ""}.` }
      : null,
    roast,
  ];
  return cards.filter((card) => card !== null);
}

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

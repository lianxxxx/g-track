import { plural } from "@/lib/format";
import { coverage, formatDay, type Wrapped } from "@/lib/wrapped";

/**
 * What goes into a saved Wrapped picture or PDF. Saved files get shared, and repos can be private
 * or for work, so this picks every field by hand and leaves the repos out. The poster only takes
 * this type, so a repo name can't reach it.
 */
export function savedWrapped(wrapped: Wrapped) {
  const { year, roast, months, currentMonth, topDay, busiestWeekday } = wrapped;
  return {
    year,
    roast,
    months,
    /** Months outside these two aren't covered (yet). */
    firstMonth: Number(wrapped.since.slice(5, 7)) - 1,
    currentMonth,
    facts: [
      `${plural(wrapped.total, "contribution")} ${coverage(wrapped)}`,
      wrapped.longestStreak > 1 ? `${plural(wrapped.longestStreak, "day")} in a row, at best` : null,
      topDay ? `${topDay.count.toLocaleString("en-US")} on ${formatDay(topDay.day)} alone` : null,
      busiestWeekday ? `Busiest on ${busiestWeekday}s` : null,
    ].filter((fact) => fact !== null),
  };
}

/**
 * The name to print. The poster's font only has basic Latin letters, and next/og asks Google Fonts
 * or an emoji CDN for anything else, which would send the name out and break the save when they
 * are down. So any other name becomes the GitHub login, which is always plain letters.
 */
export function savedName(name: string, login = "") {
  const trimmed = name.trim();
  return /^[\x20-\x7e\xa0-\xff]+$/.test(trimmed) ? trimmed : login;
}

export type SavedWrapped = ReturnType<typeof savedWrapped>;

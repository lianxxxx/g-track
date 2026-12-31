/** "1 day", "2,220 contributions". */
export function plural(count: number, word: string) {
  return `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;
}

// "1 day ago", not "yesterday": 47 hours is one full day, but it can be two dates back.
const relative = new Intl.RelativeTimeFormat("en");
const justNow = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** "3 hours ago", rounded down so it never says "60 minutes ago". Server code only: a browser's clock could disagree. */
export function timeAgo(date: Date, now = Date.now()) {
  const seconds = Math.round((date.getTime() - now) / 1000);

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relative.format(Math.trunc(seconds / size), unit);
    }
  }

  return justNow.format(seconds, "second");
}

/** "67%", and "<1%" for something that would round to nothing. */
export function shareOf(count: number, total: number) {
  const percent = Math.round((count / total) * 100);
  return percent === 0 && count > 0 ? "<1%" : `${percent}%`;
}

import { inkCell } from "@/components/stat-charts";
import { Buddy } from "@/components/wrapped-art";

const WEEKS = 53;
const DAYS = 7;

/* Calendar year 2026, padded to whole weeks: Sunday Dec 28 2025 to Saturday Jan 2 2027,
   so row 0 is Sunday. A fixed window keeps SSR and client identical. */
const WINDOW_START = Date.UTC(2025, 11, 28);

/** Deterministic PRNG so the server and client render identical cells. */
export function mulberry32(seed: number) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY_MS = 86_400_000;

/** Grid index of a UTC date inside the window (column-major: week, then weekday). */
function dayIndex(year: number, month: number, day: number) {
  return Math.round((Date.UTC(year, month, day) - WINDOW_START) / DAY_MS);
}

/* The data tells a story: a slow January, a spring push, a summer break, a strong finish. */
function density(week: number) {
  if (week < 5) return 0.3;
  if (week < 18) return 0.65;
  if (week < 27) return 0.4;
  if (week < 40) return 0.55;
  return 0.75;
}

const yearStart = dayIndex(2026, 0, 1);
const yearEnd = dayIndex(2026, 11, 31);
const breakStart = dayIndex(2026, 6, 12);
const breakEnd = dayIndex(2026, 7, 1);
const crunchDay = dayIndex(2026, 2, 14);
const lastDay = dayIndex(2026, 11, 18);

const rand = mulberry32(20260825);

/* -1 marks the padding days outside 2026, rendered as empty slots. */
const levels: number[] = Array.from({ length: WEEKS * DAYS }, (_, index) => {
  const active = rand() < density(Math.floor(index / DAYS));
  const r = rand();
  if (index < yearStart || index > yearEnd) return -1;
  if (index >= breakStart && index <= breakEnd) return 0;
  if (index === crunchDay || index === lastDay) return 4;
  if (!active) return 0;
  if (r < 0.45) return 1;
  if (r < 0.75) return 2;
  if (r < 0.93) return 3;
  return 4;
});

/* Phones show only the second half of the year (from early July) so each cell is big enough
   for the outlines and hatching; at 53 weeks they shrink to ~5px and read as rings. */
const MOBILE_WEEKS = 26;
const mobileStart = WEEKS - MOBILE_WEEKS;

const columns = "grid-cols-[repeat(26,minmax(0,1fr))] sm:grid-cols-[repeat(53,minmax(0,1fr))]";
const cellGap = "gap-[3px] md:gap-1";

/** The character from the Wrapped cards at the size of one square, for the landing page. */
export function SquareFace({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 26 26" aria-hidden className={className}>
      <Buddy x={0} y={0} size={26} mood="happy" ink="var(--brand-50)" paper="var(--page)" />
    </svg>
  );
}

/** Decorative hero graph: a year of activity with a shape to it, no axis labels. The last busy day has a face. */
export function ContributionGraph() {
  return (
    <div aria-hidden className={`grid w-full grid-flow-col grid-rows-7 ${columns} ${cellGap}`}>
      {levels.map((level, index) => (
        <span
          key={index}
          className={`relative aspect-square rounded-[3px] ${level < 0 ? "" : inkCell[level]} ${
            index < mobileStart * DAYS ? "hidden sm:block" : ""
          }`}
        >
          {index === lastDay && <SquareFace className="absolute inset-0 h-full w-full" />}
        </span>
      ))}
    </div>
  );
}

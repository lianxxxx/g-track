import Link from "next/link";
import { FiGithub } from "react-icons/fi";

import { mulberry32 } from "@/components/contribution-graph";
import { type Mood, SquareFace } from "@/components/square-face";
import { inkCell } from "@/components/stat-charts";

/* One short row of 16px contribution cells under the button, styled like the hero graph.
   Some are the character from the Wrapped cards, going from asleep to the main character in
   sunglasses. Seeded so SSR and client match. */
const COLUMNS = 15;
const faces = new Map<number, Mood>([
  [1, "asleep"],
  [4, "happy"],
  [7, "wink"],
  [10, "love"],
  [COLUMNS - 1, "cool"],
]);
const rand = mulberry32(20261206);
const stripLevels = Array.from({ length: COLUMNS }, () => {
  const r = rand();
  if (r < 0.3) return 0;
  if (r < 0.45) return 1;
  if (r < 0.66) return 2;
  if (r < 0.84) return 3;
  return 4;
});

/** Closing pitch after the FAQ: the last push before the footer. */
export function CtaSection() {
  return (
    <section aria-labelledby="cta-heading" className="px-6 py-24 sm:py-28">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <h2
          id="cta-heading"
          className="max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Go be the main <span className="italic">character.</span>
        </h2>
        <p className="mt-3 text-balance text-lg leading-8 text-brand-300 sm:whitespace-nowrap">
          You already did the hard part. g-track just makes it look iconic.
        </p>

        <Link
          href="/login"
          className="mt-8 flex h-12 items-center gap-2 rounded-btn bg-accent-primary px-6 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
        >
          <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Start larping
        </Link>

        <div
          aria-hidden
          className="mt-10 flex items-center gap-1 sm:gap-1.5"
        >
          {stripLevels.map((level, index) => {
            const mood = faces.get(index);
            return mood ? (
              <SquareFace key={index} mood={mood} className="h-4 w-4 shrink-0" />
            ) : (
              <span
                key={index}
                className={`h-4 w-4 shrink-0 rounded-[3px] ${inkCell[level]}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

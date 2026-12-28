"use client";

import { useRef, useState } from "react";
import {
  FiActivity,
  FiCalendar,
  FiGitCommit,
  FiTarget,
  FiTrendingUp,
} from "react-icons/fi";

import { SquareFace } from "@/components/contribution-graph";

const features = [
  {
    icon: FiActivity,
    title: "All your activity, counted",
    body: "Commits, PRs, issues, and reviews, added up by day, week, and month.",
  },
  {
    icon: FiCalendar,
    title: "Your busiest day",
    body: "See which day of the week you actually ship the most.",
  },
  {
    icon: FiTrendingUp,
    title: "This week vs. last",
    body: "Know if you're ahead of last week or slacking.",
  },
  {
    icon: FiTarget,
    title: "Streaks",
    body: "Count the days in a row you pushed something. Try not to break it.",
  },
  {
    icon: FiGitCommit,
    title: "Latest push",
    body: "Your newest commit, with its repo and a link, right after you sync.",
  },
  {
    /* No icon: Wrapped gets the character from its own cards. */
    icon: null,
    title: "Your GitHub Wrapped",
    body: "Your year in one page, with a little roast and a card to share.",
  },
];

/** What the board shows: six plain items, an icon, a title, and one line each. */
export function PreviewSection() {
  const rowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  /* Each item plus the gap is one step; the nearest step is the current item. */
  const onScroll = () => {
    const row = rowRef.current;
    const first = row?.firstElementChild;
    if (!row || !(first instanceof HTMLElement)) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
    const atEnd = row.scrollLeft >= row.scrollWidth - row.clientWidth - 2;
    setActive(atEnd ? features.length - 1 : Math.round(row.scrollLeft / step));
  };

  const goTo = (index: number) => {
    const row = rowRef.current;
    const item = row?.children[index];
    if (!row || !(item instanceof HTMLElement)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left: item.offsetLeft - 24, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-28 px-6 py-24 sm:py-28"
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <h2
            id="features-heading"
            className="max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Your GitHub stats, but with the <span className="italic">details</span>
          </h2>
          <p className="mt-4 max-w-md text-pretty text-lg leading-8 text-brand-300">
            GitHub shows you squares. We show you the whole story, in one
            place.
          </p>
        </div>

        {/* Phones: a sideways swipe row that bleeds to the screen edges. Wider screens: a grid. */}
        <div
          ref={rowRef}
          onScroll={onScroll}
          className="relative -mx-6 mt-14 flex snap-x snap-mandatory scroll-px-6 gap-8 overflow-x-auto px-6 pb-2 text-center [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-10 sm:gap-y-12 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
        >
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex w-full shrink-0 snap-start flex-col items-center sm:w-auto"
            >
              {Icon ? (
                <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
              ) : (
                <SquareFace className="h-5 w-5" />
              )}
              <h3 className="mt-4 font-medium text-brand-50">{title}</h3>
              <p className="mt-1 text-balance text-sm leading-6 text-brand-300">{body}</p>
            </div>
          ))}
        </div>

        {/* Swipe position, phones only. The current item gets the long dash. */}
        <div className="mt-8 flex justify-center gap-0.5 sm:hidden">
          {features.map((feature, index) => (
            <button
              key={feature.title}
              type="button"
              aria-label={`Show ${feature.title}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
              className="flex h-6 min-w-6 items-center justify-center focus-visible:outline-2 focus-visible:outline-accent-primary"
            >
              <span
                className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                  index === active ? "w-5 bg-brand-50" : "w-1.5 bg-brand-600"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

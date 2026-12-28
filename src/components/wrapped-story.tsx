"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { inkHatch } from "@/components/stat-charts";

/** Long enough after the last scroll event to call the scroll finished. `scrollend` is too new to rely on. */
const SETTLE_MS = 150;

const arrow =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-item border border-glass-border bg-glass text-brand-100 transition-colors hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-accent-primary aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:border-glass-border";

/**
 * Swipeable row of cards on native scroll snap, so touch and trackpads just work. Buttons, the
 * squares under it, and the arrow keys scroll the same row. The last card is the biggest.
 */
export function WrappedStory({ label, cards }: { label: string; cards: { id: string; card: ReactNode }[] }) {
  const track = useRef<HTMLUListElement | null>(null);
  const settling = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Where the row is heading, so quick presses add up instead of restarting from the visible card. */
  const target = useRef(0);
  const [current, setCurrent] = useState(0);
  /** The card the row came to rest on, read out to screen readers. Empty until the first move. */
  const [settled, setSettled] = useState<number | null>(null);
  const last = cards.length - 1;

  useEffect(() => () => clearTimeout(settling.current), []);

  function goTo(index: number) {
    const row = track.current;
    const next = Math.min(last, Math.max(0, index));
    const slide = row?.children[next];
    if (!row || !(slide instanceof HTMLElement)) return;
    target.current = next;
    row.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - row.clientWidth / 2 });
  }

  function onScroll() {
    const row = track.current;
    if (!row) return;
    const middle = row.scrollLeft + row.clientWidth / 2;
    const distances = Array.from(row.children, (slide) =>
      slide instanceof HTMLElement ? Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle) : Infinity,
    );
    const nearest = distances.indexOf(Math.min(...distances));
    setCurrent(nearest);
    clearTimeout(settling.current);
    settling.current = setTimeout(() => {
      target.current = nearest;
      setSettled(nearest);
    }, SETTLE_MS);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = {
      ArrowRight: target.current + 1,
      ArrowLeft: target.current - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
  }

  return (
    <section aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        tabIndex={last > 0 ? 0 : undefined}
        aria-label={last > 0 ? "Cards. Use the arrow keys to move." : undefined}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        className="wrapped-track relative flex snap-x snap-mandatory items-center gap-4 overflow-x-auto overscroll-x-contain rounded-card py-3 focus-visible:outline-2 focus-visible:outline-accent-primary motion-safe:scroll-smooth"
      >
        {cards.map(({ id, card }, index) => (
          <li
            key={id}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${cards.length}`}
            data-current={index === current}
            className={`shrink-0 snap-center ${index === last ? "w-[min(82vw,20rem)]" : "w-[min(72vw,17.5rem)]"}`}
          >
            {card}
          </li>
        ))}
      </ul>

      {cards.length > 1 && (
        <div className="mt-4 flex items-center justify-center min-[360px]:gap-3">
          <button
            type="button"
            aria-label="Previous card"
            aria-disabled={current === 0}
            onClick={() => goTo(target.current - 1)}
            className={arrow}
          >
            <FiArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
          <div className="flex">
            {cards.map(({ id }, index) => (
              <button
                key={id}
                type="button"
                aria-label={`Go to card ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
                onClick={() => goTo(index)}
                className="flex h-10 w-6 shrink-0 items-center justify-center rounded-chip focus-visible:outline-2 focus-visible:outline-accent-primary"
              >
                <span
                  className={`rounded-[3px] border ${
                    index === current
                      ? "h-4 w-4 border-brand-50 bg-brand-50"
                      : `h-3 w-3 border-brand-400 ${index < current ? inkHatch : ""}`
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next card"
            aria-disabled={current === last}
            onClick={() => goTo(target.current + 1)}
            className={arrow}
          >
            <FiArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
      <p role="status" className="sr-only">
        {settled !== null && `Card ${settled + 1} of ${cards.length}`}
      </p>
    </section>
  );
}

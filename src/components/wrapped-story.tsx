"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

import { inkHatch } from "@/components/stat-charts";

/** Long enough after the last scroll event to call the scroll finished. `scrollend` is too new to rely on. */
const SETTLE_MS = 150;

const arrow =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-item text-brand-300 transition-colors hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:text-brand-300";

const CARD_WIDTH = "w-[min(72vw,17.5rem)]";
/** The last card's width, as a class and as the value the snap positions need. */
const LAST_WIDTH = "w-[min(82vw,20rem)]";
const LAST_WIDTH_VALUE = "min(82vw, 20rem)";

/**
 * Swipeable row of cards on native scroll snap, so touch and trackpads just work. Buttons, the
 * squares under it, and the arrow keys scroll the same row. The last card is the biggest.
 *
 * The first card rests at the left edge and the last one at the right, and the ones between rest
 * in equal steps from left to right. So every card gets its turn, with no empty space at the ends.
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
    if (!row || last === 0) return;
    target.current = next;
    row.scrollTo({ left: (next / last) * (row.scrollWidth - row.clientWidth) });
  }

  function onScroll() {
    const row = track.current;
    if (!row) return;
    const room = row.scrollWidth - row.clientWidth;
    // Clamped, since Safari reports positions past the ends while it bounces.
    const nearest = room > 0 ? Math.min(last, Math.max(0, Math.round((row.scrollLeft / room) * last))) : 0;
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
    <section aria-roledescription="carousel" aria-label={label} className="@container">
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
            className={`shrink-0 snap-start ${index === last ? LAST_WIDTH : CARD_WIDTH}`}
            // Where this card rests: its share of the way from the left edge to the last card's spot.
            style={
              last > 0
                ? { scrollMarginLeft: `calc((100cqw - ${LAST_WIDTH_VALUE}) * ${index / last})` }
                : undefined
            }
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
            <FiChevronLeft className="h-5 w-5" strokeWidth={1.75} aria-hidden />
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
            <FiChevronRight className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </button>
        </div>
      )}
      <p role="status" className="sr-only">
        {settled !== null && `Card ${settled + 1} of ${cards.length}`}
      </p>
    </section>
  );
}

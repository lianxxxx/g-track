import { textAtTop, WrappedArt } from "@/components/wrapped-art";
import { WrappedStory } from "@/components/wrapped-story";
import type { Wrapped } from "@/lib/wrapped";
import { type WrappedCard, wrappedCards } from "@/lib/wrapped-cards";

/** The whole Wrapped as swipeable story cards, on /dashboard/wrapped and the public sample. */
export function WrappedCards({ wrapped, login }: { wrapped: Wrapped; login?: string }) {
  const cards = wrappedCards(wrapped, login);
  return (
    <WrappedStory
      key={wrapped.year}
      label={`${wrapped.year} Wrapped`}
      cards={cards.map((card) => ({ id: card.id, card: <Card card={card} wrapped={wrapped} /> }))}
    />
  );
}

/** Text is sized in cqw, a share of the card's width, so a card looks the same at every size. */
function Card({ card: { id, say, sub }, wrapped }: { card: WrappedCard; wrapped: Wrapped }) {
  const isRoast = id === "roast";
  const colors = isRoast
    ? { ink: "var(--page)", paper: "var(--brand-50)" }
    : { ink: "var(--brand-50)", paper: "var(--page)" };
  // Long lines (a big month's roast, a long repo name) step down so they always fit.
  const size = isRoast
    ? say.length > 75 ? "text-[11cqw]" : "text-[13cqw]"
    : say.length > 30 ? "text-[8cqw]" : "text-[9.6cqw]";

  return (
    <div
      className={`@container relative aspect-[9/16] overflow-hidden rounded-card border border-brand-50 ${
        isRoast ? "bg-brand-50 text-page" : "bg-page text-brand-50"
      }`}
    >
      <WrappedArt id={id} wrapped={wrapped} {...colors} />
      <div
        className={`absolute inset-x-0 px-[6.5cqw] ${
          textAtTop[id] ? "top-[9cqw]" : "bottom-[9cqw]"
        }`}
      >
        <p
          className={`text-balance font-heading font-semibold leading-[1.1] tracking-tight wrap-anywhere ${size} ${
            isRoast ? "" : "line-clamp-4"
          }`}
        >
          {say}
        </p>
        <p
          className={`text-[5.4cqw] leading-snug mt-[3cqw] wrap-anywhere ${isRoast ? "" : "text-brand-300"}`}
        >
          {sub}
        </p>
      </div>
    </div>
  );
}

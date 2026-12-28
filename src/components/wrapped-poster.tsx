import { Buddy } from "@/components/wrapped-art";
import type { SavedWrapped } from "@/lib/wrapped-saved";

export const posterSize = { width: 1080, height: 1920 };

/* The dark theme's colors by value: a picture has no CSS variables. */
const ink = "#f2f6f4";
const paper = "#060a08";
const muted = "#9db0a5";

const INNER = posterSize.width - 2 * 80;
const CHART = 330;

/** From 10,000 up a full number is wider than its column. */
const monthCount = (count: number) =>
  count.toLocaleString("en-US", count < 10_000 ? {} : { notation: "compact", maximumFractionDigits: 0 });

/**
 * The saved Wrapped: a tall poster for stories. Drawn by next/og, so only inline styles, and every
 * box with more than one child is a flex box. Called as a function, not used as a component.
 */
export function wrappedPoster(
  { name, login }: { name: string; login?: string },
  { year, roast, facts, months, firstMonth, currentMonth }: SavedWrapped,
) {
  const peak = Math.max(1, ...months.map(({ count }) => count));
  const step = INNER / 12;
  const isCovered = (index: number) => index >= firstMonth && index <= currentMonth;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: paper,
        color: ink,
        fontFamily: "Sora",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", gap: 16, fontSize: 34, maxWidth: INNER, whiteSpace: "nowrap" }}>
          {/* A long name is cut short, the username never is. */}
          {login && <div style={{ flexShrink: 0 }}>{`@${login}`}</div>}
          {name && <div style={{ color: muted, overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>}
        </div>
        <div style={{ fontSize: 92, letterSpacing: -3, marginTop: 6 }}>{`${year} on GitHub`}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <svg width={230} height={196} viewBox="0 0 230 196" style={{ marginLeft: 48 }}>
          {/* Called, not used as a tag: next/og only takes plain elements inside an svg. */}
          {Buddy({ x: 0, y: 0, size: 230, mood: "smug", ink, paper })}
        </svg>
        {/* The character peeks over the roast: same ink, one line between them. */}
        <div
          style={{
            display: "flex",
            background: ink,
            color: paper,
            marginTop: 6,
            borderRadius: 56,
            padding: "56px 60px 64px",
            fontSize: roast.length > 75 ? 68 : 78,
            lineHeight: 1.12,
            letterSpacing: -2,
          }}
        >
          {roast}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {facts.map((fact) => (
          <div key={fact} style={{ display: "flex", alignItems: "center", fontSize: 40, letterSpacing: -0.5 }}>
            {/* Not an svg: next/og needs about a quarter of a second for each one. */}
            <div style={{ width: 28, height: 28, borderRadius: 7, background: ink, marginRight: 24 }} />
            {fact}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <svg width={INNER} height={CHART} viewBox={`0 0 ${INNER} ${CHART}`}>
          <defs>
            <pattern id="bar" width={11} height={11} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={3} height={11} fill={ink} />
            </pattern>
          </defs>
          {months.map(({ month, count }, index) => {
            const height = Math.max(4, (count / peak) * (CHART - 4));
            return (
              <rect
                key={month}
                x={index * step + 8}
                y={CHART - height - 2}
                width={step - 16}
                height={height}
                rx={Math.min(10, height / 2)}
                fill={count === peak ? ink : "url(#bar)"}
                stroke={ink}
                strokeWidth={2.5}
                opacity={isCovered(index) ? 1 : 0.35}
              />
            );
          })}
        </svg>
        <div style={{ display: "flex", marginTop: 14 }}>
          {months.map(({ month, count }, index) => (
            <div
              key={month}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: step,
                fontSize: 24,
                color: count === peak ? ink : muted,
              }}
            >
              <div>{month}</div>
              <div style={{ marginTop: 4 }}>{isCovered(index) ? monthCount(count) : ""}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: 38, letterSpacing: -1 }}>g-track</div>
    </div>
  );
}

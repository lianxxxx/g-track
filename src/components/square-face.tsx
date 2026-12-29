/* The square with a face. No imports on purpose: the error screens use it in the browser, so
   anything imported here is sent with every page. */

export type Mood = "happy" | "asleep" | "wow" | "smug" | "cool" | "wink" | "love";
/** `ink` draws and `paper` is what's behind it. Both are CSS colors. */
export type Colors = { ink: string; paper: string };

/** The character: a solid square with a face, `size` units wide. */
export function Buddy({ x, y, size, mood, ink, paper }: { x: number; y: number; size: number; mood: Mood } & Colors) {
  const line = { fill: "none", stroke: paper, strokeWidth: 1.6, strokeLinecap: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 26})`}>
      <g className="wrapped-buddy">
        <rect width={26} height={26} rx={6} fill={ink} />
        {mood === "asleep" && <path d="M6 12q2 2 4 0M16 12q2 2 4 0M12 17h2" {...line} />}
        {mood === "smug" && (
          <g>
            <path d="M5.5 10h5M15.5 10h5M10 17.5q4 1.5 7-1.5" {...line} />
            <circle cx={9} cy={11.8} r={1.5} fill={paper} />
            <circle cx={19} cy={11.8} r={1.5} fill={paper} />
          </g>
        )}
        {mood === "wink" && (
          <g>
            <circle cx={8} cy={11} r={1.8} fill={paper} />
            <path d="M15.5 11.5q2.5-2.5 5 0M10 15.5q3 3 6 0" {...line} />
          </g>
        )}
        {mood === "love" && (
          <g>
            <path
              d="M8 14l-3.2-3.2a1.9 1.9 0 0 1 3.2-2 1.9 1.9 0 0 1 3.2 2zM18 14l-3.2-3.2a1.9 1.9 0 0 1 3.2-2 1.9 1.9 0 0 1 3.2 2z"
              fill={paper}
            />
            <path d="M10 17q3 3 6 0" {...line} />
          </g>
        )}
        {mood === "cool" && (
          <g>
            <path d="M4 9h18" {...line} />
            <path
              d="M5 9h7v2a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM14 9h7v2a3 3 0 0 1-3 3h-1a3 3 0 0 1-3-3z"
              fill={paper}
            />
            <path d="M10 18.5q4 1.5 6.5-1.5" {...line} />
          </g>
        )}
        {(mood === "happy" || mood === "wow") && (
          <>
            <circle cx={8} cy={11} r={mood === "wow" ? 2.4 : 1.8} fill={paper} />
            <circle cx={18} cy={11} r={mood === "wow" ? 2.4 : 1.8} fill={paper} />
            {mood === "wow" ? (
              <ellipse cx={13} cy={18} rx={1.8} ry={2.4} fill={paper} />
            ) : (
              <path d="M10 15.5q3 3 6 0" {...line} />
            )}
            <path d="M4 15.5h2M20 15.5h2" {...line} strokeWidth={1.2} opacity={0.6} />
          </>
        )}
      </g>
    </g>
  );
}

/** The character from the Wrapped cards on its own, at the size of a contribution square or a bit bigger. */
export function SquareFace({ className, mood = "happy" }: { className: string; mood?: Mood }) {
  return (
    <svg viewBox="0 0 26 26" aria-hidden className={className}>
      <Buddy x={0} y={0} size={26} mood={mood} ink="var(--brand-50)" paper="var(--page)" />
    </svg>
  );
}

import { type CardId, snakePath } from "@/lib/wrapped-cards";
import type { Wrapped } from "@/lib/wrapped";

/* Drawings for the Wrapped story cards. Everything is built from contribution squares on one grid
   of 8 x 15 cells, and every number drawn is the real one. The squares with a face are one
   character that turns up on every card. */

const CELL = 30;
const SIZE = 26;

type Mood = "happy" | "asleep" | "wow" | "smug";
/** `ink` draws and `paper` is what's behind it. Both are CSS colors. */
type Colors = { ink: string; paper: string };

/** The character: a solid square with a face, `size` units wide. */
function Buddy({ x, y, size, mood, ink, paper }: { x: number; y: number; size: number; mood: Mood } & Colors) {
  const line = { fill: "none", stroke: paper, strokeWidth: 1.6, strokeLinecap: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 26})`}>
      <g className="wrapped-buddy">
        <rect width={26} height={26} rx={6} fill={ink} />
        {mood === "asleep" && <path d="M6 12q2 2 4 0M16 12q2 2 4 0M12 17h2" {...line} />}
        {mood === "smug" && (
          <>
            <path d="M5.5 10h5M15.5 10h5M10 17.5q4 1.5 7-1.5" {...line} />
            <circle cx={9} cy={11.8} r={1.5} fill={paper} />
            <circle cx={19} cy={11.8} r={1.5} fill={paper} />
          </>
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

/** One contribution square. Level 0 is empty, 1 to 3 get denser hatching, 4 is solid ink. */
function Square({
  x, y, size = SIZE, level, hatch, ink, faint = false,
}: {
  x: number; y: number; size?: number; level: number; hatch: string; ink: string; faint?: boolean;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={size}
      height={size}
      rx={size * 0.23}
      fill={level === 0 ? "none" : level === 4 ? ink : `url(#${hatch}-${level})`}
      stroke={ink}
      strokeOpacity={faint ? 0.14 : level === 0 ? 0.5 : 1}
    />
  );
}

const heart = [".##..##.", "########", "########", "########", ".######.", "..####..", "...##..."];
const house = ["...##...", "..####..", ".######.", "########", ".######.", ".##..##.", ".##..##."];
const cellsOf = (shape: string[]) =>
  shape.flatMap((line, row) => [...line].flatMap((char, column) => (char === "#" ? [[column, row] as const] : [])));

/** The art area starts at this grid row; the words fill the rest of the card. */
export const textAtTop: Record<CardId, boolean> = {
  total: true, active: false, streak: true, month: false, weekday: true, day: false, repo: true, roast: false,
};

export function WrappedArt({ id, wrapped, ink, paper }: { id: CardId; wrapped: Wrapped } & Colors) {
  const colors = { ink, paper };
  const hatch = `wrapped-${id}`;
  const square = { ink, hatch };
  const top = textAtTop[id] ? 5 : 0;

  return (
    <svg viewBox="0 0 270 480" width="100%" height="100%" aria-hidden>
      <defs>
        {[7, 5, 3.4].map((gap, index) => (
          <pattern
            key={gap}
            id={`${hatch}-${index + 1}`}
            width={gap}
            height={gap}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width={1.4} height={gap} fill={ink} />
          </pattern>
        ))}
      </defs>
      <g transform={`translate(17 ${17 + top * CELL})`}>{draw()}</g>
    </svg>
  );

  /** Empty squares of the 8 x `rows` grid, leaving out the cells `taken` by the drawing. */
  function empty(rows: number, taken: (column: number, row: number) => boolean) {
    return Array.from({ length: rows * 8 }, (_, index) => [index % 8, Math.floor(index / 8)])
      .filter(([column, row]) => !taken(column, row))
      .map(([column, row]) => (
        <Square key={`${column}-${row}`} x={column * CELL} y={row * CELL} level={0} faint {...square} />
      ));
  }

  function draw() {
    switch (id) {
      case "total": {
        // 18 across, with a 3 x 3 gap in the last corner for the buddy: 369 places, one per day.
        const step = 236 / 18;
        // Against the usual active day, so one huge day doesn't make every other one look quiet.
        const usual = wrapped.total / wrapped.activeDays;
        const levelOf = (count: number) => {
          if (count === wrapped.topDay?.count) return 4;
          return count > usual * 1.3 ? 3 : count > usual * 0.7 ? 2 : 1;
        };
        const places = Array.from({ length: 18 * 21 }, (_, index) => [index % 18, Math.floor(index / 18)]).filter(
          ([column, row]) => column < 15 || row < 18,
        );
        return (
          <>
            {wrapped.daily.map((count, index) => (
              <Square
                key={index}
                x={places[index][0] * step}
                y={places[index][1] * step}
                size={step - 2.4}
                level={count ? levelOf(count) : 0}
                faint={count === null}
                {...square}
              />
            ))}
            <Buddy x={15 * step} y={18 * step} size={step * 3 - 2.4} mood="happy" {...colors} />
          </>
        );
      }

      case "active": {
        const cells = cellsOf(heart).reverse();
        const filled = Math.max(1, Math.round((cells.length * wrapped.activeDays) / wrapped.daysSoFar));
        return (
          <>
            {empty(9, (column, row) => heart[row - 1]?.[column] === "#")}
            {cells.map(([column, row], index) => (
              <Square
                key={`${column}-${row}`}
                x={column * CELL}
                y={(row + 1) * CELL}
                level={index < filled ? 2 : 0}
                {...square}
              />
            ))}
            <rect x={3 * CELL - 4} y={3 * CELL - 4} width={64} height={64} rx={15} fill={paper} />
            <Buddy x={3 * CELL} y={3 * CELL} size={56} mood="happy" {...colors} />
          </>
        );
      }

      case "streak": {
        const path = snakePath(wrapped.longestStreak);
        const [headColumn, headRow] = path[path.length - 1];
        return (
          <>
            {empty(9, (column, row) => path.some(([x, y]) => x === column && y === row))}
            {path.slice(0, -1).map(([column, row], index) => (
              <Square
                key={`${column}-${row}`}
                x={column * CELL}
                y={row * CELL}
                level={index % 2 ? 1 : 3}
                {...square}
              />
            ))}
            <Buddy x={headColumn * CELL - 5} y={headRow * CELL - 5} size={36} mood="happy" {...colors} />
          </>
        );
      }

      case "month": {
        const peak = Math.max(1, ...wrapped.months.map(({ count }) => count));
        const best = wrapped.months.findIndex(({ count }) => count === peak);
        const step = 236 / 12;
        const base = 9 * CELL - 4;
        const height = (count: number) => (count > 0 ? Math.max(1, Math.round((count / peak) * 10)) : 0);
        const buddyX = Math.min(236 - 38, Math.max(0, best * step + step / 2 - 20));
        return (
          <>
            {wrapped.months.map(({ month, count }, index) =>
              Array.from({ length: height(count) }, (_, level) => (
                <Square
                  key={`${month}-${level}`}
                  x={index * step}
                  y={base - (level + 1) * step}
                  size={step - 3}
                  level={index === best ? 4 : 2}
                  {...square}
                />
              )),
            )}
            <path d={`M0 ${base + 2}H236`} stroke={ink} strokeLinecap="round" />
            <path
              d={`M${buddyX + 31} ${base - 10 * step - 38}v-24l13 6-13 6`}
              fill="none"
              stroke={ink}
              strokeWidth={1.8}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Buddy x={buddyX} y={base - 10 * step - 40} size={38} mood="happy" {...colors} />
          </>
        );
      }

      case "weekday": {
        // Seven squares like a week on the graph, Sunday first. The best day is up, the rest sleep.
        const best = wrapped.weekday;
        const floor = 7 * CELL - 4;
        return (
          <>
            {empty(3, () => false)}
            {Array.from({ length: 7 }, (_, day) => {
              const x = day * 28 + (day > best ? 42 : 0);
              return day === best ? (
                <g key={day}>
                  <path
                    d={`M${x + 14} ${floor - 72}l-3-17 11 8 7-12 7 12 11-8-3 17z`}
                    fill={`url(#${hatch}-3)`}
                    stroke={ink}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                  <Buddy x={x} y={floor - 66} size={66} mood="happy" {...colors} />
                </g>
              ) : (
                <g key={day}>
                  <Buddy x={x} y={floor - 24} size={24} mood="asleep" {...colors} />
                  <path
                    d={`M${x + 13} ${floor - 38}h6l-6 7h6`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.7}
                  />
                </g>
              );
            })}
            <path d={`M0 ${floor + 4}H236`} stroke={ink} strokeLinecap="round" />
            <g transform={`translate(0 ${8 * CELL})`}>{empty(2, () => false)}</g>
          </>
        );
      }

      case "day":
        return (
          <>
            {empty(9, (column, row) => column > 0 && column < 7 && row > 0 && row < 8)}
            <Buddy x={CELL} y={CELL + 15} size={176} mood="wow" {...colors} />
          </>
        );

      case "repo":
        return (
          <>
            {empty(9, (column, row) => house[row - 1]?.[column] === "#" || (row > 5 && row < 8 && column > 2 && column < 5))}
            {cellsOf(house).map(([column, row]) => (
              <Square
                key={`${column}-${row}`}
                x={column * CELL}
                y={(row + 1) * CELL}
                level={row < 4 ? 3 : 1}
                {...square}
              />
            ))}
            <Buddy x={3 * CELL} y={6 * CELL} size={56} mood="happy" {...colors} />
          </>
        );

      case "roast":
        return (
          <>
            {Array.from({ length: 24 }, (_, index) => [index % 8, Math.floor(index / 8)])
              .filter(([column]) => column > 3)
              .map(([column, row]) => (
                <Square
                  key={`${column}-${row}`}
                  x={column * CELL}
                  y={row * CELL}
                  level={[0, 2, 1, 3, 0, 1, 3, 2, 1, 0, 2, 1][(column - 4) * 3 + row]}
                  {...square}
                />
              ))}
            <Buddy x={0} y={0} size={86} mood="smug" {...colors} />
          </>
        );
    }
  }
}

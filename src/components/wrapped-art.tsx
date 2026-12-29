import { Buddy, type Colors } from "@/components/square-face";
import { type CardId, dayLevel, filledCells, isAwake, isBest, monthHeights, snakePath } from "@/lib/wrapped-cards";
import type { Wrapped } from "@/lib/wrapped";

/* Drawings for the Wrapped story cards. Everything is built from contribution squares on one grid
   of 8 x 15 cells. Hatched and solid squares that count something use the real numbers; the house
   and the giant square are only pictures. The square with a face is one character that turns up
   on every card. */

const CELL = 30;
const SIZE = 26;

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

/** Where the words go. The drawing gets the other 9 or 10 rows. */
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
                level={dayLevel(wrapped, count ?? 0)}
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
        const filled = filledCells(cells.length, wrapped.activeDays, wrapped.daysSoFar);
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
        const heights = monthHeights(wrapped.months.map(({ count }) => count));
        const best = wrapped.months.reduce((top, { count }, index, all) => (count > all[top].count ? index : top), 0);
        const step = 236 / 12;
        const base = 9 * CELL - 4;
        const buddyX = Math.min(236 - 38, Math.max(0, best * step + step / 2 - 20));
        return (
          <>
            {wrapped.months.map(({ month }, index) =>
              Array.from({ length: heights[index] }, (_, level) => (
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
        // Seven squares like a week on the graph, Sunday first. Days that did less than half sleep.
        const { weekdays } = wrapped;
        const best = weekdays.findIndex((_, day) => isBest(weekdays, day));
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
                  <Buddy x={x} y={floor - 24} size={24} mood={isAwake(weekdays, day) ? "happy" : "asleep"} {...colors} />
                  {!isAwake(weekdays, day) && <path
                    d={`M${x + 13} ${floor - 38}h6l-6 7h6`}
                    fill="none"
                    stroke={ink}
                    strokeWidth={1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.7}
                  />}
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

      case "roast": {
        // The last 12 days covered.
        const recent = wrapped.daily.filter((count) => count !== null).slice(-12);
        return (
          <>
            {Array.from({ length: 24 }, (_, index) => [index % 8, Math.floor(index / 8)])
              .filter(([column]) => column > 3)
              .map(([column, row]) => (
                <Square
                  key={`${column}-${row}`}
                  x={column * CELL}
                  y={row * CELL}
                  level={dayLevel(wrapped, recent[row * 4 + column - 4] ?? 0)}
                  {...square}
                />
              ))}
            <Buddy x={0} y={0} size={86} mood="smug" {...colors} />
          </>
        );
      }
    }
  }
}

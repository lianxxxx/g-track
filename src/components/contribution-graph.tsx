import { type Mood, SquareFace } from "@/components/square-face";
import { inkCell } from "@/components/stat-charts";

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

/* "g-track" in contribution squares. The g's tail reaches down into the ground. */
const word = [
  ".........#...............#..",
  ".###....###.#.#..###..##.#.#",
  "#..#.....#..##..#..#.#...##.",
  "#..#.##..#..#...#..#.#...##.",
  ".###.....##.#....###..##.#.#",
  "...#........................",
  "###.........................",
];

const ROWS = 8;
/** Rows of squares under the whole thing, for the word to stand on. */
const GROUND = 3;

/* How many squares are stacked in each column beside the word. */
const leftStacks = [3, 4, 6, 6, 4, 5, 3];
const rightStacks = [4, 5, 4, 7, 7, 5, 3];
const stacks = [...leftStacks, ...Array.from(word[0], () => GROUND), ...rightStacks];
const wordStart = leftStacks.length;
/** Stacks left out on phones, so there's room for the rest. What stays still goes up and down again. */
const notOnPhones = new Set([0, 5, 6, 36, 37, 41]);

/* A few squares of the stacks and the ground have a face, as "column,row", each in another mood.
   Kept off the row right under the letters, where a solid square would look like part of the word. */
const faces = new Map<string, Mood>([
  ["1,6", "happy"],
  ["3,3", "wow"],
  ["15,6", "asleep"],
  ["21,7", "wink"],
  ["30,6", "love"],
  ["36,6", "smug"],
  ["39,3", "cool"],
]);

/* The hatching of `inkCell` is spaced for bigger squares: at 6px only its corners would show. These
   redraw it for phones, one line through the middle and a dense one, with a thinner outline. */
const phoneCell = [
  "",
  "max-sm:border-[0.7px]",
  "max-sm:border-[0.7px] max-sm:bg-[linear-gradient(135deg,transparent_calc(50%-0.4px),var(--brand-400)_calc(50%-0.4px)_calc(50%+0.4px),transparent_calc(50%+0.4px))]",
  "max-sm:border-[0.7px] max-sm:bg-[repeating-linear-gradient(135deg,var(--brand-50)_0_0.8px,transparent_0.8px_1.9px)]",
];

const rand = mulberry32(20260825);

/* Column by column, like GitHub's graph. The letters are the only green and the faces the only
   solid ink, so the word is easy to read. No level means there's only sky. */
const cells = stacks.flatMap((height, column) =>
  Array.from({ length: ROWS }, (_, row) => {
    const r = rand();
    const letterColumn = column - wordStart;
    const isBesideWord = letterColumn < 0 || letterColumn >= word[0].length;
    const isLetter = word[row]?.[letterColumn] === "#";
    const isStack = row >= ROWS - height;
    const level = !isStack ? null : r < 0.4 ? 1 : r < 0.85 || !isBesideWord ? 2 : 3;
    const mood = faces.get(`${column},${row}`);
    const look = isLetter ? "bg-accent-primary" : level === null || mood ? "" : `${inkCell[level]} ${phoneCell[level]}`;
    return { look, mood, onPhones: !notOnPhones.has(column) };
  }),
);

/** Decorative hero art: a skyline of contribution squares with "g-track" in the middle. On phones it
 *  gets 286px, which makes every square exactly 6px, with smaller corners so they don't turn round. */
export function ContributionGraph() {
  return (
    <div
      aria-hidden
      className="grid w-full grid-flow-col grid-cols-[repeat(36,minmax(0,1fr))] grid-rows-8 gap-[2px] sm:gap-[3px] sm:grid-cols-[repeat(42,minmax(0,1fr))] md:gap-1"
    >
      {cells.map(({ look, mood, onPhones }, index) => (
        <span
          key={index}
          className={`relative aspect-square rounded-[1.5px] sm:rounded-[3px] ${look} ${
            onPhones ? "" : "hidden sm:block"
          }`}
        >
          {mood && <SquareFace mood={mood} className="absolute inset-0 h-full w-full" />}
        </span>
      ))}
    </div>
  );
}

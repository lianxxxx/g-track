# Design rules

How g-track looks. Follow these for every page, landing and dashboard alike.

## Radius

Tokens live in `src/app/globals.css` (`@theme`).

| Token | Size | Use for |
|---|---|---|
| `rounded-btn` | 10px | Primary buttons (Sign in, Start larping, Sync) |
| `rounded-item` | 8px | Nav items, secondary buttons, icon buttons, menu items, inputs |
| `rounded-chip` | 6px | Small badges and chips |
| `rounded-card` | 20px | Panels and dropdown menus |

Use `rounded-full` only for things that are actually round: avatars, dots, knobs.

## Buttons

- **Primary:** `h-10 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950`, hover `bg-accent-primary-hover`. Hero-size buttons go up to `h-12 px-6`. Anything that signs in carries the GitHub icon (`FiGithub`).
- **Secondary:** `h-10 rounded-item border border-glass-border bg-glass px-3.5 text-sm text-brand-100`, hover `border-brand-600`.
- **Icon only:** `h-10 w-10 rounded-item border border-glass-border bg-glass`, same hover.
- **Active nav item:** `border-accent-primary/60` with the green hatch background.
- Every button keeps a visible `focus-visible` outline in the accent color.

## Icons

- react-icons Feather set (`react-icons/fi`), `strokeWidth={1.75}`, `h-4 w-4` in buttons and `h-5 w-5` beside text blocks.
- No boxes or tiles around icons. The icon sits on its own.

## Avoid (reads as AI-made)

- Big bold stat numbers as the main element of a card. Write the number into a sentence instead ("2,220 contributions").
- Small icon + label "eyebrows" above a heading.
- Decorative charts that don't help you read the number (swirly lines, gauges, arrows).
- A bordered card around every item. Use spacing first, a single divider line if rows need splitting.
- Gradients and glows.

## Pattern for a list of facts or features

Icon on its own line, then a medium-weight title, then one muted line under it. No card, no eyebrow.

```tsx
<div>
  <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
  <h3 className="mt-4 font-medium text-brand-50">Title</h3>
  <p className="mt-1 text-sm leading-6 text-brand-300">One plain line.</p>
</div>
```

## Pattern for label and value pairs

For a longer list of short answers (Wrapped), use the bordered rows from `WrappedFacts` in `src/components/wrapped-parts.tsx`: icon and label on the left, the value on the right. This is the one place where every item gets its own border.

## Wrapped story cards

Swipeable cards on `/dashboard/wrapped` and `/wrapped`: one fact each, the roast last, bigger, and in solid ink.

- Everything is drawn from contribution squares on one 8 x 15 grid (`src/components/wrapped-art.tsx`). Squares that count something show the real number. This is the one place where a drawing can be just a picture (the house, the giant square).
- The square with a face is one character, always solid ink. No color, and no props beyond what the fact needs.
- Words are one sentence and one short line, at the top or the bottom.
- One movement only: the character hops when its card arrives, and not with reduced motion.
- A tie has no winner, so its card is left out.
- The row starts at the left edge and ends at the right. The arrows under it are plain chevrons, no box.

## Landing page

Keep it quiet: no cards and no big drawings. The square with a face from the Wrapped cards shows up small and still: on a few squares of the hero skyline (each in another mood), in place of the icon for Wrapped, and in the row under the closing button (from asleep to sunglasses at the end). The footer has a faded one, asleep. The sunglasses are for the landing page and a sync from the last hour on the dashboard.

The hero is a skyline of contribution squares with "g-track" in the middle. The letters are solid green and the faces solid ink, everything else is outlined or hatched, so the word is easy to read. Faces stay one square big: bigger ones were too much.

## Error pages

One face each, in the week above the title: asleep on the 404, shocked on the 500.

## Dashboard

The square with a face shows up three times on the overview, small: after the sync line (its mood follows the last sync), on the end of the activity line (its mood follows the streak), and asleep at the end of the page. Keep it to those, and never on the heatmap, where a solid square means a busy day.

## Bars

Outlined and hatched (`inkHatch`), with solid ink for the peak or a finished goal. See `BarList` and `MonthChart`.

## Copy

Plain and human. No em dashes. Keep the playful voice ("main character", "larping") but no AI-sounding words.

# Wrapped: years, story cards, save

**Goal:** 2026 stays readable after New Year, Wrapped becomes swipeable cards, and it saves as JPEG and PDF.

**Approved by:** the owner's brief of 2026-12-28.

## Constraints

- Step 1 is live before January 1, 2027, 8:00 AM Manila (midnight UTC).
- Current stack only. No migrations. No repo names in saved files.
- Local tests use a throwaway database, never the one in `.env`.
- One branch per step from `dev`; pull request from `dev` to `main`; the owner merges.

## Step 1: years (`feat/wrapped-years`)

- `src/lib/wrapped.ts` (new, pure, tested with a fixed clock):
  - `wrappedYears(days)`: years with at least one contribution, newest first.
  - `pickYear(value, years, now)`: no value gives the newest year (or the current one when there is none), an unknown year gives `null`.
  - `eventWindow(year, now)`: the 90 days up to now, or up to the end of a finished year. Never leaves the year.
  - `summarizeYear({ year, days, events, now })`: all facts plus the roast. A finished year ends on December 31. A year g-track only has part of starts at its first stored day.
- `src/db/queries/wrapped.ts`: loads rows, calls the above, returns `null` for a refused year.
- `/dashboard/wrapped?year=` and `/dashboard/wrapped/image?year=`: refused years are a 404.
- `PeriodMenu` takes the query parameter it sets, so the year picker reuses it.
- Tests: clock at 2027-01-01, 2026 complete, new year not mixed in, sync only upserts, refused years.

## Step 2: story cards (`feat/wrapped-cards`)

- Three designs shown first, the owner picks one.
- One fact per card, the roast last and biggest. Native scroll snap for touch, buttons and arrow keys, no animation with reduced motion, works at 390px.
- The same cards show sample data on the public `/wrapped` page, so they can be checked without login.

## Step 3: save (`feat/wrapped-save`)

- 1080x1920 JPEG and PDF with the month chart. A test fails if a repo name reaches the saved file.

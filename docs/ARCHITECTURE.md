# Architecture

## Purpose

g-track is a developer activity tracking app. It pulls a developer's activity from external sources (GitHub first), normalizes it into a common event model, stores what's relevant, and visualizes it as a dashboard and activity heatmap.

## MVP flow

1. User signs in with GitHub (Better Auth + GitHub OAuth).
2. g-track fetches the user's GitHub activity via Octokit using their OAuth token.
3. Raw GitHub data is normalized into `activity_events`.
4. Relevant data is stored in Neon Postgres via Drizzle; daily aggregates are derived from it.
5. The dashboard reads the stored data and renders the heatmap and charts.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Neon PostgreSQL · Drizzle ORM · Better Auth · GitHub OAuth/API via Octokit · Zod

## Layers

| Layer | Lives in | Responsibility |
|---|---|---|
| Routes & pages | `src/app/` | Pages, layouts, API route handlers. Server Components read data through `src/db/` queries. No external API calls from UI code. |
| Components | `src/components/` | Presentational UI and hand-built SVG charts (heatmap, stat charts). No data access. |
| Auth | `src/lib/auth*` | Better Auth config, GitHub OAuth provider, session helpers, access to the stored GitHub token. |
| GitHub integration | `src/lib/github*` | Octokit client, fetching activity, mapping GitHub payloads → `activity_events`. The only place that knows GitHub API shapes. |
| Sync | `src/lib/sync.ts`, `src/app/api/sync`, `src/app/api/cron/sync` | `syncGitHubUser` orchestrates fetch → normalize → store: the contribution calendar into `contribution_days`, events into `activity_events` (pruning rebased commit copies), then updates sync state. `claimSync` lets one sync per user run at a time, with a one minute cooldown after it. Called by the Sync button (`POST /api/sync`, session token) and a daily Vercel Cron (`GET /api/cron/sync`, `CRON_SECRET`, token looked up by user id through Better Auth). |
| Database | `src/db/` | Drizzle schema, migrations, query functions. The only layer that touches the database. |
| Validation | Zod at boundaries | Route bodies, env vars, any untrusted input. GitHub responses use Octokit's types, except the two that don't match them: event payloads and the GraphQL calendar. |

## Data flow

```
Browser
  │  sign in with GitHub
  ▼
Auth (src/lib/auth) ──── GitHub OAuth ────► GitHub
  │  session + GitHub access token
  ▼
Sync (server)
  │
  ├─► GitHub client (src/lib/github) ── Octokit ──► GitHub API
  │        │  commits, PRs, issues, reviews, ...
  │        ▼
  │     normalize ──► activity_events rows
  │
  ▼
Drizzle queries (src/db) ──► Neon Postgres
  │     users/auth · projects · activity_events · contribution_days · integrations
  ▼
Dashboard (src/app + src/components)
        heatmap · activity charts
```

## Data model

- **users / auth tables**: owned by Better Auth (user, session, account incl. GitHub token, verification). GitHub tokens are encrypted in production with `BETTER_AUTH_SECRET`. Every other table cascades from `user`, so deleting the account in Settings removes everything.
- **projects**: the unit activity is attributed to (a GitHub repository for now), linked to a user.
- **activity_events**: the normalized event model and the core of the system. One row per activity: `user_id`, `project_id`, `source` (`github` today), `type` (commit, pr_opened, pr_merged, issue, review, …), `occurred_at`, `external_id` (for dedup), plus minimal metadata. Every source, current and future, feeds this table; the dashboard reads its recent activity list from it.
- **contribution_days**: per-user daily counts from GitHub's contribution calendar, the numbers behind the graph on a GitHub profile. A full year, and private contributions are included as counts when the user has "Include private contributions on my profile" on. Powers the heatmap and the dashboard stats (total, streak, busiest day). Syncs only add or update days, never delete them, so finished years stay readable in Wrapped (`/dashboard/wrapped?year=`). Wrapped opens last year through January, then the current year (or the newest year with contributions when that one is empty), and refuses years without any. Finished years with under 30 days covered are left out too. The year logic is in `src/lib/wrapped.ts`.
- **profiles**: per-user g-track settings plus the GitHub login (saved on every sync, so the row only exists after the first one). `is_public` (opt-in, off by default) turns on the public profile `/u/<login>` and the README badge `/badge/<login>`, which only ever show counts, never titles or repos. `weekly_goal` drives the goal progress on the dashboard. Logins are looked up case-insensitively; the newest sync wins if a renamed login gets claimed by someone else.
- **integrations / sync state**: per-user, per-source connection and sync cursor (`last_synced_at`, last seen event, status) so fetches are incremental and failures are visible.

## Sources

- **Current:** GitHub only, through the Events API. It reaches back about 90 days and 300 events, so a sync is a rolling window rather than a full history. Event payloads no longer carry a push's commit list, so each push is expanded through the compare API (`before...head`) to get the individual commits. Pull requests come without a title or link, so those are built from the repo and the number ("Pull request #12"), and a merge arrives as its own `merged` action.
- **Contribution calendar:** fetched through the GraphQL API (`viewer.contributionsCollection.contributionCalendar`) on every sync. It works with the default `read:user` scope, so full-year history and private counts need no extra permissions. The response is Zod-validated because GraphQL has no generated types.
- **Future (planned, not built):** local Git, Claude Code, Codex. They will eventually write to `activity_events` too, that is why the event model is normalized. Do **not** implement or abstract for them now: no provider interfaces, no source registries, no placeholder modules. The `source` column is the only concession.
- **Local CLI:** a Node.js TypeScript CLI will be introduced only when local activity tracking is actually built. Nothing for it exists before then.

## Boundaries

- All database access goes through Drizzle in `src/db/`. No raw SQL or DB clients in routes, components, or `src/lib/`.
- External integrations (GitHub, auth) live in their own modules under `src/lib/`; the rest of the app consumes their typed functions, not Octokit or Better Auth directly.
- Keep the architecture simple. Add a layer, table, or abstraction only when a real requirement appears, not in anticipation of one.

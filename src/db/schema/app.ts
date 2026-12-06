import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

/** Activity sources. GitHub only for now; future sources are added here when actually built. */
export const activitySource = pgEnum("activity_source", ["github"]);

export const activityType = pgEnum("activity_type", [
  "commit",
  "pr_opened",
  "pr_merged",
  "issue_opened",
  "issue_closed",
  "review",
]);

/** The activity types the app tracks, derived from the enum above. */
export type ActivityType = (typeof activityType.enumValues)[number];

export const integrationStatus = pgEnum("integration_status", [
  "idle",
  "syncing",
  "error",
]);

/** The unit activity is attributed to - a GitHub repository for now. */
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Repository name, e.g. "g-track". */
    name: text("name").notNull(),
    /** Full name including owner, e.g. "lianxxxx/g-track". */
    fullName: text("full_name").notNull(),
    /** Source-side identifier (GitHub repository id) for dedup across syncs. */
    externalId: text("external_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("projects_user_external_idx").on(t.userId, t.externalId)],
);

/** Normalized event model - the core of the system. Every source feeds this table. */
export const activityEvents = pgTable(
  "activity_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    source: activitySource("source").notNull(),
    type: activityType("type").notNull(),
    /** Short human-readable label: commit message subject, PR/issue title. */
    title: text("title"),
    /** Link to the event on the source, e.g. a commit or PR URL. */
    url: text("url"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    /**
     * Source-side identifier for dedup, unique per (user, source).
     * Contract: must be globally unique within the source - use GitHub's
     * node_id / Events API id, never a per-repo number (PR/issue number).
     */
    externalId: text("external_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("activity_events_user_source_external_idx").on(
      t.userId,
      t.source,
      t.externalId,
    ),
    index("activity_events_user_occurred_idx").on(t.userId, t.occurredAt),
  ],
);

/**
 * Per-user daily counts from GitHub's contribution calendar: the numbers behind
 * the graph on a GitHub profile. Unlike activity_events (a ~90 day rolling
 * window, public repos only), this covers a full year and includes private
 * contributions as counts when the user allows it. Powers the heatmap and the
 * dashboard stats; activity_events still powers the recent activity list.
 */
export const contributionDays = pgTable(
  "contribution_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Calendar day as GitHub reports it. */
    day: date("day").notNull(),
    count: integer("count").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("contribution_days_user_day_idx").on(t.userId, t.day)],
);

/** Per-user, per-source connection and sync cursor. Makes fetches incremental and failures visible. */
export const integrations = pgTable(
  "integrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    source: activitySource("source").notNull(),
    status: integrationStatus("status").notNull().default("idle"),
    lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
    /** Opaque cursor into the source's event stream (e.g. last seen GitHub event id). */
    syncCursor: text("sync_cursor"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("integrations_user_source_idx").on(t.userId, t.source)],
);

/**
 * Per-user g-track settings plus the GitHub login, which is saved on every sync.
 * The row only exists once the user has synced, since the login comes from GitHub.
 * Public pages (profile, README badge) read it by login and only when isPublic is on.
 */
export const profiles = pgTable(
  "profiles",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    /** GitHub username as GitHub spells it. Lookups are case-insensitive. */
    githubLogin: text("github_login").notNull(),
    /** Opt-in: public profile page and README badge. Off by default. */
    isPublic: boolean("is_public").notNull().default(false),
    /** Events per week the user aims for; null means no goal set. */
    weeklyGoal: integer("weekly_goal"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("profiles_github_login_idx").on(sql`lower(${t.githubLogin})`)],
);

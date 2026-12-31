import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  FiActivity,
  FiCalendar,
  FiFolder,
  FiGithub,
  FiGrid,
  FiLayers,
  FiList,
  FiZap,
} from "react-icons/fi";

import { ActivityFeed } from "@/components/activity-feed";
import { ActivityHeatmap } from "@/components/activity-heatmap";
import { BarList } from "@/components/bar-list";
import { CardHeading } from "@/components/card-heading";
import { CodingHours } from "@/components/coding-hours";
import { DashboardWeek } from "@/components/dashboard-week";
import { PeriodMenu } from "@/components/period-menu";
import { InkCurve } from "@/components/stat-charts";
import { ScrollToHash } from "@/components/scroll-to-hash";
import { type Mood, SquareFace } from "@/components/square-face";
import { SyncButton } from "@/components/sync-button";
import { getActivityOverview } from "@/db/queries/activity";
import { getProfile } from "@/db/queries/profile";
import { getSession } from "@/lib/auth";
import { summarizeContributions } from "@/lib/contribution-stats";
import { plural, timeAgo } from "@/lib/format";
import { parsePeriod, periods, summarizePeriod } from "@/lib/insights";

export const metadata: Metadata = {
  title: "Dashboard",
};

/* No fill: cards are a hairline on the grain canvas, same as the landing bento. */
const card = "rounded-card border border-glass-border";

const DAY_MS = 86_400_000;

/** How many events the recent activity list shows. */
const RECENT_EVENTS = 15;

/** A little roast about how stale the board is, in the same voice as the home page recap. */
function syncQuip(lastSyncedAt: Date): { quip: string; mood: Mood } {
  const age = Date.now() - lastSyncedAt.getTime();
  if (age < DAY_MS / 24) return { quip: "Fresh. Go touch grass.", mood: "cool" };
  if (age < DAY_MS) return { quip: "Still warm.", mood: "happy" };
  if (age < 7 * DAY_MS) return { quip: "Close enough.", mood: "smug" };
  return { quip: "The board misses you.", mood: "asleep" };
}

/** Events per hour (a 1-day window) or per day, oldest first, for the hero's ink line. */
function bucketize(events: { occurredAt: Date }[], days: number) {
  const size = days === 1 ? DAY_MS / 24 : DAY_MS;
  const buckets = Array.from({ length: days === 1 ? 24 : days }, () => 0);
  const now = Date.now();
  for (const event of events) {
    const index = buckets.length - 1 - Math.floor((now - event.occurredAt.getTime()) / size);
    if (index >= 0) buckets[index]++;
  }
  return buckets;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { user } = session;
  // GitHub display names can arrive padded (" Leyanne ").
  const name = user.name.trim();
  const firstName = name.split(/\s+/)[0] || name;
  const period = parsePeriod((await searchParams).period);
  const [{ integration, total, daily, windowed }, profile] = await Promise.all([
    getActivityOverview(user.id),
    getProfile(user.id),
  ]);

  const { streak, longestStreak, monthTrend, busiestDay } = summarizeContributions(daily);
  const insights = summarizePeriod(period, windowed);
  const topRepos = insights.repos.map((repo) => ({ ...repo, href: `/dashboard/repos/${repo.id}` }));
  // A quiet year still counts as synced: zero contributions isn't the same as nothing pulled in yet.
  const hasSynced = Boolean(integration?.lastSyncedAt);
  const commitTimes = windowed
    .filter((event) => event.type === "commit")
    .map((event) => event.occurredAt.toISOString());

  const heroLine = bucketize(insights.events, period.days);
  const streakMood: Mood = streak >= 7 ? "love" : streak > 0 ? "happy" : "asleep";
  const synced = integration?.lastSyncedAt ? syncQuip(integration.lastSyncedAt) : null;

  const trendLine =
    monthTrend.percent === null
      ? `${monthTrend.note}.`
      : `${monthTrend.up ? "Up" : "Down"} ${monthTrend.percent}% ${monthTrend.note}.`;

  /* Same pattern as the landing features: icon, a sentence with the number in it, one muted line. */
  const stats = [
    {
      icon: FiActivity,
      title: plural(total, "contribution"),
      line: trendLine,
    },
    {
      icon: FiZap,
      title: streak > 0 ? `${plural(streak, "day")} in a row` : "No streak right now",
      line: `Your best is ${plural(longestStreak, "day")}.`,
    },
    {
      icon: FiCalendar,
      title: busiestDay === "None" ? "No busiest day yet" : `${busiestDay}s are your busiest`,
      line: "Your most active weekday of the past year.",
    },
  ];

  return (
    <>
      <ScrollToHash />
      <div className="w-full">
        <div className="min-w-0 flex-1">
          <section id="overview" className="scroll-mt-20 lg:scroll-mt-10">
            <div className="flex flex-col gap-6 border-b border-glass-border pb-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {user.image && (
                  <Image
                    src={user.image}
                    alt=""
                    width={56}
                    height={56}
                    className="h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14"
                  />
                )}
                <div>
                  <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-brand-50 sm:text-4xl">
                    Hi, <span className="italic">{firstName}!</span>
                  </h1>
                  <p className="mt-1 text-sm text-brand-300">
                    {integration?.lastSyncedAt && synced ? (
                      <>
                        Synced {timeAgo(integration.lastSyncedAt)}. {synced.quip}
                        <SquareFace mood={synced.mood} className="ml-1.5 inline-block h-4 w-4 align-[-3px]" />
                      </>
                    ) : (
                      "Pull your GitHub activity and the board fills up."
                    )}
                  </p>
                </div>
              </div>
              {/* The empty state below has its own sync button, so these only show once there's data. */}
              {hasSynced && (
                <div className="flex shrink-0 items-start gap-2">
                  <PeriodMenu
                    param="period"
                    label="Time window"
                    options={periods.map(({ key, label }) => ({ key, label }))}
                    current={period.key}
                  />
                  <SyncButton />
                </div>
              )}
            </div>

            {integration?.status === "error" && (
              <p
                role="alert"
                className="mt-8 rounded-item border border-state-error/30 bg-state-error/10 px-4 py-3 text-sm text-state-error"
              >
                The last sync didn&apos;t finish. Try again in a moment.
              </p>
            )}

            {hasSynced && (
              // Reads top-down: the number, then the roast in a quieter voice. The period is in the dropdown.
              // The window's ink line sits beside it as the picture, not under it as a rule.
              <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,24rem)_1fr] md:items-end md:gap-12">
                <div>
                  <p className="flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-medium leading-none tracking-tight text-brand-50 tabular-nums">
                      {insights.total}
                    </span>
                    <span className="text-base text-brand-300">
                      {insights.total === 1 ? "event" : "events"}
                    </span>
                  </p>
                  <p className="mt-4 text-balance text-sm text-brand-300">
                    {insights.roast}
                  </p>
                </div>

                {insights.total > 0 && (
                  <div aria-hidden className="text-brand-50">
                    <InkCurve
                      values={heroLine}
                      width={300}
                      height={60}
                      className="h-24"
                      end={<SquareFace mood={streakMood} className="h-5 w-5" />}
                    />
                  </div>
                )}
              </div>
            )}

            {hasSynced && (
              <DashboardWeek
                events={windowed}
                weeklyGoal={profile?.weeklyGoal ?? null}
                showCount={period.key !== "week"}
              />
            )}
          </section>

          {!hasSynced ? (
            <div className={`${card} mt-12 flex flex-col items-center p-8 text-center sm:p-12`}>
              <span
                aria-hidden
                className="flex h-12 w-12 items-center justify-center rounded-item border border-glass-border text-brand-100"
              >
                <FiGithub className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <h2 className="mt-5 text-lg font-semibold text-brand-50">Nothing synced yet</h2>
              <p className="mt-2 max-w-sm leading-7 text-brand-300">
                Your commits, pull requests, issues, and reviews land here. GitHub keeps about
                90 days of activity, so the first sync covers roughly the last three months.
              </p>
              <div className="mt-7">
                <SyncButton label="Sync my activity" />
              </div>
            </div>
          ) : (
            <>
              <div className="mt-12 mb-12 grid gap-8 md:grid-cols-3">
                {stats.map(({ icon: Icon, title, line }) => (
                  <div key={title}>
                    <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
                    <p className="mt-4 font-medium text-brand-50">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-brand-300">{line}</p>
                  </div>
                ))}
              </div>

              <section
                id="heatmap"
                aria-labelledby="heatmap-heading"
                className={`${card} mt-8 scroll-mt-20 lg:scroll-mt-10 p-5 sm:p-6`}
              >
                <CardHeading id="heatmap-heading" icon={FiGrid} title="Contributions" meta="Past year" />
                <div className="mt-6">
                  <ActivityHeatmap days={daily} />
                </div>
              </section>

              <section
                id="insights"
                aria-label="Insights"
                className="mt-8 grid scroll-mt-20 grid-cols-1 gap-6 md:grid-cols-2 lg:scroll-mt-10"
              >
                <div className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
                  <CardHeading icon={FiLayers} title="By type" meta={period.label} />
                  <BarList rows={insights.byType} empty="No activity in this window." />
                </div>
                <div className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
                  <CardHeading icon={FiFolder} title="Top repos" meta={period.label} />
                  <BarList
                    rows={topRepos}
                    total={insights.total}
                    empty="No repos in this window."
                  />
                </div>
              </section>

              <div id="hours" className="mt-12 mb-12 scroll-mt-20 lg:scroll-mt-10">
                <CodingHours commitTimes={commitTimes} />
              </div>

              <section
                id="activity"
                aria-labelledby="activity-heading"
                className={`${card} mt-8 scroll-mt-20 lg:scroll-mt-10 p-5 sm:p-6`}
              >
                <CardHeading
                  id="activity-heading"
                  icon={FiList}
                  title="Recent activity"
                  meta={`Latest ${RECENT_EVENTS} events`}
                />
                <div className="mt-6">
                  <ActivityFeed
                    events={windowed.slice(0, RECENT_EVENTS)}
                    empty="Nothing in the last 90 days. Suspiciously quiet."
                  />
                </div>
              </section>

              <p className="mt-6 text-xs text-brand-400">
                Contributions and streaks cover your full GitHub year. Everything else uses your
                public GitHub events from the last 90 days.
                <SquareFace mood="asleep" className="ml-1.5 inline-block h-3.5 w-3.5 align-[-3px] opacity-60" />
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { IconType } from "react-icons";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiDownload,
  FiFolder,
  FiLayers,
  FiSun,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { SyncButton } from "@/components/sync-button";
import { getYearWrapped } from "@/db/queries/wrapped";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Wrapped",
  robots: { index: false, follow: false },
};

type Fact = { icon: IconType; title: string; line: string };

function plural(count: number, word: string) {
  return `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;
}

function formatDay(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/* Same pattern as the dashboard stats: icon on its own, a sentence with the number in it, one muted line. */
function FactList({ facts }: { facts: Fact[] }) {
  return (
    <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {facts.map(({ icon: Icon, title, line }) => (
        <div key={title}>
          <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
          <p className="mt-4 font-medium text-brand-50">{title}</p>
          <p className="mt-1 text-sm leading-6 text-brand-300">{line}</p>
        </div>
      ))}
    </div>
  );
}

export default async function WrappedPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=wrapped");

  const { user } = session;
  const name = user.name.trim();
  const wrapped = await getYearWrapped(user.id);
  const { year } = wrapped;

  const yearFacts: Fact[] = [
    {
      icon: FiActivity,
      title: plural(wrapped.total, "contribution"),
      line: `Everything on your GitHub graph since January 1.`,
    },
    {
      icon: FiCheckCircle,
      title: `Active on ${plural(wrapped.activeDays, "day")}`,
      line: `Out of ${wrapped.daysSoFar} so far this year.`,
    },
    {
      icon: FiZap,
      title: `${plural(wrapped.longestStreak, "day")} in a row`,
      line: `Your longest streak in ${year}.`,
    },
  ];
  if (wrapped.busiestMonth) {
    const peak = Math.max(...wrapped.months.map((month) => month.count));
    yearFacts.push({
      icon: FiCalendar,
      title: `${wrapped.busiestMonth} was your busiest month`,
      line: `${plural(peak, "contribution")} that month alone.`,
    });
  }
  if (wrapped.busiestWeekday) {
    yearFacts.push({
      icon: FiSun,
      title: `${wrapped.busiestWeekday}s are your day`,
      line: "Your busiest day of the week.",
    });
  }
  if (wrapped.topDay) {
    yearFacts.push({
      icon: FiAward,
      title: `${plural(wrapped.topDay.count, "contribution")} on ${formatDay(wrapped.topDay.day)}`,
      line: "Your biggest single day. What happened there?",
    });
  }

  const [firstRepo, ...otherRepos] = wrapped.topRepos;
  const { commits, prs, reviews, issues } = wrapped.mix;
  const recentFacts: Fact[] = [
    {
      icon: FiFolder,
      title: firstRepo ? `Most of it went into ${firstRepo.name}` : "No repos in the last 90 days",
      line: firstRepo
        ? otherRepos.length > 0
          ? `Then ${otherRepos.map((repo) => repo.name).join(" and ")}.`
          : `${plural(firstRepo.count, "event")} there.`
        : "Your public events will show up here after your next push.",
    },
    {
      icon: FiLayers,
      title: `${plural(commits, "commit")}, ${plural(prs, "PR")}`,
      line: `Plus ${plural(reviews, "review")} and ${plural(issues, "issue")}.`,
    },
  ];

  // Month boxes: bars scale to the busiest month, months still ahead are dimmed.
  const monthPeak = Math.max(1, ...wrapped.months.map((month) => month.count));
  const currentMonth = new Date().getUTCMonth();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row">
      <DashboardSidebar name={name} email={user.email} image={user.image ?? null} />

      <main className="min-w-0 flex-1 px-6 pb-24 pt-8 lg:pl-6 lg:pr-3 lg:pt-10">
        <div className="flex flex-col gap-6 border-b border-glass-border pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-brand-50 sm:text-4xl">
              Your {year} on <span className="italic">GitHub</span>
            </h1>
            <p className="mt-2 max-w-xl text-balance text-brand-300">
              {wrapped.hasSynced
                ? wrapped.roast
                : "Sync your GitHub first, then come back for the recap."}
            </p>
          </div>
          {wrapped.hasSynced && (
            <a
              href="/dashboard/wrapped/image?download=1"
              download={`g-track-wrapped-${year}.png`}
              className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary sm:self-auto"
            >
              <FiDownload className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Download image
            </a>
          )}
        </div>

        {!wrapped.hasSynced ? (
          <div className="mt-12 flex flex-col items-center rounded-card border border-glass-border p-8 text-center sm:p-12">
            <h2 className="text-lg font-semibold text-brand-50">Nothing to wrap yet</h2>
            <p className="mt-2 max-w-sm leading-7 text-brand-300">
              Your year lives on GitHub. Pull it in once and this page fills up with your
              streaks, your busiest month, and a little roast.
            </p>
            <div className="mt-7">
              <SyncButton label="Sync my activity" />
            </div>
          </div>
        ) : (
          <>
            <section aria-label={`${year} so far`} className="mt-10">
              <FactList facts={yearFacts} />
            </section>

            <section aria-labelledby="months-heading" className="mt-14">
              <h2 id="months-heading" className="font-heading text-lg font-medium text-brand-50">
                Month by month
              </h2>
              <ol className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {wrapped.months.map(({ month, count }, index) => {
                  const isPeak = count > 0 && count === monthPeak;
                  return (
                    <li
                      key={month}
                      className={`rounded-item border bg-glass px-4 py-3 ${
                        isPeak ? "border-accent-primary/50" : "border-glass-border"
                      } ${index > currentMonth ? "opacity-40" : ""}`}
                    >
                      <p className="flex items-center justify-between text-xs text-brand-400">
                        {month}
                        {isPeak && (
                          <span className="flex items-center gap-1 rounded-chip bg-accent-primary px-2 py-0.5 font-medium text-brand-950">
                            <FiTrendingUp className="h-3 w-3" strokeWidth={2} aria-hidden />
                            <span className="sr-only sm:not-sr-only">Busiest</span>
                          </span>
                        )}
                      </p>
                      <p className="mt-1 text-lg font-medium tabular-nums text-brand-50">
                        {count.toLocaleString("en-US")}
                      </p>
                      <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-brand-800">
                        <div
                          className="h-full rounded-full bg-accent-primary"
                          style={{ width: `${(count / monthPeak) * 100}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section aria-labelledby="recent-heading" className="mt-14">
              <h2 id="recent-heading" className="font-heading text-lg font-medium text-brand-50">
                Last 90 days
              </h2>
              <p className="mt-1 text-sm text-brand-400">
                GitHub only shares about 90 days of events, so repos and the mix cover that
                window, not the whole year.
              </p>
              <div className="mt-8">
                <FactList facts={recentFacts} />
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

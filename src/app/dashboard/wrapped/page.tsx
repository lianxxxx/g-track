import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  FiActivity,
  FiAlertCircle,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiDownload,
  FiEye,
  FiFolder,
  FiFolderPlus,
  FiGitCommit,
  FiGitPullRequest,
  FiSun,
  FiZap,
} from "react-icons/fi";

import { PeriodMenu } from "@/components/period-menu";
import { SyncButton } from "@/components/sync-button";
import { MonthChart, type WrappedFact, WrappedFacts } from "@/components/wrapped-parts";
import { getYearWrapped } from "@/db/queries/wrapped";
import { getSession } from "@/lib/auth";
import { plural } from "@/lib/format";
import { coverage, formatDay } from "@/lib/wrapped";

export const metadata: Metadata = {
  title: "Wrapped",
};

export default async function WrappedPage({ searchParams }: PageProps<"/dashboard/wrapped">) {
  const session = await getSession();
  if (!session) redirect("/login?next=wrapped");

  const { user } = session;
  const wrapped = await getYearWrapped(user.id, (await searchParams).year);
  if (!wrapped) notFound();
  const { year, isOver } = wrapped;

  const yearFacts: WrappedFact[] = [
    {
      icon: FiActivity,
      label: "Contributions",
      value: `${wrapped.total.toLocaleString("en-US")} ${coverage(wrapped)}`,
    },
    {
      icon: FiCheckCircle,
      label: "Active days",
      value: `${wrapped.activeDays} out of ${wrapped.daysSoFar}`,
    },
    {
      icon: FiZap,
      label: "Longest streak",
      value: `${plural(wrapped.longestStreak, "day")} in a row`,
    },
  ];
  if (wrapped.busiestMonth) {
    const peak = Math.max(...wrapped.months.map((month) => month.count));
    yearFacts.push({
      icon: FiCalendar,
      label: "Busiest month",
      value: `${wrapped.busiestMonth}, with ${peak.toLocaleString("en-US")}`,
    });
  }
  if (wrapped.busiestWeekday) {
    yearFacts.push({ icon: FiSun, label: "Best weekday", value: wrapped.busiestWeekday });
  }
  if (wrapped.topDay) {
    yearFacts.push({
      icon: FiAward,
      label: "Biggest day",
      value: `${formatDay(wrapped.topDay.day)}, with ${wrapped.topDay.count.toLocaleString("en-US")}`,
    });
  }

  const [firstRepo, ...otherRepos] = wrapped.topRepos;
  const { commits, prs, reviews, issues } = wrapped.mix;
  const recentFacts: WrappedFact[] = [
    ...(firstRepo ? [{ icon: FiFolder, label: "Top repo", value: firstRepo.label }] : []),
    ...(otherRepos.length > 0
      ? [
          {
            icon: FiFolderPlus,
            label: "Also in",
            value: otherRepos.map((repo) => repo.label).join(" and "),
          },
        ]
      : []),
    { icon: FiGitCommit, label: "Commits", value: commits.toLocaleString("en-US") },
    { icon: FiGitPullRequest, label: "Pull requests", value: prs.toLocaleString("en-US") },
    { icon: FiEye, label: "Reviews", value: reviews.toLocaleString("en-US") },
    { icon: FiAlertCircle, label: "Issues", value: issues.toLocaleString("en-US") },
  ];

  return (
    <>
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
        {wrapped.years.length > 0 && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {wrapped.years.length > 1 && (
              <PeriodMenu
                param="year"
                label="Year"
                options={wrapped.years.map((option) => ({ key: `${option}`, label: `${option}` }))}
                current={`${year}`}
              />
            )}
            <a
              href={`/dashboard/wrapped/image?year=${year}&download=1`}
              download={`g-track-wrapped-${year}.png`}
              className="inline-flex h-10 items-center gap-2 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              <FiDownload className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Download image
            </a>
          </div>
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
          <section aria-label={isOver ? `${year}` : `${year} so far`} className="mt-10">
            <WrappedFacts label="Highlights" facts={yearFacts} className="grid sm:grid-cols-2" />
          </section>

          <section aria-labelledby="months-heading" className="mt-14">
            <h2 id="months-heading" className="font-heading text-lg font-medium text-brand-50">
              Month by month
            </h2>
            <MonthChart
              months={wrapped.months}
              firstMonth={Number(wrapped.since.slice(5, 7)) - 1}
              currentMonth={wrapped.currentMonth}
              className="mt-6 h-56"
            />
          </section>

          <section aria-labelledby="recent-heading" className="mt-14">
            <h2 id="recent-heading" className="font-heading text-lg font-medium text-brand-50">
              Last 90 days{isOver && ` of ${year}`}
            </h2>
            <p className="mt-1 text-sm text-brand-400">
              GitHub only shares about 90 days of events, so repos and the mix cover that
              window, not the whole year.
            </p>
            {firstRepo ? (
              <WrappedFacts
                label="Last 90 days"
                facts={recentFacts}
                className="mt-6 grid sm:grid-cols-2"
              />
            ) : (
              <p className="mt-6 text-sm text-brand-300">
                {isOver ? "No public events saved from those days." : "No public events for this year yet."}
              </p>
            )}
          </section>
        </>
      )}
    </>
  );
}

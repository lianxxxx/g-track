import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FiArrowLeft, FiCalendar, FiExternalLink, FiLayers, FiList } from "react-icons/fi";
import { z } from "zod";

import { ActivityFeed } from "@/components/activity-feed";
import { BarList } from "@/components/bar-list";
import { CardHeading } from "@/components/card-heading";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { getRepoEvents, getRepoForUser } from "@/db/queries/repos";
import { getSession } from "@/lib/auth";
import { periods, summarizePeriod } from "@/lib/insights";

export const metadata: Metadata = {
  title: "Repo",
  robots: { index: false, follow: false },
};

/* Same hairline card as the dashboard. */
const card = "rounded-card border border-glass-border";

const WEEK_MS = 7 * 86_400_000;
/** 90 days rounds up to 13 rolling weeks. */
const WEEKS = 13;
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

/** Rolling 7-day buckets, newest first, so "This week" matches the dashboard's week. */
function countByWeek(events: { occurredAt: Date }[]) {
  const now = Date.now();
  const counts = Array.from({ length: WEEKS }, () => 0);
  for (const event of events) {
    const index = Math.floor((now - event.occurredAt.getTime()) / WEEK_MS);
    if (index >= 0 && index < WEEKS) counts[index]++;
  }
  return counts.map((count, index) => ({
    label:
      index === 0
        ? "This week"
        : index === 1
          ? "Last week"
          : `Week of ${shortDate.format(new Date(now - (index + 1) * WEEK_MS))}`,
    count,
  }));
}

const repoId = z.uuid();

export default async function RepoPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const parsed = repoId.safeParse((await params).id);
  if (!parsed.success) notFound();

  const { user } = session;
  const repo = await getRepoForUser(user.id, parsed.data);
  if (!repo) notFound();

  const events = await getRepoEvents(user.id, repo.id);
  const { byType } = summarizePeriod(periods[2], events);
  const weeks = countByWeek(events);
  const peak = Math.max(0, ...weeks.map((week) => week.count));

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row">
      <DashboardSidebar name={user.name.trim()} email={user.email} image={user.image ?? null} />

      <main className="min-w-0 flex-1 px-6 pb-24 pt-8 lg:pl-6 lg:pr-3 lg:pt-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-item text-sm text-brand-300 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary"
        >
          <FiArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Back to the board
        </Link>

        <div className="mt-6 border-b border-glass-border pb-8">
          <h1 className="text-balance break-words text-3xl font-semibold leading-tight tracking-tight text-brand-50 sm:text-4xl">
            {repo.fullName}
          </h1>
          <p className="mt-2 text-sm text-brand-300">
            {events.length === 0
              ? "Nothing here in the last 90 days. Abandoned, or just done?"
              : `${events.length} ${events.length === 1 ? "event" : "events"} in the last 90 days.`}{" "}
            <a
              href={`https://github.com/${repo.fullName}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-100 underline underline-offset-4 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary"
            >
              Open on GitHub
              <FiExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
            </a>
          </p>
        </div>

        {events.length > 0 && (
          <>
            <div className="mt-10 grid gap-3 md:grid-cols-2">
              <section aria-labelledby="types-heading" className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
                <CardHeading id="types-heading" icon={FiLayers} title="By type" meta="Last 90 days" />
                <BarList rows={byType} empty="No activity in this window." />
              </section>

              <section aria-labelledby="weeks-heading" className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
                <CardHeading id="weeks-heading" icon={FiCalendar} title="By week" meta="Last 13 weeks" />
                <ul className="flex flex-col gap-3">
                  {weeks.map((week) => (
                    <li key={week.label}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-brand-100">{week.label}</span>
                        <span className="tabular-nums text-brand-400">{week.count}</span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-[2px] bg-brand-800">
                        {week.count > 0 && (
                          <div
                            className="h-full bg-brand-50"
                            style={{ width: `${(week.count / peak) * 100}%` }}
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section aria-labelledby="events-heading" className={`${card} mt-3 p-5 sm:p-6`}>
              <CardHeading id="events-heading" icon={FiList} title="Events" meta="Newest first" />
              <div className="mt-6">
                <ActivityFeed events={events} showRepo={false} empty="No events yet." />
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

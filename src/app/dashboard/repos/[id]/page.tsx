import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { FiArrowLeft, FiCalendar, FiExternalLink, FiLayers, FiList } from "react-icons/fi";
import { z } from "zod";

import { ActivityFeed } from "@/components/activity-feed";
import { BarList } from "@/components/bar-list";
import { CardHeading } from "@/components/card-heading";
import { getRepoEvents, getRepoForUser } from "@/db/queries/repos";
import { getSession } from "@/lib/auth";
import { plural } from "@/lib/format";
import { periods, summarizePeriod } from "@/lib/insights";

type Props = { params: Promise<{ id: string }> };

const repoId = z.uuid();

/** The repo in the URL, or null when it isn't this user's. Cached, since the title and the page both ask. */
const loadRepo = cache(async (userId: string, id: string) => {
  const parsed = repoId.safeParse(id);
  return parsed.success ? getRepoForUser(userId, parsed.data) : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const session = await getSession();
  const repo = session && (await loadRepo(session.user.id, (await params).id));
  return { title: repo?.name ?? "Repo" };
}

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

export default async function RepoPage({ params }: Props) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { user } = session;
  const repo = await loadRepo(user.id, (await params).id);
  if (!repo) notFound();

  const events = await getRepoEvents(user.id, repo.id);
  const { byType } = summarizePeriod(periods[2], events);
  const weeks = countByWeek(events);

  return (
    <>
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
            : `${plural(events.length, "event")} in the last 90 days.`}{" "}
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
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <section aria-labelledby="types-heading" className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
              <CardHeading id="types-heading" icon={FiLayers} title="By type" meta="Last 90 days" />
              <BarList rows={byType} empty="No activity in this window." />
            </section>

            <section aria-labelledby="weeks-heading" className={`${card} flex flex-col gap-6 p-5 sm:p-6`}>
              <CardHeading id="weeks-heading" icon={FiCalendar} title="By week" meta="Last 13 weeks" />
              <BarList rows={weeks} empty="No activity in this window." />
            </section>
          </div>

          <section aria-labelledby="events-heading" className={`${card} mt-8 p-5 sm:p-6`}>
            <CardHeading id="events-heading" icon={FiList} title="Events" meta="Newest first" />
            <div className="mt-6">
              <ActivityFeed events={events} showRepo={false} empty="No events yet." />
            </div>
          </section>
        </>
      )}
    </>
  );
}

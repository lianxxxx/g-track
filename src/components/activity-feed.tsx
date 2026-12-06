import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEye,
  FiGitCommit,
  FiGitMerge,
  FiGitPullRequest,
} from "react-icons/fi";

import type { ActivityType } from "@/db/schema/app";

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/** "3 hours ago". Server-rendered, so there is no client clock to disagree with. */
export function timeAgo(date: Date) {
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) {
      return relative.format(Math.round(seconds / size), unit);
    }
  }

  return relative.format(Math.round(seconds), "second");
}

/* One event, so singular. The plural labels for counts live in src/lib/insights.ts. */
const typeMeta: Record<ActivityType, { label: string; icon: IconType }> = {
  commit: { label: "Commit", icon: FiGitCommit },
  pr_opened: { label: "Opened a PR", icon: FiGitPullRequest },
  pr_merged: { label: "Merged a PR", icon: FiGitMerge },
  review: { label: "Review", icon: FiEye },
  issue_opened: { label: "Opened an issue", icon: FiAlertCircle },
  issue_closed: { label: "Closed an issue", icon: FiCheckCircle },
};

type FeedEvent = {
  id: string;
  type: ActivityType;
  title: string | null;
  url: string | null;
  occurredAt: Date;
  project: string;
  /** When set, the repo name links to its page. */
  projectId?: string;
};

type Props = {
  events: FeedEvent[];
  /** Off on a repo's own page, where every row is the same repo. */
  showRepo?: boolean;
  empty: string;
};

/** Plain rows split by hairlines: type icon, the title linking out to GitHub, then a muted line. */
export function ActivityFeed({ events, showRepo = true, empty }: Props) {
  if (events.length === 0) return <p className="text-sm text-brand-400">{empty}</p>;

  return (
    <ul className="divide-y divide-glass-border">
      {events.map((event) => {
        const { label, icon: Icon } = typeMeta[event.type];
        const title = event.title?.trim() || "No title, just vibes";

        return (
          <li key={event.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" strokeWidth={1.75} aria-hidden />
            <div className="min-w-0 flex-1">
              {event.url ? (
                <a
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm text-brand-50 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent-primary"
                >
                  {title}
                </a>
              ) : (
                <p className="truncate text-sm text-brand-50">{title}</p>
              )}
              <p className="mt-0.5 truncate text-xs text-brand-400">
                {label}
                {showRepo && (
                  <>
                    {" in "}
                    {event.projectId ? (
                      <Link
                        href={`/dashboard/repos/${event.projectId}`}
                        className="text-brand-300 underline-offset-4 hover:text-brand-50 hover:underline focus-visible:outline-2 focus-visible:outline-accent-primary"
                      >
                        {event.project}
                      </Link>
                    ) : (
                      event.project
                    )}
                  </>
                )}
                {" · "}
                {timeAgo(event.occurredAt)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

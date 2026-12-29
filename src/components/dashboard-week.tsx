import Link from "next/link";

import { inkHatch } from "@/components/stat-charts";
import { plural } from "@/lib/format";

const WEEK_MS = 7 * 86_400_000;

type Props = {
  /** The 90-day event window; only the last two weeks matter here. */
  events: { occurredAt: Date }[];
  /** Events per week the user aims for, or null when there's no goal. */
  weeklyGoal: number | null;
  /** Off when the big number above is already this week's count. */
  showCount: boolean;
};

/** Events in the last 7 days and in the 7 days before that. */
function countWeeks(events: { occurredAt: Date }[]) {
  const now = Date.now();
  let thisWeek = 0;
  let lastWeek = 0;
  for (const event of events) {
    const age = now - event.occurredAt.getTime();
    if (age < WEEK_MS) thisWeek++;
    else if (age < 2 * WEEK_MS) lastWeek++;
  }
  return { thisWeek, lastWeek };
}

/** This week against last week in one sentence, then the weekly goal (or a nudge to set one). */
export function DashboardWeek({ events, weeklyGoal, showCount }: Props) {
  const { thisWeek, lastWeek } = countWeeks(events);

  const diff = thisWeek - lastWeek;
  const change = `${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"}`;
  let compare: string;
  if (showCount) {
    compare = `${plural(thisWeek, "event")} this week, ${diff === 0 ? "same as" : `${change} than`} last week.`;
  } else {
    compare = diff === 0 ? "Same as last week." : `That's ${change} than last week.`;
  }

  return (
    <div className="mt-8 flex flex-col gap-4 text-sm text-brand-300">
      <p>{compare}</p>

      {weeklyGoal ? (
        <div className="max-w-sm">
          <p>
            {thisWeek} of {plural(weeklyGoal, "event")} toward your weekly goal.
            {thisWeek >= weeklyGoal && " Goal hit, main character behavior."}
          </p>
          <div
            role="progressbar"
            aria-label="Weekly goal"
            aria-valuemin={0}
            aria-valuemax={weeklyGoal}
            aria-valuenow={Math.min(thisWeek, weeklyGoal)}
            className="mt-2 h-3 rounded-[4px] border border-brand-700"
          >
            {/* Same outlined bar as the lists below: hatched on the way, solid once the goal is hit. */}
            {thisWeek > 0 && (
              <div
                className={`-m-px h-[calc(100%+2px)] rounded-[4px] border border-brand-50 ${
                  thisWeek >= weeklyGoal ? "bg-brand-50" : inkHatch
                }`}
                style={{ width: `calc(${Math.min(Math.max((thisWeek / weeklyGoal) * 100, 3), 100)}% + 2px)` }}
              />
            )}
          </div>
        </div>
      ) : (
        <Link
          href="/dashboard/settings"
          className="w-fit text-brand-300 underline underline-offset-4 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary"
        >
          Set a weekly goal
        </Link>
      )}
    </div>
  );
}

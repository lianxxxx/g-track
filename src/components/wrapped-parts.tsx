import type { IconType } from "react-icons";

import { inkHatch } from "@/components/stat-charts";

/* Pieces shared by the public Wrapped sample (/wrapped) and the real one (/dashboard/wrapped). */

export type WrappedFact = { icon: IconType; label: string; value: string };

/** Fact rows: icon and label on the left, the answer on the right. */
export function WrappedFacts({
  label,
  facts,
  className = "flex flex-col",
}: {
  label: string;
  facts: WrappedFact[];
  /** Layout of the rows, e.g. a two-column grid. */
  className?: string;
}) {
  return (
    <dl aria-label={label} className={`gap-2 ${className}`}>
      {facts.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="flex items-center justify-between gap-4 rounded-item border border-glass-border bg-glass px-4 py-3"
        >
          <dt className="flex shrink-0 items-center gap-3 text-sm text-brand-300">
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            {label}
          </dt>
          <dd className="min-w-0 text-right text-sm font-medium text-brand-50 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

type MonthChartProps = {
  months: readonly { month: string; count: number }[];
  /** Index of the first month with data: earlier ones are dimmed. */
  firstMonth?: number;
  /** Index of the current month: later ones are dimmed. */
  currentMonth?: number;
  /** Sizing for the chart. It needs a height, since bars are a share of it. */
  className: string;
};

/** Hatched bar per month, the busiest one in solid ink. */
export function MonthChart({ months, firstMonth = 0, currentMonth = 11, className }: MonthChartProps) {
  const peak = Math.max(1, ...months.map(({ count }) => count));

  return (
    <ol aria-label="Contributions by month" className={`flex items-end gap-1.5 sm:gap-2 ${className}`}>
      {months.map(({ month, count }, index) => {
        const isPeak = count === peak;
        return (
          <li
            key={month}
            className={`relative flex h-full min-w-0 flex-1 flex-col items-center justify-end ${
              index < firstMonth || index > currentMonth ? "opacity-40" : ""
            }`}
          >
            {/* Phones only have room for the peak's number. The rest stay readable to screen readers. */}
            <span
              className={`text-[11px] tabular-nums ${
                isPeak ? "font-medium text-brand-50" : "sr-only text-brand-400 sm:not-sr-only"
              }`}
            >
              {count.toLocaleString("en-US")}
            </span>
            <div
              aria-hidden
              className={`mt-1 w-full rounded-t-[4px] border border-brand-50 ${isPeak ? "bg-brand-50" : inkHatch}`}
              style={{ height: `${(count / peak) * 75}%` }}
            />
            <span className={`mt-2 text-[10px] ${isPeak ? "text-brand-50" : "text-brand-400"}`}>
              {month}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

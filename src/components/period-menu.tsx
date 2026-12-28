"use client";

import Link from "next/link";
import { FiCheck, FiChevronDown } from "react-icons/fi";

import { ArtIcon } from "@/components/art-icon";
import { useMenu } from "@/components/use-menu";

type Option = { key: string; label: string };

/** Dropdown for a time window ("Last 7 days", a year). Each option is a link to `?<param>=`, so
 *  the server renders the choice and it survives a reload. */
export function PeriodMenu({
  param,
  label,
  options,
  current,
}: {
  param: string;
  /** What is being picked, for screen readers. */
  label: string;
  options: Option[];
  current: string;
}) {
  const { open, setOpen, rootProps } = useMenu();
  const selected = options.find((option) => option.key === current);

  return (
    <div {...rootProps} className="relative">
      <button
        type="button"
        aria-label={`${label}: ${selected?.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-item border border-glass-border bg-glass px-3.5 text-sm text-brand-100 transition-colors hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-accent-primary"
      >
        {/* Hatched calendar, same line art as the sidebar icons. */}
        <span className="text-brand-300">
          <ArtIcon id="period-calendar" hatched={<rect x={3} y={10} width={18} height={12} />}>
            <rect x={3} y={4} width={18} height={18} rx={2} />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </ArtIcon>
        </span>
        {selected?.label}
        <FiChevronDown
          className={`h-4 w-4 shrink-0 text-brand-300 transition-transform ${open ? "rotate-180" : ""}`}
          strokeWidth={1.75}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute right-0 top-12 z-50 w-max min-w-full rounded-card border border-glass-border bg-brand-900 p-2 light:bg-brand-950"
        >
          {options.map((option) => {
            const isCurrent = option.key === current;
            return (
              <Link
                key={option.key}
                href={`?${param}=${option.key}`}
                scroll={false}
                role="menuitem"
                aria-current={isCurrent ? "true" : undefined}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between gap-4 rounded-item px-3 py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary ${
                  isCurrent ? "text-brand-50" : "text-brand-300 hover:text-brand-50"
                }`}
              >
                {option.label}
                {isCurrent && <FiCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden />}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

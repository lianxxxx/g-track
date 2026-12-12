import Link from "next/link";
import { FiGithub } from "react-icons/fi";

import { BrandMark } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

/** Slim header for the public pages outside the landing page (wrapped, badge, profiles). */
export function PublicPageHeader({ ctaHref, ctaLabel }: { ctaHref: string; ctaLabel: string }) {
  return (
    <header className="mt-6 px-6">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 rounded-item focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
        >
          <BrandMark size={30} alt="" />
          <span className="font-heading text-lg font-semibold tracking-tight text-brand-50">
            g-track
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href={ctaHref}
            className="inline-flex h-10 items-center gap-2 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          >
            <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            {ctaLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}

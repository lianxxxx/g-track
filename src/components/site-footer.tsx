import Link from "next/link";

import { BrandLogo } from "@/components/brand-logo";
import { SquareFace } from "@/components/square-face";
import { site } from "@/lib/site";

const pageLinks = [
  { href: "/wrapped", label: "GitHub Wrapped" },
  { href: "/badge", label: "README badge" },
  { href: "/privacy", label: "Privacy" },
];

/** Sign-off: no border, no button (the CTA section above is the closing call to action).
 *  Links to the other public pages so they are one click from anywhere. */
export function SiteFooter() {
  return (
    <footer className="px-6 pb-12 pt-4">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <Link
          href="/"
          className="flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
        >
          <BrandLogo />
        </Link>

        <p className="mt-3 text-sm text-brand-300">
          Your GitHub, but make it <span className="italic">iconic.</span>
        </p>

        <nav aria-label="Pages" className="mt-6 flex gap-5 text-sm">
          {pageLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-item text-brand-300 underline-offset-4 hover:text-brand-50 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="mt-6 flex items-center gap-2 text-xs text-brand-300">
          © {new Date().getFullYear()} {site.name}
          {/* End of the page, so it's asleep. */}
          <SquareFace mood="asleep" className="h-3.5 w-3.5 opacity-60" />
        </p>
      </div>
    </footer>
  );
}

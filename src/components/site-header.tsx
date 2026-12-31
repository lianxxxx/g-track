"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiArrowRight, FiGithub, FiX } from "react-icons/fi";

import { ArtIcon } from "@/components/art-icon";
import { BrandMark } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  {
    label: "Explore",
    href: "#features",
    icon: (
      <ArtIcon id="nav-explore" hatched={<circle cx={12} cy={12} r={10} />}>
        <circle cx={12} cy={12} r={10} />
        <path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
      </ArtIcon>
    ),
  },
  {
    label: "How it works",
    href: "#how-it-works",
    icon: (
      <ArtIcon id="nav-how" hatched={<path d="M2 17l10 5 10-5-10-5z" />}>
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </ArtIcon>
    ),
  },
  {
    label: "FAQ",
    href: "#faq",
    icon: (
      <ArtIcon id="nav-faq" hatched={<circle cx={12} cy={12} r={10} />}>
        <circle cx={12} cy={12} r={10} />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </ArtIcon>
    ),
  },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement | null>(null);
  /* Which section the reader is currently in, or null while the hero fills the screen. */
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      // The link that had focus is gone now, so it goes back to the button that opened the menu.
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Scrollspy: a section counts as current while it crosses the band sitting
  // 25%-40% down the viewport, so the highlight changes at a natural reading point.
  useEffect(() => {
    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);
    if (sections.length === 0) return;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const current = navLinks.find((link) => visible.has(link.href.slice(1)));
        setActiveId(current ? current.href.slice(1) : null);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className="bg-accent-primary text-brand-950">
        <div className="mx-auto flex min-h-10 w-full max-w-6xl items-center justify-center gap-3 px-6 py-2 text-[13px]">
          <p className="font-medium">GitHub Wrapped is here, private repos included.</p>
          <Link
            href="/wrapped"
            className="group flex shrink-0 items-center gap-1 rounded-chip font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-950"
          >
            <span className="hidden sm:inline">See yours</span>
            <span className="sr-only sm:hidden">See your GitHub Wrapped</span>
            <FiArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              strokeWidth={1.75}
              aria-hidden
            />
          </Link>
        </div>
      </div>

    <header className="sticky top-0 z-50 bg-page/80 backdrop-blur-xl">
      <div className="relative mx-auto grid h-16 w-full max-w-6xl grid-cols-[auto_1fr] items-stretch px-6 md:h-17 md:grid-cols-[auto_1fr_auto]">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 self-center rounded-item pr-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
        >
          <BrandMark size={30} alt="" />
          <span className="font-heading text-lg font-semibold tracking-tight text-brand-50">
            g-track
          </span>
        </Link>

        <nav
          aria-label="Main"
          className="hidden items-center gap-1.5 px-6 md:flex"
        >
          {navLinks.map((link) => {
            const isActive = activeId === link.href.slice(1);
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? "location" : undefined}
                className={`flex h-9 items-center rounded-item border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary ${
                  isActive
                    ? "border-accent-primary/60 bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--accent-primary)_28%,transparent)_0_1px,transparent_1px_5px)] text-brand-50"
                    : "border-glass-border bg-glass text-brand-300 hover:border-brand-600 hover:text-brand-50"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2.5 md:pl-6">
          <ThemeToggle />
          {/* One button: sign in also creates the account on first GitHub authorization. */}
          <Link
            href="/login"
            className="hidden h-10 items-center gap-2 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary md:flex"
          >
            <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Sign in with GitHub
          </Link>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className="relative flex h-10 w-10 items-center justify-center rounded-item border border-glass-border bg-glass text-brand-100 transition-colors hover:border-brand-600 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary md:hidden"
          >
            {/* Both icons stay mounted so they can rotate past each other, like the theme toggle. */}
            {/* Hand-built menu icon in the line-art style: ink strokes of uneven length. */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              className={`absolute h-5 w-5 transition-[rotate,scale,opacity] duration-300 ease-out motion-reduce:transition-none ${menuOpen ? "rotate-90 scale-0 opacity-0" : ""}`}
              aria-hidden
            >
              <line x1={3} y1={6} x2={21} y2={6} />
              <line x1={3} y1={12} x2={14} y2={12} />
              <line x1={3} y1={18} x2={18} y2={18} />
            </svg>
            <FiX
              className={`absolute h-5 w-5 transition-[rotate,scale,opacity] duration-300 ease-out motion-reduce:transition-none ${menuOpen ? "" : "-rotate-90 scale-0 opacity-0"}`}
              strokeWidth={1.75}
              aria-hidden
            />
          </button>
        </div>

        {menuOpen && (
          <div
            id="mobile-menu"
            className="absolute inset-x-4 top-[4.25rem] rounded-card border border-glass-border bg-brand-900 p-3 light:bg-brand-950 md:hidden"
          >
            <nav aria-label="Main" className="flex flex-col">
              {navLinks.map((link) => {
                const isActive = activeId === link.href.slice(1);
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "location" : undefined}
                    className={`flex items-center gap-3 rounded-item px-4 py-3 text-base transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary ${
                      isActive
                        ? "text-brand-50"
                        : "text-brand-200 hover:text-brand-50"
                    }`}
                  >
                    {link.icon}
                    {link.label}
                  </a>
                );
              })}
            </nav>
            <Link
              href="/login"
              className="mt-3 flex h-11 items-center justify-center gap-2 rounded-btn bg-accent-primary text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Sign in with GitHub
            </Link>
          </div>
        )}
      </div>
    </header>
    </>
  );
}

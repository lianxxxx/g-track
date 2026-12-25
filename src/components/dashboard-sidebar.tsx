"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiGift, FiMenu, FiSettings } from "react-icons/fi";

import { ArtIcon } from "@/components/art-icon";
import { BrandMark } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

/* Jump links to the dashboard's sections. Ids live in src/app/dashboard/page.tsx. */
const sections = [
  {
    id: "overview",
    label: "Overview",
    short: "Overview",
    icon: (
      <ArtIcon id="side-overview" hatched={<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />}>
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 22V12h6v10" />
      </ArtIcon>
    ),
  },
  {
    id: "heatmap",
    label: "Heatmap",
    short: "Heatmap",
    icon: (
      <ArtIcon
        id="side-heatmap"
        hatched={
          <>
            <rect x={3} y={14} width={7} height={7} />
            <rect x={14} y={14} width={7} height={7} />
          </>
        }
      >
        <rect x={3} y={3} width={7} height={7} />
        <rect x={14} y={3} width={7} height={7} />
        <rect x={14} y={14} width={7} height={7} />
        <rect x={3} y={14} width={7} height={7} />
      </ArtIcon>
    ),
  },
  {
    id: "insights",
    label: "Insights",
    short: "Insights",
    icon: (
      <ArtIcon
        id="side-insights"
        hatched={
          <>
            <rect x={3} y={12} width={4.5} height={9} />
            <rect x={9.75} y={4} width={4.5} height={17} />
            <rect x={16.5} y={9} width={4.5} height={12} />
          </>
        }
      >
        <rect x={3} y={12} width={4.5} height={9} rx={1} />
        <rect x={9.75} y={4} width={4.5} height={17} rx={1} />
        <rect x={16.5} y={9} width={4.5} height={12} rx={1} />
      </ArtIcon>
    ),
  },
  {
    id: "hours",
    label: "Coding hours",
    short: "Hours",
    icon: (
      <ArtIcon id="side-hours" hatched={<circle cx={12} cy={12} r={10} />}>
        <circle cx={12} cy={12} r={10} />
        <path d="M12 6v6l4 2" />
      </ArtIcon>
    ),
  },
  {
    id: "activity",
    label: "Recent activity",
    short: "Activity",
    icon: (
      <ArtIcon id="side-activity" hatched={<rect x={4} y={3} width={16} height={18} rx={2} />}>
        <rect x={4} y={3} width={16} height={18} rx={2} />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </ArtIcon>
    ),
  },
];

/* Separate pages, so these are plain route links under the section anchors. */
const pages = [
  { href: "/dashboard/wrapped", label: "Wrapped", icon: FiGift },
  { href: "/dashboard/settings", label: "Settings", icon: FiSettings },
];

type Props = {
  name: string;
  email: string;
  image: string | null;
  /** False before the first sync, when the board has no sections to jump to yet. */
  hasBoard: boolean;
};

/** Left rail on large screens. Below that, a top bar with the same links in a row that scrolls sideways. */
export function DashboardSidebar({ name, email, image, hasBoard }: Props) {
  const [activeId, setActiveId] = useState(sections[0].id);
  const [expanded, setExpanded] = useState(false);
  const pathname = usePathname();
  // On the other dashboard pages the anchors go back to the board, and none of them is current.
  const onBoard = pathname === "/dashboard";
  const boardSections = hasBoard ? sections : sections.slice(0, 1);

  // Scrollspy: the current section is the last one that has reached the upper part of the screen.
  // It looks the sections up on every scroll instead of observing them once, because this
  // sidebar outlives the pages and the board's sections stream in after it.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const reached = sections.filter(({ id }) => {
        const element = document.getElementById(id);
        // A section still streaming in is hidden and measures 0, which would count as reached.
        return element?.checkVisibility() && element.getBoundingClientRect().top <= line;
      });
      setActiveId((reached.at(-1) ?? sections[0]).id);
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  // A plain anchor on the board; from the other pages, a route link so the app doesn't reload.
  const SectionLink = onBoard ? "a" : Link;
  const sectionHref = (id: string) => (onBoard ? `#${id}` : `/dashboard#${id}`);

  const pillClass = (isActive: boolean) =>
    `flex h-9 shrink-0 items-center rounded-item border px-3 text-sm focus-visible:outline-2 focus-visible:outline-accent-primary ${
      isActive ? "border-brand-50 text-brand-50" : "border-glass-border text-brand-300"
    }`;

  const itemClass = (isActive: boolean) =>
    `flex rounded-item transition-colors focus-visible:outline-2 focus-visible:outline-accent-primary ${
      expanded
        ? "h-10 items-center gap-3 px-3 text-sm"
        : "w-16 flex-col items-center gap-1.5 py-2.5 text-[11px] leading-none"
    } ${
      isActive
        ? "bg-brand-800 font-medium text-brand-50"
        : "text-brand-300 hover:bg-brand-800 hover:text-brand-50"
    }`;

  /* Same logo as the landing navbar: the g mark plus the wordmark text. */
  const logo = (
    <Link
      href="/"
      className="flex w-fit items-center gap-2 rounded-item focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
    >
      <BrandMark size={28} alt="" />
      <span className="font-heading text-lg font-semibold tracking-tight text-brand-50">
        g-track
      </span>
    </Link>
  );

  const toggle = (
    <button
      type="button"
      onClick={() => setExpanded((value) => !value)}
      aria-expanded={expanded}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-item text-brand-200 transition-colors hover:bg-brand-800 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary"
    >
      <FiMenu className="h-5 w-5" strokeWidth={1.75} aria-hidden />
      <span className="sr-only">{expanded ? "Collapse sidebar" : "Expand sidebar"}</span>
    </button>
  );

  return (
    <>
      <header className="flex h-16 items-center justify-between px-6 lg:hidden">
        {logo}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <UserMenu name={name} email={email} image={image} />
        </div>
      </header>
      <nav
        aria-label="Dashboard"
        className="sticky top-0 z-20 flex gap-2 overflow-x-auto border-b border-glass-border bg-page/90 px-6 py-3 backdrop-blur-xl [scrollbar-width:none] lg:hidden"
      >
        {boardSections.map((section) => {
          const isActive = onBoard && section.id === activeId;
          return (
            <SectionLink
              key={section.id}
              href={sectionHref(section.id)}
              aria-current={isActive ? "location" : undefined}
              className={pillClass(isActive)}
            >
              {section.short}
            </SectionLink>
          );
        })}
        {pages.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={pillClass(pathname === href)}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* Full-height rail, YouTube style. Collapsed: icon with a small label under it.
          Expanded: icon and label in a row. The active item gets a filled rounded square. */}
      <aside
        className={`sticky top-0 z-10 hidden h-screen shrink-0 border-r border-glass-border transition-[width] duration-300 ease-out motion-reduce:transition-none lg:block ${
          expanded ? "w-60" : "w-20"
        }`}
      >
        <div className={`flex h-full flex-col py-4 ${expanded ? "px-3" : "items-center px-2"}`}>
          <div className={`flex items-center ${expanded ? "gap-3" : "flex-col gap-4"}`}>
            {toggle}
            {expanded ? (
              logo
            ) : (
              <Link
                href="/"
                className="flex rounded-item focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
              >
                <BrandMark size={28} />
              </Link>
            )}
          </div>

          <nav
            aria-label="Dashboard"
            className={`mt-6 flex flex-col gap-1 ${expanded ? "" : "items-center"}`}
          >
            {boardSections.map((section) => {
              const isActive = onBoard && section.id === activeId;
              return (
                <SectionLink
                  key={section.id}
                  href={sectionHref(section.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={itemClass(isActive)}
                >
                  {section.icon}
                  {expanded ? section.label : section.short}
                </SectionLink>
              );
            })}

            <div aria-hidden className={`my-2 h-px bg-glass-border ${expanded ? "mx-3" : "w-10"}`} />

            {pages.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={itemClass(isActive)}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div
            className={`mt-auto flex items-center gap-3 ${
              expanded ? "justify-between px-1" : "flex-col-reverse"
            }`}
          >
            <UserMenu name={name} email={email} image={image} placement="side" />
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}

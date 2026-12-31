import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FiActivity, FiCalendar, FiGithub, FiZap } from "react-icons/fi";

import { ActivityHeatmap } from "@/components/activity-heatmap";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { MonthChart } from "@/components/wrapped-parts";
import { getContributionYear } from "@/db/queries/activity";
import { getPublicProfile } from "@/db/queries/profile";
import { countByMonth, summarizeContributions } from "@/lib/contribution-stats";
import { plural } from "@/lib/format";

type Params = { params: Promise<{ login: string }> };

/* generateMetadata and the page both ask; one query per request. */
const loadProfile = cache((login: string) => getPublicProfile(login));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { login } = await params;
  const profile = await loadProfile(login);
  if (!profile) return { title: "Profile not found", robots: { index: false, follow: false } };

  const name = profile.name.trim() || profile.githubLogin;
  // Only opted-in profiles get here, so they can be indexed for "<name> github" searches.
  return {
    title: `${name} (@${profile.githubLogin}) GitHub stats`,
    description: `${name}'s GitHub stats for the past year: total contributions, current streak, busiest day, and a contribution heatmap.`,
    alternates: { canonical: `/u/${profile.githubLogin}` },
  };
}

export default async function PublicProfilePage({ params }: Params) {
  const { login } = await params;
  const profile = await loadProfile(login);
  if (!profile) notFound();

  const name = profile.name.trim() || profile.githubLogin;
  // Only the contribution calendar is used here. Event titles and repo names never reach this page.
  const { total, daily } = await getContributionYear(profile.userId);
  const { streak, longestStreak, busiestDay } = summarizeContributions(daily);

  const stats = [
    {
      icon: FiActivity,
      title: plural(total, "contribution"),
      line: "Across the past year on GitHub.",
    },
    {
      icon: FiZap,
      title: streak > 0 ? `${plural(streak, "day")} in a row` : "No streak right now",
      line: `Best run so far is ${plural(longestStreak, "day")}.`,
    },
    {
      icon: FiCalendar,
      title: busiestDay === "None" ? "No busiest day yet" : `${busiestDay}s are the busiest`,
      line: "The most active weekday of the past year.",
    },
  ];

  return (
    <>
      <PublicPageHeader ctaHref="/login" ctaLabel="Make yours" />

      <main className="flex-1 px-6 pb-24 pt-12">
        <div className="mx-auto w-full max-w-6xl">
          <div className="flex items-center gap-4 border-b border-glass-border pb-8">
            {profile.image && (
              <Image
                src={profile.image}
                alt=""
                width={56}
                height={56}
                className="h-12 w-12 shrink-0 rounded-full sm:h-14 sm:w-14"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-brand-50 sm:text-4xl">
                {name}
              </h1>
              <a
                href={`https://github.com/${encodeURIComponent(profile.githubLogin)}`}
                className="mt-1 inline-flex items-center gap-1.5 rounded-item text-sm text-brand-300 hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-accent-primary"
              >
                <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span>@{profile.githubLogin}</span>
              </a>
            </div>
          </div>

          <div className="mt-10 mb-10 grid gap-8 md:grid-cols-3">
            {stats.map(({ icon: Icon, title, line }) => (
              <div key={title}>
                <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
                <p className="mt-4 font-medium text-brand-50">{title}</p>
                <p className="mt-1 text-sm leading-6 text-brand-300">{line}</p>
              </div>
            ))}
          </div>

          <section
            aria-labelledby="heatmap-heading"
            className="rounded-card border border-glass-border p-5 sm:p-6"
          >
            <h2 id="heatmap-heading" className="font-heading text-lg font-medium text-brand-50">
              Contributions
            </h2>
            <p className="mt-0.5 text-xs text-brand-400">Past year</p>
            <div className="mt-6">
              <ActivityHeatmap days={daily} />
            </div>
          </section>

          <section aria-labelledby="months-heading" className="mt-12">
            <h2 id="months-heading" className="font-heading text-lg font-medium text-brand-50">
              Month by month
            </h2>
            <MonthChart months={countByMonth(daily)} className="mt-6 h-56" />
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

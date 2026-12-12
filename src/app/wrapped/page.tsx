import type { Metadata } from "next";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiGithub,
  FiLock,
  FiSun,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

import { CtaSection } from "@/components/cta-section";
import { type Faq, FaqList, faqJsonLd } from "@/components/faq-section";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/lib/site";

/* Public, indexable page for "github wrapped" searches. The real Wrapped lives behind sign-in
   at /dashboard/wrapped. Rebuilt daily so the year in the title rolls over on its own. */
export const revalidate = 86400;

const currentYear = () => new Date().getUTCFullYear();

export function generateMetadata(): Metadata {
  const year = currentYear();
  const title = `GitHub Wrapped ${year}: your year in code`;
  const description = `Your ${year} on GitHub in one page: total contributions, longest streak, busiest month and biggest day, private repos included. Download a card to share.`;
  return {
    title,
    description,
    alternates: { canonical: "/wrapped" },
    openGraph: { type: "website", siteName: site.name, title, description, url: "/wrapped" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/* Made-up numbers, only here to show what a Wrapped looks like. */
const sampleFacts: { icon: IconType; title: string; line: string }[] = [
  { icon: FiActivity, title: "1,284 contributions", line: "Everything on your GitHub graph since January 1." },
  { icon: FiCheckCircle, title: "Active on 212 days", line: "Out of 341 so far this year." },
  { icon: FiZap, title: "23 days in a row", line: "Your longest streak of the year." },
  { icon: FiCalendar, title: "October was your busiest month", line: "186 contributions that month alone." },
  { icon: FiSun, title: "Tuesdays are your day", line: "Your busiest day of the week." },
  { icon: FiAward, title: "41 contributions on March 14", line: "Your biggest single day. What happened there?" },
];

const sampleMonths = [
  ["Jan", 64], ["Feb", 88], ["Mar", 131], ["Apr", 97], ["May", 72], ["Jun", 118],
  ["Jul", 104], ["Aug", 139], ["Sep", 121], ["Oct", 186], ["Nov", 112], ["Dec", 52],
] as const;
const samplePeak = Math.max(...sampleMonths.map(([, count]) => count));

/** Each answer works on its own, since search and AI tools quote them without the question. */
function wrappedFaqs(year: number): Faq[] {
  return [
    {
      question: "Is there an official GitHub Wrapped?",
      answer: `GitHub doesn't make an official Wrapped for personal profiles. g-track builds one from your contribution calendar: total contributions, longest streak, busiest month and biggest day of ${year}, plus a card you can download and share.`,
    },
    {
      question: "Does GitHub Wrapped include private repos?",
      answer:
        "In g-track, yes. Your Wrapped counts private contributions when \"Include private contributions on my profile\" is on in your GitHub settings. Only the counts are used. Private repo names and commit titles are never shown publicly.",
    },
    {
      question: "Is g-track's GitHub Wrapped free?",
      answer:
        "Yes. Sign in with GitHub, sync once, and your Wrapped is ready. There's no paid plan.",
    },
    {
      question: "When can I see my GitHub Wrapped?",
      answer: "Any day, not just in December. g-track syncs every day, so your Wrapped always covers January 1 to today.",
    },
  ];
}

export default function WrappedLandingPage() {
  const year = currentYear();
  const faqs = wrappedFaqs(year);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd(faqs) }}
      />
      <PublicPageHeader ctaHref="/login?next=wrapped" ctaLabel="Sign in" />

      <main className="flex-1">
        <div className="px-6 pb-12 pt-14 sm:pt-20">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-brand-50 sm:text-5xl">
              GitHub Wrapped <span className="italic">{year}</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-brand-300 sm:text-lg sm:leading-8">
              GitHub Wrapped (some call it git wrapped, or your GitHub year in review) is a look
              back at your year on GitHub, like Spotify Wrapped but for code. g-track builds yours
              from your full contribution calendar, so private work counts too.
            </p>
            <Link
              href="/login?next=wrapped"
              className="mt-9 flex h-12 items-center gap-2 rounded-btn bg-accent-primary px-6 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              See your {year} Wrapped
            </Link>
            <p className="mt-3 flex items-center gap-1.5 text-sm text-brand-400">
              <FiLock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
              Free, private repos included.
            </p>
          </div>
        </div>

        <section aria-labelledby="sample-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-5xl">
            <h2
              id="sample-heading"
              className="text-2xl font-semibold tracking-tight text-brand-50 sm:text-3xl"
            >
              What a Wrapped looks like
            </h2>

            <div className="mt-8 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {sampleFacts.map(({ icon: Icon, title, line }) => (
                <div key={title}>
                  <Icon className="h-5 w-5 text-brand-300" strokeWidth={1.75} aria-hidden />
                  <h3 className="mt-4 font-medium text-brand-50">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-brand-300">{line}</p>
                </div>
              ))}
            </div>

            <h3 className="mt-12 font-heading text-lg font-medium text-brand-50">Month by month</h3>
            <ol className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {sampleMonths.map(([month, count]) => {
                const isPeak = count === samplePeak;
                return (
                  <li
                    key={month}
                    className={`rounded-item border bg-glass px-4 py-3 ${
                      isPeak ? "border-accent-primary/50" : "border-glass-border"
                    }`}
                  >
                    <p className="flex items-center justify-between text-xs text-brand-400">
                      {month}
                      {isPeak && (
                        <span className="flex items-center gap-1 rounded-chip bg-accent-primary px-2 py-0.5 font-medium text-brand-950">
                          <FiTrendingUp className="h-3 w-3" strokeWidth={2} aria-hidden />
                          <span className="sr-only sm:not-sr-only">Busiest</span>
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-lg font-medium tabular-nums text-brand-50">{count}</p>
                    <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-brand-800">
                      <div
                        className="h-full rounded-full bg-accent-primary"
                        style={{ width: `${(count / samplePeak) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section aria-labelledby="private-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <h2
              id="private-heading"
              className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Private repos <span className="italic">count</span>
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-lg leading-8 text-brand-300">
              Tools that only ask for your username can only see public work. g-track reads the
              same contribution graph you see on your own profile, private contributions
              included, so the job you did all year actually shows up. Only counts are used, never
              repo names.
            </p>
          </div>
        </section>

        <section aria-labelledby="wrapped-faq-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl">
            <h2
              id="wrapped-faq-heading"
              className="text-balance text-center text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              GitHub Wrapped <span className="italic">questions</span>
            </h2>
            <FaqList faqs={faqs} />
          </div>
        </section>

        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}

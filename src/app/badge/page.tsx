import type { Metadata } from "next";
import Link from "next/link";
import { FiEye, FiFileText, FiGithub } from "react-icons/fi";

import { CtaSection } from "@/components/cta-section";
import { type Faq, FaqList, faqJsonLd } from "@/components/faq-section";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { type Step, StepList } from "@/components/step-list";
import { site } from "@/lib/site";

/* Public, indexable page for "github readme stats" and "github badges" searches.
   The badge itself is served by /badge/<login>. */
const title = "GitHub README stats badge: contributions and streak";
const description =
  "Add a GitHub stats badge to your README that shows your contributions and current streak, private work included. Free, updates daily, one line of Markdown.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/badge" },
  openGraph: { type: "website", siteName: site.name, title, description, url: "/badge" },
  twitter: { card: "summary_large_image", title, description },
};

/* The domain stays on one line so a hyphen in it never becomes the line break. */
const domain = <span className="whitespace-nowrap">{site.url}</span>;

const steps: Step[] = [
  { icon: FiGithub, title: "Sign in with GitHub", body: "Private counts included." },
  { icon: FiEye, title: "Turn on your public profile", body: "One switch in Settings." },
  { icon: FiFileText, title: "Paste one line in your README", body: "Your login comes filled in." },
];

const faqs: Faq[] = [
  {
    question: "How do I add GitHub stats to my README?",
    answer:
      "Sign in to g-track with GitHub, turn on your public profile in Settings, and copy the Markdown line shown there into your README.md. The badge shows your contributions for the past year and your current streak, and it links to your g-track profile.",
  },
  {
    question: "What are GitHub badges?",
    answer:
      "GitHub badges are small images in a README that show one fact at a glance, like a build status or a version number. g-track's badge shows a fact about you: how many contributions you made this past year and how long your current streak is.",
  },
  {
    question: "Does the badge count private contributions?",
    answer:
      "Yes, as numbers only. The badge uses the same contribution graph you see on your GitHub profile, so private work counts when \"Include private contributions on my profile\" is on in GitHub. No repo names or titles are ever shown.",
  },
  {
    question: "How often does the badge update?",
    answer:
      "g-track syncs everyone once a day, and you can sync any time from the dashboard. The badge picks up new numbers within a few minutes of a sync.",
  },
  {
    question: "What happens if I turn my public profile off?",
    answer:
      "The badge switches to a grey \"private\" badge within a few minutes, so your README never shows a broken image.",
  },
];

/* Static copy of what /badge/<login> draws, so the example needs no real account. */
function SampleBadge() {
  return (
    <span
      role="img"
      aria-label="g-track: 1,284 contributions, 23 day streak"
      className="inline-flex overflow-hidden rounded-[3px] font-sans text-[11px] leading-5 text-white"
    >
      <span className="bg-[#555] px-1.5">g-track</span>
      <span className="bg-[#08a045] px-1.5">1,284 contributions · 23 day streak</span>
    </span>
  );
}

export default function BadgeLandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd(faqs) }}
      />
      <PublicPageHeader ctaHref="/login" ctaLabel="Sign in" />

      <main className="flex-1">
        <div className="px-6 pb-12 pt-14 sm:pt-20">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-brand-50 sm:text-5xl">
              GitHub stats for your <span className="italic">README</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-base leading-7 text-brand-300 sm:text-lg sm:leading-8">
              g-track&apos;s README badge is a small image that shows your GitHub contributions for
              the past year and your current streak, private work included. Paste one line of
              Markdown and it updates on its own.
            </p>
            <div className="mt-8">
              <SampleBadge />
            </div>
            <Link
              href="/login"
              className="mt-9 flex h-12 items-center gap-2 rounded-btn bg-accent-primary px-6 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Get your badge
            </Link>
            <p className="mt-3 text-sm text-brand-400">Free. Sign in with GitHub.</p>
          </div>
        </div>

        <section aria-labelledby="steps-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl">
            <h2
              id="steps-heading"
              className="text-balance text-center text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Three steps, one <span className="italic">line</span>
            </h2>

            <div className="mt-12 flex flex-col gap-16">
              <StepList steps={steps} />

              <div>
                <div className="rounded-item border border-accent-primary/30 bg-accent-primary/10">
                  <p className="flex items-center gap-2 px-5 pt-4 text-xs text-brand-300 sm:px-7 sm:pt-5">
                    <FiFileText className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                    README.md
                  </p>
                  <pre className="whitespace-pre-wrap break-words px-5 pb-5 pt-2 font-mono text-sm leading-7 text-brand-50 sm:px-7 sm:pb-6 sm:pt-3 sm:text-[15px]">
                    <code>
                      {"[![g-track]("}
                      {domain}
                      {"/badge/"}
                      <span className="text-accent-primary">your-login</span>
                      {")]"}
                      <wbr />
                      {"("}
                      {domain}
                      {"/u/"}
                      <span className="text-accent-primary">your-login</span>
                      {")"}
                    </code>
                  </pre>
                </div>
                <p className="mt-5 text-center text-sm leading-6 text-brand-300">
                  Swap <span className="text-brand-100">your-login</span> for yours, or copy it from
                  Settings.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="badge-faq-heading" className="px-6 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl">
            <h2
              id="badge-faq-heading"
              className="text-balance text-center text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              README badge <span className="italic">questions</span>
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

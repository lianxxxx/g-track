import type { Metadata } from "next";
import Link from "next/link";
import { FiGithub } from "react-icons/fi";

import { CtaSection } from "@/components/cta-section";
import { type Faq, FaqList, faqJsonLd } from "@/components/faq-section";
import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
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

const markdown = `[![g-track](${site.url}/badge/your-login)](${site.url}/u/your-login)`;

const steps = [
  { title: "Sign in with GitHub", body: "g-track syncs your contribution graph, private counts included." },
  { title: "Turn on your public profile", body: "In Settings. The badge stays grey until you do." },
  { title: "Paste one line in your README", body: "Copy it from Settings, with your login already filled in." },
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
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-glass-border text-sm tabular-nums text-brand-300">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-medium text-brand-50">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-brand-300">{step.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 rounded-card border border-glass-border p-5 sm:p-6">
              <p className="text-xs text-brand-400">README.md</p>
              <code className="mt-3 block overflow-x-auto whitespace-nowrap rounded-item bg-brand-900 px-4 py-3 text-sm text-brand-100 light:bg-brand-800">
                {markdown}
              </code>
              <p className="mt-3 text-sm text-brand-300">
                Settings fills in your login for you, so you can copy it as is.
              </p>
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

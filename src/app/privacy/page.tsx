import type { Metadata } from "next";

import { PublicPageHeader } from "@/components/public-page-header";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/lib/site";

const title = "Privacy";
const description =
  "What g-track saves when you sign in with GitHub, who can see it, and how to delete all of it.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", siteName: site.name, title, description, url: "/privacy" },
  twitter: { card: "summary_large_image", title, description },
};

const link =
  "text-brand-50 underline underline-offset-4 hover:text-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary";

/* Keep this in step with src/db/schema: every column that holds something about a person is listed. */
const sections = [
  {
    heading: "What gets saved",
    items: [
      "From your GitHub account: your name, username, email, and profile picture.",
      "A GitHub access token, so g-track can sync for you every day. It can read your profile and public activity. It can't open your private repos or change anything.",
      "Your contribution count for each day. Private work is included as a number if your GitHub profile shows it.",
      "Your commits, pull requests, issues, and reviews in public repos: the title, link, time, and repo name. Never the code.",
      "Your g-track settings, plus the IP address and browser of each sign-in.",
      "Synced activity stays saved until you delete your account.",
    ],
  },
  {
    heading: "Who can see it",
    items: [
      "Only you can see your dashboard.",
      "A public profile and README badge are off until you turn them on in Settings. They show your name, picture, and contribution counts, never repo names or titles.",
      "Nothing is sold, and there are no ads or tracking scripts.",
      "The app runs on Vercel and the database is on Neon, so the data sits on their servers.",
    ],
  },
  {
    heading: "Cookies",
    items: [
      "One set of cookies keeps you signed in. Your light or dark theme is saved in your browser and never sent anywhere.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PublicPageHeader ctaHref="/login" ctaLabel="Sign in" />

      <main className="flex-1 px-6 pb-20 pt-14 sm:pt-20">
        <div className="mx-auto w-full max-w-2xl">
          <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-brand-50 sm:text-5xl">
            Your data, <span className="italic">plainly</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-brand-300">
            What g-track keeps, who sees it, and how to get rid of it. Last updated December 25,
            2026.
          </p>

          {sections.map(({ heading, items }) => (
            <section key={heading} className="mt-12">
              <h2 className="text-xl font-semibold tracking-tight text-brand-50">{heading}</h2>
              <ul className="mt-4 flex list-disc flex-col gap-3 pl-5 leading-7 text-brand-300 marker:text-brand-500">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight text-brand-50">Deleting it</h2>
            <p className="mt-4 leading-7 text-brand-300">
              Go to Settings and pick Delete my account. Your data is removed from the app right
              away. To cut off access on GitHub&apos;s side too, remove g-track from your{" "}
              <a
                href="https://github.com/settings/applications"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                authorized apps
              </a>
              .
            </p>
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight text-brand-50">Questions</h2>
            <p className="mt-4 leading-7 text-brand-300">
              Open an issue on{" "}
              <a
                href="https://github.com/lianxxxx/g-track/issues"
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                GitHub
              </a>
              . Issues are public, so leave personal details out.
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

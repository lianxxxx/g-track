import type { Metadata } from "next";
import Link from "next/link";
import { FiGithub } from "react-icons/fi";

import { ContributionGraph } from "@/components/contribution-graph";
import { CtaSection } from "@/components/cta-section";
import { FaqSection, faqJsonLd, faqs } from "@/components/faq-section";
import { HowItWorks } from "@/components/how-it-works";
import { PreviewSection } from "@/components/preview/preview-section";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SplashScreen } from "@/components/splash-screen";
import { site } from "@/lib/site";

/** Canonical lives here, not in the root layout, so noindex pages (login, dashboard) don't inherit it. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: site.name,
  description: site.description,
  url: site.url,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: {
    "@type": "Organization",
    name: site.name,
    url: site.url,
    sameAs: ["https://github.com/lianxxxx/g-track"],
  },
};

export default function Home() {
  return (
    <>
      <SplashScreen />
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: faqJsonLd(faqs),
        }}
      />
      <main className="flex-1">
        {/* Centered in what the header (6.75rem) leaves of the first screen. */}
        <div className="flex min-h-[calc(100svh-6.75rem)] items-center px-6 py-12">
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center">
            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-brand-50 sm:text-5xl lg:whitespace-nowrap">
              Your GitHub, but make it{" "}
              <span className="italic">iconic.</span>
            </h1>

            <div className="mt-8 w-full max-w-[286px] sm:mt-10 sm:max-w-[37.5rem]">
              <ContributionGraph />
            </div>

            <p className="mt-8 max-w-md text-pretty text-base leading-7 text-brand-300 sm:text-lg sm:leading-8">
              You&apos;re the main character. Act like it. Free GitHub stats,
              a contribution heatmap, and a yearly Wrapped, private repos
              included.
            </p>

            <Link
              href="/login"
              className="mt-9 flex h-12 items-center gap-2 rounded-btn bg-accent-primary px-6 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            >
              <FiGithub className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Start larping
            </Link>
          </div>
        </div>
        <PreviewSection />
        <HowItWorks />
        <FaqSection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}

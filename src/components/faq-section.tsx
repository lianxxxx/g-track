import { FiChevronDown } from "react-icons/fi";

export type Faq = { question: string; answer: string };

/** FAQPage JSON-LD for a list of questions, ready for a script tag (`<` escaped). */
export function faqJsonLd(faqs: Faq[]) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  }).replace(/</g, "\\u003c");
}

/** The open-and-close question list, shared by the landing, Wrapped, and badge pages. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="mt-10 flex flex-col gap-3">
      {faqs.map((faq, index) => (
        <details
          key={faq.question}
          open={index === 0}
          className="group rounded-card border border-glass-border bg-glass px-6 py-5 backdrop-blur-xl transition-colors open:border-brand-600 hover:border-brand-600"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md text-left font-medium text-brand-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary [&::-webkit-details-marker]:hidden">
            {faq.question}
            <FiChevronDown
              className="h-4 w-4 shrink-0 text-brand-300 transition-transform duration-200 group-open:rotate-180"
              strokeWidth={1.75}
              aria-hidden
            />
          </summary>
          <p className="mt-3 pr-8 leading-7 text-brand-300">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

/** Single source for the landing page FAQ; page.tsx derives FAQPage JSON-LD from it. */
export const faqs: Faq[] = [
  {
    question: "Does g-track read my code?",
    answer:
      "No, and honestly, why would we? Nobody's checking your AI-generated code, bro. We only log that you pushed, opened, merged, or reviewed something. The files stay on GitHub. Keep larping, keep committing.",
  },
  {
    question: "What activity does g-track show?",
    answer:
      "Your commits, pull requests, issues, and code reviews in public repos from about the last 90 days, each with a link. Your totals, streaks, and heatmap cover the whole past year, and private work counts there as a number if your GitHub profile includes it.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. g-track runs in the browser. Sign in with GitHub, authorize once, and syncing happens server-side from then on.",
  },
  {
    question: "Is my dashboard public?",
    answer:
      "No. Your dashboard sits behind your sign-in and search engines are told not to index it. You can turn on a public profile and a README badge in Settings, and those only show counts, never repo names.",
  },
  {
    question: "Does g-track count private repos?",
    answer:
      "Yes. Your stats and your GitHub Wrapped come from the same contribution graph you see on your profile, so private work counts when \"Include private contributions on my profile\" is on in GitHub. Private repo names and titles are never shown publicly.",
  },
  {
    question: "Can I track more than GitHub?",
    answer:
      "Not yet. It's GitHub only for now.",
  },
];

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-28 px-6 py-24 sm:py-28"
    >
      <div className="mx-auto w-full max-w-3xl">
        <h2
          id="faq-heading"
          className="text-balance text-center text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Things people ask before they <span className="italic">commit</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-center text-lg leading-8 text-brand-300">
          No, we don&apos;t read your code. Yes, it&apos;s free to look.
        </p>

        <FaqList faqs={faqs} />
      </div>
    </section>
  );
}

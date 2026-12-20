import { FiBarChart2, FiRefreshCw, FiUser } from "react-icons/fi";

import { type Step, StepList } from "@/components/step-list";

const steps: Step[] = [
  {
    title: "Sign in",
    body: "GitHub OAuth, from the browser. That's it.",
    icon: FiUser,
  },
  {
    title: "Sync",
    body: "Commits, PRs, issues, and reviews pulled into one stream.",
    icon: FiRefreshCw,
  },
  {
    title: "Slay",
    body: "Your board appears, and it's been waiting for this moment.",
    icon: FiBarChart2,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-28 px-6 py-24 sm:py-28"
    >
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <h2
            id="how-it-works-heading"
            className="max-w-xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            Sign in. Sync. <span className="italic">Slay.</span>
          </h2>
          <p className="mt-4 max-w-md text-pretty text-lg leading-8 text-brand-300">
            One GitHub login and your board starts filling in. That&apos;s the
            whole tutorial.
          </p>
        </div>

        <StepList steps={steps} className="mt-12" />
      </div>
    </section>
  );
}

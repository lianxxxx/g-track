import type { IconType } from "react-icons";

export type Step = { title: string; body: string; icon: IconType };

/** Icon steps joined by a line: down on phones, an ink zigzag across on desktop. */
export function StepList({ steps, className = "" }: { steps: Step[]; className?: string }) {
  return (
    <ol className={`grid gap-10 md:grid-cols-3 md:gap-8 ${className}`}>
      {steps.map((step, index) => (
        <li key={step.title} className="relative flex gap-4 md:block">
          {/* Path to the next step: a plain line down on phones, and on desktop the same ink
              zigzag as the bento's Thursday chart. The last step is filled in like
              the recap timeline's latest node, since that's where you end up. */}
          {index < steps.length - 1 && (
            <>
              <span
                aria-hidden
                className="absolute -bottom-8 left-4 top-10 w-px bg-brand-600 md:hidden"
              />
              <span
                aria-hidden
                className="absolute top-1 right-[calc(-50%-0.5rem)] left-[calc(50%+1.5rem)] hidden h-6 text-brand-50 md:block"
              >
                <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                  <polyline
                    points="0,12 20,9 34,14 50,4 66,11 82,19 100,12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
            </>
          )}
          <span
            aria-hidden
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border md:mx-auto ${
              index === steps.length - 1
                ? "border-brand-50 bg-brand-50 text-brand-950"
                : "border-glass-border text-brand-300"
            }`}
          >
            <step.icon className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <div className="md:mt-6 md:text-center">
            <h3 className="pt-1 font-medium text-brand-50 md:pt-0">{step.title}</h3>
            <p className="mt-1 text-sm leading-6 text-brand-300">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

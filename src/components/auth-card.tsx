import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

import { BrandMark } from "@/components/brand-logo";
import { GitHubSignInButton } from "@/components/github-sign-in-button";
import { inkCell } from "@/components/stat-charts";

/* Your last week as contribution cells, in the hero graph's line art. Today is the solid one,
   a size up: the square you're about to fill. */
const week = [1, 0, 2, 1, 3, 2];

function WeekArt() {
  return (
    <div aria-hidden className="mt-6 flex items-center gap-1.5">
      {week.map((level, index) => (
        <span key={index} className={`h-4 w-4 rounded-[3px] ${inkCell[level]}`} />
      ))}
      <span className="ml-1 h-6 w-6 rounded-md bg-brand-50" />
    </div>
  );
}

type Props = {
  /** Present when GitHub bounced back with ?error=... */
  githubFailed: boolean;
  /** Where to land after signing in, already checked by the login page. */
  callbackURL: string;
};

/** Sign-in card. One GitHub OAuth flow covers both sign in and sign up:
 *  the account is created on first authorization. */
export function AuthCard({ githubFailed, callbackURL }: Props) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="flex w-full max-w-sm flex-col items-center rounded-card border border-glass-border p-8 text-center">
        <Link
          href="/"
          className="inline-flex rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
        >
          <BrandMark size={48} />
        </Link>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">g-track</h1>
        <p className="mt-2 leading-7 text-brand-300">
          Sign in or create your account with GitHub.
        </p>
        <WeekArt />

        {githubFailed && (
          <p
            role="alert"
            className="mt-5 w-full rounded-xl border border-state-error/30 bg-state-error/10 px-4 py-3 text-sm text-state-error"
          >
            GitHub sign-in didn&apos;t go through. Give it another try.
          </p>
        )}

        <div className="mt-6 w-full">
          <GitHubSignInButton
            label="Continue with GitHub"
            callbackURL={callbackURL}
            errorCallbackURL="/login"
          />
        </div>

        <p className="mt-4 text-xs leading-5 text-brand-300">
          No GitHub account yet?{" "}
          <a
            href="https://github.com/signup"
            target="_blank"
            rel="noreferrer"
            className="rounded-sm text-brand-100 underline underline-offset-4 transition-colors hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          >
            Create one on GitHub
          </a>{" "}
          first.
        </p>

        <p className="mt-3 text-xs leading-5 text-brand-300">
          We only read your activity, never your code.{" "}
          <Link
            href="/privacy"
            className="rounded-sm text-brand-100 underline underline-offset-4 transition-colors hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          >
            What we save
          </Link>
        </p>
      </div>

      <Link
        href="/"
        className="mt-8 flex items-center gap-2 rounded-full text-sm text-brand-300 transition-colors hover:text-brand-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-primary"
      >
        <FiArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Back to home
      </Link>
    </main>
  );
}

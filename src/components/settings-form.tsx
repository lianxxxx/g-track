"use client";

import { startTransition, useActionState, useState } from "react";

import { saveSettings, type SettingsState } from "@/app/dashboard/settings/actions";

type Props = { isPublic: boolean; weeklyGoal: number | null };

const initialState: SettingsState = { status: "idle" };

/** Public profile switch and weekly goal. Submitted through onSubmit instead of the form action
    prop: React resets a form after an action, and a controlled switch doesn't redraw after that. */
export function SettingsForm({ isPublic: savedPublic, weeklyGoal: savedGoal }: Props) {
  const [state, formAction, pending] = useActionState(saveSettings, initialState);
  const [isPublic, setIsPublic] = useState(savedPublic);
  const [weeklyGoal, setWeeklyGoal] = useState(savedGoal === null ? "" : String(savedGoal));

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="flex flex-col gap-8"
    >
      <div className="flex items-start justify-between gap-6">
        <div>
          <label htmlFor="isPublic" className="font-medium text-brand-50">
            Public profile
          </label>
          <p id="isPublic-help" className="mt-1 max-w-md text-sm leading-6 text-brand-300">
            Lets anyone see your contribution count, streak, busiest day, and heatmap on your
            profile page and badge. Repo names and titles stay private.
          </p>
        </div>
        <span className="relative mt-1 inline-flex shrink-0">
          <input
            id="isPublic"
            name="isPublic"
            type="checkbox"
            role="switch"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            aria-describedby="isPublic-help"
            className="peer h-6 w-11 cursor-pointer appearance-none rounded-full border border-glass-border bg-brand-800 transition-colors light:border-brand-600 light:bg-brand-700 checked:border-accent-primary checked:bg-accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute left-1 top-1 h-4 w-4 rounded-full bg-brand-50 shadow-sm transition-transform light:bg-brand-950 peer-checked:translate-x-5 peer-checked:bg-brand-950 motion-reduce:transition-none"
          />
        </span>
      </div>

      <div className="border-t border-glass-border pt-8">
        <label htmlFor="weeklyGoal" className="font-medium text-brand-50">
          Weekly goal
        </label>
        <p id="weeklyGoal-help" className="mt-1 max-w-md text-sm leading-6 text-brand-300">
          How many commits, pull requests, issues, and reviews you want to hit each week. Only
          public repos count. Leave it empty for no goal.
        </p>
        <input
          id="weeklyGoal"
          name="weeklyGoal"
          type="number"
          inputMode="numeric"
          min={1}
          max={1000}
          step={1}
          value={weeklyGoal}
          onChange={(event) => setWeeklyGoal(event.target.value)}
          aria-describedby="weeklyGoal-help"
          placeholder="e.g. 20"
          className="mt-3 h-10 w-36 rounded-item border border-glass-border bg-glass px-3 text-sm text-brand-50 placeholder:text-brand-400 focus-visible:outline-2 focus-visible:outline-accent-primary"
        />
      </div>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? "Saving..." : "Save"}
        </button>
        <p
          aria-live="polite"
          className={`text-sm ${state.status === "error" ? "text-state-error" : "text-brand-300"}`}
        >
          {!pending && state.message}
        </p>
      </div>
    </form>
  );
}

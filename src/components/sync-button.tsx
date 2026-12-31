"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiRefreshCw } from "react-icons/fi";

type Props = {
  label?: string;
};

/** What to tell the user for each status /api/sync can answer with. */
const messages: Record<number, string> = {
  401: "You got signed out. Sign in and try again.",
  403: "GitHub needs you to sign in again. Sign out, then back in.",
  429: "A sync just ran or is still going. Try again in a minute.",
  504: "That took too long. Try again in a moment.",
};
const syncFailed = "The sync didn't finish. Try again in a moment.";
const offline = "Couldn't reach g-track. Check your connection and try again.";

/** Runs a GitHub sync, then refreshes the server-rendered board. */
export function SyncButton({ label = "Sync now" }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [synced, setSynced] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function sync() {
    setPending(true);
    setSynced(false);
    setMessage(null);

    try {
      const response = await fetch("/api/sync", { method: "POST" });
      if (response.ok) {
        setSynced(true);
        router.refresh();
      } else {
        setMessage(messages[response.status] ?? syncFailed);
      }
    } catch {
      setMessage(offline);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={sync}
        disabled={pending}
        className="flex h-10 items-center justify-center gap-2 rounded-btn bg-accent-primary px-4.5 text-sm font-medium text-brand-950 transition-colors hover:bg-accent-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:cursor-wait disabled:opacity-70"
      >
        <FiRefreshCw
          className={`h-4 w-4 ${pending ? "animate-spin" : ""}`}
          strokeWidth={1.75}
          aria-hidden
        />
        {pending ? "Syncing" : label}
      </button>
      {/* The spinner and the new numbers are only visible, so screen readers get told. */}
      <p role="status" className="sr-only">
        {pending ? "Syncing your GitHub activity" : synced && "Synced. The board is up to date."}
      </p>
      {message && (
        <p role="alert" className="max-w-56 text-center text-sm text-state-error">
          {message}
        </p>
      )}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { authClient } from "@/lib/auth-client";

/** Settings: a plain button, then a dialog that asks once more before everything is deleted. */
export function DeleteAccount() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function remove() {
    setPending(true);
    setMessage(null);
    try {
      const { error } = await authClient.deleteUser();
      if (!error) {
        router.replace("/");
        // Drops the cached dashboard pages too.
        router.refresh();
        return;
      }
      setMessage(
        error.code === "SESSION_EXPIRED"
          ? "To be safe, this only works within a day of signing in. Sign out, sign back in, then try again."
          : "Your account wasn't deleted. Try again in a moment.",
      );
    } catch {
      setMessage("Couldn't reach g-track. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <section aria-labelledby="delete-heading" className="mt-10 border-t border-glass-border pt-10">
      <h2 id="delete-heading" className="font-medium text-brand-50">
        Delete account
      </h2>
      <p className="mt-1 max-w-md text-sm leading-6 text-brand-300">
        Removes your account, synced activity, public profile, and badge. Nothing on GitHub
        changes.
      </p>
      <button
        type="button"
        onClick={() => {
          setMessage(null);
          dialogRef.current?.showModal();
        }}
        className="mt-4 h-10 rounded-item border border-state-error/40 px-3.5 text-sm text-state-error transition-colors hover:border-state-error focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
      >
        Delete my account
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="delete-dialog-heading"
        aria-describedby="delete-dialog-text"
        className="m-auto w-[calc(100%-3rem)] max-w-md rounded-card border border-glass-border bg-brand-900 p-6 text-brand-50 backdrop:bg-black/60 light:bg-brand-950"
      >
        <h3 id="delete-dialog-heading" className="text-lg font-medium">
          Delete your account for good?
        </h3>
        <p id="delete-dialog-text" className="mt-2 text-sm leading-6 text-brand-300">
          Your g-track data is deleted right away and can&apos;t be brought back. You can always sign
          up again, but you&apos;d start from a fresh sync.
        </p>
        {message && (
          <p role="alert" className="mt-4 text-sm leading-6 text-state-error">
            {message}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={pending}
            className="h-10 rounded-item border border-glass-border bg-glass px-3.5 text-sm text-brand-100 transition-colors hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-accent-primary disabled:opacity-70"
          >
            Keep it
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={pending}
            className="h-10 rounded-item border border-state-error px-3.5 text-sm font-medium text-state-error transition-colors hover:bg-state-error/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? "Deleting" : "Delete everything"}
          </button>
        </div>
      </dialog>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiChevronDown, FiGift, FiLogOut, FiSettings } from "react-icons/fi";

import { useMenu } from "@/components/use-menu";
import { authClient } from "@/lib/auth-client";

type Props = {
  name: string;
  email: string;
  image: string | null;
  /** "below": name pill in a header, dropdown underneath. "side": avatar only at the foot of the
   *  icon rail, dropdown opening to its right. */
  placement?: "below" | "side";
};

/** Avatar trigger with the account actions tucked into a dropdown, so the
 *  header stays down to a theme toggle and one control. */
export function UserMenu({ name, email, image, placement = "below" }: Props) {
  const router = useRouter();
  const { open, setOpen, rootProps } = useMenu();
  const isSide = placement === "side";
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message);
      router.replace("/");
      router.refresh();
    } catch {
      // The session is still valid; re-enable the item so the user can retry.
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <div {...rootProps} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex h-10 items-center gap-2 rounded-item border border-glass-border bg-glass py-1 transition-colors ${isSide ? "px-1" : "pl-1 pr-3"} hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-accent-primary`}
      >
        {image ? (
          <Image
            src={image}
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 shrink-0 rounded-full"
          />
        ) : (
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-800 text-sm font-medium text-brand-100"
          >
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        {isSide ? (
          <span className="sr-only">Account menu</span>
        ) : (
          <>
            <span className="hidden text-sm text-brand-100 sm:inline">{name}</span>
            {/* The name carries the accessible name from sm up; below that it is display:none. */}
            <span className="sr-only sm:hidden">Account menu</span>
          </>
        )}
        <FiChevronDown
          className={`h-4 w-4 shrink-0 text-brand-300 transition-transform ${
            open ? "rotate-180" : ""
          } ${isSide ? "hidden" : ""}`}
          strokeWidth={1.75}
          aria-hidden
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className={`absolute z-50 ${isSide ? "bottom-0 left-full ml-3 w-56" : "right-0 top-12 w-56"} rounded-card border border-glass-border bg-brand-900 p-2 light:bg-brand-950`}
        >
          <div className="border-b border-glass-border px-3 pb-3 pt-2">
            <p className="truncate text-sm font-medium text-brand-50">{name}</p>
            <p className="mt-0.5 truncate text-xs text-brand-300">{email}</p>
          </div>

          {/* The phone top bar has no sidebar, so these pages are reachable from here too. */}
          <Link
            href="/dashboard/wrapped"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="mt-2 flex w-full items-center gap-2.5 rounded-item px-3 py-2.5 text-sm text-brand-100 transition-colors hover:bg-brand-800/60 hover:text-brand-50 light:hover:bg-brand-900/60 focus-visible:outline-2 focus-visible:outline-accent-primary"
          >
            <FiGift className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            Wrapped
          </Link>
          <Link
            href="/dashboard/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2.5 rounded-item px-3 py-2.5 text-sm text-brand-100 transition-colors hover:bg-brand-800/60 hover:text-brand-50 light:hover:bg-brand-900/60 focus-visible:outline-2 focus-visible:outline-accent-primary"
          >
            <FiSettings className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            Settings
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={signOut}
            disabled={pending}
            className="flex w-full items-center gap-2.5 rounded-item px-3 py-2.5 text-sm text-brand-100 transition-colors hover:bg-brand-800/60 hover:text-brand-50 light:hover:bg-brand-900/60 focus-visible:outline-2 focus-visible:outline-accent-primary disabled:cursor-wait disabled:opacity-70"
          >
            <FiLogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
            {pending ? "Signing out" : "Sign out"}
          </button>
          {failed && (
            <p role="alert" className="px-3 pb-2 pt-1 text-xs leading-5 text-state-error">
              That didn&apos;t work, you&apos;re still signed in. Try again.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

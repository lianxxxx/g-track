import type { Metadata } from "next";

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { getSyncState } from "@/db/queries/activity";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Sidebar around every dashboard page. It stays mounted between pages, so it keeps its state. */
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const session = await getSession();
  // Not the security check: each page does its own and sends people to the right sign-in link.
  // Layouts don't run again on every navigation, so they can't be trusted with that.
  if (!session) return children;

  const { user } = session;
  const sync = await getSyncState(user.id);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row">
      <DashboardSidebar
        name={user.name.trim()}
        email={user.email}
        image={user.image ?? null}
        hasBoard={Boolean(sync?.lastSyncedAt)}
      />
      <main className="min-w-0 flex-1 px-6 pb-24 pt-8 lg:pl-6 lg:pr-3 lg:pt-10">{children}</main>
    </div>
  );
}

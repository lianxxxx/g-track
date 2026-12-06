import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { SettingsCopyButton } from "@/components/settings-copy-button";
import { SettingsForm } from "@/components/settings-form";
import { getProfile } from "@/db/queries/profile";
import { getSession } from "@/lib/auth";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { user } = session;
  const name = user.name.trim();
  const profile = await getProfile(user.id);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col lg:flex-row">
      <DashboardSidebar name={name} email={user.email} image={user.image ?? null} />

      <main className="min-w-0 flex-1 px-6 pb-24 pt-8 lg:pl-6 lg:pr-3 lg:pt-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-brand-50 sm:text-4xl">
            Settings
          </h1>

          {profile === null ? (
            <p className="mt-6 leading-7 text-brand-300">
              Sync your activity once first, then your settings show up here.{" "}
              <Link
                href="/dashboard"
                className="text-brand-50 underline underline-offset-4 hover:text-accent-primary-hover"
              >
                Back to the dashboard
              </Link>
            </p>
          ) : (
            <>
              <div className="mt-10 border-b border-glass-border pb-10">
                <SettingsForm isPublic={profile.isPublic} weeklyGoal={profile.weeklyGoal} />
              </div>
              <ShareSection login={profile.githubLogin} isPublic={profile.isPublic} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function ShareSection({ login, isPublic }: { login: string; isPublic: boolean }) {
  const profileUrl = `${site.url}/u/${login}`;
  const badge = `[![g-track](${site.url}/badge/${login})](${profileUrl})`;

  return (
    <section aria-labelledby="share-heading" className="mt-10">
      <h2 id="share-heading" className="font-medium text-brand-50">
        Show it off
      </h2>
      {isPublic ? (
        <p className="mt-1 text-sm leading-6 text-brand-300">
          Your profile lives at{" "}
          <a
            href={profileUrl}
            className="text-brand-50 underline underline-offset-4 hover:text-accent-primary-hover"
          >
            {profileUrl.replace(/^https?:\/\//, "")}
          </a>
          . Drop the badge in your GitHub README and be the main character.
        </p>
      ) : (
        <p className="mt-1 text-sm leading-6 text-brand-300">
          The badge works once your public profile is on.
        </p>
      )}

      <div className={`mt-4 flex flex-col gap-3 sm:flex-row sm:items-center ${isPublic ? "" : "opacity-50"}`}>
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-item border border-glass-border bg-glass px-3 py-2.5 font-mono text-xs text-brand-100">
          {badge}
        </code>
        <SettingsCopyButton text={badge} disabled={!isPublic} />
      </div>
    </section>
  );
}

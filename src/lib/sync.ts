import type { Octokit } from "@octokit/rest";

import {
  claimSync,
  markSyncFailed,
  storeActivity,
  storeContributionDays,
} from "@/db/queries/activity";
import { saveGitHubLogin } from "@/db/queries/profile";
import { fetchRecentActivity } from "@/lib/github/activity";
import { fetchContributionCalendar } from "@/lib/github/contributions";
import { describeError } from "@/lib/github/errors";

/**
 * Pull one user's GitHub contribution calendar and recent activity, and store both.
 * Returns null without calling GitHub when a sync is already running or just finished.
 * Marks the integration as syncing first and as failed on error (a missing token
 * included), then rethrows so the caller decides what to report. Used by the Sync
 * button and the daily cron.
 */
export async function syncGitHubUser(userId: string, getClient: () => Promise<Octokit>) {
  if (!(await claimSync(userId))) return null;

  try {
    const octokit = await getClient();
    const [calendar, { login, events }] = await Promise.all([
      fetchContributionCalendar(octokit),
      fetchRecentActivity(octokit),
    ]);
    // Calendar first: storeActivity marks the integration synced as its last step.
    await storeContributionDays(userId, calendar);
    const stored = await storeActivity(userId, events);
    // Last, so a profile problem can never block the activity data.
    await saveGitHubLogin(userId, login);
    return { ...stored, days: calendar.length };
  } catch (error) {
    // The reason is kept on the integration row, not sent to the client.
    await markSyncFailed(userId, describeError(error));
    throw error;
  }
}

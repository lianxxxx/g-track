import type { Octokit } from "@octokit/rest";

import {
  markSyncFailed,
  markSyncStarted,
  storeActivity,
  storeContributionDays,
} from "@/db/queries/activity";
import { saveGitHubLogin } from "@/db/queries/profile";
import { fetchRecentActivity } from "@/lib/github/activity";
import { fetchContributionCalendar } from "@/lib/github/contributions";

/**
 * Pull one user's GitHub contribution calendar and recent activity, and store both.
 * Marks the integration as syncing first and as failed on error, then rethrows
 * so the caller decides what to report. Used by the Sync button and the daily cron.
 */
export async function syncGitHubUser(userId: string, octokit: Octokit) {
  await markSyncStarted(userId);

  try {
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
    // The reason is kept on the integration row, not sent to the client: it can
    // carry GitHub API detail.
    await markSyncFailed(userId, error instanceof Error ? error.message : "Unknown error");
    throw error;
  }
}

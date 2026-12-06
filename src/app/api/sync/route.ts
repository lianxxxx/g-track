import { getSession } from "@/lib/auth";
import { getGitHubClient } from "@/lib/github/client";
import { syncGitHubUser } from "@/lib/sync";

// Each push costs an extra GitHub call to expand its commits, so a first sync
// over a busy 90 days needs more than the 10s default.
export const maxDuration = 60;

/** Pull the signed-in user's GitHub contribution calendar and recent activity, and store both. */
export async function POST() {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const octokit = await getGitHubClient();
  if (!octokit) {
    return Response.json({ error: "No GitHub account linked" }, { status: 400 });
  }

  try {
    return Response.json(await syncGitHubUser(session.user.id, octokit));
  } catch (error) {
    console.error("GitHub sync failed", error);
    return Response.json({ error: "Sync failed" }, { status: 502 });
  }
}

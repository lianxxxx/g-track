import { getSession } from "@/lib/auth";
import { getGitHubClient } from "@/lib/github/client";
import { describeError, needsGitHubSignIn } from "@/lib/github/errors";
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

  try {
    const result = await syncGitHubUser(session.user.id, getGitHubClient);
    if (!result) {
      return Response.json({ error: "Synced a moment ago" }, { status: 429 });
    }
    return Response.json(result);
  } catch (error) {
    if (needsGitHubSignIn(error)) {
      return Response.json({ error: "GitHub access expired" }, { status: 403 });
    }
    console.error("GitHub sync failed:", describeError(error));
    return Response.json({ error: "Sync failed" }, { status: 502 });
  }
}

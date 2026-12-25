import { Octokit } from "@octokit/rest";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { GitHubAccessError } from "@/lib/github/errors";

/**
 * Authenticated Octokit for the signed-in user. Throws GitHubAccessError when no
 * GitHub account is linked or its token is unusable.
 *
 * Better Auth 1.7 selects an account by its row id, not by provider, so the
 * linked account is looked up first. Server code only, and only behind a
 * session check - the account lookup throws for anonymous requests.
 */
export async function getGitHubClient(): Promise<Octokit> {
  const requestHeaders = await headers();

  const accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
  const github = accounts.find((account) => account.providerId === "github");
  if (!github) throw new GitHubAccessError("No GitHub account linked");

  const accessToken = await readToken({
    body: { accountId: github.id },
    headers: requestHeaders,
  });
  return new Octokit({ auth: accessToken });
}

/** A token that can't be read (missing, or encrypted with another secret) is the user's cue to sign in again. */
async function readToken(request: Parameters<typeof auth.api.getAccessToken>[0]) {
  try {
    const { accessToken } = await auth.api.getAccessToken(request);
    if (accessToken) return accessToken;
  } catch (error) {
    // Anything else, like the database being down, is not something a new sign-in fixes.
    if (!(error instanceof APIError)) throw error;
  }
  throw new GitHubAccessError("No usable GitHub access token stored");
}

/**
 * Authenticated Octokit for any user, without a request: for the daily cron.
 *
 * With no headers, Better Auth's getAccessToken trusts the `userId` it is given
 * (server-side callers only) and still decrypts and refreshes the token for us.
 * `accountId` is the GitHub row id from the account table. Throws when the
 * token can't be read, so the caller can count it as a failed sync.
 */
export async function getGitHubClientForUser(userId: string, accountId: string) {
  const accessToken = await readToken({ body: { accountId, userId } });
  return new Octokit({ auth: accessToken });
}

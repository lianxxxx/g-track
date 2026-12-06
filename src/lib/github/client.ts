import { Octokit } from "@octokit/rest";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";

/**
 * Authenticated Octokit for the signed-in user, or null when no GitHub account
 * is linked or its token is unusable.
 *
 * Better Auth 1.7 selects an account by its row id, not by provider, so the
 * linked account is looked up first. Server code only, and only behind a
 * session check - the account lookup throws for anonymous requests.
 */
export async function getGitHubClient(): Promise<Octokit | null> {
  const requestHeaders = await headers();

  const accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
  const github = accounts.find((account) => account.providerId === "github");
  if (!github) return null;

  const { accessToken } = await auth.api.getAccessToken({
    body: { accountId: github.id },
    headers: requestHeaders,
  });
  if (!accessToken) return null;

  return new Octokit({ auth: accessToken });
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
  const { accessToken } = await auth.api.getAccessToken({
    body: { accountId, userId },
  });
  if (!accessToken) throw new Error("No GitHub access token stored");

  return new Octokit({ auth: accessToken });
}

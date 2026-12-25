/** The user has to sign in with GitHub again before anything can sync. */
export class GitHubAccessError extends Error {}

/** HTTP status of a failed Octokit call, or null for any other error. */
export function statusOf(error: unknown) {
  if (error instanceof Error && "status" in error && typeof error.status === "number") {
    return error.status;
  }
  return null;
}

/**
 * A short reason that's safe to store and log. A failed query's own message carries the whole
 * statement with its values, commit titles included, so only its cause is used.
 */
export function describeError(error: unknown) {
  const status = statusOf(error);
  if (status !== null) return `GitHub answered ${status}`;
  if (!(error instanceof Error)) return "Unknown error";
  return `${error.name}: ${error.cause instanceof Error ? error.cause.message : error.message}`;
}

/** True for our own missing-token error and for GitHub rejecting a revoked or expired token. */
export function needsGitHubSignIn(error: unknown) {
  return error instanceof GitHubAccessError || statusOf(error) === 401;
}

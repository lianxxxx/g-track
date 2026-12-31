import assert from "node:assert/strict";
import { test } from "node:test";

import { Octokit } from "@octokit/rest";

import { fetchRecentActivity, normalizeEvent } from "@/lib/github/activity";
import { describeError, GitHubAccessError, needsGitHubSignIn } from "@/lib/github/errors";

const commit = (sha: string, login: string) => ({
  sha,
  html_url: `https://github.com/me/app/commit/${sha}`,
  commit: { message: `${sha} subject\n\nbody`, author: { date: "2026-12-24T01:00:00Z" } },
  author: { login },
});
const push = (id: string, before: string, head: string) => ({
  id,
  type: "PushEvent",
  created_at: "2026-12-24T02:00:00Z",
  repo: { id: 7, name: "me/app" },
  payload: { before, head },
});

/** Octokit that answers from a list of [path part, body or status] instead of the network. */
function fakeOctokit(routes: [string, unknown][]) {
  return new Octokit({
    log: { debug() {}, info() {}, warn() {}, error() {} },
    request: {
      fetch: async (url: string) => {
        const match = routes.find(([part]) => url.includes(part));
        const body = match?.[1];
        const failed = match === undefined || typeof body === "number";
        return new Response(JSON.stringify(failed ? { message: "failed" } : body), {
          status: failed ? (typeof body === "number" ? body : 404) : 200,
          headers: { "content-type": "application/json" },
        });
      },
    },
  });
}

test("a new branch brings in all of its commits, not just the last one", async () => {
  const { login, events } = await fetchRecentActivity(
    fakeOctokit([
      ["/users/me/events", [push("1", "0".repeat(40), "b2")]],
      ["/repos/me/app/commits", [commit("b2", "me"), commit("a1", "me")]],
      ["/user", { login: "me" }],
    ]),
  );
  assert.equal(login, "me");
  assert.deepEqual(events.map((event) => event.externalId), ["b2", "a1"]);
  assert.equal(events[0].title, "b2 subject");
});

test("other people's commits are left out, and one broken push doesn't stop the rest", async (t) => {
  t.mock.method(console, "warn", () => {});
  const { events } = await fetchRecentActivity(
    fakeOctokit([
      ["/users/me/events", [push("1", "gone", "x"), push("2", "a", "b")]],
      ["/compare/gone...x", 404],
      ["/compare/a...b", { commits: [commit("c1", "me"), commit("c2", "someone")] }],
      ["/user", { login: "me" }],
    ]),
  );
  assert.deepEqual(events.map((event) => event.externalId), ["c1"]);
});

test("a rejected token asks for a new sign-in, other failures don't", async () => {
  const rejected = await fetchRecentActivity(fakeOctokit([["/user", 401]])).catch((error) => error);
  assert.equal(needsGitHubSignIn(rejected), true);
  assert.equal(needsGitHubSignIn(new GitHubAccessError("none")), true);
  const broken = await fetchRecentActivity(fakeOctokit([["/user", 500]])).catch((error) => error);
  assert.equal(needsGitHubSignIn(broken), false);
});

test("stored reasons never carry a failed query's values", () => {
  const cause = new Error("connection refused");
  const failed = new Error("Failed query: insert ... params: secret title", { cause });
  assert.equal(describeError(failed), "Error: connection refused");
});

/** A public event the way GitHub sends it now: a pull request has a number, but no title or link. */
const event = (type: string, payload: object) =>
  ({
    id: "9",
    type,
    created_at: "2026-12-24T02:00:00Z",
    repo: { id: 7, name: "me/app" },
    payload,
  }) as unknown as Parameters<typeof normalizeEvent>[0];
const slimPullRequest = { url: "https://api.github.com/repos/me/app/pulls/12", id: 1, number: 12 };

test("opened and merged pull requests count, even without a title or link", () => {
  const typeOf = (action: string, extra = {}) =>
    normalizeEvent(event("PullRequestEvent", { action, pull_request: { ...slimPullRequest, ...extra } }))[0]?.type;
  assert.equal(typeOf("opened"), "pr_opened");
  assert.equal(typeOf("merged"), "pr_merged");
  assert.equal(typeOf("closed", { merged: true }), "pr_merged");
  assert.equal(typeOf("closed"), undefined);
  assert.equal(typeOf("labeled"), undefined);

  const [opened] = normalizeEvent(event("PullRequestEvent", { action: "opened", pull_request: slimPullRequest }));
  assert.equal(opened.title, "Pull request #12");
  assert.equal(opened.url, "https://github.com/me/app/pull/12");
});

test("a review says which pull request it was on", () => {
  const review = { html_url: "https://github.com/me/app/pull/12#pullrequestreview-1" };
  const [normalized] = normalizeEvent(
    event("PullRequestReviewEvent", { action: "created", review, pull_request: slimPullRequest }),
  );
  assert.equal(normalized.type, "review");
  assert.equal(normalized.title, "Pull request #12");
  assert.equal(normalized.url, review.html_url);
});

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { headers } from "next/headers";
import { cache } from "react";

import { db } from "@/db";
import { deleteUser } from "@/db/queries/profile";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  // OAuth failures (state expired, provider error) land on our login page with ?error=... instead of Better Auth's built-in error page.
  onAPIError: { errorURL: "/login" },
  account: {
    // Encrypted with BETTER_AUTH_SECRET. Production only: local dev can share the database but has
    // its own secret, so a token encrypted here couldn't be read there. Tokens stored before this
    // was on still work, and get encrypted the next time their owner signs in.
    encryptOAuthTokens: process.env.NODE_ENV === "production",
  },
  databaseHooks: {
    account: {
      update: {
        // GitHub sends no expiry for a token that never expires, and Better Auth then leaves the
        // previous token's expiry and refresh token in place. The new token would look expired and
        // every sync would fail trying to refresh it, so what didn't come with it is cleared.
        before: async (account) => {
          if (!account.accessToken || account.accessTokenExpiresAt) return;
          return {
            data: {
              accessTokenExpiresAt: null,
              refreshToken: account.refreshToken ?? null,
              refreshTokenExpiresAt: account.refreshTokenExpiresAt ?? null,
            },
          };
        },
      },
    },
  },
  user: {
    // Better Auth only allows this within a day of signing in. On its own it deletes sessions,
    // accounts, then the user in separate queries, and a failure in between would sign the person
    // out with their data still there. Deleting the user first takes the rest with it at once.
    deleteUser: { enabled: true, beforeDelete: ({ id }) => deleteUser(id) },
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
});

/** Current session for the incoming request, or null. Server code only (pages, route handlers).
 *  Cached per request, since the dashboard layout and the page both ask. */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

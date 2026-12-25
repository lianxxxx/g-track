import { and, eq, ne, sql } from "drizzle-orm";

import { db } from "@/db";
import { profiles } from "@/db/schema/app";
import { user } from "@/db/schema/auth";

/**
 * Save the user's GitHub login on every sync. Creates the profile row on the first one.
 *
 * GitHub logins can be renamed and then claimed by someone else, so the login just
 * read from GitHub wins: any other row still holding it (a stale rename) gets its
 * user id as a placeholder until that user syncs again and gets their new login.
 */
export async function saveGitHubLogin(userId: string, githubLogin: string) {
  await db
    .update(profiles)
    .set({ githubLogin: sql`${profiles.userId}`, updatedAt: new Date() })
    .where(
      and(
        sql`lower(${profiles.githubLogin}) = lower(${githubLogin})`,
        ne(profiles.userId, userId),
      ),
    );

  await db
    .insert(profiles)
    .values({ userId, githubLogin })
    .onConflictDoUpdate({
      target: profiles.userId,
      set: { githubLogin, updatedAt: new Date() },
    });
}

/** The signed-in user's profile, or null before their first sync. */
export async function getProfile(userId: string) {
  const [row] = await db
    .select({
      githubLogin: profiles.githubLogin,
      isPublic: profiles.isPublic,
      weeklyGoal: profiles.weeklyGoal,
    })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  return row ?? null;
}

/** Delete a user and, through the cascades, everything stored about them. One query, so it can't stop halfway. */
export async function deleteUser(userId: string) {
  await db.delete(user).where(eq(user.id, userId));
}

/** Update the user's own settings. Only touches the fields given. */
export async function updateProfileSettings(
  userId: string,
  settings: { isPublic?: boolean; weeklyGoal?: number | null },
) {
  await db
    .update(profiles)
    .set({ ...settings, updatedAt: new Date() })
    .where(eq(profiles.userId, userId));
}

/**
 * A profile that opted in to being public, looked up by GitHub login (any case).
 * Returns null for unknown logins and for private profiles alike, so callers
 * can't tell the two apart.
 */
export async function getPublicProfile(githubLogin: string) {
  const [row] = await db
    .select({
      userId: profiles.userId,
      githubLogin: profiles.githubLogin,
      name: user.name,
      image: user.image,
    })
    .from(profiles)
    .innerJoin(user, eq(profiles.userId, user.id))
    .where(
      and(
        sql`lower(${profiles.githubLogin}) = lower(${githubLogin})`,
        eq(profiles.isPublic, true),
        // Skip the user id placeholder left by a stale rename (see saveGitHubLogin).
        ne(profiles.githubLogin, profiles.userId),
      ),
    )
    .limit(1);
  return row ?? null;
}

/**
 * Every opted-in profile, for the sitemap. Skips rows whose login is still the
 * user id placeholder from a stale rename (see saveGitHubLogin).
 */
export async function listPublicProfiles() {
  return db
    .select({ githubLogin: profiles.githubLogin, updatedAt: profiles.updatedAt })
    .from(profiles)
    .where(and(eq(profiles.isPublic, true), ne(profiles.githubLogin, profiles.userId)));
}

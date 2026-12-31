import type { MetadataRoute } from "next";

import { listPublicProfiles } from "@/db/queries/profile";
import { site } from "@/lib/site";

// Public pages only. The dashboard and API are authenticated and excluded
// (see robots.ts). Add new public routes as they are created: see docs/SEO.md.
// Rebuilt hourly so newly opted-in profiles show up without a deploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const profiles = await listPublicProfiles();

  return [
    // No lastModified on these: this file is rebuilt hourly, so it would always claim they just changed.
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/wrapped`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${site.url}/badge`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/privacy`, lastModified: new Date("2026-12-25"), changeFrequency: "yearly", priority: 0.3 },
    ...profiles.map((profile) => ({
      url: `${site.url}/u/${encodeURIComponent(profile.githubLogin)}`,
      lastModified: profile.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}

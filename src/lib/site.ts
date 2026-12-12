/**
 * Single source of truth for site identity, used by metadata, robots,
 * sitemap, manifest, and JSON-LD. Set NEXT_PUBLIC_SITE_URL in production
 * (e.g. https://g-track.dev); the localhost fallback keeps local builds working.
 */
export const site = {
  name: "g-track",
  title: "g-track: GitHub Wrapped, stats and contribution heatmap",
  description:
    "See your year on GitHub: contributions, longest streak, busiest month and top repos, private work included. Get a Wrapped card, a heatmap and a README badge.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

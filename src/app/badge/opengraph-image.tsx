import { brandOgImage, ogSize } from "@/lib/og-image";

// The page sets its own openGraph, which hides the root image, so it brings its own.
export const alt = "g-track README badge for GitHub stats";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return brandOgImage("README badge", "Your GitHub contributions and streak, in one line");
}

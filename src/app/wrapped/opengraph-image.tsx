import { brandOgImage, ogSize } from "@/lib/og-image";
import { recapYear } from "@/lib/wrapped";

// The page sets its own openGraph, which hides the root image, so it brings its own.
// Rebuilt daily like the page, so the year rolls over.
export const revalidate = 86400;
export const alt = "GitHub Wrapped on g-track";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return brandOgImage(
    `GitHub Wrapped ${recapYear()}`,
    "Your year on GitHub, private repos included",
  );
}

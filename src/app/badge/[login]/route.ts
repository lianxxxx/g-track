import { getContributionYear } from "@/db/queries/activity";
import { getPublicProfile } from "@/db/queries/profile";
import { summarizeContributions } from "@/lib/contribution-stats";

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
/** Rough width of one character at 11px. Close enough without measuring real glyphs. */
const CHAR_WIDTH = 6.5;
const PADDING = 6;
const HEIGHT = 20;

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** A shields.io-style two-part badge: grey label on the left, colored message on the right. */
function badgeSvg(label: string, message: string, color: string) {
  const labelWidth = Math.round(label.length * CHAR_WIDTH + PADDING * 2);
  const messageWidth = Math.round(message.length * CHAR_WIDTH + PADDING * 2);
  const width = labelWidth + messageWidth;
  const safeLabel = escapeXml(label);
  const safeMessage = escapeXml(message);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" role="img" aria-label="${safeLabel}: ${safeMessage}">
<title>${safeLabel}: ${safeMessage}</title>
<clipPath id="r"><rect width="${width}" height="${HEIGHT}" rx="3" fill="#fff"/></clipPath>
<g clip-path="url(#r)">
<rect width="${labelWidth}" height="${HEIGHT}" fill="#555"/>
<rect x="${labelWidth}" width="${messageWidth}" height="${HEIGHT}" fill="${color}"/>
</g>
<g fill="#fff" text-anchor="middle" font-family="${FONT}" font-size="11">
<text x="${labelWidth / 2}" y="14">${safeLabel}</text>
<text x="${labelWidth + messageWidth / 2}" y="14">${safeMessage}</text>
</g>
</svg>`;
}

const plural = (count: number, word: string) => `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;

export async function GET(_request: Request, { params }: { params: Promise<{ login: string }> }) {
  const { login } = await params;
  const profile = await getPublicProfile(login);

  if (!profile) {
    // Unknown and private look the same, on purpose. 200, not 404, so GitHub's image
    // proxy shows the grey badge instead of a broken image.
    return new Response(badgeSvg("g-track", "private", "#9f9f9f"), {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300",
      },
    });
  }

  const { total, daily } = await getContributionYear(profile.userId);
  const { streak } = summarizeContributions(daily);
  const message = `${plural(total, "contribution")} · ${streak} day streak`;

  return new Response(badgeSvg("g-track", message, "#08a045"), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // Short on purpose: turning the profile off should hide the numbers within minutes.
      "Cache-Control": "public, s-maxage=300",
    },
  });
}

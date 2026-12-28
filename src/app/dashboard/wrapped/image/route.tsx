import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { posterSize, wrappedPoster } from "@/components/wrapped-poster";
import { getProfile } from "@/db/queries/profile";
import { getYearWrapped } from "@/db/queries/wrapped";
import { getSession } from "@/lib/auth";
import { jpegToPdf } from "@/lib/pdf";
import { savedName, savedWrapped } from "@/lib/wrapped-saved";

/** The Wrapped of `?year=` as a file to save: a 1080x1920 JPEG, or the same as a PDF with `?format=pdf`. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const wrapped = await getYearWrapped(session.user.id, searchParams.get("year") ?? undefined);
  if (!wrapped || wrapped.total === 0) {
    return Response.json({ error: "Nothing for that year" }, { status: 404 });
  }

  const [profile, sora] = await Promise.all([
    getProfile(session.user.id),
    readFile(join(process.cwd(), "src/app/fonts/Sora-SemiBold.ttf")),
  ]);
  const poster = new ImageResponse(
    wrappedPoster(
      { name: savedName(session.user.name), login: profile?.githubLogin },
      savedWrapped(wrapped),
    ),
    { ...posterSize, fonts: [{ name: "Sora", data: sora, weight: 600, style: "normal" }] },
  );
  // next/og only draws PNG. Full color resolution, since hatching turns muddy without it.
  const jpeg = await sharp(await poster.arrayBuffer())
    .flatten()
    .jpeg({ quality: 90, chromaSubsampling: "4:4:4" })
    .toBuffer();

  const isPdf = searchParams.get("format") === "pdf";
  return new Response(new Uint8Array(isPdf ? jpegToPdf(jpeg, posterSize) : jpeg), {
    headers: {
      "Content-Type": isPdf ? "application/pdf" : "image/jpeg",
      "Content-Disposition": `attachment; filename="g-track-wrapped-${wrapped.year}.${isPdf ? "pdf" : "jpg"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

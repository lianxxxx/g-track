import { ImageResponse } from "next/og";

import { getYearWrapped } from "@/db/queries/wrapped";
import { getSession } from "@/lib/auth";
import { plural } from "@/lib/format";
import { coverage } from "@/lib/wrapped";

const size = { width: 1200, height: 630 };

/** The Wrapped recap of `?year=` as a 1200x630 PNG. `?download=1` saves it as a file instead of opening it. */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Not signed in" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const wrapped = await getYearWrapped(session.user.id, searchParams.get("year") ?? undefined);
  if (!wrapped) {
    return Response.json({ error: "Nothing for that year" }, { status: 404 });
  }
  const { year } = wrapped;
  const name = session.user.name.trim() || "Someone";

  const facts = [
    `${plural(wrapped.total, "contribution")} ${coverage(wrapped)}`,
    `${plural(wrapped.longestStreak, "day")} longest streak`,
    wrapped.busiestMonth ? `${wrapped.busiestMonth} was the busiest month` : null,
    // No repo names on a picture made for sharing: they can be private or work repos.
    wrapped.busiestWeekday ? `${wrapped.busiestWeekday}s were the busiest` : null,
  ].filter((fact): fact is string => fact !== null);

  const download = searchParams.get("download") === "1";
  const filename = `g-track-wrapped-${year}.png`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#060a08",
          color: "#f2f6f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 36, color: "#9db0a5" }}>{name}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -2, marginTop: 8 }}>
            <span style={{ color: "#08a045" }}>{year}</span>
            <span style={{ marginLeft: 20 }}>on GitHub</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {facts.map((fact) => (
            <div key={fact} style={{ display: "flex", alignItems: "center", fontSize: 36 }}>
              <div
                style={{ width: 14, height: 14, borderRadius: 7, background: "#08a045", marginRight: 22 }}
              />
              {fact}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>g-track</div>
          <div style={{ width: 160, height: 6, borderRadius: 3, background: "#08a045" }} />
        </div>
      </div>
    ),
    {
      ...size,
      headers: {
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}

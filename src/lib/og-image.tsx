import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** The shared link preview look: a big heading and one muted line on the dark brand background. */
export function brandOgImage(heading: string, line: string) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          background: "#060a08",
          color: "#f2f6f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2 }}>{heading}</div>
        <div style={{ fontSize: 32, color: "#9db0a5" }}>{line}</div>
      </div>
    ),
    ogSize,
  );
}

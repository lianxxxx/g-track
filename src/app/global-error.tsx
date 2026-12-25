"use client";

import { useLayoutEffect } from "react";

import "./globals.css";
import { htmlClassName } from "./root-document";
import { ErrorScreen } from "@/components/error-screen";
import { THEME_STORAGE_KEY, themeInitScript } from "@/lib/theme";

/** 500 for when the root layout itself fails. It replaces the layout, so it brings its own
 *  <html>, fonts, global CSS, and stored theme. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  // The script below only runs when this arrives as HTML. When React swaps it in after a crash in
  // the browser, inline scripts don't run, so the stored theme is applied here.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY) === "light") {
        document.documentElement.dataset.theme = "light";
      }
    } catch {
      // Storage unavailable: stays dark.
    }
  }, []);

  return (
    <html lang="en" className={htmlClassName} suppressHydrationWarning>
      <head>
        <title>Something broke · g-track</title>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ErrorScreen error={error} retry={retry} />
      </body>
    </html>
  );
}

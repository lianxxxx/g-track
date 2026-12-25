"use client";

import { useEffect, useState } from "react";

import { LoadingScreen } from "@/components/loading-screen";

const FADE_MS = 300;
/* The loading bar runs to full (200ms in LoadingScreen) before the fade starts. */
const FINISH_MS = 200;
/* Safety cap: leave even if the fonts never settle (e.g. a slow or dropped connection). */
const MAX_WAIT_MS = 2500;

/** Full-page brand splash on a hard load of the landing page. Rendered on the server so it
 *  is already in place at first paint, then fades out once the page is interactive and its fonts
 *  are in. It doesn't wait for the window load event, which every image can hold up. No artificial hold: on a fast connection it is only a brief flash. */
export function SplashScreen() {
  const [phase, setPhase] = useState<"shown" | "leaving" | "done">("shown");

  useEffect(() => {
    let cancelled = false;
    const leave = () => {
      if (!cancelled) setPhase("leaving");
    };
    document.fonts.ready.then(leave);
    const cap = setTimeout(leave, MAX_WAIT_MS);
    return () => {
      cancelled = true;
      clearTimeout(cap);
    };
  }, []);

  useEffect(() => {
    if (phase !== "leaving") return;
    const done = setTimeout(() => setPhase("done"), FINISH_MS + FADE_MS);
    return () => clearTimeout(done);
  }, [phase]);

  useEffect(() => {
    if (phase === "done") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden={phase === "leaving"}
      className={`fixed inset-0 z-[60] flex flex-col bg-page transition-opacity duration-300 ease-out motion-reduce:transition-none ${phase === "leaving" ? "opacity-0 delay-200" : "opacity-100"}`}
    >
      <LoadingScreen done={phase === "leaving"} />
    </div>
  );
}

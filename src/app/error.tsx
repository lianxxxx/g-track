"use client";

import { usePathname } from "next/navigation";

import { ErrorScreen } from "@/components/error-screen";

/** 500 for anything that throws below the root layout. The layout (fonts, theme) stays in place. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  // From a page inside the dashboard, "home" is the board. If the board itself broke, it's the landing.
  const inDashboard = usePathname().startsWith("/dashboard/");
  return <ErrorScreen error={error} retry={retry} homeHref={inDashboard ? "/dashboard" : "/"} />;
}

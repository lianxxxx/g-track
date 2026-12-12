import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth-card";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to g-track with your GitHub account.",
  robots: { index: false, follow: false },
};

/** Where ?next= may send you after sign-in. A fixed list, so it can't become an open redirect. */
const nextPaths: Record<string, string> = { wrapped: "/dashboard/wrapped" };

export default async function LoginPage(props: PageProps<"/login">) {
  const { error, next } = await props.searchParams;
  const callbackURL = (typeof next === "string" && nextPaths[next]) || "/dashboard";

  const session = await getSession();
  if (session) redirect(callbackURL);

  return <AuthCard githubFailed={error !== undefined} callbackURL={callbackURL} />;
}

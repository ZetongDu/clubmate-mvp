import type { Route } from "next";
import { redirect } from "next/navigation";
import { getSessionState, buildClearSessionUrl } from "@/lib/auth";
import { APP_ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const sessionState = await getSessionState();

  if (sessionState.user) {
    redirect(APP_ROUTES.clubs);
  }

  if (sessionState.needsCookieCleanup) {
    redirect(buildClearSessionUrl(APP_ROUTES.start) as Route);
  }

  redirect(APP_ROUTES.start);
}

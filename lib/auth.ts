import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Route } from "next";
import { APP_ROUTES, SESSION_COOKIE_NAME } from "@/lib/constants";
import { createAdminClient } from "@/lib/db";
import { hashSessionToken } from "@/lib/session";
import type { SessionUser } from "@/types/auth";

type SessionState = {
  user: SessionUser | null;
  needsCookieCleanup: boolean;
};

export function buildClearSessionUrl(nextPath: string) {
  const params = new URLSearchParams({ next: nextPath });
  return `${APP_ROUTES.clearSession}?${params.toString()}`;
}

export async function getSessionState(): Promise<SessionState> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return {
      user: null,
      needsCookieCleanup: false,
    };
  }

  const admin = createAdminClient();
  const tokenHash = hashSessionToken(sessionToken);

  const { data: sessionRow, error: sessionError } = await admin
    .from("user_sessions")
    .select("id, user_id, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (sessionError || !sessionRow) {
    return {
      user: null,
      needsCookieCleanup: true,
    };
  }

  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) {
    await admin.from("user_sessions").delete().eq("id", sessionRow.id);

    return {
      user: null,
      needsCookieCleanup: true,
    };
  }

  const { data: user, error: userError } = await admin
    .from("users")
    .select("id, name, phone, campus, grade, role")
    .eq("id", sessionRow.user_id)
    .maybeSingle();

  if (userError || !user) {
    await admin.from("user_sessions").delete().eq("id", sessionRow.id);

    return {
      user: null,
      needsCookieCleanup: true,
    };
  }

  return {
    user: user as SessionUser,
    needsCookieCleanup: false,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const sessionState = await getSessionState();
  return sessionState.user;
}

export async function requireUser(): Promise<SessionUser> {
  const sessionState = await getSessionState();

  if (!sessionState.user) {
    if (sessionState.needsCookieCleanup) {
      redirect(buildClearSessionUrl(APP_ROUTES.start) as Route);
    }

    redirect(APP_ROUTES.start);
  }

  return sessionState.user;
}

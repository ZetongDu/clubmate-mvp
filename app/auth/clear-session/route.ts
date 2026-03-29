import { NextRequest, NextResponse } from "next/server";
import { APP_ROUTES, SESSION_COOKIE_NAME } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const nextPath = request.nextUrl.searchParams.get("next") || APP_ROUTES.start;
  const redirectUrl = new URL(nextPath, request.url);
  const response = NextResponse.redirect(redirectUrl);

  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
  });

  return response;
}

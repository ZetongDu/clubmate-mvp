import { createHash, randomBytes } from "node:crypto";
import { SESSION_DURATION_DAYS } from "@/lib/constants";

export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

export function formatPhoneForDisplay(phone: string) {
  if (phone.length <= 4) {
    return phone;
  }

  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

export function createSessionToken() {
  return randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getSessionExpiryDate() {
  return new Date(Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000);
}

export function buildSessionCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  };
}

export const APP_ROUTES = {
  home: "/",
  start: "/start",
  onboarding: "/onboarding",
  clubs: "/clubs",
  match: "/match",
  me: "/me",
  clearSession: "/auth/clear-session",
} as const;

export const SESSION_COOKIE_NAME =
  process.env.SESSION_COOKIE_NAME ?? "clubmate_session";

export const SESSION_DURATION_DAYS = 30;

export const CAMPUSES = [
  "Main Campus",
  "East Campus",
  "West Campus",
  "New Campus",
] as const;

export const GRADES = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Graduate",
] as const;

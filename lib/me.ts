import "server-only";
import {
  ACTIVITY_TIME_OPTIONS,
  GROWTH_GOAL_OPTIONS,
  INTEREST_OPTIONS,
  ORIENTATION_OPTIONS,
  SOCIAL_PREFERENCE_OPTIONS,
  TIME_COMMITMENT_OPTIONS,
} from "@/lib/match-config";
import { createAdminClient } from "@/lib/db";
import type { SessionUser } from "@/types/auth";
import type { ApplicationWithClub } from "@/types/applications";
import type { SavedStudentProfile } from "@/types/match";

type BookmarkListItem = {
  created_at: string;
  club: {
    id: string;
    name: string;
    slug: string;
    category: string;
    campus: string;
    short_description: string;
  };
};

type RawClubRelation =
  | BookmarkListItem["club"]
  | ApplicationWithClub["club"]
  | BookmarkListItem["club"][]
  | ApplicationWithClub["club"][]
  | null;

type RawBookmarkRow = {
  created_at: string;
  club: RawClubRelation;
};

type RawApplicationRow = {
  id: string;
  club_id: string;
  status: ApplicationWithClub["status"];
  note: string | null;
  created_at: string;
  updated_at: string;
  club: RawClubRelation;
};

function buildLabelMap<T extends string>(
  options: Array<{ value: T; label: string }>,
) {
  return Object.fromEntries(options.map((option) => [option.value, option.label])) as Record<
    T,
    string
  >;
}

const INTEREST_LABELS = buildLabelMap(INTEREST_OPTIONS);
const GROWTH_GOAL_LABELS = buildLabelMap(GROWTH_GOAL_OPTIONS);
const SOCIAL_LABELS = buildLabelMap(SOCIAL_PREFERENCE_OPTIONS);
const TIME_LABELS = buildLabelMap(TIME_COMMITMENT_OPTIONS);
const ORIENTATION_LABELS = buildLabelMap(ORIENTATION_OPTIONS);
const ACTIVITY_TIME_LABELS = buildLabelMap(ACTIVITY_TIME_OPTIONS);

function mapLabels(values: string[], labels: Record<string, string>) {
  return values.map((value) => labels[value] ?? value);
}

function normalizeClubRelation<T extends BookmarkListItem["club"] | ApplicationWithClub["club"]>(
  value: RawClubRelation,
): T | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return (value[0] as T | undefined) ?? null;
  }

  return value as T;
}

export function formatDashboardDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function buildProfileSummaryChips(profile: SavedStudentProfile | null) {
  if (!profile) {
    return [];
  }

  const chips: string[] = [];

  chips.push(...mapLabels(profile.interests.slice(0, 3), INTEREST_LABELS));
  chips.push(...mapLabels(profile.growth_goals.slice(0, 2), GROWTH_GOAL_LABELS));

  if (profile.time_commitment) {
    chips.push(TIME_LABELS[profile.time_commitment] ?? profile.time_commitment);
  }

  if (profile.social_preference) {
    chips.push(SOCIAL_LABELS[profile.social_preference] ?? profile.social_preference);
  }

  chips.push(...mapLabels(profile.orientations.slice(0, 2), ORIENTATION_LABELS));

  return [...new Set(chips)].slice(0, 8);
}

export function buildProfileSummaryLines(profile: SavedStudentProfile | null) {
  if (!profile) {
    return [];
  }

  const lines: Array<{ label: string; value: string }> = [];

  if (profile.interests.length > 0) {
    lines.push({
      label: "兴趣方向",
      value: mapLabels(profile.interests, INTEREST_LABELS).join(" / "),
    });
  }

  if (profile.growth_goals.length > 0) {
    lines.push({
      label: "成长目标",
      value: mapLabels(profile.growth_goals, GROWTH_GOAL_LABELS).join(" / "),
    });
  }

  if (profile.time_commitment) {
    lines.push({
      label: "时间投入",
      value: TIME_LABELS[profile.time_commitment] ?? profile.time_commitment,
    });
  }

  if (profile.social_preference) {
    lines.push({
      label: "社交偏好",
      value: SOCIAL_LABELS[profile.social_preference] ?? profile.social_preference,
    });
  }

  if (profile.orientations.length > 0) {
    lines.push({
      label: "能力倾向",
      value: mapLabels(profile.orientations, ORIENTATION_LABELS).join(" / "),
    });
  }

  if (profile.preferred_activity_times.length > 0) {
    lines.push({
      label: "活动时间",
      value: mapLabels(
        profile.preferred_activity_times,
        ACTIVITY_TIME_LABELS,
      ).join(" / "),
    });
  }

  return lines;
}

export async function getMePageData(user: SessionUser) {
  const admin = createAdminClient();

  const [profileResult, bookmarksResult, applicationsResult] = await Promise.all([
    admin
      .from("student_profiles")
      .select(
        "user_id, interests, growth_goals, social_preference, time_commitment, orientations, accepts_interview, preferred_activity_times, bio, parsed_signals, completed_at, updated_at",
      )
      .eq("user_id", user.id)
      .maybeSingle(),
    admin
      .from("bookmarks")
      .select(
        "created_at, club:clubs!inner(id, name, slug, category, campus, short_description)",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    admin
      .from("applications")
      .select(
        "id, club_id, status, note, created_at, updated_at, club:clubs!inner(id, name, slug, category, campus, short_description)",
      )
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
  ]);

  if (profileResult.error) {
    throw new Error("Failed to load student profile.");
  }

  if (bookmarksResult.error) {
    throw new Error("Failed to load bookmarks.");
  }

  if (applicationsResult.error) {
    throw new Error("Failed to load applications.");
  }

  return {
    profile: (profileResult.data as SavedStudentProfile | null) ?? null,
    bookmarks: ((bookmarksResult.data ?? []) as RawBookmarkRow[])
      .map((item) => ({
        created_at: item.created_at,
        club: normalizeClubRelation<BookmarkListItem["club"]>(item.club),
      }))
      .filter(
        (item): item is BookmarkListItem =>
          item.club !== null,
      ),
    applications: ((applicationsResult.data ?? []) as RawApplicationRow[])
      .map((item) => ({
        id: item.id,
        club_id: item.club_id,
        status: item.status,
        note: item.note,
        created_at: item.created_at,
        updated_at: item.updated_at,
        club: normalizeClubRelation<ApplicationWithClub["club"]>(item.club),
      }))
      .filter(
        (item): item is ApplicationWithClub =>
          item.club !== null,
      ),
  };
}

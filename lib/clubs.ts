import "server-only";
import { CAMPUSES } from "@/lib/constants";
import { createAdminClient } from "@/lib/db";
import { getCampusDisplayLabel } from "@/lib/display";
import type {
  ClubDetailItem,
  ClubFilterOptions,
  ClubFilters,
  ClubListItem,
  ClubRecord,
  ClubSearchParams,
  ClubSummaryBasisLevel,
  ClubThresholdLevel,
  ClubTimeCommitment,
} from "@/types/clubs";

const CLUB_SELECT = `
  id,
  owner_user_id,
  name,
  slug,
  campus,
  category,
  tags,
  time_commitment,
  threshold_level,
  accepts_interview,
  activity_times,
  short_description,
  raw_description,
  ai_summary,
  suitable_for,
  not_suitable_for,
  info_completeness_score,
  source_count,
  summary_basis_level,
  last_updated_at,
  is_active,
  created_at,
  updated_at
`;

const TIME_OPTIONS: ClubTimeCommitment[] = ["low", "medium", "high"];
const THRESHOLD_OPTIONS: ClubThresholdLevel[] = ["open", "moderate", "selective"];

const TIME_COMMITMENT_LABELS: Record<ClubTimeCommitment, string> = {
  low: "低投入",
  medium: "中投入",
  high: "高投入",
};

const THRESHOLD_LEVEL_LABELS: Record<ClubThresholdLevel, string> = {
  open: "开放加入",
  moderate: "有一定要求",
  selective: "筛选较强",
};

const SUMMARY_BASIS_LABELS: Record<ClubSummaryBasisLevel, string> = {
  full: "完整资料",
  partial: "部分资料",
  raw_only: "原始资料",
};

function getSearchValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0]?.trim() ?? "";
  }

  return value?.trim() ?? "";
}

function buildClubSearchText(club: ClubRecord) {
  return [
    club.name,
    club.category,
    club.tags.join(" "),
    club.short_description,
    club.raw_description,
    club.ai_summary ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

function sortClubs(a: ClubRecord, b: ClubRecord) {
  if (b.info_completeness_score !== a.info_completeness_score) {
    return b.info_completeness_score - a.info_completeness_score;
  }

  return a.name.localeCompare(b.name, "zh-CN");
}

function matchesClubFilters(club: ClubRecord, filters: ClubFilters) {
  const query = filters.q.toLowerCase();

  if (query && !buildClubSearchText(club).includes(query)) {
    return false;
  }

  if (filters.category && club.category !== filters.category) {
    return false;
  }

  if (filters.campus && club.campus !== filters.campus) {
    return false;
  }

  if (filters.time && club.time_commitment !== filters.time) {
    return false;
  }

  if (filters.threshold && club.threshold_level !== filters.threshold) {
    return false;
  }

  return true;
}

export function normalizeClubFilters(rawSearchParams: ClubSearchParams): ClubFilters {
  const campus = getSearchValue(rawSearchParams.campus);
  const time = getSearchValue(rawSearchParams.time);
  const threshold = getSearchValue(rawSearchParams.threshold);

  return {
    q: getSearchValue(rawSearchParams.q),
    category: getSearchValue(rawSearchParams.category),
    campus: CAMPUSES.includes(campus as (typeof CAMPUSES)[number]) ? campus : "",
    time: TIME_OPTIONS.includes(time as ClubTimeCommitment) ? time : "",
    threshold: THRESHOLD_OPTIONS.includes(threshold as ClubThresholdLevel)
      ? threshold
      : "",
  };
}

export function getCompletenessLabel(score: number) {
  if (score >= 80) {
    return "高";
  }

  if (score >= 50) {
    return "中";
  }

  return "低";
}

export function getCampusLabel(campus: string) {
  return getCampusDisplayLabel(campus);
}

export function getTimeCommitmentLabel(timeCommitment: ClubTimeCommitment) {
  return TIME_COMMITMENT_LABELS[timeCommitment];
}

export function getThresholdLevelLabel(thresholdLevel: ClubThresholdLevel) {
  return THRESHOLD_LEVEL_LABELS[thresholdLevel];
}

export function getSummaryBasisLabel(summaryBasisLevel: ClubSummaryBasisLevel) {
  return SUMMARY_BASIS_LABELS[summaryBasisLevel];
}

export async function getClubHallData(
  userId: string,
  rawSearchParams: ClubSearchParams,
) {
  const admin = createAdminClient();
  const filters = normalizeClubFilters(rawSearchParams);

  const [{ data: clubRows, error: clubsError }, { data: bookmarkRows, error: bookmarksError }] =
    await Promise.all([
      admin.from("clubs").select(CLUB_SELECT).eq("is_active", true),
      admin.from("bookmarks").select("club_id").eq("user_id", userId),
    ]);

  if (clubsError) {
    throw new Error("Failed to load clubs.");
  }

  if (bookmarksError) {
    throw new Error("Failed to load bookmark state.");
  }

  const allClubs = ((clubRows ?? []) as ClubRecord[]).sort(sortClubs);
  const bookmarkedClubIds = new Set(
    (bookmarkRows ?? []).map((bookmark) => String(bookmark.club_id)),
  );

  const options: ClubFilterOptions = {
    categories: [...new Set(allClubs.map((club) => club.category))].sort((a, b) =>
      a.localeCompare(b, "zh-CN"),
    ),
    campuses: CAMPUSES.filter((campus) =>
      allClubs.some((club) => club.campus === campus),
    ),
    times: TIME_OPTIONS.filter((time) =>
      allClubs.some((club) => club.time_commitment === time),
    ),
    thresholds: THRESHOLD_OPTIONS.filter((threshold) =>
      allClubs.some((club) => club.threshold_level === threshold),
    ),
  };

  const clubs: ClubListItem[] = allClubs
    .filter((club) => matchesClubFilters(club, filters))
    .map((club) => ({
      ...club,
      isBookmarked: bookmarkedClubIds.has(club.id),
    }));

  return {
    clubs,
    filters,
    options,
    totalCount: allClubs.length,
    filteredCount: clubs.length,
  };
}

export async function getClubDetailBySlug(slug: string, userId: string) {
  const admin = createAdminClient();

  const { data: clubRow, error: clubError } = await admin
    .from("clubs")
    .select(CLUB_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (clubError) {
    throw new Error("Failed to load club detail.");
  }

  if (!clubRow) {
    return null;
  }

  const club = clubRow as ClubRecord;

  const [
    { data: bookmarkRow, error: bookmarkError },
    { data: applicationRow, error: applicationError },
  ] = await Promise.all([
    admin
      .from("bookmarks")
      .select("id")
      .eq("user_id", userId)
      .eq("club_id", club.id)
      .maybeSingle(),
    admin
      .from("applications")
      .select("status")
      .eq("user_id", userId)
      .eq("club_id", club.id)
      .maybeSingle(),
  ]);

  if (bookmarkError) {
    throw new Error("Failed to load bookmark state.");
  }

  if (applicationError) {
    throw new Error("Failed to load application state.");
  }

  return {
    ...club,
    isBookmarked: Boolean(bookmarkRow),
    applicationStatus: applicationRow?.status ?? null,
  } satisfies ClubDetailItem;
}

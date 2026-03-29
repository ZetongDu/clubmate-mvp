import "server-only";
import { createAdminClient } from "@/lib/db";
import {
  ACTIVITY_TIME_OPTIONS,
  GROWTH_GOAL_OPTIONS,
  INTEREST_OPTIONS,
  ORIENTATION_OPTIONS,
  SOCIAL_PREFERENCE_OPTIONS,
  TIME_COMMITMENT_OPTIONS,
} from "@/lib/match-config";
import type { SessionUser } from "@/types/auth";
import type {
  ClubRecord,
  ClubThresholdLevel,
  ClubTimeCommitment,
} from "@/types/clubs";
import type {
  GrowthGoalValue,
  InterestValue,
  MatchActionState,
  MatchHardCapCode,
  MatchPenaltyCode,
  OrientationValue,
  PreferredActivityTimeValue,
  ProfileQuickFormFields,
  RecommendationBreakdown,
  RecommendationListItem,
  RecommendationProfileSnapshot,
  RecommendationResultSnapshot,
  RecommendationRunRecord,
  RecommendationStoredTier,
  RecommendationTier,
  SavedStudentProfile,
  SocialPreferenceValue,
} from "@/types/match";

type ClubSignalProfile = {
  interests: InterestValue[];
  growthGoals: GrowthGoalValue[];
  orientations: OrientationValue[];
  socialPreference: SocialPreferenceValue;
};

type RecommendationSections = {
  bestFit: RecommendationListItem[];
  try: RecommendationListItem[];
  safe: RecommendationListItem[];
};

const MATCH_CLUB_SELECT = `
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

const VALID_INTERESTS = new Set(INTEREST_OPTIONS.map((option) => option.value));
const VALID_GROWTH_GOALS = new Set(
  GROWTH_GOAL_OPTIONS.map((option) => option.value),
);
const VALID_SOCIAL_PREFERENCES = new Set(
  SOCIAL_PREFERENCE_OPTIONS.map((option) => option.value),
);
const VALID_TIME_COMMITMENTS = new Set(
  TIME_COMMITMENT_OPTIONS.map((option) => option.value),
);
const VALID_ORIENTATIONS = new Set(
  ORIENTATION_OPTIONS.map((option) => option.value),
);
const VALID_ACTIVITY_TIMES = new Set(
  ACTIVITY_TIME_OPTIONS.map((option) => option.value),
);

const SLUG_SIGNAL_MAP: Record<string, ClubSignalProfile> = {
  "data-research-lab": {
    interests: ["academic_research"],
    growthGoals: ["research_analysis", "build_projects"],
    orientations: ["tech", "organization"],
    socialPreference: "quiet",
  },
  "open-source-studio": {
    interests: ["technology_programming"],
    growthGoals: ["build_projects", "research_analysis"],
    orientations: ["tech", "organization"],
    socialPreference: "balanced",
  },
  "venture-workshop": {
    interests: ["business_entrepreneurship"],
    growthGoals: ["build_projects", "leadership_execution", "improve_expression"],
    orientations: ["organization", "expression"],
    socialPreference: "high_social",
  },
  "youth-volunteer-hub": {
    interests: ["volunteering_service"],
    growthGoals: ["make_friends", "leadership_execution", "become_more_outgoing"],
    orientations: ["organization", "expression"],
    socialPreference: "high_social",
  },
  "theatre-collective": {
    interests: ["arts_performance"],
    growthGoals: ["creative_portfolio", "improve_expression", "become_more_outgoing"],
    orientations: ["art", "expression"],
    socialPreference: "high_social",
  },
  "street-dance-lab": {
    interests: ["arts_performance"],
    growthGoals: ["creative_portfolio", "improve_expression", "become_more_outgoing"],
    orientations: ["art", "expression"],
    socialPreference: "high_social",
  },
  "badminton-club": {
    interests: ["sports_fitness"],
    growthGoals: ["physical_fitness", "make_friends"],
    orientations: ["sports"],
    socialPreference: "balanced",
  },
  "trail-running-crew": {
    interests: ["sports_fitness"],
    growthGoals: ["physical_fitness", "make_friends"],
    orientations: ["sports"],
    socialPreference: "quiet",
  },
  "visual-media-club": {
    interests: ["media_design"],
    growthGoals: ["creative_portfolio", "build_projects", "improve_expression"],
    orientations: ["art", "expression"],
    socialPreference: "balanced",
  },
  "campus-podcast-news": {
    interests: ["media_design"],
    growthGoals: ["build_projects", "improve_expression", "become_more_outgoing"],
    orientations: ["expression", "organization"],
    socialPreference: "high_social",
  },
  "debate-society": {
    interests: ["speaking_debate"],
    growthGoals: ["improve_expression", "become_more_outgoing", "research_analysis"],
    orientations: ["expression"],
    socialPreference: "high_social",
  },
  "emcee-speaking-team": {
    interests: ["speaking_debate"],
    growthGoals: ["improve_expression", "become_more_outgoing"],
    orientations: ["expression"],
    socialPreference: "high_social",
  },
  "tabletop-strategy-club": {
    interests: ["games_acg"],
    growthGoals: ["make_friends", "become_more_outgoing"],
    orientations: ["expression"],
    socialPreference: "balanced",
  },
  "culture-exchange-circle": {
    interests: ["international_exchange"],
    growthGoals: ["make_friends", "become_more_outgoing", "improve_expression"],
    orientations: ["expression", "organization"],
    socialPreference: "high_social",
  },
};

const CATEGORY_SIGNAL_MAP: Record<string, ClubSignalProfile> = {
  学术研究: {
    interests: ["academic_research"],
    growthGoals: ["research_analysis", "build_projects"],
    orientations: ["tech", "organization"],
    socialPreference: "quiet",
  },
  技术编程: {
    interests: ["technology_programming"],
    growthGoals: ["build_projects", "research_analysis"],
    orientations: ["tech", "organization"],
    socialPreference: "balanced",
  },
  商业创业: {
    interests: ["business_entrepreneurship"],
    growthGoals: ["build_projects", "leadership_execution"],
    orientations: ["organization", "expression"],
    socialPreference: "high_social",
  },
  公益服务: {
    interests: ["volunteering_service"],
    growthGoals: ["make_friends", "leadership_execution"],
    orientations: ["organization", "expression"],
    socialPreference: "high_social",
  },
  艺术表演: {
    interests: ["arts_performance"],
    growthGoals: ["creative_portfolio", "become_more_outgoing"],
    orientations: ["art", "expression"],
    socialPreference: "high_social",
  },
  体育运动: {
    interests: ["sports_fitness"],
    growthGoals: ["physical_fitness", "make_friends"],
    orientations: ["sports"],
    socialPreference: "balanced",
  },
  媒体设计: {
    interests: ["media_design"],
    growthGoals: ["creative_portfolio", "build_projects"],
    orientations: ["art", "expression"],
    socialPreference: "balanced",
  },
  媒体内容: {
    interests: ["media_design"],
    growthGoals: ["improve_expression", "build_projects"],
    orientations: ["expression", "organization"],
    socialPreference: "high_social",
  },
  表达思辨: {
    interests: ["speaking_debate"],
    growthGoals: ["improve_expression", "research_analysis"],
    orientations: ["expression"],
    socialPreference: "high_social",
  },
  表达主持: {
    interests: ["speaking_debate"],
    growthGoals: ["improve_expression", "become_more_outgoing"],
    orientations: ["expression"],
    socialPreference: "high_social",
  },
  游戏兴趣: {
    interests: ["games_acg"],
    growthGoals: ["make_friends"],
    orientations: ["expression"],
    socialPreference: "balanced",
  },
  国际交流: {
    interests: ["international_exchange"],
    growthGoals: ["make_friends", "improve_expression"],
    orientations: ["expression", "organization"],
    socialPreference: "high_social",
  },
};

function uniqueValues<T extends string>(values: T[]) {
  return [...new Set(values)];
}

function getArrayValues<T extends string>(formData: FormData, key: string, allowed: Set<T>) {
  const values = formData
    .getAll(key)
    .map((value) => String(value).trim())
    .filter((value): value is T => allowed.has(value as T));

  return uniqueValues(values);
}

function getSingleValue<T extends string>(
  formData: FormData,
  key: string,
  allowed: Set<T>,
) {
  const value = String(formData.get(key) ?? "").trim();
  return allowed.has(value as T) ? (value as T) : "";
}

function intersect<T extends string>(left: T[], right: T[]) {
  const rightSet = new Set(right);
  return left.filter((value) => rightSet.has(value));
}

function buildDimension(weight: number, userValues: string[], clubValues: string[]) {
  const matched = intersect(userValues, clubValues);
  const points =
    clubValues.length > 0 ? Math.round((weight * matched.length) / clubValues.length) : 0;

  return {
    points,
    matched,
    clubSignals: clubValues,
  };
}

function scoreTimeCommitment(user: ClubTimeCommitment, club: ClubTimeCommitment) {
  if (user === "low" && club === "low") return 15;
  if (user === "low" && club === "medium") return 6;
  if (user === "low" && club === "high") return 0;
  if (user === "medium" && club === "low") return 10;
  if (user === "medium" && club === "medium") return 15;
  if (user === "medium" && club === "high") return 10;
  if (user === "high" && club === "low") return 8;
  if (user === "high" && club === "medium") return 12;
  return 15;
}

function scoreSocialPreference(
  user: SocialPreferenceValue,
  club: SocialPreferenceValue,
) {
  if (user === club) return 10;

  if (
    (user === "quiet" && club === "balanced") ||
    (user === "balanced" && club === "quiet")
  ) {
    return 6;
  }

  if (
    (user === "high_social" && club === "balanced") ||
    (user === "balanced" && club === "high_social")
  ) {
    return 7;
  }

  return 2;
}

function scoreThresholdFit(
  user: ClubTimeCommitment,
  threshold: ClubThresholdLevel,
) {
  if (threshold === "open") return 3;

  if (threshold === "moderate") {
    return user === "low" ? 1 : 3;
  }

  if (user === "low") return 0;
  if (user === "medium") return 2;
  return 3;
}

function normalizeClubActivityTimes(
  activityTimes: string[],
): PreferredActivityTimeValue[] {
  const slots = new Set<PreferredActivityTimeValue>();

  activityTimes.forEach((slot) => {
    const value = slot.trim();

    if (!value) {
      return;
    }

    if (value.includes("工作日白天") || value.includes("午间")) {
      slots.add("weekday_daytime");
    }

    if (
      value.includes("工作日晚间") ||
      value.includes("工作日晚上") ||
      value.includes("晚间")
    ) {
      slots.add("weekday_evening");
    }

    if (
      value.includes("周末白天") ||
      value.includes("周六下午") ||
      value.includes("周末全天")
    ) {
      slots.add("weekend_daytime");
    }

    if (value.includes("周末晚上") || value.includes("周日晚上")) {
      slots.add("weekend_evening");
    }

    if (
      value.includes("清晨") ||
      value.includes("晨跑") ||
      value.includes("早训") ||
      value.includes("早上")
    ) {
      slots.add("early_morning");
    }
  });

  return [...slots];
}

function getClubSignalProfile(club: ClubRecord): ClubSignalProfile {
  return (
    SLUG_SIGNAL_MAP[club.slug] ??
    CATEGORY_SIGNAL_MAP[club.category] ?? {
      interests: [],
      growthGoals: [],
      orientations: [],
      socialPreference: "balanced",
    }
  );
}

function getPositiveReasonCandidates(
  club: ClubRecord,
  breakdown: RecommendationBreakdown,
) {
  const candidates: Array<{ text: string; weight: number }> = [];

  if (breakdown.interests.points > 0) {
    candidates.push({ text: "兴趣方向高度重合", weight: breakdown.interests.points });
  }

  if (breakdown.growth_goals.points > 0) {
    candidates.push({
      text: "适合你的成长目标",
      weight: breakdown.growth_goals.points,
    });
  }

  if (breakdown.orientations.points > 0) {
    candidates.push({ text: "能力倾向较匹配", weight: breakdown.orientations.points });
  }

  if (breakdown.time_commitment.points >= 10) {
    candidates.push({ text: "时间投入匹配", weight: breakdown.time_commitment.points });
  }

  if (breakdown.social_preference.points >= 7) {
    candidates.push({
      text: "社交氛围与你的偏好更接近",
      weight: breakdown.social_preference.points,
    });
  }

  if (breakdown.activity_times.points === 8) {
    candidates.push({
      text: "活动时间更贴近你的空闲时段",
      weight: breakdown.activity_times.points,
    });
  }

  if (breakdown.campus.points === 5) {
    candidates.push({ text: "校区参与更方便", weight: breakdown.campus.points });
  }

  if (breakdown.threshold_fit.points >= 2 && club.threshold_level !== "selective") {
    candidates.push({ text: "加入门槛相对友好", weight: breakdown.threshold_fit.points });
  }

  if (!club.accepts_interview && breakdown.accepts_interview.points === 4) {
    candidates.push({ text: "加入流程相对轻量", weight: breakdown.accepts_interview.points });
  }

  const unique = new Map<string, number>();

  candidates.forEach((candidate) => {
    const existingWeight = unique.get(candidate.text) ?? 0;
    if (candidate.weight > existingWeight) {
      unique.set(candidate.text, candidate.weight);
    }
  });

  const reasons = [...unique.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0], "zh-CN"))
    .map(([text]) => text)
    .slice(0, 3);

  if (reasons.length < 2) {
    reasons.push("当前基础条件允许你先尝试参与");
  }

  return uniqueValues(reasons).slice(0, 3);
}

function getConcernList(
  club: ClubRecord,
  breakdown: RecommendationBreakdown,
  hardCaps: MatchHardCapCode[],
) {
  const concerns: string[] = [];

  if (hardCaps.includes("interview_required")) {
    concerns.push("通常含面试或测试");
  }

  if (
    hardCaps.includes("time_mismatch") ||
    (breakdown.activity_times.points === 0 &&
      breakdown.activity_times.clubSignals.length > 0)
  ) {
    concerns.push("活动频率或时段与你的偏好不够匹配");
  } else if (club.time_commitment === "high" && breakdown.time_commitment.points < 15) {
    concerns.push("活动频率较高");
  }

  if (hardCaps.includes("campus_mismatch") || !breakdown.campus.matched) {
    concerns.push("校区位置可能不够方便");
  }

  if (breakdown.penalties.some((penalty) => penalty.code.startsWith("selective_"))) {
    concerns.push("社团门槛相对较高");
  }

  if (breakdown.social_preference.points <= 2) {
    concerns.push("社交氛围可能与你的偏好有落差");
  }

  return uniqueValues(concerns);
}

function getStoredTier(
  score: number,
  hardCaps: MatchHardCapCode[],
): RecommendationStoredTier {
  if (score < 40) {
    return "hidden";
  }

  let tier: RecommendationTier;

  if (score >= 75) {
    tier = "best_fit";
  } else if (score >= 55) {
    tier = "try";
  } else {
    tier = "safe";
  }

  if (
    hardCaps.includes("interview_required") ||
    hardCaps.includes("time_mismatch")
  ) {
    return "safe";
  }

  if (hardCaps.includes("campus_mismatch") && tier === "best_fit") {
    return "try";
  }

  return tier;
}

export function getEmptyProfileQuickFormFields(): ProfileQuickFormFields {
  return {
    interests: [],
    growth_goals: [],
    social_preference: "",
    time_commitment: "",
    orientations: [],
    accepts_interview: "",
    preferred_activity_times: [],
    bio: "",
  };
}

export function parseProfileQuickForm(formData: FormData): ProfileQuickFormFields {
  const acceptsInterview = String(formData.get("accepts_interview") ?? "").trim();

  return {
    interests: getArrayValues(formData, "interests", VALID_INTERESTS),
    growth_goals: getArrayValues(formData, "growth_goals", VALID_GROWTH_GOALS),
    social_preference: getSingleValue(
      formData,
      "social_preference",
      VALID_SOCIAL_PREFERENCES,
    ),
    time_commitment: getSingleValue(
      formData,
      "time_commitment",
      VALID_TIME_COMMITMENTS,
    ),
    orientations: getArrayValues(formData, "orientations", VALID_ORIENTATIONS),
    accepts_interview:
      acceptsInterview === "true" || acceptsInterview === "false"
        ? acceptsInterview
        : "",
    preferred_activity_times: getArrayValues(
      formData,
      "preferred_activity_times",
      VALID_ACTIVITY_TIMES,
    ),
    bio: String(formData.get("bio") ?? "").trim(),
  };
}

export function isUsableProfileFields(fields: ProfileQuickFormFields) {
  return Boolean(
    fields.interests.length > 0 &&
      fields.growth_goals.length > 0 &&
      fields.social_preference &&
      fields.time_commitment &&
      fields.orientations.length > 0 &&
      fields.accepts_interview &&
      fields.preferred_activity_times.length > 0,
  );
}

export function validateProfileQuickForm(fields: ProfileQuickFormFields) {
  if (fields.interests.length === 0) return "请至少选择 1 个兴趣方向。";
  if (fields.growth_goals.length === 0) return "请至少选择 1 个成长目标。";
  if (!fields.social_preference) return "请选择你的社交偏好。";
  if (!fields.time_commitment) return "请选择你的时间投入预期。";
  if (fields.orientations.length === 0) return "请至少选择 1 个能力倾向。";
  if (!fields.accepts_interview) return "请说明你是否接受面试或测试。";
  if (fields.preferred_activity_times.length === 0) {
    return "请至少选择 1 个偏好的活动时间。";
  }

  return "";
}

export function fieldsFromSavedProfile(
  profile: SavedStudentProfile | null,
): ProfileQuickFormFields {
  if (!profile) {
    return getEmptyProfileQuickFormFields();
  }

  return {
    interests: profile.interests ?? [],
    growth_goals: profile.growth_goals ?? [],
    social_preference: profile.social_preference ?? "",
    time_commitment: profile.time_commitment ?? "",
    orientations: profile.orientations ?? [],
    accepts_interview:
      profile.accepts_interview === null
        ? ""
        : profile.accepts_interview
          ? "true"
          : "false",
    preferred_activity_times: profile.preferred_activity_times ?? [],
    bio: profile.bio ?? "",
  };
}

export function fieldsFromProfileSnapshot(
  profileSnapshot: RecommendationProfileSnapshot | null,
): ProfileQuickFormFields {
  if (!profileSnapshot) {
    return getEmptyProfileQuickFormFields();
  }

  return {
    interests: profileSnapshot.interests,
    growth_goals: profileSnapshot.growth_goals,
    social_preference: profileSnapshot.social_preference,
    time_commitment: profileSnapshot.time_commitment,
    orientations: profileSnapshot.orientations,
    accepts_interview: profileSnapshot.accepts_interview ? "true" : "false",
    preferred_activity_times: profileSnapshot.preferred_activity_times,
    bio: profileSnapshot.bio,
  };
}

export function getInitialProfileQuickFormFields(
  profile: SavedStudentProfile | null,
  latestRun: RecommendationRunRecord | null,
) {
  if (profile) {
    return fieldsFromSavedProfile(profile);
  }

  return fieldsFromProfileSnapshot(latestRun?.profile_snapshot ?? null);
}

export function buildProfileSnapshot(
  user: SessionUser,
  fields: ProfileQuickFormFields,
): RecommendationProfileSnapshot {
  return {
    userId: user.id,
    campus: user.campus,
    grade: user.grade,
    interests: fields.interests,
    growth_goals: fields.growth_goals,
    social_preference: fields.social_preference as SocialPreferenceValue,
    time_commitment: fields.time_commitment as ClubTimeCommitment,
    orientations: fields.orientations,
    accepts_interview: fields.accepts_interview === "true",
    preferred_activity_times: fields.preferred_activity_times,
    bio: fields.bio,
  };
}

export function buildStudentProfileUpsert(
  userId: string,
  fields: ProfileQuickFormFields,
) {
  const now = new Date().toISOString();

  return {
    user_id: userId,
    interests: fields.interests,
    growth_goals: fields.growth_goals,
    social_preference: fields.social_preference || null,
    time_commitment: fields.time_commitment || null,
    orientations: fields.orientations,
    accepts_interview:
      fields.accepts_interview === ""
        ? null
        : fields.accepts_interview === "true",
    preferred_activity_times: fields.preferred_activity_times,
    bio: fields.bio || null,
    parsed_signals: {},
    completed_at: now,
    updated_at: now,
  };
}

export function formatRecommendationTime(createdAt: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(createdAt));
}

export async function getSavedStudentProfile(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("student_profiles")
    .select(
      "user_id, interests, growth_goals, social_preference, time_commitment, orientations, accepts_interview, preferred_activity_times, bio, parsed_signals, completed_at, updated_at",
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error("Failed to load saved profile.");
  }

  return (data as SavedStudentProfile | null) ?? null;
}

export async function getLatestRecommendationRun(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("recommendation_runs")
    .select("id, user_id, profile_snapshot, results_snapshot, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error("Failed to load recommendation history.");
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    user_id: data.user_id,
    profile_snapshot: data.profile_snapshot as RecommendationProfileSnapshot,
    results_snapshot: Array.isArray(data.results_snapshot)
      ? (data.results_snapshot as RecommendationResultSnapshot[])
      : [],
    created_at: data.created_at,
  } satisfies RecommendationRunRecord;
}

export async function listActiveClubsForRecommendations() {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("clubs")
    .select(MATCH_CLUB_SELECT)
    .eq("is_active", true);

  if (error) {
    throw new Error("Failed to load clubs for recommendation.");
  }

  return ((data ?? []) as ClubRecord[]).sort((left, right) =>
    left.name.localeCompare(right.name, "zh-CN"),
  );
}

export function evaluateClubRecommendation(
  profile: RecommendationProfileSnapshot,
  club: ClubRecord,
): RecommendationResultSnapshot {
  const clubSignals = getClubSignalProfile(club);
  const normalizedClubTimes = normalizeClubActivityTimes(club.activity_times);
  const hardCaps: MatchHardCapCode[] = [];
  const penalties: Array<{ code: MatchPenaltyCode; points: number }> = [];

  const interests = buildDimension(25, profile.interests, clubSignals.interests);
  const growthGoals = buildDimension(
    15,
    profile.growth_goals,
    clubSignals.growthGoals,
  );
  const orientations = buildDimension(
    15,
    profile.orientations,
    clubSignals.orientations,
  );

  const timeCommitmentPoints = scoreTimeCommitment(
    profile.time_commitment,
    club.time_commitment,
  );

  if (profile.time_commitment === "low" && club.time_commitment === "high") {
    hardCaps.push("time_mismatch");
  }

  const socialPreferencePoints = scoreSocialPreference(
    profile.social_preference,
    clubSignals.socialPreference,
  );

  const matchedActivityTimes = intersect(
    profile.preferred_activity_times,
    normalizedClubTimes,
  );

  let activityTimePoints = 0;

  if (matchedActivityTimes.length > 0) {
    activityTimePoints = 8;
  } else if (normalizedClubTimes.length === 0) {
    activityTimePoints = 4;
  } else if (club.time_commitment === "high" || normalizedClubTimes.length >= 2) {
    hardCaps.push("time_mismatch");
  }

  const campusMatched = profile.campus === club.campus;
  const campusPoints = campusMatched ? 5 : 0;

  if (!campusMatched && club.time_commitment === "high") {
    hardCaps.push("campus_mismatch");
  }

  let acceptsInterviewPoints = 4;

  if (club.accepts_interview && !profile.accepts_interview) {
    acceptsInterviewPoints = 0;
    hardCaps.push("interview_required");
  }

  const thresholdFitPoints = scoreThresholdFit(
    profile.time_commitment,
    club.threshold_level,
  );

  if (club.threshold_level === "selective" && profile.time_commitment === "low") {
    penalties.push({
      code: "selective_low_commitment",
      points: -8,
    });
  } else if (
    club.threshold_level === "selective" &&
    profile.time_commitment === "medium"
  ) {
    penalties.push({
      code: "selective_medium_commitment",
      points: -3,
    });
  }

  const totalBeforePenalties =
    interests.points +
    growthGoals.points +
    orientations.points +
    timeCommitmentPoints +
    socialPreferencePoints +
    activityTimePoints +
    campusPoints +
    acceptsInterviewPoints +
    thresholdFitPoints;

  const totalPenalty = penalties.reduce((sum, penalty) => sum + penalty.points, 0);
  const finalScore = Math.max(
    0,
    Math.min(100, totalBeforePenalties + totalPenalty),
  );

  const breakdown: RecommendationBreakdown = {
    interests,
    growth_goals: growthGoals,
    orientations,
    time_commitment: {
      points: timeCommitmentPoints,
      user: profile.time_commitment,
      club: club.time_commitment,
    },
    social_preference: {
      points: socialPreferencePoints,
      user: profile.social_preference,
      club: clubSignals.socialPreference,
    },
    activity_times: {
      points: activityTimePoints,
      matched: matchedActivityTimes,
      clubSignals: normalizedClubTimes,
    },
    campus: {
      points: campusPoints,
      user: profile.campus,
      club: club.campus,
      matched: campusMatched,
    },
    accepts_interview: {
      points: acceptsInterviewPoints,
      user: profile.accepts_interview,
      club: club.accepts_interview,
    },
    threshold_fit: {
      points: thresholdFitPoints,
      userTimeCommitment: profile.time_commitment,
      clubThresholdLevel: club.threshold_level,
    },
    penalties,
    totalBeforePenalties,
    totalPenalty,
    finalScore,
  };

  const uniqueHardCaps = uniqueValues(hardCaps);
  const tier = getStoredTier(finalScore, uniqueHardCaps);

  return {
    clubId: club.id,
    slug: club.slug,
    clubName: club.name,
    category: club.category,
    campus: club.campus,
    timeCommitment: club.time_commitment,
    thresholdLevel: club.threshold_level,
    shortDescription: club.short_description,
    score: finalScore,
    tier,
    visible: tier !== "hidden",
    breakdown,
    reasons: getPositiveReasonCandidates(club, breakdown),
    concerns: getConcernList(club, breakdown, uniqueHardCaps),
    hardCaps: uniqueHardCaps,
  };
}

export function evaluateRecommendations(
  profile: RecommendationProfileSnapshot,
  clubs: ClubRecord[],
) {
  return clubs
    .map((club) => evaluateClubRecommendation(profile, club))
    .sort(
      (left, right) =>
        right.score - left.score ||
        left.clubName.localeCompare(right.clubName, "zh-CN"),
    );
}

function getVisibleRecommendationResults(
  resultsSnapshot: RecommendationResultSnapshot[],
) {
  return resultsSnapshot.filter(
    (result): result is RecommendationResultSnapshot & { tier: RecommendationTier } =>
      result.visible && result.tier !== "hidden",
  );
}

export function groupRecommendationResults(
  results: RecommendationListItem[],
): RecommendationSections {
  return {
    bestFit: results.filter((result) => result.tier === "best_fit"),
    try: results.filter((result) => result.tier === "try"),
    safe: results.filter((result) => result.tier === "safe"),
  };
}

export function getInitialMatchActionState(
  fields: ProfileQuickFormFields,
): MatchActionState {
  return {
    message: "",
    fields,
  };
}

export async function getMatchPageData(user: SessionUser) {
  const [profile, latestRun] = await Promise.all([
    getSavedStudentProfile(user.id),
    getLatestRecommendationRun(user.id),
  ]);

  const initialFields = getInitialProfileQuickFormFields(profile, latestRun);
  const visibleResults = getVisibleRecommendationResults(
    latestRun?.results_snapshot ?? [],
  );

  if (visibleResults.length === 0) {
    return {
      profile,
      latestRun,
      initialFields,
      sections: {
        bestFit: [],
        try: [],
        safe: [],
      } satisfies RecommendationSections,
      hasUsableProfile: isUsableProfileFields(initialFields),
    };
  }

  const admin = createAdminClient();
  const { data: bookmarkRows, error: bookmarkError } = await admin
    .from("bookmarks")
    .select("club_id")
    .eq("user_id", user.id)
    .in(
      "club_id",
      visibleResults.map((result) => result.clubId),
    );

  if (bookmarkError) {
    throw new Error("Failed to load bookmark state for recommendations.");
  }

  const bookmarkedClubIds = new Set(
    (bookmarkRows ?? []).map((bookmark) => String(bookmark.club_id)),
  );

  const recommendationItems: RecommendationListItem[] = visibleResults.map((result) => ({
    ...result,
    isBookmarked: bookmarkedClubIds.has(result.clubId),
  }));

  return {
    profile,
    latestRun,
    initialFields,
    sections: groupRecommendationResults(recommendationItems),
    hasUsableProfile: isUsableProfileFields(initialFields),
  };
}

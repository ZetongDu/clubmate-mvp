import type { ClubThresholdLevel, ClubTimeCommitment } from "@/types/clubs";

export type InterestValue =
  | "academic_research"
  | "technology_programming"
  | "business_entrepreneurship"
  | "volunteering_service"
  | "arts_performance"
  | "sports_fitness"
  | "media_design"
  | "speaking_debate"
  | "games_acg"
  | "international_exchange";

export type GrowthGoalValue =
  | "make_friends"
  | "become_more_outgoing"
  | "improve_expression"
  | "build_projects"
  | "leadership_execution"
  | "research_analysis"
  | "creative_portfolio"
  | "physical_fitness";

export type SocialPreferenceValue = "quiet" | "balanced" | "high_social";

export type OrientationValue =
  | "expression"
  | "organization"
  | "tech"
  | "art"
  | "sports";

export type PreferredActivityTimeValue =
  | "weekday_daytime"
  | "weekday_evening"
  | "weekend_daytime"
  | "weekend_evening"
  | "early_morning";

export type RecommendationTier = "best_fit" | "try" | "safe";

export type RecommendationStoredTier = RecommendationTier | "hidden";

export type MatchHardCapCode =
  | "interview_required"
  | "time_mismatch"
  | "campus_mismatch";

export type MatchPenaltyCode = "selective_low_commitment" | "selective_medium_commitment";

export type ProfileQuickFormFields = {
  interests: InterestValue[];
  growth_goals: GrowthGoalValue[];
  social_preference: SocialPreferenceValue | "";
  time_commitment: ClubTimeCommitment | "";
  orientations: OrientationValue[];
  accepts_interview: "" | "true" | "false";
  preferred_activity_times: PreferredActivityTimeValue[];
  bio: string;
};

export type SavedStudentProfile = {
  user_id: string;
  interests: InterestValue[];
  growth_goals: GrowthGoalValue[];
  social_preference: SocialPreferenceValue | null;
  time_commitment: ClubTimeCommitment | null;
  orientations: OrientationValue[];
  accepts_interview: boolean | null;
  preferred_activity_times: PreferredActivityTimeValue[];
  bio: string | null;
  parsed_signals: Record<string, never>;
  completed_at: string | null;
  updated_at: string;
};

export type RecommendationProfileSnapshot = {
  userId: string;
  campus: string;
  grade: string;
  interests: InterestValue[];
  growth_goals: GrowthGoalValue[];
  social_preference: SocialPreferenceValue;
  time_commitment: ClubTimeCommitment;
  orientations: OrientationValue[];
  accepts_interview: boolean;
  preferred_activity_times: PreferredActivityTimeValue[];
  bio: string;
};

export type RecommendationBreakdownDimension = {
  points: number;
  matched: string[];
  clubSignals: string[];
};

export type RecommendationBreakdown = {
  interests: RecommendationBreakdownDimension;
  growth_goals: RecommendationBreakdownDimension;
  orientations: RecommendationBreakdownDimension;
  time_commitment: {
    points: number;
    user: ClubTimeCommitment;
    club: ClubTimeCommitment;
  };
  social_preference: {
    points: number;
    user: SocialPreferenceValue;
    club: SocialPreferenceValue;
  };
  activity_times: {
    points: number;
    matched: PreferredActivityTimeValue[];
    clubSignals: PreferredActivityTimeValue[];
  };
  campus: {
    points: number;
    user: string;
    club: string;
    matched: boolean;
  };
  accepts_interview: {
    points: number;
    user: boolean;
    club: boolean;
  };
  threshold_fit: {
    points: number;
    userTimeCommitment: ClubTimeCommitment;
    clubThresholdLevel: ClubThresholdLevel;
  };
  penalties: Array<{
    code: MatchPenaltyCode;
    points: number;
  }>;
  totalBeforePenalties: number;
  totalPenalty: number;
  finalScore: number;
};

export type RecommendationResultSnapshot = {
  clubId: string;
  slug: string;
  clubName: string;
  category: string;
  campus: string;
  timeCommitment: ClubTimeCommitment;
  thresholdLevel: ClubThresholdLevel;
  shortDescription: string;
  score: number;
  tier: RecommendationStoredTier;
  visible: boolean;
  breakdown: RecommendationBreakdown;
  reasons: string[];
  concerns: string[];
  hardCaps: MatchHardCapCode[];
};

export type RecommendationRunRecord = {
  id: string;
  user_id: string;
  profile_snapshot: RecommendationProfileSnapshot;
  results_snapshot: RecommendationResultSnapshot[];
  created_at: string;
};

export type RecommendationListItem = RecommendationResultSnapshot & {
  isBookmarked: boolean;
};

export type MatchActionState = {
  message?: string;
  fields: ProfileQuickFormFields;
};

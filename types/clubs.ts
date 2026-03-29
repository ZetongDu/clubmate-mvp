import type { ApplicationStatus } from "@/types/applications";

export type ClubTimeCommitment = "low" | "medium" | "high";

export type ClubThresholdLevel = "open" | "moderate" | "selective";

export type ClubSummaryBasisLevel = "full" | "partial" | "raw_only";

export type ClubRecord = {
  id: string;
  owner_user_id: string | null;
  name: string;
  slug: string;
  campus: string;
  category: string;
  tags: string[];
  time_commitment: ClubTimeCommitment;
  threshold_level: ClubThresholdLevel;
  accepts_interview: boolean;
  activity_times: string[];
  short_description: string;
  raw_description: string;
  ai_summary: string | null;
  suitable_for: string[];
  not_suitable_for: string[];
  info_completeness_score: number;
  source_count: number;
  summary_basis_level: ClubSummaryBasisLevel;
  last_updated_at: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ClubListItem = ClubRecord & {
  isBookmarked: boolean;
};

export type ClubDetailItem = ClubListItem & {
  applicationStatus: ApplicationStatus | null;
};

export type ClubFilters = {
  q: string;
  category: string;
  campus: string;
  time: string;
  threshold: string;
};

export type ClubFilterOptions = {
  categories: string[];
  campuses: string[];
  times: ClubTimeCommitment[];
  thresholds: ClubThresholdLevel[];
};

export type ClubSearchParams = Record<string, string | string[] | undefined>;

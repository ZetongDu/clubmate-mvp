import type {
  GrowthGoalValue,
  InterestValue,
  OrientationValue,
  PreferredActivityTimeValue,
  RecommendationTier,
  SocialPreferenceValue,
} from "@/types/match";
import type { ClubTimeCommitment } from "@/types/clubs";

type Option<T extends string> = {
  value: T;
  label: string;
};

export const INTEREST_OPTIONS: Option<InterestValue>[] = [
  { value: "academic_research", label: "学术 / 研究" },
  { value: "technology_programming", label: "技术 / 编程" },
  { value: "business_entrepreneurship", label: "商业 / 创业" },
  { value: "volunteering_service", label: "公益 / 服务" },
  { value: "arts_performance", label: "艺术 / 表演" },
  { value: "sports_fitness", label: "运动 / 体能" },
  { value: "media_design", label: "媒体 / 设计" },
  { value: "speaking_debate", label: "表达 / 辩论" },
  { value: "games_acg", label: "游戏 / ACG" },
  { value: "international_exchange", label: "国际 / 交流" },
];

export const GROWTH_GOAL_OPTIONS: Option<GrowthGoalValue>[] = [
  { value: "make_friends", label: "多认识朋友" },
  { value: "become_more_outgoing", label: "变得更外向" },
  { value: "improve_expression", label: "提升表达" },
  { value: "build_projects", label: "做出项目 / 作品" },
  { value: "leadership_execution", label: "锻炼组织与执行" },
  { value: "research_analysis", label: "提升研究分析能力" },
  { value: "creative_portfolio", label: "积累作品集" },
  { value: "physical_fitness", label: "保持运动 / 体能" },
];

export const SOCIAL_PREFERENCE_OPTIONS: Option<SocialPreferenceValue>[] = [
  { value: "quiet", label: "偏安静" },
  { value: "balanced", label: "平衡型" },
  { value: "high_social", label: "偏高社交" },
];

export const TIME_COMMITMENT_OPTIONS: Option<ClubTimeCommitment>[] = [
  { value: "low", label: "低投入" },
  { value: "medium", label: "中投入" },
  { value: "high", label: "高投入" },
];

export const ORIENTATION_OPTIONS: Option<OrientationValue>[] = [
  { value: "expression", label: "表达" },
  { value: "organization", label: "组织" },
  { value: "tech", label: "技术" },
  { value: "art", label: "艺术" },
  { value: "sports", label: "运动" },
];

export const ACTIVITY_TIME_OPTIONS: Option<PreferredActivityTimeValue>[] = [
  { value: "weekday_daytime", label: "工作日白天" },
  { value: "weekday_evening", label: "工作日晚间" },
  { value: "weekend_daytime", label: "周末白天" },
  { value: "weekend_evening", label: "周末晚上" },
  { value: "early_morning", label: "清晨 / 早训" },
];

export const INTERVIEW_OPTIONS: Array<Option<"true" | "false">> = [
  { value: "true", label: "可以接受面试 / 测试" },
  { value: "false", label: "希望尽量不要面试 / 测试" },
];

export function getTierLabel(tier: RecommendationTier) {
  if (tier === "best_fit") return "Best Fit";
  if (tier === "try") return "Try";
  return "Safe";
}

export function getTierAccentClass(tier: RecommendationTier) {
  if (tier === "best_fit") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (tier === "try") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-stone-200 bg-stone-100 text-stone-700";
}

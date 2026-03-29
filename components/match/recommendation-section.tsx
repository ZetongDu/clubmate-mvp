import { RecommendationCard } from "@/components/match/recommendation-card";
import { cn } from "@/lib/utils";
import type { RecommendationListItem, RecommendationTier } from "@/types/match";

type RecommendationSectionProps = {
  title: string;
  description: string;
  tier: RecommendationTier;
  recommendations: RecommendationListItem[];
};

const sectionToneClasses: Record<RecommendationTier, string> = {
  best_fit: "border-emerald-200 bg-emerald-50/70 text-emerald-800",
  try: "border-amber-200 bg-amber-50/70 text-amber-800",
  safe: "border-stone-200 bg-stone-100/80 text-stone-700",
};

export function RecommendationSection({
  title,
  description,
  tier,
  recommendations,
}: RecommendationSectionProps) {
  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div
        className={cn(
          "rounded-[24px] border px-4 py-4",
          sectionToneClasses[tier],
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            <p className="text-sm leading-6 opacity-90">{description}</p>
          </div>
          <span className="rounded-full border border-current/15 bg-white/70 px-3 py-1 text-xs font-medium">
            {recommendations.length} 项
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.clubId}
            recommendation={{
              ...recommendation,
              tier,
            }}
          />
        ))}
      </div>
    </section>
  );
}

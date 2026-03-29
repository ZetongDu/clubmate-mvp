import { cn } from "@/lib/utils";
import { getTierAccentClass, getTierLabel } from "@/lib/match-config";
import type { RecommendationTier } from "@/types/match";

type ScoreBadgeProps = {
  score: number;
  tier: RecommendationTier;
  className?: string;
};

export function ScoreBadge({ score, tier, className }: ScoreBadgeProps) {
  return (
    <div
      className={cn(
        "min-w-[96px] rounded-[22px] border px-3 py-3 text-center shadow-[0_10px_24px_rgba(28,25,23,0.05)]",
        getTierAccentClass(tier),
        className,
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
        {getTierLabel(tier)}
      </p>
      <div className="mt-2 flex items-end justify-center gap-1">
        <span className="text-2xl font-semibold tracking-tight">{score}</span>
        <span className="pb-0.5 text-[11px] font-medium opacity-75">/100</span>
      </div>
    </div>
  );
}

import type { Route } from "next";
import Link from "next/link";
import { BookmarkButton } from "@/components/clubs/bookmark-button";
import { ConcernBox } from "@/components/match/concern-box";
import { ReasonList } from "@/components/match/reason-list";
import { ScoreBadge } from "@/components/match/score-badge";
import {
  getCampusLabel,
  getThresholdLevelLabel,
  getTimeCommitmentLabel,
} from "@/lib/clubs";
import { APP_ROUTES } from "@/lib/constants";
import type { RecommendationListItem, RecommendationTier } from "@/types/match";

type RecommendationCardProps = {
  recommendation: RecommendationListItem & {
    tier: RecommendationTier;
  };
};

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const detailHref = `${APP_ROUTES.clubs}/${recommendation.slug}` as Route;

  return (
    <article className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-soft-accent px-2.5 py-1 text-xs font-medium text-accent">
              {recommendation.category}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted">
              推荐结果
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              {recommendation.clubName}
            </h2>
            <p className="text-sm leading-6 text-stone-700">
              {recommendation.shortDescription}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-3">
          <ScoreBadge score={recommendation.score} tier={recommendation.tier} />
          <BookmarkButton
            clubId={recommendation.clubId}
            slug={recommendation.slug}
            isBookmarked={recommendation.isBookmarked}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getCampusLabel(recommendation.campus)}
        </span>
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getTimeCommitmentLabel(recommendation.timeCommitment)}
        </span>
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getThresholdLevelLabel(recommendation.thresholdLevel)}
        </span>
      </div>

      <div className="mt-5 space-y-4">
        <ReasonList reasons={recommendation.reasons} />
        <ConcernBox concerns={recommendation.concerns} />
      </div>

      <div className="mt-5 flex items-center justify-end">
        <Link
          href={detailHref}
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
        >
          查看社团详情
        </Link>
      </div>
    </article>
  );
}

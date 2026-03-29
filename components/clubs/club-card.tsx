import type { Route } from "next";
import Link from "next/link";
import { BookmarkButton } from "@/components/clubs/bookmark-button";
import { CompletenessBadge } from "@/components/clubs/completeness-badge";
import {
  getCampusLabel,
  getThresholdLevelLabel,
  getTimeCommitmentLabel,
} from "@/lib/clubs";
import type { ClubListItem } from "@/types/clubs";

type ClubCardProps = {
  club: ClubListItem;
};

export function ClubCard({ club }: ClubCardProps) {
  const detailHref = `${"/clubs"}/${club.slug}` as Route;

  return (
    <article className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-soft-accent px-2.5 py-1 text-xs font-medium text-accent">
              {club.category}
            </span>
            <CompletenessBadge score={club.info_completeness_score} />
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            {club.name}
          </h2>
        </div>

        <BookmarkButton
          clubId={club.id}
          slug={club.slug}
          isBookmarked={club.isBookmarked}
        />
      </div>

      <p className="mt-3 text-sm leading-6 text-stone-700">
        {club.short_description}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getCampusLabel(club.campus)}
        </span>
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getTimeCommitmentLabel(club.time_commitment)}
        </span>
        <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
          {getThresholdLevelLabel(club.threshold_level)}
        </span>
        {club.tags.slice(0, 2).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="text-xs leading-5 text-muted">
          {club.accepts_interview ? "通常含面试或测试" : "无需面试即可先参与了解"}
        </div>

        <Link
          href={detailHref}
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
        >
          查看详情
        </Link>
      </div>
    </article>
  );
}

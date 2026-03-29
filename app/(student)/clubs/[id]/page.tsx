import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyButton } from "@/components/clubs/apply-button";
import { BookmarkButton } from "@/components/clubs/bookmark-button";
import { CompletenessBadge } from "@/components/clubs/completeness-badge";
import { StatusPill } from "@/components/me/status-pill";
import { requireUser } from "@/lib/auth";
import {
  getCampusLabel,
  getClubDetailBySlug,
  getSummaryBasisLabel,
  getThresholdLevelLabel,
  getTimeCommitmentLabel,
} from "@/lib/clubs";
import { APP_ROUTES } from "@/lib/constants";

type ClubDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ClubDetailPage({
  params,
}: ClubDetailPageProps) {
  const user = await requireUser();
  const { id: slug } = await params;
  const club = await getClubDetailBySlug(slug, user.id);

  if (!club) {
    notFound();
  }

  const summaryText = club.ai_summary?.trim()
    ? club.ai_summary
    : `${club.short_description} 当前暂无整理后的摘要，建议结合下方原始介绍进一步判断是否适合报名。`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href={APP_ROUTES.clubs}
          className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
        >
          返回社团大厅
        </Link>

        <BookmarkButton
          clubId={club.id}
          slug={club.slug}
          isBookmarked={club.isBookmarked}
          variant="detail"
        />
      </div>

      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-soft-accent px-2.5 py-1 text-xs font-medium text-accent">
              {club.category}
            </span>
            <CompletenessBadge score={club.info_completeness_score} />
            <StatusPill status={club.applicationStatus} />
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
              摘要依据：{getSummaryBasisLabel(club.summary_basis_level)}
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {club.name}
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-700">
              {club.short_description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
              {getCampusLabel(club.campus)}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
              {getTimeCommitmentLabel(club.time_commitment)}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
              {getThresholdLevelLabel(club.threshold_level)}
            </span>
            <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700">
              {club.accepts_interview ? "通常含面试或测试" : "一般无需面试"}
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <h2 className="text-base font-semibold text-foreground">高信号摘要</h2>
        <p className="mt-3 text-sm leading-7 text-stone-700">{summaryText}</p>
      </section>

      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <h2 className="text-base font-semibold text-foreground">关键信息</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-stone-700">
          <div className="rounded-2xl border border-border bg-background px-4 py-3">
            <span className="font-medium text-foreground">活动时间：</span>
            {club.activity_times.length > 0
              ? club.activity_times.join(" / ")
              : "当前资料未明确说明"}
          </div>
          <div className="rounded-2xl border border-border bg-background px-4 py-3">
            <span className="font-medium text-foreground">标签：</span>
            {club.tags.length > 0 ? club.tags.join(" / ") : "当前资料较少"}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4">
        <div className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
          <h2 className="text-base font-semibold text-foreground">适合谁</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-stone-700">
            {club.suitable_for.length > 0 ? (
              club.suitable_for.map((item) => <li key={item}>- {item}</li>)
            ) : (
              <li>- 当前资料未明确给出适合画像。</li>
            )}
          </ul>
        </div>

        <div className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
          <h2 className="text-base font-semibold text-foreground">可能不适合</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-stone-700">
            {club.not_suitable_for.length > 0 ? (
              club.not_suitable_for.map((item) => <li key={item}>- {item}</li>)
            ) : (
              <li>- 当前资料未明确列出不适合人群，建议现场进一步确认。</li>
            )}
          </ul>
        </div>
      </section>

      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <h2 className="text-base font-semibold text-foreground">社团原始介绍</h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-700">
          {club.raw_description}
        </p>
      </section>

      <ApplyButton clubId={club.id} slug={club.slug} status={club.applicationStatus} />
    </div>
  );
}

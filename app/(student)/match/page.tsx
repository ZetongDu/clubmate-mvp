import { ProfileQuickForm } from "@/components/match/profile-quick-form";
import { RecommendationSection } from "@/components/match/recommendation-section";
import { requireUser } from "@/lib/auth";
import { formatRecommendationTime, getMatchPageData } from "@/lib/match";

export default async function MatchPage() {
  const user = await requireUser();
  const { latestRun, initialFields, sections } = await getMatchPageData(user);
  const latestGeneratedAt = latestRun
    ? formatRecommendationTime(latestRun.created_at)
    : null;
  const totalVisibleResults =
    sections.bestFit.length + sections.try.length + sections.safe.length;
  const hasVisibleResults =
    sections.bestFit.length > 0 ||
    sections.try.length > 0 ||
    sections.safe.length > 0;

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
              Phase 3
            </span>
            <span className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted">
              Explainable Match
            </span>
            {latestGeneratedAt ? (
              <span className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted">
                最近生成：{latestGeneratedAt}
              </span>
            ) : null}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              智能匹配
            </h1>
            <p className="text-sm leading-6 text-muted">
              基于当前结构化画像的匹配结果。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-background px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                当前推荐数
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                {totalVisibleResults}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                最优推荐
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                {sections.bestFit.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ProfileQuickForm
        initialFields={initialFields}
        campus={user.campus}
        hasLatestRun={Boolean(latestRun)}
        latestGeneratedAt={latestGeneratedAt}
      />

      {latestRun ? (
        <section className="space-y-5">
          <div className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
            <div className="space-y-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                最近一次推荐结果
              </h2>
              <p className="text-sm leading-6 text-muted">
                只展示最近一次手动生成的推荐快照。可修改上方画像后重新生成。
              </p>
            </div>
          </div>

          {hasVisibleResults ? (
            <div className="space-y-6">
              <RecommendationSection
                title="Best Fit"
                description="与你当前画像最贴近，建议优先了解。"
                tier="best_fit"
                recommendations={sections.bestFit}
              />
              <RecommendationSection
                title="Try"
                description="整体有潜力，但存在一定门槛、节奏或条件差异。"
                tier="try"
                recommendations={sections.try}
              />
              <RecommendationSection
                title="Safe"
                description="可以先保守尝试，建议结合详情页进一步判断。"
                tier="safe"
                recommendations={sections.safe}
              />
            </div>
          ) : (
            <section className="rounded-[28px] border border-dashed border-border bg-card p-6 text-center shadow-[0_18px_40px_rgba(28,25,23,0.04)]">
              <h3 className="text-base font-semibold text-foreground">
                当前暂无进入推荐区间的社团
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                你可以微调兴趣、目标或时间偏好后重新生成，也可以先去社团大厅继续浏览和收藏。
              </p>
            </section>
          )}
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-border bg-card p-6 text-center shadow-[0_18px_40px_rgba(28,25,23,0.04)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-soft-accent text-accent">
            试
          </div>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            还没有推荐结果
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            填写上方最小画像并手动提交，以生成第一版可解释推荐。
          </p>
        </section>
      )}
    </div>
  );
}

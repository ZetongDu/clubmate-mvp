import { ClubCard } from "@/components/clubs/club-card";
import { ClubFilters } from "@/components/clubs/club-filters";
import { requireUser } from "@/lib/auth";
import { getClubHallData } from "@/lib/clubs";
import type { ClubSearchParams } from "@/types/clubs";

type ClubsPageProps = {
  searchParams?: Promise<ClubSearchParams>;
};

export default async function ClubsPage({ searchParams }: ClubsPageProps) {
  const user = await requireUser();
  const resolvedSearchParams = (await searchParams) ?? {};
  const { clubs, filters, options, totalCount, filteredCount } =
    await getClubHallData(user.id, resolvedSearchParams);
  const hasActiveFilters = Boolean(
    filters.q ||
      filters.category ||
      filters.campus ||
      filters.time ||
      filters.threshold,
  );

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <span className="inline-flex rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
          Phase 2
        </span>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            社团大厅
          </h1>
          <p className="text-sm leading-6 text-muted">
            先完成社团发现与理解：浏览、搜索、筛选、查看详情，并把感兴趣的社团先收藏起来。
          </p>
        </div>
      </section>

      <ClubFilters filters={filters} options={options} />

      <section className="flex items-center justify-between text-sm text-muted">
        <p>
          {hasActiveFilters ? `筛选后找到 ${filteredCount} 个社团` : `当前共 ${totalCount} 个在招社团`}
        </p>
        <p>{user.name}，可直接收藏后稍后比较</p>
      </section>

      {clubs.length > 0 ? (
        <section className="space-y-4">
          {clubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </section>
      ) : (
        <section className="rounded-[28px] border border-dashed border-border bg-card p-6 text-center shadow-[0_18px_40px_rgba(28,25,23,0.04)]">
          <h2 className="text-base font-semibold text-foreground">暂无匹配结果</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            当前筛选条件下没有找到社团，建议先放宽类别、校区或时间投入限制。
          </p>
        </section>
      )}
    </div>
  );
}

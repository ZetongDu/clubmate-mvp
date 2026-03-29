import type { Route } from "next";
import Link from "next/link";
import { getCampusLabel } from "@/lib/clubs";
import { formatDashboardDate } from "@/lib/me";
import { StatusPill } from "@/components/me/status-pill";
import type { ApplicationWithClub } from "@/types/applications";

type ApplicationListProps = {
  items: ApplicationWithClub[];
};

export function ApplicationList({ items }: ApplicationListProps) {
  return (
    <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              已报名社团
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              这里展示当前报名状态，便于快速跟踪进展。
            </p>
          </div>
          <span className="rounded-full bg-background px-2.5 py-1 text-xs text-muted">
            {items.length} 项
          </span>
        </div>

        {items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-[24px] border border-border bg-background p-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-soft-accent px-2.5 py-1 text-xs font-medium text-accent">
                          {item.club.category}
                        </span>
                        <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-stone-700">
                          {getCampusLabel(item.club.campus)}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-foreground">
                        {item.club.name}
                      </h3>
                    </div>

                    <StatusPill status={item.status} />
                  </div>

                  <p className="text-sm leading-6 text-stone-700">
                    {item.club.short_description}
                  </p>

                  <div className="rounded-2xl border border-border bg-card px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
                      最近更新
                    </p>
                    <p className="mt-2 text-sm text-stone-700">
                      {formatDashboardDate(item.updated_at)}
                    </p>
                  </div>

                  <div className="flex items-center justify-end">
                    <Link
                      href={`${"/clubs"}/${item.club.slug}` as Route}
                      className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
                    >
                      查看社团详情
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background px-4 py-4 text-sm text-muted">
            还没有报名记录。你可以先去社团详情页完成一键报名。
          </div>
        )}
      </div>
    </section>
  );
}

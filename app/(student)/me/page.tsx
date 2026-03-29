import { logout } from "@/app/actions/auth";
import { ApplicationList } from "@/components/me/application-list";
import { BookmarkList } from "@/components/me/bookmark-list";
import { ProfileSummaryCard } from "@/components/me/profile-summary-card";
import { requireUser } from "@/lib/auth";
import { getMePageData } from "@/lib/me";

export default async function MePage() {
  const user = await requireUser();
  const { profile, bookmarks, applications } = await getMePageData(user);

  return (
    <div className="space-y-6">
      <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
                Phase 4
              </span>
              <span className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted">
                我的主页
              </span>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-2xl border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
              >
                退出登录
              </button>
            </form>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              我的
            </h1>
            <p className="text-sm leading-6 text-muted">
              这一阶段把产品补成闭环：你可以继续收藏、正式报名，并在这里集中查看当前状态。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-background px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                收藏社团
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                {bookmarks.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-background px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                报名记录
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                {applications.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ProfileSummaryCard user={user} profile={profile} />
      <BookmarkList items={bookmarks} />
      <ApplicationList items={applications} />
    </div>
  );
}

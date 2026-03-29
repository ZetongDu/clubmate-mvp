import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import {
  getCampusDisplayLabel,
  getGradeDisplayLabel,
} from "@/lib/display";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types/auth";

type MobileShellProps = {
  user: SessionUser;
  children: React.ReactNode;
  className?: string;
};

export function MobileShell({ user, children, className }: MobileShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-28 pt-5">
      <section className="rounded-[32px] border border-border/80 bg-card/95 p-5 shadow-[0_24px_80px_rgba(28,25,23,0.08)] backdrop-blur">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">
              ClubMate
            </p>
            <h1 className="mt-2 text-lg font-semibold tracking-tight">
              {user.name}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {getCampusDisplayLabel(user.campus)} / {getGradeDisplayLabel(user.grade)}
            </p>
          </div>

          <span className="inline-flex rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
            学生
          </span>
        </header>

        <div className={cn("space-y-4", className)}>{children}</div>
      </section>

      <BottomTabBar />
    </main>
  );
}

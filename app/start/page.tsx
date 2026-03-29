import type { Route } from "next";
import { redirect } from "next/navigation";
import { StartForm } from "@/components/start/start-form";
import { buildClearSessionUrl, getSessionState } from "@/lib/auth";
import { APP_ROUTES } from "@/lib/constants";

export default async function StartPage() {
  const sessionState = await getSessionState();

  if (sessionState.user) {
    redirect(APP_ROUTES.clubs);
  }

  if (sessionState.needsCookieCleanup) {
    redirect(buildClearSessionUrl(APP_ROUTES.start) as Route);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-10 pt-8">
      <div className="rounded-[32px] border border-border/70 bg-card/90 p-6 shadow-[0_24px_80px_rgba(28,25,23,0.08)] backdrop-blur">
        <div className="space-y-2">
          <p className="text-sm font-medium text-accent">
            社团招新智能匹配平台
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            ClubMate
          </h1>
          <p className="text-sm leading-6 text-muted">
            更快发现适合自己的社团，统一查看推荐、收藏与报名进度。
          </p>
        </div>

        <div className="mt-8">
          <StartForm />
        </div>
      </div>
    </main>
  );
}

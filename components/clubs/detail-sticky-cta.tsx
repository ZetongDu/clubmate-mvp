export function DetailStickyCTA() {
  return (
    <div className="sticky bottom-20 z-10 rounded-[28px] border border-border bg-card/95 p-4 shadow-[0_18px_40px_rgba(28,25,23,0.1)] backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">统一报名入口</p>
          <p className="text-xs leading-5 text-muted">
            报名功能即将开放，本阶段先完成浏览、理解与收藏。
          </p>
        </div>

        <button
          type="button"
          disabled
          className="inline-flex h-11 items-center justify-center rounded-2xl bg-foreground px-4 text-sm font-semibold text-white opacity-70"
        >
          即将开放
        </button>
      </div>
    </div>
  );
}

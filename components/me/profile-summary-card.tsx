import { buildProfileSummaryChips, buildProfileSummaryLines } from "@/lib/me";
import {
  getCampusDisplayLabel,
  getGradeDisplayLabel,
} from "@/lib/display";
import type { SessionUser } from "@/types/auth";
import type { SavedStudentProfile } from "@/types/match";

type ProfileSummaryCardProps = {
  user: SessionUser;
  profile: SavedStudentProfile | null;
};

export function ProfileSummaryCard({
  user,
  profile,
}: ProfileSummaryCardProps) {
  const chips = buildProfileSummaryChips(profile);
  const lines = buildProfileSummaryLines(profile);

  return (
    <section className="rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_rgba(28,25,23,0.06)]">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-soft-accent px-3 py-1 text-xs font-medium text-accent">
              我的画像
            </span>
            <span className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted">
              {getCampusDisplayLabel(user.campus)} / {getGradeDisplayLabel(user.grade)}
            </span>
          </div>

          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              {user.name}
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              当前展示的是推荐阶段所使用的轻量画像摘要。
            </p>
          </div>
        </div>

        {chips.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-stone-700"
              >
                {chip}
              </span>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-background px-4 py-4 text-sm text-muted">
            还没有保存推荐画像，建议先去“Match”生成一版推荐。
          </div>
        )}

        {lines.length > 0 ? (
          <div className="space-y-3">
            {lines.map((line) => (
              <div
                key={line.label}
                className="rounded-2xl border border-border bg-background px-4 py-3"
              >
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
                  {line.label}
                </p>
                <p className="mt-2 text-sm leading-6 text-stone-700">
                  {line.value}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

import { getCompletenessLabel } from "@/lib/clubs";
import { cn } from "@/lib/utils";

type CompletenessBadgeProps = {
  score: number;
  className?: string;
};

const toneClasses: Record<string, string> = {
  高: "border-emerald-200 bg-emerald-50 text-emerald-700",
  中: "border-amber-200 bg-amber-50 text-amber-700",
  低: "border-stone-200 bg-stone-100 text-stone-700",
};

export function CompletenessBadge({
  score,
  className,
}: CompletenessBadgeProps) {
  const label = getCompletenessLabel(score);

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-xs font-medium",
        toneClasses[label],
        className,
      )}
    >
      信息完整度 {label}
    </span>
  );
}

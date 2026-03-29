import { cn } from "@/lib/utils";
import type { ApplicationStatus } from "@/types/applications";

type StatusPillProps = {
  status: ApplicationStatus | null;
  className?: string;
};

const STATUS_META: Record<
  ApplicationStatus | "not_applied",
  { label: string; tone: string }
> = {
  not_applied: {
    label: "未申请",
    tone: "border-stone-200 bg-stone-100 text-stone-700",
  },
  applied: {
    label: "已申请",
    tone: "border-sky-200 bg-sky-50 text-sky-700",
  },
  interviewing: {
    label: "面试中",
    tone: "border-amber-200 bg-amber-50 text-amber-700",
  },
  accepted: {
    label: "已录取",
    tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "未通过",
    tone: "border-rose-200 bg-rose-50 text-rose-700",
  },
};

export function getApplicationStatusLabel(status: ApplicationStatus | null) {
  const key = status ?? "not_applied";
  return STATUS_META[key].label;
}

export function StatusPill({ status, className }: StatusPillProps) {
  const key = status ?? "not_applied";

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-1 text-xs font-medium",
        STATUS_META[key].tone,
        className,
      )}
    >
      {STATUS_META[key].label}
    </span>
  );
}

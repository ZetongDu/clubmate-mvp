"use client";

import { useFormStatus } from "react-dom";
import { submitApplication } from "@/app/actions/applications";
import { StatusPill } from "@/components/me/status-pill";
import type { ApplicationStatus } from "@/types/applications";

type ApplyButtonProps = {
  clubId: string;
  slug: string;
  status: ApplicationStatus | null;
};

function SubmitButton({ status }: { status: ApplicationStatus | null }) {
  const { pending } = useFormStatus();
  const disabled = pending || status !== null;

  return (
    <button
      type="submit"
      disabled={disabled}
      className="inline-flex h-11 items-center justify-center rounded-2xl bg-foreground px-4 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? "提交中..." : status ? "已完成报名" : "立即报名"}
    </button>
  );
}

export function ApplyButton({ clubId, slug, status }: ApplyButtonProps) {
  const helperText =
    status === null
      ? "本阶段报名采用一键提交，提交后可在“我的”页面查看状态。"
      : "当前报名状态已经记录，可在“我的”页面持续查看进度。";

  return (
    <div className="sticky bottom-20 z-10 rounded-[28px] border border-border bg-card/95 p-4 shadow-[0_18px_40px_rgba(28,25,23,0.1)] backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">统一报名入口</p>
            <StatusPill status={status} />
          </div>
          <p className="text-xs leading-5 text-muted">{helperText}</p>
        </div>

        <form action={submitApplication}>
          <input type="hidden" name="clubId" value={clubId} />
          <input type="hidden" name="slug" value={slug} />
          <SubmitButton status={status} />
        </form>
      </div>
    </div>
  );
}

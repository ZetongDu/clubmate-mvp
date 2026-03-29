"use client";

import { useFormStatus } from "react-dom";
import { toggleBookmark } from "@/app/actions/bookmarks";
import { cn } from "@/lib/utils";

type BookmarkButtonProps = {
  clubId: string;
  slug: string;
  isBookmarked: boolean;
  variant?: "card" | "detail";
};

type SubmitLabelProps = {
  isBookmarked: boolean;
  variant: "card" | "detail";
};

function SubmitLabel({ isBookmarked, variant }: SubmitLabelProps) {
  const { pending } = useFormStatus();

  if (variant === "detail") {
    return (
      <button
        type="submit"
        aria-pressed={isBookmarked}
        disabled={pending}
        className={cn(
          "inline-flex h-11 items-center justify-center rounded-2xl border px-4 text-sm font-medium transition",
          isBookmarked
            ? "border-accent bg-soft-accent text-accent"
            : "border-border bg-card text-foreground",
          pending && "cursor-not-allowed opacity-60",
        )}
      >
        {pending ? "处理中..." : isBookmarked ? "取消收藏" : "收藏社团"}
      </button>
    );
  }

  return (
    <button
      type="submit"
      aria-pressed={isBookmarked}
      disabled={pending}
      className={cn(
        "inline-flex h-10 min-w-20 items-center justify-center rounded-2xl border px-3 text-xs font-medium transition",
        isBookmarked
          ? "border-accent bg-soft-accent text-accent"
          : "border-border bg-card text-foreground",
        pending && "cursor-not-allowed opacity-60",
      )}
    >
      {pending ? "处理中..." : isBookmarked ? "已收藏" : "收藏"}
    </button>
  );
}

export function BookmarkButton({
  clubId,
  slug,
  isBookmarked,
  variant = "card",
}: BookmarkButtonProps) {
  return (
    <form action={toggleBookmark}>
      <input type="hidden" name="clubId" value={clubId} />
      <input type="hidden" name="slug" value={slug} />
      <SubmitLabel isBookmarked={isBookmarked} variant={variant} />
    </form>
  );
}

"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

type BottomTabItem = {
  label: string;
  href: string | null;
  enabled: boolean;
};

const items: BottomTabItem[] = [
  { label: "Discover", href: APP_ROUTES.clubs, enabled: true },
  { label: "Match", href: APP_ROUTES.match, enabled: true },
  { label: "Me", href: APP_ROUTES.me, enabled: true },
];

export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-md items-center justify-between border-t border-border/70 bg-card/95 px-5 py-3 backdrop-blur">
      {items.map((item) => {
        if (!item.enabled || !item.href) {
          return (
            <div
              key={item.label}
              className="flex min-w-20 flex-col items-center gap-1 text-xs text-muted"
            >
              <span>{item.label}</span>
              <span className="rounded-full bg-background px-2 py-0.5 text-[10px]">
                Later
              </span>
            </div>
          );
        }

        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.label}
            href={item.href as Route}
            className={cn(
              "flex min-w-20 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-xs transition",
              active ? "bg-soft-accent text-accent" : "text-muted",
            )}
          >
            <span>{item.label}</span>
            <span className="text-[10px]">{active ? "Ready" : "Soon"}</span>
          </Link>
        );
      })}
    </nav>
  );
}

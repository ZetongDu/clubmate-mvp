import { logout } from "@/app/actions/auth";
import { formatPhoneForDisplay } from "@/lib/session";
import type { SessionUser } from "@/types/auth";

type SessionBadgeProps = {
  user: SessionUser;
};

export function SessionBadge({ user }: SessionBadgeProps) {
  return (
    <section className="rounded-[28px] border border-border bg-background/80 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Current demo identity</p>
          <p className="text-sm text-muted">
            {user.name} / {formatPhoneForDisplay(user.phone)}
          </p>
          <p className="text-xs leading-5 text-stone-600">
            This is a low-friction phone-based demo session, not a production auth flow.
          </p>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
          >
            Sign out
          </button>
        </form>
      </div>
    </section>
  );
}

type ReasonListProps = {
  reasons: string[];
};

export function ReasonList({ reasons }: ReasonListProps) {
  if (reasons.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[22px] border border-border bg-background/80 p-4">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
        推荐理由
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {reasons.map((reason) => (
          <span
            key={reason}
            className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs leading-5 text-emerald-800"
          >
            {reason}
          </span>
        ))}
      </div>
    </div>
  );
}

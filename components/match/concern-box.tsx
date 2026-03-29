type ConcernBoxProps = {
  concerns: string[];
};

export function ConcernBox({ concerns }: ConcernBoxProps) {
  if (concerns.length === 0) {
    return null;
  }

  return (
    <div className="rounded-[22px] border border-amber-200 bg-amber-50/80 p-4">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-amber-700">
        需要留意
      </p>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900">
        {concerns.map((concern) => (
          <li key={concern} className="rounded-2xl bg-white/70 px-3 py-2">
            {concern}
          </li>
        ))}
      </ul>
    </div>
  );
}

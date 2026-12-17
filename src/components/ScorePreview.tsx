const ROWS = [
  { label: 'Proof density', got: 24, of: 30 },
  { label: 'Entity & schema', got: 15, of: 25 },
  { label: 'Answer extractability', got: 11, of: 25 },
  { label: 'AI crawler readiness', got: 18, of: 20 },
];

/** Static illustration of the scorecard (hand-rolled, no chart lib). Numbers are an example, not a real audit. */
export function ScorePreview() {
  const total = ROWS.reduce((n, r) => n + r.got, 0);
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <figure className="m-0 rounded-[28px] sm:rounded-[32px] bg-ink text-white p-6 sm:p-8 flex flex-col gap-6" aria-label="Example scorecard">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="m-0 text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">Example audit</p>
          <p className="m-0 mt-1.5 text-[18px] font-extrabold tracking-[-0.02em]">acme.com/pricing</p>
          <p className="m-0 mt-1 text-[13px] font-semibold text-volt">Likely cited with two fixes</p>
        </div>
        <div className="relative w-[124px] h-[124px] sm:w-[132px] sm:h-[132px] shrink-0">
          <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" role="img" aria-label={`Example score ${total} out of 100`}>
            <circle cx="70" cy="70" r={r} fill="none" stroke="#333" strokeWidth="14" />
            <circle
              cx="70"
              cy="70"
              r={r}
              fill="none"
              stroke="#D4F16C"
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${(total / 100) * c} ${c}`}
            />
          </svg>
          <p className="absolute inset-0 m-0 grid place-content-center text-center leading-none">
            <span className="text-[40px] font-extrabold tracking-[-0.05em] text-volt">{total}</span>
            <span className="mt-1 text-[11px] font-semibold text-white/60">/ 100</span>
          </p>
        </div>
      </div>
      <ul className="m-0 p-0 list-none flex flex-col gap-4">
        {ROWS.map((row) => (
          <li key={row.label}>
            <div className="flex justify-between text-[13px] font-semibold mb-2">
              <span>{row.label}</span>
              <span className="text-white/70 tabular-nums">
                {row.got}/{row.of}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden" role="presentation">
              <div className="h-full rounded-full bg-volt" style={{ width: `${(row.got / row.of) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="text-[13px] leading-relaxed text-white/70 border-t border-white/15 pt-4">
        Weak spot: no question-style headings with direct answers. Fix it, re-run, watch the score move.
      </figcaption>
    </figure>
  );
}

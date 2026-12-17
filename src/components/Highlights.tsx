import type { AuditResult } from '@/lib/types';

/** Offending fluff sentences vs. the highest-proof sentences, marked without relying on colour alone. */
export function Highlights({ result }: { result: AuditResult }) {
  const findings = result.categories.flatMap((c) => c.findings);
  const fluff = findings.filter((f) => f.kind === 'fluff');
  const proof = findings.filter((f) => f.kind === 'proof');

  return (
    <section aria-labelledby="hl-title" className="flex flex-col gap-3">
      <h3 id="hl-title" className="m-0 text-[16px] font-extrabold tracking-[-0.02em]">
        What AI will skip vs. quote
      </h3>

      <div className="rounded-[18px] bg-mist p-4">
        <p className="eyebrow m-0 mb-2">Fluff to rewrite ({fluff.length})</p>
        {fluff.length ? (
          <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[13px] leading-relaxed">
            {fluff.map((f, i) => (
              <li key={i}>
                <span className="fluff">{f.sentence}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-[13px] text-soft">No unbacked superlatives found.</p>
        )}
      </div>

      <div className="rounded-[18px] bg-mist p-4">
        <p className="eyebrow m-0 mb-2">Proof that works ({proof.length})</p>
        {proof.length ? (
          <ul className="m-0 p-0 list-none flex flex-col gap-2 text-[13px] leading-relaxed">
            {proof.map((f, i) => (
              <li key={i}>
                <mark className="proof">{f.sentence}</mark>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-[13px] text-soft">
            No quantified claims yet. Add numbers, time deltas, named customers or benchmarks.
          </p>
        )}
      </div>
    </section>
  );
}

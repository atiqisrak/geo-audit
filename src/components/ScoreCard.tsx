import { Check as CheckIcon, Minus, X } from 'lucide-react';
import type { AuditResult, Check } from '@/lib/types';

function verdict(total: number): string {
  if (total >= 80) return 'Highly citable';
  if (total >= 55) return 'Citable with gaps';
  if (total >= 30) return 'Easy to skip';
  return 'AI will likely skip this';
}

function Ring({ total }: { total: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const good = total >= 75;
  return (
    <div className="relative w-[148px] h-[148px] shrink-0">
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" role="img" aria-label={`Overall score ${total} out of 100`}>
        <circle cx="60" cy="60" r={r} fill={good ? '#D4F16C' : 'none'} stroke="#F3F3F1" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#111"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${(total / 100) * c} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="m-0 text-[40px] leading-none font-extrabold tracking-[-0.05em]">{total}</p>
          <p className="m-0 text-[11px] text-muted font-semibold">/ 100</p>
        </div>
      </div>
    </div>
  );
}

function CheckRow({ c }: { c: Check }) {
  const Icon = c.passed === null ? Minus : c.passed ? CheckIcon : X;
  const state = c.passed === null ? 'Not checked' : c.passed ? 'Pass' : 'Fail';
  return (
    <li className="flex gap-2.5 py-1.5 text-[12.5px] leading-snug">
      <span
        className={`mt-0.5 grid place-items-center w-4 h-4 rounded-full shrink-0 ${
          c.passed ? 'bg-ok text-white' : c.passed === false ? 'bg-ink text-white' : 'bg-edge text-ink'
        }`}
      >
        <Icon size={10} strokeWidth={3} aria-hidden />
        <span className="sr-only">{state}</span>
      </span>
      <span className="min-w-0">
        <span className="font-semibold">{c.label}</span>
        {c.detail && <span className="block text-soft break-words">{c.detail}</span>}
      </span>
    </li>
  );
}

export function ScoreCard({ result }: { result: AuditResult }) {
  return (
    <section aria-labelledby="score-title" className="flex flex-col gap-4">
      <div>
        <p className="eyebrow m-0">Step 2</p>
        <h2 id="score-title" className="m-0 text-2xl font-extrabold tracking-[-0.03em]">
          Your score
        </h2>
      </div>

      <div className="flex items-center gap-5 rounded-[18px] bg-mist p-5">
        <Ring total={result.total} />
        <div className="min-w-0">
          <p className="m-0 text-[18px] font-extrabold tracking-[-0.02em]">{verdict(result.total)}</p>
          <p className="m-0 mt-1 text-[12.5px] text-soft">
            {result.wordCount.toLocaleString()} words read as {result.kind === 'html' ? 'HTML' : result.kind === 'markdown' ? 'Markdown' : 'plain copy'}.
            {result.categories.some((c) => c.skipped) && ' Unchecked categories are left out of the total.'}
          </p>
        </div>
      </div>

      <ul className="m-0 p-0 list-none flex flex-col gap-2.5">
        {result.categories.map((c) => {
          const pct = c.skipped || !c.max ? 0 : (c.score / c.max) * 100;
          return (
            <li key={c.id} className="rounded-[18px] border border-hair">
              <details className="group">
                <summary className="flex items-center gap-3 px-4 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="flex-1 min-w-0">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-bold">{c.label}</span>
                      <span className="text-[12.5px] font-semibold tabular-nums">
                        {c.skipped ? <span className="text-muted">not checked</span> : `${c.score}/${c.max}`}
                      </span>
                    </span>
                    <span className="block mt-2 h-2 rounded-full bg-mist overflow-hidden" aria-hidden>
                      <span className="block h-full rounded-full bg-ink" style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                </summary>
                <ul className="m-0 px-4 pb-3 list-none border-t border-hair">
                  {c.checks.map((k) => (
                    <CheckRow key={k.id} c={k} />
                  ))}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { Status, Teardown } from '@/lib/copy/types';

const STYLE: Record<Status, { cls: string; label: string; Icon: typeof XCircle }> = {
  pass: { cls: 'bg-volt text-ink', label: 'PASS', Icon: CheckCircle2 },
  warn: { cls: 'bg-amber-200 text-ink', label: 'WARN', Icon: AlertTriangle },
  fail: { cls: 'bg-ink text-white', label: 'FAIL', Icon: XCircle },
};

export function CopyScorecard({ teardown }: { teardown: Teardown }) {
  const o = STYLE[teardown.status];
  return (
    <section aria-label="Copy score" className="flex flex-col gap-4">
      <div>
        <p className="eyebrow m-0">Step 2</p>
        <h2 className="m-0 text-2xl font-extrabold tracking-[-0.03em]">What a buyer sees</h2>
      </div>
      <div className={`flex items-center justify-between rounded-[18px] p-5 ${o.cls}`}>
        <p className="m-0 text-5xl font-extrabold tracking-[-0.05em]">
          {teardown.score}
          <span className="text-lg">/100</span>
        </p>
        <span className="flex items-center gap-1.5 text-lg font-extrabold">
          <o.Icon aria-hidden size={22} />
          {o.label}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {teardown.diagnostics.map((d) => {
          const s = STYLE[d.status];
          return (
            <li key={d.id} className="rounded-[18px] bg-mist p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-[15px] font-bold">{d.title}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${s.cls}`}>
                  {s.label} · {d.score}
                </span>
              </div>
              {d.callouts.length === 0 ? (
                <p className="m-0 mt-1 text-[13.5px] text-soft">No issues found.</p>
              ) : (
                <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[13.5px]">
                  {d.callouts.map((c, i) => (
                    <li key={i}>
                      <span className="mr-2 rounded bg-white px-1.5 py-0.5 text-xs font-bold text-soft">
                        {c.field}
                        {c.line ? ` L${c.line}` : ''}
                      </span>
                      {c.text}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Bookmark, Minus, RotateCcw, Trash2 } from 'lucide-react';
import { RUBRIC_VERSION, compareToCurrent, type Run } from '@/lib/history';
import type { AuditResult } from '@/lib/types';

interface Props {
  runs: Run[];
  result: AuditResult | null;
  onSave: () => void;
  onOpen: (run: Run) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

function Delta({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted">n/a</span>;
  if (value === 0)
    return (
      <span className="inline-flex items-center gap-0.5 text-muted">
        <Minus size={11} aria-hidden /> 0
      </span>
    );
  const Icon = value > 0 ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-0.5 font-bold ${value > 0 ? 'text-ok' : 'text-ink'}`}>
      <Icon size={11} aria-hidden />
      {value > 0 ? '+' : ''}
      {value}
      <span className="sr-only">{value > 0 ? ' improved' : ' worse'}</span>
    </span>
  );
}

const fmt = (at: number) =>
  new Date(at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export function History({ runs, result, onSave, onOpen, onDelete, onClear }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <section aria-labelledby="history-h" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow m-0">History</p>
          <h2 id="history-h" className="m-0 text-lg font-extrabold tracking-[-0.03em]">
            Past runs
          </h2>
        </div>
        <button type="button" className="btn-outline" onClick={onSave} disabled={!result}>
          <Bookmark size={14} aria-hidden /> Save run
        </button>
      </div>

      {runs.length === 0 ? (
        <p className="m-0 rounded-[18px] bg-mist p-4 text-[13px] text-soft">
          Save a run to compare it after your next edit. Runs stay in this browser only and are never uploaded.
        </p>
      ) : (
        <>
          <ul className="m-0 p-0 list-none flex flex-col gap-2">
            {runs.map((run) => {
              const cmp = result ? compareToCurrent(run, result) : null;
              const expanded = open === run.id;
              return (
                <li key={run.id} className="rounded-[14px] bg-mist px-3.5 py-2.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : run.id)}
                    >
                      <span className="block text-[13px] font-semibold truncate">{run.label}</span>
                      <span className="block text-[11.5px] text-muted">
                        {fmt(run.at)}
                        {run.rubric !== RUBRIC_VERSION && ` · scored with rubric v${run.rubric}`}
                      </span>
                    </button>
                    <span className="text-[20px] font-extrabold tracking-[-0.05em] tabular-nums">{run.total}</span>
                    {cmp && (
                      <span className="text-[12px] w-12 text-right" aria-label="Change since this run">
                        <Delta value={cmp.total} />
                      </span>
                    )}
                  </div>
                  {expanded && (
                    <div className="mt-2.5 pt-2.5 border-t border-hair flex flex-col gap-2">
                      <ul className="m-0 p-0 list-none grid gap-1 text-[12.5px]">
                        {(cmp?.categories ?? []).map((c) => (
                          <li key={c.id} className="flex justify-between gap-3">
                            <span>{c.label}</span>
                            <span className="tabular-nums text-soft">
                              {c.from ?? 'n/a'} → {c.to ?? 'n/a'} <Delta value={c.delta} />
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2">
                        <button type="button" className="btn-outline" onClick={() => onOpen(run)}>
                          <RotateCcw size={13} aria-hidden /> Reopen
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => onDelete(run.id)}
                          aria-label={`Delete run ${run.label}`}
                        >
                          <Trash2 size={13} aria-hidden /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="self-start text-[12px] text-soft underline bg-transparent border-0 p-0 cursor-pointer"
            onClick={() => {
              if (confirmClear) {
                onClear();
                setConfirmClear(false);
              } else setConfirmClear(true);
            }}
            onBlur={() => setConfirmClear(false)}
          >
            {confirmClear ? 'Click again to clear all history' : 'Clear history'}
          </button>
        </>
      )}
    </section>
  );
}

'use client';
import { PRESETS } from '@/lib/copy/presets';
import type { TeardownInput } from '@/lib/copy/types';

const FIELDS: { key: keyof TeardownInput; label: string; rows: number; ph: string }[] = [
  { key: 'headline', label: 'Hero headline', rows: 2, ph: 'Cut retail stock counts from 2 days to 3 hours' },
  { key: 'subheadline', label: 'Subheadline', rows: 2, ph: 'For store ops managers who...' },
  { key: 'cta', label: 'Main button text', rows: 1, ph: 'Run a free stock count' },
  { key: 'body', label: 'Rest of the page, Product Hunt draft or README', rows: 12, ph: '- One feature per bullet\n2,300 stars. 40ms.' },
];

export function CopyInput({ value, onChange }: { value: TeardownInput; onChange: (v: TeardownInput) => void }) {
  return (
    <section aria-label="Your copy" className="flex flex-col gap-4">
      <div>
        <p className="eyebrow m-0">Step 1</p>
        <h2 className="m-0 text-2xl font-extrabold tracking-[-0.03em]">Paste your launch copy</h2>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className="btn-outline" onClick={() => onChange(p.input)}>
            {p.label}
          </button>
        ))}
      </div>
      {FIELDS.map((f) => (
        <label key={f.key} className="block">
          <span className="eyebrow">{f.label}</span>
          <textarea
            rows={f.rows}
            value={value[f.key]}
            placeholder={f.ph}
            maxLength={20000}
            onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
            className="mt-1 w-full resize-y rounded-xl border border-edge bg-white p-3 text-[14px]"
          />
        </label>
      ))}
    </section>
  );
}

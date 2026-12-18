'use client';
import { useState } from 'react';

const CHECKS = [
  'Hero names who it is for and the outcome',
  'Demo or free try works without signup',
  'Gallery shows the product, not a logo',
  'First comment ready (Leak → Wedge → Proof → Honest Ask)',
  'Maker is online for the first 4 hours',
];

const COMMENT = `Leak: <what is bleeding time or money today>
Wedge: <the one workflow this fixes>
Proof: <a number, a demo link, a before/after>
Honest ask: <what feedback you want, and what it does not do yet>`;

function Counter({ label, max, value, onChange, rows = 1 }: { label: string; max: number; value: string; onChange: (v: string) => void; rows?: number }) {
  const over = value.length > max;
  return (
    <label className="block">
      <span className="flex justify-between text-xs font-bold uppercase tracking-eyebrow text-soft">
        {label}
        <span className={over ? 'text-red-600' : ''} aria-live="polite">{value.length}/{max}</span>
      </span>
      <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={over} className={`mt-1 w-full rounded-lg border bg-white p-2 text-sm ${over ? 'border-red-600' : 'border-edge'}`} />
    </label>
  );
}

export function LaunchKit() {
  const [tag, setTag] = useState('');
  const [desc, setDesc] = useState('');
  const [comment, setComment] = useState(COMMENT);
  const [done, setDone] = useState<boolean[]>(CHECKS.map(() => false));
  return (
    <section aria-label="Product Hunt launch kit" className="space-y-3 rounded-[18px] bg-mist p-4">
      <h2 className="font-bold">Product Hunt launch readiness</h2>
      <ul className="space-y-1 text-sm">
        {CHECKS.map((c, i) => (
          <li key={c}>
            <label className="flex items-start gap-2">
              <input type="checkbox" checked={done[i]} onChange={() => setDone(done.map((d, j) => (j === i ? !d : d)))} className="mt-1" />
              {c}
            </label>
          </li>
        ))}
      </ul>
      <Counter label="Tagline" max={60} value={tag} onChange={setTag} />
      <Counter label="Description" max={260} value={desc} onChange={setDesc} rows={3} />
      <Counter label="Maker's first comment" max={1000} value={comment} onChange={setComment} rows={6} />
    </section>
  );
}

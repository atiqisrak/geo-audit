'use client';

import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { generateChecklist, generateJsonLd, generateLlmsTxt } from '@/lib/generators';
import type { AuditResult } from '@/lib/types';

const TABS = [
  { id: 'llms', label: 'llms.txt', file: 'llms.txt', mime: 'text/plain' },
  { id: 'jsonld', label: 'JSON-LD', file: 'schema.jsonld', mime: 'application/ld+json' },
  { id: 'checklist', label: 'GEO-AUDIT.md', file: 'GEO-AUDIT.md', mime: 'text/markdown' },
] as const;

export function Generators({ result, url }: { result: AuditResult; url: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('checklist');
  const [copied, setCopied] = useState(false);
  const active = TABS.find((t) => t.id === tab)!;
  const body =
    tab === 'llms' ? generateLlmsTxt(result, url) : tab === 'jsonld' ? generateJsonLd(result, url) : generateChecklist(result);

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the text is selectable below */
    }
  }

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: `${active.mime};charset=utf-8` }));
    a.download = active.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <section aria-labelledby="gen-title" className="flex flex-col gap-3">
      <h3 id="gen-title" className="m-0 text-[16px] font-extrabold tracking-[-0.02em]">
        Ready-to-ship fixes
      </h3>
      <div role="tablist" aria-label="Generated files" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} className="pill-tab" onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="rounded-[18px] bg-mist p-3">
        <pre
          tabIndex={0}
          aria-label={`${active.label} contents`}
          className="m-0 max-h-[300px] overflow-auto whitespace-pre-wrap break-words text-[12px] leading-relaxed font-mono"
        >
          {body}
        </pre>
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn-ink" onClick={() => void copy()}>
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button type="button" className="btn-outline" onClick={download}>
          <Download size={14} aria-hidden /> Download {active.file}
        </button>
      </div>
      <p className="m-0 text-[12px] text-muted">
        Starter files built from your detected headings. Replace placeholder URLs and profile links before publishing.
      </p>
    </section>
  );
}

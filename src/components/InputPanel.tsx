'use client';

import { useState } from 'react';
import { Globe, Loader2, Trash2 } from 'lucide-react';
import { PRESETS } from '@/lib/presets';
import { fetchForAudit } from '@/lib/remote';
import type { ShareState } from '@/lib/url-state';

type Tab = 'page' | 'meta';

interface Props {
  state: ShareState;
  onChange: (next: ShareState) => void;
  /** Mobile only: jump to the score tab. */
  onSeeScore?: () => void;
}

export function InputPanel({ state, onChange, onSeeScore }: Props) {
  const [tab, setTab] = useState<Tab>('page');
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (patch: Partial<ShareState>) => onChange({ ...state, ...patch });

  async function tryFetch() {
    setError(null);
    setFetching(true);
    try {
      const f = await fetchForAudit(state.url);
      onChange({ ...state, url: f.url, content: f.content, robotsTxt: f.robotsTxt, llmsTxt: f.llmsTxt });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setFetching(false);
    }
  }

  return (
    <section aria-labelledby="input-title" className="flex flex-col gap-4">
      <div>
        <p className="eyebrow m-0">Step 1</p>
        <h1 id="input-title" className="m-0 text-2xl font-extrabold tracking-[-0.03em]">
          Paste your page
        </h1>
      </div>

      <div role="group" aria-label="Sample pages" className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button key={p.id} type="button" className="btn-outline" title={p.blurb} onClick={() => onChange(p.state)}>
            {p.label}
          </button>
        ))}
      </div>

      <div role="tablist" aria-label="Input type" className="flex gap-2">
        {(
          [
            ['page', 'Page HTML / copy'],
            ['meta', 'robots.txt & llms.txt'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            className="pill-tab"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'page' ? (
        <div id="panel-page" role="tabpanel" aria-labelledby="tab-page" className="flex flex-col gap-3">
          <label className="paste-zone block p-3">
            <span className="sr-only">Page HTML, Markdown or plain landing-page copy</span>
            <textarea
              value={state.content}
              onChange={(e) => set({ content: e.target.value })}
              placeholder="Paste raw HTML, Markdown or landing-page copy. Pasting the HTML unlocks the schema and metadata checks."
              spellCheck={false}
              className="w-full min-h-[260px] lg:min-h-[340px] resize-y bg-transparent text-[13px] leading-relaxed font-mono outline-none placeholder:text-muted"
            />
          </label>

          <div className="rounded-[18px] bg-mist p-3.5 flex flex-col gap-2.5">
            <label htmlFor="url-input" className="eyebrow">
              Or try a direct URL fetch
            </label>
            <div className="flex gap-2">
              <input
                id="url-input"
                type="url"
                inputMode="url"
                value={state.url}
                onChange={(e) => set({ url: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && state.url.trim() && !fetching && void tryFetch()}
                placeholder="https://example.com"
                className="flex-1 min-w-0 h-9 px-3.5 rounded-full border border-edge bg-white text-[13px]"
              />
              <button type="button" className="btn-ink" disabled={fetching || !state.url.trim()} onClick={() => void tryFetch()}>
                {fetching ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Globe size={14} aria-hidden />}
                Fetch
              </button>
            </div>
            {error && (
              <p role="alert" className="m-0 text-[12.5px] text-ink font-medium">
                {error}
              </p>
            )}
            {error && (
              <a href="/bookmarklet" className="text-[12.5px] font-semibold underline">
                Audit any website with a bookmark instead
              </a>
            )}
          </div>
        </div>
      ) : (
        <div id="panel-meta" role="tabpanel" aria-labelledby="tab-meta" className="flex flex-col gap-3">
          <p className="m-0 text-[12.5px] text-soft">
            Browsers cannot read other sites&apos; robots.txt reliably. Paste them here, or use the CLI which fetches both.
          </p>
          {(
            [
              ['robotsTxt', 'robots.txt', 'User-agent: GPTBot\nDisallow: /'],
              ['llmsTxt', 'llms.txt', '# Your Site\n\n> One-line summary'],
            ] as const
          ).map(([key, label, ph]) => (
            <label key={key} className="paste-zone block p-3">
              <span className="eyebrow">{label}</span>
              <textarea
                value={state[key]}
                onChange={(e) => set({ [key]: e.target.value } as Partial<ShareState>)}
                placeholder={ph}
                spellCheck={false}
                className="mt-1.5 w-full min-h-[130px] resize-y bg-transparent text-[13px] leading-relaxed font-mono outline-none placeholder:text-muted"
              />
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {onSeeScore && (
          <button type="button" className="btn-ink lg:hidden" disabled={!state.content.trim()} onClick={onSeeScore}>
            See score
          </button>
        )}
        <button type="button" className="btn-outline" onClick={() => onChange({ ...state, content: '', robotsTxt: '', llmsTxt: '', url: '' })}>
          <Trash2 size={14} aria-hidden /> Clear
        </button>
      </div>
    </section>
  );
}

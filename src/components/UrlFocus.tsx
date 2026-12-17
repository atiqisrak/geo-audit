'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Globe, Loader2 } from 'lucide-react';
import { PRESETS } from '@/lib/presets';
import { fetchForAudit } from '@/lib/remote';
import type { ShareState } from '@/lib/url-state';
import { FetchNote } from './FetchNote';

/** Empty state of /audit/: one box, one job. Link first; pasting the page source is the fallback. */
const EXAMPLES = ['your-site.com/pricing', 'your-site.com/blog/how-we-do-x', 'your-site.com/docs/getting-started', 'your-site.com/about'];
const STEPS = ['Fetching the page', 'Checking robots.txt', 'Checking llms.txt', 'Scoring'];

/** Types example links into the empty box, one character at a time. Static when motion is reduced. */
function useTypedExample(active: boolean) {
  const [text, setText] = useState(EXAMPLES[0]);
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(EXAMPLES[0]);
      return;
    }
    let i = 0;
    let n = 0;
    let dir = 1;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = EXAMPLES[i];
      n += dir;
      setText(full.slice(0, n));
      let wait = dir === 1 ? 70 : 28;
      if (dir === 1 && n === full.length) {
        dir = -1;
        wait = 1600;
      } else if (dir === -1 && n === 0) {
        dir = 1;
        i = (i + 1) % EXAMPLES.length;
        wait = 350;
      }
      t = setTimeout(tick, wait);
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [active]);
  return text;
}

/** Empty state of /audit/: one box, one job. Link first; pasting the page source is the fallback. */
export function UrlFocus({ onLoad }: { onLoad: (next: Partial<ShareState>) => void }) {
  const [mode, setMode] = useState<'url' | 'paste'>('url');
  const [url, setUrl] = useState('');
  const [pasted, setPasted] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const typed = useTypedExample(mode === 'url' && !url && !busy);

  // Walk the progress steps while the fetch runs; the last step waits for the real result.
  useEffect(() => {
    if (!busy) {
      setStep(0);
      return;
    }
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 900);
    return () => clearInterval(t);
  }, [busy]);

  async function audit() {
    if (!url.trim() || busy) return;
    setError(null);
    setBusy(true);
    try {
      const f = await fetchForAudit(url);
      onLoad({ url: f.url, content: f.content, robotsTxt: f.robotsTxt, llmsTxt: f.llmsTxt });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const linkLink = 'underline font-semibold bg-transparent border-0 p-0 cursor-pointer text-ink';

  return (
    <section aria-labelledby="focus-title" className="w-full max-w-3xl mx-auto flex flex-col items-center text-center gap-9 py-6 sm:py-14">
      <div className="flex flex-col items-center gap-4">
        <p className="eyebrow m-0 focus-rise">Audit a page</p>
        <h1
          id="focus-title"
          className="m-0 text-[40px] sm:text-[68px] leading-[1.1] font-extrabold tracking-[-0.05em] focus-rise"
          style={{ animationDelay: '80ms' }}
        >
          Paste a link. See why AI search{' '}
          <span className="bg-[linear-gradient(transparent_58%,#D4F16C_58%,#D4F16C_92%,transparent_92%)] px-1 -mx-1 box-decoration-clone">skips it.</span>
        </h1>
      </div>

      <div className="relative w-full focus-rise" style={{ animationDelay: '200ms' }}>
        <div aria-hidden className="focus-glow pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-[60px] bg-volt/50 blur-3xl" />

        {mode === 'url' ? (
          <form
            className="relative overflow-hidden w-full rounded-[30px] border-[1.5px] border-ink bg-white p-2.5 sm:p-3 shadow-[0_24px_60px_rgba(17,17,17,0.12)] transition-shadow focus-within:shadow-[0_24px_60px_rgba(17,17,17,0.12),0_0_0_5px_#D4F16C] flex flex-col sm:flex-row gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              void audit();
            }}
          >
            <label htmlFor="focus-url" className="sr-only">
              Page link
            </label>
            <div className="relative flex-1 min-w-0 flex items-center gap-3 pl-4">
              <Globe size={20} aria-hidden className="shrink-0 text-muted" />
              <input
                id="focus-url"
                type="text"
                inputMode="url"
                autoFocus
                autoComplete="off"
                spellCheck={false}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={busy}
                className="flex-1 min-w-0 h-14 bg-transparent text-[16px] sm:text-[19px] outline-none"
                aria-describedby="focus-hint"
              />
              {!url && (
                <span aria-hidden className="pointer-events-none absolute left-[3.1rem] right-2 truncate text-left text-[16px] sm:text-[19px] text-muted">
                  https://{typed}
                  <span className="focus-caret ml-px inline-block w-[2px] h-[1.1em] align-[-0.18em] bg-ink" />
                </span>
              )}
            </div>
            <button type="submit" className="btn-ink !h-14 !px-8 !text-[15px] group" disabled={busy || !url.trim()}>
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}
              {busy ? 'Reading page' : 'Audit'}
              {!busy && <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5" />}
            </button>
            {busy && (
              <span aria-hidden className="absolute left-0 bottom-0 h-[3px] w-full overflow-hidden">
                <span className="focus-sweep block h-full w-1/3 bg-volt" />
              </span>
            )}
          </form>
        ) : (
          <div className="w-full rounded-[30px] border-[1.5px] border-ink bg-white p-3 shadow-[0_24px_60px_rgba(17,17,17,0.12)] flex flex-col gap-3 text-left">
            <label htmlFor="focus-paste" className="sr-only">
              Page HTML, Markdown or copy
            </label>
            <textarea
              id="focus-paste"
              autoFocus
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
              spellCheck={false}
              placeholder="Paste the page HTML, Markdown or landing-page copy. HTML unlocks the schema and metadata checks."
              className="w-full min-h-[220px] resize-y bg-transparent p-3 text-[13px] leading-relaxed font-mono outline-none placeholder:text-muted"
            />
            <div className="px-1 pb-1">
              <button type="button" className="btn-ink" disabled={!pasted.trim()} onClick={() => onLoad({ content: pasted, url: '' })}>
                Audit this text <ArrowRight size={14} aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>

      <p id="focus-hint" className="sr-only">
        Enter a page address, then press Audit.
      </p>

      {busy && mode === 'url' && (
        <ol aria-live="polite" className="m-0 p-0 list-none flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px]">
          {STEPS.map((t, i) => (
            <li key={t} className={`flex items-center gap-2 transition-colors ${i <= step ? 'text-ink font-semibold' : 'text-muted'}`}>
              <span className={`size-[18px] rounded-full grid place-items-center transition-colors ${i < step ? 'bg-ink text-volt' : i === step ? 'bg-volt' : 'bg-mist'}`}>
                {i < step ? <Check size={11} strokeWidth={3} aria-hidden /> : i === step ? <span className="size-1.5 rounded-full bg-ink animate-pulse" /> : null}
              </span>
              {t}
            </li>
          ))}
        </ol>
      )}

      {error && mode === 'url' && (
        <div className="w-full text-left">
          <FetchNote error={error} onPaste={() => setMode('paste')} />
        </div>
      )}

      <div className="flex flex-col items-center gap-3 text-[13px] text-soft focus-rise" style={{ animationDelay: '320ms' }}>
        <div className="flex flex-wrap justify-center items-center gap-2">
          <span>{mode === 'url' ? 'No site handy? Try a sample:' : 'or a sample:'}</span>
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className="btn-outline !h-8 !px-3 !text-[12px] hover:-translate-y-0.5 transition-transform" title={p.blurb} onClick={() => onLoad(p.state)}>
              {p.label}
            </button>
          ))}
        </div>
        {mode === 'url' ? (
          <span>
            Link not working?{' '}
            <button type="button" onClick={() => setMode('paste')} className={linkLink}>
              Paste the page source instead
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setMode('url')} className={linkLink}>
            Back to link
          </button>
        )}
      </div>
    </section>
  );
}

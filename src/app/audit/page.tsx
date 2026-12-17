'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Link2 } from 'lucide-react';
import { analyze } from '@/lib/analyzer';
import {
  HISTORY_KEY,
  addRun,
  makeRun,
  parseHistory,
  persistHistory,
  removeRun,
  runState,
  type Run,
} from '@/lib/history';
import { DEFAULT_STATE, decodeState, encodeState, type ShareState } from '@/lib/url-state';
import { BottomNav, type MobileTab } from '@/components/BottomNav';
import { useHandoff } from '../useHandoff';
import { History } from '@/components/History';
import { ByokPanel } from '@/components/ByokPanel';
import { Generators } from '@/components/Generators';
import { Highlights } from '@/components/Highlights';
import { InputPanel } from '@/components/InputPanel';
import { ScoreCard } from '@/components/ScoreCard';
import { MiniFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';
import { UrlFocus } from '@/components/UrlFocus';

const DRAFT_KEY = 'geo-audit:draft';

export default function Page() {
  const [state, setState] = useState<ShareState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<MobileTab>('input');
  const [status, setStatus] = useState('');
  const [runs, setRuns] = useState<Run[]>([]);
  const fromHash = useRef(false);

  // The hash is client-only, so it is read after mount. A share link wins over the saved draft.
  useEffect(() => {
    if (/[#&]s=/.test(window.location.hash)) {
      fromHash.current = true;
      setState(decodeState(window.location.hash));
      setTab('score');
    } else {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) setState(decodeState('s=' + raw));
      } catch {
        /* storage blocked: start empty */
      }
    }
    try {
      setRuns(parseHistory(localStorage.getItem(HISTORY_KEY)));
    } catch {
      /* storage blocked: no history */
    }
    setHydrated(true);
  }, []);

  // The "Audit any page" bookmarklet sends the audited page from the tab that opened this one.
  useHandoff(hydrated, (h) => {
    onChange(h.state);
    setTab('score');
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setStatus(`Loaded ${h.host || 'page'} from the bookmark${h.trimmed ? ' (long page, first 60,000 characters)' : ''}`);
    setTimeout(() => setStatus(''), 5000);
  });

  // Drafts autosave to localStorage (debounced). Keys never go here.
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, encodeState(state).slice(2));
      } catch {
        /* quota or blocked */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [state, hydrated]);

  function onChange(next: ShareState) {
    // Once the content diverges from a loaded share link, the old hash would lie: drop it.
    if (fromHash.current) {
      fromHash.current = false;
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setState(next);
  }

  const deferred = useDeferredValue(state);
  const result = useMemo(
    () =>
      analyze({
        content: deferred.content,
        robotsTxt: deferred.robotsTxt || undefined,
        llmsTxt: deferred.llmsTxt || undefined,
        url: deferred.url,
      }),
    [deferred],
  );
  const empty = deferred.content.trim().length === 0;

  function commitRuns(next: Run[]) {
    try {
      setRuns(persistHistory(localStorage, next));
    } catch {
      setRuns(next);
    }
  }

  function saveRun() {
    if (empty) return;
    commitRuns(addRun(runs, makeRun(state, result, Date.now())));
    setStatus('Run saved to this browser');
    setTimeout(() => setStatus(''), 3000);
  }

  function reopen(run: Run) {
    onChange(runState(run));
    setTab('input');
  }

  async function share() {
    const hash = encodeState(state);
    const link = `${window.location.origin}${window.location.pathname}#${hash}`;
    history.replaceState(null, '', `#${hash}`);
    fromHash.current = true;
    try {
      await navigator.clipboard.writeText(link);
      setStatus(`Link copied (${link.length.toLocaleString()} characters)`);
    } catch {
      setStatus('Link is in the address bar: copy it from there');
    }
    setTimeout(() => setStatus(''), 3000);
  }

  const col = (id: MobileTab) =>
    `${tab === id ? 'flex' : 'hidden'} lg:flex flex-col gap-6 min-w-0 lg:rounded-[28px] lg:p-6 lg:border-[1.5px] lg:border-hair`;

  const loadFocus = (next: Partial<ShareState>) => {
    onChange({ ...DEFAULT_STATE, ...next });
    setTab('score');
  };

  return (
    <div className="bg-white rounded-[22px] lg:rounded-3xl lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <TopBar />
      {!hydrated ? (
        <main id="main" className="flex-1" />
      ) : empty ? (
        <main id="main" className="flex-1 flex flex-col items-center gap-10 px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <UrlFocus onLoad={loadFocus} />
          {runs.length > 0 && (
            <div className="w-full max-w-2xl">
              <History runs={runs} result={null} onSave={saveRun} onOpen={reopen} onDelete={(id) => commitRuns(removeRun(runs, id))} onClear={() => commitRuns([])} />
            </div>
          )}
        </main>
      ) : (
      <main id="main" className="flex-1 grid lg:grid-cols-[1.05fr_1fr_1fr] gap-5 p-4 sm:p-6 lg:px-10 lg:py-8 items-start">
        <div className={col('input')}>
          <InputPanel state={state} onChange={onChange} onSeeScore={() => setTab('score')} />
        </div>

        <div className={col('score')}>
          {empty ? (
            <section aria-labelledby="score-empty" className="flex flex-col gap-4">
              <div>
                <p className="eyebrow m-0">Step 2</p>
                <h2 id="score-empty" className="m-0 text-2xl font-extrabold tracking-[-0.03em]">
                  Your score
                </h2>
              </div>
              <div className="rounded-[18px] bg-mist overflow-hidden text-[13.5px] text-soft">
                <div className="relative h-36 bg-edge/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/audit-empty.jpg"
                    width={1600}
                    height={800}
                    alt="A blank sheet with a lime sticky note, waiting for a page to audit"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
                <p className="m-0 p-5">
                  Paste a page or load a sample to see how citable it is to AI search engines. Everything runs in your browser.
                </p>
              </div>
            </section>
          ) : (
            <>
              <ScoreCard result={result} />
              <div className="flex items-center gap-3">
                <button type="button" className="btn-outline" onClick={() => void share()}>
                  <Link2 size={14} aria-hidden /> Copy share link
                </button>
                <span role="status" aria-live="polite" className="text-[12.5px] text-soft">
                  {status}
                </span>
              </div>
            </>
          )}
          <History
            runs={runs}
            result={empty ? null : result}
            onSave={saveRun}
            onOpen={reopen}
            onDelete={(id) => commitRuns(removeRun(runs, id))}
            onClear={() => commitRuns([])}
          />
        </div>

        <div className={col('fixes')}>
          {empty ? (
            <section aria-labelledby="fixes-empty" className="flex flex-col gap-4">
              <div>
                <p className="eyebrow m-0">Step 3</p>
                <h2 id="fixes-empty" className="m-0 text-2xl font-extrabold tracking-[-0.03em]">
                  Fix it
                </h2>
              </div>
              <div className="rounded-[18px] bg-mist p-5 text-[13.5px] text-soft">
                Rewrite suggestions, a starter llms.txt, JSON-LD and a GEO-AUDIT.md checklist appear here.
              </div>
            </section>
          ) : (
            <>
              <div>
                <p className="eyebrow m-0">Step 3</p>
                <h2 className="m-0 text-2xl font-extrabold tracking-[-0.03em]">Fix it</h2>
              </div>
              <Highlights result={result} />
              <Generators result={result} url={deferred.url} />
              <ByokPanel result={result} />
            </>
          )}
        </div>
      </main>
      )}
      {hydrated && !empty && <BottomNav tab={tab} onTab={setTab} />}
      <MiniFooter />
    </div>
  );
}

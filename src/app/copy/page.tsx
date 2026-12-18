'use client';
import { useEffect, useMemo, useState } from 'react';
import { CopyInput } from '@/components/copy/CopyInput';
import { CopyScorecard } from '@/components/copy/CopyScorecard';
import { LaunchKit } from '@/components/copy/LaunchKit';
import { MiniFooter } from '@/components/SiteFooter';
import { TopBar } from '@/components/TopBar';
import { analyze, sanitize } from '@/lib/copy/engine';
import { DEFAULT_INPUT, type TeardownInput } from '@/lib/copy/types';
import { decodeState, encodeState } from '@/lib/copy/url-state';

const DRAFT = 'geo-audit:copy-draft';

export default function CopyPage() {
  const [input, setInput] = useState<TeardownInput>(DEFAULT_INPUT);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const fromHash = decodeState(window.location.hash);
    if (JSON.stringify(fromHash) !== JSON.stringify(DEFAULT_INPUT)) {
      setInput(fromHash);
    } else {
      try {
        const raw = localStorage.getItem(DRAFT);
        if (raw) setInput(sanitize(JSON.parse(raw)));
      } catch {
        /* ignore corrupt draft */
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(DRAFT, JSON.stringify(input));
    } catch {
      /* storage blocked */
    }
  }, [input, ready]);

  const teardown = useMemo(() => analyze(input), [input]);

  async function share() {
    window.history.replaceState(null, '', encodeState(input));
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote('Link copied');
    } catch {
      setNote('Link is in the address bar');
    }
    setTimeout(() => setNote(''), 2500);
  }

  return (
    <div className="bg-white rounded-[22px] lg:rounded-3xl lg:min-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden">
      <TopBar />
      <main id="main" className="flex-1 grid lg:grid-cols-[1.05fr_1fr_1fr] gap-5 p-4 sm:p-6 lg:px-10 lg:py-8 items-start">
        <div className="flex flex-col gap-4">
          <CopyInput value={input} onChange={setInput} />
          <div className="flex items-center gap-3">
            <button type="button" className="btn-outline" onClick={() => void share()}>
              Copy shareable link
            </button>
            <span role="status" aria-live="polite" className="text-[12.5px] text-soft">
              {note}
            </span>
          </div>
        </div>
        <CopyScorecard teardown={teardown} />
        <div className="flex flex-col gap-4">
          <div>
            <p className="eyebrow m-0">Step 3</p>
            <h2 className="m-0 text-2xl font-extrabold tracking-[-0.03em]">Launch it</h2>
          </div>
          <LaunchKit />
        </div>
      </main>
      <MiniFooter />
    </div>
  );
}

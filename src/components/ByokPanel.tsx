'use client';

import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Sparkles } from 'lucide-react';
import { buildDiscoveryPrompts } from '@/lib/discovery';
import { complete, PROVIDERS, type Provider } from '@/lib/llm';
import type { AuditResult } from '@/lib/types';

const KEY = 'geo-audit:byok';

interface Saved {
  provider: Provider;
  key: string;
  model: string;
}

export function ByokPanel({ result }: { result: AuditResult }) {
  const [provider, setProvider] = useState<Provider>('openai');
  const [key, setKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].defaultModel);
  const [busy, setBusy] = useState(false);
  const [answers, setAnswers] = useState<{ prompt: string; text?: string; error?: string }[]>([]);

  // sessionStorage only: the key dies with the tab and is never put in localStorage or the share link.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        setProvider(s.provider);
        setKey(s.key);
        setModel(s.model);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      if (key) sessionStorage.setItem(KEY, JSON.stringify({ provider, key, model } satisfies Saved));
      else sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, [provider, key, model]);

  async function run() {
    setBusy(true);
    const prompts = buildDiscoveryPrompts(result);
    setAnswers(prompts.map((prompt) => ({ prompt })));
    const out = await Promise.all(
      prompts.map(async (prompt) => {
        try {
          return { prompt, text: await complete(provider, key, model, prompt) };
        } catch (e) {
          return { prompt, error: (e as Error).message };
        }
      }),
    );
    setAnswers(out);
    setBusy(false);
  }

  return (
    <section aria-labelledby="byok-title" className="flex flex-col gap-3">
      <div>
        <h3 id="byok-title" className="m-0 text-[16px] font-extrabold tracking-[-0.02em]">
          Optional: test with an AI model
        </h3>
        <p className="m-0 mt-1 text-[12.5px] text-soft">
          Bring your own key. It stays in this tab (sessionStorage), goes only to the provider you pick, and is never saved or shared.
        </p>
      </div>

      <div className="rounded-[18px] bg-mist p-3.5 flex flex-col gap-2.5">
        <div className="flex gap-2">
          <label className="flex-1 min-w-0">
            <span className="eyebrow">Provider</span>
            <select
              value={provider}
              onChange={(e) => {
                const p = e.target.value as Provider;
                setProvider(p);
                setModel(PROVIDERS.find((x) => x.id === p)!.defaultModel);
              }}
              className="mt-1 w-full h-9 px-3 rounded-full border border-edge bg-white text-[13px]"
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex-1 min-w-0">
            <span className="eyebrow">Model</span>
            <input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-1 w-full h-9 px-3 rounded-full border border-edge bg-white text-[13px]"
            />
          </label>
        </div>
        <label>
          <span className="eyebrow inline-flex items-center gap-1.5">
            <KeyRound size={11} aria-hidden /> API key
          </span>
          <input
            type="password"
            autoComplete="off"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Paste key"
            className="mt-1 w-full h-9 px-3.5 rounded-full border border-edge bg-white text-[13px]"
          />
        </label>
        <button type="button" className="btn-ink self-start" disabled={busy || !key.trim() || !model.trim()} onClick={() => void run()}>
          {busy ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Sparkles size={14} aria-hidden />}
          Run 3 buyer prompts
        </button>
      </div>

      {answers.length > 0 && (
        <ol aria-live="polite" className="m-0 p-0 list-none flex flex-col gap-2.5">
          {answers.map((a, i) => (
            <li key={i} className="rounded-[18px] border border-hair p-3.5 text-[13px] leading-relaxed">
              <p className="eyebrow m-0 mb-1">Buyer prompt {i + 1}</p>
              {a.error ? (
                <p className="m-0 font-medium">Failed: {a.error}</p>
              ) : a.text ? (
                <p className="m-0 whitespace-pre-wrap">{a.text}</p>
              ) : (
                <p className="m-0 text-muted">Thinking…</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

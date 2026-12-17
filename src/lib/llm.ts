export type Provider = 'openai' | 'anthropic' | 'gemini' | 'groq';

export const PROVIDERS: { id: Provider; label: string; defaultModel: string }[] = [
  { id: 'openai', label: 'OpenAI', defaultModel: 'gpt-4o-mini' },
  { id: 'anthropic', label: 'Anthropic', defaultModel: 'claude-haiku-5-5' },
  { id: 'gemini', label: 'Gemini', defaultModel: 'gemini-2.0-flash' },
  { id: 'groq', label: 'Groq', defaultModel: 'llama-3.3-70b-versatile' },
];

interface Req {
  url: string;
  init: RequestInit;
  pick: (json: any) => string | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
}

function build(provider: Provider, key: string, model: string, prompt: string): Req {
  const json = { 'content-type': 'application/json' };
  switch (provider) {
    case 'openai':
    case 'groq':
      return {
        url:
          provider === 'openai'
            ? 'https://api.openai.com/v1/chat/completions'
            : 'https://api.groq.com/openai/v1/chat/completions',
        init: {
          method: 'POST',
          headers: { ...json, authorization: `Bearer ${key}` },
          body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 500 }),
        },
        pick: (j) => j?.choices?.[0]?.message?.content,
      };
    case 'anthropic':
      return {
        url: 'https://api.anthropic.com/v1/messages',
        init: {
          method: 'POST',
          headers: {
            ...json,
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true',
          },
          body: JSON.stringify({ model, max_tokens: 500, messages: [{ role: 'user', content: prompt }] }),
        },
        pick: (j) => j?.content?.[0]?.text,
      };
    case 'gemini':
      return {
        url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        init: {
          method: 'POST',
          headers: { ...json, 'x-goog-api-key': key },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        },
        pick: (j) => j?.candidates?.[0]?.content?.parts?.[0]?.text,
      };
  }
}

/** One BYOK completion straight from the browser. The key is only ever sent to the chosen provider. */
export async function complete(provider: Provider, key: string, model: string, prompt: string): Promise<string> {
  const { url, init, pick } = build(provider, key.trim(), model.trim(), prompt);
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(60_000) });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body?.error?.message ?? body?.error ?? `HTTP ${res.status}`;
    throw new Error(typeof msg === 'string' ? msg : `HTTP ${res.status}`);
  }
  const text = pick(body);
  if (!text) throw new Error('The provider returned an empty answer.');
  return text.trim();
}

import LZString from 'lz-string';

export interface ShareState {
  v: 1;
  content: string;
  robotsTxt: string;
  llmsTxt: string;
  url: string;
}

export const DEFAULT_STATE: ShareState = { v: 1, content: '', robotsTxt: '', llmsTxt: '', url: '' };

export const LIMITS = { content: 60_000, robotsTxt: 20_000, llmsTxt: 20_000, url: 2_000 } as const;

function clampStr(v: unknown, max: number): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

/** Returns the hash payload, e.g. "s=N4Ig..." (without the leading "#"). */
export function encodeState(state: ShareState): string {
  const clean: ShareState = {
    v: 1,
    content: clampStr(state.content, LIMITS.content),
    robotsTxt: clampStr(state.robotsTxt, LIMITS.robotsTxt),
    llmsTxt: clampStr(state.llmsTxt, LIMITS.llmsTxt),
    url: clampStr(state.url, LIMITS.url),
  };
  return 's=' + LZString.compressToEncodedURIComponent(JSON.stringify(clean));
}

/** Accepts "#s=...", "s=..." or a full hash; never throws, falls back to defaults. */
export function decodeState(hash: string): ShareState {
  try {
    const m = /(?:^|[#&])s=([^&]+)/.exec(hash.startsWith('s=') ? '#' + hash : hash);
    if (!m) return { ...DEFAULT_STATE };
    const json = LZString.decompressFromEncodedURIComponent(m[1]);
    if (!json) return { ...DEFAULT_STATE };
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (!raw || typeof raw !== 'object' || raw.v !== 1) return { ...DEFAULT_STATE };
    return {
      v: 1,
      content: clampStr(raw.content, LIMITS.content),
      robotsTxt: clampStr(raw.robotsTxt, LIMITS.robotsTxt),
      llmsTxt: clampStr(raw.llmsTxt, LIMITS.llmsTxt),
      url: clampStr(raw.url, LIMITS.url),
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

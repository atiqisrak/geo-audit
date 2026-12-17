export const CORS_MESSAGE = 'Blocked by target site CORS. Run `npx @atiqisrak/geo-audit <url>` locally or paste the page source.';

export interface Fetched {
  url: string;
  content: string;
  /** Empty string when the site has no robots.txt / llms.txt or blocks the request. */
  robotsTxt: string;
  llmsTxt: string;
}

async function text(url: string): Promise<{ ok: boolean; type: string; body: string } | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
    return { ok: res.ok, type: res.headers.get('content-type') ?? '', body: await res.text() };
  } catch {
    return null;
  }
}

/**
 * Browser-side fetch for CORS-permissive sites. A failed page fetch (almost always CORS) throws
 * CORS_MESSAGE so the UI can show the fallback; robots.txt / llms.txt are best-effort extras.
 */
export async function fetchForAudit(rawUrl: string): Promise<Fetched> {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : `https://${rawUrl.trim()}`);
  } catch {
    throw new Error('That does not look like a valid URL.');
  }
  const page = await text(url.href);
  if (!page) throw new Error(CORS_MESSAGE);
  if (!page.ok) throw new Error(`The site answered with an error status. Paste the page source instead.`);
  const [robots, llms] = await Promise.all([text(new URL('/robots.txt', url).href), text(new URL('/llms.txt', url).href)]);
  return {
    url: url.href,
    content: page.body,
    robotsTxt: robots?.ok && !/html/i.test(robots.type) ? robots.body : '',
    llmsTxt: llms?.ok && !/html/i.test(llms.type) ? llms.body : '',
  };
}

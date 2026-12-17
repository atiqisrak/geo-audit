import { LIMITS, type ShareState } from './url-state';

/** Message the bookmarklet posts to the opened geo-audit tab, and the ack it expects back. */
export const HANDOFF_TYPE = 'geo-audit:page';
export const HANDOFF_ACK = 'geo-audit:ack';

export interface Handoff {
  state: ShareState;
  /** True when the page was longer than the input limit and was cut. */
  trimmed: boolean;
  host: string;
}

/**
 * Validates a postMessage payload from the bookmarklet. The sender is an arbitrary web page, so
 * every field is type-checked and clamped; anything unexpected returns null (never throws).
 */
export function parseHandoff(data: unknown): Handoff | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d.type !== HANDOFF_TYPE || d.v !== 1 || typeof d.html !== 'string' || d.html.trim() === '') return null;
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
  const url = str(d.url, LIMITS.url);
  let host = '';
  try {
    host = new URL(url).host;
  } catch {
    /* url is optional context only */
  }
  return {
    state: {
      v: 1,
      content: d.html.slice(0, LIMITS.content),
      robotsTxt: str(d.robots, LIMITS.robotsTxt),
      llmsTxt: str(d.llms, LIMITS.llmsTxt),
      url: /^https?:\/\//i.test(url) ? url : '',
    },
    trimmed: d.html.length > LIMITS.content,
    host,
  };
}

/**
 * Source of the bookmarklet. It runs inside the page being audited, so reading that page and its
 * same-origin /robots.txt and /llms.txt is not subject to CORS. Scripts/styles are stripped (except
 * JSON-LD) so the 60k input limit is spent on real content. If the tab cannot be reached (for
 * example a COOP header on the page), it copies the source to the clipboard instead.
 */
function bookmarkletSource(origin: string): string {
  const O = JSON.stringify(origin);
  return `(async()=>{
var O=${O},w=window.open(O+'/#from=bookmarklet','geo-audit');
if(!w){alert('Allow pop-ups for this site, then click the bookmark again.');return}
var d=document.documentElement.cloneNode(true);
d.querySelectorAll('script:not([type="application/ld+json"]),style,svg,noscript,iframe,template,link[rel="stylesheet"]').forEach(function(n){n.remove()});
var html='<!doctype html>'+d.outerHTML;
function g(p){return fetch(location.origin+p).then(function(r){var t=r.headers.get('content-type')||'';return r.ok&&!/html/i.test(t)?r.text():''}).catch(function(){return ''})}
var r=await Promise.all([g('/robots.txt'),g('/llms.txt')]);
var m={type:'${HANDOFF_TYPE}',v:1,html:html,url:location.href,robots:r[0],llms:r[1]};
var done=false;
addEventListener('message',function(e){if(e.origin===O&&e.data==='${HANDOFF_ACK}')done=true});
var t=setInterval(function(){if(done||w.closed){clearInterval(t);return}w.postMessage(m,O)},400);
setTimeout(function(){clearInterval(t);if(!done){if(navigator.clipboard)navigator.clipboard.writeText(html);alert('geo-audit could not connect. The page source was copied: paste it into geo-audit.')}},8000);
})()`;
}

/** A `javascript:` URL for the bookmarks bar, bound to the origin the tool is served from. */
export function buildBookmarklet(origin: string): string {
  const code = bookmarkletSource(origin)
    .split('\n')
    .map((l) => l.trim())
    .join('');
  return 'javascript:' + encodeURIComponent(code);
}

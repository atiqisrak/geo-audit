import { describe, expect, it } from 'vitest';
import { analyze } from './analyzer';
import { botAllowed } from './crawler';
import { parseDocument } from './html';
import { PRESETS } from './presets';
import { quantCount } from './proof';
import { DEFAULT_STATE, decodeState, encodeState } from './url-state';
import { generateChecklist, generateJsonLd, generateLlmsTxt } from './generators';

const preset = (id: string) => PRESETS.find((p) => p.id === id)!.state;
const run = (id: string) => {
  const s = preset(id);
  return analyze({ content: s.content, robotsTxt: s.robotsTxt || undefined, llmsTxt: s.llmsTxt === '' ? undefined : s.llmsTxt, url: s.url });
};
const cat = (r: ReturnType<typeof analyze>, id: string) => r.categories.find((c) => c.id === id)!;

describe('parseDocument', () => {
  it('extracts head metadata, headings and ld+json from HTML', () => {
    const d = parseDocument(preset('strong').content);
    expect(d.kind).toBe('html');
    expect(d.title).toMatch(/LedgerLoop/);
    expect(d.canonical).toBe('https://ledgerloop.example/');
    expect(d.jsonLd[0]['@type']).toBe('SoftwareApplication');
    expect(d.blocks.some((b) => b.type === 'heading' && b.level === 2)).toBe(true);
    expect(d.text).not.toMatch(/application\/ld\+json|<h1/);
  });

  it('keeps comparison tables as table blocks', () => {
    const d = parseDocument(preset('strong').content);
    expect(d.blocks.some((b) => b.type === 'table' && b.comparison)).toBe(true);
  });

  it('counts unparsable JSON-LD instead of throwing', () => {
    const d = parseDocument('<html><script type="application/ld+json">{oops</script><p>hi</p></html>');
    expect(d.jsonLdInvalid).toBe(1);
    expect(d.jsonLd).toHaveLength(0);
  });

  it('treats a short standalone line ending in ? as a question heading in plain text', () => {
    const d = parseDocument('Intro paragraph here.\n\nWhat does it cost?\n\nFive dollars a month.');
    expect(d.kind).toBe('text');
    expect(d.blocks.find((b) => b.type === 'heading')).toMatchObject({ level: 3, text: 'What does it cost?' });
  });
});

describe('proof density', () => {
  it('recognises currency, percent, multiplier and time deltas', () => {
    expect(quantCount('Saved $40M and 264% growth in 3 hrs vs 2 days at 10x scale')).toBeGreaterThanOrEqual(5);
  });
  it('does not count a bare year or a lone digit', () => {
    expect(quantCount('Founded in 2019 as step 1 of the plan')).toBe(0);
  });
  it('penalises unbacked fluff but not fluff paired with a number', () => {
    const fluffy = cat(run('fluffy'), 'proof');
    expect(fluffy.findings.filter((f) => f.kind === 'fluff').length).toBeGreaterThanOrEqual(3);
    const paired = analyze({ content: 'Our seamless sync cut close time by 64% in 6 weeks.' });
    expect(cat(paired, 'proof').findings.filter((f) => f.kind === 'fluff')).toHaveLength(0);
  });
  it('counts table figures as proof but never quotes raw table rows back', () => {
    const r = cat(run('strong'), 'proof');
    expect(r.findings.some((f) => /;\s*$/.test(f.sentence) || /Spreadsheets 5 days/.test(f.sentence))).toBe(false);
    const withTable = analyze({ content: '<table><tr><th>A</th><th>B</th></tr><tr><td>9 hours</td><td>$49/mo</td></tr></table>' });
    expect(cat(withTable, 'proof').score).toBeGreaterThan(0);
  });
  it('scores a proof-rich page far above a fluffy one', () => {
    expect(cat(run('strong'), 'proof').score).toBeGreaterThan(cat(run('fluffy'), 'proof').score + 15);
  });
});

describe('entity & schema', () => {
  it('rewards valid typed JSON-LD with the four fields and a full anchor sentence', () => {
    const e = cat(run('strong'), 'entity');
    expect(e.score).toBeGreaterThanOrEqual(22);
    expect(e.checks.find((c) => c.id === 'anchor-outcome')?.passed).toBe(true);
  });
  it('gives no JSON-LD credit for malformed blocks', () => {
    const r = analyze({ content: '<html><script type="application/ld+json">{nope</script><h1>X</h1><p>hello</p></html>' });
    expect(cat(r, 'entity').checks.find((c) => c.id === 'ld-valid')?.passed).toBe(false);
  });
  it('skips JSON-LD checks for non-HTML input rather than failing them', () => {
    const e = cat(analyze({ content: preset('mixed').content }), 'entity');
    expect(e.checks.find((c) => c.id === 'ld-skip')?.passed).toBeNull();
  });
});

describe('answer extractability', () => {
  it('finds concise question/answer pairs, FAQ heading and comparison table', () => {
    const x = cat(run('strong'), 'extract');
    expect(x.checks.find((c) => c.id === 'qa-pairs')?.points).toBeGreaterThanOrEqual(12);
    expect(x.checks.find((c) => c.id === 'faq')?.passed).toBe(true);
    expect(x.checks.find((c) => c.id === 'table')?.passed).toBe(true);
  });
  it('gives off-length answers partial credit only', () => {
    const r = analyze({ content: '## What is it?\n\nA thing.\n' });
    expect(cat(r, 'extract').checks[0].points).toBe(1);
  });
});

describe('robots.txt / crawler readiness', () => {
  it('blocks a bot with a named Disallow: / group and falls back to *', () => {
    const robots = preset('fluffy').robotsTxt;
    expect(botAllowed(robots, 'GPTBot')).toBe(false);
    expect(botAllowed(robots, 'PerplexityBot')).toBe(true);
  });
  it('lets a longer Allow beat a shorter Disallow and Allow win ties', () => {
    expect(botAllowed('User-agent: *\nDisallow: /\nAllow: /', 'GPTBot')).toBe(true);
    expect(botAllowed('User-agent: *\nDisallow: /private', 'GPTBot')).toBe(true);
    expect(botAllowed('User-agent: *\nDisallow: /', 'GPTBot')).toBe(false);
  });
  it('shares one rule set across consecutive User-agent lines', () => {
    expect(botAllowed('User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /', 'ClaudeBot')).toBe(false);
  });
  it('marks the whole category skipped for plain copy with no robots/llms', () => {
    const r = analyze({ content: 'Just some plain copy.' });
    expect(cat(r, 'crawler').skipped).toBe(true);
  });
  it('does not count skipped categories against the total', () => {
    const copy = analyze({ content: preset('mixed').content });
    const live = copy.categories.filter((c) => !c.skipped);
    expect(copy.total).toBe(Math.round((live.reduce((n, c) => n + c.score, 0) / live.reduce((n, c) => n + c.max, 0)) * 100));
  });
});

describe('analyze overall', () => {
  it('orders the presets fluffy < mixed < strong', () => {
    const [f, m, s] = ['fluffy', 'mixed', 'strong'].map((id) => run(id).total);
    expect(f).toBeLessThan(m);
    expect(m).toBeLessThan(s);
    expect(s).toBeGreaterThanOrEqual(80);
    expect(f).toBeLessThanOrEqual(30);
  });
  it('never throws and returns 0 on empty or garbage input', () => {
    for (const content of ['', '   ', '\u0001\u0002<<<>>>', undefined as unknown as string, null as unknown as string]) {
      const r = analyze({ content });
      expect(Number.isFinite(r.total)).toBe(true);
      expect(r.total).toBeGreaterThanOrEqual(0);
      expect(r.total).toBeLessThanOrEqual(100);
    }
  });
  it('stays fast on large input', () => {
    const t = Date.now();
    analyze({ content: ('<p>We grew 40% in 3 months. </p>').repeat(5000) });
    expect(Date.now() - t).toBeLessThan(3000);
  });
  it('is deterministic', () => {
    expect(run('strong')).toEqual(run('strong'));
  });
  it('survives a JSON round-trip unchanged (no -0, no undefined holes)', () => {
    for (const id of ['fluffy', 'strong', 'mixed']) {
      const r = run(id);
      expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    }
  });
});

describe('generators', () => {
  it('produces llms.txt, parseable JSON-LD and a checklist', () => {
    const r = run('strong');
    expect(generateLlmsTxt(r, 'https://ledgerloop.example/x')).toMatch(/^# LedgerLoop/);
    const ld = JSON.parse(generateJsonLd(r, 'https://ledgerloop.example/'));
    expect(ld['@graph'].map((n: { '@type': string }) => n['@type'])).toContain('FAQPage');
    expect(generateChecklist(run('fluffy'))).toMatch(/\[ \]/);
  });
});

describe('url-state', () => {
  it('round-trips state through the hash', () => {
    const s = { ...preset('strong') };
    expect(decodeState('#' + encodeState(s))).toEqual(s);
  });
  it('falls back to defaults on corrupt, empty or foreign hashes', () => {
    for (const h of ['', '#', '#s=', '#s=%%%garbage', '#s=N4Ig', '#other=1']) {
      expect(decodeState(h)).toEqual(DEFAULT_STATE);
    }
  });
  it('rejects a schema mismatch and clamps oversized fields', () => {
    const big = encodeState({ ...DEFAULT_STATE, content: 'x'.repeat(100_000) });
    expect(decodeState(big).content.length).toBe(60_000);
  });
});

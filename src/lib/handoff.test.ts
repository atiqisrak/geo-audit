import { describe, expect, it } from 'vitest';
import { HANDOFF_TYPE, buildBookmarklet, parseHandoff } from './handoff';
import { LIMITS } from './url-state';

const ok = { type: HANDOFF_TYPE, v: 1, html: '<h1>Hi</h1>', url: 'https://example.com/a', robots: 'User-agent: *', llms: '' };

describe('bookmarklet hand-off', () => {
  it('accepts a well-formed message', () => {
    const h = parseHandoff(ok)!;
    expect(h.state).toEqual({ v: 1, content: '<h1>Hi</h1>', robotsTxt: 'User-agent: *', llmsTxt: '', url: 'https://example.com/a' });
    expect(h.host).toBe('example.com');
    expect(h.trimmed).toBe(false);
  });

  it('rejects anything else without throwing', () => {
    for (const bad of [null, undefined, 5, 'x', [], {}, { ...ok, type: 'other' }, { ...ok, v: 2 }, { ...ok, html: 7 }, { ...ok, html: '   ' }]) {
      expect(parseHandoff(bad)).toBeNull();
    }
  });

  it('clamps oversized fields, flags trimming and drops non-http urls', () => {
    const h = parseHandoff({ ...ok, html: 'a'.repeat(LIMITS.content + 10), robots: 'r'.repeat(LIMITS.robotsTxt + 10), url: 'javascript:alert(1)' })!;
    expect(h.state.content).toHaveLength(LIMITS.content);
    expect(h.state.robotsTxt).toHaveLength(LIMITS.robotsTxt);
    expect(h.state.url).toBe('');
    expect(h.trimmed).toBe(true);
    expect(parseHandoff({ ...ok, robots: { x: 1 }, llms: 3 })!.state.robotsTxt).toBe('');
  });

  it('builds a syntactically valid bookmarklet bound to the origin', () => {
    const href = buildBookmarklet('https://geo.example');
    expect(href.startsWith('javascript:')).toBe(true);
    expect(href).not.toMatch(/[\s"<>]/);
    const code = decodeURIComponent(href.slice('javascript:'.length));
    expect(() => new Function(code)).not.toThrow();
    expect(code).toContain('"https://geo.example"');
    expect(code).toContain(HANDOFF_TYPE);
  });
});

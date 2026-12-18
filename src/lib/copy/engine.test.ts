import { describe, expect, it } from 'vitest';
import { analyze } from './engine';
import { PRESETS } from './presets';

describe('presets grade as specified', () => {
  for (const p of PRESETS) {
    it(p.label, () => {
      const t = analyze(p.input);
      if (p.expect === 'pass') {
        expect(t.status).toBe('pass');
        expect(t.diagnostics.every((d) => d.status === 'pass')).toBe(true);
      } else {
        expect(t.status).toBe('fail');
        expect(t.diagnostics.filter((d) => d.status === 'fail').length).toBeGreaterThanOrEqual(3);
      }
    });
  }
});

describe('edge cases never throw', () => {
  const cases: unknown[] = [
    undefined, null, {}, { headline: '' }, { headline: '   ', body: '\n\n' },
    { headline: 42, body: null }, { body: 'x'.repeat(500000) }, { headline: '日本語のヘッドライン', cta: '今すぐ試す' },
    { body: '- \n- \n-' },
  ];
  for (const c of cases) {
    it(JSON.stringify(c)?.slice(0, 40) ?? 'undefined', () => {
      const t = analyze(c as never);
      expect(t.diagnostics).toHaveLength(4);
      expect(Number.isFinite(t.score)).toBe(true);
      expect(t.score).toBeGreaterThanOrEqual(0);
      expect(t.score).toBeLessThanOrEqual(100);
    });
  }
  it('empty input fails', () => expect(analyze({}).status).toBe('fail'));
});

describe('diagnostics', () => {
  it('flags long headline', () => {
    const h = Array(25).fill('word').join(' ');
    const d = analyze({ headline: h }).diagnostics[0];
    expect(d.callouts.some((c) => /25 words/.test(c.text))).toBe(true);
  });
  it('flags sprawl with line number', () => {
    const d = analyze(PRESETS[0].input).diagnostics[1];
    expect(d.callouts[0].text).toMatch(/Sprawl/);
    expect(d.callouts[0].line).toBe(1);
  });
  it('ranks CTAs', () => {
    const s = (cta: string) => analyze({ cta }).diagnostics[3].score;
    expect(s('Run free scan')).toBeGreaterThan(s('Learn more'));
    expect(s('Learn more')).toBeGreaterThan(s('Book an enterprise demo'));
    expect(s('')).toBe(0);
  });
  it('zero proof fails', () => {
    expect(analyze({ body: 'We are great.' }).diagnostics[2].status).toBe('fail');
  });
});

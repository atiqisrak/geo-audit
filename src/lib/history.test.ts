import { describe, expect, it } from 'vitest';
import { analyze } from './analyzer';
import {
  MAX_RUNS,
  addRun,
  compareToCurrent,
  makeRun,
  parseHistory,
  persistHistory,
  removeRun,
  runState,
  serializeHistory,
  type Run,
} from './history';
import { PRESETS } from './presets';
import { DEFAULT_STATE, type ShareState } from './url-state';

function stateOf(i: number): ShareState {
  return { ...PRESETS[i].state };
}
const audit = (s: ShareState) =>
  analyze({ content: s.content, robotsTxt: s.robotsTxt || undefined, llmsTxt: s.llmsTxt || undefined, url: s.url });

describe('run history', () => {
  it('round-trips a run through storage and restores the exact input', () => {
    const s = stateOf(1);
    const run = makeRun(s, audit(s), 1000, 'a');
    const back = parseHistory(serializeHistory([run]));
    expect(back).toEqual([run]);
    expect(runState(back[0])).toEqual(s);
    expect(run.total).toBe(audit(s).total);
  });

  it('never throws on garbage and skips bad entries', () => {
    expect(parseHistory(null)).toEqual([]);
    expect(parseHistory('not json')).toEqual([]);
    expect(parseHistory('{"v":2,"runs":[]}')).toEqual([]);
    expect(parseHistory('{"v":1,"runs":"x"}')).toEqual([]);
    const good = makeRun(stateOf(0), audit(stateOf(0)), 5, 'ok');
    const raw = JSON.stringify({ v: 1, runs: [null, 7, { id: 1 }, { ...good, total: 'NaN' }, good] });
    expect(parseHistory(raw).map((r) => r.id)).toEqual(['ok']);
  });

  it('clamps out-of-range totals and orders newest first', () => {
    const a = makeRun(stateOf(0), audit(stateOf(0)), 1, 'a');
    const b = makeRun(stateOf(1), audit(stateOf(1)), 2, 'b');
    const raw = JSON.stringify({ v: 1, runs: [a, { ...b, total: 999 }] });
    const runs = parseHistory(raw);
    expect(runs.map((r) => r.id)).toEqual(['b', 'a']);
    expect(runs[0].total).toBe(100);
  });

  it('caps at MAX_RUNS, drops the oldest, and de-duplicates an unchanged re-save', () => {
    let list: Run[] = [];
    for (let i = 0; i < MAX_RUNS + 5; i++) {
      const s = { ...stateOf(0), content: stateOf(0).content + ` v${i}` };
      list = addRun(list, makeRun(s, audit(s), i, `r${i}`));
    }
    expect(list).toHaveLength(MAX_RUNS);
    expect(list[0].id).toBe(`r${MAX_RUNS + 4}`);
    const s = stateOf(1);
    const once = addRun([], makeRun(s, audit(s), 1, 'x'));
    expect(addRun(once, makeRun(s, audit(s), 2, 'y')).map((r) => r.id)).toEqual(['y']);
  });

  it('removes a run by id', () => {
    const a = makeRun(stateOf(0), audit(stateOf(0)), 1, 'a');
    const b = makeRun(stateOf(1), audit(stateOf(1)), 2, 'b');
    expect(removeRun([b, a], 'a').map((r) => r.id)).toEqual(['b']);
  });

  it('compares a saved run with the current result (positive = improved)', () => {
    const old = makeRun(stateOf(0), audit(stateOf(0)), 1, 'a');
    const cmp = compareToCurrent(old, audit(stateOf(1)));
    expect(cmp.total).toBe(audit(stateOf(1)).total - old.total);
    expect(cmp.total).toBeGreaterThan(0);
    expect(cmp.categories.map((c) => c.id)).toEqual(['proof', 'entity', 'extract', 'crawler']);
    const skipped = compareToCurrent(makeRun(stateOf(2), audit(stateOf(2)), 1, 'm'), audit(stateOf(2)));
    expect(skipped.categories.find((c) => c.id === 'crawler')?.delta).toBeNull();
  });

  it('labels untitled content from its first words and handles empty input', () => {
    const s = { ...DEFAULT_STATE, content: 'Plain copy about our product and what it does for teams' };
    expect(makeRun(s, audit(s), 1, 'a').label).toMatch(/^Plain copy about our product/);
    expect(makeRun(DEFAULT_STATE, audit(DEFAULT_STATE), 1, 'e').label).toBe('Untitled run');
  });

  it('drops the oldest runs when storage is full instead of throwing', () => {
    const runs = [3, 2, 1].map((n) => makeRun(stateOf(0), audit(stateOf(0)), n, `r${n}`));
    let calls = 0;
    const full = {
      setItem() {
        if (++calls <= 2) throw new Error('QuotaExceededError');
      },
    };
    expect(persistHistory(full, runs).map((r) => r.id)).toEqual(['r3']);
    const dead = {
      setItem() {
        throw new Error('blocked');
      },
    };
    expect(persistHistory(dead, runs)).toEqual([]);
  });

  it('never stores BYOK material', () => {
    const s = stateOf(1);
    expect(serializeHistory([makeRun(s, audit(s), 1, 'a')])).not.toMatch(/byok|apiKey|sk-/i);
  });
});

import { describe, expect, it } from 'vitest';
import { PRESETS } from './presets';
import { DEFAULT_INPUT } from './types';
import { decodeState, encodeState } from './url-state';

describe('url-state', () => {
  it('round-trips', () => {
    const i = PRESETS[1].input;
    expect(decodeState(encodeState(i))).toEqual(i);
  });
  it('falls back to defaults on garbage', () => {
    for (const h of [undefined, null, '', '#s=', '#s=@@@@', '#x=abc', '#s=' + 'a'.repeat(70000)]) {
      expect(decodeState(h)).toEqual(DEFAULT_INPUT);
    }
  });
  it('rejects wrong schema', () => {
    expect(decodeState('#s=' + 'N4IgdghgtgpiBcIA')).toEqual(DEFAULT_INPUT);
  });
});

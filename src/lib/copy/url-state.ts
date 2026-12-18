import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { sanitize } from './engine';
import { DEFAULT_INPUT, type TeardownInput } from './types';

const PREFIX = '#s=';
const MAX_HASH = 60000;

export function encodeState(input: TeardownInput): string {
  return PREFIX + compressToEncodedURIComponent(JSON.stringify(sanitize(input)));
}

/** Never throws: any failure returns defaults. */
export function decodeState(hash: string | null | undefined): TeardownInput {
  try {
    if (!hash || !hash.startsWith(PREFIX) || hash.length > MAX_HASH) return { ...DEFAULT_INPUT };
    const json = decompressFromEncodedURIComponent(hash.slice(PREFIX.length));
    if (!json) return { ...DEFAULT_INPUT };
    const obj: unknown = JSON.parse(json);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { ...DEFAULT_INPUT };
    return sanitize(obj as Partial<TeardownInput>);
  } catch {
    return { ...DEFAULT_INPUT };
  }
}

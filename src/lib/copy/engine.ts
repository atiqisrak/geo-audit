import { buyerTest, ctaFriction, proofToClaim, wedgeDetector } from './diagnostics';
import { clamp, statusOf } from './text';
import { MAX_FIELD_CHARS, type Teardown, type TeardownInput } from './types';

const str = (v: unknown): string => (typeof v === 'string' ? v.slice(0, MAX_FIELD_CHARS) : '');

export function sanitize(input: Partial<TeardownInput> | null | undefined): TeardownInput {
  const i = input ?? {};
  return { headline: str(i.headline), subheadline: str(i.subheadline), cta: str(i.cta), body: str(i.body) };
}

/** Pure, never throws. Empty input yields a failing teardown. */
export function analyze(raw: Partial<TeardownInput> | null | undefined): Teardown {
  const i = sanitize(raw);
  const diagnostics = [buyerTest(i), wedgeDetector(i), proofToClaim(i), ctaFriction(i)];
  const score = Math.round(clamp(diagnostics.reduce((n, d) => n + d.score, 0) / diagnostics.length));
  const fails = diagnostics.filter((d) => d.status === 'fail').length;
  const status = fails >= 2 ? 'fail' : statusOf(score);
  return { diagnostics, score, status };
}

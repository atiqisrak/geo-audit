import { sentences, wordCount } from './text';
import type { CategoryResult, Check, Finding, ParsedDoc } from './types';

export const MAX_PROOF = 30;
/** Proof signals per 200 words that earn full density marks. */
const TARGET_DENSITY = 5;
const FLUFF_PENALTY = 2;
const FLUFF_PENALTY_CAP = 10;

export const FLUFF_RE =
  /\b(revolutionary|world[- ]class|cutting[- ]edge|seamless(?:ly)?|synerg(?:y|ies)|next[- ]gen(?:eration)?)\b/i;

/** Quantified claims: currency, percentages, multipliers, time deltas, plain figures (not bare years). */
const QUANT_RES: RegExp[] = [
  /[$€£]\s?\d[\d,]*(?:\.\d+)?\s?(?:[kKmMbB]\b|million|billion|thousand)?/g,
  /\d[\d,]*(?:\.\d+)?\s?%/g,
  /\b\d+(?:\.\d+)?\s?[x×](?![a-z])/gi,
  /\b\d[\d,]*(?:\.\d+)?\s?(?:ms|secs?|seconds?|mins?|minutes?|hrs?|hours?|days?|weeks?|months?|years?)\b/gi,
  /\b(?!(?:19|20)\d{2}\b)\d{2,}[\d,]*(?:\.\d+)?\+?\b/g,
  /\b\d+(?:\.\d+)?[kKmMbB]\+?\b/g,
];

const BENCHMARK_RE =
  /\b(benchmark(?:ed|s)?|p9[59]|uptime|SLA|SOC ?2|ISO ?\d{4,5}|GDPR|HIPAA|case stud(?:y|ies)|according to|peer-reviewed|independent(?:ly)? (?:audit|test)\w*)\b/i;

const NAMED_RE =
  /\b(?:customers?|clients?|teams?|companies|brands)\s+(?:like|such as|including)\s+[A-Z][\w&.-]+|\bcase stud(?:y|ies)\b[^.]{0,40}\b[A-Z][a-z]+|\b(?:at|with|for)\s+[A-Z][A-Za-z0-9&-]{2,}(?:\s+[A-Z][A-Za-z0-9&-]+)?\s*,?\s+(?:cut|reduced|saved|increased|grew|improved|lowered)\b/;

export function quantCount(s: string): number {
  let n = 0;
  const seen: [number, number][] = [];
  for (const re of QUANT_RES) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(s))) {
      const span: [number, number] = [m.index, m.index + m[0].length];
      if (m[0].length === 0) {
        re.lastIndex++;
        continue;
      }
      // Count each region of text once, even when several patterns hit it ("40%", "3 hrs").
      if (!seen.some(([a, b]) => span[0] < b && span[1] > a)) {
        seen.push(span);
        n++;
      }
    }
  }
  return n;
}

export function hasQuant(s: string): boolean {
  return quantCount(s) > 0;
}

function signals(sentence: string): number {
  return Math.min(quantCount(sentence), 3) + (BENCHMARK_RE.test(sentence) ? 1 : 0) + (NAMED_RE.test(sentence) ? 1 : 0);
}

export function scoreProof(doc: ParsedDoc): CategoryResult {
  const words = wordCount(doc.text);

  let total = 0;
  const proof: { sentence: string; n: number; i: number }[] = [];
  const fluff: Finding[] = [];
  let i = 0;
  for (const block of doc.blocks) {
    // Table cells count toward proof density but are not prose, so they are never quoted back.
    const quotable = block.type !== 'table';
    for (const s of sentences(block.text)) {
      const n = signals(s);
      total += n;
      if (quotable && n > 0) proof.push({ sentence: s, n, i });
      if (quotable && FLUFF_RE.test(s) && !hasQuant(s)) fluff.push({ kind: 'fluff', sentence: s });
      i++;
    }
  }

  const density = words === 0 ? 0 : total / (Math.max(words, 200) / 200);
  const base = Math.round(MAX_PROOF * Math.min(1, density / TARGET_DENSITY));
  const penalty = Math.min(FLUFF_PENALTY_CAP, fluff.length * FLUFF_PENALTY);
  const score = Math.max(0, Math.min(MAX_PROOF, base - penalty));

  const checks: Check[] = [
    {
      id: 'proof-density',
      label: 'Proof signals per 200 words',
      points: base,
      max: MAX_PROOF,
      passed: density >= TARGET_DENSITY,
      detail: `${density.toFixed(1)} per 200 words (target ${TARGET_DENSITY}+)`,
    },
    {
      id: 'fluff',
      label: 'Unbacked superlatives',
      points: penalty ? -penalty : 0,
      max: 0,
      passed: fluff.length === 0,
      detail: fluff.length ? `${fluff.length} fluff sentence(s) with no number attached` : 'None found',
    },
  ];

  const best = [...proof]
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, 10)
    .sort((a, b) => a.i - b.i)
    .map<Finding>((p) => ({ kind: 'proof', sentence: p.sentence }));

  return {
    id: 'proof',
    label: 'Proof density vs. fluff',
    score,
    max: MAX_PROOF,
    checks,
    findings: [...fluff.slice(0, 20), ...best],
  };
}

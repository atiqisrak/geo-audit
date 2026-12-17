import { firstWords, sentences } from './text';
import { hasQuant } from './proof';
import type { CategoryResult, Check, JsonLdNode, ParsedDoc } from './types';

export const MAX_ENTITY = 25;
export const ENTITY_TYPES = ['Organization', 'Person', 'SoftwareApplication', 'Product', 'FAQPage'];

function typesOf(node: JsonLdNode): string[] {
  const t = node['@type'];
  return (Array.isArray(t) ? t : [t]).filter((x): x is string => typeof x === 'string');
}

function filled(v: unknown): boolean {
  if (Array.isArray(v)) return v.some(filled);
  if (typeof v === 'string') return v.trim().length > 0;
  return v !== null && v !== undefined && typeof v === 'object' && Object.keys(v as object).length > 0;
}

const IS_A_RE = /\b[A-Z][\w.&-]*(?:\s+[\w.&-]+){0,3}\s+(?:is|are)\s+(?:an?|the)\s+([^.!?\n]{3,160})/;

/** Entity anchor: "X is a [category] for [audience] that [measurable outcome]" in the lead copy. */
export function anchorScore(doc: ParsedDoc): { category: boolean; audience: boolean; outcome: boolean; sentence?: string } {
  const lead: string[] = [];
  let seenH1 = false;
  for (const b of doc.blocks) {
    if (b.type === 'table') continue;
    if (b.type === 'heading' && b.level === 1) seenH1 = true;
    lead.push(b.text);
    if (seenH1 && lead.length > 12) break;
  }
  const leadText = firstWords(lead.join('\n'), 150);
  let best = { category: false, audience: false, outcome: false, sentence: undefined as string | undefined };
  let bestN = -1;
  for (const s of sentences(leadText)) {
    const m = IS_A_RE.exec(s);
    if (!m) continue;
    const clause = m[1];
    const forIdx = clause.search(/\bfor\s+\S/i);
    const thatIdx = clause.search(/\b(?:that|which)\s+\S/i);
    const cand = {
      category: true,
      audience: forIdx >= 0,
      outcome: thatIdx >= 0 && hasQuant(clause.slice(thatIdx)),
      sentence: s,
    };
    const n = Number(cand.audience) + Number(cand.outcome);
    if (n > bestN) {
      best = cand;
      bestN = n;
    }
  }
  return best;
}

export function scoreEntity(doc: ParsedDoc): CategoryResult {
  const checks: Check[] = [];
  const isHtml = doc.kind === 'html';
  const typed = doc.jsonLd.filter((n) => typesOf(n).some((t) => ENTITY_TYPES.includes(t)));
  const any = (key: string) => typed.some((n) => filled(n[key]));

  if (isHtml) {
    const valid = doc.jsonLd.length > 0 && doc.jsonLdInvalid === 0;
    checks.push({
      id: 'ld-valid',
      label: 'Valid JSON-LD block',
      points: valid ? 3 : 0,
      max: 3,
      passed: valid,
      detail: doc.jsonLdInvalid
        ? `${doc.jsonLdInvalid} block(s) failed to parse`
        : doc.jsonLd.length
          ? `${doc.jsonLd.length} node(s)`
          : 'No application/ld+json found',
    });
    checks.push({
      id: 'ld-type',
      label: `Entity @type (${ENTITY_TYPES.join(', ')})`,
      points: typed.length ? 4 : 0,
      max: 4,
      passed: typed.length > 0,
      detail: typed.length ? [...new Set(typed.flatMap(typesOf))].join(', ') : 'No recognised entity type',
    });
    for (const [key, pts] of [['name', 2], ['description', 2], ['url', 2], ['sameAs', 2]] as const) {
      const ok = any(key);
      checks.push({ id: `ld-${key}`, label: `JSON-LD "${key}"`, points: ok ? pts : 0, max: pts, passed: ok });
    }
  } else {
    // Markdown / plain copy cannot carry JSON-LD: leave those checks out and rescale below.
    checks.push({
      id: 'ld-skip',
      label: 'JSON-LD structured data',
      points: 0,
      max: 15,
      passed: null,
      detail: 'Not checked: paste the page HTML to validate JSON-LD',
    });
  }

  const a = anchorScore(doc);
  checks.push({
    id: 'anchor-category',
    label: 'Lead states what it is ("X is a [category]...")',
    points: a.category ? 4 : 0,
    max: 4,
    passed: a.category,
    detail: a.sentence,
  });
  checks.push({ id: 'anchor-audience', label: 'Names the audience ("... for [audience]")', points: a.audience ? 3 : 0, max: 3, passed: a.audience });
  checks.push({
    id: 'anchor-outcome',
    label: 'States a measurable outcome ("... that [outcome with a number]")',
    points: a.outcome ? 3 : 0,
    max: 3,
    passed: a.outcome,
  });

  const available = checks.reduce((n, c) => (c.passed === null ? n : n + c.max), 0);
  const earned = checks.reduce((n, c) => n + c.points, 0);
  const score = available === 0 ? 0 : Math.round((earned / available) * MAX_ENTITY);
  return { id: 'entity', label: 'Entity & schema clarity', score, max: MAX_ENTITY, checks, findings: [] };
}

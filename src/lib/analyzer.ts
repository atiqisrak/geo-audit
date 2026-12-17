import { scoreCrawler } from './crawler';
import { scoreEntity } from './entity';
import { findQaPairs, scoreExtract } from './extract';
import { docWordCount, parseDocument } from './html';
import { scoreProof } from './proof';
import type { AuditInput, AuditResult } from './types';

export type * from './types';
export { generateChecklist, generateJsonLd, generateLlmsTxt } from './generators';
export { botAllowed, AI_BOTS } from './crawler';

/**
 * Run the full deterministic audit. Pure and total: never throws, same output for the same input
 * in the browser and in Node.
 */
export function analyze(input: AuditInput): AuditResult {
  const content = typeof input?.content === 'string' ? input.content : '';
  const doc = parseDocument(content);
  const categories = [
    scoreProof(doc),
    scoreEntity(doc),
    scoreExtract(doc),
    scoreCrawler(doc, input?.robotsTxt, input?.llmsTxt),
  ];

  // Categories with nothing checkable (e.g. crawler on pasted copy with no robots.txt) are left out
  // and the rest are rescaled to 100, so unavailable signals never read as failures.
  const live = categories.filter((c) => !c.skipped);
  const earned = live.reduce((n, c) => n + c.score, 0);
  const possible = live.reduce((n, c) => n + c.max, 0);
  const total = possible === 0 ? 0 : Math.round((earned / possible) * 100);

  return {
    total,
    max: 100,
    kind: doc.kind,
    wordCount: docWordCount(doc),
    categories,
    doc: {
      title: doc.title,
      description: doc.description,
      canonical: doc.canonical,
      headings: doc.blocks.flatMap((b) => (b.type === 'heading' ? [{ level: b.level, text: b.text }] : [])),
      faq: findQaPairs(doc),
    },
  };
}

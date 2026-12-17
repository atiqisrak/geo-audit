import { wordCount } from './text';
import type { CategoryResult, Check, ParsedDoc, QaPair } from './types';

export const MAX_EXTRACT = 25;
const ANSWER_MIN = 30;
const ANSWER_MAX = 75;

const QUESTION_START = /^(what|how|why|when|who|which|where|can|could|does|do|is|are|should|will|would|did)\b/i;

export function isQuestion(text: string): boolean {
  const t = text.trim();
  return t.endsWith('?') || QUESTION_START.test(t);
}

/** H2/H3 headings phrased as buyer questions, paired with the first paragraph that follows. */
export function findQaPairs(doc: ParsedDoc): QaPair[] {
  const pairs: QaPair[] = [];
  const { blocks } = doc;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type !== 'heading' || (b.level !== 2 && b.level !== 3) || !isQuestion(b.text)) continue;
    const next = blocks[i + 1];
    const answer = next && next.type === 'para' ? next.text : '';
    const n = wordCount(answer);
    pairs.push({ question: b.text, answer, answerWords: n, concise: n >= ANSWER_MIN && n <= ANSWER_MAX });
  }
  return pairs;
}

export function scoreExtract(doc: ParsedDoc): CategoryResult {
  const pairs = findQaPairs(doc);
  const concise = pairs.filter((p) => p.concise).length;
  const loose = pairs.length - concise;
  const qaPts = Math.min(15, concise * 3 + loose);

  const faqHeading = doc.blocks.some((b) => b.type === 'heading' && /\bfaqs?\b|frequently asked/i.test(b.text));
  const faqSchema = doc.jsonLd.some((n) => {
    const t = n['@type'];
    return t === 'FAQPage' || (Array.isArray(t) && t.includes('FAQPage'));
  });
  const faq = faqHeading || faqSchema;
  const table = doc.blocks.some((b) => b.type === 'table' && b.comparison);

  const checks: Check[] = [
    {
      id: 'qa-pairs',
      label: `Question headings with ${ANSWER_MIN}-${ANSWER_MAX} word direct answers`,
      points: qaPts,
      max: 15,
      passed: concise >= 5,
      detail: pairs.length
        ? `${concise} concise, ${loose} off-length (of ${pairs.length}); 5 concise answers earn full marks`
        : 'No question-phrased H2/H3 headings found',
    },
    {
      id: 'faq',
      label: 'FAQ section or FAQPage schema',
      points: faq ? 5 : 0,
      max: 5,
      passed: faq,
      detail: faqSchema ? 'FAQPage JSON-LD present' : faqHeading ? 'FAQ heading present' : undefined,
    },
    { id: 'table', label: 'Comparison table', points: table ? 5 : 0, max: 5, passed: table },
  ];
  const score = checks.reduce((n, c) => n + c.points, 0);
  return { id: 'extract', label: 'Answer extractability', score, max: MAX_EXTRACT, checks, findings: [] };
}

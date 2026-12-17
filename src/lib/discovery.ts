import type { AuditResult } from './types';

/** Entity summary handed to an LLM: only what the page itself states. */
export function entitySummary(r: AuditResult): string {
  const h1 = r.doc.headings.find((h) => h.level === 1)?.text;
  const parts = [
    r.doc.title && `Title: ${r.doc.title}`,
    h1 && `Headline: ${h1}`,
    r.doc.description && `Description: ${r.doc.description}`,
    r.doc.headings.length > 1 &&
      `Sections: ${r.doc.headings
        .filter((h) => h.level > 1)
        .slice(0, 8)
        .map((h) => h.text)
        .join(' | ')}`,
  ].filter(Boolean);
  return parts.join('\n') || '(no entity details detected)';
}

/** Three synthetic buyer-discovery prompts: does an AI assistant surface this entity? */
export function buildDiscoveryPrompts(r: AuditResult): string[] {
  const summary = entitySummary(r);
  const ctx = `Here is a summary of one product page:\n${summary}\n\n`;
  return [
    `${ctx}A buyer asks an AI assistant: "What are the best tools for the problem this page solves?" In 3 bullet points, say whether this product would be recommended and the exact facts you would cite. If the page gives you nothing concrete to cite, say so.`,
    `${ctx}A buyer asks: "Who is this product for, and what measurable result does it deliver?" Answer in 2 sentences using only facts stated above, and list what is missing.`,
    `${ctx}A buyer asks: "How does this compare with alternatives, and is it worth trusting?" List the evidence above you would quote, and the evidence you wish existed.`,
  ];
}

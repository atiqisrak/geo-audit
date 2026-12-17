import type { AuditResult } from './types';

const PLACEHOLDER_URL = 'https://example.com/';

function siteUrl(url?: string): string {
  try {
    return url ? new URL(url).origin + '/' : PLACEHOLDER_URL;
  } catch {
    return PLACEHOLDER_URL;
  }
}

function name(r: AuditResult): string {
  const raw = r.doc.title ?? r.doc.headings.find((h) => h.level === 1)?.text ?? 'Your Site';
  return raw.split(/\s[|–—-]\s/)[0].trim() || 'Your Site';
}

function summary(r: AuditResult): string {
  return r.doc.description ?? 'One-sentence description of what you are, who it is for, and the measurable outcome.';
}

export function generateLlmsTxt(r: AuditResult, url?: string): string {
  const base = siteUrl(url);
  const sections = r.doc.headings.filter((h) => h.level === 2 || h.level === 3).slice(0, 8);
  const lines = [`# ${name(r)}`, '', `> ${summary(r)}`, ''];
  if (sections.length) {
    lines.push('## Key pages', '');
    for (const h of sections) lines.push(`- [${h.text}](${base}): Replace with the page URL and a one-line description.`);
  } else {
    lines.push('## Key pages', '', `- [Home](${base}): What the site offers and who it is for.`);
  }
  return lines.join('\n') + '\n';
}

export function generateJsonLd(r: AuditResult, url?: string): string {
  const base = siteUrl(url);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      name: name(r),
      description: summary(r),
      url: base,
      sameAs: ['https://github.com/your-org', 'https://www.linkedin.com/company/your-org'],
    },
  ];
  const faq = r.doc.faq.filter((q) => q.answer);
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((q) => ({
        '@type': 'Question',
        name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.answer },
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

export function generateChecklist(r: AuditResult): string {
  const out = [`# GEO-AUDIT fix checklist`, '', `**Score: ${r.total}/100**`, ''];
  for (const c of r.categories) {
    out.push(`## ${c.label} (${c.score}/${c.max})`, '');
    if (c.skipped) out.push('_Not checked: supply the missing inputs (page HTML, robots.txt, llms.txt)._', '');
    for (const k of c.checks) {
      const box = k.passed === null ? '[-]' : k.passed ? '[x]' : '[ ]';
      out.push(`- ${box} ${k.label}${k.detail ? `: ${k.detail}` : ''}`);
    }
    const fluff = c.findings.filter((f) => f.kind === 'fluff');
    if (fluff.length) {
      out.push('', '**Rewrite these with a number or a named proof point:**', '');
      for (const f of fluff) out.push(`- "${f.sentence}"`);
    }
    out.push('');
  }
  return out.join('\n');
}

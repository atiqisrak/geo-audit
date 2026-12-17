import { collapse, decodeEntities, wordCount } from './text';
import type { Block, InputKind, JsonLdNode, ParsedDoc } from './types';

export function detectKind(src: string): InputKind {
  if (/<(?:!doctype|html|head|body|title|meta|script|h[1-6]|p|div|section|article|main|table|ul|ol|a)\b/i.test(src)) {
    return 'html';
  }
  if (/^\s{0,3}#{1,6}\s+\S/m.test(src) || /^\s*\|.+\|\s*$/m.test(src) || /\[[^\]]+\]\([^)]+\)/.test(src)) {
    return 'markdown';
  }
  return 'text';
}

function attrs(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /([a-zA-Z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tag))) out[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}

function flattenLd(value: unknown, into: JsonLdNode[]): void {
  if (Array.isArray(value)) {
    for (const v of value) flattenLd(v, into);
  } else if (value && typeof value === 'object') {
    const obj = value as JsonLdNode;
    into.push(obj);
    if (Array.isArray(obj['@graph'])) flattenLd(obj['@graph'], into);
  }
}

function extractJsonLd(src: string): { nodes: JsonLdNode[]; invalid: number } {
  const nodes: JsonLdNode[] = [];
  let invalid = 0;
  const re = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    try {
      flattenLd(JSON.parse(m[1]), nodes);
    } catch {
      invalid++;
    }
  }
  return { nodes, invalid };
}

const H = '\u0001';
const T = '\u0002';

function htmlBlocks(src: string): Block[] {
  let body = src
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg|head)\b[\s\S]*?<\/\1>/gi, ' ');
  body = body.replace(/<table\b[\s\S]*?<\/table>/gi, (t) => {
    const rows = (t.match(/<tr\b/gi) ?? []).length;
    const cells = (t.match(/<t[dh]\b/gi) ?? []).length;
    // Collapse newlines too: the marker must stay on one line or later rows would escape as paragraphs.
    const txt = t.replace(/<\/tr>/gi, ' ; ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    return `\n${T}${rows >= 2 && cells >= 4 ? 'C' : 'T'}${txt}\n`;
  });
  body = body.replace(
    /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi,
    (_m, l: string, t: string) => `\n${H}${l}${t.replace(/<[^>]+>/g, ' ')}\n`,
  );
  body = body.replace(
    /<\/?(?:p|div|li|ul|ol|br|section|article|header|footer|main|aside|nav|tr|dt|dd|dl|blockquote|details|summary|figure|figcaption|form|pre)\b[^>]*>/gi,
    '\n',
  );
  body = decodeEntities(body.replace(/<[^>]+>/g, ' '));

  const blocks: Block[] = [];
  for (const raw of body.split('\n')) {
    const line = collapse(raw);
    if (!line) continue;
    if (line.startsWith(H)) {
      const text = collapse(line.slice(2));
      if (text) blocks.push({ type: 'heading', level: Number(line[1]), text });
    } else if (line.startsWith(T)) {
      blocks.push({ type: 'table', text: collapse(line.slice(2)), comparison: line[1] === 'C' });
    } else {
      blocks.push({ type: 'para', text: line });
    }
  }
  return blocks;
}

function cleanMd(s: string): string {
  return collapse(
    s
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/(\*\*|__|`|~~)/g, '')
      .replace(/^>\s?/, '')
      .replace(/^\s*(?:[-*+]|\d+[.)])\s+/, ''),
  );
}

/** Markdown and plain copy: a short standalone line ending in "?" counts as an H3-level question. */
function textBlocks(src: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let table: string[] = [];

  const flushPara = () => {
    if (!para.length) return;
    const text = collapse(para.join(' '));
    para = [];
    if (!text) return;
    if (text.endsWith('?') && text.split(' ').length <= 18) blocks.push({ type: 'heading', level: 3, text });
    else blocks.push({ type: 'para', text });
  };
  const flushTable = () => {
    if (!table.length) return;
    const hasSep = table.some((l) => /^\s*\|?\s*:?-{3,}/.test(l));
    blocks.push({
      type: 'table',
      text: collapse(table.filter((l) => !/^\s*\|?\s*:?-{3,}/.test(l)).join(' ; ').replace(/\|/g, ' ')),
      comparison: hasSep && table.length >= 3,
    });
    table = [];
  };

  for (const raw of src.split('\n')) {
    const line = raw.trimEnd();
    if (/^\s*\|.*\|\s*$/.test(line)) {
      flushPara();
      table.push(line);
      continue;
    }
    flushTable();
    const h = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (h) {
      flushPara();
      const text = cleanMd(h[2]);
      if (text) blocks.push({ type: 'heading', level: h[1].length, text });
    } else if (!line.trim()) {
      flushPara();
    } else if (/^\s*(?:[-*+]|\d+[.)])\s+/.test(line)) {
      flushPara();
      const text = cleanMd(line);
      if (text) blocks.push({ type: 'para', text });
    } else {
      para.push(cleanMd(line));
    }
  }
  flushPara();
  flushTable();
  return blocks;
}

export function parseDocument(src: string): ParsedDoc {
  const content = typeof src === 'string' ? src : '';
  const kind = detectKind(content);
  const ld = kind === 'html' ? extractJsonLd(content) : { nodes: [], invalid: 0 };

  let title: string | null = null;
  let description: string | null = null;
  let canonical: string | null = null;
  if (kind === 'html') {
    const t = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(content);
    if (t) title = collapse(decodeEntities(t[1].replace(/<[^>]+>/g, ' '))) || null;
    for (const tag of content.match(/<meta\b[^>]*>/gi) ?? []) {
      const a = attrs(tag);
      if (a.name?.toLowerCase() === 'description' && a.content !== undefined) description = collapse(a.content) || null;
    }
    for (const tag of content.match(/<link\b[^>]*>/gi) ?? []) {
      const a = attrs(tag);
      if (a.rel?.toLowerCase() === 'canonical' && a.href) canonical = a.href.trim() || null;
    }
  }

  const blocks = kind === 'html' ? htmlBlocks(content) : textBlocks(content);
  return {
    kind,
    title,
    description,
    canonical,
    blocks,
    text: blocks.map((b) => b.text).join('\n'),
    jsonLd: ld.nodes,
    jsonLdInvalid: ld.invalid,
  };
}

export function docWordCount(doc: ParsedDoc): number {
  return wordCount(doc.text);
}

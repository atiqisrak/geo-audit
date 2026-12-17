export type InputKind = 'html' | 'markdown' | 'text';

export type Block =
  | { type: 'heading'; level: number; text: string }
  | { type: 'para'; text: string }
  | { type: 'table'; text: string; comparison: boolean };

export interface JsonLdNode {
  [key: string]: unknown;
}

export interface ParsedDoc {
  kind: InputKind;
  title: string | null;
  description: string | null;
  canonical: string | null;
  blocks: Block[];
  /** Visible text, one block per line. */
  text: string;
  jsonLd: JsonLdNode[];
  jsonLdInvalid: number;
}

export interface AuditInput {
  /** Raw HTML, Markdown or plain copy. */
  content: string;
  /** Raw robots.txt body; null/undefined = not checked. */
  robotsTxt?: string | null;
  /** Raw llms.txt body; null = checked and missing; undefined = not checked. */
  llmsTxt?: string | null;
  url?: string;
}

export type CategoryId = 'proof' | 'entity' | 'extract' | 'crawler';

export interface Check {
  id: string;
  label: string;
  /** Points earned (negative for penalties). */
  points: number;
  max: number;
  /** null = not checked (input did not include this signal). */
  passed: boolean | null;
  detail?: string;
}

export interface Finding {
  kind: 'fluff' | 'proof';
  sentence: string;
}

export interface CategoryResult {
  id: CategoryId;
  label: string;
  score: number;
  max: number;
  checks: Check[];
  findings: Finding[];
  /** True when no check in this category could run on the supplied input; excluded from the total. */
  skipped?: boolean;
}

export interface QaPair {
  question: string;
  answer: string;
  answerWords: number;
  concise: boolean;
}

export interface AuditResult {
  total: number;
  max: 100;
  kind: InputKind;
  wordCount: number;
  categories: CategoryResult[];
  doc: {
    title: string | null;
    description: string | null;
    canonical: string | null;
    headings: { level: number; text: string }[];
    faq: QaPair[];
  };
}

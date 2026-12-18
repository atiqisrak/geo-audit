export interface TeardownInput {
  headline: string;
  subheadline: string;
  cta: string;
  body: string;
}

export type Status = 'pass' | 'warn' | 'fail';
export type Field = 'headline' | 'subheadline' | 'cta' | 'body';
export type DiagnosticId = 'buyer' | 'wedge' | 'proof' | 'cta';

export interface Callout {
  field: Field;
  line?: number; // 1-based line within `body`
  text: string;
}

export interface Diagnostic {
  id: DiagnosticId;
  title: string;
  status: Status;
  score: number; // 0-100
  callouts: Callout[];
}

export interface Teardown {
  diagnostics: Diagnostic[];
  score: number;
  status: Status;
}

export const MAX_FIELD_CHARS = 20000;

export const DEFAULT_INPUT: TeardownInput = {
  headline: '',
  subheadline: '',
  cta: '',
  body: '',
};

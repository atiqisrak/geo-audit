import { decodeState, encodeState, type ShareState } from './url-state';
import type { AuditResult, CategoryId } from './types';

/** Bump when the scoring rubric changes so old runs can be labelled. */
export const RUBRIC_VERSION = 1;
export const MAX_RUNS = 20;
export const HISTORY_KEY = 'geo-audit:history';

export interface RunCategory {
  id: CategoryId;
  label: string;
  score: number;
  max: number;
  skipped: boolean;
}

export interface Run {
  id: string;
  at: number;
  label: string;
  total: number;
  rubric: number;
  categories: RunCategory[];
  /** lz-string payload of the input (same format as the share hash, without "s="). */
  input: string;
}

export interface CategoryDelta {
  id: CategoryId;
  label: string;
  from: number | null;
  to: number | null;
  delta: number | null;
}

export interface RunComparison {
  total: number;
  categories: CategoryDelta[];
}

function runLabel(state: ShareState, result: AuditResult): string {
  const raw =
    result.doc.title ||
    state.url.replace(/^https?:\/\//i, '').replace(/\/$/, '') ||
    result.doc.headings[0]?.text ||
    state.content.trim().split(/\s+/).slice(0, 6).join(' ');
  const clean = raw.replace(/\s+/g, ' ').trim();
  return clean.length > 60 ? clean.slice(0, 57) + '...' : clean || 'Untitled run';
}

/** Builds a snapshot. `now` and `id` are injectable so tests stay deterministic. */
export function makeRun(state: ShareState, result: AuditResult, now: number, id?: string): Run {
  return {
    id: id ?? `${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    at: now,
    label: runLabel(state, result),
    total: result.total,
    rubric: RUBRIC_VERSION,
    categories: result.categories.map((c) => ({
      id: c.id,
      label: c.label,
      score: c.score,
      max: c.max,
      skipped: !!c.skipped,
    })),
    input: encodeState(state).slice(2),
  };
}

export function runState(run: Run): ShareState {
  return decodeState('s=' + run.input);
}

const IDS: CategoryId[] = ['proof', 'entity', 'extract', 'crawler'];

function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function parseRun(v: unknown): Run | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  const at = num(r.at);
  const total = num(r.total);
  if (at === null || total === null || typeof r.id !== 'string' || typeof r.input !== 'string') return null;
  const cats = Array.isArray(r.categories) ? r.categories : [];
  const categories: RunCategory[] = [];
  for (const c of cats) {
    const o = c as Record<string, unknown>;
    const score = num(o?.score);
    const max = num(o?.max);
    if (score === null || max === null || !IDS.includes(o.id as CategoryId)) continue;
    categories.push({
      id: o.id as CategoryId,
      label: typeof o.label === 'string' ? o.label.slice(0, 60) : String(o.id),
      score,
      max,
      skipped: o.skipped === true,
    });
  }
  return {
    id: r.id.slice(0, 40),
    at,
    label: typeof r.label === 'string' ? r.label.slice(0, 60) : 'Untitled run',
    total: Math.min(100, Math.max(0, total)),
    rubric: num(r.rubric) ?? 0,
    categories,
    input: r.input,
  };
}

/** Never throws: bad JSON, wrong shape or bad entries yield fewer runs, not a crash. */
export function parseHistory(raw: string | null): Run[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as { v?: unknown; runs?: unknown };
    if (!data || data.v !== 1 || !Array.isArray(data.runs)) return [];
    const runs: Run[] = [];
    for (const item of data.runs) {
      const run = parseRun(item);
      if (run) runs.push(run);
    }
    return runs.sort((a, b) => b.at - a.at).slice(0, MAX_RUNS);
  } catch {
    return [];
  }
}

export function serializeHistory(runs: Run[]): string {
  return JSON.stringify({ v: 1, runs: runs.slice(0, MAX_RUNS) });
}

/** Newest first, capped. An identical input + score as the newest run replaces it rather than duplicating. */
export function addRun(runs: Run[], run: Run): Run[] {
  const [newest, ...rest] = runs;
  const base = newest && newest.input === run.input && newest.total === run.total ? rest : runs;
  return [run, ...base].slice(0, MAX_RUNS);
}

export function removeRun(runs: Run[], id: string): Run[] {
  return runs.filter((r) => r.id !== id);
}

/** Compares a saved run against the current result (positive delta = improved). */
export function compareToCurrent(run: Run, current: AuditResult): RunComparison {
  const categories = current.categories.map((c): CategoryDelta => {
    const old = run.categories.find((o) => o.id === c.id);
    const from = old && !old.skipped ? old.score : null;
    const to = c.skipped ? null : c.score;
    return { id: c.id, label: c.label, from, to, delta: from !== null && to !== null ? to - from : null };
  });
  return { total: current.total - run.total, categories };
}

/** Writes the history; if storage is full, drops the oldest run and retries until it fits. */
export function persistHistory(
  storage: Pick<Storage, 'setItem'>,
  runs: Run[],
): Run[] {
  let list = runs;
  while (list.length > 0) {
    try {
      storage.setItem(HISTORY_KEY, serializeHistory(list));
      return list;
    } catch {
      list = list.slice(0, -1);
    }
  }
  try {
    storage.setItem(HISTORY_KEY, serializeHistory([]));
  } catch {
    /* storage unavailable */
  }
  return list;
}

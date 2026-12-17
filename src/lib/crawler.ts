import type { CategoryResult, Check, ParsedDoc } from './types';

export const MAX_CRAWLER = 20;
export const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'] as const;

interface Group {
  agents: string[];
  rules: { allow: boolean; path: string }[];
}

function parseRobots(src: string): Group[] {
  const groups: Group[] = [];
  let cur: Group | null = null;
  let lastWasAgent = false;
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === 'user-agent') {
      if (!cur || !lastWasAgent) {
        cur = { agents: [], rules: [] };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else if ((key === 'allow' || key === 'disallow') && cur) {
      lastWasAgent = false;
      if (val) cur.rules.push({ allow: key === 'allow', path: val });
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

/** Does this rule path match the site root "/"? */
function matchesRoot(path: string): boolean {
  return path === '/' || path === '/*' || path === '*' || path === '/$' || path === '/*$';
}

/** True when the bot may fetch "/" under robots.txt (longest match wins; Allow wins ties). */
export function botAllowed(robots: string, bot: string): boolean {
  const groups = parseRobots(robots);
  const name = bot.toLowerCase();
  let matching = groups.filter((g) => g.agents.includes(name));
  if (!matching.length) matching = groups.filter((g) => g.agents.includes('*'));
  let best: { allow: boolean; len: number } | null = null;
  for (const g of matching) {
    for (const r of g.rules) {
      if (!matchesRoot(r.path)) continue;
      const len = r.path.replace(/[*$]/g, '').length;
      if (!best || len > best.len || (len === best.len && r.allow)) best = { allow: r.allow, len };
    }
  }
  return best ? best.allow : true;
}

export function scoreCrawler(doc: ParsedDoc, robotsTxt?: string | null, llmsTxt?: string | null): CategoryResult {
  const checks: Check[] = [];
  const hasRobots = typeof robotsTxt === 'string' && robotsTxt.trim().length > 0;

  for (const bot of AI_BOTS) {
    if (!hasRobots) {
      checks.push({ id: `bot-${bot}`, label: `${bot} not blocked`, points: 0, max: 2, passed: null, detail: 'Not checked: no robots.txt supplied' });
    } else {
      const ok = botAllowed(robotsTxt as string, bot);
      checks.push({ id: `bot-${bot}`, label: `${bot} not blocked`, points: ok ? 2 : 0, max: 2, passed: ok, detail: ok ? undefined : 'robots.txt disallows "/"' });
    }
  }

  if (llmsTxt === undefined) {
    checks.push({ id: 'llms', label: '/llms.txt present', points: 0, max: 3, passed: null, detail: 'Not checked' });
  } else {
    const ok = typeof llmsTxt === 'string' && llmsTxt.trim().length > 0;
    checks.push({ id: 'llms', label: '/llms.txt present', points: ok ? 3 : 0, max: 3, passed: ok });
  }

  const html = doc.kind === 'html';
  const skip = 'Not checked: paste the page HTML';
  const canon = !!doc.canonical;
  checks.push({
    id: 'canonical',
    label: 'Canonical tag',
    points: html && canon ? 2 : 0,
    max: 2,
    passed: html ? canon : null,
    detail: html ? doc.canonical ?? 'Missing' : skip,
  });
  const tl = doc.title?.length ?? 0;
  const titleOk = tl >= 10 && tl <= 70;
  checks.push({
    id: 'title',
    label: 'Clean <title> (10-70 chars)',
    points: html && titleOk ? 2 : 0,
    max: 2,
    passed: html ? titleOk : null,
    detail: html ? (doc.title ? `${tl} chars` : 'Missing') : skip,
  });
  const dl = doc.description?.length ?? 0;
  const descOk = dl >= 50 && dl <= 160;
  checks.push({
    id: 'description',
    label: 'Meta description (50-160 chars)',
    points: html && descOk ? 3 : 0,
    max: 3,
    passed: html ? descOk : null,
    detail: html ? (doc.description ? `${dl} chars` : 'Missing') : skip,
  });

  const available = checks.reduce((n, c) => (c.passed === null ? n : n + c.max), 0);
  const earned = checks.reduce((n, c) => n + c.points, 0);
  const score = available === 0 ? 0 : Math.round((earned / available) * MAX_CRAWLER);
  return { id: 'crawler', label: 'AI crawler readiness', score, max: MAX_CRAWLER, checks, findings: [], skipped: available === 0 };
}

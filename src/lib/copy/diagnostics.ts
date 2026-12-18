import type { Callout, Diagnostic, TeardownInput } from './types';
import { BULLET, BUZZWORDS, clamp, contentWords, statusOf, words } from './text';

const finish = (id: Diagnostic['id'], title: string, score: number, callouts: Callout[]): Diagnostic => {
  const s = Math.round(clamp(score));
  return { id, title, status: statusOf(s), score: s, callouts };
};

const PASSIVE = /\b(?:is|are|was|were|be|been|being)\s+(?:\w+ed|built|made|done|given|known|seen|taken|written|run|driven|powered)\b/i;
const WHO = /\b(?:for|teams?|founders?|developers?|engineers?|managers?|marketers?|designers?|agencies|stores?|restaurants?|operators?|owners?|startups?|builders?|students?|analysts?|retailers?)\b/i;
const PROBLEM = /\b(?:stop|without|no more|tired|struggl\w*|pain|manual\w*|slow|miss\w*|lose|losing|lost|waste\w*|broken|fail\w*|leak\w*|bleed\w*|stockouts?|churn|guess\w*|spreadsheets?|drowning|stuck)\b/i;
const OUTCOME = /\d|\b(?:in (?:one|a|an)|instantly|faster|automatically|cut|reduce|save|ship|grade|score|find|catch|lint|check|scan|see|know|measure|generate|fix|turn)\b/i;

export function buyerTest(i: TeardownInput): Diagnostic {
  const c: Callout[] = [];
  const h = i.headline.trim();
  if (!h) return finish('buyer', '5-Second Buyer Test', 0, [{ field: 'headline', text: 'No headline. A buyer sees nothing in 5 seconds.' }]);
  let score = 100;
  const hw = words(h).length;
  if (hw > 18) {
    score -= 35;
    c.push({ field: 'headline', text: `Headline is ${hw} words; keep it at 18 or fewer.` });
  }
  const fold = `${h} ${i.subheadline}`;
  if (PASSIVE.test(fold)) {
    score -= 10;
    c.push({ field: 'headline', text: 'Passive voice above the fold. Say who does what.' });
  }
  const fw = words(fold);
  const buzz = fw.filter((w) => BUZZWORDS.includes(w)).length;
  const ratio = fw.length ? buzz / fw.length : 0;
  if (ratio > 0.1) {
    score -= 25;
    c.push({ field: 'headline', text: `${buzz} buzzwords in ${fw.length} words (${Math.round(ratio * 100)}%). Replace with concrete nouns.` });
  } else if (ratio > 0.05) {
    score -= 10;
    c.push({ field: 'headline', text: `Buzzwords creeping in (${buzz}). Cut them.` });
  }
  if (!WHO.test(fold)) { score -= 20; c.push({ field: 'subheadline', text: 'Who is this for? No audience above the fold.' }); }
  if (!PROBLEM.test(fold)) { score -= 20; c.push({ field: 'subheadline', text: 'No problem or workflow named above the fold.' }); }
  if (!OUTCOME.test(fold)) { score -= 20; c.push({ field: 'headline', text: 'No outcome stated above the fold.' }); }
  return finish('buyer', '5-Second Buyer Test', score, c);
}

export function wedgeDetector(i: TeardownInput): Diagnostic {
  const lines = i.body.split(/\r?\n/);
  const caps: { line: number; text: string }[] = [];
  lines.forEach((l, idx) => {
    const m = BULLET.exec(l);
    if (m && m[1].trim()) caps.push({ line: idx + 1, text: m[1] });
  });
  if (caps.length === 0) {
    return finish('wedge', 'Wedge vs Feature Soup', 70, [{ field: 'body', text: 'No feature list found. Add bullets to check for sprawl.' }]);
  }
  const verbs = new Set(caps.map((x) => words(x.text)[0] ?? ''));
  const distinct = verbs.size;
  const sets = caps.map((x) => new Set(contentWords(x.text)));
  const freq = new Map<string, number>();
  sets.forEach((s) => s.forEach((w) => freq.set(w, (freq.get(w) ?? 0) + 1)));
  let top = '';
  let topN = 0;
  freq.forEach((n, w) => { if (n > topN) { top = w; topN = n; } });
  const unified = topN >= 2 && topN / caps.length >= 0.5;
  const hasPrimary = i.cta.trim().length > 0;
  const out: Callout[] = [];
  let score = 100;
  if (distinct > 5 && !unified) {
    score = 25;
    out.push({ field: 'body', line: caps[0].line, text: `Swiss-Army-Knife Sprawl: ${distinct} unrelated capabilities and no unifying workflow noun.` });
  } else if (distinct > 5) {
    score = 65;
    out.push({ field: 'body', line: caps[0].line, text: `${distinct} capabilities. "${top}" ties some together; cut the rest.` });
  }
  if (!hasPrimary) {
    score -= 25;
    out.push({ field: 'cta', text: 'No primary action. Features compete without one next step.' });
  }
  return finish('wedge', 'Wedge vs Feature Soup', score, out);
}

const PROOF: RegExp[] = [
  /\d[\d,.]*\s?(?:%|x\b|ms\b|hours?|days?|minutes?|seconds?)/gi,
  /\b\d[\d,]*\+?\s+(?:customers|retailers|teams|users|stars|downloads|companies|stores|developers|commits)\b/gi,
  /\b(?:before|after|benchmark(?:ed)?|case study)\b/gi,
  /https?:\/\/\S*(?:demo|playground|sandbox|live)\S*/gi,
  /\b(?:interactive demo|try it live|live demo)\b/gi,
];
const CLAIMS = BUZZWORDS.filter((b) => b !== 'platform' && b !== 'scalable');

export function proofToClaim(i: TeardownInput): Diagnostic {
  const text = [i.headline, i.subheadline, i.body].join('\n');
  const proof = PROOF.reduce((n, re) => n + (text.match(re)?.length ?? 0), 0);
  const claims = words(text).filter((w) => CLAIMS.includes(w)).length;
  const out: Callout[] = [];
  let score: number;
  if (proof === 0) {
    score = 15;
    out.push({ field: 'body', text: 'No hard proof: no metrics, customer counts, latency, before/after, or demo link.' });
  } else if (proof >= 2 && proof >= claims) {
    score = 90;
  } else {
    score = 60;
    out.push({ field: 'body', text: `${proof} proof point(s) against ${claims} abstract claim(s). Add numbers.` });
  }
  if (claims > proof && proof > 0) score -= 10;
  return finish('proof', 'Proof-to-Claim Ratio', score, out);
}

const HIGH_FRICTION = /\b(?:book|demo|enterprise|contact|sales|waitlist|request|talk to|schedule)\b/i;
const WEAK = /^(?:learn more|get started|sign ?up|submit|click here|read more|continue|join)\b/i;
const STRONG_VERB = /^(?:run|try|scan|grade|install|download|start|see|check|test|audit|lint|build|open|use|fork|clone|compare)\b/i;
const COMMAND = /^(?:npx|npm|pnpm|brew|pip|curl|git)\b/i;

export function ctaFriction(i: TeardownInput): Diagnostic {
  const cta = i.cta.trim();
  if (!cta) return finish('cta', 'CTA Friction', 0, [{ field: 'cta', text: 'No call to action.' }]);
  if (COMMAND.test(cta)) return finish('cta', 'CTA Friction', 100, []);
  if (HIGH_FRICTION.test(cta)) return finish('cta', 'CTA Friction', 25, [{ field: 'cta', text: `"${cta}" is high friction. Offer something to try now.` }]);
  if (WEAK.test(cta)) return finish('cta', 'CTA Friction', 50, [{ field: 'cta', text: `"${cta}" is vague. Name the action and object.` }]);
  const wc = words(cta).length;
  if (STRONG_VERB.test(cta) && wc >= 2 && wc <= 6) return finish('cta', 'CTA Friction', 100, []);
  return finish('cta', 'CTA Friction', 60, [{ field: 'cta', text: 'Lead with a specific verb plus object, e.g. "Run free scan".' }]);
}

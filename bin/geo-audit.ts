import { analyze } from '../src/lib/analyzer';
import { buildDiscoveryPrompts } from '../src/lib/discovery';
import type { AuditResult } from '../src/lib/types';

const USAGE = `geo-audit: score how citable a page is to AI search engines

Usage: npx @atiqisrak/geo-audit <url> [options]

Options:
  --json               Print the full result as JSON
  --min-score <n>      Exit with code 1 if the score is below n (CI-friendly)
  --ollama <model>     Run 3 synthetic buyer prompts on a local Ollama model
  --no-color           Disable colours (NO_COLOR is also respected)
  -h, --help           Show this help
`;

interface Args {
  url?: string;
  json: boolean;
  minScore?: number;
  ollama?: string;
  color: boolean;
  help: boolean;
}

function parseArgs(argv: string[]): Args {
  const a: Args = { json: false, color: !process.env.NO_COLOR && process.stdout.isTTY === true, help: false };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--json') a.json = true;
    else if (t === '--no-color') a.color = false;
    else if (t === '-h' || t === '--help') a.help = true;
    else if (t === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score needs a number from 0 to 100');
      a.minScore = n;
    } else if (t === '--ollama') {
      const m = argv[++i];
      if (!m || m.startsWith('-')) throw new Error('--ollama needs a model name, e.g. --ollama llama3.2');
      a.ollama = m;
    } else if (t.startsWith('-')) throw new Error(`Unknown option: ${t}`);
    else if (!a.url) a.url = t;
    else throw new Error(`Unexpected argument: ${t}`);
  }
  return a;
}

const UA = 'geo-audit/0.1 (+https://geo.atiqisrak.space)';

async function get(url: string, ms = 15000): Promise<{ status: number; type: string; body: string }> {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'text/html,text/plain,*/*' },
    redirect: 'follow',
    signal: AbortSignal.timeout(ms),
  });
  return { status: res.status, type: res.headers.get('content-type') ?? '', body: await res.text() };
}

async function audit(rawUrl: string): Promise<AuditResult> {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    throw new Error(`Not a valid URL: ${rawUrl}`);
  }
  const page = await get(url.href).catch((e: Error) => {
    throw new Error(`Could not fetch ${url.href}: ${e.message}`);
  });
  if (page.status >= 400) throw new Error(`${url.href} returned HTTP ${page.status}`);

  const [robots, llms] = await Promise.all([
    get(new URL('/robots.txt', url).href).catch(() => null),
    get(new URL('/llms.txt', url).href).catch(() => null),
  ]);
  // No robots.txt (404) means nothing is restricted; a network failure means "not checked".
  const robotsTxt = robots === null ? undefined : robots.status === 200 ? robots.body : 'User-agent: *\nAllow: /\n';
  // A 200 that serves HTML is a soft-404, not an llms.txt.
  const llmsTxt =
    llms === null ? undefined : llms.status === 200 && !/html/i.test(llms.type) && llms.body.trim() ? llms.body : null;

  return analyze({ content: page.body, robotsTxt, llmsTxt, url: url.href });
}

function painter(on: boolean) {
  const w = (code: string) => (s: string) => (on ? `\u001b[${code}m${s}\u001b[0m` : s);
  return { bold: w('1'), dim: w('2'), red: w('31'), green: w('32'), yellow: w('33') };
}

function print(r: AuditResult, url: string, color: boolean): void {
  const p = painter(color);
  const tone = (pct: number) => (pct >= 0.75 ? p.green : pct >= 0.45 ? p.yellow : p.red);
  const bar = (score: number, max: number) => {
    const filled = max ? Math.round((score / max) * 20) : 0;
    return tone(max ? score / max : 0)('█'.repeat(filled)) + p.dim('░'.repeat(20 - filled));
  };
  console.log(`\n${p.bold('geo-audit')} ${p.dim(url)}`);
  console.log(`\n  ${p.bold('Score')} ${tone(r.total / 100)(p.bold(String(r.total)))}${p.dim('/100')}\n`);
  for (const c of r.categories) {
    const label = c.label.padEnd(28);
    const pts = c.skipped ? p.dim('not checked') : `${String(c.score).padStart(2)}/${c.max}`;
    console.log(`  ${label} ${bar(c.skipped ? 0 : c.score, c.max)} ${pts}`);
  }
  const fails = r.categories.flatMap((c) => c.checks.filter((k) => k.passed === false).map((k) => ({ c, k })));
  if (fails.length) {
    console.log(`\n  ${p.bold('Fix next')}`);
    for (const { k } of fails.slice(0, 8)) console.log(`   ${p.red('✗')} ${k.label}${k.detail ? p.dim(`: ${k.detail}`) : ''}`);
  }
  const fluff = r.categories.flatMap((c) => c.findings.filter((f) => f.kind === 'fluff'));
  if (fluff.length) {
    console.log(`\n  ${p.bold('Fluff with no proof')}`);
    for (const f of fluff.slice(0, 5)) console.log(`   ${p.yellow('•')} ${f.sentence.slice(0, 110)}`);
  }
  console.log('');
}

async function runOllama(model: string, r: AuditResult, log: (s: string) => void): Promise<void> {
  const prompts = buildDiscoveryPrompts(r);
  for (let i = 0; i < prompts.length; i++) {
    try {
      const res = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ model, prompt: prompts[i], stream: false }),
        signal: AbortSignal.timeout(120000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { response?: string };
      log(`\nBuyer prompt ${i + 1}/3\n${(data.response ?? '').trim()}\n`);
    } catch (e) {
      log(`\nOllama unavailable (${(e as Error).message}). Is it running with model "${model}"? Skipping.\n`);
      return;
    }
  }
}

async function main(): Promise<number> {
  let args: Args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`${(e as Error).message}\n\n${USAGE}`);
    return 2;
  }
  if (args.help || !args.url) {
    console.log(USAGE);
    return args.help ? 0 : 2;
  }

  let result: AuditResult;
  try {
    result = await audit(args.url);
  } catch (e) {
    console.error(`geo-audit: ${(e as Error).message}`);
    return 2;
  }

  if (args.json) console.log(JSON.stringify(result, null, 2));
  else print(result, args.url, args.color);

  // With --json, human-readable extras go to stderr so stdout stays parseable.
  if (args.ollama) await runOllama(args.ollama, result, args.json ? console.error : console.log);

  if (args.minScore !== undefined && result.total < args.minScore) {
    console.error(`geo-audit: score ${result.total} is below --min-score ${args.minScore}`);
    return 1;
  }
  return 0;
}

// Set exitCode and let the loop drain: calling process.exit() while fetch sockets are closing
// crashes Node on Windows (exit 0xC0000409), which would break CI gating.
main().then((code) => {
  process.exitCode = code;
});

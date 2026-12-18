<div align="center">

<img src="extension/icons/icon.svg" alt="AI GEO logo" width="84" height="84" />

# AI GEO

**Find out why AI search skips your page, and fix it.**

Score how citable any page is to ChatGPT, Perplexity, Gemini and Claude with a transparent 0-100 rubric.<br/>No black box. No API key. Nothing uploaded.

[![CI](https://github.com/atiqisrak/geo-audit/actions/workflows/ci.yml/badge.svg)](https://github.com/atiqisrak/geo-audit/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@atiqisrak/geo-audit?color=cb3837&logo=npm)](https://www.npmjs.com/package/@atiqisrak/geo-audit)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Stars](https://img.shields.io/github/stars/atiqisrak/geo-audit?style=flat&logo=github)](https://github.com/atiqisrak/geo-audit/stargazers)

![Next.js](https://img.shields.io/badge/Next.js-static%20export-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-vitest-6e9f18?logo=vitest&logoColor=white)
![Privacy](https://img.shields.io/badge/privacy-client--side%20only-D4F16C?labelColor=111)
![Cost](https://img.shields.io/badge/infra-%240-D4F16C?labelColor=111)

[**Open the web app**](https://geo.atiqisrak.space/audit/) · [Get the extension](https://geo.atiqisrak.space/extension/) · [CLI](#cli) · [Contributing](CONTRIBUTING.md)

<br/>

<img src="docs/screenshots/landing.png" alt="AI GEO landing page: Find out why AI search skips your page" width="860" />

</div>

---

## Why

AI search engines quote pages they can parse, trust and lift an answer from. Most pages lose on basics: vague claims with no numbers, no structured data, answers buried in prose, crawlers blocked in `robots.txt`. AI GEO measures those signals with fixed rules, shows the exact sentences and gaps that cost you points, and generates the `llms.txt` and JSON-LD to fix them.

- **Deterministic.** Same input, same score, everywhere (web, CLI, extension). Every point is explainable.
- **Private.** Everything runs in your browser or terminal. There is no server, database or telemetry.
- **Free.** Static site, no API keys, no paid services. An optional AI test panel uses your own key and keeps it in `sessionStorage`.

## See it work

Paste a link, get a score, see exactly which sentences AI will quote and which it will skip.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/audit-result.png" alt="Audit result: score ring, four category bars, highlighted proof sentences" /><br/><sub><b>The audit.</b> Score, per-category breakdown, and the proof sentences AI can cite, highlighted.</sub></td>
    <td width="50%"><img src="docs/screenshots/audit-empty.png" alt="Empty audit page: a single link box" /><br/><sub><b>One box.</b> Paste a link to start; pasting raw source is the fallback.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/extension.png" alt="Browser extension install page" /><br/><sub><b>The extension.</b> One click on any page, including logged-in and JavaScript-rendered ones.</sub></td>
  </tr>
</table>

## Ways to use it

| | How | Best for |
| --- | --- | --- |
| **Web app** | Paste a link at [geo.atiqisrak.space/audit](https://geo.atiqisrak.space/audit/) | Sites that allow cross-site fetching; pasted HTML and copy |
| **Browser extension** | Download from [/extension](https://geo.atiqisrak.space/extension/); Chrome, Edge, Brave, Firefox 140+ | Any page, including logged-in and JavaScript-rendered ones |
| **Bookmarklet** | Drag the button from [/bookmarklet](https://geo.atiqisrak.space/bookmarklet/) | When you cannot install an extension |
| **CLI** | `npx @atiqisrak/geo-audit <url>` | Scripts and CI, no browser limits |
| **Launch copy check** | Paste hero copy or a README at [geo.atiqisrak.space/copy](https://geo.atiqisrak.space/copy/) | Checking your pitch (who, problem, proof, CTA) before you launch; separate from the citability score |

Browsers stop one site from reading another, so a pasted link only works for sites that allow it. The extension, bookmarklet and CLI read the page directly and do not have that limit.

## The score (0-100)

| Category | Points | What it looks for |
| --- | --- | --- |
| Proof density vs. fluff | 30 | Numbers, percentages, currencies, time deltas, named customers and benchmarks per 200 words. Superlatives (`revolutionary`, `world-class`, `cutting-edge`, `seamless`, `synergy`, `next-gen`) cost points unless backed by a number in the same sentence. |
| Entity & schema clarity | 25 | Valid JSON-LD with a recognised `@type` and `name`, `description`, `url`, `sameAs`; and a lead sentence shaped like "X is a [category] for [audience] that [measurable outcome]". |
| Answer extractability | 25 | Question-phrased H2/H3 headings followed by a 30-75 word direct answer, an FAQ section or `FAQPage` schema, and a comparison table. |
| AI crawler readiness | 20 | `robots.txt` not blocking `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`; a `/llms.txt`; canonical tag; clean `<title>` and meta description. |

**Unavailable signals are not failures.** With plain copy and no `robots.txt`, the crawler category is marked *not checked* and left out of the total; JSON-LD checks are skipped for non-HTML input. Provide the page HTML (and `robots.txt` / `llms.txt`) to unlock everything, or use the extension or CLI, which fetch all of it.

The rubric above is the full specification. It is implemented in [`src/lib`](src/lib) (`analyzer.ts` composes one file per category) and covered by tests.

## CLI

```bash
npx @atiqisrak/geo-audit https://example.com
npx @atiqisrak/geo-audit https://example.com --json
npx @atiqisrak/geo-audit https://example.com --min-score 70      # exits 1 below 70
npx @atiqisrak/geo-audit https://example.com --ollama llama3.2    # 3 buyer prompts on a local model

npm i -g @atiqisrak/geo-audit    # optional: installs the `geo-audit` command
```

| Exit code | Meaning |
| --- | --- |
| 0 | Audit ran (and met `--min-score` if given) |
| 1 | Score is below `--min-score` |
| 2 | Bad arguments, or the page could not be fetched |

### In CI

```yaml
- run: npx @atiqisrak/geo-audit https://staging.example.com --min-score 70
```

## Browser extension

One click on any page opens AI GEO with that page, its `robots.txt` and its `llms.txt` loaded and scored. The extension reads the page in your browser and hands it to the AI GEO tab directly; no server receives it, and the app accepts the data only from the tab that opened it.

Install unpacked today: download the zip from [/extension](https://geo.atiqisrak.space/extension/) (or load the [`extension/`](extension) folder), then follow the steps in [extension/README.md](extension/README.md). Store listings are planned; permissions and their justifications are in [extension/STORE.md](extension/STORE.md).

## Privacy

Everything runs on your device. Nothing is uploaded.

- Drafts and saved runs (the last 20, via "Save run") live in `localStorage` only; "Clear history" removes them.
- Share links (`#s=...`) carry the pasted content in the URL hash, which browsers never send to a server.
- The optional "test with an AI model" panel takes your own key, keeps it in `sessionStorage` (gone when the tab closes) and sends it only to the provider you choose. It is never saved or included in share links or runs.

## Development

Requires Node 18+ and pnpm 9.

```bash
pnpm install
pnpm dev          # http://localhost:3073
pnpm typecheck    # TypeScript strict
pnpm test         # vitest
pnpm build        # static export to out/
pnpm cli:build    # bundle the CLI to dist/cli.js
```

Stack: Next.js (static export), React, TypeScript (`strict`), Tailwind, lucide-react, vitest, tsup. No API routes, server, database or chart library.

```
src/lib/         pure scoring logic + tests (shared by web, CLI, extension)
src/components/  presentational UI
src/app/         routes: / (landing), /audit, /extension, /bookmarklet
bin/             Node CLI
extension/       Manifest V3 extension (plain JS)
```

Deploy `out/` to any static host (it is served from GitHub Pages-style hosting at no cost).

## Contributing

Issues and PRs are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, especially the ground rules (static and client-only, no API keys, one shared analyzer). Please report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Project conduct follows the [Code of Conduct](CODE_OF_CONDUCT.md). Release notes are in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) © Atiq Israk

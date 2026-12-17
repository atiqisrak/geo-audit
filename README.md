# geo-audit

Find out why AI search engines skip your page, and fix it. `geo-audit` scores how citable a page is to ChatGPT, Perplexity, Gemini and Claude, with a transparent rubric: no black box, no API key needed.

- **Landing page**: <https://geo.atiqisrak.space>; **web tool**: <https://geo.atiqisrak.space/audit/>; **browser extension**: <https://geo.atiqisrak.space/extension/>
- **CLI**: `npx geo-audit https://example.com`

Both use the same analyzer (`src/lib/analyzer.ts`), so the same input gives the same score everywhere.

## The score (0-100)

| Category | Points | What it looks for |
| --- | --- | --- |
| Proof density vs. fluff | 30 | Numbers, percentages, currencies, time deltas, named customers and benchmarks per 200 words. Superlatives (`revolutionary`, `world-class`, `cutting-edge`, `seamless`, `synergy`, `next-gen`) cost points unless they are backed by a number in the same sentence. |
| Entity & schema clarity | 25 | Valid JSON-LD with a recognised `@type` and `name`, `description`, `url`, `sameAs`; and a lead sentence shaped like "X is a [category] for [audience] that [measurable outcome]". |
| Answer extractability | 25 | Question-phrased H2/H3 headings followed by a 30-75 word direct answer, an FAQ section or `FAQPage` schema, and a comparison table. |
| AI crawler readiness | 20 | `robots.txt` not blocking `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`; a `/llms.txt`; canonical tag; clean `<title>` and meta description. |

**Unavailable signals are not failures.** If you paste plain copy with no `robots.txt`, the crawler category is marked *not checked* and left out of the total, and JSON-LD checks are skipped for non-HTML input. Paste the page HTML (and robots.txt / llms.txt on the second tab) to unlock everything, or use the CLI, which fetches all of it.

## CLI

```bash
npx geo-audit https://example.com
npx geo-audit https://example.com --json
npx geo-audit https://example.com --min-score 70      # exits 1 below 70
npx geo-audit https://example.com --ollama llama3.2    # 3 buyer prompts on a local model
```

| Exit code | Meaning |
| --- | --- |
| 0 | Audit ran (and met `--min-score` if given) |
| 1 | Score is below `--min-score` |
| 2 | Bad arguments, or the page could not be fetched |

### In CI

```yaml
- run: npx geo-audit https://staging.example.com --min-score 70
```

## Audit any website (bookmarklet)

Browsers stop one website from reading another, so pasting a URL only works for sites that allow it. For any other page, open `/bookmarklet`, drag the button to your bookmarks bar and click it while viewing the page. It reads the page (and its robots.txt / llms.txt) from inside that page and hands it to a new geo-audit tab browser-to-browser. It works on logged-in and JavaScript-rendered pages and sends nothing to a server. Sites with a strict Content-Security-Policy can block bookmarklets; paste the source or use the CLI there.

If the bookmark is blocked, install the browser extension from [`/extension/`](extension/README.md) (Chrome, Edge, Brave; `pnpm build` also packs `public/geo-audit-extension.zip`): one click on any page does the same thing and is not affected by page security policies.

## Privacy

Everything runs in your browser. Nothing is uploaded. Drafts and saved runs (the last 20, via "Save run") are kept in `localStorage` on this device only; "Clear history" removes them. Runs never include your API key. share links (`#s=...`) carry the pasted content in the URL hash, which is never sent to a server. The optional "test with an AI model" panel takes your own API key, keeps it in `sessionStorage` (gone when the tab closes), and sends it only to the provider you choose. It is never saved or included in share links.

## Develop

```bash
pnpm install
pnpm dev          # web app
pnpm test         # vitest
pnpm build        # static export to out/
pnpm cli:build    # bundle the CLI to dist/cli.js
```

Stack: Next.js (static export), React, TypeScript (`strict`), Tailwind, lucide-react, vitest, tsup. No API routes, no server, no database.

## License

MIT

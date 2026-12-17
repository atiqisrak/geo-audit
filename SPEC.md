# SPEC.md — `geo-audit` (Generative Engine Optimization Scanner & CLI)

## 1. Problem & Positioning
AI search engines (ChatGPT, Perplexity, Gemini, Claude) cite pages with clear entity definitions, structured proof, and clean machine-readable metadata—and skip vague marketing fluff. `geo-audit` gives founders and growth PMs a transparent, zero-black-box audit via both a static web app and an `npx` CLI.

## 2. Architecture (Handling Browser CORS on $0 Static Hosting)
- **Shared Core (`src/lib/analyzer.ts`):** Pure TypeScript HTML/Markdown string analyzer with zero Node-only dependencies so both the browser UI and Node CLI run identical scoring rules.
- **Web App (`geo.atiqisrak.space`):**
  - Primary input: Paste raw HTML, Markdown, or plain landing-page copy (plus pre-loaded sample pages so visitors can test in 1 click).
  - Secondary input: `"Try Direct URL Fetch"` for CORS-permissive endpoints, with an instant helpful fallback prompt (`"Blocked by target site CORS — run npx geo-audit <url> locally or paste page source"`).
  - Optional BYOK panel (`sessionStorage`): Users can paste an OpenAI/Anthropic/Gemini/Groq key to run 3 synthetic buyer discovery prompts against their extracted entity summary.
- **CLI (`bin/geo-audit.ts`, published to `npm`):**
  - `npx geo-audit https://example.com [--ollama llama3.2] [--json]`
  - Directly fetches target URL, `/robots.txt`, and `/llms.txt` from Node.js without CORS limits, prints a colorized terminal scorecard, and exits non-zero below a configurable `--min-score` (CI-friendly).

## 3. Deterministic Scoring Rubric (`0–100` Total)
1. **Proof Density vs. Fluff (`0–30 pts`):**
   - Count concrete proof signals per 200 words: quantified numbers/percentages/currencies/time-deltas (`$40M`, `264%`, `3 hrs vs 2 days`), named case-study entities, and verifiable benchmarks.
   - Penalize unbacked superlative fluff words (`revolutionary`, `world-class`, `cutting-edge`, `seamless`, `synergy`, `next-gen`) when unpaired with numbers.
2. **Entity & Schema Clarity (`0–25 pts`):**
   - Parse `<script type="application/ld+json">` blocks: validate JSON, check `@type` (`Organization`, `Person`, `SoftwareApplication`, `Product`, `FAQPage`), and verify explicit `name`, `description`, `url`, `sameAs`.
   - Check first 150 words of visible H1/lead copy for an explicit `"X is a [category] for [audience] that [measurable outcome]"` entity anchor.
3. **Answer Extractability (`0–25 pts`):**
   - Detect question-and-answer patterns (FAQ sections, H2/H3 headings phrased as buyer queries followed by concise 30–75 word direct answers, comparison tables).
4. **AI Crawler Readiness (`0–20 pts`):**
   - In CLI (or pasted metadata tab on Web): check `robots.txt` rules for `GPTBot`, `OAI-SearchBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, presence of `/llms.txt`, canonical tag, and clean `<title>` / `<meta name="description">`.

## 4. Output Deliverables
- Overall score (`0–100`) + 4 category breakdowns showing exact offending fluff sentences vs. high-proof sentences highlighted inline.
- Auto-generated starter `llms.txt` and `JSON-LD` snippet pre-filled from the page's detected headings and title, ready to copy.
- Shareable scorecard URL (`#s=...`) and downloadable `GEO-AUDIT.md` fix checklist.

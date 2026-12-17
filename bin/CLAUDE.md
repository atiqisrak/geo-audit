# bin — Node CLI (`npx geo-audit`)
- Imports the shared analyzer from `src/lib/analyzer.ts`; no scoring logic duplicated here.
- Node-only code (fetch of URL, `/robots.txt`, `/llms.txt`, ANSI colours, `--json`, `--min-score` exit code, optional `--ollama`) lives here only.
- Keep deps minimal; publish to npm via `package.json` `bin`.

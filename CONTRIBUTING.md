# Contributing to AI GEO

Thanks for helping. AI GEO (repo: `geo-audit`) scores how citable a page is to AI search engines. Bug reports, scoring ideas, docs and code are all welcome.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md). Security issues go through [SECURITY.md](SECURITY.md), not public issues.

## Ground rules

These keep the project free to run and trustworthy, so PRs that break them will be declined:

1. **Static and client-only.** Next.js `output: 'export'`. No `app/api`, Server Actions, middleware, SSR/ISR, databases or paid services.
2. **No developer API keys, no telemetry.** Scoring is deterministic TypeScript. The optional LLM panel is bring-your-own-key, stored in `sessionStorage` only.
3. **One analyzer.** The web app, CLI and extension all use `src/lib/analyzer.ts`. Never re-implement scoring in UI or CLI code.
4. **Pages stay on the user's device.** Never add a server proxy to get around CORS; that is what the extension, bookmarklet and CLI are for.
5. **State lives in the browser.** Drafts go in `localStorage`, share links in the `#s=<lz-string>` URL hash, and a user's own API key in `sessionStorage` only. Keys are never saved, shared or logged.
6. **Lean stack.** Next.js, React, strict TypeScript, Tailwind, lucide-react and vitest. No heavy chart or UI libraries, and system fonts only.

## Setup

Requires Node 18+ (22 recommended) and [pnpm](https://pnpm.io) 9.

```bash
git clone https://github.com/atiqisrak/geo-audit.git
cd geo-audit
pnpm install
pnpm dev          # http://localhost:3073
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Web app with hot reload (also packs the extension zip) |
| `pnpm test` | Unit tests (vitest) |
| `pnpm typecheck` | TypeScript `strict` check |
| `pnpm build` | Static export to `out/` |
| `pnpm cli:build` | Bundle the CLI to `dist/cli.js` |

Run `pnpm typecheck && pnpm test` before opening a PR; CI runs the same plus a build.

## Where things live

| Path | Contents |
| --- | --- |
| `src/lib/` | Pure logic and tests: analyzer, scoring categories, generators, hand-off parsing |
| `src/components/` | Presentational React components |
| `src/app/` | Routes: landing `/`, workspace `/audit/`, `/extension/`, `/bookmarklet/` |
| `bin/` | Node CLI |
| `extension/` | Manifest V3 browser extension (plain JS, no build step) |
| `scripts/` | Icon generator and extension packer |
| `src/lib/analyzer.ts` | Public entry point (`analyze()`); composes one file per scoring category |

## Changing the score

The rubric is documented in the README table and implemented in `src/lib/analyzer.ts` and the category files it composes. When you change a formula:

1. Update the rubric table in the README.
2. Add or adjust tests in `src/lib/analyzer.test.ts` (including edge cases: empty, garbage and huge input must never throw).
3. Bump `RUBRIC_VERSION` in `src/lib/history.ts` so saved runs are not compared across formulas.
4. Note it in `CHANGELOG.md`.

Missing signals must be reported as *not checked*, never as failures.

## Code style

- TypeScript `strict`; keep files small (split past ~250 lines).
- Tailwind for styling, `lucide-react` for icons, hand-rolled SVG/CSS for charts (no chart libraries), system fonts only.
- UI copy is outcome-first and short. Everything must work with a keyboard and on narrow screens.
- Components import logic from `@/lib`; client components need `'use client'`.

## Browser extension

Load `extension/` unpacked (`chrome://extensions` → Developer mode → Load unpacked). See [extension/README.md](extension/README.md). Keep permissions minimal and update [extension/STORE.md](extension/STORE.md) if you change one. Bump `version` in `extension/manifest.json` for each release.

## Pull requests

- Keep PRs focused; open an issue first for anything large.
- Use a clear title in the imperative ("Add FAQ schema check"). Fill in the PR template.
- Squash-merge is used; your PR title becomes the commit message.

## Releases (maintainers)

1. Update `CHANGELOG.md` and the version in `package.json` (and `extension/manifest.json` if it changed).
2. Tag `vX.Y.Z` on `main`. The `Publish to npm` workflow checks the tag matches `package.json`, runs tests and publishes with provenance.

## License

Contributions are licensed under the [MIT License](LICENSE).

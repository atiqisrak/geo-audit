# geo-audit — Atiq Israk open-source suite
Static, client-only Next.js tool at `geo.atiqisrak.space`. Repo: https://github.com/atiqisrak/geo-audit. MIT.

## Hard rules (never violate)
- $0 infra: Next.js App Router with `output:'export'`. NO `app/api`, Server Actions, middleware, SSR/ISR, databases, paid services.
- NO developer API keys. Default to deterministic TS logic. Optional LLM = BYOK in `sessionStorage` only.
- State: drafts in `localStorage`; share links via `#s=<lz-string>` hash.
- Stack: Next.js, React, TS `strict`, Tailwind, lucide-react, vitest. No heavy chart libs.

## Workflow (token discipline)
- `SPEC.md` is the source of truth. Do NOT read it whole: read only the section for the task (`grep -n '^## ' SPEC.md` for the index).
- Order: logic + tests first (`src/lib`), UI second, README last. Don't touch UI before tests pass.
- Folder rules live in nested `CLAUDE.md` files. Read the one in a folder before creating files there.
- Don't re-read files you just wrote. Prefer targeted edits over rewrites. Run `npx vitest run` / `npm run build` and report only failures.

## Map
- `src/lib/` pure logic + tests → see `src/lib/CLAUDE.md`
- `src/components/` UI parts → see `src/components/CLAUDE.md`
- `src/app/` routes/layout/SEO → see `src/app/CLAUDE.md`

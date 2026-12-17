# src/app — routes, layout, SEO
- Static export only: no `api/`, server actions, middleware, dynamic server routes, `next/image` optimisation.
- `layout.tsx`: title, description, OpenGraph/Twitter metadata, canonical `https://geo.atiqisrak.space`, plus JSON-LD:
  `SoftwareApplication`, `isAccessibleForFree:true`, `license:"https://opensource.org/licenses/MIT"`, `author:{"@type":"Person","name":"Atiq Israk","url":"https://atiqisrak.space"}`.
- `page.tsx`: marketing landing at `/` (server component; `HashRedirect` forwards old `/#s=` share links to `/audit/`). `extension/page.tsx`: extension download + install + privacy page.
- `audit/page.tsx`: empty state is `UrlFocus` (one centred link box; pasting source is the fallback), the 3-column workspace appears once there is content. Extension button (`ExtensionButton`) stays in the navbar and footer on every page. Workspace (bookmarklet and extension open `/audit/#from=...`); reads/writes `#s=` hash via `@/lib/url-state` inside `useEffect` (hash is client-only).
- `bookmarklet/page.tsx` (static hand-off page; sets the `javascript:` href in `useEffect` because React blocks it) and `useHandoff.ts` (accepts the bookmarklet's postMessage only from `window.opener`). `useHandoff` also trusts same-origin self-messages (the `extension/` folder injects into the geo-audit tab). Never add a server proxy.
- Verify with `npm run build` → clean `out/`, zero TS errors.

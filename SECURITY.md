# Security Policy

## Reporting a vulnerability

Please **do not open a public issue**. Report it privately through [GitHub Security Advisories](https://github.com/atiqisrak/geo-audit/security/advisories/new). Include what you found, how to reproduce it, and the impact you expect. You will get an acknowledgement within a few days.

## Scope

In scope: the web app, the CLI (`@atiqisrak/geo-audit`), the browser extension and the bookmarklet. Areas of particular interest:

- The page hand-off (`postMessage`) between the extension or bookmarklet and the app: origin checks, spoofing, injection through the received HTML.
- Handling of untrusted page HTML and JSON-LD in the analyzer and in the rendered results (XSS).
- The optional bring-your-own-key panel: keys must stay in `sessionStorage`, go only to the provider the user picked, and never appear in share links or saved runs.
- Share links (`#s=...`): decoding untrusted input safely.

## Design guarantees

- No server, API route, database or telemetry. Audited pages and API keys are never sent to the maintainer.
- The extension requests the narrowest permissions it needs; see [`extension/STORE.md`](extension/STORE.md) for each justification.

## Supported versions

Only the latest release and `main` receive fixes.

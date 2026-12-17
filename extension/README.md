# geo-audit browser extension

Audit the page you are viewing, on any site, with one click. Chrome, Edge, Brave and Firefox 140+ (Manifest V3, one manifest for all).
Landing page and download: <https://geo.atiqisrak.space/extension/>

1. Open `chrome://extensions` (`brave://extensions`, `edge://extensions`) and switch on **Developer mode**.
2. Click **Load unpacked** and choose this `extension/` folder (or unzip the download first).
3. Pin the extension. On any page, click its icon: geo-audit opens with that page, its robots.txt and its llms.txt loaded and scored.

Nothing is uploaded: the extension reads the page in your browser and passes it to the geo-audit tab. Pages like `chrome://` and the Web Store cannot be read by any extension.

## Branding and packaging
- `node scripts/make-icons.mjs` regenerates the mark (`icons/`, plus the site favicon `public/favicon.ico` and `src/app/icon.svg`).
- `node scripts/pack-extension.mjs` writes `public/geo-audit-extension.zip` (also runs before `dev` and `build`). Bump `version` in `manifest.json` for each release.
- Listing copy and the Firefox (AMO) submission checklist: [STORE.md](STORE.md).
- Firefox: `npx web-ext lint --source-dir=extension` must show 0 errors (one warning about `service_worker` being ignored is expected). Try it with `npx web-ext run --source-dir=extension`, or load `manifest.json` at `about:debugging#/runtime/this-firefox`.

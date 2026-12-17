# Web Store listing copy

**Name:** geo-audit: AI Citability Audit
**Summary (132 chars max):** One click on any page: see why ChatGPT, Perplexity and Claude cite it or skip it. Free, open source, nothing uploaded.

**Description**
geo-audit scores how citable a page is to AI search engines, with a transparent 0-100 rubric and no black box.

Click the toolbar icon on any page and geo-audit opens with that page already loaded and scored:
- Proof density vs. fluff (30): numbers, benchmarks and named proof against unbacked superlatives
- Entity and schema clarity (25): JSON-LD, a clear "X is a ... for ... that ..." lead
- Answer extractability (25): question headings, direct answers, FAQ and comparison tables
- AI crawler readiness (20): robots.txt rules for GPTBot, ClaudeBot, PerplexityBot and more, llms.txt, canonical, title and description

Then copy a ready-made llms.txt and JSON-LD, or download a fix checklist.

Why an extension: websites block other websites from reading them, so pasting a URL often fails. The extension reads the page you are already looking at, including logged-in and JavaScript-rendered pages.

Privacy: the page is read in your browser and handed straight to the geo-audit tab. No analytics, no accounts, no server receives your page. Open source (MIT).

**Permission justifications**
- activeTab + scripting: read the page you click the icon on.
- storage: remember an optional custom geo-audit address (developer setting).
- Host access to geo.atiqisrak.space and localhost: deliver the page to the geo-audit tab.

**Category:** Developer Tools (or SEO). **Single purpose:** audit the current page for AI-search citability.

---

# Firefox (addons.mozilla.org) submission

Distribution: **Chrome/Edge/Brave** = zip download from the site (no store fee). **Firefox** = listed on AMO (free).

**Upload:** `node scripts/pack-extension.mjs` then upload `public/geo-audit-extension.zip` at <https://addons.mozilla.org/developers/addon/submit/distribution> -> "On this site". No source-code upload needed: the extension has no build step, bundler or minifier (plain JS files, no dependencies).

**Name:** geo-audit: AI Citability Audit
**Add-on ID (in manifest, permanent):** geo-audit@atiqisrak.space
**Summary (250 chars max):** One click on any page: see why ChatGPT, Perplexity and Claude cite it or skip it. Transparent 0-100 score, ready-made llms.txt and JSON-LD. Free, open source, nothing uploaded.
**Categories:** Search Tools, Web Development
**License:** MIT. **Homepage:** https://geo.atiqisrak.space/extension/ **Support site:** https://github.com/atiqisrak/geo-audit/issues

**Description:** use the Web Store description above, then add:
"Open source: https://github.com/atiqisrak/geo-audit (the extension is the `extension/` folder, plain JavaScript, no build step)."

**Data collection (declared in manifest):** none. The extension reads the page only when you click the icon, passes it to a geo-audit tab through an in-browser message, and sends nothing to any server. No analytics, no accounts.

**Permission justifications (for the reviewer notes)**
- `activeTab` + `scripting`: read the HTML of the tab on which the user clicks the toolbar icon, and inject the hand-off script into the geo-audit tab the extension opens. Nothing runs before a click.
- `storage`: remember an optional custom geo-audit address (developer setting, empty by default).
- Host access `https://geo.atiqisrak.space/*`: deliver the page to the geo-audit tab. `http://localhost/*` is optional and only requested if the user enters a localhost address in Options.
- No remote code is loaded; the geo-audit site receives data only via `window.postMessage` in the user's own browser.

**Notes to reviewer:** To test, open any https page, click the toolbar icon. A new tab opens at geo.atiqisrak.space/audit/ with that page scored. Note that `manifest.json` lists both `background.service_worker` (Chrome) and `background.scripts` (Firefox); Firefox ignores the former, which web-ext lint reports as a warning.

**Privacy policy (paste into the AMO field):** geo-audit does not collect, store or transmit personal data. When you click the toolbar icon, the extension reads the HTML of the current page and that site's robots.txt and llms.txt inside your browser, and hands them to a geo-audit tab opened by the extension. The geo-audit website is a static page that analyses the data locally in your browser; no server receives it. The only data the extension stores is an optional custom geo-audit address in browser sync storage. There is no analytics, tracking or advertising. Source: https://github.com/atiqisrak/geo-audit

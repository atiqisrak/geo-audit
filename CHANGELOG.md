# Changelog

All notable changes are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Launch copy check at `/copy/`: paste hero copy or a README, get a pass/warn/fail on hero clarity, feature sprawl, proof and CTA friction, plus a Product Hunt launch kit. Deterministic, runs in the browser.
- Landing page at `/`, audit workspace at `/audit/`, and an extension install page at `/extension/`.
- URL-first audit flow: one centred link box, paste-the-source as a fallback.
- Browser extension (Manifest V3: Chrome, Edge, Brave, Firefox 140+) with a downloadable package.
- Community files: contributing guide, code of conduct, security policy, issue and PR templates, CI.

### Changed
- Product name shown in the UI is now **AI GEO**. The repository, npm package and CLI command keep the `geo-audit` name.

## [1.0.0]

### Added
- Deterministic 0-100 citability score across proof density, entity and schema clarity, answer extractability and AI crawler readiness.
- Web app with share links, saved runs and generated `llms.txt` / JSON-LD.
- CLI with `--json`, `--min-score` and `--ollama`.
- Bookmarklet for pages that block cross-site fetching.

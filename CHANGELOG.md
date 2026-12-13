# Changelog

All notable project milestones and structural changes are documented in this file.

## [Unreleased]

### Added
- Bilingual About, Privacy and Changelog pages linked from both the directory and the tool workspaces.
- Runnable Cron, CIDR and SHA-256 examples and a recent updates section on both home pages.

### Changed
- Rank related tools by shared workflows and toolkits instead of registry order.
- Consolidated `src/data/registry.js` and `src/data/i18n.js` as single sources of truth (untracked generated copies under `public/assets/` and removed duplicate Emoji JSON datasets under `src/tools/emoji-tool/data/`).
- Moved tool workspace width tiers (`compact` / `standard` / `workbench`) directly into `src/data/registry.js` and extracted shared English dictionaries into `src/data/i18n/common-en.mjs`.
- Rewrote bilingual `README.md` / `README.en.md` with auto-generated tool catalogs (`pnpm docs:tools`), added `docs/ARCHITECTURE.md`, and added open-source governance files (`CONTRIBUTING.md`, `SECURITY.md`, Issue/PR templates, Dependabot).

## [1.0.0] - 2026-12

### Added
- **Pacific Time & Multi-Zone Planner**: Expanded `/tools/timezone-planner/` to 19 global zones including US Pacific Time (`PT` — automatic `PST`/`PDT`), Eastern/Central/Mountain Time, and `UTC`, with 1-click quick-base pills and interactive 24-hour overlap cells.
- **US Address Generator & ID Checksum Calculator**: Added local 50-state + tax-free-state address generator (`/tools/us-address-generator/`) and GB 11643-1999 checksum verifier (`/tools/id-card-checker/`).
- **Bilingual Static Generation (`/en/`)**: Automated build-time generation of 44 English tool pages, bilingual Mermaid practical templates, `/sitemap.txt`, `/sitemap.xml` (with `hreflang`), `/llms.txt`, and localized Web App Manifests.
- **umask Simulator & Worked Examples**: Added interactive `umask` simulation to `chmod-calculator` and bilingual worked examples for Unix timestamps and Docker Run → Compose conversion.

### Changed
- **Unified Craft Bento Design System**: Migrated all 44 tools (including `css-length-unit` and `drag-and-drop-playground`) onto the shared Craft Bento design tokens, frosted navigation pill, custom searchable `<select>`, and 3-tier workspace widths (`960px` / `1120px` / `1220px` + `1640px` fullscreen workbench toggle).
- **Sensitive Draft Opt-In**: Enforced explicit session opt-in before persisting drafts or generating `#zk=` share links on credential-bearing tools (`jwt-decoder`, `aes-tool`, `curl-parser`, `docker-compose-converter`, `id-card-checker`).

### Removed
- Removed legacy showcase-only Demo category (`presentation` and `elephant-alpha`); reclassified `css-length-unit` and `drag-and-drop-playground` as full visual developer tools.

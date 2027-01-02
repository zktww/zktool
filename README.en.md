<div align="center">
  <img src="public/assets/icon.svg" width="76" height="76" alt="zktool logo" />

  <h1>zktool</h1>

  <p><strong>A local-first developer toolbox in English and Chinese.</strong></p>

  <p>
    <a href="https://tools.zktww.cn/en/"><strong>🌐 Live Site (English)</strong></a> ·
    <a href="https://tools.zktww.cn/">中文站点</a> ·
    <a href="./README.md">中文文档</a> ·
    <a href="./docs/ARCHITECTURE.md">Architecture</a> ·
    <a href="https://github.com/zktww/zktool/issues">Issues &amp; Ideas</a>
  </p>

  <p>
    <a href="https://github.com/zktww/zktool/actions/workflows/check.yml"><img src="https://github.com/zktww/zktool/actions/workflows/check.yml/badge.svg" alt="CI Status" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://astro.build"><img src="https://img.shields.io/badge/Astro-4.x_Static-ff5d01.svg" alt="Astro Static" /></a>
    <a href="https://tools.zktww.cn/en/"><img src="https://img.shields.io/badge/privacy-local--first-10b981.svg" alt="Local-first" /></a>
  </p>
</div>

---

## ✨ Highlights

Most online utility sites are cluttered with ads or send your payloads, tokens, and files to a remote backend. **zktool** compiles to a pure static `dist/` bundle (`Astro` + native Web APIs) and runs most tools locally without sign-in. Online DNS lookups send only the domain and record type, not the full URL, to the selected resolvers (Cloudflare or Google). SPF, DMARC and CAA inspection works offline.

- 🔒 **Local-first processing**: Powered by native `Web Crypto API`, `Intl`, `Canvas`, and `BigInt`. Credential-sensitive tools (`jwt-decoder`, `aes-tool`, `curl-parser`, `docker-compose-converter`, `id-card-checker`, `http-header-analyzer`) disable automatic `localStorage` drafts and share links by default, and secret fields (`data-zk-off`) are permanently excluded.
- 🍱 **Unified Craft Bento Design**: Consistent warm Bento layout across all utilities, 3-tier adaptive workspace widths (`960px` / `1120px` / `1220px` + `1640px` wide workbench toggle), light/dark themes, and searchable custom `<select>` controls.
- ⌨️ **Keyboard-First & Composable**: Press `⌘K` / `Ctrl+K` anywhere to jump between tools, pipe output from one tool directly into another (`zkPipe`), or share reproducible non-sensitive states via `#zk=` URL hashes.
- 🌐 **Verified Bilingual Static Build**: Hand-maintained source pages compile into parallel Chinese (`/tools/<slug>/`) and English (`/en/tools/<slug>/`) static routes with `hreflang`, `/sitemap.txt`, `/sitemap.xml`, and `/llms.txt`, verified at build time for zero untranslated CJK residue.
- 📴 **Installable PWA**: Content-hashed assets paired with a Service Worker for instant repeat loads and offline use.

## 🖼️ Screenshots

| Tool Directory & Instant Search | Adaptive Workbench (Time Zone Meeting Planner) |
| --- | --- |
| ![zktool Home](docs/screenshots/home.png) | ![zktool Workbench](docs/screenshots/tool-workbench.png) |

## 🧰 Tool Catalog

<!-- TOOLS:START -->
Currently **72** built-in tools (+ 1 companion service) across **9** categories:

### Formatting & Data (6)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [JSON Formatter & Validator](https://tools.zktww.cn/en/tools/json-formatter/) | `JSON` | Validate, format, minify, escape, and inspect JSON with syntax highlighting, tree view, precise errors, and statistics. |
| [JSON Format Converter](https://tools.zktww.cn/en/tools/json-converter/) | `Convert` | Convert JSON to YAML, TypeScript interfaces, Go structs, or CSV. |
| [SQL Formatter](https://tools.zktww.cn/en/tools/sql-formatter/) | `SQL` | Format or minify SQL for common dialects and choose a keyword case style. |
| [YAML Converter & Validator](https://tools.zktww.cn/en/tools/yaml-converter/) | `YAML` | Convert YAML and JSON in both directions with live syntax validation and line/column errors. |
| [Docker Run to Compose](https://tools.zktww.cn/en/tools/docker-compose-converter/) | `Docker` | Parse a docker run command and generate modern Docker Compose YAML for common runtime options. |
| [JSON Diff](https://tools.zktww.cn/en/tools/json-diff/) | `Diff` | Compare two JSON structures by path and list added, removed, modified, and type-changed values. |

### Encoding & Characters (8)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [URL Encoder & Query Parser](https://tools.zktww.cn/en/tools/url-codec/) | `URL` | Encode and decode URLs, inspect query parameters, and convert between query strings and objects. |
| [Base64 Converter](https://tools.zktww.cn/en/tools/base64-converter/) | `Encoding` | Encode and decode UTF-8 Base64, Hex, and Unicode escapes with byte statistics. |
| [Unicode Inspector & Zero-Width Decoder](https://tools.zktww.cn/en/tools/unicode-inspector/) | `Unicode` | Inspect Unicode code points, UTF-8 bytes and UTF-16 units. Find and remove zero-width spaces, spot a BOM or decode hidden messages in pasted text. |
| [HTML Entity Encoder & Decoder](https://tools.zktww.cn/en/tools/html-entities/) | `HTML` | Encode special characters as named, decimal, or hexadecimal HTML entities and decode them again. |
| [Chinese RMB Uppercase Converter](https://tools.zktww.cn/en/tools/rmb-uppercase/) | `Currency` | Convert numeric RMB amounts to formal Chinese uppercase notation and convert them back to numbers. |
| [Number Base Converter](https://tools.zktww.cn/en/tools/radix-converter/) | `Radix` | Convert binary, octal, decimal, hexadecimal, and custom bases from 2 to 36 with BigInt precision. |
| [Mojibake Fixer & Encoding Recovery](https://tools.zktww.cn/en/tools/mojibake-fixer/) | `Encoding` | Automatically recover garbled text across UTF-8, GBK, Windows-1252/Latin1, and Big5 single or double encoding mismatches locally in your browser. |
| [Morse Code Translator & Audio Player](https://tools.zktww.cn/en/tools/morse-code/) | `Morse` | Translate English, numbers, punctuation, and Unicode text to and from ITU Morse code locally with adjustable WPM Web Audio playback, beacon lamp, and chart. |

### Network & Protocols (7)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [HTTP Status & MIME Reference](https://tools.zktww.cn/en/tools/http-reference/) | `Reference` | Search common HTTP status codes and MIME types, then click any entry to copy it. |
| [cURL Command Parser](https://tools.zktww.cn/en/tools/curl-parser/) | `HTTP` | Parse cURL commands locally into structured HTTP requests and generate ready-to-run JavaScript fetch, Python requests, and Go net/http code. |
| [CIDR Subnet Calculator](https://tools.zktww.cn/en/tools/cidr-calculator/) | `Networking` | Calculate IPv4 networks, broadcasts, masks, host ranges, membership, and subnet splits. |
| [IPv6 Subnet Calculator & Converter](https://tools.zktww.cn/en/tools/ipv6-calculator/) | `IPv6` | Compress and expand RFC 5952 IPv6 addresses with 128-bit BigInt precision, compute prefix ranges, /64 subnet counts, ip6.arpa PTR names, and subnet splits. |
| [HTTP Header & Security Policy Analyzer](https://tools.zktww.cn/en/tools/http-header-analyzer/) | `HTTP` | Parse raw HTTP request and response headers locally to audit Cache-Control directives, Set-Cookie attributes, CORS conflicts, HSTS, and CSP security rules. |
| [User-Agent Parser & Generator](https://tools.zktww.cn/en/tools/ua-parser/) | `UA` | Parse User-Agent strings or load Chrome, WeChat WebView and Googlebot examples. Compare reduced UA tokens with Client Hints from your current browser. |
| [DNS over HTTPS Lookup & SPF/DMARC Inspector](https://tools.zktww.cn/en/tools/dns-lookup/) | `DNS` | Query A, AAAA, CNAME, MX, TXT, NS, and CAA records directly from your browser via Cloudflare and Google DoH, and validate SPF or DMARC policies offline. |

### Text Processing (7)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [Regular Expression Tester](https://tools.zktww.cn/en/tools/regex-tester/) | `Regex` | Test JavaScript regular expressions with live highlights, capture groups, flags, and replacement previews. |
| [Text Diff](https://tools.zktww.cn/en/tools/text-diff/) | `Diff` | Compare two texts line by line and highlight additions, removals, and unchanged lines. |
| [Text Case & Line Tools](https://tools.zktww.cn/en/tools/text-case/) | `Text` | Convert camelCase, snake_case, and other naming styles, or deduplicate, sort, and clean lines. |
| [Markdown Preview & Publisher](https://tools.zktww.cn/en/tools/markdown-preview/) | `Markdown` | Render Markdown live, apply publishing themes, customize colors, and copy styled rich text or HTML. |
| [Online Word & Character Counter](https://tools.zktww.cn/en/tools/word-counter/) | `Text` | Count words (Word/WPS standard), characters with or without spaces, CJK characters, punctuation, lines, UTF-8 bytes, and reading time locally in real time. |
| [Chinese Simplified/Traditional & Pinyin](https://tools.zktww.cn/en/tools/chinese-converter/) | `Chinese / Pinyin` | Convert Simplified and Traditional Chinese offline with context disambiguation and HK/TW IT terms, or transcribe 9,600+ characters into tone-marked Pinyin. |
| [List Deduplicator & Set Operations](https://tools.zktww.cn/en/tools/list-ops/) | `Lists / Sets` | Compare two lists locally in O(N) time to compute intersection (A∩B), differences (A-B, B-A), symmetric difference, deduplicated union, and duplicate frequency counts. |

### Time & Scheduling (5)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [Timestamp Converter](https://tools.zktww.cn/en/tools/timestamp-converter/) | `Time` | Convert Unix timestamps and dates with automatic seconds/milliseconds detection, batch conversion, multiple formats, and time-zone comparison. |
| [Cron Expression Parser](https://tools.zktww.cn/en/tools/cron-tool/) | `Cron` | Parse five-field Cron expressions, explain each field, and preview the next ten run times. |
| [Time Zone Meeting Planner](https://tools.zktww.cn/en/tools/timezone-planner/) | `Time zones` | Convert Pacific Time (PT), Eastern Time (ET), UTC, Beijing, and global cities as the base zone with live DST and working-hour overlap. |
| [Date Difference Calculator](https://tools.zktww.cn/en/tools/date-calculator/) | `Dates` | Calculate calendar days, Monday-Friday business days, weeks, and year-month-day intervals, or add and subtract 30/60/90/180 days locally. |
| [Online Timer, Stopwatch & Pomodoro](https://tools.zktww.cn/en/tools/stopwatch-timer/) | `Timer` | Full-screen countdown timer, millisecond lap stopwatch, and 25/5 Pomodoro focus clock with drift-free background timing and synthesized Web Audio chimes. |

### Generators & Credentials (10)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [Password & UUID Generator](https://tools.zktww.cn/en/tools/random-generator/) | `Passwords` | Generate cryptographically strong passwords, UUID v4 values, API tokens, PIN codes, and custom random strings in batches locally with live entropy scoring. |
| [Hash Calculator](https://tools.zktww.cn/en/tools/hash-tool/) | `Hash` | Calculate MD5, SHA-1, SHA-256, and SHA-512 hashes for text or files locally in your browser. |
| [JWT Decoder & Verifier](https://tools.zktww.cn/en/tools/jwt-decoder/) | `Token` | Decode JWT headers and payloads, inspect expiration, and verify HS, RS, and ES signatures locally. |
| [QR Code Generator](https://qc.zktww.cn/) | `External` | Generate QR codes for links, text, and sharing in a separate service. |
| [Key Pair Generator](https://tools.zktww.cn/en/tools/keypair-generator/) | `Keys` | Generate Ed25519, RSA, and ECDSA key pairs locally via Web Crypto and export PEM (SPKI/PKCS#8), JWK, and OpenSSH public keys. |
| [AES Encrypt & Decrypt](https://tools.zktww.cn/en/tools/aes-tool/) | `Encryption` | Encrypt text locally with AES-256-GCM and a password. Decrypt zktool’s zkaes1: output in the same browser tool. Raw Base64, CBC and ECB inputs are not supported. |
| [X.509 Certificate Decoder](https://tools.zktww.cn/en/tools/cert-decoder/) | `Certificates` | Decode an X.509 PEM certificate or chain in your browser. Check expiry and SANs, extract the public key and compare the first certificate’s SHA-256 fingerprint. |
| [US Tax-Free Address Generator](https://tools.zktww.cn/en/tools/us-address-generator/) | `Address` | Generate real street addresses across the 5 US tax-free states and all 50 states with matched ZIP codes, area-code phone numbers, and batch export. |
| [Random Number Picker & Decision Wheel](https://tools.zktww.cn/en/tools/random-picker/) | `Random / Wheel` | Generate unbiased random integers or decimals without replacement, spin an interactive decision wheel, or draw winners and balanced teams via Web Crypto. |
| [Online Barcode Generator](https://tools.zktww.cn/en/tools/barcode-generator/) | `Barcodes` | Batch-generate ISO/GS1 standard Code 128, EAN-13, EAN-8, UPC-A, Code 39, and ITF-14 barcodes locally with auto check digits and crisp SVG/PNG export. |

### Charts & Images (8)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [Mermaid Diagram Editor](https://tools.zktww.cn/en/tools/mermaid-editor/) | `Diagrams` | Edit and render Mermaid flowcharts, sequence diagrams, and more with templates, pan and zoom, share links, and PNG/SVG export. |
| [Color Converter & Contrast Checker](https://tools.zktww.cn/en/tools/color-tool/) | `Color` | Convert HEX, RGB, and HSL colors, generate shades, and check WCAG foreground/background contrast. |
| [Image Compressor & Converter](https://tools.zktww.cn/en/tools/image-compressor/) | `Images` | Compress and convert images to WebP, JPEG, or PNG locally with adjustable quality and size. |
| [SVG Optimizer & Preview](https://tools.zktww.cn/en/tools/svg-optimizer/) | `SVG` | Optimize SVG markup locally, preview the result, and generate encoded or Base64 data URIs. |
| [CSS Length Unit Explorer](https://tools.zktww.cn/en/tools/css-length-unit/) | `CSS` | Compare px, rem, vw, and other CSS length units with adjustable visual examples. |
| [HTML Drag and Drop Playground](https://tools.zktww.cn/en/tools/drag-and-drop-playground/) | `DnD` | Test native HTML drag and drop, list sorting, file drops, and live event logs. |
| [PNG/JPG to Multi-Size ICO Generator](https://tools.zktww.cn/en/tools/ico-generator/) | `Icons` | Convert PNG, JPG, WebP, or SVG images into multi-resolution favicon.ico and Windows app icons (16x16 to 256x256) locally with rounded corners and preview. |
| [Image to PDF & Multi-Image Merger](https://tools.zktww.cn/en/tools/image-to-pdf/) | `PDF` | Combine multiple JPG, PNG, or WebP images into a multi-page A4 or fit-to-image PDF document 100% locally in your browser with page reordering and zero uploads. |

### Devices & Mobile (14)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [QR Code Scanner](https://tools.zktww.cn/en/tools/qr-scanner/) | `Scanner` | Scan QR codes online from a live camera or by dropping and pasting screenshots locally in your browser without uploading images. |
| [EXIF Viewer & Remover](https://tools.zktww.cn/en/tools/exif-viewer/) | `EXIF` | Inspect photo metadata such as capture time, device, exposure, and GPS, then export a clean copy. |
| [Device & Screen Inspector](https://tools.zktww.cn/en/tools/device-info/) | `Device` | Check screen resolution, DPR and viewport size. Estimate refresh rate, compare dimensions before and after zooming, and download a JSON device report. |
| [Touch Event Tester](https://tools.zktww.cn/en/tools/touch-tester/) | `Touch` | Test your touch screen with a 48-cell grid and full-screen trails. Check simultaneous pointers, pen pressure, tilt and the event log for interrupted strokes. |
| [Mobile Compass & Sensor Tester](https://tools.zktww.cn/en/tools/sensor-viewer/) | `Compass / Sensors` | Test your phone’s compass, gyroscope and accelerometer in the browser. Compare readings at rest and in motion, and troubleshoot missing sensor data. |
| [Online Screen & Refresh Rate Tester](https://tools.zktww.cn/en/tools/screen-tester/) | `Display` | Full-screen dead-pixel, backlight-bleed, 32-step grayscale, and RGB gradient display test with live monitor refresh rate (60Hz–240Hz) measurement. |
| [Online Keyboard Tester](https://tools.zktww.cn/en/tools/keyboard-tester/) | `Keyboard` | Test mechanical and laptop keyboards in your browser across 104, TKL, 75%, and Mac layouts with live NKRO rollover peak and <80ms key-chatter detection. |
| [Online Mouse Tester](https://tools.zktww.cn/en/tools/mouse-tester/) | `Mouse` | Check left, right, middle, and side mouse buttons for <80ms double-click switch faults, reverse scroll-wheel glitches, 125Hz–8000Hz polling rate, and CPS. |
| [Microphone & Stereo Speaker Tester](https://tools.zktww.cn/en/tools/audio-tester/) | `Audio` | Test microphone input waveform, spectrum, estimated dB level, and 3s local playback, plus left/right headphone stereo channels, phase, and 165Hz water eject. |
| [Online Gamepad Tester](https://tools.zktww.cn/en/tools/gamepad-tester/) | `Gamepad` | Test Xbox, PlayStation DualSense, Switch Pro, and USB/Bluetooth controllers online: inspect analog stick drift, circularity error %, triggers, and rumble. |
| [Online Webcam Tester](https://tools.zktww.cn/en/tools/webcam-tester/) | `Webcam` | Test built-in or USB webcams locally in your browser: verify output resolution (720p/1080p/4K), live FPS, mirror preview, black-screen shutter, and snapshots. |
| [Reaction Time & Aim Tester](https://tools.zktww.cn/en/tools/reaction-tester/) | `Reflex` | Measure millisecond visual color reflex, 880 Hz audio reflex, and 15-target mouse aiming speed with zero-latency pointerdown sampling and 5-round averages. |
| [Online 1:1 Screen Ruler](https://tools.zktww.cn/en/tools/online-ruler/) | `Ruler` | Measure real-world lengths in millimeters, centimeters, and inches on your screen with a draggable caliper cursor and 1:1 bank-card (85.60 mm) or PPI calibration. |
| [Online Decibel & Sound Level Meter](https://tools.zktww.cn/en/tools/decibel-meter/) | `Noise / dB` | Measure live ambient sound levels (estimated dB SPL and raw dBFS), average/peak/floor stats, and 60s noise trends locally via un-compressed Web Audio input. |

### Quick Reference (8)

| Tool | Tag | Description |
| :--- | :--- | :--- |
| [Emoji Library](https://tools.zktww.cn/en/tools/emoji-tool/) | `Unicode` | Browse and search Emoji by category, keep favorites and recents, switch skin tones, and copy with one click. |
| [chmod Permission Calculator](https://tools.zktww.cn/en/tools/chmod-calculator/) | `Linux` | Convert chmod 755, 644 or 600 to rwx permissions and copy the Linux command. Compare what umask 022, 027 and 077 do to new files and directories. |
| [Chinese ID Checksum Calculator](https://tools.zktww.cn/en/tools/id-card-checker/) | `Identity` | Calculate or verify the 18th check digit (0–9 or X) of a Chinese resident ID under GB 11643-1999, and inspect the 6-digit region, birth date, and gender. |
| [China Unified Social Credit Code Validator](https://tools.zktww.cn/en/tools/credit-code-checker/) | `Identity` | Calculate or verify 18-character Chinese Unified Social Credit Codes (GB 32100-2015 MOD 31 + GB 11714) with step-by-step weights and test generation. |
| [Universal Unit Converter](https://tools.zktww.cn/en/tools/unit-converter/) | `Units` | Convert length, weight, area, volume, temperature, tire pressure (bar/psi), digital storage (GB vs GiB), and network bandwidth (Mbps to MB/s) live. |
| [VAT & Tax-Inclusive/Exclusive Calculator](https://tools.zktww.cn/en/tools/vat-calculator/) | `Tax / Finance` | Split tax-inclusive totals into net price and VAT or add 13%, 9%, 6%, 3%, 1%, or custom tax rates with cent-exact invoice rounding and Chinese RMB uppercase. |
| [Bank Card Luhn Validator & Test Generator](https://tools.zktww.cn/en/tools/bank-card-validator/) | `Checksum` | Validate 12–19 digit payment card numbers using the ISO/IEC 7812 Luhn (MOD 10) checksum, detect UnionPay/Visa/Mastercard IIN ranges, and generate QA test numbers. |
| [ASCII Table & KeyCode Reference](https://tools.zktww.cn/en/tools/ascii-table/) | `ASCII` | Complete 0–127 US-ASCII control and printable character chart (DEC, HEX, BIN, OCT, escapes) with live search, text-to-ASCII converter, and keyboard KeyCode inspector. |
<!-- TOOLS:END -->

> This catalog is generated automatically from [`src/data/registry.js`](./src/data/registry.js) and [`src/data/i18n.js`](./src/data/i18n.js) via `pnpm docs:tools` and verified in CI.

## 🚀 Getting Started

Prerequisites: **Node.js >= 22.23.4** (see [`.nvmrc`](./.nvmrc)) and **pnpm >= 9**.

```bash
# 1. Clone & install dependencies
git clone https://github.com/zktww/zktool.git
cd zktool
pnpm install

# 2. Start local dev server (generates localized pages + starts Astro HMR)
pnpm dev

# 3. Run type checks, unit tests, and production static build
pnpm check
pnpm test
pnpm build

# 4. Preview the static dist/ bundle locally
pnpm preview
```

Install Chromium once with `pnpm exec playwright install --only-shell chromium`, then run `pnpm quality`. For cross-browser coverage, also run `pnpm exec playwright install firefox webkit` and `pnpm test:compat`. On main pushes CI waits for the production domain to serve the matching commit before running its read-only audit. See [quality checks](docs/ARCHITECTURE.md#quality).

Deployment: `pnpm build` outputs a standalone static `dist/` folder ready for Vercel, Cloudflare Pages, Netlify, GitHub Pages, or any static CDN/Nginx host with zero backend runtime.

## 🏗️ Project Layout

```text
zktool/
├── src/
│   ├── components/          Astro shell, home directory, and hydrated language switch
│   ├── layouts/             Base HTML layout, SEO metadata, and theme bootstrap
│   ├── pages/               Static routes for Chinese (/) and English (/en/) pages
│   ├── data/
│   │   ├── registry.js      Single source of truth for tool metadata, groups & layout tiers
│   │   ├── i18n.js          English tool titles, descriptions, tags, and shell UI strings
│   │   ├── tool-ui-en.mjs   Per-tool English UI & inline-script translation dictionaries
│   │   ├── tool-help-en.mjs English SEO introductions and structured FAQs
│   │   └── i18n/            Shared English dictionary (common-en.mjs)
│   ├── lib/                 Legacy HTML tool loader (legacy.ts)
│   └── tools/               Hand-maintained tool sources (one directory per tool)
├── public/
│   ├── assets/              Craft Bento CSS tokens, command palette, and runtime toolkit
│   ├── tools/               Static runtime datasets (e.g., Emoji groups & annotations)
│   └── sw.js                PWA Service Worker
├── scripts/                 i18n generator, README table sync, asset hashing & dist verifier
├── tests/                   Node test suite (privacy drafts, custom selects, dictionary checks)
└── docs/                    Architecture deep dive (ARCHITECTURE.md) & screenshots
```

See **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)** for a full walkthrough of the build pipeline, asset hashing, and privacy architecture.

## 🤝 Contributing & License

Contributions, bug reports, and new browser-local tool ideas are welcome!

- [Contributing Guide (`CONTRIBUTING.md`)](./CONTRIBUTING.md)
- [Changelog (`CHANGELOG.md`)](./CHANGELOG.md)
- [Security Policy (`SECURITY.md`)](./SECURITY.md)

Licensed under the **[MIT License](./LICENSE)**.

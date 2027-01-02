// Comprehensive English SEO copy, search-intent titles, and structured FAQs for all 44 local tools.
export const toolHelpEn = {
  'timestamp-converter': {
    title: 'Unix Timestamp Converter - Epoch to Date & Time Zone Tool | zktool',
    intro: 'Convert Unix epoch timestamps (seconds or milliseconds) to human-readable ISO 8601 and local dates, or convert calendar dates back to Unix timestamps. Supports batch line-by-line conversion, live current epoch readout, and instant comparison across global IANA time zones — 100% locally in your browser.',
    faqs: [
      ['How do I tell Unix seconds apart from milliseconds?', 'Check the source field first. Auto mode treats up to 11 digits as seconds and 12 or more as milliseconds. That works for typical modern dates, but an early millisecond timestamp can be short too. Set the unit explicitly if you know it.'],
      ['Does a Unix timestamp depend on my time zone?', 'No. Unix epoch time always counts elapsed seconds from UTC midnight on January 1, 1970. Only the formatted calendar date and clock time change depending on the selected time zone.'],
      ['What is the Year 2038 problem?', 'Legacy 32-bit signed integers overflow on 2038-01-19T03:14:07Z (2,147,483,647 seconds). Modern 64-bit systems and JavaScript numbers safely handle dates far beyond 2038.']
    ]
  },
  'json-formatter': {
    title: 'JSON Formatter & Validator - Online Beautifier, Tree View | zktool',
    intro: 'Validate, pretty-print, minify, sort keys, escape, and inspect JSON payloads with syntax highlighting and an interactive collapsible tree view. Built on native browser JSON.parse with exact line-and-column error pinpointing and big-integer precision warnings; your payloads never leave your device.',
    faqs: [
      ['Why does valid JavaScript object syntax fail JSON validation?', 'Strict RFC 8259 JSON requires double-quoted keys and strings, forbids trailing commas, and does not allow comments, undefined, or single quotes.'],
      ['Why did a long 64-bit ID change its last digits?', 'IEEE-754 double-precision numbers in JavaScript lose integer precision above Number.MAX_SAFE_INTEGER (9,007,199,254,740,991). Keep 64-bit Snowflake or database IDs serialized as strings.'],
      ['Is my API response uploaded to a server?', 'Never. Formatting, minification, key sorting, and tree rendering run entirely in your browser tab with zero network requests.']
    ]
  },
  'emoji-tool': {
    title: 'Emoji Picker & Unicode Copy - Skin Tones, Hex Codes | zktool',
    intro: 'Search and browse standard Unicode emojis by English or Chinese keywords, switch Fitzpatrick skin-tone modifiers, inspect hex code points and shortcodes, and copy characters with a single click. Favorites and recent picks are saved locally in your browser.',
    faqs: [
      ['Why does an emoji look different across Windows, macOS, iOS, and Android?', 'Unicode standardizes only the abstract code point and meaning, while each operating system ships its own color emoji font (Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji).'],
      ['How do skin-tone modifiers work in Unicode?', 'Skin-tone emojis combine a base human emoji with one of five Fitzpatrick modifier code points (U+1F3FB through U+1F3FF) so the sequence renders as a single glyph.'],
      ['Why do some compound emojis split into multiple characters?', 'Family, profession, and flag emojis join multiple code points using Zero-Width Joiners (U+200D) or regional indicator pairs. Older fonts without ZWJ support display the parts separately.']
    ]
  },
  'mermaid-editor': {
    title: 'Mermaid Live Editor - Flowchart & Sequence Diagram Maker | zktool',
    intro: 'Write and preview Mermaid diagrams in real time, including flowcharts, sequence diagrams, class diagrams, state machines, ER models, Gantt charts, and mind maps. Includes starter templates, pan-and-zoom canvas controls, URL state sharing, and crisp SVG or high-DPI PNG export.',
    faqs: [
      ['Should I export SVG or PNG for documentation?', 'Export SVG for web pages, wikis, and PDFs where infinite vector sharpness matters; export PNG when pasting into slide decks, chat apps, or issue trackers that block inline SVG.'],
      ['What information is stored in a shared link?', 'The editor stores a Base64-encoded copy of the source in the #code= fragment. Anyone with that link can read the diagram. To share an unmodified worked template, copy its template page URL instead.'],
      ['Why did a node label with parentheses cause a syntax error?', 'Parentheses and brackets have special shape meanings in Mermaid flowcharts. Wrap labels containing special characters in double quotes, such as A["Step (Optional)"].']
    ]
  },
  'url-codec': {
    title: 'URL Encoder & Decoder - Percent-Encoding, Query Parser | zktool',
    intro: 'Encode and decode URLs and URI components with full UTF-8 safety, inspect query strings in a structured key-value table, and convert between URLSearchParams strings and JSON objects. Ideal for debugging webhook callbacks, OAuth redirects, and API query parameters.',
    faqs: [
      ['What is the difference between encodeURI and encodeURIComponent?', 'encodeURI preserves reserved URL delimiters (: / ? # & =) so a full URL stays intact, whereas encodeURIComponent encodes delimiters too and should be used on individual query parameter values.'],
      ['Why are spaces sometimes encoded as + instead of %20?', 'HTML form submissions (application/x-www-form-urlencoded) encode spaces as +, while RFC 3986 URI percent-encoding uses %20. Toggle the + option when decoding form query strings.'],
      ['Is URL encoding a form of encryption?', 'No. Percent-encoding only makes non-ASCII and reserved characters safe for transport in URLs and can be decoded by anyone without a key.']
    ]
  },
  'base64-converter': {
    title: 'Base64 Encoder & Decoder - UTF-8 Text, Hex, Unicode | zktool',
    intro: 'Encode and decode UTF-8 text to and from Base64, hexadecimal byte strings, and \\uXXXX Unicode escape sequences without garbling multi-byte characters or emojis. Displays live character and UTF-8 byte counts entirely in your browser.',
    faqs: [
      ['Why does window.btoa() throw an error on non-ASCII text?', 'Native btoa() only accepts Latin-1 single-byte characters. This tool encodes strings to UTF-8 bytes via TextEncoder first so CJK text and emojis round-trip cleanly.'],
      ['How much larger is Base64 compared to raw binary?', 'Base64 maps every 3 bytes (24 bits) into 4 ASCII characters, increasing payload size by roughly 33% plus optional = padding characters.'],
      ['Does Base64 protect sensitive credentials?', 'No. Base64 is a public binary-to-text encoding (such as in HTTP Basic Auth headers), not encryption. Always use TLS and proper encryption for secrets.']
    ]
  },
  'regex-tester': {
    title: 'Regex Tester & Debugger - Live JavaScript RegExp Tool | zktool',
    intro: 'Test and debug JavaScript regular expressions in real time with visual match highlighting, numbered and named capture group inspection, flag toggles (g, i, m, s, u), replacement preview, and catastrophic-backtracking timeout protection.',
    faqs: [
      ['Why does my PCRE or Python regex behave differently here?', 'This tester runs on the standard ECMAScript (JavaScript) RegExp engine. Certain PCRE features like atomic groups or recursive patterns are not part of JavaScript RegExp.'],
      ['What happens if a pattern triggers catastrophic backtracking?', 'Execution runs with a watchdog timeout in a background worker context and aborts runaway backtracking before it can freeze your browser tab.'],
      ['How do I reference capture groups in the replacement field?', 'Use $1, $2 for numbered capture groups, $<name> for named groups (?<name>...), $& for the entire match, and $$ for a literal dollar sign.']
    ]
  },
  'random-generator': {
    title: 'UUID v4 & Password Generator - Secure Web Crypto Tool | zktool',
    intro: 'Generate cryptographically strong UUID v4 identifiers, high-entropy passwords, URL-safe API tokens, numeric PINs, and custom-alphabet strings in batches up to 200 items. Powered by browser Web Crypto (crypto.getRandomValues) with rejection sampling to eliminate modulo bias.',
    faqs: [
      ['Why use crypto.getRandomValues instead of Math.random()?', 'Math.random() is a predictable pseudo-random generator unsuitable for security credentials. Web Crypto draws from the operating system CSPRNG.'],
      ['Can two randomly generated UUID v4 values collide?', 'A UUID v4 contains 122 random bits. You would need to generate roughly 2.71 quintillion UUIDs to reach even a 50% collision probability.'],
      ['How many bits of entropy make a strong password?', 'Aim for at least 80 bits of entropy for user accounts and 128+ bits for API keys and master secrets. The live badge calculates length × log2(alphabet size) automatically.']
    ]
  },
  'cron-tool': {
    title: 'Cron Expression Parser - Crontab Guide & Next 10 Runs | zktool',
    intro: 'Parse standard 5-field Linux crontab expressions (minute, hour, day of month, month, day of week), inspect human-readable field breakdowns, and preview the exact next 10 scheduled execution timestamps in your local time zone.',
    faqs: [
      ['What are the five fields in a standard crontab expression?', 'From left to right: Minute (0–59), Hour (0–23), Day of Month (1–31), Month (1–12), and Day of Week (0–7, where both 0 and 7 represent Sunday).'],
      ['How do step (/) and range (-) operators work together?', 'A pattern like */15 in the minute field runs every 15 minutes (0, 15, 30, 45), while 9-17/2 in the hour field runs every 2 hours between 9:00 and 17:00.'],
      ['Why are 6-field or 7-field Quartz expressions rejected?', 'Quartz, Spring, and AWS EventBridge add a seconds or year field and special ?/L/W tokens. This parser targets standard POSIX 5-field crontab syntax.']
    ]
  },
  'color-tool': {
    title: 'Color Converter & WCAG Contrast Checker - HEX, RGB, HSL | zktool',
    intro: 'Convert colors seamlessly between HEX, RGB, and HSL notations, generate a 10-step tint-and-shade palette, and verify foreground/background contrast ratios against WCAG 2.1 AA and AAA accessibility thresholds for normal and large text.',
    faqs: [
      ['What contrast ratio is required for WCAG AA and AAA compliance?', 'WCAG 2.1 AA requires at least 4.5:1 for normal body text and 3:1 for large text (18pt+ or 14pt bold). AAA raises the bar to 7:1 for normal text and 4.5:1 for large text.'],
      ['When is HSL easier to work with than HEX or RGB?', 'HSL separates Hue (0–360°), Saturation, and Lightness, making it effortless to derive hover states, muted borders, and dark-mode surface scales from one brand hue.'],
      ['Does passing contrast guarantee full visual accessibility?', 'Contrast covers luminance legibility, but accessible UI should also avoid relying on color alone to convey status—pair red/green states with icons or text labels.']
    ]
  },
  'text-diff': {
    title: 'Online Text Diff Checker - Side-by-Side Line Compare | zktool',
    intro: 'Compare two text snippets, configuration files, code blocks, or log outputs line by line to highlight added, removed, and unchanged lines. Runs 100% locally in your browser so proprietary source code and production configs never leave your machine.',
    faqs: [
      ['Are my config files or code snippets uploaded anywhere?', 'No. The LCS diff algorithm executes entirely inside your browser memory with zero server communication.'],
      ['Does whitespace or trailing spaces count as a line change?', 'Yes. Line-level comparison checks exact character equality on each line, making it easy to spot accidental indentation changes or trailing spaces in YAML and ENV files.'],
      ['How can I reverse the comparison direction quickly?', 'Click Swap sides to exchange the original (left) and modified (right) inputs and recompute additions vs. deletions immediately.']
    ]
  },
  'hash-tool': {
    title: 'Online Hash Calculator - MD5, SHA-1, SHA-256 & SHA-512 | zktool',
    intro: 'A digest is a fingerprint, not encrypted text. To check a download, drop the original file into the calculator, choose the same algorithm as the publisher, and compare the entire checksum with the value from a trusted source. No file upload is required.',
    faqs: [
      ['Can a SHA-256 or MD5 hash be decrypted back to the original text?', 'No. Cryptographic hash functions are one-way digests—not encryption. Anyone matching a hash uses precomputed rainbow tables or brute-force guessing.'],
      ['Which hash algorithm should I use today?', 'Use SHA-256 or SHA-512 for file integrity verification and digital signatures. MD5 and SHA-1 suffer from practical collision attacks and should only be used for legacy checksums.'],
      ['Should I hash user passwords directly with SHA-256?', 'No. Fast hashes are vulnerable to GPU brute-forcing. Always use a dedicated slow, salted key-derivation function such as Argon2id, bcrypt, scrypt, or PBKDF2.']
    ]
  },
  'jwt-decoder': {
    title: 'JWT Decoder & Verifier - Inspect Claims, HS/RS/ES Keys | zktool',
    intro: 'Decode JSON Web Tokens (JWS) locally to inspect JOSE headers, payload claims, and human-readable exp/iat/nbf timestamps, and optionally verify HMAC (HS256/384/512), RSA (RS256/PS256), or ECDSA (ES256/384) signatures using Web Crypto without sending tokens over the network.',
    faqs: [
      ['Is pasting a production JWT into an online tool safe?', 'Never paste live bearer tokens into server-backed websites. This tool processes tokens strictly in local browser memory with draft saving disabled by default unless you opt in.'],
      ['Does decoding a JWT mean its claims are authentic?', 'No. The header and payload are merely Base64URL-encoded JSON. Anyone can forge claims unless the recipient verifies the cryptographic signature and checks iss, aud, and exp.'],
      ['What key format should I supply to verify RS256 or ES256?', 'Provide the issuer public key in SPKI PEM format (-----BEGIN PUBLIC KEY-----) or as a JWK JSON object. For HS256, enter the shared HMAC secret string.']
    ]
  },
  'json-converter': {
    title: 'JSON Converter - JSON to YAML, TypeScript, Go & CSV | zktool',
    intro: 'Transform JSON documents into clean YAML configs, TypeScript interfaces, Go struct definitions with json tags, or RFC 4180 CSV spreadsheets in one click. Everything runs locally in your browser for instant scaffolding and data export.',
    faqs: [
      ['What JSON structure is required for CSV export?', 'CSV conversion expects a top-level array of flat or consistent objects, such as [{"id":1,"name":"Ada"},{"id":2,"name":"Alan"}], where object keys become column headers.'],
      ['Are generated TypeScript interfaces and Go structs production-complete?', 'They infer types from the sample payload you paste. Always review nullable fields, union types, empty arrays, and integer vs. float distinctions against your API contract.'],
      ['Are nested objects supported when converting JSON to TypeScript or Go?', 'Yes. Nested objects and arrays of objects are extracted into typed child structures automatically.']
    ]
  },
  'text-case': {
    title: 'Case Converter & Line Sorter - camelCase, snake_case | zktool',
    intro: 'Convert identifier naming styles between camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE, or clean up multi-line lists with A–Z / Z–A sorting, deduplication, line reversal, blank-line removal, and live character/line counts.',
    faqs: [
      ['How does word splitting handle mixed identifiers like getHTTPResponseCode?', 'The tokenizer detects boundaries between lowercase-to-uppercase transitions, acronym runs, underscores, hyphens, and spaces before rejoining words in your target convention.'],
      ['Can I chain multiple operations such as trim, deduplicate, and sort?', 'Yes. Run one operation, click Replace input with result to promote the output to the input box, and apply the next transformation.'],
      ['Does deduplication preserve the original line order?', 'Yes. Deduplicate keeps the first occurrence of each unique line in its original order and removes subsequent duplicates.']
    ]
  },
  'image-compressor': {
    title: 'Image Compressor & Converter - Local WebP, JPEG, PNG | zktool',
    intro: 'Compress and convert images to WebP, JPEG, or PNG locally using the browser Canvas API, optionally downscaling maximum dimensions while comparing before-and-after file sizes side by side. Private photos and assets are never uploaded.',
    faqs: [
      ['Why did converting an image to PNG increase its file size?', 'PNG uses lossless compression and ignores the lossy quality slider. Photographs compress dramatically smaller in WebP or JPEG than in PNG.'],
      ['Which format gives the best web performance?', 'WebP typically achieves 25–35% smaller file sizes than JPEG at equivalent visual quality while also supporting alpha transparency, and is supported by all modern browsers.'],
      ['Does re-encoding via Canvas strip EXIF metadata?', 'Yes. Rendering an image onto an HTML5 Canvas exports pixel data only, naturally stripping camera EXIF and GPS tags from the downloaded file.']
    ]
  },
  'http-reference': {
    title: 'HTTP Status Codes & MIME Types Reference - 1xx to 5xx | zktool',
    intro: 'Quickly search standard HTTP response status codes (1xx–5xx) with practical debugging hints alongside common Content-Type MIME mappings and file extensions. Click any status code or MIME string to copy it straight to your clipboard.',
    faqs: [
      ['What is the exact difference between 401 Unauthorized and 403 Forbidden?', '401 means unauthenticated—missing, invalid, or expired credentials. 403 means authenticated (or identity irrelevant) but lacking permission to access the resource.'],
      ['How do I debug 502 Bad Gateway vs. 504 Gateway Timeout?', '502 indicates your reverse proxy (Nginx, Cloudflare, ALB) received an invalid or crashed upstream response; 504 means the upstream server failed to respond before the timeout expired.'],
      ['Which MIME type should I use for binary downloads vs. JSON APIs?', 'Use application/json; charset=utf-8 for JSON responses, and application/octet-stream for generic arbitrary binary downloads.']
    ]
  },
  'unicode-inspector': {
    title: 'Unicode Inspector: Zero-Width Decoder & Steganography | zktool',
    intro: 'U+200B is a zero-width space. U+FEFF at the start of a file can be a byte order mark (BOM). U+00A0 is a non-breaking space that looks like a regular space (U+0020). Check the code points before cleaning a copy.',
    faqs: [
      ['What is zero-width steganography and how do I decode or encode hidden text?', 'Zero-width steganography hides secret text inside ordinary sentences using invisible characters such as U+200B, U+200C, U+200D and U+FEFF. Paste suspicious text at the top to auto-decode across 330k, zero-width-lib, binary zero-width, variation selectors and Unicode tags, or use the encoder panel below to embed a hidden message.'],
      ['Why does 🚀 use two UTF-16 units?', 'The single code point U+1F680 uses the surrogate pair D83D DE80 in UTF-16 and four bytes F0 9F 9A 80 in UTF-8. Neither length counts the glyphs you see.'],
      ['Does cleaning preserve spaces and line breaks?', 'Regular spaces, line breaks and tabs stay. Cleaning deletes flagged characters, including non-breaking spaces, joiners and variation selectors. Replace non-breaking spaces with ordinary spaces first if you need to keep words apart.'],
      ['Why are invisible characters detected but no message decoded?', 'Formatting marks and emoji joiners may carry no message. Load the steganography example to see a known 330k result. The tool also tries zero-width-lib, binary zero-width, variation selectors and Unicode tags. Forwarding can strip characters and prevent recovery.'],
      ['Why does the list stop at 300 rows?', 'The list shows the first 300 code points to keep the page responsive. Counts and cleanup cover the entire input. Paste shorter sections to locate later characters.']
    ]
  },
  'sql-formatter': {
    title: 'Online SQL Formatter - MySQL, PostgreSQL & Standard SQL | zktool',
    intro: 'Beautify or minify complex SQL queries locally in your browser with support for Standard SQL, MySQL, MariaDB, PostgreSQL, SQLite, T-SQL, and BigQuery dialects, configurable indentation, and uppercase/lowercase keyword styling.',
    faqs: [
      ['Does formatting validate database table schemas or run my SQL?', 'No. The formatter parses lexical SQL structure purely for indentation and readability inside your browser without connecting to any database.'],
      ['Are database table names or query literals sent over the network?', 'Never. Production queries, customer filters, and schema names stay 100% inside your local browser tab.'],
      ['What does Minify to one line do to SQL comments?', 'Minification strips -- line comments and /* */ block comments before collapsing whitespace, preventing commented-out clauses from breaking single-line queries!']
    ]
  },
  'yaml-converter': {
    title: 'YAML to JSON Converter & YAML Syntax Validator Online | zktool',
    intro: 'Convert seamlessly between YAML and JSON in both directions and validate YAML syntax as you type with exact line-and-column error reporting. Perfect for debugging Kubernetes manifests, GitHub Actions workflows, and Docker Compose files locally.',
    faqs: [
      ['Why does YAML reject Tab characters for indentation?', 'The YAML specification mandates spaces for indentation because tab stops vary across editors, which would make structural nesting ambiguous.'],
      ['Why did unquoted NO, ON, or version 3.10 parse unexpectedly in YAML?', 'YAML 1.1 treats bare yes/no/on/off as booleans and unquoted 3.10 as the float 3.1. Always quote version strings ("3.10") and country codes ("NO") in YAML configs.'],
      ['Do YAML comments survive a YAML → JSON → YAML round trip?', 'No. Standard JSON does not support comments, so converting YAML to JSON discards # comments. Keep your original YAML file as the source of truth.']
    ]
  },
  'curl-parser': {
    title: 'cURL to Fetch, Python & Go Converter - Online Parser | zktool',
    intro: 'Paste any cURL command (such as Copy as cURL from Chrome DevTools) to inspect its HTTP method, URL, query parameters, headers, cookies, Basic auth, and request body, and generate ready-to-run JavaScript fetch(), Python requests, and Go net/http snippets locally.',
    faqs: [
      ['Are Authorization headers or cookies in my pasted cURL saved or uploaded?', 'Never uploaded, and draft persistence is disabled by default on this sensitive tool so bearer tokens and session cookies are not written to localStorage unless you explicitly opt in.'],
      ['Why can a converted fetch() call fail in the browser when cURL succeeded?', 'Browsers enforce CORS preflight policies and forbid setting restricted headers like Host, Origin, or User-Agent from client-side JavaScript, whereas CLI cURL has no CORS restrictions.'],
      ['Does the parser handle multiline backslash continuations and quoted JSON?', 'Yes. Single quotes, double quotes, ANSI-C $\'...\' escapes, and trailing \\ line continuations from bash/zsh are tokenized accurately.']
    ]
  },
  'html-entities': {
    title: 'HTML Entity Encoder & Decoder - Named, Decimal, Hex | zktool',
    intro: 'Convert reserved HTML characters (&, <, >, ", \') and non-ASCII symbols to and from named (&amp;, &copy;), decimal (&#169;), or hexadecimal (&#xA9;) HTML entities, complete with a searchable click-to-copy entity reference table.',
    faqs: [
      ['When should I use Encode (required only) vs. encoding all characters?', 'For normal HTML text and attributes, escaping only the five syntax-sensitive characters (& < > " \') keeps UTF-8 source readable while preventing markup breakage.'],
      ['Why prefer numeric entities in XML or XHTML?', 'XML predefines only five named entities (&amp;, &lt;, &gt;, &quot;, &apos;). Numeric character references like &#160; work identically in both HTML5 and strict XML parsers.'],
      ['Is HTML entity encoding enough to prevent all XSS vulnerabilities?', 'Entity encoding protects text inside HTML elements and quoted attributes, but untrusted data placed inside href="javascript:...", inline event handlers, or <script> blocks requires context-specific sanitization.']
    ]
  },
  'keypair-generator': {
    title: 'Ed25519, RSA & ECDSA Key Pair Generator - PEM, OpenSSH | zktool',
    intro: 'Generate asymmetric public/private key pairs directly in your browser using the Web Crypto API, supporting Ed25519, RSASSA-PKCS1-v1_5, RSA-PSS (2048/3072/4096-bit), and ECDSA (P-256, P-384, P-521) with one-click SPKI/PKCS#8 PEM, JWK, and OpenSSH authorized_keys export.',
    faqs: [
      ['Is my private key ever transmitted over the internet?', 'Never. Key generation uses native window.crypto.subtle.generateKey() inside your browser memory and works completely offline.'],
      ['Should I choose RSA, ECDSA P-256, or Ed25519 for new projects?', 'Prefer Ed25519 or ECDSA P-256 (ES256) for compact keys and fast signing; choose RSA-2048 or RSA-3072 when integrating with legacy systems that only support RS256.'],
      ['What PEM formats are exported by this tool?', 'Public keys are exported as standard X.509 SubjectPublicKeyInfo (BEGIN PUBLIC KEY) and private keys as unencrypted PKCS#8 (BEGIN PRIVATE KEY).']
    ]
  },
  'markdown-preview': {
    title: 'Online Markdown Editor & Live Preview - Rich HTML Copy | zktool',
    intro: 'Write GitHub-flavored Markdown with instant side-by-side live rendering, customizable typography themes and brand accent colors, Mac-style code blocks, external-link footnotes, distraction-free full-screen mode, and inline-styled HTML copy for rich-text publishers.',
    faqs: [
      ['Why does Copy to publisher inline CSS styles on every element?', 'Many rich-text CMS and newsletter editors strip <style> tags upon paste. Inlining computed styles directly onto HTML elements preserves typography, callouts, and code block formatting.'],
      ['Is raw HTML inside Markdown sanitized?', 'Yes. Rendered output is sanitized locally to strip unsafe script tags and inline event handlers while preserving clean formatting markup.'],
      ['Where are my Markdown drafts saved?', 'Drafts are saved automatically in your current browser localStorage so accidental refreshes never lose your writing, and nothing is uploaded to a server.']
    ]
  },
  'timezone-planner': {
    title: 'Time Zone Converter & Meeting Planner - PT, ET, UTC | zktool',
    intro: 'Convert times and plan international meetings across Pacific Time (PT — PST/PDT), Eastern Time (ET), UTC, Beijing, London, Tokyo, and 19 global time zones. Switch any zone to be the base with one click, inspect live UTC offsets and DST status via the browser Intl API, and click cells on the 24-hour overlap timeline to pick a meeting slot.',
    faqs: [
      ['Does Pacific Time (PT) automatically switch between PST (UTC-8) and PDT (UTC-7)?', 'Yes. Pacific Time uses IANA zone America/Los_Angeles via Intl.DateTimeFormat, automatically applying PST (UTC-8) in winter and PDT (UTC-7) during Daylight Saving Time for the exact date you select.'],
      ['How do I convert a Pacific Time event or meeting into other time zones?', 'Click the Pacific Time (PT) quick-base button (or choose Pacific Time in Base time zone) and enter the date and time. Every other row updates immediately with local date, weekday, hour difference, and working-hours status.'],
      ['How do I find the best meeting slot across US, Europe, and Asia?', 'Scan the 24-hour comparison grid for columns where all rows show green (09:00–18:00 working hours) or amber (edge hours), then click any cell to jump directly to that hour.']
    ]
  },
  'date-calculator': {
    title: 'Date Difference Calculator - Business Days, Add Dates | zktool',
    intro: 'Calculate the exact number of calendar days, Monday–Friday business days, weeks, and year-month-day intervals between any two dates, or add and subtract days, business days, weeks, months, and years from a base date.',
    faqs: [
      ['How do Include start date and Include end date affect the total?', 'By default, date difference measures elapsed days (end minus start, e.g., Jan 1 to Jan 2 = 1 day). Enabling both checkboxes counts inclusive span days (Jan 1 through Jan 2 = 2 days).'],
      ['Does the business-day count exclude public holidays?', 'Business-day mode excludes Saturdays and Sundays consistently across all regions. Because statutory holidays and make-up workdays vary by country, subtract local holidays manually when needed.'],
      ['How does adding months handle month-end dates like January 31?', 'Calendar arithmetic clamps month-end dates cleanly so adding 1 month to January 31 lands on February 28 (or February 29 in a leap year) rather than overflowing into March.']
    ]
  },
  'docker-compose-converter': {
    title: 'Docker Run to Docker Compose Converter - YAML Generator | zktool',
    intro: 'Convert a docker run command into a Compose service locally. The worked Nginx example shows how to preserve a loopback-only port binding and a read-only bind mount. Check any warnings before using the generated YAML.',
    faqs: [
      ['Are secrets passed via -e MYSQL_ROOT_PASSWORD=... safe here?', 'Commands are parsed 100% locally in your browser and draft persistence is off by default for privacy. For production Compose files, move inline secrets into a .env file or Docker secrets.'],
      ['Why does --rm show a warning during conversion?', 'docker run --rm deletes a one-off container on exit, which has no direct permanent field in a long-running Compose service; run one-off tasks with docker compose run --rm instead.'],
      ['How should I verify the generated compose.yaml before deploying?', 'Run docker compose config in your project directory to validate schema syntax, variable interpolation, and volume paths against your installed Docker Engine version.']
    ]
  },
  'rmb-uppercase': {
    title: 'Chinese RMB Uppercase Converter - Formal Finance Amount | zktool',
    intro: 'Convert numeric Renminbi (CNY/RMB) figures up to 16 integer digits and 2 decimal places into formal Chinese financial uppercase numerals (yuan, jiao, fen, and whole-amount suffixes), or reverse-parse formal uppercase strings back to exact decimal numbers without floating-point rounding errors.',
    faqs: [
      ['Why do mainland Chinese invoices and contracts require formal uppercase numerals?', 'Formal financial characters have intricate stroke patterns designed to prevent forgery and manual alteration on checks, receipts, and contracts—unlike simple everyday numerals which are easy to modify.'],
      ['Why is the converted output still written in Chinese characters on the English page?', 'Formal Chinese financial notation is the exact target format required by mainland Chinese banking and accounting forms. Always verify the converted characters against your numeric figure before filing.'],
      ['How does the converter avoid JavaScript floating-point bugs like 0.1 + 0.2?', 'All parsing and conversion operate directly on validated integer and cent digit strings rather than IEEE-754 floats, guaranteeing exact cent-level accuracy up to trillions.']
    ]
  },
  'chmod-calculator': {
    title: 'chmod Calculator – Linux Permissions, rwx & umask | zktool',
    intro: 'Convert Linux and macOS file permissions interactively between owner/group/others rwx checkboxes, 3-digit or 4-digit octal modes (such as 755, 644, 600, 4755), symbolic notation (-rwxr-xr-x), and ready-to-copy chmod CLI commands including setuid, setgid, and sticky bits.',
    faqs: [
      ['What is the difference between chmod 644 and chmod 755?', '644 (rw-r--r--) lets the owner read/write and everyone else read—the standard for regular files. 755 (rwxr-xr-x) adds execute permission, which directories need so users can cd into them and scripts/binaries need to run.'],
      ['Why does SSH refuse private keys unless permissions are chmod 600?', 'OpenSSH rejects ~/.ssh/id_ed25519 or id_rsa if group or others have any read/write access. chmod 600 (rw-------) restricts access strictly to the file owner, and ~/.ssh itself should be 700.'],
      ['What do the 4th leading octal digits (setuid 4, setgid 2, sticky 1) do?', 'Setuid (4000) runs an executable with the file owner UID; setgid (2000) on a shared directory makes new files inherit the directory group; sticky bit (1000, as in 1777 on /tmp) prevents users from deleting files owned by others.']
    ]
  },
  'svg-optimizer': {
    title: 'Online SVG Optimizer & Minifier - Clean SVG, Data URI | zktool',
    intro: 'Minify and clean up SVG vector files locally by stripping XML comments, editor metadata (Inkscape, Sodipodi, Illustrator), empty groups, and excessive coordinate decimals while previewing visual output on checkerboard/light/dark backgrounds and generating CSS-ready Data URIs.',
    faqs: [
      ['Why is URL-encoded SVG Data URI smaller than Base64?', 'SVG is already plain UTF-8 text. Percent-encoding only minimal characters (#, <, >, ") keeps CSS background-image Data URIs ~25% smaller and Gzip-friendlier than Base64 encoding.'],
      ['Can lowering decimal precision distort small icons?', 'On a tiny 24×24 viewBox, rounding to 0 decimals can visibly snap curves; 1 or 2 decimal places usually cuts file size significantly with zero visible difference.'],
      ['Should I remove <title> and <desc> elements?', 'Keep <title> on standalone inline SVGs that convey meaning to screen readers; strip them safely on purely decorative icons marked with aria-hidden="true".']
    ]
  },
  'qr-scanner': {
    title: 'Online QR Code Scanner - Scan from Camera or Image Locally | zktool',
    intro: 'Decode QR codes instantly from your webcam/phone camera or by dropping, selecting, or pasting (Ctrl+V) a screenshot or image file. Powered by client-side BarcodeDetector / jsQR decoding so private Wi-Fi credentials, 2FA setup codes, and internal URLs never leave your browser.',
    faqs: [
      ['Are scanned images or camera frames uploaded to a server?', 'Never. Every video frame and pasted image is decoded locally inside an offscreen browser canvas with zero network traffic.'],
      ['Can I scan a QR code from a screenshot on my desktop?', 'Yes! Press Ctrl+V (or Cmd+V on macOS) anywhere on the page to paste a clipboard screenshot, or drag and drop PNG/JPEG/WebP images directly into the drop zone.'],
      ['Why didn’t Open link trigger automatically after scanning?', 'For your security, decoded URLs are displayed as plain text first so you can inspect the domain and query parameters before choosing whether to open the link.']
    ]
  },
  'exif-viewer': {
    title: 'EXIF Viewer & Metadata Remover - Inspect Photo GPS Online | zktool',
    intro: 'Inspect embedded EXIF, TIFF, and GPS metadata inside JPEG, PNG, WebP, and HEIC photos — including camera model, lens, shutter speed, aperture, ISO, capture timestamp, and exact GPS coordinates — and download a clean metadata-stripped copy 100% locally.',
    faqs: [
      ['Are my personal photos uploaded when checking or removing EXIF?', 'No. Binary EXIF segments are parsed directly from the local File Blob in your browser memory; your photos never leave your device.'],
      ['Why didn’t a photo downloaded from a chat app contain GPS EXIF?', 'Messaging apps and social platforms typically strip EXIF metadata during image compression. Transfer the original file (e.g., via AirDrop, USB, or "Send as File") to inspect original camera tags.'],
      ['How does Remove metadata and download clean the image?', 'It re-exports the clean pixel buffer without EXIF, GPS, XMP, or IPTC APPn markers so you can share photos publicly without leaking your home or office coordinates.']
    ]
  },
  'device-info': {
    title: 'Screen Resolution & Refresh Rate Test – DPR and Viewport | zktool',
    intro: 'Use the browser viewport rather than screen resolution to check CSS breakpoints. For a clipped mobile layout, record the dimensions, rotate the phone or open the keyboard, then check the visual viewport and safe-area insets.',
    faqs: [
      ['Why does a 120 Hz screen measure around 60 Hz?', 'The test uses the median of 45 animation frame intervals. At 16.67 ms per frame, 1000 ÷ 16.67 gives about 60 Hz. Power saving, browser limits and background tabs can affect the result. Retest in the foreground; this is not the hardware limit.'],
      ['Why does the estimated pixel resolution change with zoom?', 'The estimate multiplies each CSS screen dimension by DPR. Desktop page zoom changes DPR, while pinch zoom usually changes the visual viewport without changing DPR. Compare devices at default zoom.'],
      ['Should I share the entire report for a layout bug?', 'Viewport size, DPR, browser version and steps to reproduce are usually enough. The JSON includes the user agent and device capabilities. Remove unnecessary fields before sharing.']
    ]
  },
  'touch-tester': {
    title: 'Touch Screen Test – Multi-Touch, Grid and Stylus Pressure | zktool',
    intro: 'Draw slow horizontal lines with one finger, then move vertically across the gaps. Look for pointercancel when a stroke breaks. The log stays available after you exit full screen so you can compare event types and coordinates before retesting.',
    faqs: [
      ['Does an unlit cell mean a dead spot?', 'Only cells with a recorded press or drag sample light up. Fast strokes can skip cells, and system gestures may cancel input. Slow down and check the same area in another app.'],
      ['Is the peak the maximum number of fingers supported?', 'Peak counts simultaneous active pointers, including a mouse or pen. Reset, use fingers only and keep each finger down as you add another. This measures browser input, not a hardware limit.'],
      ['Why does pressure stay at 0.5?', 'A pointer without pressure support can report 0.5 while pressed. Try light and firm strokes with a pressure-sensitive stylus, check for changes in pressure and verify that pointerType is pen.']
    ]
  },
  'sensor-viewer': {
    title: 'Online Compass Test: Phone Magnetometer, Gyro & Accel | zktool',
    intro: 'Orientation (alpha, beta and gamma) describes angles around the Z, X and Y axes in degrees. Rotation rate measures degrees per second. Prop the phone on a stand: its tilt can stay nonzero while the rotation rate settles near zero.',
    faqs: [
      ['How do I calibrate my phone compass if the heading is inaccurate or drifting?', 'Remove magnetic cases, mounts, or wallets first, and step away from laptops, speakers, and metal desks. Wave and tilt your phone in a figure-8 motion two or three times to recalibrate the 3-axis magnetometer, then hold the phone flat (tilt under 15°) and check whether the heading stabilizes.'],
      ['Why does the accelerometer show about 9.8 m/s² at rest?', 'The magnitude includes gravity. At rest it is usually close to 9.8 m/s², while acceleration without gravity should be near zero on each axis. Tilting redistributes gravity across the axes.'],
      ['Can I find north with relative yaw?', 'No. Relative yaw uses a local reference, so 0° need not mean north. If an absolute heading drifts, remove magnetic accessories, move away from metal surfaces and repeat the test with the phone level.'],
      ['Why are all or some readings missing?', 'Open this HTTPS page directly in a phone browser, tap Start sensors and allow access if prompted. If denied, check site permissions and reload. A QR code appears after two seconds without readings. A dash means data is unavailable, not zero or proof of a broken sensor.'],
      ['How do I compare two readings?', 'Pause when the values settle and copy the readings as JSON. Repeat with the phone tilted and compare x, y and z in accelerationIncludingGravity. The timestamp records the copy time, not necessarily the sensor sample time.']
    ]
  },
  'radix-converter': {
    title: 'Number Base Converter - Binary, Octal, Hex, Base 2–36 | zktool',
    intro: 'Convert arbitrary-precision integers (powered by BigInt) instantaneously across Binary (Base 2), Octal (Base 8), Decimal (Base 10), Hexadecimal (Base 16), and any custom radix from Base 2 to Base 36, with bit-length, byte-size, and power-of-two inspection.',
    faqs: [
      ['Does this converter lose precision on 64-bit or 128-bit hex values?', 'No. All conversions use native JavaScript BigInt rather than 53-bit IEEE-754 floats, so 64-bit, 128-bit, and 256-bit integers convert with 100% bit-exact accuracy.'],
      ['Are prefixes like 0x, 0b, and 0o accepted in the input fields?', 'Yes. Standard prefixes (0x2a, 0b101010, 0o52) as well as negative signs (-42) are stripped and parsed automatically in their respective fields.'],
      ['What is Base 36 commonly used for?', 'Base 36 uses digits 0–9 plus letters a–z, providing a compact, case-insensitive alphanumeric representation for numeric IDs and short URLs.']
    ]
  },
  'aes-tool': {
    title: 'AES Encrypt & Decrypt Online – AES-256-GCM Text | zktool',
    intro: 'Encrypt and decrypt sensitive text notes or configuration snippets in your browser using authenticated AES-256-GCM encryption and PBKDF2-HMAC-SHA256 key derivation with a fresh random 16-byte salt and 12-byte IV on every run — zero server involvement.',
    faqs: [
      ['Why does encrypting the exact same text twice produce different ciphertext?', 'Every encryption generates a fresh cryptographic 16-byte salt and 12-byte IV via crypto.getRandomValues, preventing attackers from detecting identical messages.'],
      ['What does AES-GCM provide over legacy AES-CBC?', 'AES-GCM is an Authenticated Encryption (AEAD) mode: it appends an authentication tag so any wrong password or single-bit tampering is detected immediately upon decryption.'],
      ['Can another tool decrypt the zkaes1:... output?', 'zkaes1: is a self-contained Base64 bundle holding the PBKDF2 iteration parameter, 16B salt, 12B IV, and AES-GCM ciphertext+tag, designed for reliable round-trip decryption on this page.']
    ]
  },
  'cert-decoder': {
    title: 'Certificate Decoder – SSL/TLS PEM & SHA-256 Fingerprints | zktool',
    intro: 'Decode PEM-encoded X.509 SSL/TLS certificates and multi-certificate chains locally in your browser. Inspect Subject, Issuer, Serial Number, Not Before / Not After validity status, Subject Alternative Names (SANs), public key algorithm, and SHA-256 / SHA-1 fingerprints, or extract and copy the public key in SPKI PEM format.',
    faqs: [
      ['Is it safe to inspect internal or production TLS certificates here?', 'Yes—only paste public certificates (-----BEGIN CERTIFICATE-----), which are already public during TLS handshakes. Parsing runs 100% locally in your browser; never paste a private key.'],
      ['Can I paste a full fullchain.pem bundle with intermediate certificates?', 'Yes! Paste an entire PEM chain containing leaf, intermediate, and root certificates, and the decoder will parse and display each certificate in order.'],
      ['Does decoding verify that a certificate is trusted by browsers?', 'Decoding inspects ASN.1 fields and expiration dates locally, whereas full TLS trust requires checking signature chains against root CAs, OCSP/CRL revocation, and hostname matching.']
    ]
  },
  'json-diff': {
    title: 'JSON Diff Tool - Structural JSON Compare Ignoring Key Order | zktool',
    intro: 'Compare two JSON documents structurally by object path rather than raw line positions—listing added, removed, modified, and type-changed fields clearly even when object keys are formatted or ordered differently, with an optional order-insensitive array mode.',
    faqs: [
      ['How is JSON Diff better than a plain text diff for API responses?', 'A plain text diff flags every reordered key or indentation change as noise. Structural JSON Diff parses both payloads first and reports only real semantic changes by JSON path (e.g., $.user.roles[1]).'],
      ['When should I enable Ignore array order?', 'Enable it when comparing arrays that behave like sets (such as permission lists or tag arrays) where ["read","write"] and ["write","read"] are semantically equivalent.'],
      ['Is my JSON data sent to any backend API?', 'Never. Both JSON documents are parsed and diffed exclusively inside your local browser tab.']
    ]
  },
  'cidr-calculator': {
    title: 'IPv4 CIDR Subnet Calculator - Netmask, Range & Split | zktool',
    intro: 'Calculate IPv4 network address, broadcast address, subnet mask, wildcard mask, usable host range, and address class from any CIDR block (such as 192.168.1.0/24 or 10.0.0.0/16), test whether an IP belongs to the subnet, and split networks into smaller prefixes.',
    faqs: [
      ['Why does a /24 network have 254 usable hosts instead of 256?', 'A /24 block spans 256 IPv4 addresses (2^8), but the first address (all host bits 0) is the network identifier and the last address (all host bits 1) is the directed broadcast address.'],
      ['How are /31 and /32 prefixes handled?', 'Per RFC 3021, a /31 point-to-point router link uses both addresses with no broadcast waste (2 usable hosts), while /32 represents a single host route (1 address).'],
      ['Which IPv4 ranges are reserved for private networks (RFC 1918)?', '10.0.0.0/8, 172.16.0.0/12 (172.16.0.0–172.31.255.255), and 192.168.0.0/16 are private LAN/VPC blocks that are not routable on the public internet. For 128-bit IPv6 prefixes, use our IPv6 Subnet Calculator in the same Network & Protocols category.']
    ]
  },
  'css-length-unit': {
    title: 'CSS Length Unit Explorer - Compare px, rem, em, vw, vh | zktool',
    intro: 'Compare absolute (px, pt, pc, cm, mm, in) and relative (em, rem, vw, vh, vmin, vmax, ch, rlh) CSS length units side by side in a live interactive sandbox. Adjust base font size and container width sliders to visualize how responsive CSS units scale.',
    faqs: [
      ['When should I use rem instead of em or px in CSS?', 'Use rem for typography and spacing tokens so everything scales predictably with the user’s root browser font-size preference, avoiding the compounding multiplication of nested em units.'],
      ['Does 1px in CSS always equal one physical hardware pixel?', 'No. On Retina and high-DPI screens (where devicePixelRatio is 2 or 3), 1 CSS px maps to a 2×2 or 3×3 grid of physical device pixels so layouts remain readable.'],
      ['What is the advantage of ch and rlh units?', '1ch approximates the width of the "0" glyph (ideal for readable prose max-width: 65ch), while 1rlh matches the root line-height for consistent vertical rhythm.']
    ]
  },
  'drag-and-drop-playground': {
    title: 'HTML5 Drag and Drop Playground - Live DnD & File Drop | zktool',
    intro: 'Explore and debug the native HTML5 Drag and Drop API through three interactive demos—container-to-container dragging, live sortable list reordering, and drag-and-drop local file inspection—paired with a real-time DragEvent stream logger.',
    faqs: [
      ['Why won’t an element accept drops unless dragover calls preventDefault()?', 'By default, browsers reject drops on most DOM elements. Calling event.preventDefault() inside both dragenter and dragover signals that the element is a valid drop target.'],
      ['Are files dropped into Example 3 uploaded anywhere?', 'No. Dropped files are inspected locally via event.dataTransfer.files to display file names, MIME types, and byte sizes without any network upload.'],
      ['Does native HTML5 Drag and Drop work identically on mobile touchscreens?', 'Mobile support for HTML5 DragEvents varies across browsers; production sortable UIs often pair DragEvents with PointerEvents and keyboard reordering buttons for full accessibility.']
    ]
  },
  'id-card-checker': {
    title: 'Chinese ID Check Digit & Number Meaning Calculator | zktool',
    intro: 'Calculate or verify the 18th check character (0–9 or Roman X) of a mainland Chinese resident ID under GB 11643-1999, and inspect the 4-part structure: 6-digit province/county division code, 8-digit Gregorian birth date, 3-digit sequence & odd/even gender code, and modulo-11 weighted steps.',
    faqs: [
      ['What does each digit of an 18-digit Chinese ID number mean?', 'Digits 1–6 identify the province, prefecture, and county where household registration was first issued; digits 7–14 record the Gregorian birth date (YYYYMMDD); digits 15–17 are a same-day sequence number (with digit 17 odd for male and even for female); character 18 is the ISO 7064 MOD 11-2 check character.'],
      ['Why does a Chinese ID end in X? Can I enter lowercase x?', 'A remainder of 2 gives a check value of 10. The Roman numeral X fits that value into a single position. This calculator accepts lowercase x and displays uppercase X.'],
      ['Should I replace the last character if the checksum fails?', 'No. The result assumes the first 17 digits are correct. Compare the six-digit address code, eight-digit birth date and three-digit sequence number with the original before checking the last character.'],
      ['Why does an ID copied from a spreadsheet fail?', 'A spreadsheet may have rounded the last digits of a long number. Set the column to text and import the original data again. Changing the display format alone cannot restore lost digits.'],
      ['Can I check an older 15-digit number?', 'No. It lacks this check digit and uses a two-digit birth year. Use the current number instead. The calculator does not guess the century.']
    ]
  },
  'us-address-generator': {
    title: 'US Address Generator - Tax-Free States, ZIP & Phone | zktool',
    intro: 'Generate realistic US commercial street addresses across all 50 states, Washington D.C., and the 5 sales-tax-free states (Oregon, Delaware, Montana, New Hampshire, Alaska) locally in your browser. Every record pairs a real commercial corridor street address with its matching city, county, state code, 5-digit ZIP / ZIP+4, IANA time zone, and area-code phone number, with one-click copy and JSON/CSV batch export.',
    faqs: [
      ['Which US states have 0% state sales tax?', 'Five US states charge no state-level sales tax (often remembered as NOMAD): New Hampshire (NH), Oregon (OR), Montana (MT), Alaska (AK — specifically Anchorage and Fairbanks, which also have 0% local sales tax), and Delaware (DE).'],
      ['Why are Address Line 1 and Address Line 2 separated?', 'US checkout forms and USPS / Google Places address validators verify the primary building number and street name on Address Line 1, while optional office suite numbers (Suite / Ste) belong on Address Line 2.'],
      ['What is the difference between Standard phone format and 555-01XX?', 'Standard mode pairs the city’s real geographic area code (NPA) with a valid NANP exchange format accepted by libphonenumber validators, while 555-01XX uses the official North American fictional test range guaranteed never to reach a real subscriber.']
    ]
  },
  'credit-code-checker': {
    title: 'China Unified Social Credit Code Validator - GB 32100 | zktool',
    intro: 'Validate or calculate the 18th check character of a mainland Chinese Unified Social Credit Code (18-character business registration & tax ID) locally in your browser using the GB 32100-2015 MOD 31 weighted formula and embedded GB 11714 organization code check, or generate dual-compliant synthetic test codes for QA.',
    faqs: [
      ['How is the 18th check character calculated under GB 32100-2015?', 'Each of the first 17 characters maps to 0–30 in the 31-character alphabet (0–9 plus uppercase letters excluding I, O, Z, S, V), multiplies by weights Wᵢ = 3^(i−1) mod 31, sums to S, and maps V = (31 − (S mod 31)) mod 31 back to a character.'],
      ['Why do some naive random generators fail strict ERP or tax validation?', 'Positions 9–17 embed a 9-character China Organization Code whose 9th character (position 17 overall) has its own GB 11714 MOD 11-2 check rule. Our synthetic generator satisfies both position 17 and position 18 rules simultaneously.'],
      ['Why are letters I, O, Z, S, and V excluded?', 'GB 32100-2015 excludes I, O, Z, S, and V to prevent visual confusion with digits 1, 0, 2, 5, and U on printed business licenses, leaving exactly 31 symbols for prime-modulus MOD 31 error detection.']
    ]
  },
  'mojibake-fixer': {
    title: 'Online Mojibake Fixer - Recover Garbled UTF-8 & GBK | zktool',
    intro: 'Paste garbled mojibake text to automatically test 20+ single and compound character-encoding mismatches across UTF-8, GBK/GB18030, Windows-1252 (ISO-8859-1), and Big5—including NBSP-to-space collapse repair and irreversible U+FFFD diagnosis—100% locally using native browser encoding tables.',
    faqs: [
      ['Why does garbled text like Ã¤Â½Â Ã¥Â¥Â½ or æˆ‘çˆ±ä½  happen?', 'It happens when UTF-8 multi-byte text is decoded using the wrong character set—such as GBK (producing rare CJK glyphs) or Windows-1252 / Latin-1 (producing accented Western European letters). Reversing the wrong decoder recovers the exact original UTF-8 bytes.'],
      ['Why can’t U+FFFD replacement sequences or ???? be recovered back to the original words?', 'Repeated replacement sequences occur when UTF-8 replacement characters U+FFFD (bytes EF BF BD) are later read as GBK, while ???? occurs when a single-byte encoder replaces unmappable characters with 0x3F. Because the original bytes were overwritten, you must re-export from the source.'],
      ['How can I prevent Excel from garbling UTF-8 CSV files?', 'Prepend a 3-byte UTF-8 BOM (EF BB BF) when exporting CSV files so Windows Excel detects UTF-8 automatically instead of falling back to the legacy system code page.']
    ]
  },
  'screen-tester': {
    title: 'Online Screen Tester - Dead Pixel, Backlight & Hz Test | zktool',
    intro: 'Inspect new monitors, laptops, tablets, and phones in full-screen mode with 8 pure-color dead-pixel and IPS backlight-bleed backgrounds, a 32-step grayscale contrast ramp, RGB color-banding gradients, geometry grids, and a live high-refresh-rate (60Hz/120Hz/144Hz/240Hz) frame monitor.',
    faqs: [
      ['Why does my 120Hz or 144Hz display measure 60Hz in the browser?', 'Check that your OS display settings are set to 120Hz/144Hz, disable Low Power / Battery Saver mode (which caps browser requestAnimationFrame at 60fps), and verify your HDMI/DisplayPort cable bandwidth.'],
      ['What is the difference between a dead pixel, a bright pixel, and a stuck subpixel?', 'A dead pixel stays black on pure white and all primary colors; a bright pixel glows continuously on pure black; a single damaged R/G/B subpixel appears dark only on one primary color screen.'],
      ['How do I use the 32-step grayscale and RGB gradient patterns?', 'On a well-calibrated display, adjacent dark (0%–10%) and bright (90%–100%) grayscale blocks remain distinguishable without crushing, and the RGB gradients transition smoothly without vertical stair-step banding.']
    ]
  },
  'ipv6-calculator': {
    title: 'IPv6 Subnet Calculator - Compress, Expand, Range, PTR | zktool',
    intro: 'Compress and expand 128-bit IPv6 addresses per RFC 5952, calculate CIDR prefix start/end ranges, available /64 subnet counts, reverse DNS (.ip6.arpa) PTR domains, IPv4-mapped forms, subnet splits, and address membership locally in your browser using BigInt.',
    faqs: [
      ['What is the difference between /48, /56, and /64 IPv6 prefixes?', 'In IPv6, a single LAN segment uses /64 as the standard subnet size required for SLAAC autoconfiguration. ISPs and cloud providers typically delegate /48 (65,536 /64 subnets) to enterprises and /56 (256 /64 subnets) or /60 (16 /64 subnets) to residential routers via DHCPv6-PD.'],
      ['Why can the double colon (::) appear only once in an IPv6 address?', 'Double colon :: expands to as many all-zero 16-bit groups as needed to reach 8 groups total. Allowing :: twice would make the expansion ambiguous, so RFC 4291 and RFC 5952 permit at most one :: shortening the leftmost longest run of two or more zero hextets.'],
      ['What is an IPv4-mapped IPv6 address such as ::ffff:192.168.1.1?', 'The ::ffff:0:0/96 prefix represents IPv4 addresses inside dual-stack IPv6 sockets. When an IPv6 server listening on [::] accepts an IPv4 connection, the OS presents the peer address as ::ffff:x.x.x.x with the IPv4 address stored in the low 32 bits.']
    ]
  },
  'http-header-analyzer': {
    title: 'HTTP Header Analyzer - CORS, CSP, Set-Cookie & Cache | zktool',
    intro: 'Paste raw HTTP/1.1 or HTTP/2 request and response headers, curl -i output, or browser DevTools header lists to decode every field locally and audit Cache-Control rules, Set-Cookie security flags, CORS misconfigurations, HSTS, and Content-Security-Policy directives.',
    faqs: [
      ['What is the difference between Cache-Control: no-cache and no-store?', 'no-cache allows browsers and CDNs to store a copy of the response, provided they revalidate it with the origin server (via ETag / If-None-Match) before reuse; no-store forbids writing the response to any browser or proxy cache at all.'],
      ['Why does Access-Control-Allow-Origin: * fail when credentials are enabled?', 'The Fetch standard forbids combining wildcard * with Access-Control-Allow-Credentials: true. Servers accepting cookies or Authorization headers across origins must echo the exact requesting Origin and include Vary: Origin to prevent CDN cache poisoning.'],
      ['Is it safe to paste production headers containing Cookies or Bearer tokens?', 'Yes. All parsing and security checks run 100% locally inside your browser tab without network requests, and local draft autosave is disabled by default on this tool to protect sensitive headers.']
    ]
  },
  'ua-parser': {
    title: 'User-Agent Parser & Generator – WebView and Client Hints | zktool',
    intro: 'A user agent is text sent by a client. It may be reduced or modified. Inspect the tokens, then load your own UA and compare it with Client Hints on the same device. For compatibility decisions, test the feature you need directly.',
    faqs: [
      ['Can Android 10; K or Windows NT 10.0 identify the OS version?', 'No. Some Chromium browsers replace the Android version and model with Android 10; K. Both Windows 10 and 11 can report Windows NT 10.0.'],
      ['How do I spot a WeChat Mini Program?', 'Look for MicroMessenger together with miniProgram. Both tokens suggest a Mini Program WebView. Missing tokens do not rule out an embedded browser.'],
      ['Can Client Hints fill in a pasted UA?', 'No. The comparison reads only what your current browser provides when you click. Support and permissions vary, and the results cannot recover details from a remote device.'],
      ['Does a Googlebot match prove the request came from Google?', 'No. A client can copy the string. Use the source IP in your server logs and follow Google’s instructions to check published IP ranges or verify reverse and forward DNS.']
    ]
  },
  'dns-lookup': {
    title: 'Online DNS Lookup (DoH) - SPF, DMARC & CAA Inspector | zktool',
    intro: 'Query A, AAAA, CNAME, MX, TXT, NS, CAA, and SOA records directly from your browser over encrypted DNS over HTTPS (Cloudflare 1.1.1.1 and Google 8.8.8.8) to compare TTLs and DNSSEC status, or validate SPF, DMARC, and CAA syntax completely offline.',
    faqs: [
      ['What is the difference between -all, ~all, and +all in an SPF record?', '-all (HardFail) instructs mail receivers to reject unauthorized senders; ~all (SoftFail) marks unlisted senders as suspicious (typically spam-foldered); +all is a critical misconfiguration that authorizes every server on the internet to send spoofed email as your domain.'],
      ['Why does SPF enforce a strict 10-DNS-lookup limit?', 'To prevent DNS amplification denial-of-service attacks, RFC 7208 limits mechanisms that trigger DNS queries (include, a, mx, ptr, exists, redirect) to at most 10 total lookups—including nested includes—beyond which receivers return SPF PermError.'],
      ['Why are DMARC records queried at _dmarc.example.com instead of the apex domain?', 'Per RFC 7489, DMARC policies live at the dedicated _dmarc subdomain TXT record so they stay cleanly separated from apex SPF, domain verification, and service TXT records.']
    ]
  },
  'keyboard-tester': {
    title: 'Online Keyboard Tester - Key Rollover (NKRO) & Chatter | zktool',
    intro: 'Test mechanical, hall-effect, and laptop keyboards directly in your browser across 104-key full-size, 87-key TKL, and 75% compact layouts with Windows or Mac legends. Verify every switch response, measure simultaneous N-key rollover (NKRO) peak concurrency, and catch sub-80ms switch bounce (key chatter) locally.',
    faqs: [
      ['Why do Fn keys or OS shortcuts like Win+L not light up on the virtual keyboard?', 'The Fn key is handled internally by the keyboard firmware controller rather than sending a standalone USB HID scan code, while system-reserved shortcuts such as Win+L or Ctrl+Alt+Del are intercepted by the operating system before reaching the browser.'],
      ['What is mechanical keyboard chatter, and why use an 80ms threshold?', 'Normal single-finger double taps rarely occur faster than 90–130ms. Excluding OS auto-repeat events, two distinct keydown signals on the same key within 80ms almost always indicate oxidized or bouncing mechanical switch contacts.'],
      ['Why does my simultaneous key rollover peak stop at 6 keys?', 'Standard USB boot-protocol keyboards default to 6-key rollover (6KRO) plus modifier keys, and laptop membrane matrices often cap nearby keys at 3–6. Many mechanical keyboards use a shortcut or driver toggle to switch from 6KRO to full NKRO.']
    ]
  },
  'mouse-tester': {
    title: 'Online Mouse Tester - Double Click, Polling Rate & CPS | zktool',
    intro: 'Diagnose mouse hardware in one browser workbench: catch sub-80ms double-click microswitch bounce across left, right, middle, and side buttons, detect reverse scroll-wheel encoder jumps, measure 125Hz–8000Hz USB/2.4G polling rate via coalesced pointer events, and benchmark 1s/5s/10s CPS click speed.',
    faqs: [
      ['How short of a click interval indicates a faulty double-clicking mouse switch?', 'Natural human single-finger clicks are typically 100–160ms apart. If normal single clicks trigger a second mousedown event within 5–75ms, the mechanical microswitch leaf spring is bouncing due to wear or oxidation.'],
      ['Why does my 1000Hz gaming mouse show ~125Hz polling rate?', 'Bluetooth LE connections cap mouse polling near 90–133Hz—use a wired cable or 2.4GHz dongle instead. Also move the cursor continuously in fast wide circles inside Chrome or Edge so the sensor exits low-power idle polling.'],
      ['Why does scrolling down occasionally jump upward for one frame?', 'Worn or dusty mechanical rotary scroll encoders can emit a brief reverse-direction pulse during rapid scrolling. Spin the wheel steadily in one direction inside the test zone to check if the reverse glitch counter increments.']
    ]
  },
  'audio-tester': {
    title: 'Online Mic & Headphone Tester - Left/Right Stereo & dB | zktool',
    intro: 'Test microphone input and headphone output locally with the browser Web Audio API: view real-time waveform, frequency spectrum, estimated sound level (dB), and a 3-second in-memory loopback clip, or verify left/right stereo channels, 180-degree phase polarity, 20Hz–18kHz sweeps, and 165Hz speaker water-eject pulses.',
    faqs: [
      ['Why is the microphone waveform flat at 0% even after granting browser permission?', 'Check any physical inline mute switch on your headset, select the right hardware input in the device dropdown, and verify that your input volume slider and browser privacy toggle are enabled in Windows or macOS Sound settings.'],
      ['How do I verify left/right headphone wiring and stereo separation?', 'Play Left Channel Only (L Only) and Right Channel Only (R Only) one after another—the opposite earcup should stay completely silent. If both sides play simultaneously, disable Mono Audio in your operating system accessibility settings.'],
      ['Is the browser dB reading equivalent to a calibrated sound level meter?', 'No. Browser dB estimates map digital full-scale amplitude (dBFS) to a typical consumer microphone reference range (around 30–100 dB). Hardware gain and OS auto-gain affect absolute numbers, so use it for relative room-noise comparison rather than legal acoustics.']
    ]
  },
  'gamepad-tester': {
    title: 'Online Gamepad Tester - Stick Drift, Circularity & Xbox | zktool',
    intro: 'Connect an Xbox, PlayStation DualSense, Nintendo Switch Pro, 8BitDo, or GameSir controller over USB or Bluetooth and press any button to inspect raw W3C Gamepad API axes and buttons: diagnose resting stick drift, measure 48-sector outer circularity error %, test analog trigger travel, and trigger dual-rumble motors.',
    faqs: [
      ['Why does my connected controller not appear until I press a button?', 'To prevent covert browser fingerprinting, Chrome, Edge, Firefox, and Safari hide connected gamepads from web pages until you actively press at least one physical button on the controller while the tab is focused.'],
      ['What is a normal analog stick circularity error percentage?', 'Factory Xbox and DualSense controllers typically measure 6%–11% average circularity error (slightly overshooting diagonals so diagonal movement reaches 100% speed reliably). Hall-effect controllers in raw circular mode may score under 1%; smooth outer coverage without dropouts matters more than 0%.'],
      ['Does a non-zero resting coordinate like 0.0200 mean my controller has stick drift?', 'No. Mechanical centering springs normally rest within ±0.01 to ±0.05 (under 5%), which standard in-game deadzones filter out. Persistent resting offsets above ±0.08 or jittering values while untouched indicate real stick drift.']
    ]
  },
  'morse-code': {
    title: 'Morse Code Translator & Audio Player - ITU Chart & WPM | zktool',
    intro: 'Encode and decode International ITU-R M.1677 Morse code (letters, digits, punctuation) plus Unicode binary extensions for CJK characters locally in your browser. Customize dit/dah symbols, normalize pasted middle dots and dashes, browse the clickable reference chart, and play adjustable-WPM Web Audio telegraph tones with a visual beacon.',
    faqs: [
      ['How is the SOS distress signal written and timed in Morse code?', 'SOS is written ... --- ... (three dits, three dahs, three dits). Standard Morse timing uses a 1:3:7 ratio: a dit lasts 1 unit, a dah lasts 3 units, intra-character gaps last 1 unit, letter gaps last 3 units, and word gaps last 7 units.'],
      ['How are non-Latin characters such as Chinese encoded into Morse code?', 'Standard ITU Morse defines 1-to-7-symbol sequences for Latin letters, digits, and punctuation. Characters outside the ITU set are encoded without collision as fixed-width binary Unicode code points (0 as dit, 1 as dah), enabling lossless mixed-script round-trips.'],
      ['Can I paste Morse strings formatted with middle dots (·) or underscores (_)?', 'Yes. Under default dit/dah settings, the decoder automatically normalizes middle dots (·, •) to . and em/en dashes or underscores (—, –, _) to - before decoding.']
    ]
  },
  'webcam-tester': {
    title: 'Online Webcam Tester - Resolution, FPS, Mirror & Snapshot | zktool',
    intro: 'Verify built-in laptop cameras, USB webcams, and phone lenses directly in your browser without installing software. Request 720p, 1080p, 2K, or 4K video streams, inspect true hardware resolution (videoWidth × videoHeight), aspect ratio, and live frame rate (FPS), detect closed privacy shutters, and capture local PNG test snapshots.',
    faqs: [
      ['Why is my webcam indicator light on while the video preview is completely black?', 'On most laptops, a dark feed with an active LED means the physical privacy slider above the lens is closed, or an external lens cap is still attached. Also close apps like Zoom, Teams, or OBS that may hold exclusive camera access.'],
      ['Why does my 1080p or 4K webcam default to 1280×720 in some apps?', 'Browsers often request 720p by default to save bandwidth. Select 1080p FHD or 4K UHD in the Target Resolution menu above to test your camera’s true ceiling, and ensure high-resolution USB cameras are plugged into a USB 3.0 port.'],
      ['Why does text held up to the camera look reversed in the preview?', 'Self-view defaults to horizontal mirror mode so movements feel natural like a mirror. Toggle Mirror Off to inspect the unflipped orientation that remote meeting participants actually see.']
    ]
  },
  'word-counter': {
    title: 'Online Word & Character Counter - CJK, Bytes & Read Time | zktool',
    intro: 'Count words and characters instantly in your browser across mixed English and CJK text: compare Microsoft Word / WPS word-count convention, total characters with or without whitespace, CJK characters, English words, punctuation, paragraphs, UTF-8 byte length, estimated reading/speaking duration, and top recurring terms.',
    faqs: [
      ['Why do Microsoft Word and character counters report different totals on mixed text?', 'Microsoft Word counts each CJK character and full-width CJK punctuation mark as 1 word while grouping contiguous Latin letters or digits (such as JavaScript or 2026) as 1 word. Character counters instead count every individual letter and digit separately. Both metrics are shown side by side above.'],
      ['How are UTF-8 byte sizes calculated compared to character counts?', 'In UTF-8, standard ASCII letters and digits occupy 1 byte each, most CJK characters occupy 3 bytes each, and supplementary Emoji code points occupy 4 bytes each.'],
      ['Is confidential draft text or academic writing uploaded anywhere?', 'Never. All counting, whitespace cleanup, and frequency analysis execute 100% locally inside your browser tab with zero network requests.']
    ]
  },
  'ico-generator': {
    title: 'PNG/JPG to ICO Converter - Multi-Size Favicon Generator | zktool',
    intro: 'Convert PNG, JPG, WebP, or SVG images into a genuine multi-resolution binary .ico container locally in your browser. Embed 16×16, 32×32, 48×48, 64×64, 128×128, and 256×256 32-bit RGBA layers into a single favicon.ico or Windows desktop icon with optional rounded corners, padding, and live light/dark browser-tab previews.',
    faqs: [
      ['Which icon sizes should I include in a website favicon.ico?', 'Use the Web Favicon Preset (16×16, 32×32, and 48×48): 16px and 32px keep standard and Retina browser tabs crisp, while 48×48 satisfies Google and Bing Search favicon guidelines (multiples of 48px) in just a few kilobytes. For Windows desktop .exe icons, include up to 256×256.'],
      ['Will non-square rectangular images be stretched or distorted?', 'No. Rectangular images are centered proportionally (aspect-fit) inside a square canvas so logos keep their exact aspect ratio.'],
      ['Are brand logos uploaded to a server during ICO conversion?', 'No. Image decoding, high-quality canvas downsampling, and binary ICONDIR byte packing run strictly in local browser memory without server uploads.']
    ]
  },
  'stopwatch-timer': {
    title: 'Online Timer, Countdown, Stopwatch & Pomodoro Clock | zktool',
    intro: 'Run a full-screen countdown timer, millisecond lap-split stopwatch, and 25/5 Pomodoro focus clock in your browser without ads or downloads. Anchored to your device’s monotonic clock (performance.now()) so background tabs never drift or lose seconds, with keyboard Space start/pause and local Web Audio chimes.',
    faqs: [
      ['Why does this browser timer stay accurate even when the tab is in the background?', 'Instead of incrementing a counter inside setInterval (which browsers throttle in background tabs to save battery), this timer compares real monotonic hardware timestamps from performance.now(), snapping immediately to exact elapsed milliseconds.'],
      ['How do I display a full-screen countdown for exams, talks, or meetings?', 'Choose a preset or enter custom hours/minutes/seconds, then click Full screen. Tabular monospaced numerals prevent horizontal jitter, Space pauses or resumes, and Esc exits full-screen view.'],
      ['How are fastest and slowest laps highlighted in Stopwatch mode?', 'Each press of Lap records both the incremental split since the previous lap and the cumulative elapsed time. Once two or more laps exist, the quickest split highlights in green and the slowest in red.']
    ]
  },
  'chinese-converter': {
    title: 'Chinese Simplified ⇄ Traditional & Pinyin Converter | zktool',
    intro: 'Convert between Simplified and Traditional Chinese or transcribe 9,600+ Chinese characters into Mandarin Pinyin 100% offline in your browser. Includes phrase-level disambiguation for one-to-many characters, optional Hong Kong/Taiwan IT terminology mapping, polyphone phrase pronunciation, tone marks, tone numbers, and initials.',
    faqs: [
      ['Why does naive character-by-character Simplified-to-Traditional replacement make mistakes?', 'One Simplified character often merges multiple distinct Traditional characters—for example U+53D1 (fa) maps to different Traditional glyphs for prosperity versus hair, and U+540E (hou) differs between empress and later/behind. Context phrase matching resolves these automatically.'],
      ['What does the HK/TW regional IT & office vocabulary option change?', 'Unchecked conversion maps character glyphs strictly one-to-one. Checked conversion also localizes regional IT and office terminology differences used in Taiwan and Hong Kong (such as software, server, database, memory, and mouse).'],
      ['Can Traditional Chinese text be converted directly to Pinyin without simplifying first?', 'Yes. Both GB2312 Simplified characters and nearly 3,000 Traditional variants are indexed directly in the embedded ICU Pinyin dictionary with polyphone phrase overrides.']
    ]
  },
  'unit-converter': {
    title: 'Online Unit Converter - Length, Weight, Storage & Mbps | zktool',
    intro: 'Convert across eight everyday and engineering categories in real time: length (metric, imperial, Chinese chi/cun), weight (kg, lb, oz, jin), area (m², acre, hectare, mu), volume, temperature (°C/°F/K), pressure (bar, psi, kPa, atm), digital storage (decimal GB/TB vs binary GiB/TiB), and network speed (Mbps to MB/s).',
    faqs: [
      ['Why does a 1 TB SSD show up as about 931 GB in Windows?', 'Drive manufacturers use decimal SI prefixes (1 TB = 1,000,000,000,000 bytes), whereas Windows reports binary IEC GiB blocks (1024³ bytes) labeled as GB: 10¹² ÷ 1024³ ≈ 931.32 GiB. Select Digital Storage above to compare decimal and binary units side by side.'],
      ['What download speed in MB/s corresponds to a 1000 Mbps internet plan?', 'Network bandwidth is measured in megabits per second (Mbps) while file downloads are shown in megabytes per second (MB/s). Since 1 Byte = 8 bits, 1000 Mbps equals a theoretical maximum of 125 MB/s.'],
      ['How are Celsius (°C) and Fahrenheit (°F) converted?', 'Temperature scales have different zero points, so conversion uses °F = °C × 1.8 + 32 (for example 0 °C = 32 °F, 37 °C = 98.6 °F, and -40 °C = -40 °F).']
    ]
  },
  'reaction-tester': {
    title: 'Online Reaction Time Test - Visual, Audio & Aim Trainer | zktool',
    intro: 'Benchmark your human reaction time in milliseconds right in your browser without accounts or ads. Test 5-round visual red-to-green reflex speed, pure 880 Hz auditory reflex speed, and 15-target mouse aiming accuracy—sampled instantly on pointerdown / Space keydown with performance.now() to eliminate mouse-release lag.',
    faqs: [
      ['What is the average human reaction time in milliseconds?', 'On desktop browsers, median visual reaction time sits around 215–250 ms, while auditory reflex is faster at roughly 150–190 ms. Competitive esports players on 144Hz–240Hz monitors with 1000Hz wired mice often score 145–175 ms.'],
      ['Why do scores differ by 30–60 ms across monitors, mice, and phones?', 'Measured reaction time includes display scanout and input device latency. A 60Hz office display paired with a Bluetooth mouse or mobile touch compositor typically adds 35–60 ms compared to a 240Hz monitor and 1000Hz gaming mouse.'],
      ['Why sample on pointerdown instead of standard click events?', 'A DOM click event only fires after you press AND release the button, adding 40–80 ms of finger-lift time. Sampling pointerdown and Space keydown captures the exact instant your muscle triggers the switch.']
    ]
  },
  'random-picker': {
    title: 'Random Number Generator, Decision Wheel & Name Picker | zktool',
    intro: 'Pick unbiased random numbers in any integer or decimal range (with or without replacement), spin a customizable HTML5 decision wheel, or draw raffle winners and balanced random teams from a list—powered 100% locally by your browser’s Web Crypto CSPRNG with rejection sampling.',
    faqs: [
      ['How do I pick 10 unique random numbers between 1 and 100 without duplicates?', 'Set Minimum to 1, Maximum to 100, and Count to 10 with Unique values checked (or click the 10 unique 1–100 preset). Robert Floyd’s CSPRNG sampling algorithm draws exact non-repeating integers even across huge ranges.'],
      ['Why use Web Crypto rejection sampling instead of Math.random()?', 'Math.random() is a non-cryptographic PRNG, and naive modulo arithmetic introduces slight bias when ranges do not divide 2^32 evenly. Web Crypto rejection sampling guarantees every outcome has strictly uniform 1/N probability.'],
      ['Are raffle participant names or wheel items uploaded to any server?', 'Never. All number generation, wheel physics, and Fisher-Yates list shuffling happen strictly inside your local browser memory.']
    ]
  },
  'barcode-generator': {
    title: 'Online Barcode Generator - Batch Code 128 & EAN-13 SVG | zktool',
    intro: 'Generate standards-compliant 1D barcodes in batches locally in your browser: Code 128 (automatic Set B/C high-density compression), EAN-13, EAN-8, UPC-A, Code 39, and ITF-14 shipping barcodes with automatic GS1 modulo-10 check-digit calculation and crisp vector SVG or 2x PNG export.',
    faqs: [
      ['Which barcode format should I choose for SKUs, shipping labels, or retail products?', 'Use Code 128 for internal SKUs, order numbers, and alphanumeric tracking IDs because it encodes full ASCII compactly. Use 13-digit EAN-13 (or 12-digit UPC-A in North America) for retail store checkout items, and 14-digit ITF-14 for outer shipping cartons.'],
      ['Why do printed barcodes sometimes fail to scan?', 'Most scan failures come from cropping off the white margins (Quiet Zones) on the left and right ends of the barcode or printing with low contrast. Always keep the built-in white Quiet Zones intact and prefer vector SVG for print layouts.'],
      ['Can I enter 12 digits for EAN-13 and let the tool compute the 13th check digit?', 'Yes. Entering 12 digits automatically appends the official GS1 modulo-10 check digit; entering all 13 digits validates the final digit and alerts you immediately if there is a typo.']
    ]
  },
  'vat-calculator': {
    title: 'VAT & Tax-Inclusive/Exclusive Calculator - Invoice Split | zktool',
    intro: 'Free browser-local VAT and tax-inclusive/exclusive calculator: convert between gross total, net price, and VAT amount across 13%, 9%, 6%, 5%, 3%, 1%, or custom tax rates using cent-exact rounding with multi-line invoice totals and formal RMB uppercase notation.',
    faqs: [
      ['How does tax-inclusive to tax-exclusive splitting avoid a 1-cent rounding discrepancy?', 'When starting from a tax-inclusive invoice total, the calculator divides by (1 + tax rate) and rounds the net amount to the nearest 0.01 cent first, then subtracts net from gross so net + VAT always equals the exact gross invoice total.'],
      ['Can I reverse-calculate the net amount and invoice total from a known VAT tax figure?', 'Yes. Switch to the From VAT tax amount mode, enter the tax figure and tax rate, and the calculator derives both the pre-tax net amount and the tax-inclusive total immediately.'],
      ['Why can a multi-line invoice total differ by 1 cent from a single lump-sum calculation?', 'Invoice systems round each line item to two decimal places before summing vertically. Paste every line item into the Batch Multi-Line Summary table below to verify line-by-line rounding totals before issuing an invoice.']
    ]
  },
  'bank-card-validator': {
    title: 'Bank Card Luhn Validator & MOD 10 Calculator - IIN & QA | zktool',
    intro: 'Validate 12–19 digit payment card numbers offline using the ISO/IEC 7812 Luhn (modulo-10) algorithm, inspect every doubled digit step by step, identify UnionPay, Visa, Mastercard, Amex, and JCB IIN ranges, or generate Luhn-valid sandbox test numbers.',
    faqs: [
      ['How does the ISO/IEC 7812 Luhn (MOD 10) checksum work?', 'Counting from right to left (with the rightmost check digit at position 1), double every even-positioned digit and subtract 9 if the product exceeds 9. Sum all resulting digits: a valid card number produces a total divisible by 10 (sum mod 10 = 0).'],
      ['Does passing the Luhn check mean a bank card account is real and active?', 'No. Luhn is purely a mathematical typo-detection formula designed to catch single-digit errors and adjacent transpositions. Verifying whether an account exists requires an official payment processor or issuer API.'],
      ['Are entered card numbers stored in browser drafts or sent over the network?', 'Never. Automatic draft storage is disabled on this page and all checksum math runs 100% offline in local browser memory with zero network requests.']
    ]
  },
  'online-ruler': {
    title: 'Online 1:1 Screen Ruler (cm, mm & inch) - Card Calibrated | zktool',
    intro: 'Measure physical objects directly against your phone or monitor screen in millimeters, centimeters, and inches (1/16-inch ticks) using a draggable caliper hairline and 1:1 calibration via a standard bank card (85.60 mm), screen diagonal inches, or custom PPI.',
    faqs: [
      ['Why should I calibrate an online web ruler before measuring?', 'Web browsers hardcode 1 CSS inch to 96 pixels and do not expose physical monitor dimensions for privacy reasons. Aligning the on-screen box once against any standard ISO/IEC 7810 ID-1 card (85.60 mm wide) locks in true 1:1 physical scale for your display.'],
      ['What everyday items share the standard 85.60 mm calibration width?', 'Any ISO/IEC 7810 ID-1 plastic card—bank debit or credit cards, transit cards, driver licenses, and gym or library cards—measures exactly 85.60 mm by 53.98 mm.'],
      ['Does changing browser zoom affect the calibrated ruler scale?', 'Yes. Changing page zoom (Ctrl/Cmd + or -) scales CSS pixels proportionally. Calibrate at 100% browser zoom and keep the same zoom level when measuring.']
    ]
  },
  'image-to-pdf': {
    title: 'Image to PDF Converter - Merge JPG/PNG Locally Offline | zktool',
    intro: 'Convert and merge multiple JPG, PNG, or WebP images into a clean, watermark-free multi-page PDF document 100% locally in your browser. Choose A4 portrait/landscape, US Letter, or fit-to-image sizing, reorder or rotate pages by 90 degrees, and export offline without uploading sensitive files.',
    faqs: [
      ['Are my ID scans, receipts, or photos uploaded to any server during PDF conversion?', 'Never. Images are decoded on a local HTML5 Canvas and packed directly into a binary PDF 1.4 document stream inside your browser tab—you can even disconnect from the internet before exporting.'],
      ['When should I choose A4 Portrait versus Fit to Original Image?', 'Choose A4 Portrait with Medium margin when printing documents or submitting standardized forms so every photo scales proportionally onto A4 paper. Choose Fit to Original Image for long screenshots or digital reading with zero white borders.'],
      ['How can I reduce the output PDF file size below an upload portal limit?', 'Select Compact size (1600px max) under Output quality & size. High-megapixel phone photos are downscaled cleanly and JPEG-encoded inside the PDF, typically shrinking multi-photo bundles to under 1 MB.']
    ]
  },
  'decibel-meter': {
    title: 'Online Decibel Meter & Ambient Noise Tester - Live dB | zktool',
    intro: 'Measure ambient noise levels locally in your browser using raw un-compressed microphone input (autoGainControl and noiseSuppression disabled): track live estimated dB SPL, raw dBFS, average, peak, and floor readings alongside a 60-second trend chart and FFT spectrum.',
    faqs: [
      ['Why disable autoGainControl and noiseSuppression for an online decibel meter?', 'WebRTC voice processing normally boosts quiet room noise and compresses loud sounds to flatten speech volume. Disabling AGC, noise suppression, and echo cancellation preserves the raw PCM dynamic range so quiet bedrooms and noisy streets register distinct dB levels.'],
      ['Can a browser decibel meter replace a calibrated Class 1 hardware sound level meter?', 'No. Built-in smartphone and laptop MEMS microphones vary in sensitivity and clip around 95–105 dB SPL. Use this tool for relative room acoustic checks, PC fan comparisons, or office noise monitoring, and adjust the calibration slider if comparing against a reference meter.'],
      ['Does the microphone stay active after I click Stop or leave the page?', 'Never. Clicking Stop or closing the tab immediately calls track.stop() on every MediaStreamTrack, closes the AudioContext, and invalidates pending permission tokens so zero audio capture persists in the background.']
    ]
  },
  'ascii-table': {
    title: 'ASCII Table (0-127 Full Chart) - Hex, Binary & KeyCodes | zktool',
    intro: 'Complete 0–127 US-ASCII reference chart covering all 33 control codes (NUL, LF, CR, ESC, DEL) and 95 printable characters with Decimal, Hexadecimal, 8-bit Binary, Octal, and C/JS escape sequences, plus a bidirectional Text-to-ASCII converter and live keyboard KeyCode inspector.',
    faqs: [
      ['What are the four easiest anchor codes to memorize the ASCII table?', 'Space is 32 (0x20), digit 0 is 48 (0x30), uppercase A is 65 (0x41), and lowercase a is 97 (0x61). Uppercase and lowercase English letters differ by exactly 32 (a single bit flip at bit 5: 0x20).'],
      ['What is the difference between CR (13) and LF (10)?', 'Carriage Return (CR, 13, 0x0D, \\r) and Line Feed (LF, 10, 0x0A, \\n) originated on teletypes. Modern Linux and macOS systems use LF (\\n) alone for line breaks, whereas Windows text files and HTTP headers use CRLF (\\r\\n).'],
      ['Are JavaScript keyboard keyCode values identical to ASCII codes?', 'Only partially. In legacy keydown events, letter keys always report the uppercase ASCII code (65 for both a and A), while numpad digits and punctuation use hardware virtual-key codes unrelated to ASCII. Modern web apps should prefer event.key and event.code.']
    ]
  },
  'list-ops': {
    title: 'Online List Deduplicator & Two-List Set Comparison Tool | zktool',
    intro: 'Deduplicate lines and compare two lists (order numbers, user IDs, emails, or domains) locally in O(N) time: compute A - B difference, B - A difference, A ∩ B intersection, A ∪ B deduplicated union, symmetric difference, and duplicate item frequency counts.',
    faqs: [
      ['How do I find items present in List A that are missing from List B?', 'Paste your primary list into List A and your reference list into List B, then select A - B Difference. Every unique item that appears in A but nowhere in B is listed immediately with its exact count.'],
      ['When Case-insensitive comparison is checked, which casing is kept in the output?', 'Comparison keys are normalized to lowercase for matching (treating User@Example.com and user@example.com as identical), while the output preserves the exact casing of the first occurrence.'],
      ['Can I deduplicate a single column without using List B?', 'Yes. Leave List B empty, paste your lines into List A, and view A - B Difference or A ∪ B Union for the unique list, or click Duplicates in List A to see every repeated entry and its occurrence count.']
    ]
  }
};

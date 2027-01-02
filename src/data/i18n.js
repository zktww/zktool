/* zktool locale data and shared runtime helpers.
   Chinese source pages remain the only hand-maintained tool pages; pnpm build
   generates the English static pages under /en/ from this file. */
(function (global) {
    "use strict";

    var groups = {
        data: "Formatting & Data",
        codec: "Encoding & Characters",
        network: "Network & Protocols",
        text: "Text Processing",
        time: "Time & Scheduling",
        gen: "Generators & Credentials",
        visual: "Charts & Images",
        device: "Devices & Mobile",
        ref: "Quick Reference"
    };

    var tools = {
        "tools/timestamp-converter/": ["Timestamp Converter", "Convert Unix timestamps and dates with automatic seconds/milliseconds detection, batch conversion, multiple formats, and time-zone comparison.", "Time"],
        "tools/json-formatter/": ["JSON Formatter & Validator", "Validate, format, minify, escape, and inspect JSON with syntax highlighting, tree view, precise errors, and statistics.", "JSON"],
        "tools/emoji-tool/": ["Emoji Library", "Browse and search Emoji by category, keep favorites and recents, switch skin tones, and copy with one click.", "Unicode"],
        "tools/mermaid-editor/": ["Mermaid Diagram Editor", "Edit and render Mermaid flowcharts, sequence diagrams, and more with templates, pan and zoom, share links, and PNG/SVG export.", "Diagrams"],
        "tools/url-codec/": ["URL Encoder & Query Parser", "Encode and decode URLs, inspect query parameters, and convert between query strings and objects.", "URL"],
        "tools/base64-converter/": ["Base64 Converter", "Encode and decode UTF-8 Base64, Hex, and Unicode escapes with byte statistics.", "Encoding"],
        "tools/regex-tester/": ["Regular Expression Tester", "Test JavaScript regular expressions with live highlights, capture groups, flags, and replacement previews.", "Regex"],
        "tools/random-generator/": ["Password & UUID Generator", "Generate cryptographically strong passwords, UUID v4 values, API tokens, PIN codes, and custom random strings in batches locally with live entropy scoring.", "Passwords"],
        "tools/cron-tool/": ["Cron Expression Parser", "Parse five-field Cron expressions, explain each field, and preview the next ten run times.", "Cron"],
        "tools/color-tool/": ["Color Converter & Contrast Checker", "Convert HEX, RGB, and HSL colors, generate shades, and check WCAG foreground/background contrast.", "Color"],
        "tools/text-diff/": ["Text Diff", "Compare two texts line by line and highlight additions, removals, and unchanged lines.", "Diff"],
        "tools/hash-tool/": ["Hash Calculator", "Calculate MD5, SHA-1, SHA-256, and SHA-512 hashes for text or files locally in your browser.", "Hash"],
        "tools/jwt-decoder/": ["JWT Decoder & Verifier", "Decode JWT headers and payloads, inspect expiration, and verify HS, RS, and ES signatures locally.", "Token"],
        "tools/json-converter/": ["JSON Format Converter", "Convert JSON to YAML, TypeScript interfaces, Go structs, or CSV.", "Convert"],
        "tools/text-case/": ["Text Case & Line Tools", "Convert camelCase, snake_case, and other naming styles, or deduplicate, sort, and clean lines.", "Text"],
        "tools/image-compressor/": ["Image Compressor & Converter", "Compress and convert images to WebP, JPEG, or PNG locally with adjustable quality and size.", "Images"],
        "tools/http-reference/": ["HTTP Status & MIME Reference", "Search common HTTP status codes and MIME types, then click any entry to copy it.", "Reference"],
        "tools/unicode-inspector/": ["Unicode Inspector & Zero-Width Decoder", "Inspect Unicode code points, UTF-8 bytes and UTF-16 units. Find and remove zero-width spaces, spot a BOM or decode hidden messages in pasted text.", "Unicode"],
        "tools/sql-formatter/": ["SQL Formatter", "Format or minify SQL for common dialects and choose a keyword case style.", "SQL"],
        "tools/yaml-converter/": ["YAML Converter & Validator", "Convert YAML and JSON in both directions with live syntax validation and line/column errors.", "YAML"],
        "tools/curl-parser/": ["cURL Command Parser", "Parse cURL commands locally into structured HTTP requests and generate ready-to-run JavaScript fetch, Python requests, and Go net/http code.", "HTTP"],
        "tools/html-entities/": ["HTML Entity Encoder & Decoder", "Encode special characters as named, decimal, or hexadecimal HTML entities and decode them again.", "HTML"],
        "tools/keypair-generator/": ["Key Pair Generator", "Generate Ed25519, RSA, and ECDSA key pairs locally via Web Crypto and export PEM (SPKI/PKCS#8), JWK, and OpenSSH public keys.", "Keys"],
        "tools/markdown-preview/": ["Markdown Preview & Publisher", "Render Markdown live, apply publishing themes, customize colors, and copy styled rich text or HTML.", "Markdown"],
        "tools/timezone-planner/": ["Time Zone Meeting Planner", "Convert Pacific Time (PT), Eastern Time (ET), UTC, Beijing, and global cities as the base zone with live DST and working-hour overlap.", "Time zones"],
        "tools/date-calculator/": ["Date Difference Calculator", "Calculate calendar days, Monday-Friday business days, weeks, and year-month-day intervals, or add and subtract 30/60/90/180 days locally.", "Dates"],
        "tools/docker-compose-converter/": ["Docker Run to Compose", "Parse a docker run command and generate modern Docker Compose YAML for common runtime options.", "Docker"],
        "tools/rmb-uppercase/": ["Chinese RMB Uppercase Converter", "Convert numeric RMB amounts to formal Chinese uppercase notation and convert them back to numbers.", "Currency"],
        "tools/chmod-calculator/": ["chmod Permission Calculator", "Convert chmod 755, 644 or 600 to rwx permissions and copy the Linux command. Compare what umask 022, 027 and 077 do to new files and directories.", "Linux"],
        "tools/svg-optimizer/": ["SVG Optimizer & Preview", "Optimize SVG markup locally, preview the result, and generate encoded or Base64 data URIs.", "SVG"],
        "tools/qr-scanner/": ["QR Code Scanner", "Scan QR codes online from a live camera or by dropping and pasting screenshots locally in your browser without uploading images.", "Scanner"],
        "tools/exif-viewer/": ["EXIF Viewer & Remover", "Inspect photo metadata such as capture time, device, exposure, and GPS, then export a clean copy.", "EXIF"],
        "tools/device-info/": ["Device & Screen Inspector", "Check screen resolution, DPR and viewport size. Estimate refresh rate, compare dimensions before and after zooming, and download a JSON device report.", "Device"],
        "tools/touch-tester/": ["Touch Event Tester", "Test your touch screen with a 48-cell grid and full-screen trails. Check simultaneous pointers, pen pressure, tilt and the event log for interrupted strokes.", "Touch"],
        "tools/sensor-viewer/": ["Mobile Compass & Sensor Tester", "Test your phone’s compass, gyroscope and accelerometer in the browser. Compare readings at rest and in motion, and troubleshoot missing sensor data.", "Compass / Sensors"],
        "tools/radix-converter/": ["Number Base Converter", "Convert binary, octal, decimal, hexadecimal, and custom bases from 2 to 36 with BigInt precision.", "Radix"],
        "tools/aes-tool/": ["AES Encrypt & Decrypt", "Encrypt text locally with AES-256-GCM and a password. Decrypt zktool’s zkaes1: output in the same browser tool. Raw Base64, CBC and ECB inputs are not supported.", "Encryption"],
        "tools/cert-decoder/": ["X.509 Certificate Decoder", "Decode an X.509 PEM certificate or chain in your browser. Check expiry and SANs, extract the public key and compare the first certificate’s SHA-256 fingerprint.", "Certificates"],
        "tools/json-diff/": ["JSON Diff", "Compare two JSON structures by path and list added, removed, modified, and type-changed values.", "Diff"],
    "tools/cidr-calculator/": ["CIDR Subnet Calculator", "Calculate IPv4 networks, broadcasts, masks, host ranges, membership, and subnet splits.", "Networking"],
        "https://qc.zktww.cn/": ["QR Code Generator", "Generate QR codes for links, text, and sharing in a separate service.", "External"],
        "tools/css-length-unit/": ["CSS Length Unit Explorer", "Compare px, rem, vw, and other CSS length units with adjustable visual examples.", "CSS"],
        "tools/drag-and-drop-playground/": ["HTML Drag and Drop Playground", "Test native HTML drag and drop, list sorting, file drops, and live event logs.", "DnD"],
        "tools/id-card-checker/": ["Chinese ID Checksum Calculator", "Calculate or verify the 18th check digit (0–9 or X) of a Chinese resident ID under GB 11643-1999, and inspect the 6-digit region, birth date, and gender.", "Identity"],
        "tools/us-address-generator/": ["US Tax-Free Address Generator", "Generate real street addresses across the 5 US tax-free states and all 50 states with matched ZIP codes, area-code phone numbers, and batch export.", "Address"],
        "tools/credit-code-checker/": ["China Unified Social Credit Code Validator", "Calculate or verify 18-character Chinese Unified Social Credit Codes (GB 32100-2015 MOD 31 + GB 11714) with step-by-step weights and test generation.", "Identity"],
        "tools/mojibake-fixer/": ["Mojibake Fixer & Encoding Recovery", "Automatically recover garbled text across UTF-8, GBK, Windows-1252/Latin1, and Big5 single or double encoding mismatches locally in your browser.", "Encoding"],
        "tools/screen-tester/": ["Online Screen & Refresh Rate Tester", "Full-screen dead-pixel, backlight-bleed, 32-step grayscale, and RGB gradient display test with live monitor refresh rate (60Hz–240Hz) measurement.", "Display"],
        "tools/ipv6-calculator/": ["IPv6 Subnet Calculator & Converter", "Compress and expand RFC 5952 IPv6 addresses with 128-bit BigInt precision, compute prefix ranges, /64 subnet counts, ip6.arpa PTR names, and subnet splits.", "IPv6"],
        "tools/http-header-analyzer/": ["HTTP Header & Security Policy Analyzer", "Parse raw HTTP request and response headers locally to audit Cache-Control directives, Set-Cookie attributes, CORS conflicts, HSTS, and CSP security rules.", "HTTP"],
        "tools/ua-parser/": ["User-Agent Parser & Generator", "Parse User-Agent strings or load Chrome, WeChat WebView and Googlebot examples. Compare reduced UA tokens with Client Hints from your current browser.", "UA"],
        "tools/dns-lookup/": ["DNS over HTTPS Lookup & SPF/DMARC Inspector", "Query A, AAAA, CNAME, MX, TXT, NS, and CAA records directly from your browser via Cloudflare and Google DoH, and validate SPF or DMARC policies offline.", "DNS"],
        "tools/keyboard-tester/": ["Online Keyboard Tester", "Test mechanical and laptop keyboards in your browser across 104, TKL, 75%, and Mac layouts with live NKRO rollover peak and <80ms key-chatter detection.", "Keyboard"],
        "tools/mouse-tester/": ["Online Mouse Tester", "Check left, right, middle, and side mouse buttons for <80ms double-click switch faults, reverse scroll-wheel glitches, 125Hz–8000Hz polling rate, and CPS.", "Mouse"],
        "tools/audio-tester/": ["Microphone & Stereo Speaker Tester", "Test microphone input waveform, spectrum, estimated dB level, and 3s local playback, plus left/right headphone stereo channels, phase, and 165Hz water eject.", "Audio"],
        "tools/gamepad-tester/": ["Online Gamepad Tester", "Test Xbox, PlayStation DualSense, Switch Pro, and USB/Bluetooth controllers online: inspect analog stick drift, circularity error %, triggers, and rumble.", "Gamepad"],
        "tools/morse-code/": ["Morse Code Translator & Audio Player", "Translate English, numbers, punctuation, and Unicode text to and from ITU Morse code locally with adjustable WPM Web Audio playback, beacon lamp, and chart.", "Morse"],
        "tools/webcam-tester/": ["Online Webcam Tester", "Test built-in or USB webcams locally in your browser: verify output resolution (720p/1080p/4K), live FPS, mirror preview, black-screen shutter, and snapshots.", "Webcam"],
        "tools/word-counter/": ["Online Word & Character Counter", "Count words (Word/WPS standard), characters with or without spaces, CJK characters, punctuation, lines, UTF-8 bytes, and reading time locally in real time.", "Text"],
        "tools/ico-generator/": ["PNG/JPG to Multi-Size ICO Generator", "Convert PNG, JPG, WebP, or SVG images into multi-resolution favicon.ico and Windows app icons (16x16 to 256x256) locally with rounded corners and preview.", "Icons"],
        "tools/stopwatch-timer/": ["Online Timer, Stopwatch & Pomodoro", "Full-screen countdown timer, millisecond lap stopwatch, and 25/5 Pomodoro focus clock with drift-free background timing and synthesized Web Audio chimes.", "Timer"],
        "tools/chinese-converter/": ["Chinese Simplified/Traditional & Pinyin", "Convert Simplified and Traditional Chinese offline with context disambiguation and HK/TW IT terms, or transcribe 9,600+ characters into tone-marked Pinyin.", "Chinese / Pinyin"],
        "tools/unit-converter/": ["Universal Unit Converter", "Convert length, weight, area, volume, temperature, tire pressure (bar/psi), digital storage (GB vs GiB), and network bandwidth (Mbps to MB/s) live.", "Units"],
        "tools/reaction-tester/": ["Reaction Time & Aim Tester", "Measure millisecond visual color reflex, 880 Hz audio reflex, and 15-target mouse aiming speed with zero-latency pointerdown sampling and 5-round averages.", "Reflex"],
        "tools/random-picker/": ["Random Number Picker & Decision Wheel", "Generate unbiased random integers or decimals without replacement, spin an interactive decision wheel, or draw winners and balanced teams via Web Crypto.", "Random / Wheel"],
        "tools/barcode-generator/": ["Online Barcode Generator", "Batch-generate ISO/GS1 standard Code 128, EAN-13, EAN-8, UPC-A, Code 39, and ITF-14 barcodes locally with auto check digits and crisp SVG/PNG export.", "Barcodes"],
        "tools/vat-calculator/": ["VAT & Tax-Inclusive/Exclusive Calculator", "Split tax-inclusive totals into net price and VAT or add 13%, 9%, 6%, 3%, 1%, or custom tax rates with cent-exact invoice rounding and Chinese RMB uppercase.", "Tax / Finance"],
        "tools/bank-card-validator/": ["Bank Card Luhn Validator & Test Generator", "Validate 12–19 digit payment card numbers using the ISO/IEC 7812 Luhn (MOD 10) checksum, detect UnionPay/Visa/Mastercard IIN ranges, and generate QA test numbers.", "Checksum"],
        "tools/online-ruler/": ["Online 1:1 Screen Ruler", "Measure real-world lengths in millimeters, centimeters, and inches on your screen with a draggable caliper cursor and 1:1 bank-card (85.60 mm) or PPI calibration.", "Ruler"],
        "tools/image-to-pdf/": ["Image to PDF & Multi-Image Merger", "Combine multiple JPG, PNG, or WebP images into a multi-page A4 or fit-to-image PDF document 100% locally in your browser with page reordering and zero uploads.", "PDF"],
        "tools/decibel-meter/": ["Online Decibel & Sound Level Meter", "Measure live ambient sound levels (estimated dB SPL and raw dBFS), average/peak/floor stats, and 60s noise trends locally via un-compressed Web Audio input.", "Noise / dB"],
        "tools/ascii-table/": ["ASCII Table & KeyCode Reference", "Complete 0–127 US-ASCII control and printable character chart (DEC, HEX, BIN, OCT, escapes) with live search, text-to-ASCII converter, and keyboard KeyCode inspector.", "ASCII"],
        "tools/list-ops/": ["List Deduplicator & Set Operations", "Compare two lists locally in O(N) time to compute intersection (A∩B), differences (A-B, B-A), symmetric difference, deduplicated union, and duplicate frequency counts.", "Lists / Sets"]
    };

    var strings = {
        home: "Home",
        breadcrumb: "Breadcrumb",
        allTools: "All tools",
        relatedTools: "Related tools",
        githubTitle: "GitHub repository and issue tracker",
        searchTools: "Search tools (Ctrl+K)",
        shareTitle: "Copy a share link for the current state",
        sendTitle: "Send the result to another tool",
        copiedLink: "Share link copied",
        copiedTool: "Tool link copied because the content is too long",
        copyFailed: "Copy failed",
        shareTooLong: "The content is too long to create a share link",
        qrTooLong: "The content is too long to create a QR code",
        qrFailed: "The QR code component could not be loaded",
        updateReady: "A new version is available. Refresh to update.",
        languageLabel: "Language",
        switchLanguage: "中文",
        themeAuto: "Theme: system",
        themeLight: "Theme: light",
        themeDark: "Theme: dark",
        clickToSwitch: ", click to switch",
        action: "Action",
        switchTheme: "Switch theme",
        switchThemeDesc: "Cycle through system, light, and dark",
        copyPageLink: "Copy page link",
        copyPageLinkDesc: "Copy the current page URL to the clipboard",
        pageLinkCopied: "Page link copied",
        paletteLabel: "Tool search",
        palettePlaceholder: "Search tools and press Enter to open...",
        paletteHint: "Up/Down select · Enter open · Esc close",
        noToolMatch: "No matching tools"
    };

    var data = { defaultLocale: "zh-CN", locales: ["zh-CN", "en"], groups: groups, tools: tools, strings: strings };
    global.ZKTOOL_I18N = data;

    if (typeof document === "undefined") return;
    var isEnglish = /^\/en(?:\/|$)/.test(location.pathname) || document.documentElement.lang === "en";
    var locale = isEnglish ? "en" : "zh-CN";
    global.zkLocale = locale;
    global.zkLocalePrefix = isEnglish ? "en/" : "";
    global.zkT = function (key, fallback) { return isEnglish && strings[key] ? strings[key] : fallback; };

    if (isEnglish && global.ZKTOOL_GROUPS) {
        global.ZKTOOL_GROUPS.forEach(function (group) { if (groups[group.key]) group.title = groups[group.key]; });
    }
    if (isEnglish && global.ZKTOOL_REGISTRY) {
        global.ZKTOOL_REGISTRY.forEach(function (item) {
            var translated = tools[item.path];
            if (!translated) return;
            item.name = translated[0]; item.desc = translated[1]; item.tag = translated[2];
            item.kw += " " + translated.join(" ").toLowerCase();
        });
    }

    function alternatePath() {
        var path = location.pathname;
        if (isEnglish) return path.replace(/^\/en(?=\/|$)/, "") || "/";
        return path === "/" ? "/en/" : "/en" + path;
    }

    function mountLanguageSwitch() {
        var existing = document.querySelector(".zk-lang-link");
        var host = document.querySelector(".top") || document.querySelector(".toolbar");
        if (!host) return;
        var box = host.querySelector(".zk-actions");
        if (!box) { box = document.createElement("div"); box.className = "zk-actions"; host.appendChild(box); }
        var link = existing || document.createElement("a");
        link.className = "zk-lang-link";
        link.href = alternatePath() + location.search + location.hash;
        link.lang = isEnglish ? "zh-CN" : "en";
        link.hreflang = link.lang;
        link.textContent = isEnglish ? "中文" : "EN";
        link.title = isEnglish ? "切换到中文" : "Switch to English";
        link.setAttribute("aria-label", link.title);
        box.appendChild(link);
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLanguageSwitch);
    else mountLanguageSwitch();
})(typeof window !== "undefined" ? window : this);

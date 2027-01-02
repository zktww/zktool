// Single-source bilingual workflow collections ("场景工具集 / Toolkits").
// Consumed by Astro routes (/collections/[slug]/ and /en/collections/[slug]/),
// Home.astro featured toolkits strip, LegacyDocument.astro tool backlinks,
// postbuild.mjs (sitemap + llms.txt), verify-dist.mjs, and submit-indexnow.mjs.

export const collections = [
  {
    slug: 'device-toolkit',
    c1: '#2563eb',
    c2: '#0d9488',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="13" rx="2"/><path d="M12 16v5m-5 0h10M6 10h3l2-4 2 7 2-3h3"/></svg>',
    'zh-CN': {
      tag: '设备检测',
      name: '设备与浏览器检测',
      title: '设备与浏览器在线检测：屏幕、触控、传感器和 UA 排查 | zktool',
      description: '免费在线手机与电脑设备及浏览器检测工具集：一站式查看屏幕物理分辨率、实测高刷刷新率、设备像素比 DPR 与浏览器可视视口，用全屏纯色画面排查坏点漏光、用 48 格触摸网格定位断触区域，并测试手机指南针、陀螺仪和加速度计，对照 User-Agent 与 CSS 长度单位精准复现跨端布局差异。',
      lead: '屏幕显示异常先看纯色测试，滑动中断先试触摸网格。若同一网页在微信和浏览器里表现不同，在两边分别记录视口尺寸和 UA，再对比结果。',
      faqs: [
        ['换了浏览器，怎样复现页面错位？', '在同一台设备上保持相同方向，先用默认缩放分别下载设备报告。对比视口、DPR 和安全区，再用 UA 解析区分宿主。若只在键盘弹出时错位，记录弹出前后的可视视口高度。'],
        ['屏幕有一块区域点不到，先测什么？', '先全屏缓慢划过触摸网格，换方向重复。再打开纯色测试，区分画面上的固定色点和没有收到输入的区域。边缘手势可能截断轨迹，浏览器结果不能单独证明硬件故障。'],
        ['需要授权或上传设备报告吗？', '不需要上传。传感器测试可能需要动作与方向权限，其他项目可单独打开。下载的报告含浏览器与设备参数，发给他人前请检查内容。']
      ]
    },
    en: {
      tag: 'Device testing',
      name: 'Device & Browser Tests',
      title: 'Device & Browser Tests: Screen, Touch, Sensors and UA | zktool',
      description: 'Check screen resolution, refresh rate and touch coverage. Compare sensor readings, browser viewports, User-Agent strings and CSS units across devices.',
      lead: 'Start with solid colors for display issues or the touch grid for missed swipes. If a page looks different inside an app, compare its viewport and UA with the same page in your browser.',
      faqs: [
        ['How do I reproduce a layout issue in two browsers?', 'Keep the same device and orientation. Reset page zoom and export a report in each browser. Compare viewport sizes, DPR and safe areas, then inspect the UA for an app container. For keyboard issues, compare visual viewport heights before and after opening it.'],
        ['What if part of the screen does not respond?', 'Sweep the full-screen touch grid slowly in both directions. Then check solid colors to distinguish a fixed display spot from an area missing input. System gestures can interrupt a stroke. Browser tests alone cannot prove hardware failure.'],
        ['Do I need permissions or an account?', 'No account or report upload is needed. Motion and orientation may require permission, but you can run the other tests separately. Review the device and browser details in your report before sharing it.']
      ]
    },
    steps: [
      { slug: 'device-info', 'zh-CN': '记录基线：下载设备报告，旋转屏幕或改变缩放后再测一次。', en: 'Save a baseline report, rotate the screen or change zoom, then measure again.' },
      { slug: 'screen-tester', 'zh-CN': '切换纯色画面，观察异常亮点是否固定在同一位置。', en: 'Switch solid colors and check whether a bright spot stays in the same place.' },
      { slug: 'touch-tester', 'zh-CN': '慢速扫过每一格，再用两指交叉滑动，核对峰值和中断事件。', en: 'Sweep each cell slowly, then cross two fingers and check the peak and cancellation log.' },
      { slug: 'sensor-viewer', 'zh-CN': '平放、侧倾再旋转手机，比较含重力加速度、旋转速率和方向角。', en: 'Lay the phone flat, tilt it and turn it. Compare acceleration, rotation rate and heading.' },
      { slug: 'ua-parser', 'zh-CN': '对照系统浏览器和应用内打开页面时的 UA，找出 WebView 标记。', en: 'Compare the browser and in-app UA strings for WebView markers.' },
      { slug: 'css-length-unit', 'zh-CN': '用刚测得的视口宽度换算 vw 与 px，核对响应式布局。', en: 'Use the measured viewport width to compare vw and px in a responsive layout.' }
    ]
  },
  {
    slug: 'network-toolkit',
    c1: '#0284c7',
    c2: '#14b8a6',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    'zh-CN': {
      tag: '网络运维',
      name: '网络与协议排查工具集',
      title: '网络与协议排查工具集 - 在线 DNS/CIDR/IPv6/HTTP 头与证书诊断工作台 | zktool',
      description: '免费在线网络与协议排查工具集：一站式串联 DNS over HTTPS 多源解析、IPv4 CIDR 与 IPv6 子网计算、SSL 证书链解析、HTTP 响应头/CORS/Cookie 安全审计、cURL 命令转代码及 User-Agent 识别，全程浏览器本地优先运行。',
      lead: '按「域名解析 → 双栈网段规划 → TLS 证书核验 → HTTP 报文与跨域安全审计 → 请求重放」的标准线上排障顺序编排，无需登录且敏感报文不出浏览器。',
      faqs: [
        ['线上接口打不开或偶发失败时，推荐按什么顺序使用这套工具？', '先用「DNS / DoH 解析」核对多源 A/AAAA/CNAME 记录与 TTL 是否生效；接着将解析出的 IP 送入「CIDR / IPv6 子网计算器」确认网段规划；若报 HTTPS 错误则用「X.509 证书解析」核对有效期与 SAN 域名；最后把抓包头粘贴到「HTTP 报文头诊断」排查 CORS、Cookie 或缓存冲突。'],
        ['排查含真实 Cookie 或 Authorization 的生产请求头会泄露凭据吗？', '不会。本工具集中的 HTTP 报文头诊断、X.509 证书解析、cURL 命令解析与子网计算全部在当前浏览器内存中离线运行，且敏感工具默认关闭本地草稿保存。']
      ]
    },
    en: {
      tag: 'Networking',
      name: 'Network & Protocol Toolkit',
      title: 'Network & Protocol Toolkit - DNS, CIDR, IPv6, TLS, HTTP | zktool',
      description: 'Free browser-based Network & Protocol Toolkit: chain DNS over HTTPS lookups, IPv4/IPv6 subnet calculators, TLS certificate decoding, HTTP header audits, and cURL parsing.',
      lead: 'Follow a clean production troubleshooting flow—from multi-resolver DoH DNS and dual-stack IPv4/IPv6 subnetting to TLS certificate inspection, HTTP/CORS header audits, and cURL replay.',
      faqs: [
        ['In what order should I use these tools during an outage or migration?', 'Start with DNS / DoH Lookup to verify live A, AAAA, CNAME, and TXT propagation across Cloudflare and Google; pipe returned IPs into the IPv4 CIDR or IPv6 Subnet Calculator; inspect PEM chains in X.509 Certificate Decoder; then audit CORS, caching, and Set-Cookie headers in HTTP Header Analyzer.'],
        ['Are raw HTTP headers or cURL commands uploaded to any server?', 'Never. HTTP Header Analyzer, cURL Command Parser, X.509 Certificate Decoder, and both IPv4/IPv6 calculators run 100% locally in your browser with sensitive draft autosave disabled by default.']
      ]
    },
    steps: [
      {
        slug: 'dns-lookup',
        'zh-CN': '第一步 · 核对域名多源 DoH 解析（A/AAAA/CNAME/TXT）与 SPF/DMARC 语法',
        en: 'Step 1 · Verify live multi-resolver DoH records (A/AAAA/CNAME/TXT) & SPF/DMARC syntax'
      },
      {
        slug: 'cidr-calculator',
        'zh-CN': '第二步 · 计算 IPv4 CIDR 掩码、广播地址、可用主机范围与子网切分',
        en: 'Step 2 · Compute IPv4 CIDR netmasks, host ranges, membership, and subnet splits'
      },
      {
        slug: 'ipv6-calculator',
        'zh-CN': '第三步 · RFC 5952 IPv6 地址压缩/展开、/64 子网容量与反向 ip6.arpa 推导',
        en: 'Step 3 · Compress/expand IPv6 addresses, compute /64 capacity, and generate ip6.arpa PTRs'
      },
      {
        slug: 'cert-decoder',
        'zh-CN': '第四步 · 本地解析 HTTPS X.509 证书链有效期、SAN 域名指纹并提取公钥 PEM',
        en: 'Step 4 · Inspect X.509 SSL/TLS PEM chains, validity dates, SANs, and public keys'
      },
      {
        slug: 'http-header-analyzer',
        'zh-CN': '第五步 · 审计 HTTP 响应头 Cache-Control 缓存、CORS 跨域冲突、Cookie 与 CSP',
        en: 'Step 5 · Audit Cache-Control TTLs, CORS conflicts, Set-Cookie flags, and CSP rules'
      },
      {
        slug: 'curl-parser',
        'zh-CN': '第六步 · 将浏览器复制的 cURL 请求一键转为 JS fetch、Python 或 Go 复现代码',
        en: 'Step 6 · Convert DevTools cURL requests into runnable JS fetch, Python, or Go code'
      },
      {
        slug: 'ua-parser',
        'zh-CN': '第七步 · 识别访问日志中的浏览器内核、微信/飞书 WebView 容器或搜索/AI 爬虫',
        en: 'Step 7 · Identify browser engines, mobile in-app WebViews, and search or AI crawlers'
      },
      {
        slug: 'http-reference',
        'zh-CN': '第八步 · 速查 1xx–5xx HTTP 状态码标准语义与常见 MIME Content-Type',
        en: 'Step 8 · Reference 1xx–5xx HTTP status semantics and standard MIME Content-Types'
      }
    ]
  },
  {
    slug: 'api-debugging',
    c1: '#059669',
    c2: '#2563eb',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>',
    'zh-CN': {
      tag: '接口联调',
      name: 'API 接口联调与鉴权工具集',
      title: 'API 接口联调与鉴权工具集 - cURL/JWT/HTTP头/JSON对比在线工作台 | zktool',
      description: '免费在线 API 接口联调与鉴权排查工具集：按真实研发工作流串联 cURL 命令转代码、URL 查询参数拆解、HTTP 报文头/CORS/Cookie 审计、JWT Token 本地解码验签、JSON 格式化与结构化 Diff 对比以及 Unix 时间戳转换。',
      lead: '把前后端联调最常切换的 7 款高频工具收拢在同一工作流中：从拆解抓包 cURL、核查 Bearer JWT 过期与签名，到结构化对比两次接口 JSON 响应差异。',
      faqs: [
        ['为什么对比接口返回结果推荐用「JSON Diff」而不是普通文本对比？', '接口返回的 JSON 字段顺序或缩进格式经常变动，普通行级文本 Diff 会产生大量误报噪音；结构化 JSON Diff 会先解析语法树再按对象路径（如 $.data.items[0]）精确列出真实增删改字段。'],
        ['在页面里解码线上 JWT Token 或带鉴权头的 cURL 安全吗？', '完全安全。JWT 解析验签、cURL 解析与 HTTP 报文头诊断均在本地浏览器内执行，不产生任何网络上传，且默认关闭 localStorage 草稿落盘。']
      ]
    },
    en: {
      tag: 'API Dev',
      name: 'API Debugging & Auth Toolkit',
      title: 'API Debugging Toolkit - cURL, JWT, HTTP Headers & JSON | zktool',
      description: 'Free local-first API Debugging Toolkit: parse cURL commands and URL queries, audit HTTP headers, verify JWT tokens, diff JSON responses, and convert timestamps.',
      lead: 'Everything needed to debug REST and webhook requests locally—unpack cURL commands and query strings, verify Bearer JWTs, audit CORS/Cookie headers, and diff JSON payloads.',
      faqs: [
        ['Why use structural JSON Diff instead of line-by-line text diff for API responses?', 'API serializers often reorder object keys or change whitespace. Structural JSON Diff compares parsed JSON trees by path so only genuine field additions, removals, and value changes appear.'],
        ['Can I safely inspect production Bearer tokens and cURL commands here?', 'Yes. JWT decoding/verification, cURL parsing, and HTTP header inspection execute 100% inside your browser tab without server uploads, and sensitive draft storage is off by default.']
      ]
    },
    steps: [
      {
        slug: 'curl-parser',
        'zh-CN': '拆解抓包 cURL 命令的请求头、Body 与认证参数，生成 fetch / Python / Go 代码',
        en: 'Unpack captured cURL commands into headers, bodies, and fetch / Python / Go code'
      },
      {
        slug: 'url-codec',
        'zh-CN': '解码嵌套回调 URL 并把冗长的 Query 参数串转为清晰的键值表与 JSON',
        en: 'Decode nested redirect URLs and turn query strings into editable key-value tables'
      },
      {
        slug: 'http-header-analyzer',
        'zh-CN': '诊断接口跨域 CORS 报错、Set-Cookie 写入失败与 Cache-Control 缓存命中策略',
        en: 'Diagnose CORS preflight errors, rejected Set-Cookie flags, and Cache-Control headers'
      },
      {
        slug: 'jwt-decoder',
        'zh-CN': '本地解码 Bearer JWT Header/Payload，检查 exp 过期时间并校验 HS/RS/ES 签名',
        en: 'Decode Bearer JWT claims locally, check expiration timestamps, and verify signatures'
      },
      {
        slug: 'json-formatter',
        'zh-CN': '校验、美化或压缩大型 JSON 响应，支持树形折叠浏览与精确语法错误定位',
        en: 'Validate, format, minify, or tree-browse large JSON payloads with line/column errors'
      },
      {
        slug: 'json-diff',
        'zh-CN': '忽略字段顺序按路径结构化对比重构前后的两份接口 JSON 返回值差异',
        en: 'Compare two API JSON responses structurally by path while ignoring key ordering'
      },
      {
        slug: 'timestamp-converter',
        'zh-CN': '自动识别接口字段中的 10 位秒级或 13 位毫秒级 Unix 时间戳并对照多时区',
        en: 'Convert 10-digit second and 13-digit millisecond Unix timestamps across time zones'
      }
    ]
  },
  {
    slug: 'encoding-forensics',
    c1: '#7c3aed',
    c2: '#ec4899',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 9 6 6"/><path d="M15 9v6h-6"/></svg>',
    'zh-CN': {
      tag: '编码取证',
      name: '字符编码与隐写取证工具集',
      title: '字符编码与隐写取证工具集 - 乱码恢复、零宽字符解密与多层编解码 | zktool',
      description: '免费在线字符编码还原与隐写取证工具集：集中收录 UTF-8/GBK/Latin1/Big5 中文错位乱码自动穷举恢复、零宽字符隐形水印检测与解密提取、Base64/Hex 十六进制字节流编解码、URL 百分号转义、HTML 字符实体还原、BigInt 任意进制换算与摩斯电码音频转换，全程浏览器本地离线处理。',
      lead: '专门解决「看不见的隐藏字符、读不懂的错位乱码、多层嵌套转义文本」：从零宽字符水印提取、UTF-8/GBK 错位还原到底层十六进制字节核查。',
      faqs: [
        ['遇到一段异常文本或 CTF 题目时，应该先查零宽字符还是先做乱码恢复？', '如果文本表面看起来完全正常但字符长度异常（或复制自社交平台怀疑带隐形水印），优先用「Unicode 字符检查与零宽解码」提取不可见码点；如果文本表面已经是「æˆ‘」「ÄãºÃ」等错乱字符，直接粘入「乱码恢复与编码还原」自动穷举还原。'],
        ['为什么「锟斤拷」无法像普通乱码那样还原出原始汉字？', '普通乱码只是字节被用错编码表显示，原始字节仍在；而「锟斤拷」是文本此前已被替换为 Unicode 替换符 U+FFFD（EF BF BD）后再按 GBK 读取，原始字节已被覆盖丢失，只能从源头重新按正确编码导出。']
      ]
    },
    en: {
      tag: 'Encoding',
      name: 'Encoding & Steganography Toolkit',
      title: 'Encoding Toolkit - Mojibake Fixer & Zero-Width Decoder | zktool',
      description: 'Free local Encoding & Steganography Toolkit: recover garbled UTF-8/GBK/Latin1 mojibake, decode hidden zero-width characters, and convert Base64, Hex, and URLs.',
      lead: 'Uncover invisible zero-width steganography, repair garbled multi-byte UTF-8/GBK/Latin1 mojibake, and inspect raw Base64, Hex, URL, and HTML entity layers locally.',
      faqs: [
        ['When should I use the Zero-Width Decoder versus the Mojibake Fixer?', 'If text looks normal visually but has unexpected string length or suspected hidden watermarks, paste it into Zero-Width Character Decoder first. If visible glyphs look corrupted (such as accented Latin-1 or garbled CJK characters), paste it into Mojibake Fixer.'],
        ['Can I pass decoded Base64 or URL output directly into another tool?', 'Yes. Use the top "Send to…" action button on any tool page to pipe the decoded output directly into Mojibake Fixer, Zero-Width Decoder, or JSON Formatter via sessionStorage.']
      ]
    },
    steps: [
      {
        slug: 'unicode-inspector',
        'zh-CN': '检测并一键解码零宽字符隐写（兼容 330k、zero-width-lib、变体选择符与 Tag），逐字符查看码点或清洗不可见字符',
        en: 'Detect and decode zero-width steganography, inspect Unicode code points, or strip invisible characters'
      },
      {
        slug: 'mojibake-fixer',
        'zh-CN': '自动穷举还原 UTF-8、GBK、Windows-1252/Latin1、Big5 单重与双重错位乱码，诊断锟斤拷/烫烫烫成因',
        en: 'Automatically recover single and double UTF-8, GBK, Windows-1252, and Big5 mojibake mismatches'
      },
      {
        slug: 'base64-converter',
        'zh-CN': 'UTF-8 文本与 Base64、十六进制 Hex 字节流、\\uXXXX Unicode 转义序列双向互转',
        en: 'Convert UTF-8 strings to and from Base64, raw hexadecimal bytes, and \\uXXXX escapes'
      },
      {
        slug: 'url-codec',
        'zh-CN': '还原百分号（%E4%BD%A0）URL 编码文本与多层编码查询参数',
        en: 'Encode and decode percent-encoded (%XX) URL strings and query parameters'
      },
      {
        slug: 'html-entities',
        'zh-CN': '编解码命名实体（&amp;）、十进制（&#20320;）与十六进制（&#x4F60;）HTML 字符实体',
        en: 'Convert named, decimal, and hexadecimal HTML character entities in both directions'
      },
      {
        slug: 'radix-converter',
        'zh-CN': '基于 BigInt 在二进制、八进制、十进制、十六进制及 2–36 任意进制间无损换算大整数',
        en: 'Convert arbitrarily large integers across binary, octal, decimal, hex, and bases 2–36'
      },
      {
        slug: 'morse-code',
        'zh-CN': '将 ITU 国际摩尔斯电码（.-）与中英文文本双向转换，并可播放 Web Audio 电报音频监听节奏',
        en: 'Translate ITU and Unicode Morse code (.-) to and from text with live Web Audio telegraph playback'
      }
    ]
  },
  {
    slug: 'china-compliance',
    c1: '#be123c',
    c2: '#0f766e',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10"/></svg>',
    'zh-CN': {
      tag: '证照票据',
      name: '中国证照校验与票据工具集',
      title: '中国证照校验与财务票据工具集 - 身份证校验码、统一社会信用代码与人民币大写 | zktool',
      description: '免费在线中国证照校验与财务票据合规工具集：一站式聚合国标 GB 11643-1999 居民身份证第 18 位校验码加权公式计算、GB 32100-2015 统一社会信用代码（企业税号）双校验位核验与随机测试数据生成、人民币金额财务规范中文大写双向转换及合同账期工作日天数推算，敏感输入本地离线不留存。',
      lead: '面向政务表单研发、ERP/税务系统测试与财务票据核对：严格遵循国家标准公式展示逐位加权计算过程，支持生成合规测试数据且绝不留存输入号码。',
      faqs: [
        ['统一社会信用代码和居民身份证号码的校验码算法有什么不同？', '18 位居民身份证依据 GB 11643-1999 采用「模 11（MOD 11-2）」加权公式，校验码可能出现罗马数字 X；18 位统一社会信用代码（企业税号）依据 GB 32100-2015 采用 31 字符集的「模 31（MOD 31）」公式，且第 9–17 位还内嵌了 GB 11714 组织机构代码校验位。'],
        ['测试环境需要批量造企业统一社会信用代码时，随便拼 18 位能通过严格校验吗？', '不能。很多业务系统会同时校验第 17 位（组织机构代码 MOD 11 校验位）和第 18 位（信用代码 MOD 31 校验位），且剔除 I、O、Z、S、V 五个禁用字母。使用本工具集中的生成器可批量产出双重合规的测试代码。']
      ]
    },
    en: {
      tag: 'Compliance',
      name: 'China Business ID & Finance Toolkit',
      title: 'China ID & Finance Toolkit - GB 11643 ID, USCC & RMB | zktool',
      description: 'Free local China ID & Finance Toolkit: verify GB 11643 ID checksums and GB 32100 Unified Social Credit Codes, convert RMB uppercase amounts, and count business days.',
      lead: 'Built for ERP, fintech, and form-validation teams working with Chinese standards—step-by-step GB 11643 and GB 32100 checksum verification, synthetic QA data generation, and formal RMB invoice notation.',
      faqs: [
        ['How do GB 11643 resident ID checksums differ from GB 32100 Unified Social Credit Codes?', '18-digit resident IDs use a weighted modulo-11 formula (producing 0–9 or X), whereas 18-character Unified Social Credit Codes (business tax IDs) use a 31-symbol alphabet (excluding I, O, Z, S, V) with MOD 31 plus an embedded GB 11714 organization code check at position 17.'],
        ['Are ID numbers or tax codes saved or transmitted anywhere?', 'Never. Checksum verification runs strictly in local browser memory with automatic draft saving disabled for sensitive identity inputs.']
      ]
    },
    steps: [
      {
        slug: 'id-card-checker',
        'zh-CN': '按国标 GB 11643-1999 输入前 17 位计算第 18 位校验码或核验完整号码，展开逐位权重与模 11 映射表',
        en: 'Calculate or verify the 18th check character of a GB 11643-1999 resident ID with step-by-step weights'
      },
      {
        slug: 'credit-code-checker',
        'zh-CN': '按国标 GB 32100-2015（MOD 31）与 GB 11714 校验 18 位统一社会信用代码（企业税号），或批量生成测试代码',
        en: 'Validate 18-character Unified Social Credit Codes (MOD 31 + GB 11714) or batch-generate QA test codes'
      },
      {
        slug: 'rmb-uppercase',
        'zh-CN': '将阿拉伯数字金额与财务票据规范中文大写（壹贰叁肆…整/正）双向实时互转，精确到角分',
        en: 'Convert numeric RMB amounts to formal Chinese invoice uppercase characters and back'
      },
      {
        slug: 'vat-calculator',
        'zh-CN': '按 13%/9%/6%/3%/1% 税率精确拆分含税金额、不含税金额与增值税税额，消除发票 1 分钱尾差并联动生成大写',
        en: 'Split tax-inclusive invoice totals into net price and VAT across 13%/9%/6%/3%/1% rates without rounding drift'
      },
      {
        slug: 'bank-card-validator',
        'zh-CN': '按 ISO/IEC 7812 Luhn（模 10）公式核验 12~19 位银行卡号并识别银联/Visa 卡组织，或生成支付沙盒测试卡号',
        en: 'Verify 12–19 digit card numbers with step-by-step ISO/IEC 7812 Luhn (MOD 10) weights or generate QA sandbox cards'
      },
      {
        slug: 'date-calculator',
        'zh-CN': '计算合同起止自然日与工作日天数，或一键推算 +30 / +60 / +90 / +180 天账期到期日',
        en: 'Count calendar and business days between dates, or project +30/+60/+90/+180-day invoice terms'
      }
    ]
  },
  {
    slug: 'crypto-security',
    c1: '#16a34a',
    c2: '#7c3aed',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    'zh-CN': {
      tag: '密钥加密',
      name: '密钥证书与前端加密工具集',
      title: '密钥证书与本地加密工具集 - Ed25519/RSA密钥生成、SSL证书解析与AES加密 | zktool',
      description: '免费在线密钥证书与前端本地加密工具集：基于浏览器原生 Web Crypto 离线生成 Ed25519/RSA/ECDSA 密钥对与 OpenSSH 公钥、解析 X.509 SSL/TLS 证书链、校验 JWT 签名、计算文件 SHA-256 摘要及 AES-256-GCM 文本加密。',
      lead: '调用浏览器原生硬件加速 Web Crypto API 在本地完成密钥派生、公私钥生成、证书链透视与文件摘要校验，私钥与明文永不离开本机内存。',
      faqs: [
        ['在网页里生成的 Ed25519 或 RSA 私钥真的不会经过服务器吗？', '真的不会。密钥对生成器直接调用浏览器内置的 window.crypto.subtle.generateKey 接口在本地生成非对称密钥，即使断网也能正常生成并导出 PEM、JWK 与 OpenSSH authorized_keys 公钥。'],
        ['加密敏感配置片段时应该选 Hash 计算器还是 AES 加解密？', 'Hash（SHA-256 / SHA-512 / MD5）是单向不可逆摘要，仅用于校验文件完整性；若需要后续用密码还原明文，请使用采用 PBKDF2 + 随机盐与认证标签的「AES-256-GCM 加解密」。']
      ]
    },
    en: {
      tag: 'Security',
      name: 'Keys, Certificates & Crypto Toolkit',
      title: 'Keys, Certificates & Crypto Toolkit - Keygen, TLS, AES | zktool',
      description: 'Free zero-upload Keys, Certificates & Crypto Toolkit: generate Ed25519/RSA PEM and OpenSSH keys, decode X.509 TLS certificates, hash files, and encrypt with AES-256-GCM.',
      lead: 'Powered by native browser Web Crypto—generate Ed25519/RSA/ECDSA PEM and OpenSSH keys, inspect X.509 certificates, verify JWT signatures, hash large files, and encrypt notes offline.',
      faqs: [
        ['Are private keys generated in Key Pair Generator truly offline?', 'Yes. Key generation calls the browser’s native window.crypto.subtle.generateKey API directly in local memory—you can even disconnect from the network before generating and exporting PEM, JWK, or OpenSSH keys.'],
        ['When should I use Hash Calculator versus AES-256-GCM Encrypt & Decrypt?', 'Cryptographic hashes (SHA-256, SHA-512) are one-way digests for verifying file integrity. When you need reversible authenticated encryption protected by a passphrase, use AES-256-GCM.']
      ]
    },
    steps: [
      {
        slug: 'keypair-generator',
        'zh-CN': '浏览器本地生成 Ed25519、RSA-PSS/OAEP 或 ECDSA 密钥对，导出 PEM、JWK 与 OpenSSH 公钥',
        en: 'Generate Ed25519, RSA, and ECDSA key pairs locally and export PEM, JWK, and OpenSSH public keys'
      },
      {
        slug: 'cert-decoder',
        'zh-CN': '透视 X.509 PEM 证书与完整证书链的主题、SAN、SHA-256 指纹并一键提取公钥 PEM',
        en: 'Decode X.509 PEM certificates and chains, check SANs and fingerprints, and extract public key PEM'
      },
      {
        slug: 'jwt-decoder',
        'zh-CN': '使用 HMAC 密钥或 RSA / ECDSA 公钥在浏览器本地验证 JWT 签名完整性',
        en: 'Verify HS, RS, and ES JWT signatures locally using secrets or PEM/JWK public keys'
      },
      {
        slug: 'aes-tool',
        'zh-CN': '使用 AES-256-GCM 认证加密与 PBKDF2 密钥派生在本地安全加解密配置或文本片段',
        en: 'Encrypt and decrypt sensitive text notes locally with AES-256-GCM and PBKDF2'
      },
      {
        slug: 'hash-tool',
        'zh-CN': '拖拽任意本地文件或输入文本，秒算 MD5、SHA-1、SHA-256 与 SHA-512 校验摘要',
        en: 'Compute MD5, SHA-1, SHA-256, and SHA-512 checksums for text or dropped local files'
      },
      {
        slug: 'random-generator',
        'zh-CN': '基于密码学安全随机数（CSPRNG）批量生成高强度密码、API Token 与 UUID v4',
        en: 'Generate CSPRNG passwords, API secrets, and UUID v4 identifiers in batches'
      }
    ]
  },
  {
    slug: 'peripherals-toolkit',
    c1: '#2563eb',
    c2: '#7c3aed',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 15h8"/></svg>',
    'zh-CN': {
      tag: '外设验机',
      name: '电脑外设与硬件在线检测工具集',
      title: '电脑外设与硬件在线检测工具集 - 键盘、鼠标、麦克风耳机、手柄与屏幕验机 | zktool',
      description: '免费无广告电脑外设与硬件在线验机工具集：免安装驱动一站式串联机械键盘全键无冲与轴体连击测试、鼠标微动双击与 1000Hz+ 回报率检测、麦克风波形回放与耳机左右声道测试、摄像头真实分辨率帧率检测、手柄摇杆漂移画圆误差、显示器坏点高刷与毫秒级反应速度测试，全程浏览器本地运行。',
      lead: '新电脑开箱或外设故障自查无需下载数十兆驱动：按「键盘无冲/连击 → 鼠标微动双击/轮询率 → 麦克风与耳机左右声道 → 手柄摇杆画圆 → 屏幕坏点刷新率」一步测完。',
      faqs: [
        ['测试麦克风、键盘或手柄时，输入和音频会被上传到服务器吗？', '绝不上传。键盘、鼠标、手柄和屏幕测试均直接监听本地浏览器硬件事件；麦克风波形与 3 秒回放仅在当前标签页内存中通过 Web Audio 实时计算，关闭页面立即释放。'],
        ['机械键盘出现按一下出两个字，或鼠标单击变双击，怎么快速确认？', '分别打开本工具集中的「在线键盘测试」和「在线鼠标测试」，按日常力度正常敲击或单击 20~30 次。若页面捕获到低于 80ms 的同键二次触发并标红告警，即可确认轴体或微动弹片老化连击。']
      ]
    },
    en: {
      tag: 'Peripherals',
      name: 'PC Peripherals & Hardware Toolkit',
      title: 'PC Peripherals & Hardware Toolkit - Keyboard, Mouse, Mic | zktool',
      description: 'Free browser-based PC Peripherals & Hardware Test Toolkit: test mechanical keyboard rollover and chatter, mouse double-click faults and polling rate, microphone and stereo channels, gamepad stick drift, and monitor dead pixels.',
      lead: 'Verify new laptops, desktops, and gaming peripherals without installing bloated drivers—chain keyboard NKRO/chatter, mouse switch/Hz, mic/stereo audio, gamepad drift, and display tests locally.',
      faqs: [
        ['Are keystrokes or microphone test clips uploaded to any server?', 'Never. Keyboard, mouse, gamepad, and display tests read native DOM hardware events locally, and microphone analysis runs strictly inside your browser tab via Web Audio memory buffers.'],
        ['How can I confirm mechanical keyboard chatter or a double-clicking mouse switch?', 'Press the suspect key or mouse button naturally 20–30 times in the Keyboard or Mouse Tester. Any non-repeat re-trigger faster than 80 ms is flagged in red as hardware switch bounce.']
      ]
    },
    steps: [
      {
        slug: 'keyboard-tester',
        'zh-CN': '第一步 · 测试 104/87/75% 与 Mac 键盘全部按键响应、全键无冲峰值与轴体连击 (<80ms)',
        en: 'Step 1 · Verify 104/TKL/75% & Mac key response, NKRO rollover peak, and <80ms key chatter'
      },
      {
        slug: 'mouse-tester',
        'zh-CN': '第二步 · 检测鼠标五键微动双击故障、滚轮反向回滚跳帧、1000Hz+ 回报率与 CPS',
        en: 'Step 2 · Check mouse buttons for double-click faults, scroll glitches, polling rate Hz, and CPS'
      },
      {
        slug: 'audio-tester',
        'zh-CN': '第三步 · 检查麦克风波形与 3 秒底噪回放，测试耳机左右独立声道、相位与 165Hz 排水波',
        en: 'Step 3 · Inspect microphone waveform & 3s loopback, and test L/R stereo channels & speaker tones'
      },
      {
        slug: 'webcam-tester',
        'zh-CN': '第四步 · 开启摄像头检测 720p/1080p/4K 真实输出分辨率、实时帧率 FPS 与防窥挡板黑屏',
        en: 'Step 4 · Test webcam true output resolution (720p/1080p/4K), live FPS, mirror view, and shutter'
      },
      {
        slug: 'gamepad-tester',
        'zh-CN': '第五步 · 连接 Xbox/PS5/Switch 手柄检查左右摇杆回中漂移、画圆错误率与扳机震动',
        en: 'Step 5 · Measure Xbox/DualSense/Switch stick drift, circularity error %, triggers, and vibration'
      },
      {
        slug: 'screen-tester',
        'zh-CN': '第六步 · 全屏切换纯黑纯白与三原色排查显示器坏点漏光，并实测 60Hz~240Hz 刷新率',
        en: 'Step 6 · Inspect full-screen pure colors for dead pixels/bleed and verify 60Hz–240Hz refresh rate'
      },
      {
        slug: 'touch-tester',
        'zh-CN': '第七步 · 在触控屏笔记本、平板或手机上划线检查 48 格多指触控覆盖与断触',
        en: 'Step 7 · Sweep the 48-cell multi-touch grid on touch laptops, tablets, or phones for dead zones'
      },
      {
        slug: 'reaction-tester',
        'zh-CN': '第八步 · 毫秒级实测视觉变色反应力、听觉声音反射与 15 靶位鼠标瞄准手速',
        en: 'Step 8 · Benchmark millisecond visual/audio reflex speed and 15-target mouse aiming accuracy'
      },
      {
        slug: 'decibel-meter',
        'zh-CN': '第九步 · 关闭自动增益实时监测房间底噪、机箱风扇与机械键盘敲击环境分贝曲线',
        en: 'Step 9 · Monitor room noise floor, PC fan acoustics, and keyboard typing dB trends locally'
      }
    ]
  }
];

export const collectionPaths = collections.map((c) => `collections/${c.slug}/`);

export function collectionsForTool(toolSlug) {
  return collections.filter((c) => c.steps.some((s) => s.slug === toolSlug));
}

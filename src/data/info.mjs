// Shared by both locales, the footer, sitemap and SEO checks.
export const infoPages = [
  {
    slug: "about", schema: "AboutPage",
    "zh-CN": {
      label: "关于本站", heading: "关于 zktool",
      title: "关于 zktool｜开源的中英文开发者工具箱",
      description: "了解 zktool 开源中英文在线工具箱的设计理念与本地优先工作方式：如何在浏览器离线完成 JSON 无损解析、外设硬件验机、文件哈希校验、接口联调与编码取证，怎样使用智能粘贴与场景工具集串联研发排障流程，以及如何在 GitHub 查阅源码、提交问题反馈或参与中英文工具共建。",
      lead: "排查一个接口，往往要在请求头、JSON 和时间戳之间来回切换。zktool 把这些小工具放在一起，让你可以从手边的一段数据开始。"
    },
    en: {
      label: "About", heading: "About zktool",
      title: "About zktool | Open-source developer tools in English and Chinese",
      description: "Learn how zktool handles common development tasks, connects tools with Smart Paste, and lets you review the source, report problems or contribute translations.",
      lead: "Debugging an API often means switching between headers, JSON and timestamps. zktool brings those tools together so you can start with the data in front of you."
    }
  },
  {
    slug: "privacy", schema: "WebPage",
    "zh-CN": {
      label: "隐私政策", heading: "隐私政策",
      title: "隐私政策｜zktool 的本地处理、网络请求与数据存储",
      description: "查看 zktool 隐私政策与浏览器本地数据处理规范：详细说明工具文本输入、拖拽文件、摄像头麦克风与传感器权限、localStorage 草稿缓存的安全边界，了解在线 DNS 解析与访问统计何时会发起网络请求、分享链接包含哪些信息，以及如何一键清空本地历史记录与缓存数据。",
      lead: "大多数工具在浏览器中处理输入，无需注册。在线 DNS 查询需要把域名发给解析器。使用共享设备或发送分享链接前，请留意草稿和链接里的内容。"
    },
    en: {
      label: "Privacy", heading: "Privacy policy",
      title: "Privacy Policy | Local Processing, Network & Storage · zktool",
      description: "See how zktool handles inputs, files, browser storage, device permissions, DNS requests and analytics, and how to clear saved data or report privacy concerns.",
      lead: "Most tools process input in your browser without an account. Online DNS queries send a domain to a resolver. Check saved drafts and links before using a shared device or sharing results."
    }
  },
  {
    slug: "changelog", schema: "CollectionPage",
    "zh-CN": {
      label: "更新日志", heading: "更新日志",
      title: "zktool 更新日志｜新工具、功能改进与问题修复",
      description: "按时间线查阅 zktool 中英文在线工具箱的版本更新日志，涵盖外设与硬件在线检测套件、64 位无损 JSON 解析对比、DNS 多源查询、网络协议诊断、智能粘贴、字符编码取证、场景工具集与自动化回归测试。每条记录均说明实际体验变化，可直接试用对应工具或追溯 GitHub 开源提交。",
      lead: "这里记录影响使用体验的改动。可以直接试用相关工具，或查看每次改动的源代码。"
    },
    en: {
      label: "Changelog", heading: "Changelog",
      title: "zktool changelog | New developer tools, improvements and fixes",
      description: "Follow new tools, features and fixes in both languages. Try the linked examples, explore workflow toolkits and inspect the commits behind each change.",
      lead: "See what changed, try the tools and follow each update back to its source."
    }
  }
];

export const privacyUpdated = "2026-12-13";

// Newest first. Only include shipped changes with an existing commit.
export const releases = [
  {
    date: "2027-01-02", commit: "669cb18", tools: ["vat-calculator", "bank-card-validator", "online-ruler", "image-to-pdf", "decibel-meter", "ascii-table", "list-ops", "sensor-viewer"],
    "zh-CN": ["新增增值税价税分离、银行卡校验、1:1 尺子、本地图片转 PDF、分贝仪、ASCII 码表与列表集合运算等 7 款工具", "一口气新增 7 款纯浏览器本地工具：零尾差增值税价税分离与大写开票计算器、ISO/IEC 7812 银行卡 Luhn 模 10 校验器、银行卡校准 1:1 双刻度在线直尺、零上传多图合并转 PDF、无自动增益压缩的实时分贝噪音计、0–127 标准 ASCII 码表与按键 KeyCode 速查、O(N) 文本列表去重与交并差集合运算；同时为传感器页新增电子水平仪气泡盘，并支持 404 零宽字符粘连链接自动恢复。"],
    en: ["VAT calculator, bank card Luhn, 1:1 ruler, local Image-to-PDF, decibel meter, ASCII chart & list set tools", "Added seven local-first tools—cent-exact VAT calculator, ISO/IEC 7812 Luhn card validator, bank-card-calibrated 1:1 screen ruler, zero-upload multi-image to PDF merger, un-compressed ambient decibel meter, 0–127 ASCII & KeyCode reference, and O(N) list set operations—plus a spirit bubble level and 404 zero-width URL auto-recovery."]
  },
  {
    date: "2026-12-31", commit: "88767eb", tools: ["reaction-tester", "random-picker", "barcode-generator", "stopwatch-timer", "chinese-converter", "unit-converter", "webcam-tester", "word-counter", "ico-generator", "audio-tester"],
    "zh-CN": ["新增反应速度测试、随机数转盘、条形码生成、计时器、繁简拼音、单位换算等 9 款本地工具，加固音视频流释放", "新增 9 款纯本地工具：毫秒级视觉/听觉反应力与 15 靶位瞄准手速测试、密码学无偏随机数与幸运大转盘/名单抽签、Code128/EAN-13 批量矢量条形码生成、全屏倒计时/秒表/番茄钟、9,600+ 字离线繁简与多音字拼音转换、八大类单位换算、在线摄像头检测、Word 口径字数统计与多尺寸 favicon.ico 生成；并为音视频采集工具引入请求会话令牌，彻底消除并发或异常下的采集流残留隐患。"],
    en: ["Reaction tester, random wheel, barcode generator, timer, Chinese/Pinyin & 4 more local tools, plus stream safety", "Added nine local-first tools—millisecond visual/audio reflex & aim trainer, CSPRNG random picker & decision wheel, batch Code 128/EAN-13 SVG barcode generator, timer/stopwatch/Pomodoro clock, 9,600-character offline Chinese/Pinyin converter, 8-category unit converter, webcam tester, Word-standard character counter, and multi-size ICO packer—and hardened getUserMedia stream cleanup."]
  },
  {
    date: "2026-12-28", commit: "4c95e5a", tools: ["keyboard-tester", "mouse-tester", "audio-tester", "gamepad-tester", "morse-code", "id-card-checker"],
    "zh-CN": ["新增电脑外设在线检测四件套、摩斯电码与身份证结构解析", "无需安装驱动即可在浏览器检测机械键盘全键无冲与 80ms 连击、鼠标微动双击与 1000Hz+ 回报率、麦克风波形与耳机左右声道、手柄摇杆漂移与画圆误差；新增中英文摩斯密码电报发报器，并支持拆解 18 位身份证号码四段结构含义。"],
    en: ["Keyboard, mouse, audio and gamepad testers, Morse code, and ID structure", "Test keyboard rollover and switch chatter, mouse double-click faults and polling rate, microphone and stereo channels, and gamepad circularity in your browser, plus ITU/Unicode Morse audio playback and 18-digit Chinese ID segment breakdown."]
  },
  {
    date: "2026-12-27", commit: "bc0d428", tools: ["json-diff", "json-formatter", "json-converter"],
    "zh-CN": ["无损 64 位雪花 ID 与任意精度 JSON 解析对比", "JSON Diff、JSON 格式化与 JSON 互转现基于 RFC 8259 原始数字字面量与 BigInt 精确小数比较，消除超过 2^53−1 的 Long 整型 ID、长小数与科学计数法被浮点数静默舍入的精度隐患。"],
    en: ["Lossless 64-bit integer and arbitrary-precision JSON parsing", "JSON Diff, JSON Formatter, and JSON Converter now preserve raw RFC 8259 numeric literals and compare numbers with BigInt-backed exact decimals so 64-bit Snowflake IDs and high-precision decimals never round silently."]
  },
  {
    date: "2026-12-13", commit: "8711033", tools: ["http-reference", "mermaid-editor"],
    "zh-CN": ["手机上更容易读懂 HTTP 状态码", "窄屏下，状态说明移到名称下方，长 MIME 类型可以换行。中英文页面现在都会在发布前检查横向溢出、菜单遮挡和站内链接。"],
    en: ["HTTP reference fits narrow screens", "Explanations now sit below status names and long MIME types wrap. Browser tests check both languages for overflow, obscured menus and broken links."]
  },
  {
    date: "2026-12-12", commit: "8d6ff4a", tools: ["dns-lookup"],
    "zh-CN": ["DNS 查询保留成功的记录", "连续查两个域名时，前一次的结果不再覆盖后一次。部分记录超时或失败时，仍可查看其他结果，并按类型定位错误。"],
    en: ["DNS lookups keep partial results", "A slow response can no longer overwrite a newer lookup. If one record type times out or fails, you can still read the others and see which query failed."]
  },
  {
    date: "2026-12-11", commit: "6cbeaa4", tools: ["dns-lookup", "ipv6-calculator", "http-header-analyzer", "ua-parser"],
    "zh-CN": ["新增网络工具与智能粘贴", "在首页粘贴时间戳、CIDR 或 JSON，确认建议后即可带入对应工具。场景工具集把解析域名、检查证书和查看响应头等步骤串在一起。"],
    en: ["Network tools and Smart Paste", "Paste a timestamp, CIDR or JSON into the home search field and confirm the suggested tool. Toolkits connect DNS lookups with certificate and header inspection."]
  },
  {
    date: "2026-12-10", commit: "38e2ee5", tools: ["mojibake-fixer", "screen-tester", "credit-code-checker"],
    "zh-CN": ["恢复乱码、检查屏幕和校验信用代码", "比较不同字符编码的还原结果，切换纯色画面检查屏幕，或计算统一社会信用代码的校验位。"],
    en: ["Recover text, test a screen and check business codes", "Compare encoding repairs, switch between solid colors to check a display, or verify the checksum of a Chinese Unified Social Credit Code."]
  },
  {
    date: "2026-12-08", commit: "916ebcf", tools: ["unicode-inspector", "cert-decoder", "id-card-checker"],
    "zh-CN": ["查看隐藏字符与计算过程", "Unicode 检查器可以识别零宽字符编码。证书解析器支持导出公钥，身份证校验工具可以逐步查看加权计算。"],
    en: ["Inspect hidden characters and checksum steps", "Inspect zero-width text, export a public key from a certificate, or follow the weighted calculation behind a Chinese ID check digit."]
  },
  {
    date: "2026-12-02", commit: "adee9ab", tools: ["timezone-planner", "timestamp-converter"],
    "zh-CN": ["跨时区会议可以切换基准城市", "使用太平洋时间、美国其他时区或 UTC 作为基准，对照各城市的一天，找到共同可用的时间段。"],
    en: ["Switch the reference time zone", "Use Pacific Time, other US zones or UTC as the reference and compare a full day across cities to find a meeting time."]
  }
];

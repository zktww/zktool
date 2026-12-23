// Keep paired copy together. Links are resolved against the current locale at build time.
export const aboutSections = [
  {
    id: "start", tools: ["json-formatter", "timestamp-converter", "cidr-calculator"],
    "zh-CN": ["从一段数据开始", "按 / 聚焦首页搜索框，输入工具名，或粘贴一段 JSON、时间戳或 CIDR 网段。智能识别只给出建议，按回车或点击建议才会把内容带入工具。粘贴前请先删除令牌等敏感信息。"],
    en: ["Start with your data", "Press / on the home page to focus search. Type a tool name or paste JSON, a timestamp or a CIDR block. Smart Paste suggests a tool. Press Enter or click the suggestion to transfer the input. Remove tokens and other secrets first."]
  },
  {
    id: "workflow", tools: ["curl-parser", "http-header-analyzer", "json-diff"],
    "zh-CN": ["把工具串起来", "同一个接口在两台机器上返回不同结果？先解析脱敏后的 cURL 命令，核对请求方法与参数；再检查响应头里的缓存策略，最后比较两份 JSON。首页的场景工具集按这样的排查顺序组织工具。"],
    en: ["Connect the steps", "Getting different responses from the same API on two machines? Parse a redacted cURL command to compare the method and parameters, inspect the cache headers, then compare both JSON responses. The toolkits on the home page follow workflows like this one."]
  },
  {
    id: "local", tools: ["hash-tool", "dns-lookup"],
    "zh-CN": ["本地优先的边界", "文件摘要、编码转换和大多数计算由当前浏览器完成。有些功能需要网络，例如查询实时 DNS 记录。站外服务会标注外部入口。中英文版本共用工具逻辑，切换语言只切换页面，不会自动搬运你的输入。"],
    en: ["What local-first means", "Your browser computes file hashes, converts encodings and handles most calculations. Some features, such as live DNS lookups, need a network connection. External services are labeled. Both languages share the same tool code; changing language does not transfer your input."]
  },
  {
    id: "open-source", tools: [],
    "zh-CN": ["开源和反馈", "zktool 由 zktww 维护，项目代码按 MIT 许可证开源。欢迎提交翻译建议、功能需求或可复现的错误。报告问题时，请附上工具网址、浏览器版本、预期结果和一份不含真实个人信息的最小示例。"],
    en: ["Open source and feedback", "Maintained by zktww, zktool is open source under the MIT license. Translation suggestions, feature requests and reproducible bug reports are welcome. Include the tool URL, your browser version, the expected result and a minimal example without personal data."]
  }
];

export const privacySections = [
  {
    id: "input", tools: [],
    "zh-CN": ["输入与文件", "本政策适用于 tools.zktww.cn 的中英文页面。JSON 格式化、文件摘要、证书解析、图片压缩等在浏览器中处理输入，不需要将文件交给本站服务器计算。选择文件时，工具读取你选中的内容。请使用脱敏样例，不要粘贴生产密钥、登录凭证或他人隐私数据。"],
    en: ["Inputs and files", "This policy covers the English and Chinese pages on tools.zktww.cn. JSON formatting, file hashing, certificate decoding and image compression run in your browser without sending the file to a zktool server for processing. Tools can read the files you select. Use redacted examples instead of private keys, login credentials or someone else’s personal data."]
  },
  {
    id: "storage", tools: [],
    "zh-CN": ["本机草稿与最近使用", "浏览器的 localStorage 可保存主题、最近访问的工具路径、偏好和部分输入草稿，关闭标签页后仍可能保留。JWT、cURL、AES、Docker Run 转 Compose、身份证校验和 HTTP 报文头工具默认不自动保存输入。主动开启保存后，授权只在本次访问有效，但已保存的草稿可留在设备上。"],
    en: ["Drafts and recent tools", "Browser localStorage can retain your theme, recently used tool paths, preferences and some drafts after you close a tab. Automatic draft saving is off by default for JWT, cURL, AES, Docker Run to Compose, Chinese ID checks and HTTP header analysis. Opting in applies to the current visit, but saved drafts can remain on the device."]
  },
  {
    id: "share", tools: [],
    "zh-CN": ["智能粘贴与分享", "首页搜索和命令面板在浏览器中识别你粘贴的文本。确认跳转后，工具通过 sessionStorage 临时传递内容，目标页读取后移除。分享网址的 #zk= 或 #code= 片段可能包含可还原的输入。编码不是加密，持有链接的人可能看到内容；发送前请检查完整网址和二维码。"],
    en: ["Smart Paste and sharing", "Search and the command palette recognize pasted text in your browser. After you confirm, sessionStorage transfers the input to the destination tool, which removes it after reading. Shared URLs may contain recoverable input in a #zk= or #code= fragment. Encoding is not encryption. Check links and QR codes before sharing them."]
  },
  {
    id: "network", tools: ["dns-lookup"],
    "zh-CN": ["哪些操作会联网", "在线 DNS 查询会将域名和记录类型直接发送给你选择的 Cloudflare 或 Google 解析器，离线记录语法检查不需要联网。Emoji 数据或 Mermaid 脚本加载失败时，浏览器可能改从 jsDelivr 或 unpkg 获取资源。预览含外部图片的内容时也可能请求图片来源。站外工具和 GitHub 适用各自的隐私政策。"],
    en: ["Network requests", "Online DNS lookups send the domain and record type directly to the Cloudflare or Google resolvers you select. Offline record syntax checks do not. If local Emoji data or Mermaid scripts fail to load, your browser may fetch them from jsDelivr or unpkg. Previewing remote images may contact their hosts. External tools and GitHub have their own privacy policies."]
  },
  {
    id: "analytics", tools: [],
    "zh-CN": ["托管与访问统计", "本站由 Cloudflare 托管。加载页面或第三方资源时，提供方可能接收 IP 地址、浏览器信息和请求路径。正式站通过 Google 标签管理器接入 Google Analytics 4，并使用 Cloudflare Web Analytics；工具页还使用百度统计。统计用于了解页面访问和功能使用情况，可能涉及 Cookie 等标识。自定义统计记录搜索结果数量区间、进入工具的入口、首次操作、复制及部分工具的操作结果，不发送搜索词、输入内容、密码、文件名或输出内容。本站配置给 Google 的页面地址不包括查询参数和网址片段。"],
    en: ["Hosting and analytics", "Cloudflare hosts the site. When a page or third-party resource loads, the provider may receive your IP address, browser information and request path. Production pages use Google Analytics 4 via Google Tag Manager and Cloudflare Web Analytics. Tool pages also use Baidu Analytics. These services measure visits and feature use and may use identifiers such as cookies. Custom events record search result ranges, navigation sources, first interactions, copy outcomes and selected tool outcomes. They exclude search terms, inputs, passwords, file names and outputs. The page location configured for Google excludes query strings and fragments."]
  },
  {
    id: "controls", tools: [],
    "zh-CN": ["设备权限和清理数据", "扫码或传感器测试可能请求摄像头或运动传感器权限。可在浏览器的站点设置里拒绝或撤销。要清除草稿、最近使用记录、偏好和离线缓存，请先备份需要保留的内容，关闭本站标签页，再在浏览器设置中删除 tools.zktww.cn 的站点数据和缓存。此操作不能撤回已经分享的链接，也不会删除第三方持有的记录。"],
    en: ["Device access and clearing data", "QR scanning and sensor tests may request camera or motion access. Deny or revoke permissions in browser site settings. To remove drafts, recent tools, preferences and offline caches, save anything you want to keep, close site tabs and clear site data and cached files for tools.zktww.cn. This does not revoke shared links or erase records held by other providers."]
  },
  {
    id: "contact", tools: [],
    "zh-CN": ["联系维护者", "如需了解某项数据处理行为，请向维护者 zktww 反馈并注明工具和操作步骤。公开讨论中不要附上真实输入或分享链接。涉及敏感信息或安全问题时，请按项目安全说明私下报告。"],
    en: ["Contact the maintainer", "For questions about data handling, tell the maintainer, zktww, which tool and steps were involved. Do not post sensitive inputs or share links in public issues. Follow the project’s security policy to report private concerns."]
  }
];

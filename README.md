<div align="center">
  <img src="public/assets/icon.svg" width="76" height="76" alt="zktool logo" />

  <h1>zktool</h1>

  <p><strong>把复杂留给工具——优先在浏览器本地处理数据的中英双语开发者工具箱。</strong></p>

  <p>
    <a href="https://tools.zktww.cn/"><strong>🌐 在线使用 tools.zktww.cn</strong></a> ·
    <a href="https://tools.zktww.cn/en/">English Site</a> ·
    <a href="./README.en.md">English README</a> ·
    <a href="./docs/ARCHITECTURE.md">架构文档</a> ·
    <a href="https://github.com/zktww/zktool/issues">反馈与建议</a>
  </p>

  <p>
    <a href="https://github.com/zktww/zktool/actions/workflows/check.yml"><img src="https://github.com/zktww/zktool/actions/workflows/check.yml/badge.svg" alt="CI Status" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License" /></a>
    <a href="https://astro.build"><img src="https://img.shields.io/badge/Astro-4.x_Static-ff5d01.svg" alt="Astro Static" /></a>
    <a href="https://tools.zktww.cn/"><img src="https://img.shields.io/badge/privacy-local--first-10b981.svg" alt="Local-first" /></a>
  </p>
</div>

---

## ✨ 为什么做 zktool

日常排查接口、核对证书、转换时区或处理格式时，许多在线工具站充斥广告弹窗，甚至会把输入的 JSON、JWT、cURL 或照片上传到后端服务器。**zktool** 采用纯静态架构（`Astro` + 原生 Web API），大多数工具在浏览器本地运行，无需登录。在线 DNS 查询需要联网，记录语法诊断可离线使用。

- 🔒 **本地处理优先**：基于原生 `Web Crypto API`、`Intl`、`Canvas`、`BigInt` 等浏览器能力本地运行；涉及凭证/密钥/证件校验的敏感工具默认关闭本地草稿落盘与一键分享，密码与验签密钥字段永久隔离（`data-zk-off`）。
- 🍱 **统一 Craft Bento 体验**：全站工具共享温润便当盒视觉体系、三档自适应工作台宽度（`960px` / `1120px` / `1220px` + `1640px` 宽屏切换）、深浅色主题与可搜索下拉框。
- ⌨️ **高效键盘流与工具联动**：全局 `⌘K` / `Ctrl+K` 命令面板支持名称、标签与拼音缩写速查；支持工具间一键管道传递结果（`zkPipe`）与 `#zk=` 状态分享链接。
- 🌐 **完整中英双语与 SEO / AI 友好**：一份中文源页自动生成 `/en/` 英文镜像站，构建期自动产出 `hreflang` 双向标注、`/sitemap.txt`、`/sitemap.xml` 与 `/llms.txt`。
- 📴 **PWA 离线就绪**：内置版本化静态资源缓存与 Service Worker，支持安装到桌面离线使用。

## 🖼️ 界面预览

| 首页工具导航（分类检索 + 拼音/关键词即时过滤） | 工作台详情页（太平洋时间 / 跨时区会议规划） |
| --- | --- |
| ![zktool 首页预览](docs/screenshots/home.png) | ![zktool 工具工作台预览](docs/screenshots/tool-workbench.png) |

## 🧰 工具一览

<!-- TOOLS:START -->
当前共收录 **72** 款站内工具（另附 1 个独立配套服务），按 **9** 个研发领域分组：

### 格式化与数据 (6)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [JSON 格式化与校验](https://tools.zktww.cn/tools/json-formatter/) | `JSON` | 校验、美化、压缩 JSON，语法高亮、树形视图、错误定位、转义与统计信息。 |
| [JSON 格式互转](https://tools.zktww.cn/tools/json-converter/) | `转换` | JSON 转 YAML、TypeScript interface、Go struct 与 CSV，写配置定类型一步到位。 |
| [SQL 格式化](https://tools.zktww.cn/tools/sql-formatter/) | `SQL` | 格式化或压缩 SQL，支持 MySQL、PostgreSQL 等常见方言与关键字风格。 |
| [YAML 转换与校验](https://tools.zktww.cn/tools/yaml-converter/) | `YAML` | YAML 与 JSON 双向转换、语法校验与错误定位，写配置排查缩进问题。 |
| [Docker Run 转 Compose](https://tools.zktww.cn/tools/docker-compose-converter/) | `Docker` | 将 docker run 命令解析为 Docker Compose YAML，覆盖常用端口、卷、环境与运行参数。 |
| [JSON Diff 对比](https://tools.zktww.cn/tools/json-diff/) | `Diff` | 两段 JSON 结构化对比：新增/删除/修改逐路径列出，不受键序影响。 |

### 编码与字符 (8)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [URL 编码与参数解析](https://tools.zktww.cn/tools/url-codec/) | `URL` | URL encode/decode、查询参数解析、参数对象互转，适合排查接口与分享链接。 |
| [Base64 编码转换](https://tools.zktww.cn/tools/base64-converter/) | `编码` | UTF-8 文本 Base64 编码/解码，并支持 Hex、Unicode escape 与字节统计。 |
| [Unicode 字符检查与零宽解码](https://tools.zktww.cn/tools/unicode-inspector/) | `Unicode` | 逐字检查 Unicode 码点和 UTF-8 字节，找出零宽空格、BOM 等不可见字符，清理文本或解码零宽隐写。 |
| [HTML 实体编解码](https://tools.zktww.cn/tools/html-entities/) | `HTML` | HTML 特殊字符与命名/十进制/十六进制实体互转，附常用实体速查表。 |
| [人民币大写转换](https://tools.zktww.cn/tools/rmb-uppercase/) | `金额` | 人民币数字金额与中文大写实时互转，精确到分并提供票据规范写法。 |
| [进制转换器](https://tools.zktww.cn/tools/radix-converter/) | `进制` | 二/八/十/十六与自定义进制互转，BigInt 大数支持，实时联动。 |
| [乱码恢复与编码还原](https://tools.zktww.cn/tools/mojibake-fixer/) | `编码` | 自动穷举还原 UTF-8、GBK、Latin1、Big5 等二十余种中文错位乱码，支持双重乱码修复与锟斤拷/烫烫烫诊断。 |
| [摩斯密码翻译器](https://tools.zktww.cn/tools/morse-code/) | `摩斯电码` | 中英文、数字与标点同摩尔斯电码（.-）双向互转，内置可调语速（WPM）电报声音播放器、闪光信号灯与国际对照表。 |

### 网络与协议 (7)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [HTTP 状态码与 MIME 速查](https://tools.zktww.cn/tools/http-reference/) | `速查` | 常用状态码含义与 MIME 类型对照，搜索过滤、点击复制。 |
| [cURL 命令解析](https://tools.zktww.cn/tools/curl-parser/) | `HTTP` | 解析 cURL 命令为结构化请求，一键生成 JS fetch、Python requests 与 Go net/http 代码。 |
| [CIDR 子网计算器](https://tools.zktww.cn/tools/cidr-calculator/) | `IPv4` | IPv4 CIDR 计算：网络/广播/掩码/可用范围，IP 归属判断与子网划分。 |
| [IPv6 子网计算器](https://tools.zktww.cn/tools/ipv6-calculator/) | `IPv6` | RFC 5952 IPv6 地址压缩与 32 位全写展开互转，实时计算前缀范围、/64 容量、反向 PTR、运营商类型与子网划分。 |
| [HTTP 报文头与安全诊断](https://tools.zktww.cn/tools/http-header-analyzer/) | `HTTP` | 本地解析原始 HTTP 请求/响应头，逐项审计 Cache-Control 缓存、Set-Cookie 属性、CORS 跨域冲突与 CSP 安全策略。 |
| [User-Agent 解析与生成](https://tools.zktww.cn/tools/ua-parser/) | `UA` | 拆解 UA 字段，生成微信、浏览器与爬虫样例，对照本机 Client Hints。 |
| [DNS / DoH 解析与记录诊断](https://tools.zktww.cn/tools/dns-lookup/) | `DNS` | 浏览器直连 Cloudflare 与 Google DoH 多源并发查询 A/AAAA/CNAME/MX/TXT/CAA，并支持离线诊断 SPF 与 DMARC 语法。 |

### 文本处理 (7)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [正则表达式测试](https://tools.zktww.cn/tools/regex-tester/) | `Regex` | 实时测试 JavaScript 正则，展示匹配高亮、捕获组和替换结果。 |
| [文本差异比较](https://tools.zktww.cn/tools/text-diff/) | `Diff` | 左右文本行级对比，高亮新增、删除与未变内容，适合配置和日志片段。 |
| [文本命名与行处理](https://tools.zktww.cn/tools/text-case/) | `文本` | camelCase / snake_case 等命名互转，行去重、排序、去空行与统计。 |
| [Markdown 排版预览](https://tools.zktww.cn/tools/markdown-preview/) | `MD` | Markdown 实时渲染，多套公众号主题与自定义主色，全屏编辑，一键复制到公众号。 |
| [在线字数统计](https://tools.zktww.cn/tools/word-counter/) | `字数` | 实时统计 Word 常用字数口径、总字符数、中文汉字、英文单词、标点、段落行数、UTF-8 字节与预计阅读时长。 |
| [繁简转换与汉字转拼音](https://tools.zktww.cn/tools/chinese-converter/) | `繁简 / 拼音` | 离线完成中文简体转繁体（自动识别头发/发财等一简对多繁与港台术语）、繁体转简体，以及带声调拼音、首字母缩写与多音字注音。 |
| [列表去重与集合交并差](https://tools.zktww.cn/tools/list-ops/) | `去重 / 对比` | 两列文本名单或订单号毫秒级计算交集（共有项）、差集（单边缺失）、对称差、合并去重及单列重复出现频次统计。 |

### 时间与调度 (5)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [时间转换](https://tools.zktww.cn/tools/timestamp-converter/) | `时间` | Unix 时间与日期互转，秒/毫秒自动识别、批量转换、多格式输出与时区对照。 |
| [Cron 表达式解析](https://tools.zktww.cn/tools/cron-tool/) | `Cron` | 解析 5 字段 Cron，展示字段含义，并预览未来 10 次执行时间。 |
| [时区会议规划](https://tools.zktww.cn/tools/timezone-planner/) | `时区` | 支持太平洋时间（PT）、北京、美东、UTC 等多时区互转与工作时段对照，跨时区约会看发布会不再算错。 |
| [日期间隔计算器](https://tools.zktww.cn/tools/date-calculator/) | `日期` | 计算两个日期的自然日、工作日和年月日间隔，支持 30/60/90/180 天快捷推算与日期加减。 |
| [在线计时器、倒计时与秒表](https://tools.zktww.cn/tools/stopwatch-timer/) | `计时器` | 全屏大字倒计时器、毫秒级计次秒表（自动高亮最快/最慢圈）与 25/5 番茄工作法专注时钟三合一，后台切页不丢秒。 |

### 生成与凭证 (10)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [随机密码与 UUID 生成器](https://tools.zktww.cn/tools/random-generator/) | `密码 / UUID` | 生成高强度随机密码、UUID v4、API Token、数字 PIN 与批量自定义随机字符串，实时评估密码信息熵强度。 |
| [Hash 计算器](https://tools.zktww.cn/tools/hash-tool/) | `摘要` | 计算文本或文件的 MD5 / SHA-1 / SHA-256 / SHA-512，支持拖拽文件。 |
| [JWT 解析器](https://tools.zktww.cn/tools/jwt-decoder/) | `Token` | 本地解码 JWT 的 Header 与 Payload，标注过期状态，支持 HS / RS / ES 验签。 |
| [二维码生成器](https://qc.zktww.cn/) | `外部` | 快速生成二维码，支持跳转到独立二维码生成服务，适合链接、文本和分享场景。 |
| [密钥对生成器](https://tools.zktww.cn/tools/keypair-generator/) | `密钥` | 浏览器本地生成 Ed25519 / RSA / ECDSA 密钥对，导出 PEM、JWK 与 OpenSSH 公钥。 |
| [AES 加解密](https://tools.zktww.cn/tools/aes-tool/) | `加密` | AES-256-GCM 文本加解密，PBKDF2 密码派生，全程本地不上传。 |
| [X.509 证书解析](https://tools.zktww.cn/tools/cert-decoder/) | `证书` | 在线解析 SSL/TLS 证书 PEM：查看有效期、SAN、指纹与证书链，一键提取复制公钥 PEM，本地不上传。 |
| [美国地址生成器](https://tools.zktww.cn/tools/us-address-generator/) | `地址` | 默认筛选五大免税州及全美 50 州真实街区地址、真实区号电话号码与 ZIP 邮编，支持一键复制与批量导出。 |
| [随机数生成器与抽签转盘](https://tools.zktww.cn/tools/random-picker/) | `抽签 / 转盘` | 基于密码学真随机无偏抽取指定范围不重复随机数字，内置自定义可视化幸运决定大转盘与多人名单随机抽奖分组。 |
| [在线条形码生成器](https://tools.zktww.cn/tools/barcode-generator/) | `条形码` | 纯本地批量生成标准 Code 128、EAN-13 商品码（自动算第 13 位校验码）、UPC-A、EAN-8、Code 39 与 ITF-14 条码，导出 SVG/PNG。 |

### 图表与图像 (8)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [Mermaid 图表编辑器](https://tools.zktww.cn/tools/mermaid-editor/) | `图表` | 实时编辑渲染流程图、时序图等，模板库、缩放平移、分享链接与导出 PNG / SVG。 |
| [颜色转换与对比度](https://tools.zktww.cn/tools/color-tool/) | `Color` | HEX / RGB / HSL 互转，生成色阶，并检查前景与背景的 WCAG 对比度。 |
| [图片压缩与转换](https://tools.zktww.cn/tools/image-compressor/) | `图片` | 本地压缩并转换 WebP / JPEG / PNG，调质量看体积对比，不上传服务器。 |
| [SVG 优化与预览](https://tools.zktww.cn/tools/svg-optimizer/) | `SVG` | SVG 本地优化压缩、预览与转 data URI，看体积对比。 |
| [CSS 长度单位探索器](https://tools.zktww.cn/tools/css-length-unit/) | `CSS` | 交互对照 px、rem、vw 等 CSS 长度单位，支持基准调节、可视化示例与单位速查。 |
| [HTML 拖拽交互测试器](https://tools.zktww.cn/tools/drag-and-drop-playground/) | `DnD` | 测试 HTML5 拖放、列表排序和文件拖入事件，附实时事件日志便于调试交互。 |
| [图片转 ICO 图标生成](https://tools.zktww.cn/tools/ico-generator/) | `ICO` | 将 PNG、JPG、WebP 或 SVG 本地打包为含 16×16 至 256×256 多尺寸图层的标准 favicon.ico 与桌面应用图标。 |
| [图片转 PDF 与多图合并](https://tools.zktww.cn/tools/image-to-pdf/) | `PDF` | 将多张 JPG、PNG、WebP 图片在浏览器本地直接合并生成标准多页 PDF 文档，支持 A4 或贴合原图比例、旋转调序，私密文件绝不上传。 |

### 设备与移动 (14)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [二维码扫描器](https://tools.zktww.cn/tools/qr-scanner/) | `扫码` | 在线扫一扫：摄像头实时扫码或上传、粘贴截图识别二维码，本地解码不上传。 |
| [图片 EXIF 查看清除](https://tools.zktww.cn/tools/exif-viewer/) | `隐私` | 查看照片拍摄时间、设备与 GPS 定位等元数据，一键抹除保护隐私。 |
| [设备信息面板](https://tools.zktww.cn/tools/device-info/) | `调试` | 查看分辨率、DPR 与视口，估算刷新率，对比缩放前后尺寸并导出设备报告。 |
| [触摸事件测试板](https://tools.zktww.cn/tools/touch-tester/) | `触屏` | 全屏划线检查 48 格触控覆盖，记录多指峰值、触控笔压力与事件日志。 |
| [在线指南针与手机传感器测试](https://tools.zktww.cn/tools/sensor-viewer/) | `指南针 / 传感器` | 免下载直接打开测试手机指南针（实时旋转罗盘圆盘显示东南西北与 0°~360° 方向度数）、陀螺仪角速度与三轴重力加速度计。 |
| [在线屏幕检测](https://tools.zktww.cn/tools/screen-tester/) | `屏幕` | 全屏切换纯黑纯白与三原色排查显示器/手机坏点、漏光与烧屏，支持 32 级灰阶、色深渐变与屏幕刷新率 Hz 实测。 |
| [在线键盘测试](https://tools.zktww.cn/tools/keyboard-tester/) | `键盘` | 支持 104/87/75% 配列与 Mac 键帽实时点亮，测全键无冲（NKRO）峰值并毫秒级抓包机械键盘双击连击与失灵按键。 |
| [在线鼠标测试](https://tools.zktww.cn/tools/mouse-tester/) | `鼠标` | 五键微动双击连点毫秒抓包、滚轮回滚跳帧排查、125Hz~8000Hz 鼠标回报率（轮询率）实测与 CPS 连点速度测试。 |
| [麦克风与耳机声道测试](https://tools.zktww.cn/tools/audio-tester/) | `音频` | 本地检测麦克风收音波形、环境参考分贝与 3 秒底噪回放，一键测试耳机左右声道、立体声相位与 165Hz 手机扬声器排水声波。 |
| [在线手柄测试](https://tools.zktww.cn/tools/gamepad-tester/) | `手柄` | 连接 Xbox、PS5、Switch 或国产手柄即插即测：实时绘制左右摇杆死区漂移、平均画圆错误率、线性扳机压感与双马达震动。 |
| [在线摄像头测试](https://tools.zktww.cn/tools/webcam-tester/) | `摄像头` | 免安装在线检测电脑或手机摄像头画面、真实输出分辨率（720p/1080p/4K）、实时帧率 FPS、防窥挡板黑屏与本地截图。 |
| [反应速度与手速测试](https://tools.zktww.cn/tools/reaction-tester/) | `反应力` | 毫秒级实测人类视觉红变绿反应时间、880Hz 听觉声音反应力与 15 靶位鼠标瞄准点击手速，支持 5 轮均值段位评级。 |
| [在线 1:1 屏幕尺子](https://tools.zktww.cn/tools/online-ruler/) | `测量` | 网页版 1:1 真实物理尺寸厘米/毫米与英寸双刻度直尺，支持用标准银行卡（85.60mm）或屏幕英寸一键校准 PPI，拖动游标精确测长。 |
| [在线分贝测试仪](https://tools.zktww.cn/tools/decibel-meter/) | `噪音计` | 关闭自动增益控制直接测量真实环境噪音分贝（dB）、等效均值与峰值，实时绘制 60 秒噪音趋势与频谱分布，音频绝不上传。 |

### 速查参考 (8)

| 工具 | 标签 | 功能简介 |
| :--- | :--- | :--- |
| [Emoji 符号库](https://tools.zktww.cn/tools/emoji-tool/) | `Unicode` | 分类浏览与中英文搜索，收藏、最近使用、肤色切换与一键复制。 |
| [chmod 权限计算器](https://tools.zktww.cn/tools/chmod-calculator/) | `Linux` | 换算 chmod 权限，或用 umask 模拟新建文件和目录的权限。 |
| [身份证校验码计算器](https://tools.zktww.cn/tools/id-card-checker/) | `证件` | 输入前 17 位按 GB 11643-1999 计算第 18 位校验码（末位 X）或核对完整号码，同步拆解前 6 位省市地址码、出生日期与奇偶性别含义。 |
| [统一社会信用代码校验与生成](https://tools.zktww.cn/tools/credit-code-checker/) | `证件` | 免费批量随机生成符合 GB 32100-2015（MOD 31）与 GB 11714 双重校验的 18 位模拟测试社会信用代码（企业税号），或输入前 17 位实时计算第 18 位校验码。 |
| [通用单位换算器](https://tools.zktww.cn/tools/unit-converter/) | `单位换算` | 支持长度尺寸、重量斤两、面积地亩、体积容量、温度、压力胎压（bar/psi）、硬盘存储（GB/GiB）与宽带网速（Mbps↔MB/s）八大类实时互转。 |
| [增值税与价税分离计算器](https://tools.zktww.cn/tools/vat-calculator/) | `财税` | 支持 13%/9%/6%/3%/1% 增值税含税与不含税金额双向转换及税额反推，无 1 分钱尾差并同步生成发票规范人民币大写。 |
| [银行卡号 Luhn 校验与生成](https://tools.zktww.cn/tools/bank-card-validator/) | `校验` | 基于 ISO/IEC 7812 Luhn（模 10）公式校验 12~19 位银行卡号，识别银联/Visa/Mastercard 卡组织并展开逐位步骤，支持生成沙盒测试卡号。 |
| [ASCII 码对照表](https://tools.zktww.cn/tools/ascii-table/) | `ASCII` | 完整收录 0~127 标准 ASCII 控制字符与可打印字符十进制/十六进制/二进制对照，支持文本与 ASCII 互转及按键 KeyCode 速查。 |
<!-- TOOLS:END -->

> 工具表格由 `pnpm docs:tools` 从 [`src/data/registry.js`](./src/data/registry.js) 自动生成，CI 会自动校验同步状态。

## 🚀 快速开始

环境要求：**Node.js >= 22.23.4**（见 [`.nvmrc`](./.nvmrc)）、**pnpm >= 9**。

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/zktww/zktool.git
cd zktool
pnpm install

# 2. 启动本地开发服务器（自动生成双语中间页并监听热更新）
pnpm dev

# 3. 类型检查、单元测试与生产构建
pnpm check
pnpm test
pnpm build

# 4. 本地预览生产静态产物 dist/
pnpm preview
```

本地巡检：首次运行 `pnpm exec playwright install --only-shell chromium`，之后执行 `pnpm quality`。如需跨浏览器回归，另装 `pnpm exec playwright install firefox webkit`，再运行 `pnpm test:compat`。CI 在 main 推送后等待正式域名版本匹配，再执行只读巡检。参见[巡检说明](docs/ARCHITECTURE.md#quality)。

部署说明：`pnpm build` 的输出是纯静态目录 `dist/`，可直接托管在 Vercel、Cloudflare Pages、Netlify、GitHub Pages 或任意 Nginx/CDN 静态服务器，无需任何服务端运行时。

## 🏗️ 项目结构与构建流水线

```mermaid
flowchart LR
    A["src/data/registry.js + i18n"] --> B["scripts/generate-en-tools.mjs"]
    C["src/tools/&lt;slug&gt;/index.html"] --> B
    B --> D["src/locales/en/tools/ (构建中间态)"]
    A --> E["astro build"]
    C --> E
    D --> E
    E --> F["scripts/postbuild.mjs (资源哈希 + Sitemap + llms.txt)"]
    F --> G["scripts/verify-dist.mjs (页面完整性与双语校验)"]
```

```text
zktool/
├── src/
│   ├── components/          Astro 公共外壳、首页视图与按需水合的语言切换组件
│   ├── layouts/             站点基础布局、SEO 元信息与主题初始化
│   ├── pages/               中英文静态路由（/、/tools/[slug]/、/en/...、404）
│   ├── data/
│   │   ├── registry.js      全站工具唯一注册表（分组、路径、图标、搜索词、宽度档位）
│   │   ├── i18n.js          英文卡片标题、简介、标签与界面基础词条
│   │   ├── tool-ui-en.mjs   按工具作用域隔离的英文界面与脚本词典
│   │   ├── tool-help-en.mjs 英文版 SEO 导语与 FAQ 问答定义
│   │   └── i18n/            跨工具复用的英文公共词典 (common-en.mjs)
│   ├── lib/                 传统 HTML 工具页解析器 (legacy.ts)
│   └── tools/               手写维护的中文工具源码（每个工具独立目录）
├── public/
│   ├── assets/              Craft Bento 样式体系、命令面板、工具栏与本地运行时脚本
│   ├── tools/               工具按需读取的纯静态数据集（如 Emoji 分组与中文注释）
│   └── sw.js                PWA 离线缓存策略（版本化资源 Cache-First）
├── scripts/                 双语生成、README 同步、资源 SHA-256 版本化与产物校验脚本
├── tests/                   基于 node:test 的隐私草稿、自定义控件、词典去重与注册表测试
└── docs/                    架构设计说明 (ARCHITECTURE.md) 与界面截图
```

更完整的双语构建机制、缓存策略与隐私防护细节请参阅 **[`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)**。

## ➕ 新增或维护工具

1. 在 `src/tools/<slug>/index.html` 编写工具交互（唯一手写源，切勿直接编辑 `src/locales/en/tools/`）。
2. 在 [`src/data/registry.js`](./src/data/registry.js) 注册工具元数据（可选设置 `layout: "compact" | "workbench"`）。
3. 在 [`src/data/i18n.js`](./src/data/i18n.js)、[`src/data/tool-help-en.mjs`](./src/data/tool-help-en.mjs) 与 [`src/data/tool-ui-en.mjs`](./src/data/tool-ui-en.mjs) 补充英文文案。
4. 运行 `pnpm docs:tools` 同步文档，再执行 `pnpm quality` 进行全量检查。

详细规范请阅读 **[`CONTRIBUTING.md`](./CONTRIBUTING.md)**。

## 🔒 隐私与安全承诺

- **在线查询范围**：DNS 查询会将域名和记录类型直接发送给所选的 Cloudflare 或 Google 解析器，不发送完整网址。SPF、DMARC 和 CAA 语法诊断在本地完成。
- **敏感工具二次确认**：`jwt-decoder`、`aes-tool`、`curl-parser`、`docker-compose-converter`、`id-card-checker`、`http-header-analyzer` 默认禁止写入 `localStorage` 草稿与生成带参分享链接，由单元测试逐路由强制守护。
- 如发现安全隐患，请参阅 **[`SECURITY.md`](./SECURITY.md)** 私密反馈。

## 🤝 贡献与许可

欢迎提交 Issue 反馈问题或建议新工具，也欢迎直接发起 Pull Request：

- [贡献指南 (`CONTRIBUTING.md`)](./CONTRIBUTING.md)
- [变更记录 (`CHANGELOG.md`)](./CHANGELOG.md)
- [安全策略 (`SECURITY.md`)](./SECURITY.md)

本项目基于 **[MIT License](./LICENSE)** 开源。

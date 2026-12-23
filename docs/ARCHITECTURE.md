# zktool 架构说明（Architecture）

本文档说明 **zktool** 的目录职责、单一数据源约定、四阶段静态构建管线、隐私隔离机制与缓存策略，方便维护者与贡献者快速理解全站运行原理。

---

## 1. 核心设计取舍

1. **纯静态产物（Zero Backend）**：整站最终编译为纯静态 `dist/` 目录，无服务端 API、无数据库、无会话登录，可部署到任意静态托管平台。
2. **渐进增强的工具微页面架构**：
   - 首页（`/`、`/en/`）、404 与 Mermaid 实战模板由 Astro 组件直接渲染，语言切换使用静态链接，不依赖 Vue。
   - 工具交互源码维护在 `src/tools/<slug>/index.html`，通过 `src/lib/legacy.ts` 与 `src/components/LegacyDocument.astro` 注入统一的 SEO 头、面包屑、双语互链、`data-layout` 宽度档位与底部相关工具内链网格。
   - 这样既保留了每款工具「单文件原生 JS 零框架包体积」的轻量优势，又在构建期统一了全站外壳、结构化数据（JSON-LD）与静态内链。

---

## 2. 单一数据源（Single Source of Truth）

| 数据源 | 作用 | 自动派生产物（勿手改） |
| --- | --- | --- |
| `src/data/site.mjs` | 构建期读取注册表、词典、场景、模板和站点栏目，生成双语 URL 清单（排除外部服务与 404） | Astro 工具路由、Sitemap、IndexNow 列表、静态和浏览器巡检 |
| `src/data/info.mjs`、`info-sections.mjs` | 中英栏目文案和已发布更新；更新按日期倒序，每日一条，关联真实 Git 提交和工具 slug | 关于本站、隐私政策、更新日志、首页最近更新和全站页脚 |
| `src/data/related.mjs` | 按任务步骤距离、工具集和分类为站内工具打分；不读取用户行为 | 工具页静态推荐列表，中英文排序一致 |
| `src/data/registry.js` | 全站工具唯一注册表：名称、路径、分组 `group`、宽度档位 `layout`、搜索词 `kw`、渐变图标 | `public/assets/registry.js`、`README.md` 工具表、`sitemap.*`、`llms.txt` |
| `src/data/i18n.js` | 英文版分组名、工具三元组 `[name, desc, tag]` 与公共导航文案 | `public/assets/i18n.js`、`README.en.md` 工具表、`dist/en/manifest.webmanifest` |
| `src/tools/<slug>/index.html` | 手写维护的中文工具交互源码 | `src/locales/en/tools/<slug>/index.html`、`dist/tools/**`、`dist/en/tools/**` |
| `src/data/i18n/common-en.mjs`<br>`src/data/tool-ui-en.mjs`<br>`src/data/tool-help-en.mjs` | 英文公共词典、按工具隔离的界面/脚本词条、英文 SEO 导语与 FAQ | 构建期注入 `/en/tools/<slug>/` 页面与 `FAQPage` JSON-LD |
| `public/tools/emoji-tool/data/` | Emoji 分组与中文注释 JSON 数据集 | 构建期同时供 `/tools/emoji-tool/` 与 `/en/tools/emoji-tool/` 复用 |

> 补充说明：`public/1616e4c59b55631950327bac4c0f66e6.txt` 为线上站点的站长平台域名验证文件，构建时原样拷贝至根目录，请勿删除。

---

## 3. 四阶段构建流水线（`pnpm build`）

构建前，`pnpm sync:vendor` 从锁定的依赖生成浏览器脚本。新增第三方脚本时在 `package.json` 和 `scripts/sync-vendor.mjs` 同步登记。依赖升级后执行 `pnpm install --frozen-lockfile`、`pnpm sync:vendor`，一并提交更新的产物；若 Mermaid 引擎变化，重新执行 `pnpm generate:diagrams`。CI 在构建前使用 `--check` 比对完整内容，避免仅间接依赖变化时遗漏更新。

```mermaid
sequenceDiagram
    participant Src as src/tools + src/data
    participant Gen as 1. generate-en-tools.mjs
    participant Astro as 2. astro build
    participant Post as 3. postbuild.mjs + version-assets.mjs
    participant Verify as 4. verify-dist.mjs

    Src->>Gen: 读取中文工具页 + registry.js + 英文词典
    Gen->>Gen: 同步 registry.js/i18n.js 至 public/assets/
    Gen->>Astro: 生成 src/locales/en/tools/*/index.html
    Astro->>Post: 输出中英双语静态 HTML 至 dist/
    Post->>Post: 递归计算 CSS/JS/图标 SHA-256 (12位) 并重写 ?v=hash
    Post->>Verify: 生成 sitemap.txt / sitemap.xml / llms.txt / en manifest
    Verify->>Verify: 校验路由覆盖、canonical/hreflang、英文页零残留中文、内联脚本语法与资源哈希
```

### 各阶段职责

1. **`scripts/generate-en-tools.mjs`（`pnpm generate:i18n`）**
   - 校验所有注册工具是否具备完整英文标题、简介、标签与 `toolHelpEn` FAQ。
   - 将 `src/data/registry.js` 与 `src/data/i18n.js` 同步到 `public/assets/`（供浏览器端命令面板与运行时读取）。
   - 将每份 `src/tools/<slug>/index.html` 转换为 `src/locales/en/tools/<slug>/index.html`：替换可见文案、属性文案（`placeholder`/`aria-label`/`title`）、单遍最长优先替换 `<script>` 运行时提示词，并重写英文 `WebApplication + BreadcrumbList + FAQPage` JSON-LD。
2. **`astro build`**
   - 基于 `LegacyDocument.astro` 统一装配中英文工具页，注入 Google Analytics、PWA 图标头、静态面包屑与相关工具卡片。新增工具时同时维护 `related.mjs` 任务链，保证每页有 3–6 个相关工具，并被至少 3 个不同工具推荐。
3. **`scripts/postbuild.mjs` + `scripts/version-assets.mjs`**
   - 对 `dist/assets/` 下所有资源执行拓扑序内容哈希（含 CSS `url(...)` 传递依赖），将 HTML 与 CSS 引用重写为 `?v=<12位sha256>`，源文件本身保持干净无冗余哈希噪音。
   - 生成 `/sitemap.txt`（`robots.txt` 主声明，每行一个完整 URL）、`/sitemap.xml` 与 `/sitemap-v2.xml`（带中英 `xhtml:link` `hreflang` 对照）、`/llms.txt` 以及 `/en/manifest.webmanifest`。
4. **`scripts/verify-dist.mjs`**
   - 根据路由清单反查实际 HTML，检查站点地图、资源哈希、静态内链、双语文案、内联脚本与 SEO。错误会使构建失败；报告不进入 `dist/`。

<a id="quality"></a>

### GA4 行为分析

正式域名共用 `GoogleAnalytics.astro` 的 GTM 容器。`public/assets/usage.js` 复用同一个 dataLayer，将事件发给现有 GA4 数据流，不额外执行 config 或发送 page_view。切换数据流时同时核对 send_to 和测试中的衡量 ID。页面语言 `site_locale` 为 zh-CN 或 en；`tool_id` 只能取构建时工具目录里的 slug。

| 事件 | 统计口径 | 事件参数（除语言外） |
| --- | --- | --- |
| tool_search | 首页和命令面板停止输入 600 ms 或选择工具时；不记录搜索词 | surface: home / palette；result_bucket: none / one / few (2–5) / many (6+) / smart（识别优先） |
| tool_select | 选择站内工具，记录目的工具，不代表页面已加载 | tool_id、surface: home / example / search / palette / smart / related / menu / link |
| tool_start | 工具页首次真实输入、修改或点击操作控件，每次文档加载最多一次；不代表操作成功 | tool_id |
| tool_result | 证书解析与比对、权限换算与 umask（停止输入 500 ms）、AES 加解密 | tool_id、tool_action: parse / compare / convert / umask / encrypt / decrypt、outcome: success / error / partial / mismatch |
| tool_copy | 共用 copyText 最终完成或失败，包含回退复制，不区分复制对象 | tool_id、outcome: success / error |

发布后用正式站做一次示例，在实时报告核对事件。需按参数分析时先检查 GA4 是否已有对应的[事件级自定义维度](https://support.google.com/analytics/answer/14239696?hl=zh-Hans)，按需注册上表参数。用相同工具、语言和时间窗分别看：

- 站内查找：tool_search 中 none 的占比；另建按用户统计的搜索 → 选择 → 开始漏斗，不能直接用事件次数相除。
- 自然搜索：GSC 按规范网址查看展示、点击；GA4 按自然搜索着陆页查看进入工具后有 tool_start 的会话。直接落地无需 tool_select。
- 操作体验：按 tool_action 查看错误占比。证书比对不匹配是有效业务结果，不是系统错误。未接入结果事件的工具不要按零成功率处理。

测试见 `tests/browser/usage.spec.mjs`：生产域名请求映射到本地静态文件，阻断第三方网络，只检查数据层。禁止传入搜索词、文件名、密码、输入输出、错误原文或分享片段。

### 质量检查与故障定位

首次运行 `pnpm exec playwright install --only-shell chromium`。执行 `pnpm quality` 复现 CI 主检查；额外的 Firefox 与 WebKit 检查在独立的 Linux 作业中执行。Cloudflare Workers 静态部署仅需 `pnpm build`，不启动浏览器、不访问线上网站。

| 命令 | 范围与结果 |
| --- | --- |
| `pnpm audit:site` | 对已有 `dist/` 重跑静态校验，不会重建。查看 `quality-reports/static.json`。 |
| `pnpm test:e2e` | 对已有 dist 启动 127.0.0.1:4399 预览。检查双语桌面、手机、窄屏深色 Chromium 页面。桌面和手机运行所有工具的正常、边界或错误恢复用例，拦截第三方请求，模拟 DNS 与传感器。 |
| `pnpm test:compat` | 在构建后使用 Firefox 桌面与 WebKit 移动视口回归。先执行 `pnpm exec playwright install firefox webkit`。可用 `pnpm exec playwright test --project=webkit --grep http-reference` 定位。 |
| `pnpm generate:diagrams` | 改动内置 Mermaid 流程图、模板或渲染库后，用本地 Chromium 离线生成中英文 SVG，一并提交 src/generated/diagrams。常规构建校验源码和引擎摘要，不重新渲染。 |
| `pnpm audit:live` | 只读访问正式站，最多 4 个并发请求，单次超时 15 秒，不跟随重定向。核对所有预期 URL、SEO、站点地图及资源。查看 `quality-reports/live.json`。不调用 GSC 或 IndexNow，不判断实际收录。 |

静态规则使用真实 HTML 元素与 XML 节点。规范网址必须自指，三向 hreflang 必须对应同一内容。标题和描述不得重复；从中英文首页到每个内容页最多两次静态链接跳转。描述至少 100 字符和两次跳转均为本项目约定，并非搜索引擎硬性要求。

体积预算按 HTML 与直接引用的站内 JS、CSS、图片去重估算 gzip 体积，普通页面 250 KiB，Mermaid 工作台与模板 100 KiB。不含运行时加载项，不代表真实用户性能指标。默认图表使用预生成 SVG，非默认源码、草稿或主题按需加载带版本号的本地引擎。新增工具必须在 `tests/browser/operations.spec.mjs` 注册用例。

用 `pnpm exec playwright show-report` 查看浏览器报告、失败截图与跟踪记录。CI 保留报告 7 天。推送 main 或手动运行 main 上的 check 工作流时，独立的 production 作业轮询正式域名的 `/revision.json`（间隔 15 秒，最多 40 次），命中本次提交 SHA 后才巡检，结束时再核对一次。构建环境通过 `WORKERS_CI_COMMIT_SHA` 或 `GITHUB_SHA` 写入版本标记；标记缺失或版本不符会导致作业失败。PR 不访问正式站；本地直接运行 `pnpm audit:live` 不等待部署。

---

## 4. Craft Bento 布局体系与公共运行时

- **三档自适应工作区宽度**（在 `src/data/registry.js` 通过 `layout` 字段声明，由 `public/assets/tool-shell.css` 生效）：
  - `compact`（`960px`）：适合单列计算器与速查小工具（如 Cron、进制转换、身份证校验、日期计算）。
  - `standard`（`1120px`，默认）：标准双栏转换与解析工具。
  - `workbench`（`1220px`，支持顶栏一键切换 `.zk-wide` `1640px` 宽屏模式）：高信息密度双栏编辑器与多列矩阵（如 JSON 格式化、Mermaid 编辑器、Markdown 排版、Diff 对比、时区会议规划）。
- **`public/assets/toolkit.js` 公共能力**：
  - **统一顶栏与导航抽屉**：自动注入分类菜单、全局搜索触发器（`⌘K` / `Ctrl+K`，联动 `palette.js`）、宽屏切换、主题切换与语言切换。
  - **自定义可搜索下拉框（`.zk-select`）**：渐进增强原生 `<select>`，当选项数 `>= 8` 时自动启用内置过滤搜索框，并通过属性拦截与 `MutationObserver` 与业务脚本保持双向同步。
  - **跨工具管道（`zkPipe`）**：通过一次性 `sessionStorage` 通道将当前工具输出一键送往另一款工具输入区（如 Base64 解码后直接送往 JSON 格式化）。

---

## 5. 隐私保护与草稿隔离机制

`toolkit.js` 根据路径自动区分**普通工具**与**敏感工具**：

- **普通工具**：输入内容防抖写入本机 `localStorage`（键名前缀 `zktool.draft:<path>:<id>`），刷新不丢失，并支持将非空字段编码进 URL `#zk=` 片段生成分享链接。
- **敏感工具隔离名单**（`jwt-decoder`、`aes-tool`、`curl-parser`、`docker-compose-converter`、`id-card-checker`、`http-header-analyzer`）：
  1. 默认**不读取、不写入**任何 `localStorage` 草稿，也不静默生成带参分享链接；
  2. 页面顶部展示隐私提示条，仅在用户主动勾选「本次访问允许保存输入到本机」后才在当前访问期间启用草稿，并支持一键清除中英文双语草稿；
  3. 标记了 `data-zk-off` 的密码框、验签密钥框与只读输出框永久排除在草稿与 `#zk=` 分享数据之外；
  4. 以上全部不变量由 `tests/platform.test.mjs` 逐路由（含 `/en/`）回归测试保护。

---

## 6. 缓存与离线策略（CDN + Service Worker）

- **HTTP 缓存头（`public/_headers` 与 `wrangler.jsonc`）**：
  - `/_astro/*` 与带 `?v=<sha256>` 内容哈希的 `/assets/*`：`public, max-age=31536000, immutable`（发版时哈希自动变更，零旧缓存残留且省去跨页 `304` 往返）
  - 未带 `?v` 参数的 `/assets/*`（如 `og-card.jpg`、Manifest 图标）与 Emoji 静态数据集：`public, max-age=86400, stale-while-revalidate=604800`
  - `/sw.js`：`public, max-age=0, must-revalidate`
- **Service Worker（`public/sw.js`）**：
  - HTML 导航请求采用 `Network-First`，在线时始终获取最新页面与最新 `?v=` 资源引用，离线时回退本地缓存；
  - 带 `?v=` 内容哈希的 `/assets/*` 与 `/_astro/*` 采用 `Cache-First`，兼顾秒开体验与发版零旧缓存残留。

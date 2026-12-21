# Contributing to zktool

感谢关注和参与 **zktool**！本项目旨在打造一套**纯浏览器本地运行、零数据上传、打开即用**的中英双语开发者工具集。

## 环境准备

- **Node.js**：`>= 22.23.4`（推荐与 `.nvmrc` 保持一致）
- **包管理器**：`pnpm >= 9`（仓库已通过 `packageManager` 声明版本，建议启用 `corepack enable`）

```bash
git clone https://github.com/zktww/zktool.git
cd zktool
pnpm install
pnpm dev
```

常用校验命令：

```bash
pnpm check        # Astro / TypeScript 严格类型检查
pnpm test         # 运行单元测试与词典/注册表完整性校验
pnpm docs:tools   # 从 registry.js 同步更新 README.md 与 README.en.md 的工具清单
pnpm build        # 生成英文页 + 静态构建 + 资源哈希版本化 + 全量产物校验
pnpm exec playwright install --only-shell chromium  # 首次使用或升级 Playwright 时
pnpm quality      # 文档、类型、单测、构建、静态检查与浏览器回归
pnpm audit:cve    # 检查高危和严重依赖告警
pnpm sync:vendor --check  # 检查浏览器使用的文件是否与已安装依赖一致
```

## 设计与隐私原则

1. **本地处理优先**：转换、解析、生成默认在浏览器内完成。确需联网的功能（如 DNS 查询）必须明确展示接收方和发送字段，由用户主动触发；测试使用模拟响应。
2. **敏感数据默认不落盘**：涉及密钥、凭证、Token、证书或个人身份规则校验的工具（如 `jwt-decoder`、`aes-tool`、`curl-parser`、`docker-compose-converter`、`id-card-checker`）必须关闭默认自动草稿保存，或在敏感输入控件上标注 `data-zk-off`。
3. **统一视觉体系（Craft Bento）**：工具页复用 `public/assets/tool-page.css` 与 `public/assets/toolkit.js`，自动获得毛玻璃顶栏、⌘K 命令面板、深浅色主题、自定义下拉搜索与相关工具推荐。
4. **双语零遗漏**：中文源页位于 `src/tools/<slug>/index.html`（唯一手写源），英文页在构建时自动生成并由 `scripts/verify-dist.mjs` 强制检查残留中文字符与内联脚本语法。

## 新增一款工具的步骤

1. **创建中文工具页**：新建 `src/tools/<slug>/index.html`，引入 `tool-page.css`、`theme.js`、`clipboard.js`、`registry.js`、`palette.js` 与 `toolkit.js`。
2. **注册元数据**：在 `src/data/registry.js` 的 `ZKTOOL_REGISTRY` 中添加条目，指定所属分组 `group` 与可选宽度档位 `layout`（`"compact"` `960px` / 默认 `"standard"` `1120px` / `"workbench"` `1220px`）。
3. **补充英文翻译**：
   - 在 `src/data/i18n.js` 添加英文标题、简介与标签三元组；
   - 在 `src/data/tool-help-en.mjs` 添加英文页面 `<title>`、功能导语与 3 条 FAQ；
   - 在 `src/data/tool-ui-en.mjs`（或 `src/data/i18n/common-en.mjs`）补充界面与内联脚本词条。
4. **更新文档并完整验证**：
   ```bash
   pnpm docs:tools
   pnpm quality
   ```
   切勿直接手动编辑 `src/locales/en/tools/` 或 `public/assets/registry.js`、`public/assets/i18n.js`（它们由构建脚本自动生成）。

## 提交规范

- 提交信息使用清晰简洁的祈使句（英文或中文均可，建议一句话说明变更意图与范围）。
- 提交 PR 前请确认 `pnpm quality` 通过。新增工具将自动进入双语路由巡检，还应为核心运算和交互增加断言。

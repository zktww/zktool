// Auto-generates the categorized tool tables inside README.md and README.en.md
// from src/data/registry.js and src/data/i18n.js.
// Usage:
//   node scripts/generate-readme-tools.mjs          # update README.md & README.en.md
//   node scripts/generate-readme-tools.mjs --check  # exit 1 if out of sync

import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import vm from "node:vm";

const ROOT = resolve(process.cwd());
const ORIGIN = "https://tools.zktww.cn";
const START = "<!-- TOOLS:START -->";
const END = "<!-- TOOLS:END -->";
const checkOnly = process.argv.includes("--check");

async function loadGlobalData(relPath) {
    const sandbox = {};
    vm.runInNewContext(await readFile(resolve(ROOT, relPath), "utf8"), sandbox, { filename: relPath });
    return sandbox;
}

function escCell(text) {
    return String(text).replaceAll("|", "\\|").replace(/\r?\n/g, " ").trim();
}

function buildSection({ groups, items, i18n, locale }) {
    const isEn = locale === "en";
    const localCount = items.filter((it) => it.type === "tool").length;
    const extCount = items.filter((it) => it.type === "external").length;

    const summary = isEn
        ? `Currently **${localCount}** built-in browser-only tools${extCount ? ` (+ ${extCount} companion service)` : ""} across **${groups.length}** categories:`
        : `当前共收录 **${localCount}** 款纯浏览器本地工具${extCount ? `（另附 ${extCount} 个独立配套服务）` : ""}，按 **${groups.length}** 个研发领域分组：`;

    const blocks = [summary, ""];

    for (const group of groups) {
        const groupItems = items.filter((it) => it.group === group.key);
        if (!groupItems.length) continue;

        const groupTitle = isEn ? (i18n.groups[group.key] || group.title) : group.title;
        blocks.push(`### ${groupTitle} (${groupItems.length})`);
        blocks.push("");
        blocks.push(isEn ? "| Tool | Tag | Description |" : "| 工具 | 标签 | 功能简介 |");
        blocks.push("| :--- | :--- | :--- |");

        for (const item of groupItems) {
            const copy = isEn ? i18n.tools[item.path] : null;
            const name = isEn && copy ? copy[0] : item.name;
            const desc = isEn && copy ? copy[1] : item.desc;
            const tag = isEn && copy ? copy[2] : item.tag;
            const href = item.type === "external"
                ? item.path
                : `${ORIGIN}/${isEn ? "en/" : ""}${item.path}`;
            blocks.push(`| [${escCell(name)}](${href}) | \`${escCell(tag)}\` | ${escCell(desc)} |`);
        }
        blocks.push("");
    }

    return `${START}\n${blocks.join("\n").trimEnd()}\n${END}`;
}

async function syncFile(filename, replacement) {
    const filePath = resolve(ROOT, filename);
    const current = await readFile(filePath, "utf8");
    const startIdx = current.indexOf(START);
    const endIdx = current.indexOf(END);
    if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
        throw new Error(`Missing ${START} ... ${END} markers in ${filename}`);
    }
    const next = current.slice(0, startIdx) + replacement + current.slice(endIdx + END.length);
    if (next === current) return false;
    if (checkOnly) return true;
    await writeFile(filePath, next, "utf8");
    return true;
}

const { ZKTOOL_GROUPS: groups, ZKTOOL_REGISTRY: items } = await loadGlobalData("src/data/registry.js");
const { ZKTOOL_I18N: i18n } = await loadGlobalData("src/data/i18n.js");

const zhDirty = await syncFile("README.md", buildSection({ groups, items, i18n, locale: "zh-CN" }));
const enDirty = await syncFile("README.en.md", buildSection({ groups, items, i18n, locale: "en" }));

if (checkOnly && (zhDirty || enDirty)) {
    console.error('README tool tables are out of sync with src/data/registry.js. Run "pnpm docs:tools" to update them.');
    process.exit(1);
}
if (!checkOnly) {
    console.log(zhDirty || enDirty ? "Updated tool tables in README.md and README.en.md." : "README tool tables are already up to date.");
}

// 从中文工具源码和集中翻译文案生成英文工具页。
// 这些页面是构建中间产物，不应直接编辑。
import { copyFile, readFile, writeFile, mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import vm from "node:vm";
import { COMMON_TEXT_EN, COMMON_SCRIPT_TEXT_EN, SCRIPT_TEXT_EN } from "../src/data/i18n/common-en.mjs";
import { toolUiEn, toolScriptEn, attributeUiEn } from "../src/data/tool-ui-en.mjs";
import { toolHelpEn } from "../src/data/tool-help-en.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
function loadLegacyData(file) {
    const sandbox = {};
    vm.runInNewContext(readFileSync(resolve(ROOT, file), "utf8"), sandbox, { filename: file });
    return sandbox;
}

const { ZKTOOL_REGISTRY: items, ZKTOOL_GROUPS: domains } = loadLegacyData("src/data/registry.js");
const { ZKTOOL_I18N: i18n } = loadLegacyData("src/data/i18n.js");

const ORIGIN = "https://tools.zktww.cn";
const tools = items.filter((it) => it.type === "tool");

function localizedItem(it, locale) {
    if (locale !== "en") return it;
    const translated = i18n.tools[it.path];
    if (!translated) throw new Error(`缺少英文注册文案: ${it.path}`);
    return { ...it, name: translated[0], desc: translated[1], tag: translated[2], kw: it.kw + " " + translated.join(" ") };
}

function localeUrl(path, locale) {
    return ORIGIN + "/" + (locale === "en" ? "en/" : "") + path;
}

function ensureI18nScript(html) {
    if (/<script[^>]+assets\/i18n\.js/.test(html)) return html;
    return html.replace(
        /(<script\s+defer\s+src="([^"]*assets\/)registry\.js(?:\?v=[0-9a-f]+)?"><\/script>)/,
        `$1<script defer src="$2i18n.js"></script>`
    );
}

function alternates(path) {
    return `<link rel="alternate" hreflang="zh-CN" href="${localeUrl(path, "zh-CN")}" /><link rel="alternate" hreflang="en" href="${localeUrl(path, "en")}" /><link rel="alternate" hreflang="x-default" href="${localeUrl(path, "zh-CN")}" />`;
}

function injectAlternates(html, path) {
    html = html.replace(/\n[ \t]*(?:<link rel="alternate" hreflang="(?:zh-CN|en|x-default)"[^>]*>[ \t]*)+/g, "");
    html = html.replace(/\n(?:[ \t]*\n){2,}/g, "\n");
    return html.replace("</head>", `    ${alternates(path)}\n</head>`);
}

function translateVisibleText(html, scopedCopy = {}) {
    const copy = { ...COMMON_TEXT_EN, ...attributeUiEn, ...scopedCopy };
    const protectedParts = [];
    html = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (part) => {
        const token = `@@ZK_PROTECTED_${protectedParts.length}@@`;
        protectedParts.push(part); return token;
    });
    const entries = Object.entries(copy)
        .filter(([from]) => from.length >= 4)
        .sort((a, b) => b[0].length - a[0].length);
    const translateFragment = (text) => {
        const trimmed = text.trim();
        if (copy[trimmed]) return text.replace(trimmed, copy[trimmed]);
        return entries.reduce((value, [from, to]) => value.split(from).join(to), text);
    };
    html = html.replace(/(<textarea\b[^>]*>)([\s\S]*?)(<\/textarea>)/gi, (match, open, text, close) => open + translateFragment(text) + close);
    html = html.replace(/>([^<>]+)</g, (match, text) => {
        const translated = translateFragment(text);
        return translated === text ? match : ">" + translated + "<";
    });
    html = html.replace(/\b(placeholder|aria-label|title|data-label|data-group)=(["'])(.*?)\2/g, (match, attr, quote, value) => {
        const translated = translateFragment(value);
        return translated === value ? match : `${attr}=${quote}${translated.replaceAll(quote, quote === '"' ? '&quot;' : '&#39;')}${quote}`;
    });
    return html.replace(/@@ZK_PROTECTED_(\d+)@@/g, (match, index) => protectedParts[Number(index)]);
}

function translateScriptText(html, map) {
    const entries = Object.entries(map).sort(([a], [b]) => b.length - a.length);
    // One pass: overlapping keys cannot re-translate a partial replacement.
    const pattern = new RegExp(entries.map(([key]) => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
    return html.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (whole, open, body, close) => {
        const translated = body.replace(pattern, (key) => map[key]);
        return open + translated + close;
    });
}

function setMetaContent(html, selector, value) {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(<meta\\s+${escaped}\\s+content=")[^"]*("\\s*\\/?>)`);
    return html.replace(re, `$1${value}$2`);
}

const escapeHtml = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function getToolHelp(tool) {
    const help = toolHelpEn[tool.path.split('/')[1]];
    if (!help || !help.title || !help.intro || !Array.isArray(help.faqs) || !help.faqs.length) {
        throw new Error(`Missing or incomplete English help: ${tool.path}`);
    }
    return help;
}

function englishSeoSection(tool) {
    const item = localizedItem(tool, "en");
    const help = getToolHelp(tool);
    const detailsHtml = help.faqs
        .map(([q, a]) => `        <details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`)
        .join("\n");
    return `<section class="seo-notes">
        <h2>About ${escapeHtml(item.name)}</h2>
        <p>${escapeHtml(help.intro)}</p>
        <h2>Frequently asked questions</h2>
${detailsHtml}
    </section>`;
}

function englishMetaDesc(item, help) {
    if (item.desc.length >= 120) return item.desc;
    const base = help.intro.trim();
    if (base.length <= 160) return base;
    const cut = base.slice(0, 157);
    const sentenceEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "));
    if (sentenceEnd >= 110) return cut.slice(0, sentenceEnd + 1);
    const wordEnd = cut.lastIndexOf(" ");
    return (wordEnd > 100 ? cut.slice(0, wordEnd) : cut).replace(/[,;:\s-]+$/, "") + "...";
}

function localizeEnglishPage(html, tool, path) {
    const item = localizedItem(tool, "en");
    const help = getToolHelp(tool);
    const metaDesc = englishMetaDesc(item, help);
    const groupTitle = i18n.groups[tool.group] || tool.group;
    html = `<!-- Generated from /${path}; edit the Chinese source page and src/data/i18n.js instead. -->\n` + html;
    html = html.replace(/<html lang="[^"]+">/, '<html lang="en">');
    html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(help.title)}</title>`);
    html = setMetaContent(html, 'name="description"', escapeHtml(metaDesc));
    html = setMetaContent(html, 'property="og:title"', escapeHtml(help.title));
    html = setMetaContent(html, 'property="og:description"', escapeHtml(metaDesc));
    html = setMetaContent(html, 'property="og:url"', localeUrl(tool.path, "en"));
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/>/, () => `<link rel="canonical" href="${localeUrl(tool.path, "en")}" />`);
    html = html.replace(/(<h1[^>]*>[\s\S]*?<span class="(?:title|grad)">)[\s\S]*?(<\/span>[\s\S]*?<\/h1>)/, (_, p1, p2) => `${p1}${escapeHtml(item.name)}${p2}`);
    html = html.replace(/<p class="lead">[\s\S]*?<\/p>/, () => `<p class="lead">${escapeHtml(item.desc)}</p>`);
    html = html.replace(/<section class="seo-notes">[\s\S]*?<\/section>/, () => englishSeoSection(tool));
    html = translateVisibleText(html, toolUiEn[tool.path.split('/')[1]]);
    const scriptText = { ...COMMON_SCRIPT_TEXT_EN, ...(toolScriptEn[tool.path.split('/')[1]] || {}), ...(SCRIPT_TEXT_EN[tool.path] || {}) };
    html = translateScriptText(html, scriptText);
    // Strip Chinese JSON-LD blocks and emit unified English @graph (WebApplication + BreadcrumbList + FAQPage).
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
    html = html.replace(/<!--[\s\S]*?-->/g, "");
    html = html.replace(/(["'])\.\.\/\.\.\/(assets\/|favicon\.ico)/g, "$1../../../$2");
    html = html.replace(/href="\.\.\/\.\.\/"/g, 'href="../../../"');
    const enUrl = localeUrl(tool.path, "en");
    const graphLd = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebApplication",
                name: item.name,
                url: enUrl,
                applicationCategory: "DeveloperApplication",
                operatingSystem: "Web",
                inLanguage: "en",
                isAccessibleForFree: true,
                description: item.desc,
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/en/` },
                    { "@type": "ListItem", position: 2, name: groupTitle, item: `${ORIGIN}/en/#group-${tool.group}` },
                    { "@type": "ListItem", position: 3, name: item.name, item: enUrl }
                ]
            },
            {
                "@type": "FAQPage",
                mainEntity: help.faqs.map(([q, a]) => ({
                    "@type": "Question",
                    name: q,
                    acceptedAnswer: { "@type": "Answer", text: a }
                }))
            }
        ]
    });
    html = html.replace("</head>", () => `    <script type="application/ld+json">${graphLd}</script>\n</head>`);
    return injectAlternates(ensureI18nScript(html), tool.path);
}

function verifyI18nCoverage() {
    const errors = [];
    for (const tool of tools) {
        const translated = i18n.tools[tool.path];
        if (!Array.isArray(translated) || translated.length !== 3 || translated.some((text) => !String(text).trim())) errors.push(`Missing English copy: ${tool.path}`);
    }
    for (const group of domains) if (!i18n.groups[group.key]) errors.push(`Missing English group: ${group.key}`);
    if (errors.length) throw new Error(errors.join("\n"));
}

verifyI18nCoverage();
await copyFile(resolve(ROOT, "src/data/registry.js"), resolve(ROOT, "public/assets/registry.js"));
await copyFile(resolve(ROOT, "src/data/i18n.js"), resolve(ROOT, "public/assets/i18n.js"));
for (const tool of tools) {
    const source = resolve(ROOT, "src", tool.path, "index.html");
    const target = resolve(ROOT, "src/locales/en", tool.path, "index.html");
    const english = localizeEnglishPage(await readFile(source, "utf8"), tool, tool.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, english, "utf8");
}
console.log(`Generated ${tools.length} English tool pages from src/tools/.`);

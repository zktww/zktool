import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import vm from "node:vm";
import { versionAssets } from "./version-assets.mjs";
import { templatePaths } from "../src/data/mermaid-templates.mjs";
import { collectionPaths, collections } from "../src/data/collections.mjs";

const ROOT = resolve(process.cwd());
const DIST = resolve(ROOT, "dist");
const ORIGIN = "https://tools.zktww.cn";

async function loadData(file) {
    const sandbox = {};
    vm.runInNewContext(await readFile(resolve(ROOT, file), "utf8"), sandbox, { filename: file });
    return sandbox;
}

const registry = await loadData("src/data/registry.js");
const i18n = await loadData("src/data/i18n.js");
const tools = registry.ZKTOOL_REGISTRY.filter((item) => item.type === "tool");

function url(path, locale = "zh-CN") {
    return `${ORIGIN}/${locale === "en" ? "en/" : ""}${path}`;
}

function escapeXml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&apos;"
    })[character]);
}

const sitemapPairs = ["", ...tools.map((tool) => tool.path), ...collectionPaths, ...templatePaths]
    .map((path) => [url(path, "zh-CN"), url(path, "en")]);
const sitemapEntries = sitemapPairs
    .flatMap((pair) => {
        const [zhLoc, enLoc] = pair.map(escapeXml);
        const alternates = [
            `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${zhLoc}" />`,
            `    <xhtml:link rel="alternate" hreflang="en" href="${enLoc}" />`,
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${zhLoc}" />`
        ].join("\n");
        return [zhLoc, enLoc].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`);
    });
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapEntries.join("\n")}\n</urlset>\n`;
await Promise.all([
    writeFile(resolve(DIST, "sitemap.xml"), sitemap),
    writeFile(resolve(DIST, "sitemap-v2.xml"), sitemap),
    writeFile(resolve(DIST, "sitemap.txt"), sitemapPairs.flat().join("\n") + "\n", "utf8")
]);

function list(locale) {
    return tools.map((tool) => {
        const translated = locale === "en" ? i18n.ZKTOOL_I18N.tools[tool.path] : null;
        const name = translated?.[0] || tool.name;
        const desc = translated?.[1] || tool.desc;
        return `- [${name}](${url(tool.path, locale)}): ${desc}`;
    }).join("\n");
}

function collectionList(locale) {
    return collections.map((col) => {
        const copy = col[locale];
        return `- [${copy.name}](${url(`collections/${col.slug}/`, locale)}): ${copy.description}`;
    }).join("\n");
}

await writeFile(resolve(DIST, "llms.txt"), `# zktool\n\n## Toolkits\n\n${collectionList("zh-CN")}\n\n## Tools\n\n${list("zh-CN")}\n`);
await writeFile(resolve(DIST, "en/llms.txt"), `# zktool\n\n> Free, local-first developer tools. Online DNS lookups send the domain and record type to the selected resolvers.\n\n## Toolkits\n\n${collectionList("en")}\n\n## Tools\n\n${list("en")}\n`);

const manifest = JSON.parse(await readFile(resolve(ROOT, "public/manifest.webmanifest"), "utf8"));
await writeFile(resolve(DIST, "en/manifest.webmanifest"), `${JSON.stringify({
    ...manifest,
    name: "zktool Developer Tools",
    short_name: "zktool",
    description: "Local-first developer tools for your browser.",
    lang: "en",
    start_url: "/en/",
    scope: "/en/"
}, null, 2)}\n`);

await versionAssets(DIST);

import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { versionAssets } from "./version-assets.mjs";
import { revision } from "./quality/deployment.mjs";
import { collections } from "../src/data/collections.mjs";
import { infoPages } from "../src/data/info.mjs";
import { localTools as tools, i18n, localeUrl as url, urlPairs as sitemapPairs } from "../src/data/site.mjs";

const ROOT = resolve(process.cwd());
const DIST = resolve(ROOT, "dist");

function escapeXml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&apos;"
    })[character]);
}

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
        const translated = locale === "en" ? i18n.tools[tool.path] : null;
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

for (const locale of ["zh-CN", "en"]) {
    const en = locale === "en";
    const intro = en
        ? "Free, local-first developer tools. Online DNS lookups send the domain and record type to the selected resolvers."
        : "免费开发者工具箱，优先在本地处理。在线 DNS 查询会将域名和记录类型发送给所选解析器。";
    const links = infoPages.map(page => `- [${page[locale].label}](${url(page.slug + "/", locale)})`).join("\n");
    await writeFile(resolve(DIST, en ? "en/llms.txt" : "llms.txt"), [
        "# zktool", "> " + intro,
        en ? "## Toolkits" : "## 场景工具集", collectionList(locale),
        en ? "## Tools" : "## 工具", list(locale),
        en ? "## Site information" : "## 网站信息", links
    ].join("\n\n") + "\n");
}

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

const en404Temp = resolve(DIST, "en/__404.tmp.html");
await rename(resolve(DIST, "en/404.html/index.html"), en404Temp);
await rm(resolve(DIST, "en/404.html"), { recursive: true });
await rename(en404Temp, resolve(DIST, "en/404.html"));

await versionAssets(DIST);

const sha = process.env.WORKERS_CI_COMMIT_SHA || process.env.CF_PAGES_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA;
if (sha) await writeFile(resolve(DIST, 'revision.json'), JSON.stringify({ sha: revision(sha) }) + '\n');

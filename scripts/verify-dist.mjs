import { readdir, readFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import vm from "node:vm";
import { ORIGIN, urls } from "../src/data/site.mjs";
import { inspectPage, inspectGraph } from "./quality/pages.mjs";
import { checkDiscovery, discoveryPaths } from "./quality/discovery.mjs";
import { report } from "./quality/report.mjs";

const DIST = resolve("dist");
const files = new Set((await readdir(DIST, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile())
    .map(entry => relative(DIST, resolve(entry.parentPath, entry.name)).replaceAll("\\", "/")));
const checks = [];
const expected = new Map(urls.map(url => [new URL(url).pathname.slice(1) + "index.html", url]));
const errors404 = new Map([["404.html", ORIGIN + "/404.html"], ["en/404.html/index.html", ORIGIN + "/en/404.html/"]]);
const pages = [];
const budgets = [];
const cache = new Map();

for (const path of discoveryPaths) {
    if (files.has(path.slice(1))) checks.push(...checkDiscovery(path, await readFile(resolve(DIST, "." + path), "utf8")));
    else checks.push("Missing " + path);
}
for (const file of [...expected.keys(), ...errors404.keys(), "sw.js", "llms.txt", "en/llms.txt"]) {
    if (!files.has(file)) checks.push("Missing file: " + file);
}

for (const rel of files) {
    if (rel.startsWith("demos/") || rel.startsWith("en/demos/")) checks.push("Legacy demo route: " + rel);
    if (!rel.endsWith(".html")) continue;
    const url = expected.get(rel) ?? errors404.get(rel);
    if (!url) { checks.push("Unregistered HTML page: " + rel); continue; }
    const page = resolve(DIST, rel);
    const html = await readFile(page, "utf8");
    const info = inspectPage(url, html, { notFound: errors404.has(rel) });
    if (expected.has(rel)) pages.push(info);
    checks.push(...info.errors.map(message => rel + ": " + message));

    const loaded = new Set();
    let bytes = gzipSync(html).length;
    for (const { target, asset, versioned: needsVersion } of info.refs) {
        const file = target.pathname.slice(1) + (target.pathname.endsWith("/") ? "index.html" : "");
        if (!files.has(file)) { checks.push(rel + ": missing " + target.pathname); continue; }
        const versioned = file.startsWith("assets/") && needsVersion;
        if (!asset && !versioned) continue;
        if (!cache.has(file)) {
            const data = await readFile(resolve(DIST, file));
            cache.set(file, { size: gzipSync(data).length, hash: createHash("sha256").update(data).digest("hex").slice(0, 12) });
        }
        const { hash, size } = cache.get(file);
        if (versioned && target.searchParams.get("v") !== hash) checks.push(rel + ": stale asset version " + file);
        if (asset && !loaded.has(file)) { bytes += size; loaded.add(file); }
    }
    // Estimated gzip size for HTML and directly referenced local scripts, images and styles.
    const limitKiB = /\/(tools\/mermaid-editor|templates\/mermaid)\//.test(url) ? 1300 : 250;
    budgets.push({ url, gzipKiB: Math.ceil(bytes / 1024), limitKiB });
    if (bytes > limitKiB * 1024) checks.push(rel + ": exceeds " + limitKiB + " KiB initial gzip budget");

    if (/^(en\/)?tools\//.test(rel)) {
        if ([...html.matchAll(/<a\b[^>]*class="[^"]*\bzk-lang-link\b/g)].length !== 1) checks.push(`Expected one language link: ${rel}`);
        if (html.includes('#domain-')) checks.push(`Legacy category anchor: ${rel}`);
        if (/class="seo-notes"/.test(html) && !/class="zk-related"/.test(html)) checks.push(`Missing static related tools mesh: ${rel}`);
        for (const match of html.matchAll(/<script\b([^>]*\bsrc=["']([^"']+)["'][^>]*)>/gi)) {
            if (!/\b(?:defer|async|type=["']module["'])\b/i.test(match[1]) && !/\/theme\.js(?:\?|$)/.test(match[2])) {
                checks.push(`Render-blocking external script on ${rel}: ${match[2]}`);
            }
        }
    }
    if (rel.startsWith('en/')) {
        const cjkOrFullwidth = /[\u4e00-\u9fff\u3001\u3002\uff01\uff08\uff09\uff0c\uff1a\uff1b\uff1f]/;
        const ui = html.replace(/<(script|style|textarea)\b[\s\S]*?<\/\1>/gi, '').replace(/<a\b[^>]*lang="zh-CN"[^>]*>[\s\S]*?<\/a>/g, '');
        for (const match of ui.matchAll(/>([^<>]*[\u4e00-\u9fff\u3001\u3002\uff01\uff08\uff09\uff0c\uff1a\uff1b\uff1f][^<>]*)</g)) checks.push(`Untranslated visible text in ${relative(DIST, page)}: ${match[1].trim()}`);
        const attributes = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
        for (const match of attributes.matchAll(/\b(aria-label|placeholder|title|data-label|data-group)=(["'])(.*?)\2/g)) {
            // A Chinese uppercase amount is intentional example data, not UI copy.
            const currencyExample = page.includes('/rmb-uppercase/') && match[1] === 'placeholder' && match[3].startsWith('For example: ');
            if (!currencyExample && cjkOrFullwidth.test(match[3])) checks.push(`Untranslated ${match[1]} in ${relative(DIST, page)}: ${match[3]}`);
        }
    }
    for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (/src=|type="module"/.test(match[1])) continue;
        try { if (!match[1].includes('application/ld+json')) new vm.Script(match[2]); }
        catch (error) { checks.push(`Invalid inline script in ${relative(DIST, page)}: ${error.message}`); }
    }
}
const graph = inspectGraph(pages);
checks.push(...graph.errors);
await report("static", checks, {
    pages: pages.length, errorPages: errors404.size, assets: cache.size,
    maxDepth: Math.max(...graph.depth.values()), budgets
});

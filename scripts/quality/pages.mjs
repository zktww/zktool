import { parse } from "parse5";
import { ORIGIN } from "../../src/data/site.mjs";
import { infoPages } from "../../src/data/info.mjs";

function text(node) {
    return node.value ?? (node.childNodes ?? []).map(text).join("");
}

// Parse real elements only: strings inside a script or a code example are not links.
export function inspectPage(url, html, { notFound = false } = {}) {
    const errors = [];
    const nodes = [];
    function visit(node, head = false) {
        if (node.tagName) {
            head ||= node.tagName === "head";
            nodes.push({ tag: node.tagName, head, raw: node,
                attrs: Object.fromEntries(node.attrs.map(a => [a.name, a.value])) });
        }
        node.childNodes?.forEach(child => visit(child, head));
    }
    visit(parse(html));
    const all = tag => nodes.filter(n => n.tag === tag);
    const metas = all("meta");
    const links = all("link");
    const one = (matches, key, get) => {
        const value = matches.length ? get(matches[0])?.trim() : "";
        if (matches.length !== 1 || !value) errors.push("Expected one non-empty " + key);
        return value;
    };
    const meta = key => one(metas.filter(n => n.head && (n.attrs.name ?? n.attrs.property) === key),
        key, n => n.attrs.content);
    const path = new URL(url).pathname;
    const en = path.startsWith("/en/");
    const basePath = path.replace(/^\/en\//, "/");
    const zhUrl = ORIGIN + basePath;
    const enUrl = ORIGIN + "/en" + basePath;
    const title = one(all("title").filter(n => n.head), "title", n => text(n.raw));
    one(all("h1"), "h1", n => text(n.raw));
    if (all("html")[0].attrs.lang !== (en ? "en" : "zh-CN")) errors.push("Wrong html lang");
    const canonical = links.filter(n => n.attrs.rel === "canonical");
    const directives = metas.filter(n => /^(robots|googlebot)$/i.test(n.attrs.name))
        .map(n => n.attrs.content).join(",").toLowerCase().split(/[\s,]+/);
    const description = meta("description");
    const schemas = [];
    for (const n of all("script").filter(n => n.attrs.type === "application/ld+json")) {
        try {
            const data = JSON.parse(text(n.raw));
            schemas.push(...(data["@graph"] ?? [data]));
        } catch { errors.push("Invalid JSON-LD"); }
    }
    if (notFound) {
        if (canonical.length || !directives.includes("noindex") || !directives.includes("nofollow")) {
            errors.push("404 must have noindex,nofollow and no canonical");
        }
    } else {
        if (directives.some(d => ["noindex", "none", "nofollow"].includes(d))) errors.push("Robots blocks indexing or links");
        if (canonical.length !== 1 || !canonical[0].head || canonical[0].attrs.href !== url) errors.push("Invalid self canonical");
        for (const [lang, href] of Object.entries({ "zh-CN": zhUrl, en: enUrl, "x-default": zhUrl })) {
            const matches = links.filter(n => n.attrs.rel === "alternate" && n.attrs.hreflang === lang);
            if (matches.length !== 1 || !matches[0].head || matches[0].attrs.href !== href) errors.push("Wrong hreflang " + lang);
        }
        if (title?.length > 70) errors.push("Title longer than 70 characters (" + title.length + ")");
        if (description?.length < 100) errors.push("Meta description shorter than project minimum (100)");
        for (const key of ["og:title", "og:description", "og:image", "twitter:card"]) meta(key);
        if (meta("og:url") !== url) errors.push("Wrong og:url");
        const type = path.includes("/tools/") ? "WebApplication" : path.includes("/collections/")
            ? "CollectionPage" : path.includes("/templates/") ? "CreativeWork"
            : infoPages.find(page => basePath === "/" + page.slug + "/")?.schema ?? "WebSite";
        if (!schemas.some(item => item?.["@type"] === type && item.url === url)) errors.push("Missing or incorrect " + type + " URL");
        if (type !== "WebSite" && !schemas.some(item => item?.["@type"] === "BreadcrumbList")) errors.push("Missing BreadcrumbList");
    }

    const refs = [];
    const ids = new Set();
    for (const { attrs, tag } of nodes) {
        if (attrs.id && ids.has(attrs.id)) errors.push("Duplicate id: " + attrs.id);
        if (attrs.id) ids.add(attrs.id);
        const ref = attrs.src ?? attrs.href ?? (tag === "template" ? attrs["data-src"] : null)
            ?? (attrs.property === "og:image" ? attrs.content : null);
        if (!ref) continue;
        try {
            const target = new URL(ref, url);
            if (target.origin !== ORIGIN) continue;
            refs.push({ target, anchor: tag === "a", versioned: attrs.property !== "og:image",
                asset: tag === "script" || tag === "img" || attrs.rel === "stylesheet" });
        } catch { errors.push("Invalid reference: " + ref); }
    }
    for (const { attrs } of nodes) {
        for (const key of ["for", "aria-labelledby", "aria-describedby", "aria-controls"]) {
            if (!attrs[key]) continue;
            for (const id of attrs[key].trim().split(/\s+/)) {
                if (!ids.has(id)) errors.push(key + " references missing id: " + id);
            }
        }
    }
    return { url, title, description, errors, refs, ids };
}

export function inspectGraph(pages) {
    const errors = [];
    const byUrl = new Map(pages.map(page => [page.url, page]));
    const seen = { title: new Map(), description: new Map() };
    const edges = new Map();
    for (const page of pages) {
        const links = new Set();
        edges.set(page.url, links);
        for (const [key, map] of Object.entries(seen)) {
            const value = page[key]?.trim().replace(/\s+/g, " ");
            if (!value) continue;
            if (map.has(value)) errors.push(page.url + ": duplicate " + key + " with " + map.get(value));
            map.set(value, page.url);
        }
        for (const { target, anchor } of page.refs) {
            if (!anchor) continue;
            const href = target.origin + target.pathname;
            const dest = byUrl.get(href);
            if (!dest) {
                if (target.pathname.endsWith("/") || target.pathname.endsWith(".html")) errors.push(page.url + ": broken page link " + href);
                continue;
            }
            links.add(href);
            if (target.hash && !target.hash.includes("=")) {
                let id;
                try { id = decodeURIComponent(target.hash.slice(1)); } catch { id = ""; }
                if (!dest.ids.has(id)) errors.push(page.url + ": broken anchor " + target.href);
            }
        }
    }
    const depth = new Map([[ORIGIN + "/", 0], [ORIGIN + "/en/", 0]]);
    for (const [from, distance] of depth) {
        for (const to of edges.get(from) ?? []) {
            if (!depth.has(to)) depth.set(to, distance + 1);
        }
    }
    for (const page of pages) {
        if (!depth.has(page.url)) errors.push(page.url + ": unreachable from home");
        else if (depth.get(page.url) > 2) errors.push(page.url + ": deeper than two clicks from home");
    }
    return { errors, depth };
}

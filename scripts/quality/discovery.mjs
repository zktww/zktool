import { SaxesParser } from "saxes";
import { ORIGIN, urls, urlPairs } from "../../src/data/site.mjs";

const sitemapNS = "http://www.sitemaps.org/schemas/sitemap/0.9";
const xhtmlNS = "http://www.w3.org/1999/xhtml";
const alternates = new Map(urlPairs.flatMap(([zh, en]) => [zh, en].map(url =>
    [url, { "zh-CN": zh, en, "x-default": zh }])));

export function checkDiscovery(path, body) {
    const errors = [];
    if (path === "/robots.txt") {
        const lines = body.split(/\r?\n/).map(l => l.split("#")[0].trim()).filter(Boolean);
        if (!lines.some(l => /^user-agent:\s*\*$/i.test(l)) ||
            !lines.includes("Sitemap: " + ORIGIN + "/sitemap.txt") ||
            lines.some(l => /^disallow:\s*\S/i.test(l))) {
            errors.push("Expected public crawling and sitemap.txt in robots.txt");
        }
    } else if (path === "/sitemap.txt") {
        if (body !== urls.join("\n") + "\n") errors.push("Expected exactly one canonical URL per line in catalog order");
    } else {
        const parser = new SaxesParser({ xmlns: true });
        const locations = new Set();
        let entry, reading = false;
        parser.on("opentag", tag => {
            if (tag.uri === sitemapNS && tag.local === "urlset") return;
            if (tag.uri === sitemapNS && tag.local === "url") entry = { loc: "", links: new Map() };
            else if (tag.uri === sitemapNS && tag.local === "loc" && entry) reading = true;
            else if (tag.uri === xhtmlNS && tag.local === "link" && entry) {
                const { rel, hreflang, href } = tag.attributes;
                if (rel?.value !== "alternate" || entry.links.has(hreflang?.value)) errors.push("Invalid or repeated alternate");
                entry.links.set(hreflang?.value, href?.value);
            } else errors.push("Unexpected sitemap element: " + tag.name);
        });
        parser.on("text", value => { if (reading) entry.loc += value; });
        parser.on("closetag", tag => {
            if (tag.local === "loc") reading = false;
            if (tag.local !== "url" || !entry) return;
            const { loc, links } = entry;
            const expected = alternates.get(loc);
            if (!expected || locations.has(loc)) errors.push("Unexpected or repeated URL: " + loc);
            else if (links.size !== 3 || Object.entries(expected).some(([lang, href]) => links.get(lang) !== href)) {
                errors.push("Wrong sitemap alternates: " + loc);
            }
            locations.add(loc);
            entry = null;
        });
        try { parser.write(body).close(); } catch (e) { errors.push("Invalid XML: " + e.message); }
        if (urls.some(u => !locations.has(u))) errors.push("Missing canonical URLs in sitemap");
    }
    return errors.map(message => path + ": " + message);
}

export const discoveryPaths = ["/robots.txt", "/sitemap.txt", "/sitemap.xml", "/sitemap-v2.xml"];

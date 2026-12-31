// Explicit read-only production check. Never follow redirects or crawl third parties.
import { urls, ORIGIN } from "../src/data/site.mjs";
import { inspectPage, inspectGraph } from "./quality/pages.mjs";
import { discoveryPaths, checkDiscovery } from "./quality/discovery.mjs";
import { report } from "./quality/report.mjs";
import { waitForRevision } from "./quality/deployment.mjs";

const expected = process.env.AUDIT_EXPECTED_SHA;
if (expected) {
    console.log("Waiting for production to serve commit " + expected);
    await waitForRevision(expected);
}

const errors = [];
const pages = [];
const responses = [];
const assets = new Set(["/sw.js", "/llms.txt", "/en/llms.txt"]);
for (const prefix of ["", "/en"]) {
    for (const name of ["annotations-zh.json", "data-by-group.json"]) {
        assets.add(prefix + "/tools/emoji-tool/data/" + name);
    }
}

async function checkBatch(paths, check) {
    const queue = [...paths];
    async function worker() {
        while (queue.length) {
            const path = queue.shift();
            const url = new URL(path, ORIGIN);
            if (url.origin !== ORIGIN) throw new Error("Unexpected audit host");
            const start = performance.now();
            try {
                const res = await fetch(url, {
                    redirect: "manual", signal: AbortSignal.timeout(15000),
                    headers: { "User-Agent": "zktool-site-audit/1.0" }
                });
                const body = await res.text();
                responses.push({ path, status: res.status, ms: Math.round(performance.now() - start) });
                if (res.status !== 200) throw new Error("HTTP " + res.status);
                check(path, res.headers, body);
            } catch (e) {
                errors.push(path + ": " + (e.cause?.code ?? e.message));
            }
        }
    }
    await Promise.all(Array.from({ length: 4 }, worker));
}

await checkBatch(discoveryPaths, (path, headers, body) => {
    const mime = headers.get("content-type") ?? "";
    if (!(path.endsWith(".xml") ? /xml/i : /text\/plain/i).test(mime)) errors.push(path + ": unexpected MIME " + mime);
    errors.push(...checkDiscovery(path, body));
});

await checkBatch(urls.map(url => new URL(url).pathname), (path, headers, body) => {
    if (!headers.get("content-type")?.includes("text/html")) throw new Error("Expected HTML");
    if (/\b(noindex|none|nofollow)\b/i.test(headers.get("x-robots-tag"))) errors.push(path + ": X-Robots-Tag blocks search");
    const pp = headers.get("permissions-policy") ?? "";
    if (!/\bcamera=\(self\)/.test(pp) || !/\bmicrophone=\(self\)/.test(pp) || !/\bgeolocation=\(\s*\)/.test(pp)) {
        errors.push(path + ": unexpected Permissions-Policy " + (pp || "(missing)"));
    }
    const info = inspectPage(ORIGIN + path, body);
    errors.push(...info.errors.map(message => path + ": " + message));
    pages.push(info);
    for (const { target, anchor } of info.refs) {
        if (!anchor && !target.pathname.endsWith("/")) assets.add(target.pathname + target.search);
    }
});

await checkBatch(assets, (path, headers, body) => {
    if (!body || headers.get("content-type")?.includes("text/html")) throw new Error("Missing asset or HTML fallback");
    if (path.endsWith(".json") || path.endsWith(".webmanifest")) JSON.parse(body);
});
if (pages.length === urls.length) errors.push(...inspectGraph(pages).errors);
if (expected) {
    try { await waitForRevision(expected, { attempts: 1 }); }
    catch (err) { errors.push("Cannot confirm deployment after audit: " + err.message); }
}

await report("live", errors, {
    revision: expected, pages: pages.length, assets: assets.size, expectedPages: urls.length,
    responses: responses.sort((a, b) => b.ms - a.ms)
});

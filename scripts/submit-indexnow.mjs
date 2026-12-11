// Submits all canonical Chinese & English URLs to Bing / IndexNow search engines.
// Usage: pnpm indexnow (run after deploying so https://tools.zktww.cn/<KEY>.txt is live).

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import vm from "node:vm";
import { templatePaths } from "../src/data/mermaid-templates.mjs";
import { collectionPaths } from "../src/data/collections.mjs";

const HOST = "tools.zktww.cn";
const ORIGIN = `https://${HOST}`;
const KEY = "8f4e2b9c6d1a7e3f5c0b8a2d4e6f1c9a";
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;

const sandbox = {};
vm.runInNewContext(await readFile(resolve(process.cwd(), "src/data/registry.js"), "utf8"), sandbox);
const toolPaths = sandbox.ZKTOOL_REGISTRY.filter((item) => item.type === "tool").map((item) => item.path);
const urlList = ["", ...toolPaths, ...collectionPaths, ...templatePaths].flatMap((path) => [
    `${ORIGIN}/${path}`,
    `${ORIGIN}/en/${path}`
]);

const keyRes = await fetch(KEY_LOCATION);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
    console.error(`IndexNow key file is not live yet at ${KEY_LOCATION} (HTTP ${keyRes.status}). Deploy first, then re-run "pnpm indexnow".`);
    process.exit(1);
}

const res = await fetch("https://api.indexnow.org/IndexNow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList
    })
});

if (!res.ok) {
    console.error(`IndexNow submission failed: HTTP ${res.status} ${await res.text()}`);
    process.exit(1);
}

console.log(`Submitted ${urlList.length} URLs to IndexNow (HTTP ${res.status}).`);

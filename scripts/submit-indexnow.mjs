// Submits all canonical Chinese & English URLs to Bing / IndexNow search engines.
// Usage: pnpm indexnow (run after deploying so https://tools.zktww.cn/<KEY>.txt is live).

import { ORIGIN, urls as urlList } from "../src/data/site.mjs";

const HOST = new URL(ORIGIN).host;
const KEY = "8f4e2b9c6d1a7e3f5c0b8a2d4e6f1c9a";
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;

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

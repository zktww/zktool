// Build-time catalog shared by Astro, generators and quality checks. Never import from client scripts.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import vm from "node:vm";
import { collectionPaths } from "./collections.mjs";
import { templatePaths } from "./mermaid-templates.mjs";
import { infoPages } from "./info.mjs";

export const ORIGIN = "https://tools.zktww.cn";

function readGlobals(file) {
    const sandbox = {};
    vm.runInNewContext(readFileSync(resolve("src/data", file), "utf8"), sandbox, { filename: file });
    return sandbox;
}

export const { ZKTOOL_REGISTRY: items, ZKTOOL_GROUPS: groups } = readGlobals("registry.js");
export const { ZKTOOL_I18N: i18n } = readGlobals("i18n.js");
export const localTools = items.filter(item => item.type === "tool");

export function localeUrl(path, locale = "zh-CN") {
    return ORIGIN + (locale === "en" ? "/en/" : "/") + path;
}

export const paths = ["", ...localTools.map(tool => tool.path), ...collectionPaths, ...templatePaths,
    ...infoPages.map(page => page.slug + "/")];
if (paths.length !== new Set(paths).size || paths.some(path => path && !/^(?:[a-z0-9-]+\/)+$/.test(path))) {
    throw new Error("Duplicate or invalid local route in the site catalog");
}

export const urlPairs = paths.map(path => [localeUrl(path), localeUrl(path, "en")]);
export const urls = urlPairs.flat();

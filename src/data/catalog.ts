import { groups as rawGroups, items, i18n } from "./site.mjs";
import { buildRecommendations } from "./related.mjs";

export type Locale = "zh-CN" | "en";
export type ToolLayout = "compact" | "standard" | "workbench";

export type Tool = {
    name: string;
    path: string;
    group: string;
    type: "tool" | "external";
    layout?: ToolLayout;
    tag: string;
    desc: string;
    kw: string;
    c1: string;
    c2: string;
    icon: string;
};

export const groups = rawGroups as Array<{ key: string; title: string }>;
export const tools = (items as Tool[]).filter((item) => item.type === "tool" || item.type === "external");
export const localTools = tools.filter(tool => tool.type === "tool");

export function toolSlug(tool: Tool) {
    return tool.path.replace(/^tools\//, "").replace(/\/$/, "");
}

const bySlug = new Map(localTools.map(tool => [toolSlug(tool), tool]));
const recommendations = buildRecommendations(localTools);

export function getTool(slug: string): Tool {
    const tool = bySlug.get(slug);
    if (!tool) throw new Error("Unknown tool: " + slug);
    return tool;
}

export function relatedTools(slug: string): Tool[] {
    return (recommendations.get(slug) ?? []).map(getTool);
}

export function localizedTool(tool: Tool, locale: Locale): Tool {
    if (locale !== "en") return tool;
    const translated = (i18n as { tools: Record<string, [string, string, string]> }).tools[tool.path];
    if (!translated) throw new Error(`Missing English copy for ${tool.path}`);
    return { ...tool, name: translated[0], desc: translated[1], tag: translated[2] };
}

export function localizedGroup(group: { key: string; title: string }, locale: Locale) {
    return locale === "en"
        ? { ...group, title: (i18n as { groups: Record<string, string> }).groups[group.key] || group.title }
        : group;
}

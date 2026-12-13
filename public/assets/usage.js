(() => {
    "use strict";
    if (location.origin !== "https://tools.zktww.cn" || !window.dataLayer || window.zkUsage) return;

    const tools = new Set(document.currentScript.dataset.tools.split(" "));
    function toolId(path) {
        const slug = /^\/?(?:en\/)?tools\/([a-z0-9-]+)\/$/.exec(path)?.[1];
        return tools.has(slug) ? slug : null;
    }
    const current = toolId(location.pathname);
    const site_locale = document.documentElement.lang === "en" ? "en" : "zh-CN";
    // Reuse the existing GTM Google tag. Never forward an input, URL, label or error.
    function gtag() { window.dataLayer.push(arguments); }
    function emit(name, params) {
        gtag("event", name, { send_to: "G-G6HVFM4BRK", site_locale, ...params });
    }

    let pending, timer;
    function flush() {
        clearTimeout(timer);
        if (pending) emit("tool_search", pending);
        pending = null;
    }
    function search(surface, count, smart) {
        if (!["home", "palette"].includes(surface)) return;
        clearTimeout(timer);
        pending = null;
        if (count == null) return;
        const result_bucket = smart ? "smart" : count === 0 ? "none" : count === 1 ? "one" : count <= 5 ? "few" : "many";
        pending = { surface, result_bucket };
        timer = setTimeout(flush, 600);
    }
    window.addEventListener("pagehide", flush);
    function select(path, surface) {
        const tool_id = toolId(path);
        if (!tool_id || !["home", "example", "search", "palette", "smart", "related", "menu", "link"].includes(surface)) return;
        flush();
        emit("tool_select", { tool_id, surface });
    }

    let started = false;
    function start(event) {
        if (!current || started || !event.isTrusted) return;
        const target = event.target;
        if (!target.closest("main") || target.closest("header, .top, .topbar, .shell-bar, .zk-actions, .zk-nav-menu, .zk-palette, .seo-notes, .zk-related")) return;
        if (event.type === "click" && !target.closest("button, [role=button], [data-octal], canvas")) return;
        started = true;
        emit("tool_start", { tool_id: current });
    }
    document.addEventListener("input", start, true);
    document.addEventListener("change", start, true);
    document.addEventListener("click", event => {
        if (!event.isTrusted) return;
        const a = event.target.closest("a[href]");
        if (!a) return start(event);
        if (a.origin !== location.origin || a.pathname === location.pathname || a.classList.contains("language-link")) return;
        const surface = a.hasAttribute("data-example") ? "example" : a.closest(".zk-related") ? "related" : a.closest(".zk-nav-menu") ? "menu"
            : a.closest(".is-searching") ? "search" : a.closest("[data-home]") ? "home" : "link";
        select(a.pathname, surface);
    }, true);

    const actions = {
        "cert-decoder": ["parse", "compare"],
        "chmod-calculator": ["convert", "umask"],
        "aes-tool": ["encrypt", "decrypt"]
    };
    const resultTimers = {};
    window.zkUsage = {
        search, select,
        result(action, outcome) {
            if (!started || !actions[current]?.includes(action) || !["success", "error", "partial", "mismatch"].includes(outcome)) return;
            const send = () => emit("tool_result", { tool_id: current, tool_action: action, outcome });
            if (current !== "chmod-calculator") return send();
            // A live converter fires on every keystroke. Count only the settled value.
            clearTimeout(resultTimers[action]);
            resultTimers[action] = setTimeout(send, 500);
        },
        copy(ok) {
            if (current) emit("tool_copy", { tool_id: current, outcome: ok ? "success" : "error" });
        }
    };
})();

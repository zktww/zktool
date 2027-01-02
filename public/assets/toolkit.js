/* zktool 工具页通用能力：草稿自动保存、URL 状态分享、工具间「发送到…」管道。
   按约定自动接线（也可用属性覆盖）：
   - 草稿/分享：所有带 id 的 <textarea>（值等于 defaultValue 时不存）；
     data-zk-save / data-zk-share 可显式加入其他控件，data-zk-off 退出。
   - 管道接收：第一个带 id 的 textarea，或显式 [data-zk-pipe]。
   - 管道来源：[data-zk-pipe-source]，或第一个 .output 元素。
   - 整页退出：<body data-zk-manual>（自带保存/分享的页面，如 mermaid-editor）。
   依赖 theme.js 先加载（复用 .zk-actions / .zk-icon-btn 样式与容器）。 */
(function () {
    "use strict";

    var PAGE = location.pathname.replace(/index\.html$/, "");
    var LS_PREFIX = "zktool.draft:" + PAGE + ":";
    var PIPE_KEY = "zktool.pipe";
    var EN = window.zkLocale === "en" || /^\/en(?:\/|$)/.test(location.pathname);
    function text(en, zh) { return EN ? en : zh; }

    function tryLS(fn, fallback) {
        try { return fn(); } catch (e) { return fallback; }
    }

    /* ── UTF-8 安全的 base64url ── */
    function b64encode(s) {
        var bytes = new TextEncoder().encode(s);
        var bin = "";
        for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function b64decode(s) {
        s = s.replace(/-/g, "+").replace(/_/g, "/");
        while (s.length % 4) s += "=";
        var bin = atob(s);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    }

    function manual() { return document.body && document.body.hasAttribute("data-zk-manual"); }
    var sensitivePage = /\/tools\/(jwt-decoder|curl-parser|aes-tool|docker-compose-converter|id-card-checker|http-header-analyzer)\/$/.test(PAGE);
    var saveSensitiveDraft = false;

    /* 约定 + 声明 合并出参与草稿/分享的控件 */
    function stateFields() {
        var els = Array.prototype.slice.call(document.querySelectorAll("textarea[id], [data-zk-save], [data-zk-share]"));
        return els.filter(function (el, i) {
            return el.id && !el.hasAttribute("data-zk-off") && els.indexOf(el) === i;
        });
    }

    /* ── 1. 草稿自动保存 ── */
    function isCheck(el) { return el.type === "checkbox" || el.type === "radio"; }
    function fieldVal(el) { return isCheck(el) ? (el.checked ? "1" : "0") : el.value; }
    function fieldDefault(el) {
        if (isCheck(el)) return el.defaultChecked ? "1" : "0";
        if (el.tagName === "SELECT") { /* select 没有 defaultValue，取标记 selected 的 option（无则第一项） */
            for (var i = 0; i < el.options.length; i++) if (el.options[i].defaultSelected) return el.options[i].value;
            return el.options.length ? el.options[0].value : "";
        }
        return el.defaultValue;
    }
    function setFieldVal(el, v) {
        if (isCheck(el)) el.checked = v === "1";
        else el.value = v;
    }
    function initDraft(skipRestore) {
        stateFields().forEach(function (el) {
            if (!sensitivePage && !skipRestore && fieldVal(el) === fieldDefault(el)) {
                var saved = tryLS(function () { return localStorage.getItem(LS_PREFIX + el.id); }, null);
                if (saved !== null && saved !== fieldVal(el)) {
                    setFieldVal(el, saved);
                    el.dispatchEvent(new Event("input", { bubbles: true }));
                    el.dispatchEvent(new Event("change", { bubbles: true }));
                }
            }
            var timer = null;
            function persist() {
                clearTimeout(timer);
                timer = setTimeout(function () {
                    if (sensitivePage && !saveSensitiveDraft) return;
                    tryLS(function () {
                        var v = fieldVal(el);
                        if (v === "" || v === fieldDefault(el)) localStorage.removeItem(LS_PREFIX + el.id);
                        else localStorage.setItem(LS_PREFIX + el.id, v);
                    });
                }, 400);
            }
            el.addEventListener("input", persist);
            el.addEventListener("change", persist);
        });
    }

    /* ── 2. URL 状态分享 ── */
    var zkShare = {
        /* 把参与状态的控件值编码为可分享 URL；超长（>4KB）时返回 null */
        encode: function (allowSensitive) {
            if (sensitivePage && allowSensitive !== true) return null;
            var state = {};
            stateFields().forEach(function (el) {
                var v = fieldVal(el);
                if (v && v !== fieldDefault(el)) state[el.id] = v;
            });
            if (!Object.keys(state).length) return location.href.split("#")[0];
            var enc = b64encode(JSON.stringify(state));
            if (enc.length > 4096) return null;
            return location.href.split("#")[0] + "#zk=" + enc;
        },
        /* 从 #zk= 解码回填；成功返回 true */
        restore: function (allowSensitive) {
            if (sensitivePage && allowSensitive !== true) return false;
            var m = location.hash.match(/^#zk=(.+)$/);
            if (!m) return false;
            var state;
            try { state = JSON.parse(b64decode(m[1])); } catch (e) { return false; }
            var hit = false;
            if (!state || typeof state !== "object" || Array.isArray(state)) return false;
            stateFields().forEach(function (el) {
                var id = el.id;
                if (!Object.prototype.hasOwnProperty.call(state, id) || typeof state[id] !== "string") return;
                if (el.type === "checkbox" || el.type === "radio") el.checked = state[id] === "1";
                else el.value = state[id];
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
                hit = true;
            });
            return hit;
        }
    };

    function mountPrivacyControls() {
        if (!sensitivePage) return;
        var input = document.querySelector("textarea[id]");
        if (!input) return;
        var pre = typeof document.querySelector === "function" ? document.querySelector(".zk-privacy-note[data-zk-prerendered]") : null;
        var notice = pre || document.createElement("div");
        notice.className = "zk-privacy-note";
        if (pre) { pre.removeAttribute("data-zk-prerendered"); notice.innerHTML = ""; }
        var description = document.createElement("p");
        description.textContent = text("Sensitive input: draft saving is off. Previously saved drafts can be cleared below. Share only with trusted recipients.", "敏感内容默认不保存草稿；此前已保存的草稿可在下方清除。分享内容仅应发送给可信接收者。");
        var label = document.createElement("label");
        var opt = document.createElement("input");
        opt.type = "checkbox";
        label.appendChild(opt);
        label.appendChild(document.createTextNode(text("Save inputs locally during this visit", "本次访问允许保存输入到本机")));
        opt.addEventListener("change", function () {
            saveSensitiveDraft = opt.checked;
            stateFields().forEach(function (el) {
                if (opt.checked) {
                    if (fieldVal(el) === fieldDefault(el)) {
                        var saved = tryLS(function () { return localStorage.getItem(LS_PREFIX + el.id); }, null);
                        if (saved !== null) setFieldVal(el, saved);
                    }
                    el.dispatchEvent(new Event("input", { bubbles: true }));
                    el.dispatchEvent(new Event("change", { bubbles: true }));
                }
                else tryLS(function () { localStorage.removeItem(LS_PREFIX + el.id); });
            });
        });
        var clear = document.createElement("button");
        clear.type = "button"; clear.className = "btn";
        clear.textContent = text("Clear saved drafts", "清除已存草稿");
        clear.addEventListener("click", function () {
            saveSensitiveDraft = false; opt.checked = false;
            var paths = [PAGE.replace(/^\/en/, ""), "/en" + PAGE.replace(/^\/en/, "")];
            tryLS(function () {
                Object.keys(localStorage).forEach(function (key) {
                    if (paths.some(function (path) { return key.indexOf("zktool.draft:" + path + ":") === 0; })) localStorage.removeItem(key);
                });
            });
            toast(text("Saved drafts cleared for this tool in both languages", "已清除本工具中英文版本的草稿"));
        });
        notice.appendChild(description); notice.appendChild(label); notice.appendChild(clear);
        if (/^#zk=/.test(location.hash)) {
            var restore = document.createElement("button");
            restore.type = "button"; restore.className = "btn";
            restore.textContent = text("Load shared input", "载入分享内容");
            restore.addEventListener("click", function () { toast(zkShare.restore(true) ? text("Input loaded", "已载入") : text("Invalid shared input", "分享内容无效")); });
            notice.appendChild(restore);
        }
        if (!pre) input.parentNode.insertBefore(notice, input);
    }

    function previewSensitiveShare() {
        var dialog = document.createElement("dialog");
        dialog.className = "zk-share-dialog";
        var title = document.createElement("h2");
        title.textContent = text("Review shared content", "确认分享内容");
        title.id = "zk-share-title"; dialog.setAttribute("aria-labelledby", title.id);
        var warning = document.createElement("p");
        warning.textContent = text("This link contains your input, encoded but not encrypted. Anyone with the link can read it. Remove credentials before sharing.", "链接会包含输入内容，编码不等于加密。任何拿到链接的人都能读取，请先移除凭证等敏感信息。");
        var preview = document.createElement("pre");
        var sharedUrl = zkShare.encode(true);
        preview.textContent = stateFields().filter(function (el) { return fieldVal(el) && fieldVal(el) !== fieldDefault(el); }).map(function (el) { return el.id + ":\n" + fieldVal(el); }).join("\n\n") || text("No input; only the tool address will be shared.", "无输入，仅分享工具地址。");
        var copy = document.createElement("button");
        copy.type = "button"; copy.className = "btn primary"; copy.textContent = text("Copy reviewed link", "复制已确认的链接");
        copy.disabled = !sharedUrl;
        if (!sharedUrl) warning.textContent += text(" Content is too long to share.", " 内容过长，无法生成链接。");
        var cancel = document.createElement("button");
        cancel.type = "button"; cancel.className = "btn"; cancel.textContent = text("Cancel", "取消");
        copy.addEventListener("click", function () {
            (window.copyText ? copyText(sharedUrl) : navigator.clipboard.writeText(sharedUrl)).then(function () { dialog.close(); toast(text("Share link copied", "分享链接已复制")); }, function () { toast(text("Copy failed", "复制失败")); });
        });
        cancel.addEventListener("click", function () { dialog.close(); });
        dialog.addEventListener("close", function () { dialog.remove(); });
        [title, warning, preview, copy, cancel].forEach(function (el) { dialog.appendChild(el); });
        document.body.appendChild(dialog); dialog.showModal(); cancel.focus();
    }

    /* ── 3. 工具间管道 ── */
    var zkPipe = {
        /* 把 text 送往 toolPath（相对站点根，如 "tools/text-diff/"）并跳转 */
        send: function (toolPath, text) {
            tryLS(function () { sessionStorage.setItem(PIPE_KEY, JSON.stringify({ to: toolPath, text: String(text) })); });
            var root = (window.zkRoot || "../../");
            location.href = /^https?:/.test(toolPath) ? toolPath : root + (window.zkLocalePrefix || "") + toolPath;
        },
        /* 目标页调用：若有属于本页的管道数据则取走（一次性） */
        receive: function () {
            var raw = tryLS(function () { return sessionStorage.getItem(PIPE_KEY); }, null);
            if (!raw) return null;
            var data;
            try { data = JSON.parse(raw); } catch (e) { return null; }
            if (!data || PAGE.indexOf(data.to.replace(/\/$/, "")) === -1) return null;
            tryLS(function () { sessionStorage.removeItem(PIPE_KEY); });
            return data.text;
        }
    };

    /* 站点根路径：toolkit.js 位于 <root>/assets/ 下 */
    (function () {
        var self = document.currentScript || (function () {
            var ss = document.getElementsByTagName("script");
            for (var i = 0; i < ss.length; i++) if (/toolkit\.js/.test(ss[i].src)) return ss[i];
        })();
        if (self && self.src) window.zkRoot = self.src.replace(/assets\/toolkit\.js.*$/, "");
    })();

    /* ── 顶部按钮：分享链接 + 发送到… ── */
    function toast(msg) {
        var el = document.createElement("div");
        el.textContent = msg;
        el.setAttribute("role", "status");
        el.style.cssText = "position:fixed;left:50%;bottom:2rem;transform:translateX(-50%);z-index:1200;" +
            "width:max-content;max-width:min(32rem,calc(100% - 2rem));overflow-wrap:anywhere;" +
            "padding:.55rem 1.1rem;border-radius:1.25rem;font-size:.85rem;" +
            "background:var(--text,#1e293b);color:var(--bg,#fff);box-shadow:0 8px 24px -8px rgba(0,0,0,.4);" +
            "opacity:0;transition:opacity .25s";
        document.body.appendChild(el);
        requestAnimationFrame(function () { el.style.opacity = "1"; });
        setTimeout(function () { el.style.opacity = "0"; setTimeout(function () { el.remove(); }, 300); }, 1800);
    }

    /* ══════════ 全站导航：面包屑 + 工具菜单 + GitHub + 相关工具 ══════════
       数据源 registry.js；manual 页面同样注入（manual 只退出草稿/分享逻辑）。 */
    var GITHUB_URL = "https://github.com/zktww/zktool";

    function currentTool() {
        if (!window.ZKTOOL_REGISTRY) return null;
        for (var i = 0; i < ZKTOOL_REGISTRY.length; i++) {
            var it = ZKTOOL_REGISTRY[i];
            if (it.type === "tool" && PAGE.indexOf(it.path.replace(/\/$/, "")) !== -1) return it;
        }
        return null;
    }
    function groupOf(key) {
        if (!window.ZKTOOL_GROUPS) return null;
        for (var i = 0; i < ZKTOOL_GROUPS.length; i++) if (ZKTOOL_GROUPS[i].key === key) return ZKTOOL_GROUPS[i];
        return null;
    }

    /* ── 面包屑：把「← 返回主页」升级为 [Z] 首页 › 分组 › 工具名 ── */
    function mountBreadcrumb() {
        var back = document.querySelector(".top .back");
        var tool = currentTool();
        if (!back || !tool) return;
        var grp = groupOf(tool.group);
        var root = window.zkRoot || "../../";
        var nav = document.createElement("nav");
        nav.className = "zk-crumb";
        nav.setAttribute("aria-label", text("Breadcrumb", "面包屑"));
        var localeRoot = root + (window.zkLocalePrefix || "");
        var html = "<a href='" + localeRoot + "' class='zk-crumb-home'><span class='zk-mark' aria-hidden='true'></span><span>" + text("Home", "首页") + "</span></a>";
        if (grp) html += "<span class='zk-crumb-sep' aria-hidden='true'>›</span>" +
            "<a href='" + localeRoot + "#group-" + grp.key + "'>" + grp.title + "</a>";
        html += "<span class='zk-crumb-sep' aria-hidden='true'>›</span>" +
            "<span class='zk-crumb-cur' aria-current='page'>" + tool.name + "</span>";
        nav.innerHTML = html;
        back.replaceWith(nav);
    }

    /* ── 记录最近访问工具（供首页 Craft Bento Dock 与 Cmd+K 面板使用）── */
    function recordRecent() {
        var tool = currentTool();
        if (!tool || !tool.path) return;
        tryLS(function () {
            var prev = JSON.parse(localStorage.getItem("zktool.recents") || "[]");
            if (!Array.isArray(prev)) prev = [];
            var next = [tool.path].concat(prev.filter(function (p) { return p !== tool.path; })).slice(0, 8);
            localStorage.setItem("zktool.recents", JSON.stringify(next));
        });
    }

    /* ── 全部工具下拉菜单（按分域分组）+ GitHub 按钮，挂在 .zk-actions ── */
    function mountNavButtons() {
        var host = document.querySelector(".top");
        if (!host) return;
        var box = host.querySelector(".zk-actions");
        if (!box) {
            box = document.createElement("div");
            box.className = "zk-actions";
            host.appendChild(box);
        }

        if (!box.querySelector(".zk-gh-btn")) {
            var gh = document.createElement("a");
            gh.className = "zk-icon-btn zk-gh-btn";
            gh.href = GITHUB_URL;
            gh.target = "_blank";
            gh.rel = "noopener noreferrer";
            gh.title = text("GitHub repository and issue tracker", "GitHub 仓库 · 反馈问题");
            gh.setAttribute("aria-label", text("GitHub repository and issue tracker", "GitHub 仓库，反馈问题"));
            gh.innerHTML = "<svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18.92-.26 1.9-.38 2.88-.39.98 0 1.96.13 2.88.39 2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.67.8.55A10.52 10.52 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z'/></svg>";
            box.appendChild(gh);
        }

        if (document.body && document.body.getAttribute("data-layout") === "workbench" && !box.querySelector(".zk-wide-btn")) {
            var wbtn = document.createElement("button");
            wbtn.type = "button";
            wbtn.className = "zk-icon-btn zk-wide-btn";
            var EXPAND_IC = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><polyline points='15 3 21 3 21 9'/><polyline points='9 21 3 21 3 15'/><line x1='21' y1='3' x2='14' y2='10'/><line x1='3' y1='21' x2='10' y2='14'/></svg>";
            var SHRINK_IC = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><polyline points='4 14 10 14 10 20'/><polyline points='20 10 14 10 14 4'/><line x1='14' y1='10' x2='21' y2='3'/><line x1='3' y1='21' x2='10' y2='14'/></svg>";
            function syncWide() {
                var on = document.body.classList.contains("zk-wide");
                var lbl = on ? text("Standard width", "恢复标准宽度") : text("Wide workspace", "切换宽屏工作区");
                wbtn.classList.toggle("is-active", on);
                wbtn.setAttribute("aria-pressed", on ? "true" : "false");
                wbtn.setAttribute("aria-label", lbl);
                wbtn.title = lbl;
                wbtn.innerHTML = on ? SHRINK_IC : EXPAND_IC;
            }
            wbtn.addEventListener("click", function () {
                document.body.classList.toggle("zk-wide");
                syncWide();
            });
            syncWide();
            box.insertBefore(wbtn, box.firstChild);
        }

        if (window.ZKTOOL_REGISTRY && window.ZKTOOL_GROUPS && !box.querySelector(".zk-nav-btn")) {
            var nbtn = document.createElement("button");
            nbtn.type = "button";
            nbtn.className = "zk-icon-btn zk-nav-btn";
            nbtn.title = text("All tools", "全部工具");
            nbtn.setAttribute("aria-label", text("All tools", "全部工具"));
            nbtn.setAttribute("aria-haspopup", "true");
            nbtn.setAttribute("aria-expanded", "false");
            nbtn.innerHTML = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/></svg>";
            nbtn.addEventListener("click", function () { toggleNavMenu(nbtn); });
            box.insertBefore(nbtn, box.firstChild);
        }
    }

    var dismissNav = null;
    function toggleNavMenu(anchor) {
        if (dismissNav) { dismissNav(); return; }
        var root = window.zkRoot || "../../";
        var localeRoot = root + (window.zkLocalePrefix || "");
        var navMenu = document.createElement("div");
        navMenu.id = "zk-nav-menu";
        navMenu.className = "zk-nav-menu";
        navMenu.setAttribute("role", "menu");
        var html = "";
        ZKTOOL_GROUPS.forEach(function (g) {
            var list = ZKTOOL_REGISTRY.filter(function (it) { return it.group === g.key && it.type === "tool"; });
            if (!list.length) return;
            html += "<div class='zk-nav-g'>" + g.title + "</div>";
            list.forEach(function (it) {
                var cur = PAGE.indexOf(it.path.replace(/\/$/, "")) !== -1;
                html += "<a role='menuitem' tabindex='-1' href='" + localeRoot + it.path + "'" + (cur ? " aria-current='page'" : "") + ">" + it.name + "</a>";
            });
        });
        navMenu.innerHTML = html;
        // Position the menu relative to the full header, even on narrow screens.
        anchor.closest(".top").appendChild(navMenu);
        anchor.setAttribute("aria-expanded", "true");
        anchor.setAttribute("aria-controls", navMenu.id);
        dismissNav = closeNavMenu;

        function closeNavMenu() {
            if (!navMenu) return;
            navMenu.remove(); navMenu = null; dismissNav = null;
            anchor.setAttribute("aria-expanded", "false");
            anchor.removeAttribute("aria-controls");
            document.removeEventListener("click", onDoc);
            document.removeEventListener("focusin", onDoc);
            document.removeEventListener("keydown", onKey);
        }
        function onDoc(e) {
            if (navMenu && !navMenu.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) closeNavMenu();
        }
        function onKey(e) {
            if (!navMenu) return;
            if (e.key === "Escape") { closeNavMenu(); anchor.focus(); return; }
            if (e.key === "Tab") { closeNavMenu(); anchor.focus(); return; }
            var mis = Array.prototype.slice.call(navMenu.querySelectorAll("[role=menuitem]"));
            var idx = mis.indexOf(document.activeElement), to = null;
            if (e.key === "ArrowDown") to = mis[(idx + 1) % mis.length];
            else if (e.key === "ArrowUp") to = mis[(idx - 1 + mis.length) % mis.length];
            else if (e.key === "Home") to = mis[0];
            else if (e.key === "End") to = mis[mis.length - 1];
            if (to) { e.preventDefault(); to.focus(); }
        }
        var first = navMenu.querySelector("[role=menuitem]");
        if (first) first.focus();
        document.addEventListener("keydown", onKey);
        document.addEventListener("click", onDoc);
        document.addEventListener("focusin", onDoc);
    }

    // Related tools are rendered at build time by LegacyDocument for both languages.
    function mountNav() {
        recordRecent();
        mountBreadcrumb();
        mountNavButtons();
    }

    function mountButtons() {
        var host = document.querySelector(".top");
        if (!host || manual()) return;
        var box = host.querySelector(".zk-actions");
        if (!box) {
            box = document.createElement("div");
            box.className = "zk-actions";
            host.appendChild(box);
        }

        /* 分享按钮：页面存在可分享控件时出现；hover 展示分享二维码 tip，点击复制链接 */
        if (stateFields().length && !box.querySelector(".zk-share-btn")) {
            var sbtn = document.createElement("button");
            sbtn.type = "button";
            sbtn.className = "zk-icon-btn zk-share-btn";
            sbtn.title = text("Copy a share link for the current state", "复制当前状态的分享链接");
            sbtn.setAttribute("aria-label", sbtn.title);
            sbtn.innerHTML = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/></svg>";
            sbtn.addEventListener("click", function () {
                if (sensitivePage) { previewSensitiveShare(); return; }
                var url = zkShare.encode();
                /* 长文本工具（qr-plain 页）状态超长时回退复制纯工具地址 */
                if (!url && qrPlainMode()) {
                    (window.copyText ? copyText(pageUrl()) : navigator.clipboard.writeText(pageUrl())).then(
                        function () { toast(text("Tool link copied because the content is too long", "内容过长，已复制工具地址")); },
                        function () { toast(text("Copy failed", "复制失败")); }
                    );
                    return;
                }
                if (!url) { toast(text("The content is too long to create a share link", "内容过长，无法生成分享链接")); return; }
                (window.copyText ? copyText(url) : navigator.clipboard.writeText(url)).then(
                    function () { toast(text("Share link copied", "分享链接已复制")); },
                    function () { toast(text("Copy failed", "复制失败")); }
                );
            });
            if (!sensitivePage) attachQrTip(sbtn);
            box.insertBefore(sbtn, box.firstChild);
        }

        /* 发送到…：页面有输出区（.output 或 data-zk-pipe-source）时出现 */
        var src = document.querySelector("[data-zk-pipe-source]") || document.querySelector(".output");
        if (!sensitivePage && src && window.ZKTOOL_REGISTRY && !box.querySelector(".zk-pipe-btn")) {
            var pbtn = document.createElement("button");
            pbtn.type = "button";
            pbtn.className = "zk-icon-btn zk-pipe-btn";
            pbtn.title = text("Send the result to another tool", "把结果发送到其他工具");
            pbtn.setAttribute("aria-label", pbtn.title);
            pbtn.setAttribute("aria-haspopup", "menu");
            pbtn.setAttribute("aria-expanded", "false");
            pbtn.innerHTML = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M22 2 11 13'/><path d='M22 2 15 22l-4-9-9-4Z'/></svg>";
            pbtn.addEventListener("click", function () { openPipeMenu(pbtn, src); });
            box.insertBefore(pbtn, box.firstChild);
        }
    }

    function sourceText(src) {
        return "value" in src && src.tagName !== "DIV" ? src.value : src.textContent;
    }

    /* ── 分享二维码 tip：hover/focus 分享按钮时本地生成当前状态链接的二维码 ──
       qrcode-generator 库按需加载（首次 hover 才请求本地 vendor），全程无网络生成。 */
    var qrLibPromise = null;
    function loadQrLib() {
        if (window.qrcode) return Promise.resolve();
        if (!qrLibPromise) {
            qrLibPromise = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = (window.zkRoot || "../../") + "assets/vendor/qrcode.min.js";
                s.onload = resolve;
                s.onerror = function () { qrLibPromise = null; reject(new Error("load fail")); };
                document.head.appendChild(s);
            });
        }
        return qrLibPromise;
    }

    /* 生成二维码 SVG 字符串；容量自适应纠错等级，超出二维码容量返回 null */
    function qrSvg(text) {
        var levels = ["M", "L"];
        for (var i = 0; i < levels.length; i++) {
            try {
                var qr = window.qrcode(0, levels[i]); /* typeNumber 0 = 自动选型 */
                qr.addData(text);
                qr.make();
                return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
            } catch (e) { /* 容量不足则降纠错级重试 */ }
        }
        return null;
    }

    /* 二维码内容模式：<body data-zk-qr-plain> 的页面（长文本/文档类工具）
       直接编码纯工具地址——状态编进二维码会密到难扫，扫码诉求只是在手机上打开工具。 */
    function qrPlainMode() { return document.body && document.body.hasAttribute("data-zk-qr-plain"); }
    function pageUrl() { return location.href.split(/[#?]/)[0]; }

    function attachQrTip(btn) {
        var tip = null, hideTimer = null, seq = 0;

        function hide() {
            hideTimer = setTimeout(function () {
                if (tip) { tip.remove(); tip = null; }
            }, 120);
        }
        function hideNow() {
            clearTimeout(hideTimer);
            if (tip) { tip.remove(); tip = null; }
        }

        function show() {
            clearTimeout(hideTimer);
            if (tip) return;
            var my = ++seq;
            tip = document.createElement("div");
            tip.className = "zk-qr-tip";
            tip.setAttribute("role", "tooltip");
            tip.style.cssText = "position:absolute;right:0;top:calc(100% + .5rem);z-index:1100;width:11.5rem;" +
                "padding:.75rem .75rem .55rem;border:1px solid var(--border,#e4e9f0);border-radius:14px;" +
                "background:var(--surface,#fff);box-shadow:0 16px 48px -16px rgba(0,0,0,.35);" +
                "text-align:center;opacity:0;transform:translateY(-4px);transition:opacity .18s,transform .18s";
            tip.innerHTML = "<div class='zk-qr-body' style='display:grid;place-items:center;min-height:10rem'>" +
                "<span style='font-size:.78rem;color:var(--text-3,#7a8aa0)'>生成中…</span></div>" +
                "<p style='margin:.5rem 0 0;font-size:.72rem;line-height:1.5;color:var(--text-2,#5b6b81)'>" +
                (qrPlainMode() ? "扫码在手机上打开此工具" : "扫码在手机上打开当前状态") + "</p>";
            /* tip 挂在按钮容器上，与发送菜单同套定位 */
            var wrap = btn.parentElement;
            wrap.style.position = "relative";
            wrap.appendChild(tip);
            tip.addEventListener("mouseenter", function () { clearTimeout(hideTimer); });
            tip.addEventListener("mouseleave", hide);
            requestAnimationFrame(function () {
                if (tip) { tip.style.opacity = "1"; tip.style.transform = "translateY(0)"; }
            });

            loadQrLib().then(function () {
                if (!tip || my !== seq) return;
                /* plain 模式编码纯工具地址：码点稀疏易扫；否则编码携带状态的分享链接 */
                var url = qrPlainMode() ? pageUrl() : zkShare.encode();
                var body = tip.querySelector(".zk-qr-body");
                var svg = url ? qrSvg(url) : null;
                if (!svg) {
                    body.innerHTML = "<span style='font-size:.78rem;color:var(--text-3,#7a8aa0);padding:0 .3rem'>内容过长，无法生成二维码<br>可点击按钮复制链接</span>";
                    return;
                }
                /* 白色衬底保证暗色模式下可扫 */
                body.innerHTML = "<div style='padding:.5rem;border-radius:10px;background:#fff;line-height:0'>" + svg + "</div>";
                var el = body.querySelector("svg");
                el.style.width = "9rem";
                el.style.height = "9rem";
            }, function () {
                if (tip && my === seq) tip.querySelector(".zk-qr-body").innerHTML =
                    "<span style='font-size:.78rem;color:var(--text-3,#7a8aa0)'>二维码组件加载失败</span>";
            });
        }

        btn.addEventListener("mouseenter", show);
        btn.addEventListener("mouseleave", hide);
        btn.addEventListener("focus", show);
        btn.addEventListener("blur", hide);
        /* 触屏没有 hover：点击（复制之余）也展示二维码，点击他处或 Esc 关闭 */
        btn.addEventListener("click", function () { show(); });
        document.addEventListener("click", function (e) {
            if (tip && !tip.contains(e.target) && e.target !== btn && !btn.contains(e.target)) hideNow();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && tip) hideNow();
        });
    }

    var dismissPipe = null;
    function openPipeMenu(anchor, src) {
        if (dismissPipe) { dismissPipe(); return; }
        var text = sourceText(src).trim();
        if (!text) { toast(EN ? "There is no result to send" : "当前没有可发送的内容"); return; }
        var items = window.ZKTOOL_REGISTRY.filter(function (it) {
            return it.type === "tool" && it.pipe !== false && PAGE.indexOf(it.path.replace(/\/$/, "")) === -1;
        });
        var pipeMenu = document.createElement("div");
        pipeMenu.className = "zk-pipe-menu";
        pipeMenu.setAttribute("role", "menu");
        pipeMenu.style.cssText = "position:absolute;right:0;top:calc(100% + .4rem);z-index:1100;min-width:14rem;max-height:19rem;overflow-y:auto;" +
            "padding:.4rem;border:1px solid var(--border,#e4e9f0);border-radius:12px;background:var(--surface,#fff);" +
            "box-shadow:0 16px 48px -16px rgba(0,0,0,.35)";
        items.forEach(function (it) {
            var mi = document.createElement("button");
            mi.type = "button";
            mi.setAttribute("role", "menuitem");
            mi.textContent = it.name;
            mi.style.cssText = "display:block;width:100%;text-align:left;font:inherit;font-size:.85rem;padding:.45rem .65rem;" +
                "border:none;border-radius:8px;background:transparent;color:var(--text,#1e293b);cursor:pointer";
            mi.addEventListener("mouseenter", function () { mi.style.background = "var(--surface-2,#f1f5f9)"; });
            mi.addEventListener("mouseleave", function () { mi.style.background = "transparent"; });
            mi.addEventListener("focus", function () { mi.style.background = "var(--surface-2,#f1f5f9)"; });
            mi.addEventListener("blur", function () { mi.style.background = "transparent"; });
            mi.addEventListener("click", function () { zkPipe.send(it.path, sourceText(src).trim()); });
            pipeMenu.appendChild(mi);
        });
        var wrap = anchor.parentElement;
        wrap.style.position = "relative";
        wrap.appendChild(pipeMenu);
        anchor.setAttribute("aria-expanded", "true");
        dismissPipe = closePipeMenu;

        function closePipeMenu() {
            if (!pipeMenu) return;
            pipeMenu.remove(); pipeMenu = null; dismissPipe = null;
            anchor.setAttribute("aria-expanded", "false");
            document.removeEventListener("click", onDoc);
            document.removeEventListener("focusin", onDoc);
            document.removeEventListener("keydown", onKey);
        }
        function onDoc(e) {
            if (pipeMenu && !pipeMenu.contains(e.target) && !anchor.contains(e.target)) closePipeMenu();
        }
        /* 键盘：↑/↓ 循环移动焦点，Home/End 跳两端，Esc 关闭并回焦到按钮 */
        function onKey(e) {
            if (!pipeMenu) return;
            if (e.key === "Escape") { closePipeMenu(); anchor.focus(); return; }
            var mis = Array.prototype.slice.call(pipeMenu.querySelectorAll("[role=menuitem]"));
            if (!mis.length) return;
            var idx = mis.indexOf(document.activeElement);
            var to = null;
            if (e.key === "ArrowDown") to = mis[(idx + 1) % mis.length];
            else if (e.key === "ArrowUp") to = mis[(idx - 1 + mis.length) % mis.length];
            else if (e.key === "Home") to = mis[0];
            else if (e.key === "End") to = mis[mis.length - 1];
            if (to) { e.preventDefault(); to.focus(); to.scrollIntoView({ block: "nearest" }); }
        }
        var first = pipeMenu.querySelector("[role=menuitem]");
        if (first) first.focus();
        document.addEventListener("keydown", onKey);
        document.addEventListener("click", onDoc);
        document.addEventListener("focusin", onDoc);
    }

    /* ── PWA：工具页也注册站点根的 service worker ──
       多数访客经搜索直达工具页、不经过首页，在这里注册才能兑现离线承诺。
       updateViaCache:none 让浏览器每次都绕过 HTTP 缓存检查 sw.js，发布即生效。
       首页自带注册（含新版本刷新提示），重复 register 同一 URL 是幂等的。 */
    function registerSW() {
        if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
        var root = window.zkRoot || "../../";
        navigator.serviceWorker.register(root + "sw.js", { updateViaCache: "none" }).then(function (reg) {
            reg.addEventListener("updatefound", function () {
                var nw = reg.installing;
                if (!nw) return;
                nw.addEventListener("statechange", function () {
                    /* 新 SW 装好且当前页面已有旧 SW 控制 → 站点有新版本 */
                    if (nw.state === "installed" && navigator.serviceWorker.controller) toast(text("A new version is available. Refresh to update.", "站点有新版本，刷新页面即可更新"));
                });
            });
        }).catch(function () { /* 注册失败不影响使用 */ });
    }

    /* ── 5. 全站自定义下拉菜单（接管原生 <select>）── */
    var activeSelect = null;

    function closeActiveSelect(restoreFocus) {
        if (!activeSelect) return;
        var cur = activeSelect;
        activeSelect = null;
        cur.btn.setAttribute("aria-expanded", "false");
        cur.btn.removeAttribute("aria-controls");
        if (cur.pop && cur.pop.parentNode) cur.pop.parentNode.removeChild(cur.pop);
        document.removeEventListener("mousedown", cur.onDocDown, true);
        document.removeEventListener("keydown", cur.onKeyDown, true);
        window.removeEventListener("resize", cur.onViewport);
        window.removeEventListener("scroll", cur.onScroll, true);
        if (restoreFocus && cur.btn && !cur.btn.disabled && cur.btn.focus) {
            try { cur.btn.focus({ preventScroll: true }); } catch (e) { cur.btn.focus(); }
        }
    }

    function enhanceSelect(sel) {
        if (!sel || sel._zkEnhanced || sel.multiple || (sel.size && sel.size > 1) || sel.hasAttribute("data-zk-native")) return;
        if (!sel.parentNode) return;
        sel._zkEnhanced = true;

        var wrap = document.createElement("div");
        wrap.className = "zk-select" + (sel.className ? " " + sel.className : "");
        if (sel.style && sel.style.cssText) {
            wrap.style.cssText = sel.style.cssText;
            if (sel.style.display === "inline-block" || sel.style.display === "inline-flex") wrap.style.marginTop = "0";
        }

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "zk-select-btn";
        btn.setAttribute("aria-haspopup", "listbox");
        btn.setAttribute("aria-expanded", "false");

        var labelSpan = document.createElement("span");
        labelSpan.className = "zk-select-label";

        var arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        arrow.setAttribute("class", "zk-select-arrow");
        arrow.setAttribute("viewBox", "0 0 24 24");
        arrow.setAttribute("fill", "none");
        arrow.setAttribute("stroke", "currentColor");
        arrow.setAttribute("stroke-width", "2.2");
        arrow.setAttribute("stroke-linecap", "round");
        arrow.setAttribute("stroke-linejoin", "round");
        arrow.setAttribute("aria-hidden", "true");
        arrow.innerHTML = "<polyline points='6 9 12 15 18 9'/>";

        btn.appendChild(labelSpan);
        btn.appendChild(arrow);

        sel.parentNode.insertBefore(wrap, sel);
        wrap.appendChild(btn);
        wrap.appendChild(sel);

        sel.className = (sel.className ? sel.className + " " : "") + "zk-select-native";
        sel.tabIndex = -1;
        sel.setAttribute("aria-hidden", "true");

        function sync() {
            var ariaLabel = sel.getAttribute("aria-label");
            if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
            btn.disabled = !!sel.disabled;
            var opts = sel.options || [];
            var idx = sel.selectedIndex;
            var picked = (idx >= 0 && idx < opts.length) ? opts[idx] : (opts[0] || null);
            labelSpan.textContent = picked ? picked.textContent : "";
            btn.title = labelSpan.textContent;
            if (activeSelect && activeSelect.sel === sel) {
                if (sel.disabled || !opts.length) closeActiveSelect(false);
                else activeSelect.rebuild();
            }
        }

        if (typeof HTMLSelectElement !== "undefined") {
            try {
                var proto = HTMLSelectElement.prototype;
                ["value", "selectedIndex", "disabled"].forEach(function (prop) {
                    var desc = Object.getOwnPropertyDescriptor(proto, prop);
                    if (desc && desc.get && desc.set) {
                        Object.defineProperty(sel, prop, {
                            configurable: true,
                            enumerable: true,
                            get: function () { return desc.get.call(this); },
                            set: function (v) { desc.set.call(this, v); sync(); }
                        });
                    }
                });
            } catch (e) { /* 环境不支持属性拦截时回退事件与观察器 */ }
        }

        sel.addEventListener("change", sync);
        sel.addEventListener("input", sync);
        sel.addEventListener("focus", function () {
            if (!sel.disabled) btn.focus();
        });

        if (typeof MutationObserver !== "undefined") {
            var mo = new MutationObserver(sync);
            mo.observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "aria-label"] });
        }

        function openMenu() {
            if (sel.disabled || !sel.options || !sel.options.length) return;
            closeActiveSelect(false);

            var pop = document.createElement("div");
            pop.className = "zk-select-popover";

            var searchable = sel.options.length >= 8;
            var searchInput = null;
            if (searchable) {
                var sw = document.createElement("div");
                sw.className = "zk-select-search-wrap";
                searchInput = document.createElement("input");
                searchInput.type = "search";
                searchInput.className = "zk-select-search";
                searchInput.autocomplete = "off";
                searchInput.spellcheck = false;
                searchInput.setAttribute("data-zk-off", "");
                searchInput.placeholder = text("Filter options...", "搜索选项…");
                searchInput.setAttribute("aria-label", searchInput.placeholder);
                sw.appendChild(searchInput);
                pop.appendChild(sw);
            }

            var listEl = document.createElement("div");
            listEl.className = "zk-select-list";
            // Only one popup is mounted at a time.
            listEl.id = "zk-select-list";
            listEl.tabIndex = -1;
            listEl.setAttribute("role", "listbox");
            listEl.setAttribute("aria-label", btn.getAttribute("aria-label") || text("Options", "选项"));
            btn.setAttribute("aria-controls", listEl.id);
            if (searchInput) {
                searchInput.setAttribute("role", "combobox");
                searchInput.setAttribute("aria-expanded", "true");
                searchInput.setAttribute("aria-controls", listEl.id);
            }
            pop.appendChild(listEl);

            var enabledButtons = [];
            var activeIdx = -1;

            function setHighlight(nextIdx, scroll) {
                if (!enabledButtons.length) { activeIdx = -1; return; }
                if (nextIdx < 0) nextIdx = enabledButtons.length - 1;
                if (nextIdx >= enabledButtons.length) nextIdx = 0;
                activeIdx = nextIdx;
                var current = enabledButtons[activeIdx];
                if (current) {
                    listEl.setAttribute("aria-activedescendant", current.id);
                    if (searchInput) searchInput.setAttribute("aria-activedescendant", current.id);
                }
                enabledButtons.forEach(function (b, i) {
                    b.classList.toggle("is-active", i === activeIdx);
                });
                if (scroll && enabledButtons[activeIdx] && enabledButtons[activeIdx].scrollIntoView) {
                    enabledButtons[activeIdx].scrollIntoView({ block: "nearest" });
                }
            }

            function selectOptionIndex(optIdx) {
                var prev = sel.selectedIndex;
                sel.selectedIndex = optIdx;
                sync();
                closeActiveSelect(true);
                if (optIdx !== prev) {
                    sel.dispatchEvent(new Event("input", { bubbles: true }));
                    sel.dispatchEvent(new Event("change", { bubbles: true }));
                }
            }

            function createOptionButton(opt, optIdx, isDisabled) {
                var item = document.createElement("button");
                item.type = "button";
                item.className = "zk-select-opt";
                item.id = "zk-select-option-" + optIdx;
                item.tabIndex = -1;
                item.setAttribute("role", "option");
                var isSelected = optIdx === sel.selectedIndex;
                item.setAttribute("aria-selected", isSelected ? "true" : "false");
                if (isDisabled) {
                    item.disabled = true;
                    item.setAttribute("aria-disabled", "true");
                }
                item.dataset.optIndex = String(optIdx);

                var span = document.createElement("span");
                span.className = "zk-select-opt-text";
                span.textContent = opt.textContent;

                var chk = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                chk.setAttribute("class", "zk-select-check");
                chk.setAttribute("viewBox", "0 0 24 24");
                chk.setAttribute("fill", "none");
                chk.setAttribute("stroke", "currentColor");
                chk.setAttribute("stroke-width", "2.5");
                chk.setAttribute("stroke-linecap", "round");
                chk.setAttribute("stroke-linejoin", "round");
                chk.setAttribute("aria-hidden", "true");
                chk.innerHTML = "<polyline points='20 6 9 17 4 12'/>";

                item.appendChild(span);
                item.appendChild(chk);

                if (!isDisabled) {
                    var pos = enabledButtons.length;
                    enabledButtons.push(item);
                    if (isSelected && activeIdx === -1) activeIdx = pos;
                    item.addEventListener("mouseenter", function () { setHighlight(pos, false); });
                    item.addEventListener("click", function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        selectOptionIndex(optIdx);
                    });
                }
                return item;
            }

            function buildList() {
                var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
                listEl.innerHTML = "";
                listEl.removeAttribute("aria-activedescendant");
                if (searchInput) searchInput.removeAttribute("aria-activedescendant");
                enabledButtons = [];
                activeIdx = -1;
                var allOpts = Array.prototype.slice.call(sel.options);
                var count = 0;

                function matches(opt, groupLabel) {
                    if (!q) return true;
                    return opt.textContent.toLowerCase().indexOf(q) !== -1 ||
                        String(opt.value).toLowerCase().indexOf(q) !== -1 ||
                        (groupLabel && groupLabel.toLowerCase().indexOf(q) !== -1);
                }

                Array.prototype.forEach.call(sel.children, function (node) {
                    if (node.tagName === "OPTGROUP") {
                        var glabel = node.getAttribute("label") || "";
                        var gDis = !!node.disabled;
                        var matchedItems = [];
                        Array.prototype.forEach.call(node.children, function (opt) {
                            if (opt.tagName !== "OPTION" || !matches(opt, glabel)) return;
                            var idx = allOpts.indexOf(opt);
                            matchedItems.push(createOptionButton(opt, idx, gDis || !!opt.disabled));
                        });
                        if (matchedItems.length) {
                            if (glabel) {
                                var gh = document.createElement("div");
                                gh.className = "zk-select-group";
                                gh.textContent = glabel;
                                listEl.appendChild(gh);
                            }
                            matchedItems.forEach(function (el) { listEl.appendChild(el); count++; });
                        }
                    } else if (node.tagName === "OPTION") {
                        if (!matches(node, "")) return;
                        var idx = allOpts.indexOf(node);
                        listEl.appendChild(createOptionButton(node, idx, !!node.disabled));
                        count++;
                    }
                });

                if (!count) {
                    var empty = document.createElement("div");
                    empty.className = "zk-select-empty";
                    empty.textContent = text("No matching options", "无匹配选项");
                    listEl.appendChild(empty);
                } else {
                    setHighlight(activeIdx >= 0 ? activeIdx : 0, true);
                }
            }

            function reposition() {
                var rect = btn.getBoundingClientRect();
                var vw = window.innerWidth || document.documentElement.clientWidth;
                var vh = window.innerHeight || document.documentElement.clientHeight;
                if (rect.bottom < 0 || rect.top > vh) { closeActiveSelect(false); return; }

                var minW = Math.min(vw - 16, Math.max(rect.width, searchable ? 220 : 136));
                var maxW = Math.min(vw - 16, Math.max(rect.width, 340));
                pop.style.minWidth = minW + "px";
                pop.style.maxWidth = maxW + "px";

                var spaceBelow = vh - rect.bottom - 10;
                var spaceAbove = rect.top - 10;
                var extra = searchable ? 52 : 12;
                if (spaceBelow < 200 && spaceAbove > spaceBelow) {
                    pop.style.top = "auto";
                    pop.style.bottom = (vh - rect.top + 6) + "px";
                    listEl.style.maxHeight = Math.max(96, Math.min(280, spaceAbove - extra)) + "px";
                } else {
                    pop.style.bottom = "auto";
                    pop.style.top = (rect.bottom + 6) + "px";
                    listEl.style.maxHeight = Math.max(96, Math.min(280, spaceBelow - extra)) + "px";
                }

                var pw = pop.offsetWidth || minW;
                var left = Math.max(8, Math.min(rect.left, vw - pw - 8));
                pop.style.left = left + "px";
            }

            function onDocDown(e) {
                if (!pop.contains(e.target) && !wrap.contains(e.target)) closeActiveSelect(false);
            }

            function onScroll(e) {
                if (pop.contains(e.target)) return;
                reposition();
            }

            function onKeyDown(e) {
                if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeActiveSelect(true); return; }
                if (e.key === "Tab") { closeActiveSelect(true); return; }
                if (e.key === "ArrowDown") { e.preventDefault(); setHighlight(activeIdx + 1, true); return; }
                if (e.key === "ArrowUp") { e.preventDefault(); setHighlight(activeIdx - 1, true); return; }
                if (e.key === "Home" && (!searchInput || !searchInput.value)) { e.preventDefault(); setHighlight(0, true); return; }
                if (e.key === "End" && (!searchInput || !searchInput.value)) { e.preventDefault(); setHighlight(enabledButtons.length - 1, true); return; }
                if (e.key === "Enter" || (e.key === " " && document.activeElement !== searchInput)) {
                    if (activeIdx >= 0 && enabledButtons[activeIdx]) {
                        e.preventDefault();
                        selectOptionIndex(Number(enabledButtons[activeIdx].dataset.optIndex));
                    }
                }
            }

            if (searchInput) {
                searchInput.addEventListener("input", function () {
                    buildList();
                    reposition();
                });
            }

            buildList();
            document.body.appendChild(pop);
            btn.setAttribute("aria-expanded", "true");
            reposition();

            if (activeIdx >= 0 && enabledButtons[activeIdx] && enabledButtons[activeIdx].scrollIntoView) {
                enabledButtons[activeIdx].scrollIntoView({ block: "nearest" });
            }
            var focusTarget = searchInput && window.matchMedia && window.matchMedia("(pointer: fine)").matches
                ? searchInput : listEl;
            focusTarget.focus({ preventScroll: true });

            activeSelect = {
                sel: sel,
                btn: btn,
                pop: pop,
                rebuild: function () { buildList(); reposition(); },
                onDocDown: onDocDown,
                onKeyDown: onKeyDown,
                onViewport: reposition,
                onScroll: onScroll
            };

            document.addEventListener("mousedown", onDocDown, true);
            document.addEventListener("keydown", onKeyDown, true);
            window.addEventListener("resize", reposition);
            window.addEventListener("scroll", onScroll, true);
        }

        btn.addEventListener("click", function (e) {
            e.preventDefault();
            if (activeSelect && activeSelect.sel === sel) closeActiveSelect(false);
            else openMenu();
        });

        btn.addEventListener("keydown", function (e) {
            if (!activeSelect && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                openMenu();
            }
        });

        sync();
    }

    function mountSelects(root) {
        var scope = root || document;
        if (!scope || !scope.querySelectorAll) return;
        var list = scope.querySelectorAll("select");
        for (var i = 0; i < list.length; i++) enhanceSelect(list[i]);
    }

    function init() {
        // Preserve any shared input encoded in the URL fragment.
        var skip = document.querySelector(".zk-skip");
        if (skip) skip.addEventListener("click", function (event) {
            var target = document.getElementById("tool-workspace");
            if (!target) return;
            event.preventDefault();
            target.focus({ preventScroll: true });
            target.scrollIntoView({ block: "start" });
        });
        var fromShare = manual() ? /^#(code|zk)=/.test(location.hash) : zkShare.restore();
        if (!fromShare) {
            /* 管道数据（一次性 sessionStorage，不落盘 localStorage）或 PWA share_target 的 ?text= 参数，注入首个输入区 */
            var piped = zkPipe.receive();
            if (piped === null && !manual()) {
                var qs = new URLSearchParams(location.search);
                if (qs.has("text")) piped = qs.get("text");
            }
            if (piped !== null) {
                var target = document.querySelector("[data-zk-pipe]") ||
                    document.querySelector("textarea[id]") ||
                    document.querySelector("input[id]:not([type='checkbox']):not([type='radio']):not([type='number']):not([type='range']):not([type='file']):not([type='hidden'])");
                if (target) {
                    target.value = piped;
                    target.dispatchEvent(new Event("input", { bubbles: true }));
                    target.dispatchEvent(new Event("change", { bubbles: true }));
                    if (PAGE.indexOf("tools/json-formatter") !== -1) {
                        var fmtBtn = document.getElementById("btnFormat");
                        if (fmtBtn) fmtBtn.click();
                    }
                }
            }
        }
        if (!manual()) initDraft(fromShare);
        mountSelects();
        Array.prototype.forEach.call(document.querySelectorAll(".output"), function (el) {
            if (!el.hasAttribute("data-empty")) {
                el.setAttribute("data-empty", text("Output will appear here…", "结果将显示在这里…"));
            }
        });
        mountPrivacyControls();
        mountButtons();
        mountNav();
        registerSW();
    }

    window.zkShare = zkShare;
    window.zkPipe = zkPipe;
    window.zkToast = toast;
    window.zkMountSelects = mountSelects;

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();

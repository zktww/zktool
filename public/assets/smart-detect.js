/* zktool 智能输入/粘贴特征识别（Smart Paste / Smart Detection）。
   供首页搜索框与全局 Cmd+K 命令面板共用：纯本地匹配高频格式并通过 sessionStorage
   一次性管道（zktool.pipe）带入对应工具，不将敏感内容写入 URL。 */
(function (global) {
    "use strict";

    var PIPE_KEY = "zktool.pipe";

    function looksLikeIPv6(s) {
        var clean = s.replace(/^\[|\](?:\/\d{1,3})?$/g, "");
        var slash = clean.indexOf("/");
        if (slash !== -1) {
            var p = clean.slice(slash + 1);
            if (!/^\d{1,3}$/.test(p) || parseInt(p, 10) > 128) return false;
            clean = clean.slice(0, slash);
        }
        var zone = clean.indexOf("%");
        if (zone > 0) clean = clean.slice(0, zone);
        if (clean.indexOf(":") === -1 || /:::/.test(clean)) return false;
        var dbl = clean.split("::");
        if (dbl.length > 2) return false;
        var left = dbl[0] ? dbl[0].split(":") : [];
        var right = dbl.length === 2 && dbl[1] ? dbl[1].split(":") : [];
        var tail = dbl.length === 2 ? right : left;
        var v4Groups = 0;
        if (tail.length && tail[tail.length - 1].indexOf(".") !== -1) {
            var v4 = tail.pop();
            var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v4);
            if (!m) return false;
            for (var k = 1; k <= 4; k++) if (parseInt(m[k], 10) > 255) return false;
            v4Groups = 2;
        }
        var all = left.concat(right);
        for (var i = 0; i < all.length; i++) {
            if (!/^[0-9a-fA-F]{1,4}$/.test(all[i])) return false;
        }
        var total = all.length + v4Groups;
        return dbl.length === 2 ? (total >= 1 && total <= 7 || clean === "::") : total === 8;
    }

    function looksLikeIPv4CidrOrIp(s) {
        var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/.exec(s);
        if (!m) return null;
        for (var i = 1; i <= 4; i++) {
            if (parseInt(m[i], 10) > 255) return null;
        }
        if (m[5] !== undefined) {
            var p = parseInt(m[5], 10);
            if (p > 32) return null;
            return { isCidr: true, payload: s };
        }
        return { isCidr: false, payload: s + "/24" };
    }

    function detect(raw, locale) {
        var text = String(raw || "").trim();
        if (text.length < 6) return null;
        var en = locale === "en";
        function hit(path, zhLabel, enLabel, payload) {
            return {
                path: path,
                label: en ? enLabel : zhLabel,
                payload: payload !== undefined ? payload : text
            };
        }

        /* 1. Hidden zero-width / variation-selector / Unicode Tag steganography */
        var zwMatches = text.match(/[\u200B-\u200F\u2060-\u2064\uFE00-\uFE0F]|[\uDB40][\uDC00-\uDDFF]/g);
        if (zwMatches && zwMatches.length >= 3) {
            return hit("tools/unicode-inspector/", "检测到隐藏零宽字符隐写", "Detected hidden zero-width characters");
        }

        /* 2. JWT Token */
        if (/^eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]*$/.test(text)) {
            return hit("tools/jwt-decoder/", "检测到 JWT Token", "Detected JWT Token");
        }

        /* 3. X.509 PEM Certificate */
        if (/-----BEGIN CERTIFICATE-----/.test(text)) {
            return hit("tools/cert-decoder/", "检测到 PEM SSL/TLS 证书", "Detected PEM SSL/TLS Certificate");
        }

        /* 4. cURL Command */
        if (/^curl(?:\.exe)?\s+(?:-[A-Za-z-]|['"]?https?:\/\/)/i.test(text)) {
            return hit("tools/curl-parser/", "检测到 cURL 请求命令", "Detected cURL Command");
        }

        /* 5. docker run Command */
        if (/^docker\s+(?:container\s+)?run\s+/i.test(text)) {
            return hit("tools/docker-compose-converter/", "检测到 docker run 命令", "Detected docker run Command");
        }

        /* 6. SPF / DMARC DNS TXT Record */
        if (/^"?v=(?:spf1|DMARC1)\b/i.test(text)) {
            return hit("tools/dns-lookup/", "检测到 DNS SPF / DMARC 记录", "Detected DNS SPF / DMARC Record");
        }

        /* 7. User-Agent String (single line) */
        if (text.indexOf("\n") === -1 && (/^Mozilla\/5\.0\s*\([^)]+\)/i.test(text) || /^(?:Dalvik|Opera|PostmanRuntime|python-requests|Go-http-client)\/\d/i.test(text))) {
            return hit("tools/ua-parser/", "检测到 User-Agent 字符串", "Detected User-Agent String");
        }

        /* 8. Raw HTTP Request / Response Headers */
        if (
            /^HTTP\/[123](?:\.\d)?\s+\d{3}\b/i.test(text) ||
            /^(?:GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\s+\S+\s+HTTP\/\d/i.test(text) ||
            /^(?:Set-Cookie|Content-Security-Policy|Cache-Control|Strict-Transport-Security|Access-Control-Allow-Origin):\s*\S+/i.test(text) ||
            (text.indexOf("\n") !== -1 && /^(?:[A-Za-z0-9-]+|:[a-z]+):\s*.+\r?\n(?:[A-Za-z0-9-]+|:[a-z]+):\s*.+/m.test(text) && !/^\s*[{[]/.test(text))
        ) {
            return hit("tools/http-header-analyzer/", "检测到 HTTP 原始报文头", "Detected Raw HTTP Headers");
        }

        /* 9. IPv4 CIDR or IPv4 Address */
        if (text.indexOf("\n") === -1) {
            var v4 = looksLikeIPv4CidrOrIp(text);
            if (v4) {
                return hit(
                    "tools/cidr-calculator/",
                    v4.isCidr ? "检测到 IPv4 CIDR 网段" : "检测到 IPv4 地址（按 /24 预览网段）",
                    v4.isCidr ? "Detected IPv4 CIDR Subnet" : "Detected IPv4 Address (/24 preview)",
                    v4.payload
                );
            }
            if (looksLikeIPv6(text)) {
                return hit("tools/ipv6-calculator/", "检测到 IPv6 地址或前缀", "Detected IPv6 Address / Prefix");
            }
        }

        /* 10. Unix Timestamp (10-digit seconds or 13-digit milliseconds) */
        if (/^(?:1\d{9}|2[0-5]\d{8})(?:\d{3})?$/.test(text)) {
            return hit("tools/timestamp-converter/", "检测到 Unix 时间戳", "Detected Unix Timestamp");
        }

        /* 11. Mainland China Resident ID (17 or 18 chars) vs Unified Social Credit Code */
        var compactId = text.replace(/[\s-]+/g, "");
        if (/^[1-8]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[0-9Xx]?$/.test(compactId)) {
            return hit("tools/id-card-checker/", "检测到居民身份证号格式", "Detected Chinese ID Number", compactId);
        }
        if (/^(?:1[1239]|2[19]|3[1-7]|4[15]|5[1-59]|6[129]|7[129]|8[129]|9[123]|A[19]|N[1239]|Y1)[1-8]\d{5}[0-9A-HJ-NPQRTUWXY]{9,10}$/i.test(compactId) && /[A-Za-z]|^9[123]/.test(compactId)) {
            return hit("tools/credit-code-checker/", "检测到统一社会信用代码", "Detected Unified Social Credit Code", compactId.toUpperCase());
        }

        /* 12. Valid JSON Object or Array */
        if ((text.charAt(0) === "{" && text.charAt(text.length - 1) === "}") || (text.charAt(0) === "[" && text.charAt(text.length - 1) === "]")) {
            try {
                var parsed = JSON.parse(text);
                if (parsed && typeof parsed === "object") {
                    return hit("tools/json-formatter/", "检测到 JSON 数据", "Detected JSON Payload");
                }
            } catch (e) {}
        }

        /* 13. URL with query parameters or percent-encoding */
        if (text.indexOf("\n") === -1 && (/^https?:\/\/\S+\?\S+=/i.test(text) || (!/\s/.test(text) && (text.match(/%[0-9A-Fa-f]{2}/g) || []).length >= 2))) {
            return hit("tools/url-codec/", "检测到带参数或编码 URL", "Detected Query / Encoded URL");
        }

        /* 14. Garbled Chinese Mojibake signatures */
        if (/锟斤拷|烫烫烫|(?:[Ãåäçé][\u0080-\u00BF\u20AC-\u2122]){2,}|(?:浣犲|娴嬭瘯|涓枃|缂栫爜|璁剧疆|鏁版嵁|绯荤粺)/.test(text)) {
            return hit("tools/mojibake-fixer/", "检测到疑似中文编码乱码", "Detected Garbled Mojibake Text");
        }

        /* 15. Morse Code sequence (at least 2 space/slash-separated dot-dash groups) */
        if (/^(?:[.·•\-—–_]{1,21})(?:(?:\s+|\s*\/\s*)[.·•\-—–_]{1,21})+$/.test(text) && /[.·•]/.test(text) && /[\-—–_]/.test(text)) {
            return hit("tools/morse-code/", "检测到摩斯密码电码", "Detected Morse Code");
        }

        return null;
    }

    function openWithPayload(match, rootPrefix) {
        if (!match || !match.path) return;
        try {
            sessionStorage.setItem(PIPE_KEY, JSON.stringify({ to: match.path, text: String(match.payload) }));
        } catch (e) {}
        location.href = (rootPrefix || "/") + match.path;
    }

    global.zkSmartDetect = detect;
    global.zkSmartOpen = openWithPayload;
})(typeof window !== "undefined" ? window : this);

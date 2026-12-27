(function (root) {
    "use strict";

    var NUM_RE = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/;

    function analyzeDecimal(raw) {
        var m = NUM_RE.exec(raw);
        if (!m) return { exact: String(raw), isZero: false, isInteger: false };
        var neg = m[1] === "-";
        var intPart = m[2];
        var fracPart = m[3] || "";
        var expPart = m[4] || "0";
        var digits = (intPart + fracPart).replace(/^0+/, "");
        if (digits === "") {
            return { exact: "0", isZero: true, isInteger: true };
        }
        var tz = 0;
        while (tz < digits.length && digits.charCodeAt(digits.length - 1 - tz) === 48) tz++;
        var sig = tz > 0 ? digits.slice(0, digits.length - tz) : digits;
        var exp = BigInt(expPart) - BigInt(fracPart.length) + BigInt(tz);
        return {
            exact: (neg ? "-" : "+") + sig + "e" + exp.toString(),
            isZero: false,
            isInteger: exp >= 0n
        };
    }

    function checkPrecisionLoss(raw, dec) {
        var d = dec || analyzeDecimal(raw);
        var n = Number(raw);
        if (!Number.isFinite(n)) return true;
        if (!d.isZero && n === 0) return true;
        if (d.isInteger && !Number.isSafeInteger(n)) return true;
        return analyzeDecimal(String(n)).exact !== d.exact;
    }

    function JsonNum(raw) {
        this.raw = raw;
        this.num = Number(raw);
        this._dec = null;
        this._imprecise = null;
    }

    JsonNum.prototype._ensure = function () {
        if (!this._dec) this._dec = analyzeDecimal(this.raw);
        return this._dec;
    };

    Object.defineProperties(JsonNum.prototype, {
        exact: {
            get: function () { return this._ensure().exact; }
        },
        isInteger: {
            get: function () { return this._ensure().isInteger && !/\./.test(this.raw); }
        },
        isMathematicalInteger: {
            get: function () { return this._ensure().isInteger; }
        },
        imprecise: {
            get: function () {
                if (this._imprecise === null) {
                    this._imprecise = checkPrecisionLoss(this.raw, this._ensure());
                }
                return this._imprecise;
            }
        }
    });

    JsonNum.prototype.toString = function () { return this.raw; };
    JsonNum.prototype.valueOf = function () { return this.num; };

    function isNumber(v) {
        return v instanceof JsonNum;
    }

    function parse(text) {
        // Delegate strict RFC 8259 syntax validation and native line/column error messages to JSON.parse first.
        JSON.parse(text);

        var pos = 0;
        var len = text.length;

        function skipWs() {
            while (pos < len) {
                var c = text.charCodeAt(pos);
                if (c === 32 || c === 9 || c === 10 || c === 13) pos++;
                else break;
            }
        }

        function readString() {
            var start = pos;
            pos++; // opening quote
            while (pos < len) {
                var c = text.charCodeAt(pos);
                if (c === 34) {
                    pos++;
                    return JSON.parse(text.slice(start, pos));
                }
                if (c === 92) pos += 2;
                else pos++;
            }
            return JSON.parse(text.slice(start));
        }

        function readNumber() {
            var start = pos;
            while (pos < len) {
                var c = text.charCodeAt(pos);
                if ((c >= 48 && c <= 57) || c === 45 || c === 43 || c === 46 || c === 101 || c === 69) pos++;
                else break;
            }
            return new JsonNum(text.slice(start, pos));
        }

        function readArray() {
            pos++; // [
            skipWs();
            var arr = [];
            if (text.charCodeAt(pos) === 93) { pos++; return arr; }
            while (pos < len) {
                arr.push(readValue());
                skipWs();
                if (text.charCodeAt(pos) === 44) { pos++; continue; }
                if (text.charCodeAt(pos) === 93) { pos++; break; }
            }
            return arr;
        }

        function readObject() {
            pos++; // {
            skipWs();
            var obj = {};
            if (text.charCodeAt(pos) === 125) { pos++; return obj; }
            while (pos < len) {
                skipWs();
                var key = readString();
                skipWs();
                pos++; // :
                var val = readValue();
                Object.defineProperty(obj, key, {
                    value: val,
                    writable: true,
                    enumerable: true,
                    configurable: true
                });
                skipWs();
                if (text.charCodeAt(pos) === 44) { pos++; continue; }
                if (text.charCodeAt(pos) === 125) { pos++; break; }
            }
            return obj;
        }

        function readValue() {
            skipWs();
            var c = text.charCodeAt(pos);
            if (c === 123) return readObject();
            if (c === 91) return readArray();
            if (c === 34) return readString();
            if (c === 116) { pos += 4; return true; }
            if (c === 102) { pos += 5; return false; }
            if (c === 110) { pos += 4; return null; }
            return readNumber();
        }

        return readValue();
    }

    function resolveIndent(space) {
        if (typeof space === "number") {
            var n = Math.max(0, Math.min(10, Math.floor(space)));
            return n > 0 ? new Array(n + 1).join(" ") : "";
        }
        if (typeof space === "string") return space.slice(0, 10);
        return "";
    }

    function stringify(value, space) {
        var unit = resolveIndent(space);
        var pretty = unit.length > 0;

        function ser(v, curIndent) {
            if (v === null) return "null";
            if (v instanceof JsonNum) return v.raw;
            var t = typeof v;
            if (t === "boolean") return v ? "true" : "false";
            if (t === "number") return Number.isFinite(v) ? String(v) : "null";
            if (t === "string") return JSON.stringify(v);
            if (Array.isArray(v)) {
                if (v.length === 0) return "[]";
                if (!pretty) {
                    var outA = new Array(v.length);
                    for (var i = 0; i < v.length; i++) {
                        var el = ser(v[i], "");
                        outA[i] = el === undefined ? "null" : el;
                    }
                    return "[" + outA.join(",") + "]";
                }
                var nextA = curIndent + unit;
                var linesA = new Array(v.length);
                for (var j = 0; j < v.length; j++) {
                    var elP = ser(v[j], nextA);
                    linesA[j] = nextA + (elP === undefined ? "null" : elP);
                }
                return "[\n" + linesA.join(",\n") + "\n" + curIndent + "]";
            }
            if (t === "object") {
                var keys = Object.keys(v);
                var pairs = [];
                var nextO = pretty ? curIndent + unit : "";
                for (var k = 0; k < keys.length; k++) {
                    var key = keys[k];
                    var sv = ser(v[key], nextO);
                    if (sv === undefined) continue;
                    if (pretty) pairs.push(nextO + JSON.stringify(key) + ": " + sv);
                    else pairs.push(JSON.stringify(key) + ":" + sv);
                }
                if (pairs.length === 0) return "{}";
                if (!pretty) return "{" + pairs.join(",") + "}";
                return "{\n" + pairs.join(",\n") + "\n" + curIndent + "}";
            }
            return undefined;
        }

        return ser(value, "");
    }

    function canonicalKey(value) {
        if (value === null) return "null";
        if (value instanceof JsonNum) return "n:" + value.exact;
        var t = typeof value;
        if (t === "number") {
            return Number.isFinite(value) ? "n:" + analyzeDecimal(String(value)).exact : "n:" + String(value);
        }
        if (t === "boolean") return value ? "b:1" : "b:0";
        if (t === "string") return "s:" + JSON.stringify(value);
        if (Array.isArray(value)) {
            return "[" + value.map(canonicalKey).join(",") + "]";
        }
        if (t === "object") {
            var keys = Object.keys(value).sort();
            return "{" + keys.map(function (k) {
                return JSON.stringify(k) + ":" + canonicalKey(value[k]);
            }).join(",") + "}";
        }
        return "u";
    }

    function numbersEqual(a, b) {
        var ea = a instanceof JsonNum ? a.exact : analyzeDecimal(String(a)).exact;
        var eb = b instanceof JsonNum ? b.exact : analyzeDecimal(String(b)).exact;
        return ea === eb;
    }

    function collectPrecisionRisks(rootValue) {
        var samples = [];
        var count = 0;

        function walk(v, path) {
            if (v === null || v === undefined) return;
            if (v instanceof JsonNum) {
                if (v.imprecise) {
                    count++;
                    if (samples.length < 3) {
                        samples.push({ path: path || "$", raw: v.raw });
                    }
                }
                return;
            }
            if (Array.isArray(v)) {
                for (var i = 0; i < v.length; i++) walk(v[i], path + "[" + i + "]");
                return;
            }
            if (typeof v === "object") {
                var keys = Object.keys(v);
                for (var j = 0; j < keys.length; j++) {
                    var k = keys[j];
                    var nextPath = path ? path + "." + k : k;
                    walk(v[k], nextPath);
                }
            }
        }

        walk(rootValue, "");
        return { count: count, samples: samples };
    }

    root.ZkLosslessJson = {
        JsonNum: JsonNum,
        isNumber: isNumber,
        parse: parse,
        stringify: stringify,
        canonicalKey: canonicalKey,
        numbersEqual: numbersEqual,
        analyzeDecimal: analyzeDecimal,
        hasPrecisionLoss: function (raw) { return checkPrecisionLoss(String(raw)); },
        collectPrecisionRisks: collectPrecisionRisks
    };
})(typeof globalThis !== "undefined" ? globalThis : window);

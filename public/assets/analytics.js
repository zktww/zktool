/* 百度统计：仅在正式域名上报，且推迟至 window.load 空闲后异步注入，避免阻塞首屏或拖慢海外连接转圈 */
var _hmt = _hmt || [];
(function () {
    if (!/(^|\.)zktww\.cn$/.test(location.hostname)) return;
    function injectHm() {
        var run = function () {
            var hm = document.createElement("script");
            hm.async = true;
            hm.src = "https://hm.baidu.com/hm.js?765151677bc00771693a6e556e65cd1f";
            hm.onerror = function () { hm.remove(); };
            (document.head || document.documentElement).appendChild(hm);
        };
        if (typeof requestIdleCallback === "function") {
            requestIdleCallback(run, { timeout: 2000 });
        } else {
            setTimeout(run, 1200);
        }
    }
    if (document.readyState === "complete") injectHm();
    else window.addEventListener("load", injectHm, { once: true });
})();

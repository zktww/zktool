import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadDetector() {
  const code = await readFile(new URL('../public/assets/smart-detect.js', import.meta.url), 'utf8');
  const sandbox = {};
  vm.runInNewContext(code, sandbox);
  assert.equal(typeof sandbox.zkSmartDetect, 'function');
  return sandbox.zkSmartDetect;
}

test('zkSmartDetect accurately routes 14 high-value developer payloads', async () => {
  const detect = await loadDetector();

  assert.equal(detect('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c', 'zh-CN')?.path, 'tools/jwt-decoder/');
  assert.equal(detect('-----BEGIN CERTIFICATE-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8A\n-----END CERTIFICATE-----', 'en')?.path, 'tools/cert-decoder/');
  assert.equal(detect("curl -X POST 'https://api.example.com/v1/items' -H 'Accept: application/json'", 'zh-CN')?.path, 'tools/curl-parser/');
  assert.equal(detect('docker run -d -p 8080:80 --name web nginx:alpine', 'en')?.path, 'tools/docker-compose-converter/');
  assert.equal(detect('v=spf1 ip4:198.51.100.0/24 include:_spf.google.com ~all', 'zh-CN')?.path, 'tools/dns-lookup/');
  assert.equal(detect('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0', 'en')?.path, 'tools/ua-parser/');
  assert.equal(detect('HTTP/1.1 200 OK\nCache-Control: no-store\nSet-Cookie: sid=1; HttpOnly', 'zh-CN')?.path, 'tools/http-header-analyzer/');
  assert.equal(detect('192.168.10.0/24', 'zh-CN')?.path, 'tools/cidr-calculator/');
  assert.equal(detect('10.0.0.1', 'en')?.payload, '10.0.0.1/24');
  assert.equal(detect('240e:390:801:2300::1/56', 'zh-CN')?.path, 'tools/ipv6-calculator/');
  assert.equal(detect('1733836800000', 'zh-CN')?.path, 'tools/timestamp-converter/');
  assert.equal(detect('11010519491231002X', 'zh-CN')?.path, 'tools/id-card-checker/');
  assert.equal(detect('91350100M000100Y43', 'zh-CN')?.path, 'tools/credit-code-checker/');
  assert.equal(detect('{"status":"ok","items":[1,2,3]}', 'en')?.path, 'tools/json-formatter/');
  assert.equal(detect('https://tools.zktww.cn/callback?code=abc123&state=xyz', 'en')?.path, 'tools/url-codec/');
  assert.equal(detect('浣犲ソ涓栫晫', 'zh-CN')?.path, 'tools/mojibake-fixer/');
  assert.equal(detect('hello\u200B\u200C\u200D\u200Bworld', 'en')?.path, 'tools/unicode-inspector/');
  assert.equal(detect('... --- ...', 'zh-CN')?.path, 'tools/morse-code/');
});

test('zkSmartDetect ignores ordinary search keywords and clock strings without false positives', async () => {
  const detect = await loadDetector();
  for (const query of ['json', 'ipv6', 'cidr', 'http header', '12:30:45', '12345', 'timestamp', 'user agent', 'dns lookup']) {
    assert.equal(detect(query, 'en'), null, `must not trigger smart paste on keyword "${query}"`);
  }
});

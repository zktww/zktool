import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadHeaderEngine() {
  const html = await readFile(new URL('../src/tools/http-header-analyzer/index.html', import.meta.url), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/i);
  assert.ok(match, 'expected inline script in http-header-analyzer');
  const sandbox = {};
  vm.runInNewContext(match[1], sandbox);
  assert.ok(sandbox.HeaderEngine, 'expected HeaderEngine on sandbox');
  return sandbox.HeaderEngine;
}

test('HTTP HeaderEngine detects CORS wildcard+credentials conflict, SameSite=None without Secure, and __Host- violations', async () => {
  const engine = await loadHeaderEngine();
  const raw = [
    'HTTP/1.1 200 OK',
    'Access-Control-Allow-Origin: *',
    'Access-Control-Allow-Credentials: true',
    'Cache-Control: public, no-store, max-age=600',
    'Set-Cookie: sid=abc; Path=/; SameSite=None',
    'Set-Cookie: __Host-tok=xyz; Domain=example.com; Path=/; Secure; HttpOnly; SameSite=Lax',
    "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'",
    '',
    '{"ignoredBody":true}'
  ].join('\r\n');

  const report = engine.analyze(raw);
  assert.equal(report.parsed.kind, 'response');
  assert.equal(report.parsed.statusCode, 200);
  assert.equal(report.enriched.length, 6, 'body after blank line must be stripped');

  const titles = report.findings.map((f) => `${f.level}:${f.title}`).join('\n');
  assert.match(titles, /bad:CORS 致命冲突/);
  assert.match(titles, /bad:Cookie「sid」将被浏览器丢弃/);
  assert.match(titles, /bad:Cookie「__Host-tok」违反 __Host- 前缀规范/);
  assert.match(titles, /warn:Cache-Control 指令存在冲突/);
  assert.match(titles, /warn:CSP 脚本策略较宽松/);
});

test('HTTP HeaderEngine warns when specific CORS origin omits Vary: Origin and approves hardened response', async () => {
  const engine = await loadHeaderEngine();
  const missingVary = engine.analyze('HTTP/2 200\nAccess-Control-Allow-Origin: https://app.example.com\nContent-Type: application/json');
  assert.ok(missingVary.findings.some((f) => f.level === 'warn' && f.title.includes('Vary: Origin')));

  const hardened = engine.analyze([
    'HTTP/2 200',
    'Strict-Transport-Security: max-age=63072000; includeSubDomains',
    "Content-Security-Policy: default-src 'self'; script-src 'self'",
    'X-Content-Type-Options: nosniff',
    'Access-Control-Allow-Origin: https://tools.zktww.cn',
    'Vary: Origin',
    'Set-Cookie: __Host-s=1; Path=/; Secure; HttpOnly; SameSite=Strict'
  ].join('\n'));
  assert.equal(hardened.findings.filter((f) => f.level === 'bad' || f.level === 'warn').length, 0);
});

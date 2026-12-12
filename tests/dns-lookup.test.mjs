import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../src/tools/dns-lookup/index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/i)[1];
const reply = (Status, Answer = [], AD = false) => ({ ok: true, json: async () => ({ Status, Answer, AD }) });
const address = (data) => reply(0, [{ type: 1, TTL: 60, data }], true);

// Exercise the actual page handlers and rendered results without contacting public DNS.
function page(fetch) {
  class Element {
    children = [];
    value = '';
    handlers = {};
    addEventListener(type, fn) { this.handlers[type] = fn; }
    appendChild(child) { this.children.push(child); }
    replaceChildren(...children) { this.children = children; }
    set textContent(value) { this.children = [value]; }
    get textContent() { return this.children.map(child => child.textContent ?? child).join(' '); }
  }
  const fields = {};
  let expire;
  const document = {
    getElementById: id => fields[id] ??= new Element(),
    querySelectorAll: () => [],
    createElement: () => new Element()
  };
  vm.runInNewContext(script, {
    document, window: {}, URL, AbortController, performance, fetch,
    setTimeout(fn) { expire = fn; }, clearTimeout() {}
  });
  fields.useCf.checked = true;
  fields.typeSelect.value = 'A';
  return {
    ...fields,
    expire: () => expire(),
    lookup(domain = 'example.com') {
      fields.domainInput.value = domain;
      return fields.queryBtn.handlers.click();
    }
  };
}

test('a late DNS result cannot replace a newer result, even if fetch ignores cancellation', async () => {
  const pending = [];
  const ui = page((url, { signal }) => new Promise(resolve => pending.push({ resolve, signal })));
  const first = ui.lookup('first.example');
  const second = ui.lookup('second.example');
  assert.equal(pending[0].signal.aborted, true);
  pending[1].resolve(address('192.0.2.2'));
  await second;
  pending[0].resolve(address('192.0.2.1'));
  await first;
  assert.match(ui.dohResults.textContent, /192\.0\.2\.2/);
  assert.doesNotMatch(ui.dohResults.textContent, /192\.0\.2\.1/);
  assert.equal(ui.queryBtn.disabled, false);
});

test('changing input cancels pending DNS work and never leaves old answers on screen', async () => {
  const ui = page(async () => address('192.0.2.1'));
  const request = ui.lookup();
  ui.domainInput.handlers.input();
  await request;
  assert.equal(ui.dohResults.textContent, '');
  assert.equal(ui.queryBtn.disabled, false);
});

test('mixed DNS responses preserve answers and distinguish DNS, HTTP and network failures by type', async () => {
  const ui = page(async url => {
    switch (new URL(url).searchParams.get('type')) {
      case 'A': return address('192.0.2.1');
      case 'MX': return reply(2);
      case 'NS': return { ok: false, status: 503 };
      case 'TXT': throw new TypeError('offline');
      default: return reply(0);
    }
  });
  ui.typeSelect.value = 'ALL';
  await ui.lookup();
  const result = ui.dohResults.textContent;
  for (const text of ['部分失败', '192.0.2.1', 'MX: SERVFAIL', 'NS: HTTP 503', 'TXT: 网络请求失败']) {
    assert.ok(result.includes(text), result);
  }
  assert.doesNotMatch(result, /NOERROR|DNSSEC AD|NODATA/);
});

test('DNS timeout keeps completed answers and releases the query button', async () => {
  const ui = page((url, { signal }) => {
    if (!url.endsWith('type=MX')) return address('192.0.2.1');
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  });
  ui.typeSelect.value = 'ALL';
  const request = ui.lookup();
  ui.expire();
  await request;
  assert.match(ui.dohResults.textContent, /MX: 查询超时/);
  assert.match(ui.dohResults.textContent, /192\.0\.2\.1/);
  assert.equal(ui.queryBtn.disabled, false);
});

test('only the hostname is sent and NXDOMAIN is distinct from an empty successful query', async () => {
  const urls = [];
  const ui = page(async url => {
    urls.push(new URL(url));
    return reply(urls.length === 1 ? 3 : 0);
  });
  ui.useGoogle.checked = true;
  await ui.lookup('https://_dmarc.Example.com:1234/path?key=private#section');
  assert.equal(urls.length, 2);
  for (const url of urls) assert.equal(url.search, '?name=_dmarc.example.com&type=A');
  const [first, second] = ui.dohResults.children;
  assert.match(first.textContent, /NXDOMAIN/);
  assert.doesNotMatch(first.textContent, /NODATA/);
  assert.match(second.textContent, /NOERROR.*NODATA/);
  await ui.lookup('not a domain');
  assert.equal(urls.length, 2);
});

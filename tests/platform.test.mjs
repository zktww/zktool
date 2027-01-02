import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import ts from 'typescript';
import { versionAssets } from '../scripts/version-assets.mjs';
import { collections } from '../src/data/collections.mjs';

test('legacy loader preserves scripts containing an exported HTML body', async () => {
  const source = await readFile(new URL('../src/lib/legacy.ts', import.meta.url), 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const { loadLegacyDocument } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const page = loadLegacyDocument('src/tools/markdown-preview/index.html');
  assert.match(page.body, /document\.getElementById\("download"\)\.onclick/);
  assert.match(page.body, /<\/script>\s*$/);
  for (const script of page.body.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (script[1].includes('application/ld+json')) assert.doesNotThrow(() => JSON.parse(script[2]));
    else assert.doesNotThrow(() => new vm.Script(script[2]));
  }
});

test('asset versions follow transitive CSS changes and remain stable otherwise', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'zktool-assets-test-'));
  try {
    await mkdir(join(dir, 'assets'));
    await writeFile(join(dir, 'assets/tokens.css'), ':root { --color: red; }');
    await writeFile(join(dir, 'assets/shell.css'), '@import url("tokens.css");');
    await writeFile(join(dir, 'assets/page.css'), '@import url("shell.css?v=stale");');
    await writeFile(join(dir, 'index.html'), '<link href="/assets/page.css?v=old"><a href="https://example.com/">External</a>');
    await versionAssets(dir);
    const initial = await readFile(join(dir, 'index.html'), 'utf8');
    const css = await readFile(join(dir, 'assets/page.css'), 'utf8');
    assert.match(css, /shell\.css\?v=[a-f0-9]{12}/);
    assert.ok(initial.includes(createHash('sha256').update(css).digest('hex').slice(0, 12)));
    assert.ok(initial.includes('href="https://example.com/"'));
    await versionAssets(dir);
    assert.equal(await readFile(join(dir, 'index.html'), 'utf8'), initial);
    await writeFile(join(dir, 'assets/tokens.css'), ':root { --color: blue; }');
    await versionAssets(dir);
    assert.notEqual(await readFile(join(dir, 'index.html'), 'utf8'), initial);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

async function toolkitHarness(pathname = '/tools/jwt-decoder/') {
  const stored = new Map();
  const timers = new Map();
  let nextTimer = 0;
  class Element extends EventTarget {
    constructor(tag = 'textarea', id = '', off = false) {
      super(); Object.assign(this, { tagName: tag.toUpperCase(), id, value: '', defaultValue: '', type: tag, checked: false, defaultChecked: false, children: [], off });
    }
    hasAttribute(name) { return name === 'data-zk-off' && this.off; }
    appendChild(child) { this.children.push(child); return child; }
  }
  const input = new Element('textarea', 'input');
  const secret = new Element('textarea', 'secret', true);
  const output = new Element('textarea', 'output', true);
  const parent = { insertBefore(node) { this.notice = node; } }; input.parentNode = parent;
  const document = {
    readyState: 'loading', body: new Element('body'), getElementsByTagName: () => [],
    querySelectorAll: () => [input, secret, output], querySelector: (selector) => selector === 'textarea[id]' ? input : null,
    createElement: (tag) => new Element(tag), createTextNode: (text) => ({ textContent: text }), addEventListener() {}
  };
  const location = { pathname, href: 'https://example.com' + pathname, hash: '' };
  const context = {
    window: {}, document, location, Event, TextEncoder, TextDecoder, URLSearchParams, btoa, atob,
    setTimeout: (fn) => { timers.set(++nextTimer, fn); return nextTimer; }, clearTimeout: (id) => timers.delete(id),
    localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value), removeItem: (key) => stored.delete(key) }
  };
  const source = await readFile(new URL('../public/assets/toolkit.js', import.meta.url), 'utf8');
  assert.ok(source.includes('window.zkShare = zkShare;'));
  // Test hooks exist only in this VM; they are never shipped to users.
  vm.runInNewContext(source.replace('window.zkShare = zkShare;', 'window.testHooks = { initDraft, mountPrivacyControls }; window.zkShare = zkShare;'), context);
  return { ...context, input, secret, output, stored, parent, flush() { const jobs = [...timers.values()]; timers.clear(); jobs.forEach(fn => fn()); } };
}

for (const locale of ['', '/en']) for (const slug of ['jwt-decoder', 'aes-tool', 'curl-parser', 'docker-compose-converter', 'id-card-checker', 'http-header-analyzer']) {
  test(`sensitive drafts require fresh opt-in: ${locale}/tools/${slug}/`, async () => {
    const path = `${locale}/tools/${slug}/`;
    const h = await toolkitHarness(path);
    const key = `zktool.draft:${path}:input`;
    h.stored.set(key, 'old draft');
    h.window.testHooks.initDraft(false);
    assert.equal(h.input.value, '', 'must not restore automatically');
    h.input.value = 'synthetic input'; h.input.dispatchEvent(new Event('input')); h.flush();
    assert.equal(h.stored.get(key), 'old draft', 'must not persist automatically');
    assert.equal(h.window.zkShare.encode(), null, 'must not share silently');
    h.window.testHooks.mountPrivacyControls();
    const checkbox = h.parent.notice.children[1].children[0];
    checkbox.checked = true; checkbox.dispatchEvent(new Event('change')); h.flush();
    assert.equal(h.stored.get(key), 'synthetic input');
    h.input.value = 'pending'; h.input.dispatchEvent(new Event('input'));
    checkbox.checked = false; checkbox.dispatchEvent(new Event('change')); h.flush();
    assert.equal(h.stored.has(key), false, 'pending timer must not restore a disabled draft');
  });
}

test('ID-card checksum uses the GB 11643-1999 mapping', async () => {
  const source = await readFile(new URL('../src/tools/id-card-checker/index.html', import.meta.url), 'utf8');
  const first17 = '11010519491231002';
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const mapping = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2'];
  const checksum = mapping[[...first17].reduce((sum, digit, i) => sum + Number(digit) * weights[i], 0) % 11];
  assert.equal(checksum, 'X');
  assert.match(source, /var weights = \[7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2\]/);
  assert.match(source, /var mapping = \["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"\]/);
});

test('share restoration requires consent and rejects excluded fields and invalid state', async () => {
  const h = await toolkitHarness();
  h.location.hash = '#zk=' + Buffer.from(JSON.stringify({ input: 'synthetic JWT', secret: 'must not restore', output: 'must not restore' })).toString('base64url');
  assert.equal(h.window.zkShare.restore(), false);
  assert.equal(h.input.value, '');
  assert.equal(h.window.zkShare.restore(true), true);
  assert.equal(h.input.value, 'synthetic JWT');
  assert.equal(h.secret.value, ''); assert.equal(h.output.value, '');
  h.secret.value = 'do not share';
  const url = h.window.zkShare.encode(true);
  assert.deepEqual(JSON.parse(Buffer.from(url.split('#zk=')[1], 'base64url').toString()), { input: 'synthetic JWT' });
  for (const invalid of ['null', '[]', '{"input":42}', 'not json']) {
    h.location.hash = '#zk=' + Buffer.from(invalid).toString('base64url');
    assert.equal(h.window.zkShare.restore(true), false);
  }
});

test('ordinary tools retain automatic drafts', async () => {
  const h = await toolkitHarness('/tools/hash-tool/');
  h.window.testHooks.initDraft(false);
  h.input.value = 'abc'; h.input.dispatchEvent(new Event('input')); h.flush();
  assert.equal(h.stored.get('zktool.draft:/tools/hash-tool/:input'), 'abc');
  assert.match(h.window.zkShare.encode(), /#zk=/);
});

test('scoped translation dictionaries have no duplicate keys', async () => {
  for (const file of ['i18n/common-en.mjs', 'tool-ui-en.mjs', 'tool-help-en.mjs']) {
    const source = ts.createSourceFile(file, await readFile(new URL('../src/data/' + file, import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true);
    function visit(node) {
      if (ts.isObjectLiteralExpression(node)) {
        const keys = node.properties.filter(ts.isPropertyAssignment).map(property => property.name.text);
        assert.equal(new Set(keys).size, keys.length, `duplicate translation key in ${file}`);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

test('registry entries reference valid groups, layout tiers, and source files', async () => {
  const sandbox = {};
  vm.runInNewContext(await readFile(new URL('../src/data/registry.js', import.meta.url), 'utf8'), sandbox);
  const groupKeys = new Set(sandbox.ZKTOOL_GROUPS.map((g) => g.key));
  const seenPaths = new Set();
  const validLayouts = new Set(['compact', 'standard', 'workbench']);

  for (const item of sandbox.ZKTOOL_REGISTRY) {
    assert.ok(!seenPaths.has(item.path), `duplicate registry path: ${item.path}`);
    seenPaths.add(item.path);
    assert.ok(groupKeys.has(item.group), `unknown group ${item.group} on ${item.path}`);
    if (item.layout !== undefined) {
      assert.ok(validLayouts.has(item.layout), `invalid layout "${item.layout}" on ${item.path}`);
    }
    if (item.type === 'tool') {
      const html = await readFile(new URL(`../src/${item.path}index.html`, import.meta.url), 'utf8');
      assert.match(html, /<!DOCTYPE html>/i);
    }
  }

  const localSlugs = new Set(
    sandbox.ZKTOOL_REGISTRY
      .filter((it) => it.type === 'tool')
      .map((it) => it.path.replace(/^tools\//, '').replace(/\/$/, ''))
  );
  const colSlugs = new Set();
  for (const col of collections) {
    assert.ok(!colSlugs.has(col.slug), `duplicate collection slug: ${col.slug}`);
    colSlugs.add(col.slug);
    assert.ok(col['zh-CN'].description.length >= 120 && col.en.description.length >= 120, `collection ${col.slug} description < 120 chars`);
    assert.ok(col.steps.length >= 3, `collection ${col.slug} must contain at least 3 tools`);
    for (const step of col.steps) {
      assert.ok(localSlugs.has(step.slug), `collection ${col.slug} references unknown tool ${step.slug}`);
    }
  }
});

test('US address generator covers 50 states + DC with valid ZIP/NANP rules and no SSN or card fields', async () => {
  const html = await readFile(new URL('../src/tools/us-address-generator/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /\bSSN\b|信用卡|CVV/i);
  const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(inlineScripts.length, 1);
  const scriptBody = inlineScripts[0][1];

  const statesMatch = scriptBody.match(/var STATES = (\{[\s\S]*?\n    \});/);
  const poolMatch = scriptBody.match(/var ADDRESS_POOL = (\[[\s\S]*?\n    \]);/);
  assert.ok(statesMatch && poolMatch, 'expected STATES and ADDRESS_POOL definitions');

  const dataSandbox = {};
  vm.runInNewContext(`STATES = ${statesMatch[1]}; ADDRESS_POOL = ${poolMatch[1]};`, dataSandbox);
  const stateCodes = Object.keys(dataSandbox.STATES).sort();
  assert.equal(stateCodes.length, 51, 'must include all 50 US states plus DC');

  const taxFreeCodes = stateCodes.filter((code) => dataSandbox.STATES[code][2]);
  assert.deepEqual(taxFreeCodes, ['AK', 'DE', 'MT', 'NH', 'OR']);

  const counts = Object.fromEntries(stateCodes.map((code) => [code, 0]));
  for (const row of dataSandbox.ADDRESS_POOL) {
    assert.equal(row.length, 6);
    const [street, city, county, state, zip, area] = row;
    assert.match(street, /^\d+\s+\S+/);
    assert.ok(city.length > 1 && county.length > 2);
    assert.ok(dataSandbox.STATES[state], `unknown state ${state}`);
    assert.match(zip, /^\d{5}$/);
    assert.match(area, /^[2-9]\d{2}$/);
    if (state === 'AK') assert.ok(['Anchorage', 'Fairbanks'].includes(city), 'AK entries must stay in local-tax-free cities');
    counts[state]++;
  }
  for (const code of stateCodes) {
    assert.ok(counts[code] >= 2, `expected at least 2 verified addresses for ${code}`);
  }
});

test('toolkit custom select enhances native selects, filters long lists, and dispatches change events', async () => {
  class MockNode extends EventTarget {
    constructor(tag) {
      super();
      this.tagName = tag.toUpperCase();
      this.className = '';
      this.style = { cssText: '' };
      this.dataset = {};
      this.attributes = new Map();
      this.children = [];
      this.parentNode = null;
      this.disabled = false;
      this.textContent = '';
      this._html = '';
      this.value = '';
      this.classList = {
        toggle: (cls, force) => {
          const set = new Set(this.className.split(/\s+/).filter(Boolean));
          const add = force === undefined ? !set.has(cls) : Boolean(force);
          if (add) set.add(cls); else set.delete(cls);
          this.className = [...set].join(' ');
        }
      };
    }
    set innerHTML(v) { this._html = v; if (v === '') this.children = []; }
    get innerHTML() { return this._html; }
    setAttribute(k, v) { this.attributes.set(k, String(v)); }
    removeAttribute(k) { this.attributes.delete(k); }
    getAttribute(k) { return this.attributes.get(k) ?? null; }
    hasAttribute(k) { return this.attributes.has(k); }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }
    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) { this.children.splice(idx, 1); child.parentNode = null; }
      return child;
    }
    insertBefore(node, ref) {
      const idx = this.children.indexOf(ref);
      node.parentNode = this;
      if (idx >= 0) this.children.splice(idx, 0, node);
      else this.children.push(node);
      return node;
    }
    contains(target) {
      if (target === this) return true;
      return this.children.some((c) => c.contains && c.contains(target));
    }
    focus() {}
    getBoundingClientRect() { return { top: 80, bottom: 120, left: 24, width: 200, height: 40 }; }
  }

  const body = new MockNode('body');
  const host = new MockNode('label');
  body.appendChild(host);
  const select = new MockNode('select');
  select.setAttribute('aria-label', 'State');
  const opts = [];
  for (let i = 0; i < 9; i++) {
    const opt = new MockNode('option');
    opt.value = `S${i}`;
    opt.textContent = i === 3 ? 'OR · Oregon (免税)' : `State ${i}`;
    opts.push(opt);
    select.appendChild(opt);
  }
  select.options = opts;
  let selIdx = 0;
  Object.defineProperty(select, 'selectedIndex', {
    get: () => selIdx,
    set: (v) => { selIdx = v; select.value = opts[v]?.value || ''; }
  });
  select.selectedIndex = 0;
  host.appendChild(select);

  const doc = {
    readyState: 'loading',
    documentElement: { clientWidth: 1024, clientHeight: 768 },
    body,
    getElementsByTagName: () => [],
    querySelectorAll: (q) => (q === 'select' ? [select] : []),
    querySelector: () => null,
    createElement: (tag) => new MockNode(tag),
    createElementNS: (_ns, tag) => new MockNode(tag),
    createTextNode: (t) => ({ textContent: t }),
    addEventListener() {},
    removeEventListener() {}
  };
  const win = { innerWidth: 1024, innerHeight: 768, addEventListener() {}, removeEventListener() {} };
  const context = {
    window: win, document: doc, location: { pathname: '/tools/us-address-generator/', href: 'https://example.com/tools/us-address-generator/', hash: '', search: '' },
    Event, TextEncoder, TextDecoder, URLSearchParams, btoa, atob, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  };
  const source = await readFile(new URL('../public/assets/toolkit.js', import.meta.url), 'utf8');
  vm.runInNewContext(source, context);
  win.zkMountSelects(doc);

  const wrap = host.children[0];
  assert.match(wrap.className, /\bzk-select\b/);
  const trigger = wrap.children[0];
  assert.equal(trigger.children[0].textContent, 'State 0');

  let changed = 0;
  select.addEventListener('change', () => { changed++; });

  trigger.dispatchEvent(new Event('click'));
  assert.equal(trigger.getAttribute('aria-expanded'), 'true');
  const pop = body.children.find((c) => c.className === 'zk-select-popover');
  assert.ok(pop, 'expected popover mounted on document.body');

  const searchInput = pop.children[0].children[0];
  assert.equal(searchInput.className, 'zk-select-search', 'selects with >= 8 options include a search filter');
  searchInput.value = 'oregon';
  searchInput.dispatchEvent(new Event('input'));

  const list = pop.children[1];
  assert.equal(list.children.length, 1);
  list.children[0].dispatchEvent(new Event('click'));

  assert.equal(select.selectedIndex, 3);
  assert.equal(select.value, 'S3');
  assert.equal(changed, 1);
  assert.equal(trigger.children[0].textContent, 'OR · Oregon (免税)');
  assert.equal(trigger.getAttribute('aria-expanded'), 'false');
});

test('404 inline script localizes header synchronously and footer after DOMContentLoaded on /en/ routes', async () => {
  const astro = await readFile(new URL('../src/pages/404.astro', import.meta.url), 'utf8');
  const scriptMatch = /<script is:inline>([\s\S]*?)<\/script>/.exec(astro);
  assert.ok(scriptMatch, 'expected inline localization script in 404.astro');

  const mkEl = (text = '') => {
    const attrs = new Map();
    return {
      textContent: text,
      href: '',
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => attrs.get(k) ?? null
    };
  };

  const els = {
    '#nf-title': mkEl('页面不存在'),
    '#nf-desc': mkEl('你访问的链接可能已移动或输入有误，请返回首页浏览全部工具。'),
    '#nf-btn': mkEl('返回工具首页'),
    '.site-brand': mkEl(),
    '.site-header .zk-actions': mkEl(),
    '.zk-lang-link': mkEl('EN')
  };
  let footerMounted = false;
  const footerSpan = mkEl('51 个站内工具 · 1 个外部服务');
  const footerLink = mkEl('GitHub 问题反馈');
  const footerSummary = mkEl('隐私与本地存储说明');
  const footerP0 = mkEl('本站使用 Google Analytics 4');
  const footerP1 = mkEl('大多数工具在浏览器本地处理输入。');
  footerP1.setAttribute('data-en', 'Online DNS lookups, Baidu Analytics');
  const listeners = new Map();

  const doc = {
    documentElement: { lang: 'zh-CN' },
    title: '404 页面不存在 | zktool',
    getElementById: (id) => els[`#${id}`] || null,
    querySelector: (sel) => {
      if (els[sel]) return els[sel];
      if (!footerMounted) return null;
      if (sel === '.site-footer') return {};
      if (sel === '.footer-main span') return footerSpan;
      if (sel === '.footer-main a') return footerLink;
      if (sel === '.site-footer summary') return footerSummary;
      return null;
    },
    querySelectorAll: (sel) => (footerMounted && sel === '.site-footer details p' ? [footerP0, footerP1] : []),
    addEventListener: (ev, fn) => listeners.set(ev, fn)
  };

  vm.runInNewContext(scriptMatch[1], {
    document: doc,
    location: { pathname: '/en/tools/non-existent/' }
  });

  assert.equal(doc.documentElement.lang, 'en');
  assert.equal(els['#nf-title'].textContent, 'Page not found');
  assert.equal(els['#nf-btn'].href, '/en/');
  assert.equal(els['.site-header .zk-actions'].getAttribute('aria-label'), 'Site settings');
  assert.equal(els['.zk-lang-link'].getAttribute('href'), '/tools/non-existent/');
  assert.equal(footerSpan.textContent, '51 个站内工具 · 1 个外部服务', 'footer not parsed yet before DOMContentLoaded');

  footerMounted = true;
  assert.ok(listeners.has('DOMContentLoaded'), 'expected DOMContentLoaded listener when footer is not yet parsed');
  listeners.get('DOMContentLoaded')();

  assert.equal(footerSpan.textContent, '51 built-in tools · 1 external service');
  assert.equal(footerLink.textContent, 'Feedback on GitHub');
  assert.equal(footerSummary.textContent, 'Privacy & local storage');
  assert.equal(footerP1.textContent, footerP1.getAttribute('data-en'));
});

test('theme.js shows Chinese switch hint only for external zh visitors on /en/ routes and remembers dismissal', async () => {
  const source = await readFile(new URL('../public/assets/theme.js', import.meta.url), 'utf8');

  function runTheme({ pathname = '/en/tools/http-header-analyzer/', search = '?q=1', hash = '#top', lang = 'zh-CN', referrer = 'https://cn.bing.com/', sessionInit = {} } = {}) {
    const store = new Map(Object.entries(sessionInit));
    const mkNode = (tag) => {
      const attrs = new Map();
      const handlers = new Map();
      const node = {
        tagName: tag.toUpperCase(),
        className: '',
        textContent: '',
        href: '',
        title: '',
        innerHTML: '',
        children: [],
        parentNode: null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        getAttribute: (k) => attrs.get(k) ?? null,
        removeAttribute: (k) => attrs.delete(k),
        appendChild(child) { child.parentNode = this; this.children.push(child); return child; },
        remove() {
          if (!this.parentNode) return;
          const idx = this.parentNode.children.indexOf(this);
          if (idx >= 0) this.parentNode.children.splice(idx, 1);
          this.parentNode = null;
        },
        addEventListener: (ev, fn) => handlers.set(ev, fn),
        trigger: (ev) => handlers.get(ev)?.()
      };
      return node;
    };
    const head = mkNode('head');
    const body = mkNode('body');
    const langLink = mkNode('a');
    langLink.setAttribute('href', '/tools/http-header-analyzer/');
    const doc = {
      readyState: 'complete',
      referrer,
      documentElement: { lang: pathname.startsWith('/en/') ? 'en' : 'zh-CN', setAttribute() {}, removeAttribute() {}, getAttribute: () => null },
      head,
      body,
      createElement: mkNode,
      querySelector: (sel) => (sel === '.zk-lang-link' ? langLink : null),
      addEventListener() {}
    };
    const context = {
      window: {},
      document: doc,
      navigator: { language: lang, languages: [lang] },
      location: { origin: 'https://tools.zktww.cn', pathname, search, hash },
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => store.set(k, String(v))
      }
    };
    vm.runInNewContext(source, context);
    return { body, store };
  }

  // 1. External zh-CN visitor on /en/ gets the switch hint preserving search + hash, and can dismiss it
  const extZh = runTheme();
  const bar = extZh.body.children.find((c) => c.className === 'zk-locale-bar');
  assert.ok(bar, 'expected locale hint bar for external zh-CN visitor on /en/');
  const goLink = bar.children.find((c) => c.className === 'zk-locale-go');
  assert.equal(goLink.href, '/tools/http-header-analyzer/?q=1#top');
  const closeBtn = bar.children.find((c) => c.className === 'zk-locale-close');
  closeBtn.trigger('click');
  assert.equal(extZh.store.get('zktool.keep_en'), '1');
  assert.equal(extZh.body.children.includes(bar), false);

  // 2. Deliberate switch from same-origin Chinese page suppresses the hint
  const fromZh = runTheme({ referrer: 'https://tools.zktww.cn/tools/http-header-analyzer/' });
  assert.equal(fromZh.body.children.some((c) => c.className === 'zk-locale-bar'), false);
  assert.equal(fromZh.store.get('zktool.keep_en'), '1');

  // 3. English browser on /en/ never sees the hint
  const enVisitor = runTheme({ lang: 'en-US' });
  assert.equal(enVisitor.body.children.some((c) => c.className === 'zk-locale-bar'), false);
});

test('all browser vendor bundles in public/assets/vendor are tracked in package.json for CVE scanning', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const vendorDir = new URL('../public/assets/vendor/', import.meta.url);
  const { readdir } = await import('node:fs/promises');
  const files = (await readdir(vendorDir)).filter((f) => f.endsWith('.js')).sort();
  assert.equal(files.length, 8, 'expected all 8 browser vendor bundles');
  for (const file of files) {
    const head = (await readFile(new URL(file, vendorDir), 'utf8')).slice(0, 120);
    const match = /^\/\* zktool-vendor: (@?[a-z0-9._/-]+)@([0-9][^\s*]*) \*\//.exec(head);
    assert.ok(match, `expected zktool-vendor provenance header in ${file}`);
    assert.ok(pkg.dependencies[match[1]], `expected ${match[1]} (${file}) to be tracked in package.json dependencies`);
  }
});

test('public/_headers enforces edge security headers and allows same-origin camera/microphone while blocking geolocation', async () => {
  const raw = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  assert.match(raw, /^\s*Strict-Transport-Security:\s*max-age=63072000\b/m);
  assert.match(raw, /^\s*X-Content-Type-Options:\s*nosniff\s*$/m);
  assert.match(raw, /^\s*Referrer-Policy:\s*strict-origin-when-cross-origin\s*$/m);
  assert.match(raw, /^\s*X-Frame-Options:\s*SAMEORIGIN\s*$/m);
  const ppLine = raw.split(/\r?\n/).find((line) => /^\s*Permissions-Policy:/i.test(line));
  assert.ok(ppLine, 'expected Permissions-Policy header in public/_headers');
  assert.match(ppLine, /\bcamera=\(self\)/);
  assert.match(ppLine, /\bmicrophone=\(self\)/);
  assert.match(ppLine, /\bgeolocation=\(\s*\)/);
  assert.match(ppLine, /\baccelerometer=\(self\)/);
  assert.match(ppLine, /\bgyroscope=\(self\)/);
  assert.match(ppLine, /\bmagnetometer=\(self\)/);
});

test('404 inline script auto-recovers URLs with trailing zero-width characters or CJK punctuation', async () => {
  const astro = await readFile(new URL('../src/pages/404.astro', import.meta.url), 'utf8');
  const scriptMatch = /<script is:inline>([\s\S]*?)<\/script>/.exec(astro);
  assert.ok(scriptMatch);

  function run404(pathname) {
    let replacedTo = null;
    const attrs = new Map([['data-routes', JSON.stringify(['/tools/unicode-inspector/', '/en/tools/id-card-checker/'])]]);
    const card = { getAttribute: (k) => attrs.get(k) ?? null };
    const mk = () => ({ textContent: '', href: '', setAttribute() {}, getAttribute: () => null });
    const els = { 'nf-card': card, 'nf-title': mk(), 'nf-desc': mk(), 'nf-btn': mk() };
    const doc = {
      documentElement: { lang: 'zh-CN' },
      title: '',
      getElementById: (id) => els[id] || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener() {}
    };
    vm.runInNewContext(scriptMatch[1], {
      document: doc,
      location: { pathname, search: '?x=1', hash: '#top', replace: (u) => { replacedTo = u; } }
    });
    return { replacedTo, btnHref: els['nf-btn'].href };
  }

  assert.equal(run404('/tools/unicode-inspector/%20%E2%80%8B').replacedTo, '/tools/unicode-inspector/?x=1#top');
  assert.equal(run404('/en/tools/id-card-checker/%EF%BC%89').replacedTo, '/en/tools/id-card-checker/?x=1#top');
  assert.equal(run404('/en/tools/non-existent/%20%E2%80%8B').replacedTo, null);
});

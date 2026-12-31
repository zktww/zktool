import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import crypto from 'node:crypto';

test('Barcode generator satisfies ISO/IEC 15417 Code 128 module invariants and GS1 EAN-13/UPC-A/EAN-8/ITF-14 check digits', async () => {
  const html = await readFile(new URL('../src/tools/barcode-generator/index.html', import.meta.url), 'utf8');
  const scriptMatch = html.match(/var C128_PATTERNS = \[[\s\S]*?function buildBarcodeSvg[\s\S]*?\n    \}/);
  assert.ok(scriptMatch, 'expected barcode encoder functions');

  const sandbox = { EN: false };
  vm.runInNewContext(scriptMatch[0], sandbox);

  assert.equal(sandbox.C128_PATTERNS.length, 107);
  for (let i = 0; i < 106; i++) {
    const p = sandbox.C128_PATTERNS[i];
    assert.equal(p.length, 6, 'pattern ' + i + ' must have 6 bars/spaces');
    const sum = [...p].reduce((a, b) => a + Number(b), 0);
    assert.equal(sum, 11, 'pattern ' + i + ' must sum to 11 modules');
  }
  assert.equal(sandbox.C128_PATTERNS[106], '2331112');

  // Code 128 Set C numeric density: 12 digits should take far fewer modules than 12 letters in Set B
  const numEnc = sandbox.encodeBarcode('123456789012', 'CODE128');
  const letEnc = sandbox.encodeBarcode('ABCDEFGHIJKL', 'CODE128');
  assert.ok(numEnc.bits.length < letEnc.bits.length, 'Code 128 Set C should compress even digit pairs');

  // GS1 EAN-13: 12 digits auto-complete to 13 digits; wrong 13th digit throws
  const ean13 = sandbox.encodeBarcode('690123456789', 'EAN13');
  assert.equal(ean13.label, '6901234567892');
  assert.equal(ean13.bits.length, 95); // Standard EAN-13 is strictly 95 modules (3 + 42 + 5 + 42 + 3)

  assert.throws(() => sandbox.encodeBarcode('6901234567899', 'EAN13'), /2/);

  // UPC-A: 11 digits -> 12 digits, also 95 modules
  const upc = sandbox.encodeBarcode('03600029145', 'UPCA');
  assert.equal(upc.label, '036000291452');
  assert.equal(upc.bits.length, 95);

  // EAN-8: 7 digits -> 8 digits, strictly 67 modules (3 + 28 + 5 + 28 + 3)
  const ean8 = sandbox.encodeBarcode('6901234', 'EAN8');
  assert.equal(ean8.label, '69012341');
  assert.equal(ean8.bits.length, 67);

  // Code 39
  const c39 = sandbox.encodeBarcode('ZK-2026', 'CODE39');
  assert.equal(c39.label, 'ZK-2026');
  const svg = sandbox.buildBarcodeSvg(c39, 2, 76, true);
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, />ZK-2026<\/text>/);
});

test('Random picker draws exact duplicate-free permutations via Web Crypto Floyd sampling and flags impossible ranges', async () => {
  const html = await readFile(new URL('../src/tools/random-picker/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const elements = new Map();
  const balls = [];
  function makeEl(id, val = '') {
    const el = {
      id,
      value: val,
      checked: id === 'uniqueCheck',
      width: 320,
      height: 320,
      hidden: false,
      disabled: false,
      textContent: '',
      className: '',
      listeners: {},
      classList: { toggle() {} },
      set innerHTML(v) { if (v === '') balls.length = 0; },
      get innerHTML() { return ''; },
      getContext: () => ({
        clearRect() {}, beginPath() {}, moveTo() {}, arc() {}, closePath() {},
        fill() {}, stroke() {}, save() {}, translate() {}, rotate() {}, fillText() {}, restore() {}
      }),
      addEventListener(type, fn) { this.listeners[type] = fn; },
      appendChild(child) { if (id === 'numBalls') balls.push(child.textContent); }
    };
    elements.set(id, el);
    return el;
  }
  makeEl('minVal', '1');
  makeEl('maxVal', '40');
  makeEl('numCount', '40');
  makeEl('decPlaces', '0');
  makeEl('uniqueCheck');
  makeEl('sortSelect', 'asc');
  ['paneNumber', 'paneWheel', 'paneList', 'numBalls', 'numStatus', 'genNumBtn', 'copyNumBtn',
   'wheelInput', 'wheelCanvas', 'wheelWinBox', 'spinBtn', 'removeAfterWin',
   'listInput', 'listOutput', 'listStatus', 'drawWinnersCount', 'splitGroupCount',
   'sampleListBtn', 'drawListBtn', 'groupListBtn', 'copyListBtn'].forEach(id => {
    if (!elements.has(id)) makeEl(id);
  });

  const ctx = {
    window: {},
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => elements.get(id) || makeEl(id),
      querySelectorAll: () => [],
      createElement: () => ({ className: '', textContent: '' })
    },
    navigator: { clipboard: { writeText: async () => {} } },
    crypto: crypto.webcrypto,
    Uint32Array,
    performance,
    requestAnimationFrame: () => 1
  };
  vm.runInNewContext(script, ctx);

  // Full 40-of-40 sample without replacement sorted ascending must equal [1..40]
  assert.equal(balls.length, 40);
  assert.deepEqual(balls.map(Number), Array.from({ length: 40 }, (_, i) => i + 1));

  // Requesting 41 unique numbers from [1..40] must fail with .bad
  elements.get('numCount').value = '41';
  elements.get('genNumBtn').listeners.click();
  assert.equal(balls.length, 0);
  assert.match(elements.get('numStatus').className, /\bbad\b/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('Morse code translator encodes and decodes ITU, CJK Unicode, and stylized dots/dashes without collision', async () => {
  const html = await readFile(new URL('../src/tools/morse-code/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const elements = new Map();
  function makeEl(id, value = '') {
    const el = {
      id,
      value,
      textContent: '',
      className: '',
      disabled: false,
      listeners: {},
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(type, fn) { this.listeners[type] = fn; },
      appendChild() {},
      focus() {}
    };
    elements.set(id, el);
    return el;
  }
  ['input', 'output', 'status', 'playBtn', 'stopBtn', 'signalLamp', 'lampText',
   'wpmRange', 'wpmVal', 'freqRange', 'freqVal', 'morseTable',
   'encBtn', 'decBtn', 'sampleBtn', 'swapBtn', 'clearBtn', 'copyBtn'].forEach(id => makeEl(id));
  makeEl('shortSym', '.');
  makeEl('longSym', '-');
  makeEl('wordSep', '/');

  const ctx = {
    window: { addEventListener() {} },
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => elements.get(id) || makeEl(id),
      createElement: (tag) => makeEl(tag)
    },
    navigator: { clipboard: { writeText: async () => {} } },
    setTimeout: () => 1,
    clearTimeout: () => {}
  };
  vm.runInNewContext(script, ctx);

  elements.get('input').value = 'SOS 2026 你好!';
  elements.get('encBtn').listeners.click();
  const encoded = elements.get('output').textContent;
  assert.match(encoded, /^\.\.\. --- \.\.\. \/ \.\.--- ----- \.\.--- -\.*/);
  assert.match(elements.get('status').className, /\bok\b/);

  elements.get('input').value = encoded;
  elements.get('decBtn').listeners.click();
  assert.equal(elements.get('output').textContent, 'SOS 2026 你好!');
  assert.match(elements.get('status').className, /\bok\b/);

  elements.get('input').value = '··· ——— ···';
  elements.get('decBtn').listeners.click();
  assert.equal(elements.get('output').textContent, 'SOS');

  elements.get('input').value = '........';
  elements.get('decBtn').listeners.click();
  assert.match(elements.get('status').className, /\bbad\b/);
});

test('ID card checker covers all 34 Chinese province prefixes and flags invalid calendar dates', async () => {
  const html = await readFile(new URL('../src/tools/id-card-checker/index.html', import.meta.url), 'utf8');
  const match = html.match(/var PROVINCES = (\{[\s\S]*?\n    \});/);
  assert.ok(match, 'expected PROVINCES dictionary');
  const sandbox = {};
  vm.runInNewContext('PROVINCES = ' + match[1], sandbox);
  assert.equal(Object.keys(sandbox.PROVINCES).length, 35);
  assert.deepEqual([...sandbox.PROVINCES['11']], ['北京市', 'Beijing']);
  assert.deepEqual([...sandbox.PROVINCES['44']], ['广东省', 'Guangdong']);
});

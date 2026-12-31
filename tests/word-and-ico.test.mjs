import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('Word counter matches Word/WPS mixed CJK+Latin convention and UTF-8 byte lengths', async () => {
  const html = await readFile(new URL('../src/tools/word-counter/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const elements = new Map();
  function makeEl(id, value = '') {
    const el = {
      id,
      value,
      textContent: '',
      innerHTML: '',
      className: '',
      listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; },
      dispatchEvent(ev) { if (this.listeners[ev.type]) this.listeners[ev.type](ev); },
      appendChild() {},
      focus() {}
    };
    elements.set(id, el);
    return el;
  }
  [
    'input', 'status', 'freqList', 'statWordLike', 'statNoSpace', 'statTotal', 'statCjkEn',
    'dCjk', 'dEnWords', 'dDigits', 'dCnPunct', 'dEnPunct', 'dSpaces', 'dLines', 'dBytes',
    'dReadTime', 'dSpeakTime', 'sampleBtn', 'cleanWsBtn', 'copyReportBtn', 'clearBtn'
  ].forEach(id => makeEl(id));

  const ctx = {
    window: {},
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => elements.get(id) || makeEl(id),
      createElement: (tag) => makeEl(tag)
    },
    navigator: { clipboard: { writeText: async () => {} } },
    TextEncoder,
    Event
  };
  vm.runInNewContext(script, ctx);

  // "你好，zktool 2026!\n第二段 🚀"
  // Han: 你好第二段 (5), CN punct: ， (1), Latin/number tokens: zktool, 2026 (2) => Word-style = 8
  // English words (letters only): zktool (1), Digits: 2026 (4), ASCII punct: ! (1)
  const sample = '你好，zktool 2026!\n第二段 🚀';
  elements.get('input').value = sample;
  elements.get('input').listeners.input();

  assert.equal(elements.get('statWordLike').textContent, '8');
  assert.equal(elements.get('statCjkEn').textContent, '5 / 1');
  assert.equal(elements.get('dDigits').textContent, '4');
  assert.equal(elements.get('dCnPunct').textContent, '1');
  assert.equal(elements.get('dEnPunct').textContent, '1');
  assert.equal(elements.get('dLines').textContent, '2 / 2');
  assert.equal(elements.get('dBytes').textContent, Buffer.byteLength(sample, 'utf8') + ' B');
});

test('ICO generator packs valid ICONDIR + ICONDIRENTRY multi-size header with 256px->0 encoding', async () => {
  const html = await readFile(new URL('../src/tools/ico-generator/index.html', import.meta.url), 'utf8');
  const match = html.match(/function packIcoFromPngBuffers\(layers\) \{[\s\S]*?\n    \}/);
  assert.ok(match, 'expected packIcoFromPngBuffers function');

  const sandbox = { ArrayBuffer, DataView, Uint8Array };
  vm.runInNewContext(match[0], sandbox);

  const png16 = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2]);
  const png256 = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 3, 4, 5, 6]);
  const buf = sandbox.packIcoFromPngBuffers([
    { size: 16, bytes: png16 },
    { size: 256, bytes: png256 }
  ]);

  const view = new DataView(buf);
  const out = new Uint8Array(buf);
  const expectedDirSize = 6 + 2 * 16; // 38 bytes

  assert.equal(buf.byteLength, expectedDirSize + png16.byteLength + png256.byteLength);
  assert.equal(view.getUint16(0, true), 0); // reserved = 0
  assert.equal(view.getUint16(2, true), 1); // type = 1 (ICO)
  assert.equal(view.getUint16(4, true), 2); // count = 2 layers

  // Entry 0: 16x16
  assert.equal(view.getUint8(6), 16);
  assert.equal(view.getUint8(7), 16);
  assert.equal(view.getUint16(10, true), 1);  // planes
  assert.equal(view.getUint16(12, true), 32); // 32 bpp RGBA
  assert.equal(view.getUint32(14, true), png16.byteLength);
  assert.equal(view.getUint32(18, true), expectedDirSize);

  // Entry 1: 256x256 (encoded as 0x00 width & height per ICO spec)
  assert.equal(view.getUint8(22), 0);
  assert.equal(view.getUint8(23), 0);
  assert.equal(view.getUint32(30, true), png256.byteLength);
  assert.equal(view.getUint32(34, true), expectedDirSize + png16.byteLength);

  // Embedded PNG magic headers intact at their exact offsets
  assert.deepEqual([...out.slice(expectedDirSize, expectedDirSize + 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.deepEqual([...out.slice(expectedDirSize + png16.byteLength, expectedDirSize + png16.byteLength + 4)], [0x89, 0x50, 0x4e, 0x47]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadCodec() {
  const html = await readFile(new URL('../src/tools/unicode-inspector/index.html', import.meta.url), 'utf8');
  const match = html.match(/\/\* zw-codec:start \*\/([\s\S]*?)\/\* zw-codec:end \*\//);
  assert.ok(match, 'zero-width codec block must be marked for testing');
  const context = { TextEncoder, TextDecoder };
  vm.runInNewContext(match[1] + '\nthis.ZW = ZW;', context);
  return context.ZW;
}

const secrets = ['好', 'hello zktool', '晚上八点老地方见', 'Mixed 中文 + emoji 💡🚀', 'line1\nline2'];
const cover = '今天天气不错，一起去散步吧。';

for (const scheme of ['330k', 'zwl', 'umpox', 'vs']) {
  test(`zero-width ${scheme} encoding round-trips as the top decode candidate`, async () => {
    const ZW = await loadCodec();
    for (const secret of secrets) {
      const stego = ZW.encode(scheme, cover, secret);
      assert.equal(stego.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\ufe00-\ufe0f]|[\u{e0000}-\u{e01ef}]/gu, ''), cover);
      const hits = ZW.decodeAll(stego);
      assert.ok(hits.length > 0, `no decode result for ${scheme}: ${secret}`);
      assert.equal(hits[0].text, secret);
    }
  });
}

test('Unicode tag encoding round-trips ASCII and rejects non-ASCII input', async () => {
  const ZW = await loadCodec();
  const stego = ZW.encode('tag', 'Hi', 'secret prompt');
  assert.equal(ZW.decodeAll(stego)[0].text, 'secret prompt');
  assert.throws(() => ZW.encode('tag', 'Hi', '中文'), /ascii-only/);
});

test('330k decoding matches the reference algorithm (base 4, 8 digits per UTF-16 unit)', async () => {
  const ZW = await loadCodec();
  const chars = ['\u200c', '\u200d', '\u202c', '\ufeff'];
  const ref = (text) => [...text].map((_, i) => text.charCodeAt(i)).map((c) => c.toString(4).padStart(8, '0').replace(/\d/g, (d) => chars[d])).join('');
  const hidden = ref('Hi你好');
  // The reference implementation scatters chunks between visible characters; order is all that matters.
  const stego = 'A' + hidden.slice(0, 8) + 'B' + hidden.slice(8, 24) + 'C' + hidden.slice(24);
  assert.equal(ZW.decodeAll(stego)[0].text, 'Hi你好');
});

test('zero-width-lib decoding matches the published algorithm', async () => {
  const ZW = await loadCodec();
  const digits = ['\u200e', '\u200f', '\u200c', '\u200d', '\ufeff'];
  const t2z = (text) => [...text].map((ch) => ch.codePointAt(0).toString(5).replace(/\d/g, (d) => digits[d])).join('\u200b');
  assert.equal(ZW.decodeAll('h' + t2z('text 测试') + 'ello')[0].text, 'text 测试');
});

test('binary zero-width encoding (U+200B = 1, U+200C = 0, U+200D separator) decodes and encodes 1-char payloads', async () => {
  const ZW = await loadCodec();
  const bits = [...'Hi'].map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
  const zw = [...bits].map((b) => (b === '1' ? '\u200b' : b === '0' ? '\u200c' : '\u200d')).join('\ufeff');
  assert.equal(ZW.decodeAll('x' + zw)[0].text, 'Hi');
  assert.equal(ZW.decodeAll(ZW.encode('umpox', cover, 'A'))[0].text, 'A');
});

test('ordinary text, emoji joiners, and stray zero-width spaces produce no false positives', async () => {
  const ZW = await loadCodec();
  for (const text of ['plain text', 'zk\u200btool', '👨‍👩‍👧 family', '❤️❤️ love', '\ufeffBOM header', '']) {
    assert.equal(ZW.decodeAll(text).length, 0, `unexpected decode for ${JSON.stringify(text)}`);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadMoji() {
  const html = await readFile(new URL('../src/tools/mojibake-fixer/index.html', import.meta.url), 'utf8');
  const match = html.match(/\/\* mojibake-codec:start \*\/([\s\S]*?)\/\* mojibake-codec:end \*\//);
  assert.ok(match, 'expected mojibake-codec markers');
  const ctx = { TextEncoder, TextDecoder, Uint8Array, Map };
  vm.runInNewContext(match[1] + '\nthis.MOJI = MOJI;', ctx);
  return ctx.MOJI;
}

test('recovers UTF-8 misread as GBK including mixed ASCII and odd-byte boundary before space', async () => {
  const MOJI = await loadMoji();
  const lossless = MOJI.simulate('你好世界，这是一段UTF-8字节被误当成GBK打开的乱码！', 'utf-8', 'gbk');
  assert.equal(MOJI.recoverAll(lossless)[0].text, '你好世界，这是一段UTF-8字节被误当成GBK打开的乱码！');

  // 9 CJK chars (27 bytes) + space causes GBK decoder to emit U+FFFD on byte 27; prefix & suffix must still recover!
  const oddBeforeSpace = MOJI.simulate('你好世界，这是一段 UTF-8 字节被误当成 GBK 打开的乱码！', 'utf-8', 'gbk');
  const recoveredOdd = MOJI.recoverAll(oddBeforeSpace)[0].text;
  assert.match(recoveredOdd, /^你好世界，这是一/);
  assert.match(recoveredOdd, /UTF-8 字节被误当成 GBK 打开的乱码！$/);
});

test('recovers UTF-8 misread as Windows-1252 including collapsed NBSP spaces', async () => {
  const MOJI = await loadMoji();
  const garbled = MOJI.simulate('我爱你，你好世界', 'utf-8', 'windows-1252');
  const collapsed = garbled.replace(/\u00A0/g, ' ');
  const hits = MOJI.recoverAll(collapsed);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].text, '我爱你，你好世界');
});

test('recovers GBK misread as Windows-1252 / Latin1 (ÄãºÃ -> 你好)', async () => {
  const MOJI = await loadMoji();
  const garbled = MOJI.simulate('你好世界，数据库连接字符集配置测试', 'gbk', 'windows-1252');
  const hits = MOJI.recoverAll(garbled);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].text, '你好世界，数据库连接字符集配置测试');
});

test('recovers double UTF-8 -> Latin1 mojibake and diagnoses irreversible patterns', async () => {
  const MOJI = await loadMoji();
  const once = MOJI.simulate('你好世界，双重编码还原', 'utf-8', 'windows-1252');
  const twice = MOJI.simulate(once, 'utf-8', 'windows-1252');
  const hits = MOJI.recoverAll(twice);
  assert.ok(hits.length > 0);
  assert.equal(hits[0].text, '你好世界，双重编码还原');

  const diags = [...MOJI.diagnose('前缀 锟斤拷 烫烫烫 屯屯屯')];
  assert.deepEqual(diags, ['kjk', 'tang', 'tun']);
});

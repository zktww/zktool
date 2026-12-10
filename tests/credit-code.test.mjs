import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadUscc() {
  const html = await readFile(new URL('../src/tools/credit-code-checker/index.html', import.meta.url), 'utf8');
  const match = html.match(/\/\* uscc-codec:start \*\/([\s\S]*?)\/\* uscc-codec:end \*\//);
  assert.ok(match, 'expected uscc-codec markers');
  const ctx = {};
  vm.runInNewContext(match[1] + '\nthis.USCC = USCC;', ctx);
  return ctx.USCC;
}

test('GB 32100-2015 charset and weights match national standard specification', async () => {
  const USCC = await loadUscc();
  assert.equal(USCC.CHARSET.length, 31);
  for (const forbidden of ['I', 'O', 'Z', 'S', 'V']) {
    assert.equal(USCC.CHARSET.includes(forbidden), false);
  }
  assert.deepEqual([...USCC.WEIGHTS], [1, 3, 9, 27, 19, 26, 16, 17, 20, 29, 25, 13, 8, 24, 10, 30, 28]);
});

test('GB 32100-2015 compute18 verifies real public codes and embedded GB 11714 check digit', async () => {
  const USCC = await loadUscc();
  for (const code of ['91350100M000100Y43', '91440300708461136T', '91330100799655058B']) {
    const res = USCC.compute18(code.slice(0, 17));
    assert.ok(res);
    assert.equal(res.checkChar, code[17]);
    assert.equal(res.full, code);
    assert.equal(res.orgValid, true);
  }
});

test('synthetic credit code generator produces dual-valid 18-character codes without forbidden letters', async () => {
  const USCC = await loadUscc();
  let seed = 7;
  const rng = (max) => { seed = (seed * 1103515245 + 12345) >>> 0; return seed % max; };
  for (let i = 0; i < 50; i++) {
    const code = USCC.generateOne('91', '440305', rng);
    assert.equal(code.length, 18);
    assert.doesNotMatch(code, /[IOZSV]/);
    const res = USCC.compute18(code.slice(0, 17));
    assert.equal(res.full, code);
    assert.equal(res.orgValid, true);
  }
});

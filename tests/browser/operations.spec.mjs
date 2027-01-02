import { test, expect } from './fixture.mjs';
import { readFile } from 'node:fs/promises';
import { localTools } from '../../src/data/site.mjs';

const longToken = 'abcdef0123456789'.repeat(12);
const longFile = longToken + '.png';
const longUrl = 'https://example.org/' + longToken;
const longTextTools = new Set([
  'curl-parser', 'docker-compose-converter', 'exif-viewer', 'hash-tool',
  'http-header-analyzer', 'image-compressor', 'ipv6-calculator',
]);

// Check the actual lines, not just scrollWidth on the page: a clipped or
// ellipsized child must not count as a wrapped result.
async function expectWrapped(locator, expected) {
  await expect(locator).toContainText(expected);
  const spills = await locator.evaluate(async element => {
    await document.fonts.ready;
    const range = document.createRange();
    range.selectNodeContents(element);
    const card = element.closest('.res-row, .hdr-card, .panel') || element;
    const boxes = [element, card, document.documentElement].map(el => el.getBoundingClientRect());
    return Array.from(range.getClientRects()).filter(line =>
      line.width && boxes.some(box => line.left < box.left - 1 || line.right > box.right + 1)
    ).map(line => [line.left, line.right]);
  });
  expect(spills, 'text exceeds its field, container or viewport').toEqual([]);
}

// Each tool gets a normal operation and a failure, boundary or recovery check.
// Exercise the shipped UI and its actual outputs, not a second implementation.
const cases = {
  'aes-tool': async ({ fill, click, text, bad, el }) => {
    await fill('input', 'Test ✓');
    await click('encBtn');
    await bad();
    await fill('passwd', 'fixture-only');
    await click('encBtn');
    await text('output', /^zkaes1:/);
    const ciphertext = await el('output').textContent();
    await click('reuse');
    await expect(el('input')).toHaveValue(ciphertext);
    await expect(el('reuse')).toBeDisabled();
    await click('decBtn');
    await text('output', /^Test ✓$/);
  },
  'base64-converter': async ({ run, text, bad }) => {
    await run('你好', 'enc');
    await text('output', '5L2g5aW9');
    await run('!', 'dec');
    await bad();
  },
  'cert-decoder': async ({ run, click, bad, page }) => {
    await click('sample');
    await expect(page.locator('[id^="fp256-"]').first()).toHaveText(/^[A-F0-9:]{95}$/i);
    const fingerprint = page.locator('#expected-fp');
    await fingerprint.fill('368f4ee80f83d0603d13a8cd5ff0c20d3d9c0b93b634f4b36a28957165c35d42');
    await click('compare-fp');
    await expect(page.locator('#fp-status')).toHaveClass(/\bok\b/);
    await fingerprint.fill('37:8F:4E:E8:0F:83:D0:60:3D:13:A8:CD:5F:F0:C2:0D:3D:9C:0B:93:B6:34:F4:B3:6A:28:95:71:65:C3:5D:42');
    await click('compare-fp');
    await expect(page.locator('#fp-status')).toHaveClass(/\bbad\b/);
    await run('not a certificate', 'parse');
    await expect(page.locator('#comparison')).toBeHidden();
    await bad();
  },
  'chmod-calculator': async ({ fill, text, bad, page }) => {
    for (const [mask, file, dir] of [['027', '640', '750'], ['033', '644', '744']]) {
      await page.locator('[data-mask="' + mask + '"]').click();
      await text('mask-file', new RegExp('^' + file));
      await text('mask-dir', new RegExp('^' + dir));
    }
    await fill('octal', '640');
    await text('cmd', /chmod 0?640 file/);
    await fill('octal', '888');
    await bad();
  },
  'cidr-calculator': async ({ fill, text, bad, el }) => {
    await fill('cidr', '192.0.2.1/32');
    await text('result', '192.0.2.1');
    await fill('testip', '192.0.2.2');
    await bad('testout');
    await fill('testip', '192.0.2.1');
    await expect(el('testout')).toHaveClass(/ok/);
    await fill('cidr', '192.0.2.1/33');
    await bad();
  },
  'color-tool': async ({ fill, value, text }) => {
    await fill('text', '#abc');
    await value('color', '#aabbcc');
    await fill('fg', '#000000');
    await fill('bg', '#ffffff');
    await text('contrast', /21(\.0+)?\s*:\s*1/);
    await fill('fg', '#ffffff');
    await text('contrast', /1\.00/);
  },
  'credit-code-checker': async ({ fill, text, bad }) => {
    await fill('codeInput', '91350100M000100Y4');
    await text('segFull', '91350100M000100Y43');
    await fill('codeInput', '91350100M000100Y44');
    await bad('resultStatus');
  },
  'cron-tool': async ({ fill, text, bad }) => {
    await fill('expr', '0 9 * * 1-5');
    await text('next', '09:00');
    await fill('expr', '61 * * * *');
    await bad();
  },
  'css-length-unit': async ({ fill, click, text }) => {
    await fill('compare-value-1', '1');
    await fill('compare-value-2', '16');
    await click('compare-btn');
    await text('compare-result-ratio', /1(\.0+)?/);
    await fill('compare-value-2', '32');
    await click('compare-btn');
    await text('compare-result-ratio', /0\.5|2\.0|1\s*:\s*2/);
  },
  'curl-parser': async ({ run, text, bad, el }) => {
    await run("curl '" + longUrl + "?b=1' -H 'X-Test: hello world'", 'parse');
    await text('output', 'hello world');
    await expectWrapped(el('status'), longUrl);
    for (const invalid of ["curl 'unterminated", 'curl "unterminated', 'curl https://example.com -H', 'curl https://example.com \\']) {
      await run(invalid, 'parse');
      await bad();
      await expect(el('output')).toBeEmpty();
    }
  },
  'date-calculator': async ({ fill, text, bad }) => {
    await fill('start', '2024-02-28');
    await fill('end', '2024-03-01');
    await text('days', /^2$/);
    await fill('end', '2024-02-28');
    await text('days', /^0$/);
    await fill('start', '');
    await bad();
  },
  'device-info': async ({ page, el, text, click }) => {
    await text('vpInner', String(page.viewportSize().width));
    const initial = await el('vpInner').innerText();
    await click('baseline');
    await page.setViewportSize({ width: 363, height: 711 });
    await text('vpInner', '363');
    await text('sizeDiff', initial + ' → 363');
    await click('retest');
    await expect(el('downloadReport')).toBeEnabled();
    await text('hzDetail', /[\d.]+ ms/);
    const [file] = await Promise.all([page.waitForEvent('download'), click('downloadReport')]);
    expect(file.suggestedFilename()).toBe('zktool-device.json');
    const report = JSON.parse(await readFile(await file.path(), 'utf8'));
    expect(report.baseline.vpInner).toBe(initial);
    expect(report.readings.vpInner).toBe(await el('vpInner').innerText());
    expect(report.readings.scrHz).toMatch(/\d+\.\d Hz/);
    expect(report.readings.hzDetail).toBe(await el('hzDetail').innerText());
    expect(report.readings.envUa).toBe(await page.evaluate(() => navigator.userAgent));
    expect(typeof report.capabilities.WebGL2).toBe('boolean');
    await page.evaluate(() => { window.copyText = () => Promise.reject(new Error('permission denied')); });
    await el('vpInner').click();
    await expect(page.getByRole('status').filter({ hasText: /失败|failed/i })).toBeVisible();
  },
  'dns-lookup': async ({ fill, text, click, page }) => {
    await page.route(/^https:\/\/(dns\.google|cloudflare-dns\.com)\//, route => route.fulfill({
      json: { Status: 0, Answer: [{ type: 1, TTL: 60, data: '192.0.2.7' }] },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }));
    await fill('domainInput', 'example.com');
    await click('queryBtn');
    await text('dohResults', '192.0.2.7');
    await fill('domainInput', 'bad name');
    await click('queryBtn');
    await text('dohResults', /无效|有效|invalid|valid|格式/i);
  },
  'docker-compose-converter': async ({ run, text, bad, el }) => {
    await run('docker run --name ' + longToken + ' -p 8080:80 nginx:alpine', 'convert');
    await text('output', '8080:80');
    await expectWrapped(el('summary').locator('.chip').first(), longToken);
    await run('docker run', 'convert');
    await bad();
  },
  'drag-and-drop-playground': async ({ el, text }) => {
    await el('fileInput').setInputFiles([
      { name: 'empty.txt', mimeType: 'text/plain', buffer: Buffer.alloc(0) },
      { name: 'demo.txt', mimeType: 'text/plain', buffer: Buffer.from('abc') },
    ]);
    await text('fileList', 'empty.txt');
    await text('fileList', 'demo.txt');
  },
  'emoji-tool': async ({ fill, el, text, click }) => {
    await fill('q', '🚀');
    await text('contentRoot', '🚀');
    await fill('q', 'nonexistent-zzzzz');
    await expect(el('contentRoot').locator('.cell')).toHaveCount(0);
    await click('btnClear');
    await expect(el('contentRoot').locator('.cell').first()).toBeVisible();
  },
  'exif-viewer': async ({ upload, el, bad }) => {
    await upload(false);
    await bad();
    await upload(true);
    await expectWrapped(el('info').locator('.chip').first(), longFile);
    await expect(el('preview')).toBeVisible();
    await expect(el('clean')).toBeEnabled();
  },
  'hash-tool': async ({ fill, text, el }) => {
    await fill('input', 'abc');
    await text('results', /ba7816bf8f01cfea414140de5dae2223/i);
    await fill('input', '');
    await text('results', /e3b0c44298fc1c149afbf4c8996fb924/i);
    await el('file').setInputFiles({ name: longFile, mimeType: 'text/plain', buffer: Buffer.from('abc') });
    await expectWrapped(el('fileInfo'), longFile);
    await expectWrapped(el('status'), longFile);
  },
  'html-entities': async ({ run, text }) => {
    await run('<b>&', 'encMin');
    await text('output', '&lt;b&gt;&amp;');
    await run('&#x1F680;', 'decode');
    await text('output', '🚀');
  },
  'http-header-analyzer': async ({ click, text, el, fill }) => {
    await click('sampleRiskBtn');
    await text('headerList', /content-type|server|set-cookie/i);
    await click('clearBtn');
    await expect(el('rawHeaders')).toHaveValue('');
    await expect(el('headerList')).not.toContainText(/content-type|server|set-cookie/i);
    const digits = '9'.repeat(180);
    await fill('rawHeaders', 'X-' + digits + ': ' + longUrl);
    await expectWrapped(el('headerList').locator('.hdr-name').first(), digits);
    await expectWrapped(el('headerList').locator('.hdr-val').first(), longUrl);
  },
  'http-reference': async ({ fill, text, page }) => {
    await fill('q', '404');
    await text('list', /Not Found/i);
    await fill('q', 'missing-zzzz');
    await expect(page.locator('#list .code-item')).toHaveCount(0);
  },
  'id-card-checker': async ({ page, el, fill, text, bad }) => {
    await page.locator('[data-example="11010519491231002"]').click();
    await text('checkDigit', 'X');
    await text('calcSummary', '167 mod 11 = 2');
    await text('segAddrCode', '110105');
    await text('segAddrDesc', /北京市|Beijing/);
    await text('segBirthCode', '19491231');
    await text('segOrderDesc', /女性|Female/);
    await page.locator('[data-example="11010519491231002X"]').click();
    await expect(el('result')).toHaveClass(/\bok\b/);
    await page.locator('[data-example="110105194912310020"]').click();
    await bad('result');
    await text('result', 'X');
    await expect(el('segCheckCard')).toHaveClass(/\bwarn\b/);
    await fill('idNumber', '11010519990229002');
    await expect(el('segBirthCard')).toHaveClass(/\bwarn\b/);
    await fill('idNumber', '11010519491231002x');
    await expect(el('result')).toHaveClass(/\bok\b/);
    await text('fullNumber', '11010519491231002X');
  },
  'image-compressor': async ({ upload, el, bad, text }) => {
    await upload(false);
    await bad();
    await upload(true);
    await text('dstDim', /24\s*[×x]\s*16/);
    await expectWrapped(el('fileInfo'), longFile);
    await expect(el('download')).toBeEnabled();
  },
  'ipv6-calculator': async ({ fill, el, bad, page }) => {
    await fill('ipv6Input', '240e:390:801:2300::1/56');
    const ptr = '240e0390080123000000000000000001'.split('').reverse().join('.') + '.ip6.arpa';
    const value = el('resultTable').locator('.v').filter({ hasText: 'ip6.arpa' });
    await expectWrapped(value, ptr);
    await page.evaluate(() => { window.copyText = async text => { window.copiedPtr = text; }; });
    await value.click();
    expect(await page.evaluate(() => window.copiedPtr)).toBe(ptr);
    await expectWrapped(page.getByRole('status').filter({ hasText: ptr }), ptr);
    await fill('ipv6Input', '2001:db8::1/128');
    await fill('testIpInput', '2001:db8::1');
    await expect(el('testResult')).toHaveClass(/ok/);
    await fill('testIpInput', '2001:db8::2');
    await bad('testResult');
  },
  'json-converter': async ({ fill, page, text, bad }) => {
    const yaml = page.locator('[data-to=yaml]');
    const csv = page.locator('[data-to=csv]');
    const go = page.locator('[data-to=go]');
    await fill('input', '{"items":0}');
    await yaml.click();
    await text('output', 'items: 0');
    await fill('input', '[{"id":1871122334455667789,"price":999999999999999.99}]');
    await csv.click();
    await text('output', '1871122334455667789,999999999999999.99');
    await go.click();
    await text('output', 'Id int64');
    await text('output', 'Price float64');
    await fill('input', '{');
    await yaml.click();
    await bad();
  },
  'json-diff': async ({ fill, click, el, text, bad }) => {
    await fill('left', '{"key":1,"sci":100}');
    await fill('right', '{"key":1,"sci":1e2}');
    await click('run');
    await expect(el('status')).toHaveClass(/ok/);
    await fill('left', '{"id":9007199254740992}');
    await fill('right', '{"id":9007199254740993}');
    await click('run');
    await expect(el('status')).toHaveClass(/warn/);
    await text('out', '9007199254740992');
    await text('out', '9007199254740993');
    await fill('right', '{');
    await click('run');
    await bad();
  },
  'json-formatter': async ({ run, text, el }) => {
    await run('{ "a" : [0,false,null], "safe" : 9007199254740991 }', 'btnMinify');
    await text('outText', '{"a":[0,false,null],"safe":9007199254740991}');
    await expect(el('warnBox')).toBeHidden();
    await run('{"id":1871122334455667789,"dec":0.1234567890123456789,"sci":1e400}', 'btnFormat');
    await text('outText', '1871122334455667789');
    await text('outText', '0.1234567890123456789');
    await text('outText', '1e400');
    await expect(el('warnBox')).toBeVisible();
    await run('{', 'btnValidate');
    await expect(el('errBox')).toBeVisible();
  },
  'jwt-decoder': async ({ click, text, fill, bad }) => {
    await click('sample');
    await text('header', 'HS256');
    await fill('input', 'malformed');
    await bad();
  },
  'keypair-generator': async ({ click, text, el }) => {
    await click('gen');
    await text('pubOut', 'BEGIN PUBLIC KEY');
    await text('privOut', 'BEGIN PRIVATE KEY');
    await el('fmt').selectOption('jwk', { force: true });
    await click('gen');
    await text('pubOut', '"P-256"');
    await expect(el('pubOut')).not.toContainText('"d":');
  },
  'markdown-preview': async ({ fill, el }) => {
    await fill('input', '## Example\n\n**bold**\n\n<script>window.invalid=1</script>');
    await expect(el('preview').locator('strong')).toContainText('bold');
    await expect(el('preview').locator('script')).toHaveCount(0);
    await fill('input', '');
    await expect(el('preview').locator('strong')).toHaveCount(0);
  },
  'mermaid-editor': async ({ fill, el, page }) => {
    await expect(el('stage').locator('svg')).toBeVisible();
    expect(await page.evaluate(() => typeof window.mermaid)).toBe('undefined');
    await fill('editor', 'invalid diagram');
    await expect(el('status')).toHaveClass(/is-err/);
    await fill('editor', 'graph TD\nA[First] --> B[Last]');
    await expect(el('status')).toHaveClass(/is-ok/);
    await expect(el('stage')).toContainText('Last');
  },
  'mojibake-fixer': async ({ click, text, el, page }) => {
    await page.locator('[data-sample=gbk]').click();
    await click('recoverBtn');
    await text('resultsArea', /你好/);
    await click('clearBtn');
    await expect(el('input')).toHaveValue('');
    await expect(el('resultsArea')).not.toContainText('你好');
  },
  'qr-scanner': async ({ page, upload, bad, text }) => {
    await upload(false);
    await bad();
    await page.addScriptTag({ url: '/assets/vendor/qrcode.min.js' });
    const pixels = await page.evaluate(() => {
      const qr = window.qrcode(0, 'M');
      qr.addData('zktool-qr');
      qr.make();
      return qr.createDataURL(6, 24).split(',')[1];
    });
    await page.locator('#file').setInputFiles({ name: 'code.gif', mimeType: 'image/gif', buffer: Buffer.from(pixels, 'base64') });
    await text('output', 'zktool-qr');
  },
  'radix-converter': async ({ fill, value, bad }) => {
    await fill('dec', '9007199254740993');
    await value('hex', '20000000000001');
    await fill('bin', '102');
    await bad();
  },
  'random-generator': async ({ page, el, fill, click, text, bad }) => {
    await page.locator('[data-pw-preset="pw16"]').click();
    await expect(el('status')).toHaveClass(/\bok\b/);
    await el('type').selectOption('custom', { force: true });
    await fill('charset', 'Z');
    await fill('len', '3');
    await fill('count', '1');
    await click('gen');
    await text('output', /^ZZZ$/);
    await fill('charset', '');
    await click('gen');
    await bad();
  },
  'regex-tester': async ({ fill, click, text, bad }) => {
    await fill('pattern', '(ab)');
    await fill('text', 'ab ab');
    await fill('replace', '[$1]');
    await click('run');
    await text('replaced', '[ab] [ab]');
    await fill('pattern', '[');
    await click('run');
    await bad();
  },
  'rmb-uppercase': async ({ fill, text, bad }) => {
    await fill('amount', '0.01');
    await text('upper', '壹分');
    await fill('amount', '1.234');
    await bad();
  },
  'screen-tester': async ({ page, click }) => {
    await page.locator('.mode-btn').last().click();
    await expect(page.locator('.mode-btn').last()).toHaveClass(/active/);
    await click('nextBtn');
    await expect(page.locator('.mode-btn').first()).toHaveClass(/active/);
  },
  'sensor-viewer': async ({ page, click, text, bad }) => {
    await page.evaluate(() => {
      const mock = { requestPermission: async () => 'denied' };
      for (const key of ['DeviceOrientationEvent', 'DeviceMotionEvent']) {
        Object.defineProperty(window, key, { configurable: true, value: mock });
      }
    });
    await click('start');
    await bad();
    await page.evaluate(() => { window.DeviceOrientationEvent.requestPermission = async () => 'granted'; });
    await click('start');
    await expect(page.locator('#status')).toHaveClass(/ok/);
    await page.evaluate(() => {
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 10, absolute: false }));
      window.dispatchEvent(Object.assign(new Event('devicemotion'), { accelerationIncludingGravity: { x: 0, y: null, z: 9.8 } }));
    });
    await expect(page.locator('#ch')).toHaveText('350.0°');
    await expect(page.locator('#dial')).toBeHidden();
    await expect(page.locator('#compassState')).toHaveClass(/warn/);
    await text('ag', '0.0 / -- / 9.8');
    await expect(page.locator('#amag')).toHaveText('--');
    await page.evaluate(() => {
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 280, absolute: true }));
      window.dispatchEvent(Object.assign(new Event('devicemotion'), { accelerationIncludingGravity: { x: 0, y: 0, z: 9.8 } }));
    });
    await text('ch', /80\.0° .*E$/);
    await expect(page.locator('#dial')).toBeVisible();
    await expect(page.locator('#compassState')).toHaveClass(/ok/);
    await text('amag', '9.8 m/s²');
    await page.evaluate(() => {
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 123, beta: 20, gamma: 0, absolute: true }));
    });
    await expect(page.locator('#compassState')).toHaveClass(/warn/);
    await page.evaluate(() => {
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: 123, beta: 3, gamma: 4, absolute: true }));
      window.dispatchEvent(Object.assign(new Event('deviceorientation'), { alpha: null, beta: null, gamma: null }));
    });
    await text('oa', '123');
    await text('ch', '237.0°');
    await text('cmeta', /5\.0°/);
    await expect(page.locator('#compassState')).toHaveClass(/ok/);
    await expect(page.locator('#lvlTilt')).toHaveText('5.0°');
    await click('lvlZeroBtn');
    await expect(page.locator('#lvlTilt')).toHaveText('0.0°');
    await expect(page.locator('#lvlPad')).toHaveClass(/is-level/);
    await expect(page.locator('#lvlResetBtn')).toBeVisible();
  },
  'sql-formatter': async ({ run, text, el }) => {
    await run('select id from demo where id=1', 'fmt');
    await text('output', /from\s+demo/i);
    await run("SELECT 'a  b' -- ignored\nFROM demo", 'minify');
    expect(await el('output').textContent()).toContain("'a  b'");
    await expect(el('output')).not.toContainText('ignored');
  },
  'svg-optimizer': async ({ run, text, bad }) => {
    await run('<svg xmlns="http://www.w3.org/2000/svg"><!--note--><circle r="7"/></svg>', 'optimize');
    await text('output', 'circle');
    await run('not SVG', 'optimize');
    await bad();
  },
  'text-case': async ({ fill, page, text, click, el }) => {
    await fill('input', 'Hello World');
    await page.locator('[data-case=snake]').click();
    await text('output', 'hello_world');
    await click('clear');
    await expect(el('output')).toBeEmpty();
  },
  'text-diff': async ({ fill, click, el, text }) => {
    await fill('left', 'alpha');
    await fill('right', 'beta');
    await click('run');
    await text('out', 'beta');
    await fill('right', 'alpha');
    await click('run');
    await expect(el('status')).toHaveClass(/ok/);
  },
  'timestamp-converter': async ({ fill, click, text, el }) => {
    await fill('unixInput', '0');
    await click('btnParseUnix');
    await text('isoStr', '1970-01-01T00:00:00');
    await fill('unixInput', 'not-a-date');
    await click('btnParseUnix');
    await expect(el('unixErr')).toBeVisible();
  },
  'timezone-planner': async ({ fill, page, text, bad }) => {
    await page.locator('[data-base-tz="Asia/Shanghai"]').click();
    await fill('baseTime', '2024-01-01T01:30');
    await text('table', '17:30');
    await fill('baseTime', '');
    await bad();
  },
  'touch-tester': async ({ el, text, click, page }) => {
    await click('fullscreen');
    await expect(el('fullscreen')).toHaveAttribute('aria-pressed', 'true');
    const box = await el('trail').boundingBox();
    const point = (type, id, cell) => el('pad').dispatchEvent('pointer' + type, {
      pointerType: id === 12 ? 'pen' : 'touch', pointerId: id, pressure: 0.5,
      clientX: box.x + (cell % 6 + 0.5) * box.width / 6,
      clientY: box.y + (Math.floor(cell / 6) + 0.5) * box.height / 8,
    });
    await point('down', 12, 0);
    await text('pType', 'pen');
    await point('move', 12, 11);
    await point('down', 13, 0);
    await text('coverage', '2/48');
    await text('padStats', /2 .* 2/);
    await point('cancel', 13, 0);
    for (let i = 1; i < 11; i++) await point('move', 12, i);
    await point('up', 12, 10);
    await text('padStats', /0 .* 2/);
    await text('coverage', '12/48 · 25%');
    await click('toggleGrid');
    await expect(el('coverageGrid')).toBeHidden();
    await click('toggleGrid');
    await expect(el('coverageGrid').locator('.hit')).toHaveCount(12);
    await point('down', 14, 12);
    for (let i = 13; i < 48; i++) await point('move', 14, i);
    await point('up', 14, 47);
    await text('coverage', '48/48 · 100%');
    await click('clearTrail');
    await text('coverage', '0/48 · 0%');
    await click('fullscreen');
    await expect(el('fullscreen')).toHaveAttribute('aria-pressed', 'false');
    await expect(el('log')).not.toBeEmpty();
    await click('clearLog');
    await expect(el('log')).toBeEmpty();
    await page.evaluate(() => Object.defineProperty(document, 'fullscreenEnabled', { value: false }));
    await click('fullscreen');
    await expect(el('padWrap')).toHaveClass(/expanded/);
    await expect(el('fullscreen')).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(el('fullscreen')).toHaveAttribute('aria-pressed', 'false');
  },
  'ua-parser': async ({ page, el, fill, text, click, value }) => {
    await fill('uaInput', 'Mozilla/5.0 (X11; Linux x86_64; rv:126.0) Gecko/20100101 Firefox/126.0');
    await text('resultGrid', /Firefox/);
    const sample = slug => page.locator('[data-ua-sample="' + slug + '"]').click();
    await sample('chrome_android');
    await value('uaInput', /Android 10; K/);
    await expect(el('clientHintNote')).toBeHidden();
    await page.evaluate(() => Object.defineProperty(navigator, 'userAgentData', {
      configurable: true, value: { platform: 'LocalOS', getHighEntropyValues: async () => ({ model: 'DemoPhone' }) },
    }));
    await click('compareHints');
    await text('clientHintNote', /Android.*LocalOS.*DemoPhone/);
    await sample('wechat_mp');
    await expect(el('clientHintNote')).toBeHidden();
    await value('uaInput', /MicroMessenger.*miniProgram/i);
    await text('resultGrid', /小程序|Mini-Program/);
    await sample('googlebot');
    await text('resultGrid', /Googlebot/);
    await page.evaluate(() => Object.defineProperty(navigator, 'userAgentData', { value: undefined }));
    await click('compareHints');
    await text('clientHintNote', /未提供|did not provide/);
    await click('clearUaBtn');
    await expect(el('clientHintNote')).toBeHidden();
    await value('uaInput', '');
  },
  'unicode-inspector': async ({ page, el, fill, click, value, text }) => {
    await click('spaceExample');
    await value('input', 'A\u200b🚀');
    await text('list', /U\+200B.*E2 80 8B/);
    await expect(page.locator('#stats .chip').first()).toContainText('3');
    await expect(page.locator('#stats .chip').nth(2)).toContainText('8');
    await click('cleanBtn');
    await value('input', 'A🚀');
    await expect(page.locator('#stats .chip').first()).toContainText('2');
    await expect(page.locator('#stats .chip').nth(2)).toContainText('5');
    await click('sampleBtn');
    await expect(page.locator('#decoded .best .zw-text')).toContainText('💡');
    await el('scheme').selectOption('umpox', { force: true });
    await fill('secret', '隐写OK');
    await click('encodeBtn');
    await click('verifyEncoded');
    await expect(page.locator('#decoded .best .zw-text')).toContainText('隐写OK');
    await fill('input', '👩‍💻 \t\n');
    await text('list', 'U+200D');
    await click('cleanBtn');
    await value('input', '👩💻 \t\n');
  },
  'url-codec': async ({ run, text, bad }) => {
    await run('a b+c', 'btnEncode');
    await text('output', 'a%20b%2Bc');
    await run('%GG', 'btnDecode');
    await bad();
  },
  'us-address-generator': async ({ el, fill, click, value, text }) => {
    await el('stateSelect').selectOption('OR', { force: true });
    await click('genBtn');
    await text('f-state', 'OR');
    await click('toggleBatchBtn');
    await fill('batchCount', '101');
    await click('batchGenBtn');
    await value('batchCount', '100');
  },
  'yaml-converter': async ({ run, text, bad }) => {
    await run('count: 0', 'toJson');
    await text('output', /"count":\s*0/);
    await run('array: [', 'validate');
    await bad();
  },
  'keyboard-tester': async ({ page, el, click, text }) => {
    await page.evaluate(() => {
      const t0 = performance.now();
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyA', key: 'a', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', key: 'a', bubbles: true }));
      const ev2 = new KeyboardEvent('keydown', { code: 'KeyA', key: 'a', bubbles: true });
      Object.defineProperty(ev2, 'timeStamp', { value: t0 + 32 });
      window.dispatchEvent(ev2);
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyA', key: 'a', bubbles: true }));
    });
    await text('lastKeyText', 'KeyA');
    await text('testedCount', '1 / 104');
    await text('chatterCount', '1');
    await expect(el('chatterCard')).toHaveClass(/\balert\b/);
    await expect(page.locator('[data-code="KeyA"]')).toHaveClass(/\bis-chatter\b/);
    await page.locator('[data-kb-mode="tkl"]').click();
    await text('testedCount', '1 / 87');
    await click('resetBtn');
    await text('chatterCount', '0');
    await expect(el('chatterCard')).not.toHaveClass(/\balert\b/);
  },
  'mouse-tester': async ({ page, el, click, text, bad }) => {
    await page.evaluate(() => {
      const pad = document.getElementById('mousePad');
      const e1 = new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true });
      Object.defineProperty(e1, 'timeStamp', { value: 1000 });
      pad.dispatchEvent(e1);
      window.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }));
      const e2 = new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true });
      Object.defineProperty(e2, 'timeStamp', { value: 1042 });
      pad.dispatchEvent(e2);
      window.dispatchEvent(new MouseEvent('mouseup', { button: 0, bubbles: true }));

      const poll = document.getElementById('pollPad');
      for (let i = 0; i < 10; i++) {
        const pm = new PointerEvent('pointermove', { bubbles: true });
        Object.defineProperty(pm, 'timeStamp', { value: 2000 + i * 8 });
        poll.dispatchEvent(pm);
      }
    });
    await text('totalClicks', '2');
    await text('doubleFaults', '1');
    await bad('doubleFaultCard');
    await text('minInterval', '42.0 ms');
    await text('pollHz', /[1-9]\d* Hz/);
    await click('resetMouseBtn');
    await text('totalClicks', '0');
    await text('doubleFaults', '0');
  },
  'audio-tester': async ({ page, el, click, text, bad }) => {
    await page.locator('[data-tone-mode="left"]').click();
    await expect(el('toneStatus')).toHaveClass(/\bok\b/);
    await text('toneStatus', '440 Hz');
    await page.locator('[data-freq="165"]').click();
    await text('toneFreqVal', '165 Hz');
    await click('stopToneBtn');
    await expect(el('stopToneBtn')).toBeDisabled();

    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => { throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); },
          enumerateDevices: async () => []
        }
      });
    });
    await click('startMicBtn');
    await bad('micStatus');

    await page.evaluate(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        const ctx = new Ctx();
        const dest = ctx.createMediaStreamDestination();
        const osc = ctx.createOscillator();
        osc.connect(dest);
        osc.start();
        return dest.stream;
      };
    });
    await click('startMicBtn');
    await expect(el('micStatus')).toHaveClass(/\bok\b/);
    await expect(el('stopMicBtn')).toBeEnabled();
    await click('stopMicBtn');

    // Regression: post-getUserMedia AudioContext failure must stop acquired tracks immediately
    const leaked = await page.evaluate(async () => {
      let stopped = false;
      const fakeTrack = { stop() { stopped = true; }, getSettings: () => ({}) };
      navigator.mediaDevices.getUserMedia = async () => ({
        getTracks: () => [fakeTrack],
        getAudioTracks: () => [fakeTrack]
      });
      const OrigCtx = window.AudioContext;
      window.AudioContext = function () { throw new Error('Audio hardware busy'); };
      document.getElementById('startMicBtn').click();
      await new Promise(r => setTimeout(r, 25));
      window.AudioContext = OrigCtx;
      return { stopped, stopDisabled: document.getElementById('stopMicBtn').disabled };
    });
    expect(leaked).toEqual({ stopped: true, stopDisabled: true });
    await bad('micStatus');
  },
  'gamepad-tester': async ({ page, el, click, text }) => {
    await click('demoPadBtn');
    await expect(el('padStatus')).toHaveClass(/\bok\b/);
    await click('demoPadBtn');
    await text('lxVal', '0.0000');

    await page.evaluate(() => {
      navigator.getGamepads = () => [{
        id: 'Mock Controller',
        index: 0,
        connected: true,
        mapping: 'standard',
        axes: [0.14, 0, 0, 0],
        buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0, value: i === 6 ? 0.5 : (i === 0 ? 1 : 0) }))
      }];
    });
    await expect(el('lDriftBadge')).toHaveClass(/\bwarn\b/);
    await text('ltVal', '50%');
    await expect(page.locator('[data-b="0"]')).toHaveClass(/\bpressed\b/);
  },
  'morse-code': async ({ fill, click, text, bad, el }) => {
    await click('sampleBtn');
    await text('output', '... --- ...');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await fill('input', 'Hi 你好');
    await click('encBtn');
    await click('swapBtn');
    await text('output', 'HI 你好');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await fill('input', '··· ——— ···');
    await click('decBtn');
    await text('output', 'SOS');
    await fill('input', '........');
    await click('decBtn');
    await bad('status');
  },
  'webcam-tester': async ({ page, el, click, bad }) => {
    await click('mirrorBtn');
    await expect(el('mirrorBtn')).toHaveAttribute('aria-pressed', 'false');
    await click('gridBtn');
    await expect(el('gridBtn')).toHaveAttribute('aria-pressed', 'true');

    await page.evaluate(() => {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => { throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); },
          enumerateDevices: async () => []
        }
      });
    });
    await click('startCamBtn');
    await bad('camStatus');

    await page.evaluate(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement('canvas');
        c.width = 320;
        c.height = 180;
        const cx = c.getContext('2d');
        const stream = (c.captureStream || c.mozCaptureStream).call(c, 15);
        cx.fillStyle = '#38bdf8';
        cx.fillRect(0, 0, 320, 180);
        return stream;
      };
    });
    await click('startCamBtn');
    await expect(el('camStatus')).toHaveClass(/\bok\b/);
    await expect(el('snapBtn')).toBeEnabled();
    await click('snapBtn');
    await expect(el('snapCard')).toBeVisible();
    await click('clearSnapBtn');
    await expect(el('snapCard')).toBeHidden();
    await click('stopCamBtn');
    await expect(el('stopCamBtn')).toBeDisabled();
  },
  'word-counter': async ({ fill, click, text, value }) => {
    await click('sampleBtn');
    await text('statWordLike', /[1-9]\d*/);
    await text('dBytes', /B/);
    await fill('input', '  你好  World 2026! \n\n\n 第二行  ');
    await text('statCjkEn', '5 / 1');
    await text('statWordLike', '7');
    await text('dDigits', '4');
    await text('dLines', '2 / 4');
    await click('cleanWsBtn');
    await value('input', '你好  World 2026!\n\n第二行');
    await click('clearBtn');
    await text('statTotal', '0');
  },
  'ico-generator': async ({ page, el, click, text, bad, upload }) => {
    await upload(false);
    await bad('status');
    await expect(el('downloadBtn')).toBeDisabled();
    await upload(true);
    await expect(el('status')).toHaveClass(/\bok\b/);
    await expect(el('downloadBtn')).toBeEnabled();
    await click('demoIconBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await click('presetWebBtn');
    await text('status', '16/32/48px');
    for (const sz of ['16', '32', '48']) {
      await page.locator('[data-ico-size="' + sz + '"]').uncheck();
    }
    await bad('status');
    await expect(el('downloadBtn')).toBeDisabled();
  },
  'stopwatch-timer': async ({ page, el, fill, click, text, bad }) => {
    await page.locator('[data-cd-sec="600"]').click();
    await text('clockDisplay', '10:00');
    await fill('inHours', '0');
    await fill('inMins', '0');
    await fill('inSecs', '0');
    await click('applyCustomBtn');
    await bad('status');
    await fill('inSecs', '15');
    await click('applyCustomBtn');
    await text('clockDisplay', '00:15');
    await page.locator('[data-tm-tab="stopwatch"]').click();
    await click('startPauseBtn');
    await click('lapBtn');
    await click('lapBtn');
    await expect(el('copyLapsBtn')).toBeEnabled();
    await click('resetBtn');
    await expect(el('copyLapsBtn')).toBeDisabled();
    await page.locator('[data-tm-tab="pomodoro"]').click();
    await text('clockDisplay', '25:00');
  },
  'chinese-converter': async ({ page, fill, click, text }) => {
    await fill('input', '头发与发财，皇后在后台，软件服务器');
    await text('output', '頭髮與發財，皇后在後台，軟件服務器');
    await page.locator('#twIdiomCheck').check();
    await text('output', '頭髮與發財，皇后在後台，軟體伺服器');
    await click('swapBtn');
    await page.locator('[data-zh-mode="t2s"]').click();
    await text('output', '头发与发财，皇后在后台，软件服务器');
    await fill('input', '重庆的银行很重要');
    await page.locator('[data-zh-mode="py_tone"]').click();
    await text('output', 'chóng qìng de yín háng hěn zhòng yào');
    await page.locator('[data-zh-mode="py_init"]').click();
    await page.locator('#compactPyCheck').check();
    await text('output', 'cqdyhhzy');
    await click('clearBtn');
    await expect(page.locator('#output')).toBeEmpty();
  },
  'unit-converter': async ({ page, el, fill, text, bad }) => {
    await page.locator('[data-cat="storage"]').click();
    await fill('valInput', '1');
    await expect(page.locator('[data-unit-card="gib"]')).toContainText('931.3225746');
    await page.locator('[data-cat="speed"]').click();
    await fill('valInput', '1000');
    await expect(page.locator('[data-unit-card="mbs"]')).toContainText('125 MB/s');
    await page.locator('[data-cat="temp"]').click();
    await fill('valInput', '37');
    await expect(page.locator('[data-unit-card="f"]')).toContainText('98.6 °F');
    await fill('valInput', 'not-a-num');
    await bad('status');
    await expect(el('resultGrid')).toBeEmpty();
  },
  'reaction-tester': async ({ page, el, click, text }) => {
    // Visual mode: start -> early press -> retry -> deterministic green signal -> record split
    await el('rtArena').dispatchEvent('pointerdown', { button: 0 });
    await expect(el('rtArena')).toHaveClass(/\bst-wait\b/);
    await el('rtArena').dispatchEvent('pointerdown', { button: 0 });
    await expect(el('rtArena')).toHaveClass(/\bst-early\b/);
    await el('rtArena').dispatchEvent('pointerdown', { button: 0 });
    await page.evaluate(() => window.__zkForceReactionSignal());
    await expect(el('rtArena')).toHaveClass(/\bst-go\b/);
    await el('rtArena').dispatchEvent('pointerdown', { button: 0 });
    await text('progTxt', '1 / 5');
    await expect(el('copyBtn')).toBeEnabled();

    // Aim trainer mode: hit target once and reset
    await page.locator('[data-rt-mode="aim"]').click();
    await el('rtArena').dispatchEvent('pointerdown', { button: 0 });
    await expect(el('aimTarget')).toBeVisible();
    await el('aimTarget').dispatchEvent('pointerdown', { button: 0 });
    await text('progTxt', '1 / 15');
    await click('resetBtn');
    await text('progTxt', '0 / 15');
  },
  'random-picker': async ({ page, el, fill, click, text, bad }) => {
    await fill('minVal', '1');
    await fill('maxVal', '5');
    await fill('numCount', '6');
    await click('genNumBtn');
    await bad('numStatus');
    await fill('numCount', '5');
    await click('genNumBtn');
    await expect(el('numStatus')).toHaveClass(/\bok\b/);
    await expect(page.locator('#numBalls .rp-ball')).toHaveCount(5);

    await page.locator('[data-rp-tab="list"]').click();
    await click('sampleListBtn');
    await click('drawListBtn');
    await expect(el('listStatus')).toHaveClass(/\bok\b/);
    await click('groupListBtn');
    await text('listOutput', /1/);
  },
  'barcode-generator': async ({ page, el, fill, click, text, bad }) => {
    await expect(page.locator('#bcList svg')).toHaveCount(2);
    await page.locator('[data-bc-demo="EAN13"]').click();
    await expect(el('status')).toHaveClass(/\bok\b/);
    await expect(page.locator('#bcList')).toContainText('6901234567892');
    await fill('bcInput', '6901234567899');
    await bad('status');
    await click('clearBtn');
    await bad('status');
    await expect(page.locator('#bcList svg')).toHaveCount(0);
  },
  'vat-calculator': async ({ page, el, fill, click, text, bad }) => {
    await fill('amountInput', '11300');
    await page.locator('[data-rate="13"]').click();
    await expect(el('status')).toHaveClass(/\bok\b/);
    await text('outNet', '10,000.00');
    await text('outTax', '1,300.00');
    await text('upper', '壹万壹仟叁佰元整');
    await page.locator('[data-mode="net"]').click();
    await fill('amountInput', '10000');
    await text('outGross', '11,300.00');
    await fill('amountInput', 'invalid');
    await bad('status');
  },
  'bank-card-validator': async ({ el, fill, click, text, bad }) => {
    await click('sampleVisaBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await text('outNetwork', 'Visa');
    await fill('cardInput', '4111111111111112');
    await bad('status');
    await fill('cardInput', '411111111111111');
    await click('calcNextBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await click('verifyFirstBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
  },
  'online-ruler': async ({ page, el, fill, click, text, bad }) => {
    await expect(page.locator('#rulerSvg')).toBeVisible();
    expect(await page.locator('#rulerSvg line').count()).toBeGreaterThan(300);
    await click('zeroCaliperBtn');
    await text('readMm', '0.0 mm');
    await page.locator('[data-cal="ppi"]').click();
    await fill('ppiInput', '10');
    await click('applyPpiBtn');
    await bad('status');
    await fill('ppiInput', '127');
    await click('applyPpiBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await text('readPpi', '127.0 PPI');
  },
  'image-to-pdf': async ({ page, el, click, upload, bad }) => {
    await upload(false);
    await bad('status');
    await click('sampleBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await expect(page.locator('#imgGrid .img-card')).toHaveCount(2);
    await page.locator('#imgGrid [data-act="rot"]').first().click();
    await expect(page.locator('#imgGrid .img-dim').first()).toContainText('90°');
    const pdfCheck = await page.evaluate(() => {
      const bytes = window.__zkBuildPdfBytes([{ width: 100, height: 100, bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]) }], { pageSize: 'a4p', marginPt: 24 });
      return bytes.length > 200 && bytes[0] === 0x25 && bytes[1] === 0x50;
    });
    expect(pdfCheck).toBe(true);
    await click('clearBtn');
    await expect(page.locator('#imgGrid .img-card')).toHaveCount(0);
  },
  'decibel-meter': async ({ page, el, click, text, bad }) => {
    await page.evaluate(() => {
      let allow = false;
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          enumerateDevices: async () => [{ kind: 'audioinput', deviceId: 'mic-1', label: 'Studio Test Mic' }],
          getUserMedia: async () => {
            if (!allow) {
              const err = new Error('Permission denied');
              err.name = 'NotAllowedError';
              throw err;
            }
            window.__zkDbTrackStopped = false;
            const track = {
              stop() { window.__zkDbTrackStopped = true; },
              getSettings: () => ({ deviceId: 'mic-1' })
            };
            return { getTracks: () => [track], getAudioTracks: () => [track] };
          }
        }
      });
      window.__zkAllowDbMic = () => { allow = true; };
      window.AudioContext = function () {
        this.state = 'running';
        this.sampleRate = 48000;
        this.createMediaStreamSource = () => ({ connect() {} });
        this.createAnalyser = () => ({
          fftSize: 1024,
          frequencyBinCount: 512,
          getFloatTimeDomainData(buf) { buf.fill(0.05); },
          getByteFrequencyData(buf) { buf.fill(100); }
        });
        this.close = async () => {};
      };
    });
    await click('startBtn');
    await bad('status');
    await page.evaluate(() => window.__zkAllowDbMic());
    await click('startBtn');
    await expect(el('status')).toHaveClass(/\bok\b/);
    await text('curDb', /\d+\.\d/);
    await click('stopBtn');
    expect(await page.evaluate(() => window.__zkDbTrackStopped)).toBe(true);
  },
  'ascii-table': async ({ page, el, fill, click, text }) => {
    await expect(page.locator('#asciiBody tr')).toHaveCount(128);
    await fill('textInput', '72 105');
    await click('decodeCodesBtn');
    await expect(el('textInput')).toHaveValue('Hi');
    await text('outHex', '48 69');
    await page.locator('[data-cat="ctrl"]').click();
    await expect(page.locator('#asciiBody tr')).toHaveCount(33);
    await fill('searchInput', '0x1B');
    await expect(page.locator('#asciiBody tr')).toHaveCount(1);
    await expect(page.locator('#asciiBody')).toContainText('ESC');
  },
  'list-ops': async ({ page, el, click, text }) => {
    await click('sampleBtn');
    await text('cnt-diffAB', '2');
    await text('cnt-inter', '2');
    await text('cnt-union', '6');
    await text('cnt-dupA', '1');
    await page.locator('[data-op="inter"]').click();
    await expect(el('output')).toHaveValue('ORD-2027002\nORD-2027005');
    await page.locator('[data-op="dupA"]').click();
    await expect(el('output')).toHaveValue(/ORD-2027002\t\(×2\)/);
    await click('clearBtn');
    await text('cnt-union', '0');
  },
};

function controls(page) {
  const el = id => page.locator('#' + id);
  const fill = (id, value) => el(id).fill(value);
  const click = id => el(id).click();
  const run = async (input, button) => { await fill('input', input); await click(button); };
  const bad = (id = 'status') => expect(el(id)).toHaveClass(/\bbad\b/);
  const text = (id, content) => expect(el(id)).toContainText(content);
  const value = (id, expected) => expect(el(id)).toHaveValue(expected);
  async function upload(image) {
    const png = image && await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 24;
      canvas.height = 16;
      return canvas.toDataURL().split(',')[1];
    });
    await el('file').setInputFiles(image
      ? { name: longFile, mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }
      : { name: 'wrong.txt', mimeType: 'text/plain', buffer: Buffer.from('wrong type') });
  }
  return { page, el, fill, click, run, bad, text, value, upload };
}

for (const tool of localTools) {
  const slug = tool.path.split('/')[1];
  if (!cases[slug]) throw new Error('Missing functional coverage for ' + slug);
  for (const prefix of ['/', '/en/']) {
    const tag = longTextTools.has(slug) ? ['@long-text'] : [];
    test('operation ' + prefix + tool.path, { tag }, async ({ page }) => {
      await page.goto(prefix + tool.path);
      await cases[slug](controls(page));
    });
  }
}

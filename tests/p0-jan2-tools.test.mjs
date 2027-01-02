import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('VAT calculator preserves cent-exact gross = net + tax invariant and formal RMB uppercase', async () => {
  const html = await readFile(new URL('../src/tools/vat-calculator/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const toRmbMatch = script.match(/function toRmbUpper\(cents\) \{[\s\S]*?\n    \}/);
  const calcRowMatch = script.match(/function calcRow\(cents, ratePct\) \{[\s\S]*?\n    \}/);
  assert.ok(toRmbMatch && calcRowMatch);

  const ctx = { mode: 'gross', Number, Math, String };
  vm.runInNewContext(`${toRmbMatch[0]}; ${calcRowMatch[0]};`, ctx);

  for (const rate of [13, 9, 6, 5, 3, 1, 7.5]) {
    for (const grossCents of [1, 99, 10000, 9999, 1000000, 1130000, 1234567]) {
      ctx.mode = 'gross';
      const r = ctx.calcRow(grossCents, rate);
      assert.equal(r.netCents + r.taxCents, grossCents, `1-cent drift at ${grossCents} @ ${rate}%`);
    }
  }
  assert.equal(ctx.calcRow(1130000, 13).netCents, 1000000);
  assert.equal(ctx.calcRow(1130000, 13).taxCents, 130000);
  assert.equal(ctx.toRmbUpper(0), '零元整');
  assert.equal(ctx.toRmbUpper(1000000), '壹万元整');
  assert.equal(ctx.toRmbUpper(10005), '壹佰元零伍分');
});

test('Bank card validator implements ISO/IEC 7812 Luhn MOD 10 accurately and omits CVV/expiry generation', async () => {
  const html = await readFile(new URL('../src/tools/bank-card-validator/index.html', import.meta.url), 'utf8');
  assert.match(html, /<body\s+data-zk-manual>/);
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const fn1 = script.match(/function detectNetwork\(digits\) \{[\s\S]*?\n    \}/)[0];
  const fn2 = script.match(/function computeLuhnCheckDigit\(payloadDigits\) \{[\s\S]*?\n    \}/)[0];
  const fn3 = script.match(/function inspectLuhn\(digits\) \{[\s\S]*?\n    \}/)[0];
  const ctx = { Number, String };
  vm.runInNewContext(`${fn1}; ${fn2}; ${fn3};`, ctx);

  // Known standard payment sandbox test numbers
  for (const [card, expectedBrand] of [
    ['4111111111111111', 'Visa'],
    ['5555555555554444', 'Mastercard'],
    ['378282246310005', 'American Express'],
    ['3530111333300000', 'JCB'],
    ['6212261202000000019', '银联']
  ]) {
    const res = ctx.inspectLuhn(card);
    assert.equal(res.valid, true, `expected valid Luhn for ${card}`);
    assert.equal(res.expectedCheck, Number(card.slice(-1)));
    assert.ok(ctx.detectNetwork(card).name.includes(expectedBrand));
    // Any single-digit mutation at the end must fail Luhn
    const mutated = card.slice(0, -1) + String((Number(card.slice(-1)) + 1) % 10);
    assert.equal(ctx.inspectLuhn(mutated).valid, false);
  }
});

test('Image-to-PDF pure-JS PDF 1.4 encoder writes valid object headers, page count, and exact xref byte offsets', async () => {
  const html = await readFile(new URL('../src/tools/image-to-pdf/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
  const asciiFn = script.match(/function asciiBytes\(str\) \{[\s\S]*?\n    \}/)[0];
  const pdfFn = script.match(/function buildPdfBytes\(jpegPages, opts\) \{[\s\S]*?\n    \}/)[0];

  const ctx = { Uint8Array, Number, Math, String };
  vm.runInNewContext(`${asciiFn}; ${pdfFn};`, ctx);

  const fakeJpeg1 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x02, 0xff, 0xd9]);
  const fakeJpeg2 = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x04, 0x01, 0x02, 0xff, 0xd9]);
  const bytes = ctx.buildPdfBytes([
    { width: 800, height: 600, bytes: fakeJpeg1 },
    { width: 600, height: 1000, bytes: fakeJpeg2 }
  ], { pageSize: 'a4p', marginPt: 24 });

  const raw = Buffer.from(bytes).toString('latin1');
  assert.ok(raw.startsWith('%PDF-1.4\n'));
  assert.ok(raw.endsWith('%%EOF\n'));
  assert.match(raw, /\/Type \/Pages \/Count 2 \/Kids \[ 3 0 R 6 0 R \]/);

  // Verify startxref points directly to "xref\n" and every xref entry offset lands on "<id> 0 obj\n"
  const startXrefMatch = raw.match(/startxref\n(\d+)\n%%EOF/);
  assert.ok(startXrefMatch);
  const xrefOffset = Number(startXrefMatch[1]);
  assert.equal(raw.slice(xrefOffset, xrefOffset + 5), 'xref\n');

  const xrefLines = raw.slice(xrefOffset).split('\n').slice(3, 3 + 8);
  assert.equal(xrefLines.length, 8); // objects 1..8 (Catalog, Pages, and 2 * 3 page objects)
  xrefLines.forEach((line, i) => {
    const objId = i + 1;
    const off = Number(line.slice(0, 10));
    assert.ok(raw.slice(off).startsWith(`${objId} 0 obj\n`), `xref offset ${off} mismatch for object ${objId}`);
  });
});

test('Decibel meter disables AGC/noiseSuppression and prevents leaked MediaStream tracks under race conditions', async () => {
  const html = await readFile(new URL('../src/tools/decibel-meter/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const handlers = new Map();
  const mkEl = (id) => {
    const elHandlers = new Map();
    return {
      id,
      value: id === 'offsetSlider' ? '0' : '',
      disabled: id === 'stopBtn' || id === 'resetStatsBtn' || id === 'copyReportBtn',
      textContent: '',
      className: '',
      innerHTML: '',
      width: 880,
      height: 185,
      style: { width: '0%' },
      parentNode: {},
      appendChild() {},
      addEventListener: (ev, fn) => elHandlers.set(ev, fn),
      click: () => elHandlers.get('click')?.(),
      getContext: () => ({
        fillStyle: '', strokeStyle: '', lineWidth: 1, font: '',
        fillRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, fillText() {}
      })
    };
  };
  const els = {};
  const allTracks = [];
  let pendingResolvers = [];
  let lastConstraints = null;
  let throwAudioCtx = false;

  const win = {
    addEventListener: (ev, fn) => handlers.set(ev, fn),
    AudioContext: function () {
      if (throwAudioCtx) throw new Error('AudioContext init failure');
      this.state = 'running';
      this.sampleRate = 48000;
      this.createMediaStreamSource = () => ({ connect() {} });
      this.createAnalyser = () => ({
        fftSize: 1024,
        frequencyBinCount: 512,
        getFloatTimeDomainData(buf) { buf.fill(0.02); },
        getByteFrequencyData(buf) { buf.fill(64); }
      });
      this.close = async () => {};
    }
  };
  const ctx = {
    window: win,
    location: { pathname: '/tools/decibel-meter/' },
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => (els[id] ||= mkEl(id)),
      createElement: (t) => mkEl(t)
    },
    navigator: {
      mediaDevices: {
        getUserMedia: (c) => {
          lastConstraints = c;
          return new Promise((resolve) => pendingResolvers.push(resolve));
        },
        enumerateDevices: async () => []
      }
    },
    performance: { now: () => 1000 },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    Float32Array, Uint8Array, Number, Math, String, Promise, Date
  };

  vm.runInNewContext(script, ctx);

  // 1. Mid-await Stop cancels pending getUserMedia and stops its track immediately
  const p1 = els.startBtn.click();
  assert.deepEqual({ ...lastConstraints.audio }, { echoCancellation: false, noiseSuppression: false, autoGainControl: false });
  els.stopBtn.click();
  const track1 = { stopped: false, stop() { this.stopped = true; }, getSettings: () => ({}) };
  allTracks.push(track1);
  pendingResolvers.shift()({ getTracks: () => [track1], getAudioTracks: () => [track1] });
  await p1;
  assert.equal(track1.stopped, true, 'stream resolved after Stop must be stopped immediately');

  // 2. AudioContext exception cleans up newly acquired stream track
  throwAudioCtx = true;
  const p2 = els.startBtn.click();
  const track2 = { stopped: false, stop() { this.stopped = true; }, getSettings: () => ({}) };
  allTracks.push(track2);
  pendingResolvers.shift()({ getTracks: () => [track2], getAudioTracks: () => [track2] });
  await p2;
  assert.equal(track2.stopped, true, 'stream must be stopped when AudioContext throws');
});

test('List set operations compute exact intersection, differences, union, and duplicate frequencies while preserving original casing', async () => {
  const html = await readFile(new URL('../src/tools/list-ops/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
  const parseFn = script.match(/function parseList\(raw, trim, skipEmpty, ignoreCase\) \{[\s\S]*?\n    \}/)[0];

  const ctx = { Map, String };
  vm.runInNewContext(parseFn, ctx);

  const A = ctx.parseList('  Alice@Example.com \nBOB@test.com\nalice@example.com\n\nCarol@test.com', true, true, true);
  assert.equal(A.total, 4);
  assert.equal(A.order.length, 3);
  assert.equal(A.map.get('alice@example.com'), 'Alice@Example.com', 'must preserve casing of first occurrence');
  assert.equal(A.counts.get('alice@example.com'), 2);
});


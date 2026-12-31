import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('audio-tester prevents leaked MediaStream tracks under rapid concurrent starts, mid-await stop, and Web Audio exceptions', async () => {
  const html = await readFile(new URL('../src/tools/audio-tester/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const elements = new Map();
  function makeEl(id) {
    const el = {
      id,
      value: id === 'toneFreq' ? '440' : (id === 'toneVol' ? '25' : ''),
      width: 520,
      height: 140,
      textContent: '',
      innerHTML: '',
      className: '',
      disabled: id === 'stopMicBtn' || id === 'loopbackBtn' || id === 'stopToneBtn',
      style: { width: '0%' },
      listeners: {},
      classList: { add() {}, remove() {}, toggle() {} },
      getContext: () => ({ fillRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {} }),
      addEventListener(type, fn) { this.listeners[type] = fn; },
      dispatchEvent(ev) { if (this.listeners[ev.type]) this.listeners[ev.type](ev); },
      appendChild() {},
      removeAttribute() {}
    };
    elements.set(id, el);
    return el;
  }
  [
    'micSelect', 'startMicBtn', 'stopMicBtn', 'loopbackBtn', 'micStatus', 'micCanvas',
    'micMeterFill', 'micLevelPct', 'micDb', 'micPeak', 'micRate',
    'toneStatus', 'toneFreq', 'toneFreqVal', 'toneVol', 'toneVolVal', 'stopToneBtn'
  ].forEach(makeEl);

  let pendingResolvers = [];
  let shouldThrowAudioCtx = false;

  function makeMockStream(label) {
    const state = { label, stopped: false };
    const track = {
      label,
      stop() { state.stopped = true; },
      getSettings() { return { deviceId: label }; }
    };
    return {
      state,
      stream: {
        getTracks: () => [track],
        getAudioTracks: () => [track]
      }
    };
  }

  class MockAudioContext {
    constructor() {
      if (shouldThrowAudioCtx) throw new Error('AudioContext init failure');
      this.state = 'running';
      this.sampleRate = 48000;
      this.closed = false;
    }
    createMediaStreamSource() { return { connect() {} }; }
    createAnalyser() {
      return {
        fftSize: 256,
        frequencyBinCount: 128,
        getByteFrequencyData() {},
        getByteTimeDomainData() {}
      };
    }
    async close() { this.closed = true; }
  }

  const ctx = {
    window: {
      AudioContext: MockAudioContext,
      MediaRecorder: function () {},
      addEventListener() {}
    },
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => elements.get(id) || makeEl(id),
      querySelectorAll: () => [],
      createElement: (tag) => makeEl(tag)
    },
    navigator: {
      mediaDevices: {
        getUserMedia: () => new Promise(resolve => pendingResolvers.push(resolve)),
        enumerateDevices: async () => []
      }
    },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    setTimeout,
    clearTimeout,
    setInterval: () => 1,
    clearInterval: () => {},
    Event
  };
  ctx.AudioContext = MockAudioContext;

  vm.runInNewContext(script, ctx);

  // Case 1: Rapid concurrent startMic() calls (e.g. click + device change while permission prompt is open)
  const p1 = elements.get('startMicBtn').listeners.click();
  const p2 = elements.get('micSelect').listeners.change();
  assert.equal(pendingResolvers.length, 2);

  const s1 = makeMockStream('mic-1');
  const s2 = makeMockStream('mic-2');
  pendingResolvers[0](s1.stream);
  await p1;
  // Stale stream s1 MUST already be stopped immediately on resolution!
  assert.equal(s1.state.stopped, true, 'superseded stream 1 must be stopped immediately');

  pendingResolvers[1](s2.stream);
  await new Promise(r => setTimeout(r, 10));
  assert.equal(s2.state.stopped, false, 'latest stream 2 should be active');

  // Clicking Stop must stop stream 2 cleanly
  elements.get('stopMicBtn').listeners.click();
  assert.equal(s2.state.stopped, true, 'stream 2 must stop when user clicks Stop');

  // Case 2: User clicks Stop WHILE getUserMedia is still awaiting permission
  pendingResolvers = [];
  const p3 = elements.get('startMicBtn').listeners.click();
  assert.equal(elements.get('stopMicBtn').disabled, false, 'Stop button must be enabled while awaiting permission');
  elements.get('stopMicBtn').listeners.click();

  const s3 = makeMockStream('mic-late');
  pendingResolvers[0](s3.stream);
  await p3;
  assert.equal(s3.state.stopped, true, 'late stream arriving after Stop must be stopped immediately');
  assert.equal(elements.get('stopMicBtn').disabled, true);

  // Case 3: getUserMedia succeeds, then AudioContext throws during initialization
  pendingResolvers = [];
  shouldThrowAudioCtx = true;
  const p4 = elements.get('startMicBtn').listeners.click();
  const s4 = makeMockStream('mic-err');
  pendingResolvers[0](s4.stream);
  await p4;
  assert.equal(s4.state.stopped, true, 'stream must be stopped if AudioContext throws after getUserMedia');
  assert.equal(elements.get('stopMicBtn').disabled, true);
  assert.match(elements.get('micStatus').className, /\bbad\b/);
});

test('chinese-converter resolves one-to-many Simplified->Traditional phrases, HK/TW terms, and polyphone Pinyin offline', async () => {
  const html = await readFile(new URL('../src/tools/chinese-converter/index.html', import.meta.url), 'utf8');
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];

  const elements = new Map();
  const modeButtons = [];
  function makeEl(id, checked = false) {
    const el = {
      id,
      value: '',
      checked,
      hidden: false,
      textContent: '',
      className: '',
      listeners: {},
      classList: { toggle() {} },
      addEventListener(type, fn) { this.listeners[type] = fn; },
      focus() {}
    };
    elements.set(id, el);
    return el;
  }
  ['input', 'output', 'status', 'charCount', 'twIdiomCheck', 'capPyCheck', 'compactPyCheck',
   'twOptWrap', 'capOptWrap', 'compactOptWrap', 'sampleBtn', 'swapBtn', 'clearBtn', 'copyBtn'].forEach(id => makeEl(id));

  ['s2t', 't2s', 'py_tone', 'py_plain', 'py_num', 'py_init', 'py_ruby'].forEach(m => {
    const btn = makeEl('mode_' + m);
    btn.getAttribute = () => m;
    modeButtons.push(btn);
  });

  const ctx = {
    window: {},
    document: {
      documentElement: { lang: 'zh-CN' },
      getElementById: (id) => elements.get(id) || makeEl(id),
      querySelectorAll: (sel) => sel === '[data-zh-mode]' ? modeButtons : []
    },
    navigator: { clipboard: { writeText: async () => {} } },
    atob: (b64) => Buffer.from(b64, 'base64').toString('binary'),
    TextDecoder,
    Uint8Array
  };
  vm.runInNewContext(script, ctx);

  // S2T disambiguation: 发 (髮 vs 發), 后 (后 vs 後), 干 (乾 vs 幹), 表 (錶 vs 表), 面 (麵 vs 裡)
  elements.get('input').value = '头发发财 皇后以后 干净干活 手表表达 面条里面';
  elements.get('input').listeners.input();
  assert.equal(elements.get('output').textContent, '頭髮發財 皇后以後 乾淨幹活 手錶表達 麵條裡面');

  // HK/TW terminology toggle
  elements.get('twIdiomCheck').checked = true;
  elements.get('input').value = '软件服务器与异步内存';
  elements.get('input').listeners.input();
  assert.equal(elements.get('output').textContent, '軟體伺服器與非同步記憶體');

  // Polyphone Pinyin disambiguation
  modeButtons.find(b => b.getAttribute() === 'py_tone').listeners.click();
  elements.get('input').value = '重庆的银行与音乐真快乐';
  elements.get('input').listeners.input();
  assert.equal(elements.get('output').textContent, 'chóng qìng de yín háng yǔ yīn yuè zhēn kuài lè');

  // Tone numbers
  modeButtons.find(b => b.getAttribute() === 'py_num').listeners.click();
  assert.equal(elements.get('output').textContent, 'chong2 qing4 de yin2 hang2 yu3 yin1 yue4 zhen1 kuai4 le4');
});

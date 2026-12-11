import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

async function loadUAEngine() {
  const html = await readFile(new URL('../src/tools/ua-parser/index.html', import.meta.url), 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/i);
  assert.ok(match, 'expected inline script in ua-parser');
  const sandbox = {};
  vm.runInNewContext(match[1], sandbox);
  assert.ok(sandbox.UAEngine, 'expected UAEngine on sandbox');
  return sandbox.UAEngine;
}

test('UAEngine identifies domestic App WebViews (WeChat, Mini-Program, Feishu, DingTalk) and reduced OS tokens', async () => {
  const engine = await loadUAEngine();

  const wechatMp = engine.parse(engine.PRESETS.wechat_mp);
  assert.match(wechatMp.container.name, /微信小程序/);
  assert.equal(wechatMp.networkType, '5G');
  assert.match(wechatMp.deviceType, /Mobile/);

  const feishu = engine.parse(engine.PRESETS.feishu_mobile);
  assert.match(feishu.container.name, /飞书/);
  assert.equal(feishu.os.name, 'iOS');

  const dingtalk = engine.parse(engine.PRESETS.dingtalk_mobile);
  assert.match(dingtalk.container.name, /钉钉/);

  const macChrome = engine.parse(engine.PRESETS.chrome_mac);
  assert.equal(macChrome.browser.name, 'Google Chrome');
  assert.equal(macChrome.engine.name, 'Blink');
  assert.match(macChrome.os.note, /10_15_7/);
});

test('UAEngine distinguishes Search and AI crawlers (Googlebot, Bingbot, GPTBot)', async () => {
  const engine = await loadUAEngine();

  const gbot = engine.parse(engine.PRESETS.googlebot);
  assert.equal(gbot.bot.name, 'Googlebot');
  assert.match(gbot.deviceType, /Bot/);

  const bbot = engine.parse(engine.PRESETS.bingbot);
  assert.equal(bbot.bot.name, 'Bingbot');

  const gpt = engine.parse(engine.PRESETS.gptbot);
  assert.equal(gpt.bot.name, 'GPTBot');
});

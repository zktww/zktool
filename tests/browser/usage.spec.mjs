import { test, expect } from './fixture.mjs';

const origin = 'https://tools.zktww.cn';

// Exercise production-only branches with local files. The fixture blocks third parties.
async function preview(page, baseURL, path) {
  await page.route(origin + '/**', async route => {
    const url = new URL(route.request().url());
    // Firefox includes the production Host in intercepted requests. A fresh GET
    // lets the local server validate its own host, without forwarding test input.
    const response = await page.request.get(baseURL + url.pathname, { maxRedirects: 0 });
    await route.fulfill({ response });
  });
  const response = await page.goto(origin + path);
  expect(response?.status(), 'Local preview must serve the requested page').toBe(200);
  await expect(page.locator('main')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Array.isArray(window.dataLayer) && !!window.zkUsage)).toBe(true);
}

const events = page => page.evaluate(() => window.dataLayer
  .filter(command => command[0] === 'event')
  .map(([, name, params]) => ({ name, ...params })));

test('usage: localhost does not initialize analytics', async ({ page }) => {
  await page.goto('/tools/cert-decoder/');
  await page.locator('#sample').click();
  expect(await page.evaluate(() => Boolean(window.zkUsage || window.dataLayer))).toBe(false);
});

test('usage: home search is bucketed, flushed once on selection and never includes search terms', async ({ page, baseURL }) => {
  await preview(page, baseURL, '/en/?secret=private-url#private-fragment');
  const search = page.locator('#tool-search');
  await search.fill('private-search-never-send');
  await expect.poll(() => events(page)).toMatchObject([{ name: 'tool_search', result_bucket: 'none' }]);
  await search.fill('chmod');
  const card = page.locator('[data-tool-card][data-tool-path="tools/chmod-calculator/"]');
  await card.evaluate(a => a.addEventListener('click', e => e.preventDefault()));
  await card.click();
  expect(await events(page)).toMatchObject([
    { name: 'tool_search', surface: 'home' },
    { name: 'tool_search', surface: 'home', result_bucket: 'one' },
    { name: 'tool_select', surface: 'search', tool_id: 'chmod-calculator', site_locale: 'en' }
  ]);
  expect(await page.evaluate(() => JSON.stringify(window.dataLayer))).not.toContain('private-');
});

test('usage: GA4 outcomes follow real actions without logging text, passwords or copies', async ({ page, baseURL }) => {
  await preview(page, baseURL, '/tools/aes-tool/');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.resolve() }, configurable: true
  }));
  expect(await events(page)).toEqual([]);
  await page.locator('#input').fill('private-message');
  await page.locator('#encBtn').click();
  await page.locator('#passwd').fill('private-password');
  await page.locator('#encBtn').click();
  await page.locator('#reuse').click();
  await page.locator('#decBtn').click();
  await page.locator('#copy').click();
  const common = { tool_id: 'aes-tool', site_locale: 'zh-CN', send_to: 'G-G6HVFM4BRK' };
  await expect.poll(() => events(page)).toEqual([
    { ...common, name: 'tool_start' },
    { ...common, name: 'tool_result', tool_action: 'encrypt', outcome: 'error' },
    { ...common, name: 'tool_result', tool_action: 'encrypt', outcome: 'success' },
    { ...common, name: 'tool_result', tool_action: 'decrypt', outcome: 'success' },
    { ...common, name: 'tool_copy', outcome: 'success' }
  ]);
  expect(await page.evaluate(() => JSON.stringify(window.dataLayer))).not.toMatch(/private-|zkaes1:/);
});

test('usage: palette search and failed copy exclude the clipboard content', async ({ page, baseURL }) => {
  await preview(page, baseURL, '/en/tools/cert-decoder/');
  // In-page anchors and arbitrary paths are not tool selections.
  await page.locator('a.zk-skip').focus();
  await page.keyboard.press('Enter');
  await page.evaluate(() => window.zkUsage.select('tools/private-unknown/', 'home'));
  expect(await events(page)).toEqual([]);
  await page.keyboard.press('Control+k');
  await page.locator('.zk-palette input').fill('chmod');
  await expect.poll(() => events(page)).toMatchObject([{ name: 'tool_search', surface: 'palette' }]);
  await page.keyboard.press('Escape');
  await page.evaluate(async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error()) } });
    document.execCommand = () => false;
    await window.copyText('private-clipboard').catch(() => {});
  });
  expect(await events(page)).toMatchObject([
    { name: 'tool_search' },
    { name: 'tool_copy', tool_id: 'cert-decoder', outcome: 'error' }
  ]);
  expect(await page.evaluate(() => JSON.stringify(window.dataLayer))).not.toContain('private-clipboard');
});

test('usage: live calculation ignores defaults and coalesces partial edits', async ({ page, baseURL }) => {
  await preview(page, baseURL, '/en/tools/chmod-calculator/');
  expect(await events(page)).toEqual([]);
  await page.locator('#mask-input').fill('0');
  await page.locator('#mask-input').fill('027');
  await expect.poll(() => events(page)).toMatchObject([
    { name: 'tool_start', tool_id: 'chmod-calculator' },
    { name: 'tool_result', tool_action: 'umask', outcome: 'success' }
  ]);
});

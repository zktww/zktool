import { test, expect } from '@playwright/test';
import { urls, localTools } from '../../src/data/site.mjs';
import { infoPages, releases } from '../../src/data/info.mjs';
import { buildRecommendations } from '../../src/data/related.mjs';

const related = buildRecommendations(localTools);

// Only local assets are needed to start the app. Do not leak CI input or send analytics.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === baseURL || !/^https?:$/.test(url.protocol)
      ? route.continue() : route.abort();
  });
  page.on('pageerror', error => expect.soft(error, 'uncaught exception').toBeUndefined());
  page.on('requestfailed', request => {
    if (new URL(request.url()).origin === baseURL && request.failure()?.errorText !== 'net::ERR_ABORTED') {
      expect.soft(request.failure(), request.url()).toBeNull();
    }
  });
  page.on('response', response => {
    if (new URL(response.url()).origin === baseURL && response.request().resourceType() !== 'document') {
      expect.soft(response.status(), response.url()).toBeLessThan(400);
    }
  });
});

for (const url of urls) {
  const path = new URL(url).pathname;
  test('page ' + path, async ({ page }) => {
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    expect(new URL(page.url()).pathname).toBe(path);
    // The Markdown preview renders user-authored headings alongside the page title.
    await expect(page.locator('h1:not(#preview *)')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', path.startsWith('/en/') ? 'en' : 'zh-CN');
    const root = path.startsWith('/en/') ? '/en/' : '/';
    for (const {slug} of infoPages) {
      await expect(page.locator(`[data-info-nav] a[href="${root + slug}/"]`)).toBeVisible();
    }
    if (path.includes('/templates/')) await expect(page.locator('#diagram svg')).toBeVisible();
    if (path.includes('/http-reference/')) {
      await page.locator('#tabMime').click();
      await expect(page.locator('.code-item').first()).toContainText('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await page.locator('#tabStatus').click();
    }
    if (path.includes('/tools/')) {
      const slug = path.split('/').at(-2);
      const actual = await page.locator('.zk-related-grid a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      expect(actual).toEqual(related.get(slug).map(s => root + 'tools/' + s + '/'));
      const menu = page.locator('.zk-nav-btn');
      await menu.click();
      await expect(page.locator('#zk-nav-menu [role=menuitem]').first()).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#zk-nav-menu')).toBeHidden();
    }
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      const root = document.documentElement;
      if (root.scrollWidth <= root.clientWidth + 1) return [];
      return [root.scrollWidth, root.clientWidth, ...Array.from(document.querySelectorAll('main *'))
        .filter(el => el.getBoundingClientRect().right > root.clientWidth + 1 || el.scrollWidth > el.clientWidth + 1)
        .slice(0, 6).map(el => el.id || el.className || el.tagName)];
    });
    expect(overflow, 'horizontal overflow: content width, viewport, suspects').toEqual([]);
  });
}

for (const prefix of ['/', '/en/']) {
  test('worked examples ' + prefix, async ({ page }) => {
    for (const [tool, field, value, result, expected] of [
      ['cron-tool', '#expr', '0 9 * * 1-5', '#next', '09:00'],
      ['cidr-calculator', '#cidr', '192.0.2.0/27', '#result', '192.0.2.31'],
      ['hash-tool', '#input', 'abc', '#results', /ba7816bf/i],
    ]) {
      await page.goto(prefix);
      await page.locator('a[href="#examples"]').click();
      await page.locator(`[data-example="${tool}"]`).click();
      await expect(page.locator(field)).toHaveValue(value);
      await expect(page.locator(result)).toContainText(expected);
    }
  });

  test('information pages and changelog ' + prefix, async ({ page }) => {
    await page.goto(prefix);
    await page.locator('#tool-search').fill('dns');
    await expect(page.locator('#examples')).toBeHidden();
    await page.locator('#tool-search').press('Escape');
    await expect(page.locator('#examples')).toBeVisible();
    const id = 'release-' + releases[0].date;
    await page.locator(`a[href="${prefix}changelog/#${id}"]`).click();
    await expect(page.locator('#' + id)).toBeInViewport();
    await page.locator(`[data-info-nav] a[href="${prefix}about/"]`).click();
    await expect(page.locator('#open-source')).toBeVisible();
    await page.locator(`[data-info-nav] a[href="${prefix}privacy/"]`).click();
    await expect(page.locator('#analytics')).toContainText('Vercel');
    await page.locator('.site-header .zk-lang-link').click();
    await expect(page).toHaveURL(new URL(prefix === '/' ? '/en/privacy/' : '/privacy/', page.url()).href);
    await expect(page.locator('h1')).toHaveText(prefix === '/' ? 'Privacy policy' : '隐私政策');
  });

  test('DNS keeps successful records after partial failure ' + prefix, async ({ page }) => {
    await page.route(/^https:\/\/(cloudflare-dns\.com|dns\.google)\//, route => {
      const type = new URL(route.request().url()).searchParams.get('type');
      const json = { Status: type === 'MX' ? 2 : 0, Answer: type === 'A' ? [{ type: 1, TTL: 60, data: '192.0.2.1' }] : [] };
      return route.fulfill({ json, headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await page.goto(prefix + 'tools/dns-lookup/');
    await page.locator('#domainInput').fill('https://example.com/path?demo=1');
    await page.locator('#domainInput').press('Enter');
    await expect(page.locator('#domainInput')).toHaveValue('example.com');
    await expect(page.locator('.res-box')).toHaveCount(2);
    for (const card of await page.locator('.res-box').all()) {
      await expect(card).toContainText('192.0.2.1');
      await expect(card).toContainText('MX: SERVFAIL');
      await expect(card).toContainText(prefix === '/' ? '部分失败' : 'Partial failure');
    }
  });

  test('certificate, leap day and timestamp ' + prefix, async ({ page }) => {
    await page.goto(prefix + 'tools/cert-decoder/');
    await page.locator('#sample').click();
    await expect(page.locator('[id^="fp256-"]').first()).toHaveText(/^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/i);
    await page.goto(prefix + 'tools/date-calculator/');
    await page.locator('#start').fill('2024-02-28');
    await page.locator('#end').fill('2024-03-01');
    await expect(page.locator('#days')).toHaveText('2');
    await page.goto(prefix + 'tools/timestamp-converter/');
    await page.locator('#unixInput').fill('1704067200000');
    await page.locator('#btnParseUnix').click();
    await expect(page.locator('#isoStr')).toContainText('2024-01-01T00:00:00');
  });

  test('search and smart paste ' + prefix, async ({ page }) => {
    await page.goto(prefix);
    const search = page.locator('#tool-search');
    await search.fill('dns');
    await expect(page.locator('a[href$="tools/dns-lookup/"]:visible').first()).toBeVisible();
    await search.fill('{"sample":42}');
    await expect(page.locator('[data-smart-paste]')).toBeVisible();
    await search.press('Enter');
    await page.waitForURL('**' + prefix + 'tools/json-formatter/');
    expect(new URL(page.url()).pathname).toBe(prefix + 'tools/json-formatter/');
    await expect(page.locator('#input')).toHaveValue(/"sample"/);
    await page.locator('#btnMinify').click();
    await expect(page.locator('#outText')).toHaveText('{"sample":42}');
    await page.locator('.zk-lang-link').click();
    await expect(page.locator('html')).toHaveAttribute('lang', prefix === '/' ? 'en' : 'zh-CN');
  });

  test('address menu stays above form ' + prefix, async ({ page }) => {
    await page.goto(prefix + 'tools/us-address-generator/');
    await page.locator('.zk-nav-btn').click();
    const links = page.locator('#zk-nav-menu [role=menuitem]');
    expect(await links.count()).toBeGreaterThanOrEqual(localTools.length - 1);
    // Hit-test the visible part of each row, including rows overlapping custom selects.
    const covered = await links.evaluateAll(elements => elements.filter(el => {
      const box = el.getBoundingClientRect();
      const y = box.top + box.height / 2;
      const menu = el.closest('#zk-nav-menu').getBoundingClientRect();
      return y > menu.top && y < menu.bottom && !el.contains(document.elementFromPoint(box.left + box.width / 2, y));
    }).map(el => el.textContent));
    expect(covered).toEqual([]);
  });

  test('known results ' + prefix, async ({ page }) => {
    await page.goto(prefix + 'tools/hash-tool/');
    await page.locator('#sample').click();
    await expect(page.locator('#results')).toContainText(/ba7816bf8f01cfea414140de5dae2223/i);
    await page.goto(prefix + 'tools/base64-converter/');
    await page.locator('#input').fill('你好');
    await page.locator('#enc').click();
    await expect(page.locator('#output')).toHaveText('5L2g5aW9');
    await page.goto(prefix + 'tools/docker-compose-converter/');
    await page.locator('#input').fill('docker run --name web -p 8080:80 nginx:alpine');
    await page.locator('#convert').click();
    await expect(page.locator('#output')).toContainText('image: nginx:alpine');
    await expect(page.locator('#output')).toContainText('8080:80');
  });
}

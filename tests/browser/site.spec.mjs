import { test, expect } from './fixture.mjs';
import { urls, localTools } from '../../src/data/site.mjs';
import { infoPages, releases } from '../../src/data/info.mjs';
import { buildRecommendations } from '../../src/data/related.mjs';

const related = buildRecommendations(localTools);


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
    if (path.includes('/templates/')) {
      await expect(page.locator('#diagram svg')).toBeVisible();
      expect(await page.evaluate(() => typeof window.mermaid)).toBe('undefined');
    }
    if (path.includes('/http-reference/')) {
      await page.locator('#tabMime').click();
      await expect(page.locator('.code-item').first()).toContainText('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
      await page.locator('#tabStatus').click();
    }
    if (path.includes('/tools/')) {
      const slug = path.split('/').at(-2);
      await expect(page.locator('main.wrap > #tool-workspace .zk-tool-icon svg')).toBeVisible();
      await expect(page.locator('.zk-crumb-home')).toHaveAccessibleName(root === '/' ? '首页' : 'Home');
      await expect(page.locator('.zk-lang-link')).toHaveAttribute('href',
        (root === '/' ? '/en/' : '/') + 'tools/' + slug + '/');
      const clipped = await page.locator('.zk-actions > *, .pane-head button, .panel .zk-select-btn')
        .evaluateAll(controls => controls.filter(el => {
          if (!el.getClientRects().length) return false;
          const bounds = el.closest('.top, .pane-head, .panel').getBoundingClientRect();
          const rect = el.getBoundingClientRect();
          return rect.left < bounds.left - 1 || rect.right > bounds.right + 1;
        }).map(el => el.id || el.className));
      expect(clipped, 'controls outside their container').toEqual([]);
      if (root === '/en/') {
        const untranslated = await page.locator('main.wrap').evaluate(main => {
          // Chinese currency and mojibake are intentional sample data, not UI strings.
          const values = [];
          const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const parent = walker.currentNode.parentElement;
            if (!parent.closest('script,style,.zk-lang-link,#upper,#resultsArea,textarea')
                && parent.getClientRects().length) values.push(walker.currentNode.textContent);
          }
          for (const el of main.querySelectorAll('input, textarea, [aria-label], [title]')) {
            if (el.matches('.zk-lang-link')) continue;
            values.push(el.title, el.getAttribute('aria-label'));
            if (!el.matches('#input') || !main.querySelector('#resultsArea')) values.push(el.value);
          }
          return values.filter(value => /\p{Script=Han}/u.test(value)).slice(0, 5);
        });
        expect(untranslated, 'English UI contains untranslated text').toEqual([]);
      }
      const actual = await page.locator('.zk-related-grid a').evaluateAll(links => links.map(a => a.getAttribute('href')));
      expect(actual).toEqual(related.get(slug).map(s => root + 'tools/' + s + '/'));
      const menu = page.locator('.zk-nav-btn');
      await menu.click();
      await expect(page.locator('#zk-nav-menu [role=menuitem]').first()).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#zk-nav-menu')).toBeHidden();
      await expect(menu).toBeFocused();
    }
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      const root = document.documentElement;
      // A value can cross a card's edge without reaching the viewport edge.
      const spills = Array.from(document.querySelectorAll('.panel, .res-row, .seo-notes'))
        .filter(el => el.clientWidth && getComputedStyle(el).overflowX === 'visible'
          && el.scrollWidth > el.clientWidth + 2);
      if (root.scrollWidth <= root.clientWidth + 1 && !spills.length) return [];
      return [root.scrollWidth, root.clientWidth, ...Array.from(document.querySelectorAll('main *'))
        .filter(el => el.getBoundingClientRect().right > root.clientWidth + 1 || el.scrollWidth > el.clientWidth + 1)
        .slice(0, 6).map(el => el.id || el.className || el.tagName)];
    });
    expect(overflow, 'horizontal overflow: content width, viewport, suspects').toEqual([]);
  });
}

for (const prefix of ['/', '/en/']) {
  test('keyboard navigation and select focus ' + prefix, async ({ page, browserName }) => {
    await page.goto(prefix + 'tools/us-address-generator/#keep');
    // WebKit's default keyboard mode skips links without Option.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(page.locator('.zk-skip')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#tool-workspace')).toBeFocused();
    expect(new URL(page.url()).hash).toBe('#keep');
    const trigger = page.locator('.opt-grid .zk-select-btn').first();
    await trigger.press('ArrowDown');
    const list = page.getByRole('listbox');
    await expect(list).toBeVisible();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    await expect(list).toHaveAttribute('aria-activedescendant', await list.locator('.is-active').getAttribute('id'));
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(list).toBeHidden();
  });

  test('screen modes fit across the two-column breakpoint ' + prefix, async ({ page }) => {
    await page.goto(prefix + 'tools/screen-tester/');
    for (const width of [860, 861, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      const modes = page.locator('#modeGrid .mode-btn');
      await expect(modes.first()).toBeVisible();
      const overflow = await modes.evaluateAll(items => items
        .filter(item => item.scrollWidth > item.clientWidth + 1).map(item => item.innerText));
      expect(overflow, 'button labels at ' + width).toEqual([]);
    }
  });

  test('Mermaid templates and preview controls ' + prefix, async ({ page }) => {
    const engine = [];
    page.on('request', request => {
      if (request.url().includes('/vendor/mermaid.min.js')) engine.push(request.url());
    });
    await page.goto(prefix + 'tools/mermaid-editor/');
    const chooser = page.locator('.zk-select:has(#exampleSel) .zk-select-btn');
    await expect(page.locator('#status.is-ok')).toBeVisible();
    await page.locator('#btnReset').click();
    const diagram = page.locator('#stage > svg');
    const width = await diagram.evaluate(el => el.getBoundingClientRect().width);
    await page.locator('#btnZoomIn').click();
    expect(await diagram.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(width * 1.1);
    await page.locator('#btnFit').click();
    expect(engine).toHaveLength(0);
    for (let i = 1; i <= 9; i++) {
      await chooser.click();
      await page.locator('.zk-select-opt[data-opt-index="' + i + '"]').click();
      await expect(page.locator('#status.is-ok'), 'template ' + i).toBeVisible();
      await expect(page.locator('#stage > svg')).toBeVisible();
      if (prefix === '/en/') {
        await expect(page.locator('#editor')).not.toHaveValue(/\p{Script=Han}/u);
        await expect(page.locator('#statusText')).toContainText(i === 1 ? 'Example preview' : 'Rendered');
      }
    }
    expect(engine).toHaveLength(1);
    expect(engine[0]).toMatch(/mermaid\.min\.js\?v=[a-f0-9]{12}$/);
    await page.locator('#btnFull').click();
    await expect(page.locator('#previewPane')).toHaveClass(/fullscreen/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#previewPane')).not.toHaveClass(/fullscreen/);
  });

  test('Mermaid shares render on demand without overwriting drafts ' + prefix, async ({ page }) => {
    const shared = 'graph TD\nInput --> SharedResult';
    await page.addInitScript(() => localStorage.setItem('zktool.mermaid.code', 'graph TD\nDraft --> Saved'));
    await page.goto(prefix + 'tools/mermaid-editor/#code=' + Buffer.from(shared).toString('base64url'));
    await expect(page.locator('#editor')).toHaveValue(shared);
    await expect(page.locator('#stage')).toContainText('SharedResult');
    expect(await page.evaluate(() => localStorage.getItem('zktool.mermaid.code'))).toContain('Draft');
  });

  test('full-screen editor output is reachable ' + prefix, async ({ page }) => {
    for (const [slug, toggle] of [['json-formatter', '#btnFull'], ['mermaid-editor', '#btnWorkFull']]) {
      await page.goto(prefix + 'tools/' + slug + '/');
      await page.locator(toggle).click();
      await expect(page.locator(toggle)).toHaveAttribute('aria-pressed', 'true');
      const bounds = await page.locator('main.wrap').evaluate(el => {
        el.scrollTop = el.scrollHeight;
        return {
          bottom: el.querySelector('.split .pane:last-child').getBoundingClientRect().bottom,
          canScroll: getComputedStyle(el).overflowY === 'auto',
          viewport: el.clientHeight
        };
      });
      expect(bounds.canScroll || bounds.bottom <= bounds.viewport).toBeTruthy();
      expect(bounds.bottom).toBeLessThanOrEqual(bounds.viewport + 1);
      await page.keyboard.press('Escape');
      await expect(page.locator(toggle)).toHaveAttribute('aria-pressed', 'false');
    }
  });

  test('device toolkit round trip ' + prefix, async ({ page }) => {
    const path = prefix + 'collections/device-toolkit/';
    await page.goto(prefix);
    await page.locator('#toolkits a[href="' + path + '"]').click();
    await expect(page).toHaveURL(new URL(path, page.url()).href);
    const links = page.locator('.col-step-link');
    const tools = ['device-info', 'screen-tester', 'touch-tester', 'sensor-viewer', 'ua-parser', 'css-length-unit'];
    const routes = tools.map(slug => prefix + 'tools/' + slug + '/');
    expect(await links.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))).toEqual(routes);
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('a.zk-toolkit-pill[href="' + path + '"]')).toBeVisible();
    }
  });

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
    await page.goto(prefix);
    for (const slug of ['cert-decoder', 'aes-tool', 'chmod-calculator', 'id-card-checker', 'sensor-viewer', 'unicode-inspector']) {
      const fragment = slug === 'chmod-calculator' ? '#umask' : '';
      await expect(page.locator('[data-example="' + slug + '"]')).toHaveAttribute('href', prefix + 'tools/' + slug + '/' + fragment);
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
    await expect(page.locator('#analytics')).toContainText('Cloudflare');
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
    await expect(page.locator('#weekStr')).toHaveText(prefix === '/' ? '星期一' : 'Monday');
    await expect(page.locator('#relStr')).toContainText(prefix === '/' ? '前' : 'ago');
    await page.locator('#dtTrigger').click();
    await expect(page.locator('#dtCalTitle')).toHaveText(prefix === '/' ? /年.*月/ : /[A-Za-z]+ \d{4}/);
    await page.locator('#dtNext').click();
    await expect(page.locator('#dtPopover')).toBeInViewport();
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

import { test as base, expect } from '@playwright/test';
export { expect };
export const test = base.extend({});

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

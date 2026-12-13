import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4399';
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  timeout: 20000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL, serviceWorkers: 'block', screenshot: 'only-on-failure',
    trace: 'retain-on-failure', timezoneId: 'Asia/Shanghai',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }
  ],
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4399',
    url: baseURL, reuseExistingServer: false,
  }
});

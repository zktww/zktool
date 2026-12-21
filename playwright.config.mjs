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
    { name: 'firefox', use: { browserName: 'firefox', viewport: { width: 1440, height: 900 } } },
    { name: 'webkit', use: { browserName: 'webkit', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    {
      name: 'narrow-dark',
      grep: /page \/(?:en\/)?tools\/|full-screen editor|Mermaid templates|keyboard navigation|certificate, leap day|@long-text/,
      use: { viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true, colorScheme: 'dark' },
    },
  ],
  webServer: {
    command: 'pnpm preview --ignore-lock --host 127.0.0.1 --port 4399',
    url: baseURL, reuseExistingServer: false,
  }
});

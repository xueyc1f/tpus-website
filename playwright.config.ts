import { defineConfig, devices } from '@playwright/test';

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;
const baseURL = externalBaseUrl ?? 'http://127.0.0.1:3100';
const isLoopbackPreview = ['localhost', '127.0.0.1', '[::1]'].includes(
  new URL(baseURL).hostname
);

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: ['**/site.spec.ts', '**/compatibility.spec.ts'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testMatch: '**/compatibility.spec.ts',
      use: {
        ...devices['Desktop Firefox'],
        // 本地预览直连，避免系统代理转发回环请求而返回 502。
        launchOptions: isLoopbackPreview
          ? { firefoxUserPrefs: { 'network.proxy.type': 0 } }
          : undefined,
      },
    },
    {
      name: 'webkit',
      testMatch: '**/compatibility.spec.ts',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: externalBaseUrl
    ? undefined
    : {
        command: 'npm run dev -- --hostname 127.0.0.1 --port 3100',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});

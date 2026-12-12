import { defineConfig, devices } from '@playwright/test';
const baseURL=process.env.TEST_BASE_URL??'http://127.0.0.1:4186/';
export default defineConfig({
  testDir:'./tests/e2e', workers:2, use:{...devices['Desktop Chrome'],baseURL,launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROME}},
  webServer:process.env.TEST_BASE_URL?undefined:{command:'npm run dev -- --port 4186 --strictPort',url:baseURL,reuseExistingServer:!process.env.CI},
});

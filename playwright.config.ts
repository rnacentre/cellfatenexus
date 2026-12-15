import { defineConfig, devices } from '@playwright/test';
const baseURL=process.env.TEST_BASE_URL??('http://127.0.0.1:4186'+(process.env.PAGES_BASE||'/'));
export default defineConfig({
  testDir:'./tests/e2e', workers:2, use:{...devices['Desktop Chrome'],baseURL,launchOptions:{executablePath:process.env.PLAYWRIGHT_CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
  webServer:process.env.TEST_BASE_URL?undefined:{command:'npm run preview -- --port 4186 --strictPort',url:baseURL,reuseExistingServer:!process.env.CI},
});

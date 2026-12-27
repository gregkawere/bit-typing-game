import { defineConfig } from '@playwright/test';
/** Set CHROMIUM_PATH to use a browser that is already installed. */
const executablePath = process.env.CHROMIUM_PATH;
export default defineConfig({
  testDir: 'tests/e2e', workers: 1, timeout: 45_000, reporter: 'list',
  use: { baseURL: 'http://localhost:4173', browserName: 'chromium', launchOptions: executablePath ? { executablePath } : {}, viewport: { width: 1280, height: 850 } },
  webServer: { command: 'node scripts/serve.mjs dist 4173', port: 4173, reuseExistingServer: false },
});

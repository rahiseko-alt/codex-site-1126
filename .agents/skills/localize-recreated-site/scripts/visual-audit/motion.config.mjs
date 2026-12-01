import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 15000,
  reporter: [['list'], ['json', { outputFile: 'test-results/motion.json' }]],
  use: {
    baseURL: process.env.SITE_TEST_URL || 'http://127.0.0.1:4224',
    reducedMotion: 'no-preference',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    trace: 'retain-on-failure',
  },
});

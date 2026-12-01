import { defineConfig } from '@playwright/test';

const browserName = process.env.MOTION_BROWSER || 'chromium';
const outputDir = `test-results/${browserName}`;

export default defineConfig({
  testDir: './tests',
  timeout: 15000,
  outputDir,
  reporter: [['list'], ['json', { outputFile: `${outputDir}/motion.json` }]],
  use: {
    baseURL: process.env.SITE_TEST_URL || 'http://127.0.0.1:4224',
    reducedMotion: 'no-preference',
    browserName,
    launchOptions: browserName === 'chromium' ? { executablePath: process.env.CHROMIUM_PATH } : {},
    trace: 'retain-on-failure',
  },
});

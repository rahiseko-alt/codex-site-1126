import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const [, , configPath, baseUrl] = process.argv;
if (!configPath || !baseUrl) {
  throw new Error('Usage: node verify-structure.mjs config.json base-url');
}

const { viewports, pages } = JSON.parse(await readFile(configPath, 'utf8'));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = false;

try {
  for (const viewport of viewports) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    try {
      for (const route of pages) {
        try {
          const url = new URL(route.path, baseUrl);
          const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
          assert.equal(response?.status(), 200, 'page is unavailable');
          assert.equal(new URL(page.url()).pathname, url.pathname, 'route redirected to a different page');

          const result = await page.evaluate(({ route, viewportName }) => {
            const error = [];
            let previous;
            for (const selector of route.sections ?? []) {
              const section = document.querySelector(selector);
              if (!section) {
                error.push(`Missing ${selector}`);
                continue;
              }
              if (previous && !(previous.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING)) {
                error.push(`Out of order: ${selector}`);
              }
              previous = section;
            }

            for (const { selector, href } of route.links ?? []) {
              const link = document.querySelector(selector);
              if (link?.getAttribute('href') !== href) error.push(`Unexpected link: ${selector}`);
            }

            for (const { first, second, position } of route.layout?.[viewportName] ?? []) {
              const a = document.querySelector(first)?.getBoundingClientRect();
              const b = document.querySelector(second)?.getBoundingClientRect();
              if (!a?.width || !b?.width) {
                error.push(`Missing visible layout elements: ${first}, ${second}`);
                continue;
              }
              const positions = {
                left: a.right <= b.left + 1,
                above: a.bottom <= b.top + 1,
                'center-x': Math.abs((a.left + a.right) - (b.left + b.right)) <= 2,
                'same-width': Math.abs(a.left - b.left) <= 1 && Math.abs(a.right - b.right) <= 1,
              };
              if (!positions[position]) error.push(`${position}: ${first} and ${second}`);
            }
            return error;
          }, { route, viewportName: viewport.name });

          assert.deepEqual(result, []);
          console.log(`${viewport.name} ${route.path} OK`);
        } catch (error) {
          failed = true;
          console.error(`${viewport.name} ${route.path}: ${error.message}`);
        }
      }
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;

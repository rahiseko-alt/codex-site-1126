import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const [, , configPath, baselineUrl, candidateUrl] = process.argv;
if (!configPath || !baselineUrl || !candidateUrl) {
  throw new Error('Usage: node compare-site-structure.mjs config.json baseline-url candidate-url');
}

const { baselineRoutes, candidateRoutes, viewports, pages } = JSON.parse(await readFile(configPath, 'utf8'));

function routeSet(routes, label) {
  assert.ok(Array.isArray(routes) && routes.length, `${label} must contain at least one site route`);
  for (const route of routes) {
    assert.ok(typeof route === 'string' && /^\/(?!\/)[^#\\\s]*$/.test(route), `Invalid route: ${route}`);
  }
  const distinct = new Set(routes);
  assert.equal(distinct.size, routes.length, `${label} contains duplicate routes`);
  return [...distinct].sort();
}

const baseline = routeSet(baselineRoutes, 'baselineRoutes');
const candidate = routeSet(candidateRoutes, 'candidateRoutes');
assert.deepEqual(candidate, baseline, 'Candidate route inventory differs from baseline');
assert.deepEqual(Object.keys(pages ?? {}).sort(), baseline, 'Provide a section selector for every route in the inventory');
assert.ok(Array.isArray(viewports) && viewports.length, 'Provide at least one site viewport');
for (const route of baseline) {
  assert.ok(pages[route]?.sectionSelector?.trim(), `Missing section selector for ${route}`);
}

async function inventory(page, base, route, settings) {
  const url = new URL(route, base);
  const response = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  assert.equal(response?.status(), 200, `Could not open ${url.href}`);
  const actual = new URL(page.url());
  assert.equal(actual.origin + actual.pathname + actual.search, url.origin + url.pathname + url.search, `Unexpected redirect from ${url.href}`);
  if (settings.readySelector) await page.locator(settings.readySelector).first().waitFor();
  const sections = await page.locator(settings.sectionSelector).evaluateAll(nodes => nodes.map(node => ({
    tag: node.localName,
    id: node.id,
    classes: [...node.classList].sort(),
    sectionId: node.getAttribute('data-section-id'),
    role: node.getAttribute('role'),
    visible: node.checkVisibility({ visibilityProperty: true }),
  })));
  assert.ok(sections.length, `Empty section inventory at ${url.href}`);
  return sections;
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = false;
try {
  for (const { name, width, height } of viewports) {
    const before = await browser.newPage({ viewport: { width, height } });
    const after = await browser.newPage({ viewport: { width, height } });
    try {
      for (const route of baseline) {
        try {
          const expected = await inventory(before, baselineUrl, route, pages[route]);
          const actual = await inventory(after, candidateUrl, route, pages[route]);
          assert.deepEqual(actual, expected, 'Section count, order, identity or visibility differs');
          console.log(`${name} ${route} matched (${expected.length} sections)`);
        } catch (error) {
          failed = true;
          console.error(`${name} ${route}: ${error.message}`);
        }
      }
    } finally {
      await Promise.all([before.close(), after.close()]);
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

import { chromium } from 'playwright';
import { loadDefaultJapaneseParser } from 'budoux';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const japanese = loadDefaultJapaneseParser();

const [configPath, output = 'audit-output'] = process.argv.slice(2);
if (!configPath) throw new Error('Usage: node audit.mjs config.json [output-directory]');
const config = JSON.parse(await readFile(configPath, 'utf8'));
const viewports = config.viewports ?? [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
await mkdir(output, { recursive: true });

async function layout(locator, measureText = true) {
  return locator.evaluate((element, measureText) => {
    const style = getComputedStyle(element);
    const bounds = element.getBoundingClientRect();
    const positioning = Object.fromEntries(
      ['x', 'y', 'width', 'height'].map(key => [key, Math.round(bounds[key] * 10) / 10]),
    );
    const box = {
      ...positioning, background: style.backgroundColor,
      backgroundImage: style.backgroundImage, color: style.color,
    };
    if (!measureText) return box;

    const range = document.createRange();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const glyphs = [];
    const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const { segment, index } of segmenter.segment(node.data)) {
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const { top, bottom, height, width } = range.getBoundingClientRect();
        if (width > 0 && height > 0) glyphs.push({ top, bottom, height, text: segment });
      }
    }
    const lines = [];
    for (const glyph of glyphs) {
      const line = lines.find(item => {
        const overlap = Math.min(item.bottom, glyph.bottom) - Math.max(item.top, glyph.top);
        return overlap > Math.min(item.height, glyph.height) / 2;
      });
      if (line) line.text += glyph.text;
      else lines.push({ ...glyph });
    }
    return {
      text: element.innerText.trim(), ...box,
      lines: lines.sort((a, b) => a.top - b.top).map(line => line.text.trim()).filter(Boolean),
      fontFamily: style.fontFamily, fontSize: style.fontSize, weight: style.fontWeight,
      lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, align: style.textAlign,
    };
  }, measureText);
}

async function platformFonts(session, root, selector) {
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  if (!nodeId) return [];

  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
  return fonts.map(({ familyName, glyphCount, isCustomFont }) => ({ familyName, glyphCount, isCustomFont }));
}

function summarize(results) {
  return results.flatMap(result => result.nodes.map(node => ({
    target: node.target, details: node.failureSummary,
  })));
}

async function inspect(variant, viewport) {
  const { name, width, height, ...deviceOptions } = viewport;
  const page = await browser.newPage({ ...deviceOptions, viewport: { width, height } });
  page.setDefaultTimeout(10000);
  try {
    await page.goto(variant.url, { waitUntil: 'domcontentloaded' });
    if (variant.waitUntilHidden) {
      await page.locator(variant.waitUntilHidden).waitFor({ state: 'hidden', timeout: 20000 });
    }
    if (variant.css) {
      await page.addStyleTag({ path: path.resolve(path.dirname(configPath), variant.css) });
    }
    await page.evaluate(() => document.fonts.ready);
    await page.addScriptTag({ path: axePath });
    const session = await page.context().newCDPSession(page);
    await session.send('DOM.enable');
    await session.send('CSS.enable');

    for (const scene of config.scenes) {
      if (scene.scroll) {
        await page.locator(scene.scroll).evaluate((element, offset) => {
          window.scrollTo({
            top: window.scrollY + element.getBoundingClientRect().top + offset * innerHeight,
            behavior: 'instant',
          });
        }, scene.offset ?? 0);
      }
      // Let scroll-linked transitions settle before reading rendered text and position.
      await page.waitForTimeout(scene.settleMs ?? 650);
      const prefix = path.join(output, `${variant.name}-${name}-${scene.name}`);
      const { root } = await session.send('DOM.getDocument', { depth: 0 });
      const container = scene.root ? await layout(page.locator(scene.root), false) : null;
      const measured = [];
      for (const selector of scene.text) {
        const locator = page.locator(selector).first();
        await locator.waitFor({ state: 'visible' });
        const result = await layout(locator);
        const scripts = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(result.text);
        measured.push({
          selector, ...result, platformFonts: await platformFonts(session, root, selector),
          segments: scripts ? result.text.split('\n').map(line => japanese.parse(line)) : [],
        });
      }
      const contrast = await page.evaluate(async selector => {
        return window.axe.run(selector || document, { runOnly: ['color-contrast'] });
      }, scene.root ?? null);
      await page.screenshot({ path: prefix + '.png' });
      await writeFile(prefix + '.json', JSON.stringify({
        url: variant.url, width, height, container, measured,
        contrast: { violations: summarize(contrast.violations), manual: summarize(contrast.incomplete) },
      }, null, 2) + '\n');
      console.log(prefix);
    }
  } finally {
    await page.close();
  }
}

try {
  for (const variant of config.variants) {
    await Promise.all(viewports.map(viewport => inspect(variant, viewport)));
  }
} finally {
  await browser.close();
}

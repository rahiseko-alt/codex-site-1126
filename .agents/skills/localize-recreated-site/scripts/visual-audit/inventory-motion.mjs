import { chromium } from 'playwright';

const [, , url, width = '1440', height = '900'] = process.argv;
if (!url) throw new Error('Usage: node inventory-motion.mjs URL [width] [height]');

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  const sections = await page.evaluate(() => {
    return [...document.querySelectorAll('main > section, main > div, main > header')]
      .filter(element => element.id || element.className)
      .map(element => ({ id: element.id, classes: String(element.className) }));
  });
  const samples = [];
  for (const portion of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    await page.evaluate(portion => window.scrollTo({
      top: (document.documentElement.scrollHeight - innerHeight) * portion,
      behavior: 'instant',
    }), portion);
    await page.waitForTimeout(250);
    samples.push(await page.evaluate(() => {
      const sectionName = element => {
        const section = element?.closest('section,header,footer,[id]');
        return section?.id || section?.className || '';
      };
      return {
        y: window.scrollY,
        animations: document.getAnimations().map(animation => {
          const timing = animation.effect.getTiming();
          return {
            type: animation.constructor.name,
            name: animation.animationName || animation.transitionProperty || '',
            section: sectionName(animation.effect.target),
            duration: timing.duration,
            delay: timing.delay,
            iterations: Number.isFinite(timing.iterations) ? timing.iterations : 'infinite',
          };
        }),
      };
    }));
  }
  const controls = await page.evaluate(() => {
    return [...document.querySelectorAll('fav-marquee, swiper-container, dusk-tabs, video, details, [data-marquee], [aria-controls]')]
      .map(element => ({
        tag: element.localName,
        name: element.id || element.getAttribute('aria-label') || element.className || '',
        settings: Object.fromEntries([...element.attributes]
          .filter(({ name }) => name === 'aria-controls' || name === 'autoplay' ||
            /speed|loop|duration|slides|threshold|type-mobile|type-desktop/.test(name))
          .map(({ name, value }) => [name, value])),
      }));
  });
  console.log(JSON.stringify({ url, viewport: { width, height }, sections, controls, samples }, null, 2));
} finally {
  await browser.close();
}

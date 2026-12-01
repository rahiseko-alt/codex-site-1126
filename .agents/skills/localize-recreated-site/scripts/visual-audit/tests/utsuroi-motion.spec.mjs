import { test, expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

function difference(first, second) {
  const a = PNG.sync.read(first);
  const b = PNG.sync.read(second);
  expect([a.width, a.height]).toEqual([b.width, b.height]);
  return pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.14 }) / (a.width * a.height);
}

function position(track) {
  return track.evaluate(element => new DOMMatrixReadOnly(getComputedStyle(element).transform).m41);
}

for (const [width, height] of [[393, 730], [768, 1024], [1440, 900]]) {
  test(`${width}px: the location text moves left at the reference speed and loops seamlessly`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const marquee = page.locator('[data-marquee]');
    const window = marquee.locator('.marquee-window');
    const track = marquee.locator('.marquee-track');
    await expect(marquee).toHaveAttribute('data-animated', '');
    await expect(track.locator('.marquee-set')).toHaveCount(2);
    expect(await marquee.evaluate(element => {
      return element.previousElementSibling.matches('.booking-shortcuts') &&
        element.nextElementSibling.matches('.studio-photo-row');
    })).toBe(true);
    await window.scrollIntoViewIfNeeded();
    const start = await window.screenshot();
    const velocity = await track.evaluate(async element => {
      const animation = element.getAnimations()[0];
      animation.currentTime = 700;
      const from = new DOMMatrixReadOnly(getComputedStyle(element).transform).m41;
      const now = performance.now();
      await new Promise(resolve => setTimeout(resolve, 400));
      const to = new DOMMatrixReadOnly(getComputedStyle(element).transform).m41;
      return (to - from) / ((performance.now() - now) / 1000);
    });
    expect(velocity).toBeLessThan(-52);
    expect(velocity).toBeGreaterThan(-69);
    const later = await window.screenshot();
    expect(difference(start, later)).toBeGreaterThan(0.01);
    await testInfo.attach('scroll-before', { body: start, contentType: 'image/png' });
    await testInfo.attach('scroll-after', { body: later, contentType: 'image/png' });

    await marquee.getByRole('button', { name: '停止' }).click();
    const paused = await position(track);
    await page.waitForTimeout(240);
    expect(await position(track)).toBeCloseTo(paused);
    await marquee.getByRole('button', { name: '再開' }).click();
    await expect.poll(async () => Math.abs(await position(track) - paused)).toBeGreaterThan(5);

    const seek = offset => track.evaluate((element, offset) => {
      const animation = element.getAnimations()[0];
      animation.pause();
      animation.currentTime = Number(animation.effect.getTiming().duration) + offset;
    }, offset);
    await seek(-8);
    const beforeWrap = await window.screenshot();
    await seek(8);
    const afterWrap = await window.screenshot();
    expect(difference(beforeWrap, afterWrap)).toBeLessThan(0.04);
  });
}

test('reduced motion keeps the location text static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const track = page.locator('.marquee-track');
  await expect(track).toBeVisible();
  await expect(track).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.marquee-toggle')).toBeHidden();
});

test('service filtering switches the displayed media and pauses hidden video', async ({ page }) => {
  await page.goto('/services/');
  const media = page.locator('.treatment-media-track');
  const video = media.locator('video');
  await video.evaluate(element => element.play());
  await expect.poll(() => video.evaluate(element => element.currentTime)).toBeGreaterThan(0.1);
  await page.getByRole('button', { name: 'ネイル', exact: true }).click();
  await expect(media.locator('[data-media="nail"]')).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(() => position(media)).toBeLessThan(-90);
  expect(await video.evaluate(element => element.paused)).toBe(true);
  await expect(page.locator('.treatment:visible')).toHaveCount(1);
  await expect(page.locator('.treatment:visible h3')).toHaveText('ネイルケア＆カラー');
  await page.getByRole('button', { name: 'フェイシャル', exact: true }).click();
  await expect(media.locator('[data-media="face"]')).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(() => position(media)).toBeCloseTo(0);
});

test('the mobile menu and service detail open and close by their controls', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 730 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'メニュー', exact: true });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.getByRole('navigation').getByRole('link', { name: '施術', exact: true }).click();
  await expect(page).toHaveURL(/\/services\/$/);
  const accordion = page.locator('.treatment:visible .treatment-details');
  await accordion.locator('summary').click();
  await expect(accordion).toHaveJSProperty('open', true);
  await accordion.locator('summary').click();
  await expect(accordion).toHaveJSProperty('open', false);
});

test('the service selector replaces one detail and passes the selected service to booking', async ({ page }) => {
  await page.goto('/services/');
  const options = page.locator('.treatment-options button');
  const detail = page.locator('.treatment:visible');
  await expect(options).toHaveCount(3);
  await expect(detail.locator('h3')).toHaveText('うるおいフェイシャル');
  await options.filter({ hasText: 'オイルボディケア' }).click();
  await expect(detail).toHaveCount(1);
  await expect(detail.locator('h3')).toHaveText('オイルボディケア');
  await expect(detail).toContainText('¥13,200');
  await detail.getByRole('link', { name: 'この施術を予約' }).click();
  await expect(page.locator('#booking select[name="treatment"]')).toHaveValue('body');
});

test('recommendation cards travel in both directions', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 730 });
  await page.goto('/');
  const rail = page.locator('.plans-rail');
  await page.getByRole('button', { name: '次の提案' }).click();
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(50);
  await page.getByRole('button', { name: '前の提案' }).click();
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeLessThan(2);
});

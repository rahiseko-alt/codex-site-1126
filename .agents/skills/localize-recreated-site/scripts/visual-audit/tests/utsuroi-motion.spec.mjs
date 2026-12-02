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
});

test('service filtering updates the media, counts, extras, and history', async ({ page }) => {
  await page.goto('/pages/spa-services/');
  const media = page.locator('.catalog-track');
  const options = page.locator('[data-item]:visible');
  await expect(options).toHaveCount(9);
  await expect(page.locator('.catalog-extras')).toBeVisible();
  await page.getByRole('link', { name: 'ネイル', exact: true }).click();
  await expect(page).toHaveURL(/category=nail$/);
  await expect(media.locator('[data-media="nail"]')).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(() => position(media)).toBeLessThan(-90);
  await expect(options).toHaveCount(13);
  await expect(page.locator('.catalog-extras')).toBeHidden();
  await page.goBack();
  await expect(options).toHaveCount(9);
  await expect(page.locator('.catalog-extras')).toBeVisible();
});

test('the mobile menu and service extras open and close by their controls', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 730 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'メニュー', exact: true });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.getByRole('navigation').getByRole('link', { name: '施術', exact: true }).click();
  await expect(page).toHaveURL(/\/pages\/spa-services\/$/);
  const accordion = page.locator('.catalog-extras details:visible').first();
  await accordion.locator('summary').click();
  await expect(accordion).toHaveJSProperty('open', true);
  await accordion.locator('summary').click();
  await expect(accordion).toHaveJSProperty('open', false);
});

test('the service selector replaces one detail and passes the selected service to booking', async ({ page }) => {
  await page.goto('/pages/service-body/');
  const options = page.locator('[data-item]:visible');
  const detail = page.locator('.catalog-detail:visible');
  await expect(options).toHaveCount(9);
  await expect(detail.locator('h3')).toHaveText('全身のオイルケア');
  await options.filter({ hasText: '足裏のケア' }).click();
  await expect(detail).toHaveCount(1);
  await expect(detail.locator('h3')).toHaveText('足裏のケア');
  await detail.getByRole('link', { name: 'この施術を予約' }).click();
  await expect(page.locator('#booking select[name="treatment"] option:checked')).toHaveText('足裏のケア');
});

test('package cards can be browsed horizontally on narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 730 });
  await page.goto('/');
  const rail = page.locator('.home .plans-rail');
  await rail.scrollIntoViewIfNeeded();
  await expect(rail.locator('article')).toHaveCount(3);
  await rail.evaluate(element => element.scrollTo({left: element.scrollWidth, behavior: 'instant'}));
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(100);
  await rail.evaluate(element => element.scrollTo({left: 0, behavior: 'instant'}));
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeLessThan(2);
});

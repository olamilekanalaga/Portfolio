const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const launchOptions = policy => ({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=' + policy],
});
const audio = (page, id) => page.locator('#clip-' + id);
const bar = page => page.getByRole('group', { name: 'Founder testimonial playback' });
const button = (page, name) => bar(page).getByRole('button', { name, exact: true });
const playing = async (page, id) => {
  await expect(audio(page, id)).toHaveJSProperty('paused', false);
  await expect.poll(() => audio(page, id).evaluate(a => a.currentTime)).toBeGreaterThan(0.1);
  expect(await page.locator('audio').evaluateAll(nodes => nodes.filter(a => !a.paused).length)).toBe(1);
};
const finish = async (page, id) => {
  await audio(page, id).evaluate(a => { a.currentTime = a.duration - 0.25; });
  await expect(audio(page, id)).toHaveJSProperty('ended', true);
};

test.use({ launchOptions: launchOptions('user-gesture-required') });
test.describe('sound autoplay blocked by browser', () => {

  test('one explicit tap starts both recordings; rejecting autoplay is not a media error', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(button(page, 'Play both')).toBeVisible();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.currentTime === 0))).toBe(true);
    await expect(page.locator('.audio-error:visible')).toHaveCount(0);
    await button(page, 'Play both').click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await playing(page, 'edenfi');
    await finish(page, 'edenfi');
    await expect(bar(page)).toBeHidden();
  });

  test('Not now dismisses the queue and later manual playback stays individual', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await button(page, 'Not now').click();
    await expect(bar(page)).toBeHidden();
    await page.locator('#work [data-clip="breshna"] button').click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await expect(audio(page, 'edenfi')).toHaveJSProperty('currentTime', 0);
    await page.reload();
    await expect(bar(page)).toBeHidden();
  });

  test('blocked playback waits for visible cards and does not retry on every scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 400 });
    await page.addInitScript(() => {
      window.playAttempts = 0;
      window.playbackPermission = false;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        window.playAttempts++;
        // Fix permission state for this lifecycle test; the tests above use the real browser policy.
        if (!window.playbackPermission) return Promise.reject(new DOMException('Sound requires a tap', 'NotAllowedError'));
        return play.call(this);
      };
    });
    await page.goto('/');
    await expect(page.locator('#work .voice-pair')).not.toBeInViewport();
    expect(await page.evaluate(() => window.playAttempts)).toBe(0);
    await expect(bar(page)).toBeHidden();
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(button(page, 'Play both')).toBeVisible();
    expect(await page.evaluate(() => window.playAttempts)).toBe(1);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar(page)).toBeHidden();
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(button(page, 'Play both')).toBeVisible();
    expect(await page.evaluate(() => window.playAttempts)).toBe(1);
    expect(await page.evaluate(() => sessionStorage.getItem('portfolio-founder-sequence-played'))).toBeNull();
    // An unheard recording is not marked as played just because the page was left.
    await page.reload();
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(button(page, 'Play both')).toBeVisible();
    await page.evaluate(() => { window.playbackPermission = true; });
    await button(page, 'Play both').click();
    await playing(page, 'breshna');
    await button(page, 'Stop').click();
    await page.reload();
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(bar(page)).toBeHidden();
    expect(await page.evaluate(() => window.playAttempts)).toBe(0);
  });

  test('playback controls fit mobile, tablet and desktop with accessible buttons', async ({ page }) => {
    test.setTimeout(60000);
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await expect(button(page, 'Play both')).toBeVisible();
    for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
      await expect(bar(page)).toBeInViewport({ ratio: 1 });
      for (const b of await bar(page).getByRole('button').all()) {
        const box = await b.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        await expect(b).toBeInViewport({ ratio: 1 });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const violations = (await new AxeBuilder({ page }).include('.testimonial-playback').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
      expect(violations.map(v => v.id)).toEqual([]);
      await page.screenshot({ path: `artifacts/autoplay/controls-${width}.png` });
    }
  });
});

const { test, expect } = require('@playwright/test');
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

test.use({ launchOptions: launchOptions('no-user-gesture-required') });
test.describe('sound autoplay allowed', () => {

  test('plays Breshna then EdenFi exactly once; manual replay and reload do not restart the queue', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await expect(bar(page)).toContainText('Breshna · 1 of 2');
    await expect(audio(page, 'edenfi')).toHaveJSProperty('currentTime', 0);
    expect(await audio(page, 'breshna').evaluate(a => a.muted || a.loop)).toBe(false);
    await finish(page, 'breshna');
    await playing(page, 'edenfi');
    await expect(bar(page)).toContainText('EdenFi · 2 of 2');
    await finish(page, 'edenfi');
    await expect(bar(page)).toBeHidden();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.ended && !a.loop))).toBe(true);
    await page.locator('#work [data-clip="breshna"] button').click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await expect(audio(page, 'edenfi')).toHaveJSProperty('paused', true);
    await expect(audio(page, 'edenfi')).toHaveJSProperty('ended', true);
    await expect(bar(page)).toBeHidden();
    await page.reload();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.currentTime === 0))).toBe(true);
    await expect(bar(page)).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('pause, resume and stop keep later manual replay individual', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await button(page, 'Pause').click();
    await expect(audio(page, 'breshna')).toHaveJSProperty('paused', true);
    await expect(bar(page)).toContainText('Paused · Breshna');
    await button(page, 'Resume').click();
    await playing(page, 'breshna');
    await button(page, 'Stop').click();
    await expect(bar(page)).toBeHidden();
    await expect(audio(page, 'breshna')).toHaveJSProperty('paused', true);
    await page.locator('#work [data-clip="breshna"] button').click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await expect(audio(page, 'edenfi')).toHaveJSProperty('paused', true);
    await expect(audio(page, 'edenfi')).toHaveJSProperty('currentTime', 0);
  });

  test('selecting EdenFi or navigating away stops the automatic sequence', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await page.locator('#work [data-clip="edenfi"] button').click();
    await playing(page, 'edenfi');
    await expect(bar(page)).toBeHidden();
    await finish(page, 'edenfi');
    await expect(audio(page, 'breshna')).toHaveJSProperty('paused', true);
    await page.locator('#work [data-clip="breshna"] button').click();
    await playing(page, 'breshna');
    await page.getByRole('link', { name: 'Breshna', exact: true }).click();
    await expect(audio(page, 'breshna')).toHaveJSProperty('paused', true);
    await page.goBack();
    await expect(bar(page)).toBeHidden();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused))).toBe(true);
  });

  test('navigation during the first recording cancels the automatic second recording', async ({ page }) => {
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await page.getByRole('button', { name: 'UK Experience', exact: true }).click();
    await expect(bar(page)).toBeHidden();
    await expect(audio(page, 'breshna')).toHaveJSProperty('paused', true);
    await page.goBack();
    await page.locator('#work [data-clip="breshna"] button').click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await expect(audio(page, 'edenfi')).toHaveJSProperty('currentTime', 0);
  });

  for (const route of ['/#uk', '/#founders', '/#edenfi']) {
    test('does not autoplay hidden recordings on ' + route, async ({ page }) => {
      await page.goto(route);
      await expect(bar(page)).toBeHidden();
      expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.currentTime === 0))).toBe(true);
    });
  }

  test('a failed second recording can be retried without replaying the first', async ({ page }) => {
    await page.route('**/assets/testimonials/edenfi.mp3', route => route.fulfill({ status: 404 }));
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await expect(bar(page)).toContainText('EdenFi could not load');
    await expect(page.locator('#work [data-clip="edenfi"] .audio-error')).toBeVisible();
    await page.unroute('**/assets/testimonials/edenfi.mp3');
    await button(page, 'Retry').click();
    await playing(page, 'edenfi');
    await expect(audio(page, 'breshna')).toHaveJSProperty('ended', true);
    await finish(page, 'edenfi');
    await expect(bar(page)).toBeHidden();
  });

  test('unavailable session storage does not prevent one-time playback', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'sessionStorage', { get() { throw new DOMException('Unavailable', 'SecurityError'); } });
    });
    await page.goto('/');
    await page.locator('#work .voice-pair').scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await playing(page, 'edenfi');
    await finish(page, 'edenfi');
    await expect(bar(page)).toBeHidden();
  });
});


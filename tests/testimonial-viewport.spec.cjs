const { test, expect } = require('@playwright/test');
test.use({ launchOptions: {
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'],
} });
const clip = (page, id) => page.locator('#clip-' + id);
const cards = page => page.locator('#work .voice-pair');
const bar = page => page.getByRole('group', { name: 'Founder testimonial playback' });
const playing = async (page, id) => {
  await expect(clip(page, id)).toHaveJSProperty('paused', false);
  await expect.poll(() => clip(page, id).evaluate(a => a.currentTime)).toBeGreaterThan(0.1);
  expect(await page.locator('audio').evaluateAll(nodes => nodes.filter(a => !a.paused).length)).toBe(1);
};
const finish = async (page, id) => {
  await clip(page, id).evaluate(a => { a.currentTime = a.duration - 0.2; });
  await expect(clip(page, id)).toHaveJSProperty('ended', true);
};

for (const width of [320, 375, 390, 768, 1440]) {
  test(`visible cards start once, scrolling pauses/resumes and manual pause is respected at ${width}px`, async ({ page }) => {
    const requests = [];
    page.on('request', request => { if (request.url().endsWith('.mp3')) requests.push(request.url()); });
    await page.setViewportSize({ width, height: 400 });
    await page.goto('/');
    await expect(cards(page)).not.toBeInViewport();
    await expect(bar(page)).toBeHidden();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.currentTime === 0))).toBe(true);
    expect(requests).toHaveLength(0);

    await cards(page).scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(clip(page, 'breshna')).toHaveJSProperty('paused', true);
    await expect(bar(page)).toBeHidden();
    const pausedAt = await clip(page, 'breshna').evaluate(a => a.currentTime);
    await cards(page).scrollIntoViewIfNeeded();
    await playing(page, 'breshna');
    expect(await clip(page, 'breshna').evaluate(a => a.currentTime)).toBeGreaterThanOrEqual(pausedAt);

    await bar(page).getByRole('button', { name: 'Pause', exact: true }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bar(page)).toBeHidden();
    await cards(page).scrollIntoViewIfNeeded();
    await expect(bar(page).getByRole('button', { name: 'Resume', exact: true })).toBeVisible();
    await expect(clip(page, 'breshna')).toHaveJSProperty('paused', true);
    await bar(page).getByRole('button', { name: 'Resume', exact: true }).click();
    await playing(page, 'breshna');
    await finish(page, 'breshna');
    await playing(page, 'edenfi');
    await finish(page, 'edenfi');
    await page.evaluate(() => window.scrollTo(0, 0));
    await cards(page).scrollIntoViewIfNeeded();
    await expect(bar(page)).toBeHidden();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.ended))).toBe(true);
    await page.reload();
    await cards(page).scrollIntoViewIfNeeded();
    await expect(bar(page)).toBeHidden();
    expect(await page.locator('audio').evaluateAll(nodes => nodes.every(a => a.paused && a.currentTime === 0))).toBe(true);
  });
}

test('the second recording waits until its own card is visible on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 180 });
  await page.goto('/');
  await page.locator('#work [data-clip="breshna"]').evaluate(card => card.scrollIntoView({ block: 'start' }));
  await playing(page, 'breshna');
  await finish(page, 'breshna');
  await expect(bar(page)).toBeHidden();
  await expect(clip(page, 'edenfi')).toHaveJSProperty('currentTime', 0);
  await expect(clip(page, 'edenfi')).toHaveJSProperty('paused', true);
  await page.locator('#work [data-clip="edenfi"]').evaluate(card => card.scrollIntoView({ block: 'start' }));
  await playing(page, 'edenfi');
  await finish(page, 'edenfi');
  await expect(bar(page)).toBeHidden();
});

test('using the Work navigation before seeing the cards still allows their first autoplay', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto('/');
  await expect(clip(page, 'breshna')).toHaveJSProperty('currentTime', 0);
  await page.locator('.head nav').getByRole('link', { name: 'Work', exact: true }).click();
  await playing(page, 'breshna');
});

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { testimonials } = require('../src/portfolio/testimonials.cjs');
const output = 'artifacts/founder-testimonials';

test('founder recordings play, pause, seek, finish and never play simultaneously', async ({ page, request }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/work#founder-testimonials');
  await expect(page.locator('#other-work #founder-testimonials')).toBeVisible();
  await expect(page.locator('#founder-testimonials audio')).toHaveCount(2);
  expect(await page.locator('audio').evaluateAll(nodes => nodes.every(audio => audio.paused && !audio.autoplay && audio.currentTime === 0))).toBe(true);
  for (const t of testimonials) {
    const card = page.locator('#testimonial-' + t.id);
    await card.getByRole('button', { name: `Play ${t.name} founder testimonial` }).click();
    await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0.2);
    const duration = await card.locator('audio').evaluate(audio => audio.duration);
    expect(duration).toBeGreaterThan(50); expect(duration).toBeLessThan(52);
    expect(await page.locator('audio').evaluateAll(nodes => nodes.filter(audio => !audio.paused).length)).toBe(1);
    await expect(card.getByRole('button', { name: `Pause ${t.name} founder testimonial` })).toBeVisible();
  }
  await expect(page.locator('#testimonial-edenfi [data-play]')).toHaveAccessibleName('Play EdenFi founder testimonial');
  const card = page.locator('#testimonial-breshna');
  await card.getByRole('button', { name: 'Pause Breshna founder testimonial' }).click();
  expect(await card.locator('audio').evaluate(audio => audio.paused)).toBe(true);
  const seek = card.getByRole('slider');
  await seek.fill('25');
  await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeCloseTo(25, 0);
  await seek.focus(); await page.keyboard.press('ArrowRight');
  await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(25);
  await card.locator('audio').evaluate(audio => { audio.currentTime = audio.duration - 0.2; });
  await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
  await expect.poll(() => card.locator('audio').evaluate(audio => audio.ended)).toBe(true);
  await expect(card.getByRole('button', { name: 'Play Breshna founder testimonial' })).toBeVisible();
  await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
  await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeLessThan(5);
  for (const t of testimonials) {
    const response = await request.get(t.audio, { headers: { Range: 'bytes=0-1023' } });
    expect(response.status()).toBe(206); expect(response.headers()['content-type']).toBe('audio/mpeg');
    expect((await response.body()).length).toBe(1024);
    expect((await request.head(t.video)).headers()['content-type']).toBe('video/mp4');
  }
  expect(errors).toEqual([]);
});

test('direct testimonial links, sharing metadata and mobile/tablet/desktop layouts', async ({ page, request }) => {
  test.setTimeout(90000);
  fs.mkdirSync(output, { recursive: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const t of testimonials) {
      const route = '/testimonials/' + t.id;
      expect((await page.goto(route)).status()).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1')).toHaveText(t.name + ' founder testimonial');
      await expect(page.locator('.testimonial-role')).toHaveText(t.role);
      await expect(page.locator('.testimonial-description')).toHaveText(t.description);
      await expect(page.getByRole('button', { name: `Play ${t.name} founder testimonial` })).toBeInViewport();
      expect(await page.locator('audio').evaluate(audio => audio.paused && audio.currentTime === 0)).toBe(true);
      await page.getByRole('button', { name: `Play ${t.name} founder testimonial` }).click();
      await expect.poll(() => page.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
      await page.getByRole('button', { name: `Pause ${t.name} founder testimonial` }).click();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://olamilekanalaga.co.uk' + route);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://olamilekanalaga.co.uk' + route);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      expect((await request.get('/assets/testimonials/' + t.id + '-share.png')).status()).toBe(200);
      await expect(page.getByRole('link', { name: 'Watch the captioned recording →' })).toHaveAttribute('href', t.video);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
      expect(violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
      await page.screenshot({ path: `${output}/${t.id}-${width}.png`, fullPage: true });
      await page.getByRole('link', { name: '← All founder testimonials' }).click();
      await expect(page).toHaveURL(/\/work#founder-testimonials$/);
      await page.locator(`#testimonial-${t.id}`).getByRole('link', { name: 'Open & share testimonial →' }).click();
      await expect(page).toHaveURL(new RegExp(route + '$'));
    }
    await page.goto('/work#founder-testimonials');
    await page.locator('#founder-testimonials').screenshot({ path: `${output}/community-${width}.png` });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.goto('/testimonials/breshna');
  await page.getByText('Read recording captions', { exact: true }).click();
  await expect(page.locator('.testimonial-captions')).toContainText('10,000 registered users');
  await page.goto('/web3');
  await page.getByRole('link', { name: 'Listen to founder testimonials →' }).click();
  await expect(page.locator('#founder-testimonials')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('audio load failure has a useful fallback and playback can be retried', async ({ page }) => {
  await page.route('**/assets/testimonials/edenfi.mp3', route => route.fulfill({ status: 404 }));
  await page.goto('/testimonials/edenfi');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect(page.locator('[data-status]')).toContainText(/could not/);
  await expect(page.getByRole('link', { name: 'Open audio file →' })).toBeVisible();
  await page.unroute('**/assets/testimonials/edenfi.mp3');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect.poll(() => page.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
});

test('share button copies the stable public URL and native playback survives without JavaScript', async ({ page, browser }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copiedURL = text; } }, configurable: true });
  });
  await page.goto('/testimonials/breshna');
  await page.getByRole('button', { name: 'Share testimonial →' }).click();
  expect(await page.evaluate(() => window.copiedURL)).toBe('https://olamilekanalaga.co.uk/testimonials/breshna');
  await expect(page.locator('.testimonial-share-status')).toHaveText('Link copied.');
  await page.getByRole('link', { name: 'Listen to EdenFi →' }).click();
  await expect(page).toHaveURL(/\/testimonials\/edenfi$/);
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noJS = await context.newPage();
  await noJS.goto('http://127.0.0.1:4177/testimonials/edenfi');
  await expect(noJS.locator('audio[controls]')).toBeVisible();
  await expect(noJS.locator('.testimonial-controls')).toBeHidden();
  await expect(noJS.getByRole('link', { name: 'Open audio file →' })).toBeVisible();
  await context.close();
});

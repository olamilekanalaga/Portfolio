const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { testimonials } = require('../src/portfolio/testimonials.cjs');
const output = 'artifacts/captioned-testimonials';

test('original captioned videos play inline, pause, seek, finish and never play simultaneously', async ({ page, request }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/work#founder-testimonials');
  await expect(page.locator('#other-work #founder-testimonials')).toBeVisible();
  await expect(page.locator('#founder-testimonials video')).toHaveCount(2);
  expect(await page.locator('video').evaluateAll(nodes => nodes.every(video => video.paused && !video.autoplay && video.currentTime === 0 && video.playsInline))).toBe(true);
  for (const t of testimonials) {
    const card = page.locator('#testimonial-' + t.id);
    if (t.id === 'edenfi') await card.locator('video').click();
    else await card.getByRole('button', { name: `Play ${t.name} founder testimonial` }).click();
    await expect.poll(() => card.locator('video').evaluate(media => media.currentTime)).toBeGreaterThan(0.2);
    expect(await card.locator('video').evaluate(media => media.controls)).toBe(true);
    const duration = await card.locator('video').evaluate(media => media.duration);
    expect(duration).toBeGreaterThan(50); expect(duration).toBeLessThan(52);
    expect(await page.locator('video').evaluateAll(nodes => nodes.filter(media => !media.paused).length)).toBe(1);
    await expect(card.getByRole('button', { name: `Pause ${t.name} founder testimonial` })).toBeVisible();
  }
  await expect(page.locator('#testimonial-edenfi [data-play]')).toHaveAccessibleName('Play EdenFi founder testimonial');
  const card = page.locator('#testimonial-breshna');
  await card.getByRole('button', { name: 'Pause Breshna founder testimonial' }).click();
  expect(await card.locator('video').evaluate(media => media.paused)).toBe(true);
  const video = card.locator('video');
  expect(await video.evaluate(media => media.textTracks[0].mode)).toBe('disabled');
  await video.evaluate(media => { media.textTracks[0].mode = 'hidden'; });
  await expect.poll(() => video.evaluate(media => media.textTracks[0].cues?.length || 0)).toBeGreaterThan(10);
  await video.evaluate(media => { media.currentTime = 25; });
  await expect.poll(() => video.evaluate(media => media.currentTime)).toBeCloseTo(25, 0);
  await video.focus(); await page.keyboard.press('ArrowRight');
  await expect.poll(() => video.evaluate(media => media.currentTime)).toBeGreaterThan(25);
  expect(await video.evaluate(media => ({ width: media.videoWidth, height: media.videoHeight }))).toEqual({ width: 1080, height: 1350 });
  expect(await video.evaluate(media => media.getVideoPlaybackQuality().totalVideoFrames)).toBeGreaterThan(0);
  await card.locator('video').evaluate(media => { media.currentTime = media.duration - 0.2; });
  await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
  await expect.poll(() => card.locator('video').evaluate(media => media.ended)).toBe(true);
  await expect(card.getByRole('button', { name: 'Play Breshna founder testimonial' })).toBeVisible();
  await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
  await expect.poll(() => card.locator('video').evaluate(media => media.currentTime)).toBeLessThan(5);
  for (const t of testimonials) {
    const response = await request.get(t.video, { headers: { Range: 'bytes=0-1023' } });
    expect(response.status()).toBe(206); expect(response.headers()['content-type']).toBe('video/mp4');
    expect((await response.body()).length).toBe(1024);
    expect((await request.head(`/assets/testimonials/${t.id}-poster.jpg`)).headers()['content-type']).toBe('image/jpeg');
    expect((await request.get(`/assets/testimonials/${t.id}.vtt`)).headers()['content-type']).toContain('text/vtt');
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
      await expect(page.locator('audio')).toHaveCount(0);
      await expect(page.locator('video')).toHaveAttribute('poster', `/assets/testimonials/${t.id}-poster.jpg`);
      expect(await page.locator('video').evaluate(v => getComputedStyle(v).objectFit)).toBe('contain');
      await expect(page.locator('.testimonial-description')).toHaveText(t.description);
      await expect(page.locator('video')).toBeInViewport();
      expect(await page.locator('video').evaluate(media => media.paused && media.currentTime === 0)).toBe(true);
      await page.screenshot({ path: `${output}/${t.id}-poster-${width}.png`, fullPage: true });
      await page.getByRole('button', { name: `Play ${t.name} founder testimonial` }).click();
      await expect.poll(() => page.locator('video').evaluate(media => media.currentTime)).toBeGreaterThan(0);
      await page.getByRole('button', { name: `Pause ${t.name} founder testimonial` }).click();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://olamilekanalaga.co.uk' + route);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://olamilekanalaga.co.uk' + route);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      expect((await request.get('/assets/testimonials/' + t.id + '-share.png')).status()).toBe(200);
      await expect(page.getByRole('link', { name: 'Open original video →' })).toHaveAttribute('href', t.video);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
      expect(violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
      await page.locator('video').evaluate(v => { v.currentTime = 0; });
      await expect.poll(() => page.locator('video').evaluate(v => v.seeking)).toBe(false);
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
  await page.getByRole('link', { name: 'Watch founder testimonials →' }).click();
  await expect(page.locator('#founder-testimonials')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('video load failure has a useful fallback and playback can be retried', async ({ page }) => {
  await page.route('**/assets/testimonials/edenfi-original.mp4', route => route.fulfill({ status: 404 }));
  await page.goto('/testimonials/edenfi');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect(page.locator('[data-status]')).toContainText(/could not/);
  await expect(page.getByRole('link', { name: 'Open original video →' })).toBeVisible();
  await page.unroute('**/assets/testimonials/edenfi-original.mp4');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect.poll(() => page.locator('video').evaluate(media => media.currentTime)).toBeGreaterThan(0);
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
  await page.getByRole('link', { name: 'Watch EdenFi →' }).click();
  await expect(page).toHaveURL(/\/testimonials\/edenfi$/);
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const noJS = await context.newPage();
  await noJS.goto('http://127.0.0.1:4177/testimonials/edenfi');
  await expect(noJS.locator('video[controls][playsinline]')).toBeVisible();
  await expect(noJS.locator('[data-play]')).toBeHidden();
  await expect(noJS.getByRole('link', { name: 'Open original video →' })).toBeVisible();
  await context.close();
});

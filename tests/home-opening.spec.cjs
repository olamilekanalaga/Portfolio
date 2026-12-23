const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { links } = require('../src/portfolio/content.cjs');
const { testimonials } = require('../src/portfolio/testimonials.cjs');

test('compact opening keeps founder order, readable controls and booking within a mobile screen', async ({ page }) => {
  test.setTimeout(60000);
  fs.mkdirSync('artifacts/compact-opening', { recursive: true });
  const report = [];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [width, height] of [[320, 568], [375, 667], [390, 780], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.home-portrait').evaluate(image => image.decode());
    await expect(page.locator('.home-brand-name')).toHaveText('Olamilekan Alaga');
    await expect(page.locator('.home-brand-identity')).toHaveText('Data Scientist · Web3 Growth · On-chain Research');
    await expect(page.locator('h1')).toHaveText('I help products grow through community, data and research.');
    const order = await page.locator('.home-opening-cards > *').evaluateAll(nodes => nodes.map(node => node.querySelector('h2').textContent));
    expect(order).toEqual(['EdenFi', 'Breshna']);
    const photo = await page.locator('.home-portrait').boundingBox();
    const identity = await page.locator('.home-brand-copy').boundingBox();
    expect(photo.x + photo.width).toBeLessThanOrEqual(identity.x);
    expect(photo.width).toBeLessThanOrEqual(width <= 700 ? 36 : 44);
    const profile = await page.locator('.home-header').boundingBox();
    const edenfi = await page.locator('#home-edenfi').boundingBox();
    const breshna = await page.locator('#home-breshna').boundingBox();
    const booking = await page.locator('.home-booking').boundingBox();
    expect(profile.y + profile.height).toBeLessThan(edenfi.y);
    if (width <= 700) expect(edenfi.y + edenfi.height).toBeLessThan(breshna.y);
    else expect(edenfi.x + edenfi.width).toBeLessThan(breshna.x);
    expect(Math.max(edenfi.y + edenfi.height, breshna.y + breshna.height)).toBeLessThan(booking.y);
    for (const t of testimonials) {
      const card = page.locator('#home-' + t.id);
      await expect(card.locator('.home-founder-role')).toHaveText(t.role);
      await expect(card.locator('.home-founder-description')).not.toBeEmpty();
      await expect(card.locator('.eyebrow')).toHaveText('Founder testimonial');
      await expect(card.locator('.home-audio-duration')).toHaveText('0:51');
      await expect(card.getByRole('button', { name: `Play ${t.name} founder testimonial` })).toBeInViewport({ ratio: 1 });
      expect(await card.locator('audio').evaluate(audio => audio.paused && !audio.autoplay && audio.currentTime === 0)).toBe(true);
    }
    const action = await page.getByRole('link', { name: 'Book a free 20-minute session', exact: true }).boundingBox();
    const scrollToBooking = Math.max(0, Math.ceil(action.y + action.height - height));
    // A 320x568 phone may need a short swipe; all larger tested phones fit outright.
    expect(scrollToBooking).toBeLessThanOrEqual(width === 320 ? 110 : 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator('.home-header, .home-opening-card, .home-opening .button').evaluateAll(nodes => nodes.every(el => el.scrollWidth <= el.clientWidth + 2))).toBe(true);
    await expect(page.locator('iframe, video')).toHaveCount(0);
    const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
    expect(violations.map(v => v.id)).toEqual([]);
    await page.screenshot({ path: `artifacts/compact-opening/home-${width}.png` });
    report.push({ width, height, scrollToBooking, portraitWidth: photo.width, openingBottom: booking.y + booking.height });
  }
  fs.writeFileSync('artifacts/compact-opening/layout-report.json', JSON.stringify(report, null, 2));
  expect(errors).toEqual([]);
});

test('compact recordings play, pause, seek and finish with only one active at a time', async ({ page, request }) => {
  const requests = [];
  page.on('request', req => { if (req.url().endsWith('.mp3')) requests.push(req.url()); });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    expect(requests).toHaveLength(0);
    for (const t of testimonials) {
      const card = page.locator('#home-' + t.id);
      await card.getByRole('button', { name: `Play ${t.name} founder testimonial` }).click();
      await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0.1);
      expect(await page.locator('audio').evaluateAll(nodes => nodes.filter(audio => !audio.paused).length)).toBe(1);
      await expect(card.getByRole('button', { name: `Pause ${t.name} founder testimonial` })).toBeVisible();
      const duration = await card.locator('audio').evaluate(audio => audio.duration);
      expect(duration).toBeGreaterThan(50); expect(duration).toBeLessThan(52);
      await expect(card.getByRole('slider')).toBeEnabled();
    }
    await expect(page.locator('#home-edenfi [data-audio-play]')).toHaveAccessibleName('Play EdenFi founder testimonial');
    const card = page.locator('#home-breshna');
    await card.getByRole('button', { name: 'Pause Breshna founder testimonial' }).click();
    expect(await card.locator('audio').evaluate(audio => audio.paused)).toBe(true);
    await card.getByRole('slider').focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0.9);
    await card.locator('audio').evaluate(audio => { audio.currentTime = audio.duration - 0.2; });
    await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
    await expect.poll(() => card.locator('audio').evaluate(audio => audio.ended)).toBe(true);
    await expect(card.getByRole('button', { name: 'Play Breshna founder testimonial' })).toBeVisible();
    await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
    await expect.poll(() => card.locator('audio').evaluate(audio => audio.currentTime)).toBeLessThan(5);
    await card.getByRole('link', { name: 'Breshna', exact: true }).click();
    await expect(page).toHaveURL(/\/testimonials\/breshna$/);
    expect(await page.locator('video').evaluate(video => video.paused && !video.autoplay)).toBe(true);
    requests.length = 0;
  }
  for (const t of testimonials) {
    const response = await request.get(t.audio, { headers: { Range: 'bytes=0-1023' } });
    expect(response.status()).toBe(206);
    expect(response.headers()['content-type']).toBe('audio/mpeg');
  }
});

test('recording failures show a retry and retain the full testimonial link', async ({ page }) => {
  await page.route('**/assets/testimonials/edenfi.mp3', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect(page.locator('#home-edenfi [data-audio-status]')).toContainText('Try Listen again');
  await expect(page.getByRole('link', { name: 'EdenFi', exact: true })).toHaveAttribute('href', '/testimonials/edenfi');
  await page.unroute('**/assets/testimonials/edenfi.mp3');
  await page.getByRole('button', { name: 'Play EdenFi founder testimonial' }).click();
  await expect.poll(() => page.locator('#home-edenfi audio').evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
  await expect(page.locator('#home-edenfi [data-audio-status]')).toBeEmpty();
});

test('both founder links and booking remain available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const t of testimonials) {
    await page.goto('http://127.0.0.1:4177/');
    await page.locator('#home-' + t.id).getByRole('link', { name: 'Listen to founder', exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/testimonials/' + t.id + '$'));
    await expect(page.locator('video[controls]')).toBeVisible();
    expect(await page.locator('video').evaluate(video => video.paused && !video.autoplay)).toBe(true);
  }
  await page.goto('http://127.0.0.1:4177/');
  const booking = page.getByRole('link', { name: 'Book a free 20-minute session', exact: true });
  await expect(booking).toHaveAttribute('href', links.meeting);
  await expect(booking).toHaveAttribute('target', '_blank');
  await context.route('https://calendly.com/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Booking destination test</title>' }));
  const popupPromise = page.waitForEvent('popup');
  await booking.click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe(links.meeting);
  await context.close();
});

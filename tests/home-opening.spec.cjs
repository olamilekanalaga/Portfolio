const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { links } = require('../src/portfolio/content.cjs');

test('homepage opening keeps the requested order and booking visible on mobile', async ({ page }) => {
  test.setTimeout(60000);
  fs.mkdirSync('artifacts/home-opening', { recursive: true });
  for (const [width, height] of [[320, 812], [375, 812], [390, 780], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.home-portrait').evaluate(image => image.decode());
    await expect(page.locator('.home-brand-name')).toHaveText('Olamilekan Alaga');
    await expect(page.locator('.home-brand-identity')).toHaveText('Data Scientist · Web3 Growth · On-chain Research');
    await expect(page.locator('h1')).toHaveText('I help products grow through community, data and research.');
    await expect(page.locator('.home-founder blockquote')).toHaveText('“That day changed the trajectory of EdenFi.”');
    await expect(page.locator('.home-opening-cards > *')).toHaveCount(2);
    const order = await page.locator('.home-opening-cards > *').evaluateAll(nodes => nodes.map(node => node.querySelector('h2').textContent));
    expect(order).toEqual(['EdenFi', 'Book a conversation']);
    const photo = await page.locator('.home-portrait').boundingBox();
    const identity = await page.locator('.home-brand-copy').boundingBox();
    expect(photo.x + photo.width).toBeLessThanOrEqual(identity.x);
    const statement = await page.locator('h1').boundingBox();
    expect(photo.y + photo.height).toBeLessThan(statement.y);
    const testimonial = await page.locator('.home-founder').boundingBox();
    const booking = await page.locator('.home-booking').boundingBox();
    expect(statement.y + statement.height).toBeLessThan(testimonial.y);
    if (width <= 700) expect(testimonial.y + testimonial.height).toBeLessThan(booking.y);
    else expect(testimonial.x + testimonial.width).toBeLessThan(booking.x);
    await expect(page.getByRole('link', { name: 'Listen to founder', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('link', { name: 'Book a free 20-minute session', exact: true })).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('iframe, audio, video')).toHaveCount(0);
    const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
    expect(violations.map(v => v.id)).toEqual([]);
    await page.screenshot({ path: `artifacts/home-opening/home-${width}.png` });
  }
});

test('founder link and booking action work without embedded media or application JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4177/');
  await page.getByRole('link', { name: 'Listen to founder', exact: true }).click();
  await expect(page).toHaveURL(/\/testimonials\/edenfi$/);
  await expect(page.locator('video[controls]')).toBeVisible();
  expect(await page.locator('video').evaluate(video => video.paused && !video.autoplay)).toBe(true);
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

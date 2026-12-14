const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const defaults = require('../data/connect-defaults.json');

test('card works at mobile and desktop sizes with accessible buttons and downloads', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [label, width, height] of [['desktop', 1440, 1100], ['iphone', 390, 844], ['android', 412, 915], ['narrow', 320, 740]]) {
    await page.setViewportSize({ width, height });
    const profileResponse = page.waitForResponse(response => response.url().includes('action=profile'));
    await page.goto('/connect?source=nfc');
    await profileResponse;
    await expect(page.getByRole('heading', { name: 'Olamilekan Alaga' })).toBeVisible();
    await expect(page.locator('#profile-bio')).toHaveText(defaults.bio);
    await expect(page.getByRole('link', { name: 'Book a Meeting' })).toHaveAttribute('href', defaults.meeting);
    for (const [event, url] of Object.entries({ portfolio: defaults.portfolio, linkedin: defaults.linkedin, x: defaults.x, telegram: defaults.telegram, cv: defaults.cv })) await expect(page.locator(`[data-event="${event}"]`)).toHaveAttribute('href', url);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    for (const box of await page.locator('.contact-button').evaluateAll(links => links.map(link => ({ height: link.getBoundingClientRect().height, width: link.getBoundingClientRect().width })))) { expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44); }
    await page.waitForFunction(() => document.querySelector('#profile-photo').naturalWidth > 0);
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    fs.mkdirSync('artifacts/screenshots', { recursive: true });
    await page.screenshot({ path: `artifacts/screenshots/connect-${label}.png`, fullPage: true });
  }
  const contactDownload = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Save Contact' }).click();
  const contact = await contactDownload;
  expect(contact.suggestedFilename()).toBe('Olamilekan_Alaga.vcf');
  expect(fs.readFileSync(await contact.path(), 'utf8')).toContain('EMAIL;TYPE=INTERNET,WORK:Connect@olamilekanalaga.co.uk');
  const cvDownload = page.waitForEvent('download'); await page.getByRole('link', { name: 'Download CV' }).click();
  const cv = await cvDownload;
  expect(fs.readFileSync(await cv.path()).equals(fs.readFileSync('dist/assets/connect/Olamilekan_Alaga_CV.pdf'))).toBeTruthy();
  await page.getByText('Share this card', { exact: false }).first().click();
  const qrDownload = page.waitForEvent('download'); await page.getByRole('link', { name: 'Download print-quality QR code' }).click();
  expect((await qrDownload).suggestedFilename()).toBe('Olamilekan_Alaga_QR.png');
  expect(errors).toEqual([]);
});

test('all seven actions record their own click type and preserve QR attribution', async ({ page, request }) => {
  await request.post('/api/connect?action=login', { headers: { Origin: 'http://127.0.0.1:4177' }, data: { password: 'test-only-browser-password' } });
  const dashboard = async () => (await (await request.get('/api/connect?action=dashboard')).json()).analytics;
  const before = await dashboard();
  await page.goto('/connect?source=qr');
  await expect.poll(async () => (await dashboard()).sources.qr).toBe(before.sources.qr + 1);
  // Exercise the real click handlers, preventing only external navigation/downloads.
  await page.evaluate(() => document.querySelectorAll('[data-event]').forEach(link => link.addEventListener('click', event => event.preventDefault())));
  for (const event of ['portfolio', 'linkedin', 'x', 'telegram', 'cv', 'contact', 'meeting']) await page.locator(`[data-event="${event}"]`).click();
  for (const event of ['portfolio', 'linkedin', 'x', 'telegram', 'cv', 'contact', 'meeting']) await expect.poll(async () => (await dashboard()).clicks[event]).toBe(before.clicks[event] + 1);
  expect((await dashboard()).sources.nfc).toBe(before.sources.nfc);
  expect(await page.context().cookies()).toEqual([]);
});

test('owner dashboard is private, editable, responsive and changes reach the public card', async ({ page, request }) => {
  expect((await request.get('/api/connect?action=dashboard')).status()).toBe(401);
  await page.goto('/connect/admin');
  await page.getByLabel('Password', { exact: true }).fill('test-only-browser-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.locator('#owner-content')).toBeVisible();
  for (const [label, width] of [['desktop', 1440], ['mobile', 390]]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([]);
    await page.screenshot({ path: `artifacts/screenshots/connect-admin-${label}.png`, fullPage: true });
  }
  await page.getByLabel('Professional title', { exact: true }).fill('Data Scientist & Researcher');
  await page.getByRole('button', { name: 'Save card changes' }).click();
  await expect(page.getByRole('status')).toContainText('Your card is updated');
  const card = await page.context().newPage(); await card.goto('/connect');
  await expect(card.locator('#profile-title')).toHaveText('Data Scientist & Researcher');
  await page.getByLabel('Professional title', { exact: true }).fill(defaults.title);
  await page.getByRole('button', { name: 'Save card changes' }).click();
  await expect(page.getByRole('status')).toContainText('Your card is updated');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Owner sign-in' })).toBeVisible();
  await expect(page.locator('#owner-content')).toBeHidden();
});

test('card remains usable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage();
  await page.goto('http://127.0.0.1:4177/connect');
  await expect(page.getByRole('link', { name: 'Save Contact' })).toHaveAttribute('href', '/assets/connect/Olamilekan_Alaga.vcf');
  await expect(page.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', defaults.cv);
  await context.close();
});

const { test, expect, devices } = require('@playwright/test');

for (const device of ['iPhone 13', 'Pixel 7']) test(`${device}: touch navigation and contact/CV downloads (Chromium emulation)`, async ({ browser }) => {
  const context = await browser.newContext({ ...devices[device] });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4177/connect?source=nfc');
  await expect(page.getByRole('link', { name: 'Save Contact' })).toHaveAttribute('href', '/api/connect?action=vcard');
  expect(await page.evaluate(() => navigator.maxTouchPoints)).toBeGreaterThan(0);
  const saved = page.waitForEvent('download'); await page.getByRole('link', { name: 'Save Contact' }).tap();
  expect((await saved).suggestedFilename()).toBe('Olamilekan_Alaga.vcf');
  const cv = page.waitForEvent('download'); await page.getByRole('link', { name: 'Download CV' }).tap();
  expect((await cv).suggestedFilename()).toBe('Olamilekan_Alaga_CV.pdf');
  await page.locator('.share-panel summary').tap();
  await expect(page.getByRole('link', { name: 'Download print-quality QR code' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await context.close();
});

test('Do Not Track suppresses public analytics while keeping the card functional', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }));
  const page = await context.newPage(); const events = [];
  page.on('request', request => { if (request.url().includes('action=event')) events.push(request.url()); });
  await page.goto('http://127.0.0.1:4177/connect?source=qr');
  await expect(page.getByRole('link', { name: 'Save Contact' })).toHaveAttribute('href', '/api/connect?action=vcard');
  const download = page.waitForEvent('download'); await page.getByRole('link', { name: 'Save Contact' }).click(); await download;
  expect(events).toEqual([]); await context.close();
});

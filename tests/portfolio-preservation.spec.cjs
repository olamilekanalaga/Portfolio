const { test, expect } = require('@playwright/test');

test('the service homepage preserves access to existing evidence and the digital card', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[href="/connect/card.css"]')).toHaveCount(0);
  await expect(page).toHaveTitle('I help products grow through community, data and research. — Olamilekan Alaga');
  await expect(page.locator('link[href="/portfolio.css"]')).toHaveCount(1);
  for (const file of ['/assets/reports/Aladdin_Bot_Results_Report.pdf', '/assets/downloads/Olamilekan_Alaga_CV.pdf']) {
    const response = await request.get(file);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe('application/pdf');
  }
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
  await page.goto('/connect');
  await expect(page.locator('link[href="/connect/card.css"]')).toHaveCount(1);
  await expect(page.locator('#profile-name')).toHaveText('Olamilekan Alaga');
});

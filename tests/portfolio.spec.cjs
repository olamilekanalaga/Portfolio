const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { navigation, markets, links } = require('../src/portfolio/content.cjs');
const output = 'artifacts/figma-services';
const routes = [['home', '/'], ...navigation.slice(1).map(([name, route]) => [name.toLowerCase(), route]), ['menu', '/menu']];
// Heights measured from the owner's supplied Figma frames, not the implementation.
const figmaHeights = { home: [1159, 1412], web2: [1539, 1952], web3: [1416, 1892], about: [2529, 3019], insights: [1348, 1499], contact: [1332, 1430] };
test('all Figma pages at 390, 768 and 1440px: layout, accessibility, links and screenshots', async ({ page, request }) => {
  test.setTimeout(180000);
  fs.mkdirSync(output, { recursive: true });
  const errors = [], failed = [], report = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  const checked = new Set();
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, route] of routes) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await page.evaluate(() => document.fonts.check('600 16px Inter'))).toBe(true);
      const layout = await page.evaluate(() => ({
        width: innerWidth, height: document.documentElement.scrollHeight,
        overflow: [...document.querySelectorAll('body *')].filter(n => {
          const r = n.getBoundingClientRect(), s = getComputedStyle(n);
          return s.display !== 'none' && s.position !== 'absolute' && r.width > 0 && (r.left < -1 || r.right > innerWidth + 1);
        }).map(n => n.className),
        sections: [...document.querySelectorAll('[data-section]')].filter(n => n.parentElement?.className !== 'about-intro').map(n => {
          const r = n.getBoundingClientRect(); return { name: n.dataset.section, x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      }));
      expect(layout.overflow, `${route} at ${width}`).toEqual([]);
      if (figmaHeights[name] && width !== 768) expect(layout.height, `${name} Figma page height at ${width}`).toBe(figmaHeights[name][width === 1440 ? 0 : 1]);
      if (name !== 'menu') expect((await page.locator('.site-footer .text-link').boundingBox()).height).toBe(21);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (width === 390 && name !== 'menu') await expect(page.getByRole('link', { name: 'Menu', exact: true })).toBeVisible();
      if (width === 1440 && name !== 'menu') await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      for (const href of await page.locator('a').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))) {
        expect(href).toBeTruthy();
        if (!href.startsWith('/') || checked.has(href)) continue;
        checked.add(href);
        const response = await request.get(href.split('#')[0]);
        expect(response.status(), href).toBe(200);
      }
      if (markets[name]) {
        await expect(page.locator('.service-card')).toHaveCount(4);
        await expect(page.locator('.service-card h3')).toHaveText(markets[name].services.map(s => s[0]));
        const cards = await page.locator('.service-card').evaluateAll(nodes => nodes.map(n => ({ x: n.offsetLeft, y: n.offsetTop })));
        if (width === 390) expect(cards.every((n, i) => !i || n.y > cards[i - 1].y)).toBe(true);
        else expect(cards[0].y).toBe(cards[1].y);
      }
      const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
      expect(violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
      await page.screenshot({ path: `${output}/${name}-${width}.png`, fullPage: true });
      if (name === 'menu') await page.locator('.navigation-menu').screenshot({ path: `${output}/menu-panel-${width}.png` });
      report.push({ page: name, ...layout });
    }
  }
  fs.writeFileSync(`${output}/layout-report.json`, JSON.stringify(report, null, 2));
  expect(errors).toEqual([]); expect(failed).toEqual([]);
});

test('mobile menu, services, enquiries and booking actions work with no application JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const [name, route] of navigation) {
    await page.goto('http://127.0.0.1:4177/');
    await page.getByRole('link', { name: 'Menu', exact: true }).click();
    await expect(page).toHaveURL(/\/menu$/);
    await page.getByRole('link', { name, exact: true }).click();
    expect(new URL(page.url()).pathname).toBe(route);
  }
  await page.goto('http://127.0.0.1:4177/');
  await page.getByRole('link', { name: 'Explore my services', exact: true }).click();
  expect(new URL(page.url()).hash).toBe('#services');
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  for (const key of ['Web2', 'Web3']) {
    await page.goto('http://127.0.0.1:4177/');
    await page.getByRole('link', { name: `Explore ${key} services →` }).click();
    await page.locator('.hero .button').click();
    await expect(page).toHaveURL(/\/contact$/);
    const href = await page.getByRole('link', { name: `Enquire about ${key} →` }).getAttribute('href');
    expect(href).toBe(`mailto:${links.email}?subject=${encodeURIComponent(key + ' services enquiry')}`);
  }
  await page.goto('http://127.0.0.1:4177/contact');
  await context.route('https://calendly.com/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Booking destination test</title>' }));
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Book a conversation', exact: true }).click();
  const popup = await popupPromise; await popup.waitForLoadState();
  expect(popup.url()).toBe(links.meeting);
  await popup.close();
  await page.getByRole('link', { name: 'Digital business card →' }).click();
  await expect(page).toHaveURL(/\/connect$/);
  await expect(page.getByRole('link', { name: 'Save Contact', exact: true })).toBeVisible();
  await context.close();
});

test('all portfolio CTAs and old business route resolve correctly', async ({ page }) => {
  for (const [name, route] of routes.filter(([name]) => name !== 'menu' && name !== 'contact')) {
    await page.goto(route);
    await page.locator('.cta .button').click();
    await expect(page).toHaveURL(/\/contact$/);
  }
  await page.goto('/business');
  await expect(page.locator('h1')).toHaveText(markets.web2.title);
  await page.goto('/insights');
  await page.getByRole('link', { name: 'Read about DBB →' }).click();
  await expect(page).toHaveURL(/\/about#dbb$/);
  await expect(page.locator('#dbb')).toBeInViewport();
});

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const { navigation, markets, links, homepageBooking } = require('../src/portfolio/content.cjs');
const output = 'artifacts/brand-restoration';
const routes = [['home', '/'], ...navigation.slice(1).map(([, route]) => [route.slice(1), route]), ['menu', '/menu']];
test('all portfolio pages at 390, 768 and 1440px: layout, accessibility, images, links and screenshots', async ({ page, request }) => {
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
      const imageErrors = await page.evaluate(async () => {
        const visibleImages = [...document.images].filter(img => img.getClientRects().length);
        visibleImages.forEach(img => { img.loading = 'eager'; });
        return (await Promise.all(visibleImages.map(async img => { try { await img.decode(); return img.naturalWidth ? null : img.src; } catch { return img.src; } }))).filter(Boolean);
      });
      expect(imageErrors, `${route} broken image`).toEqual([]);
      await expect(page.locator('h1:visible')).toHaveCount(1);
      expect(await page.evaluate(() => document.fonts.check('600 16px Inter'))).toBe(true);
      const layout = await page.evaluate(() => ({
        width: innerWidth, height: document.documentElement.scrollHeight,
        overflow: [...document.querySelectorAll('body *')].filter(n => {
          const r = n.getBoundingClientRect(), s = getComputedStyle(n);
          // Inside the clipped illustrations and logo strips, content can extend past the frame.
          if (n.parentElement?.closest('.art, #logo-rows')) return false;
          return s.display !== 'none' && s.position !== 'absolute' && r.width > 0 && (r.left < -1 || r.right > innerWidth + 1);
        }).map(n => n.className),
        sections: [...document.querySelectorAll('[data-section]')].filter(n => n.parentElement?.className !== 'about-intro').map(n => {
          const r = n.getBoundingClientRect(); return { name: n.dataset.section, x: r.x, y: r.y, width: r.width, height: r.height };
        }),
      }));
      expect(layout.overflow, `${route} at ${width}`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (name === 'home') {
        await expect(page.locator('.foot')).toBeVisible();
        if (width === 390) await expect(page.locator('.mobile summary')).toBeVisible();
        if (width === 1440) await expect(page.getByRole('navigation', { name: 'Portfolio', exact: true })).toBeVisible();
      } else if (name !== 'menu') {
        expect((await page.locator('.site-footer .text-link').boundingBox()).height).toBe(21);
        if (width === 390) await expect(page.getByRole('link', { name: 'Menu', exact: true })).toBeVisible();
        if (width === 1440) await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
      }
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
        expect((await page.locator('[data-section="services"]').boundingBox()).y).toBeLessThan((await page.locator('[data-section="evidence"]').boundingBox()).y);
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

test('restored identity, original evidence and campaign qualifications remain visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1:visible')).toHaveText(/I study how people\s*use products\./);
  await expect(page.locator('.brand img')).toHaveAttribute('src', '/assets/identity/olamilekan-portrait.jpeg');
  await page.goto('/about');
  await expect(page.locator('.profile-photo')).toHaveAttribute('src', '/assets/identity/olamilekan-portrait.jpeg');
  await expect(page.locator('.personal-brand')).toHaveText('⭕️La_Crrypt💰₿');
  await expect(page.getByRole('link', { name: '@Ola_Crrypt', exact: true })).toHaveAttribute('href', links.x);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download CV', exact: true }).click();
  expect((await downloadPromise).suggestedFilename()).toBe('Olamilekan_Alaga_CV.pdf');
  await page.goto('/');
  await page.locator('#work .story[data-card="other"] .story-copy').click();
  const evidence = page.locator('#other .prose a[href="/work#campaigns"]');
  await expect(evidence).toBeVisible();
  await page.goto(await evidence.getAttribute('href'));
  await expect(page.locator('.campaign-card')).toHaveCount(3);
  await expect(page.locator('#send')).toContainText('Token reward value is not verified cash distribution.');
  await expect(page.locator('#breshna')).toContainText('Campaign budget is not a verified payout total.');
  await expect(page.locator('#print3r')).toContainText('Spend is not verified creator-reward distribution.');
  await expect(page.locator('#debridge')).toContainText('withheld under NDA');
  await expect(page.locator('#nansen')).toContainText('not employment at Nansen');
  await expect(page.locator('#aladdin-terminal')).toContainText('demo data');
  await expect(page.locator('#aladdin-alert-bot')).toContainText('not executed trading returns');
  await expect(page.locator('#ifagrithm')).toContainText('fictional or illustrative');
  await expect(page.locator('#aladdin-terminal')).toContainText('live demo unavailable');
  await expect(page.locator('#ifagrithm')).toContainText('live demo unavailable');
  await expect(page.locator('a[href="https://aladdin-ui-alpha.vercel.app"], a[href="https://ifagrithm-demo.vercel.app/#/access"]')).toHaveCount(0);
  for (const card of ['send', 'breshna', 'print3r']) {
    await page.locator(`#${card} summary`).click();
    await expect(page.locator(`#${card} details`)).toHaveAttribute('open', '');
  }
  await page.getByText('View the original project links', { exact: true }).click();
  await expect(page.locator('#other-work .logo-links a')).toHaveCount(16);
  await page.locator('#other-work').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${output}/work-evidence-expanded.png`, fullPage: true });
  for (const width of [320, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/work', '/contact']) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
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
  await page.locator('.fallback-links a[href="/testimonials/edenfi"]').click();
  await expect(page).toHaveURL(/\/testimonials\/edenfi$/);
  await expect(page.locator('video')).toBeVisible();
  for (const key of ['Web2', 'Web3']) {
    await page.goto('http://127.0.0.1:4177/');
    await page.locator(`.fallback-links a[href="/${key.toLowerCase()}"]`).click();
    await page.locator('.hero .button').click();
    await expect(page).toHaveURL(/\/contact$/);
    const href = await page.getByRole('link', { name: `Enquire about ${key}` }).getAttribute('href');
    expect(href).toBe(`mailto:${links.email}?subject=${encodeURIComponent(key + ' services enquiry')}`);
  }
  await page.goto('http://127.0.0.1:4177/contact');
  await context.route('https://calendly.com/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Booking destination test</title>' }));
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Book a conversation', exact: true }).click();
  const popup = await popupPromise; await popup.waitForLoadState();
  expect(popup.url()).toBe(links.meeting);
  await popup.close();
  await page.getByRole('link', { name: 'Digital business card' }).click();
  await expect(page).toHaveURL(/\/connect$/);
  await expect(page.getByRole('link', { name: 'Save Contact', exact: true })).toBeVisible();
  await context.close();
});

test('all portfolio CTAs and old business route resolve correctly', async ({ page }) => {
  for (const [name, route] of routes.filter(([name]) => name !== 'menu' && name !== 'contact')) {
    await page.goto(route);
    if (name === 'home') {
      await expect(page.locator('#home .cta .pill')).toHaveAttribute('href', homepageBooking.url);
      continue;
    }
    await page.locator('.cta .button').click();
    await expect(page).toHaveURL(/\/contact$/);
  }
  await page.goto('/business');
  await expect(page.locator('h1')).toHaveText(markets.web2.title);
  await page.goto('/insights');
  await page.getByRole('link', { name: 'Read about DBB' }).click();
  await expect(page).toHaveURL(/\/about#dbb$/);
  await expect(page.locator('#dbb')).toBeInViewport();
});

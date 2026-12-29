const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { homepageBooking } = require('../src/portfolio/content.cjs');
const { testimonials } = require('../src/portfolio/testimonials.cjs');

const cardFor = (page, id) => page.locator(`#work [data-clip="${id}"]`);
// These checks cover manual replays/layout after the one-time sequence.
// Fresh visits and browser autoplay policies are covered in testimonial-autoplay.spec.cjs.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('portfolio-founder-sequence-played', '1'));
});

const booking = page => page.getByRole('link', { name: 'Book 30 min on Calendly', exact: true });

test('compact founder cards, original identity and visible booking across screen sizes', async ({ page }) => {
  test.setTimeout(60000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [width, height] of [[320, 568], [375, 667], [390, 780], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.brand img').evaluate(image => image.decode());
    await expect(page.locator('.brand')).toHaveText('Olamilekan Alaga');
    await expect(page.locator('#home .kicker')).toContainText('Data scientist · UK');
    await expect(page.locator('#home h1')).toHaveText(/I study how people\s*use products\./);
    await expect(page.locator('.head .pill')).toBeInViewport({ ratio: 1 });
    await expect(booking(page)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.head .pill')).toHaveAttribute('href', homepageBooking.url);
    await expect(page.locator('#home')).not.toContainText(/Nigeria|Africa/i);
    const first = await cardFor(page, 'breshna').boundingBox();
    const second = await cardFor(page, 'edenfi').boundingBox();
    if (width <= 970) expect(first.x + first.width).toBeLessThan(second.x);
    else expect(first.y + first.height).toBeLessThan(second.y);
    for (const t of testimonials) {
      const card = cardFor(page, t.id);
      await expect(card.locator('.stamp')).toHaveText('0:51');
      await expect(card.locator('.wave img')).toHaveAttribute('src', t.logo);
      await card.locator('.wave img').evaluate(image => image.decode());
      await expect(card.locator('.wave svg')).toHaveCount(2);
      await expect(card.getByRole('button', { name: 'Play ' + t.name + ' founder testimonial' })).toBeVisible();
      const audio = page.locator('#clip-' + t.id);
      await expect(audio).toHaveAttribute('src', t.audio);
      expect(await audio.evaluate(a => a.paused && !a.autoplay && a.currentTime === 0)).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('iframe, video')).toHaveCount(0);
    const violations = (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations;
    expect(violations.map(v => ({ id: v.id, targets: v.nodes.map(n => n.target) }))).toEqual([]);
    await page.screenshot({ path: `artifacts/home/home-${width}.png` });
  }
  expect(errors).toEqual([]);
});

test('Web3 comes first and filters keep the project reading order', async ({ page }) => {
  await page.goto('/');
  const chain = ['founders', 'edenfi', 'model', 'other', 'wallets', 'bridges', 'superteam', 'alerts'];
  const uk = ['dissertation', 'restaurant', 'dj', 'whatsapp', 'ecommerce', 'flow'];
  const order = () => page.locator('#work .story:visible').evaluateAll(nodes => nodes.map(n => n.dataset.card || n.hash.slice(1)));
  expect(await order()).toEqual([...chain, ...uk]);
  await expect(page.locator('#logo-rows .runner')).toHaveCount(2);
  await page.getByRole('button', { name: 'Pause scrolling logos' }).click();
  for (const row of await page.locator('#logo-rows .runner').all()) await expect(row).toHaveCSS('animation-play-state', 'paused');
  await page.getByRole('button', { name: 'Play scrolling logos' }).click();
  await page.getByRole('button', { name: 'Blockchain Experience' }).click();
  expect(await order()).toEqual([...chain, 'dissertation']);
  await page.locator('#work a[href="#model"]').click();
  await expect(page.locator('#model .more-stories .txt')).toHaveAttribute('href', '#other');
  await page.locator('#model .more-stories .txt').click();
  await page.locator('#other > .back').click();
  await expect(page).toHaveURL(/#blockchain$/);
  await page.getByRole('button', { name: 'UK Experience' }).click();
  expect(await order()).toEqual(uk);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  expect(await order()).toEqual([...chain, ...uk]);
});

test('UK project screens switch and enlarge on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#uk');
  for (const [project, tabs] of [
    ['RestroNG', ['Menu', 'Waiter', 'Kitchen', 'Ready']],
    ['DJ Civils', ['Records', 'New delivery']],
  ]) {
    await page.getByRole('link', { name: project, exact: true }).click();
    const gallery = page.locator('.showcase:visible');
    for (const tab of tabs) {
      await gallery.getByRole('button', { name: tab, exact: true }).click();
      await expect(gallery.locator('.screen-view:visible')).toHaveCount(1);
      if (tab === 'Records') await expect(gallery.locator('.screen-view:visible')).toContainText('169');
      else await gallery.locator('.screen-view:visible img').evaluate(img => img.decode());
    }
    await gallery.locator('.open-picture:visible').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Close screenshot' }).click();
    await page.goBack();
    await expect(page).toHaveURL(/#uk$/);
  }
  await page.getByRole('link', { name: 'Flowgrithm' }).click();
  await page.getByRole('button', { name: 'Invoice', exact: true }).click();
  await expect(page.locator('#flow .pipeline .stage-current')).toHaveText('Invoice');
});

test('recordings play, pause, seek and finish with only one active at a time', async ({ page, request }) => {
  const requests = [];
  page.on('request', req => { if (req.url().endsWith('.mp3')) requests.push(req.url()); });
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    expect(requests).toHaveLength(0);
    for (const t of testimonials) {
      const card = cardFor(page, t.id), audio = page.locator('#clip-' + t.id);
      await card.getByRole('button', { name: 'Play ' + t.name + ' founder testimonial' }).click();
      await expect.poll(() => audio.evaluate(a => a.currentTime)).toBeGreaterThan(0.1);
      expect(await page.locator('audio').evaluateAll(nodes => nodes.filter(a => !a.paused).length)).toBe(1);
      await expect(card.getByRole('button', { name: 'Pause ' + t.name + ' founder testimonial' })).toBeVisible();
      const duration = await audio.evaluate(a => a.duration);
      expect(duration).toBeGreaterThan(50); expect(duration).toBeLessThan(52);
      await expect(card.getByRole('slider')).toBeEnabled();
      await expect(card.locator('.stamp')).toContainText(' / 0:51');
    }
    const card = cardFor(page, 'breshna'), audio = page.locator('#clip-breshna');
    await expect(cardFor(page, 'edenfi').getByRole('button')).toHaveAccessibleName('Play EdenFi founder testimonial');
    await card.getByRole('button', { name: 'Pause Breshna founder testimonial' }).click();
    expect(await audio.evaluate(a => a.paused)).toBe(true);
    const slider = card.getByRole('slider');
    await slider.click();
    const time = () => audio.evaluate(a => a.currentTime);
    await expect.poll(time).toBeGreaterThan(23);
    const pausedAt = await time();
    expect(pausedAt).toBeLessThan(28);
    await slider.press('ArrowRight');
    await expect.poll(time).toBeGreaterThan(pausedAt);
    await audio.evaluate(a => { a.currentTime = a.duration - 0.3; });
    await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
    await expect.poll(() => audio.evaluate(a => a.ended)).toBe(true);
    await expect(card.locator('.stamp')).toHaveText('0:51');
    await card.getByRole('button', { name: 'Play Breshna founder testimonial' }).click();
    await expect.poll(time).toBeLessThan(5);
    await page.getByRole('link', { name: 'Breshna', exact: true }).click();
    await expect(page).toHaveURL(/#founders$/);
    await expect(audio).toHaveJSProperty('paused', true);
    await expect(page.locator('#founders .prose a[href$="/testimonials/breshna"]')).toBeVisible();
    requests.length = 0;
  }
  for (const t of testimonials) {
    const response = await request.get(t.audio, { headers: { Range: 'bytes=0-1023' } });
    expect(response.status()).toBe(206);
    expect(response.headers()['content-type']).toBe('audio/mpeg');
  }
});

test('recording failures provide a captioned alternative and allow retry', async ({ page }) => {
  await page.route('**/assets/testimonials/edenfi.mp3', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  const card = cardFor(page, 'edenfi');
  await card.getByRole('button').click();
  await expect(card.locator('.audio-error')).toBeVisible();
  await expect(card.locator('.audio-error')).toHaveAttribute('href', /\/testimonials\/edenfi$/);
  await page.unroute('**/assets/testimonials/edenfi.mp3');
  await card.getByRole('button').click();
  await expect.poll(() => page.locator('#clip-edenfi').evaluate(audio => audio.currentTime)).toBeGreaterThan(0);
  await expect(card.locator('.audio-error')).toBeHidden();
});

async function checkBooking(page) {
  const link = booking(page);
  await expect(link).toHaveAttribute('href', homepageBooking.url);
  await expect(link).toHaveAttribute('target', '_blank');
  const popupPromise = page.waitForEvent('popup');
  await link.click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  expect(popup.url()).toBe(homepageBooking.url);
  await popup.close();
}

test('both founder links and booking remain available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const t of testimonials) {
    await page.goto('http://127.0.0.1:4177/');
    await page.locator(`a[href="/testimonials/${t.id}"]:visible`).click();
    await expect(page).toHaveURL(new RegExp('/testimonials/' + t.id + '$'));
    await expect(page.locator('video[controls]')).toBeVisible();
    expect(await page.locator('video').evaluate(video => video.paused && !video.autoplay)).toBe(true);
  }
  await page.goto('http://127.0.0.1:4177/');
  await context.route('https://calendly.com/**', route => route.fulfill({ status: 200, body: 'Booking' }));
  await checkBooking(page);
  await context.close();
});

test('booking opens the direct 30-minute event on mobile, tablet and desktop', async ({ page, context }) => {
  await context.route('https://calendly.com/**', route => route.fulfill({ status: 200, body: 'Booking' }));
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await checkBooking(page);
  }
});

test('every community logo opens its stored X page without hijacking project navigation', async ({ page, context }) => {
  test.setTimeout(90000);
  const { campaigns, otherWork } = require('../src/portfolio/work.cjs');
  const expected = new Map([...campaigns, ...otherWork].map(item => [item.logo, item.url]));
  await context.route('https://x.com/**', route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Project X destination test</title>' }));
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/#work', '/#other']) {
      await page.goto(route);
      const grid = page.locator('.packed:visible');
      await expect(grid).toHaveCount(1);
      await expect(grid.locator('a')).toHaveCount(19);
      await expect(page.locator('a a')).toHaveCount(0);
      const originalURL = page.url();
      const logos = grid.locator('a');
      for (let i = 0; i < 19; i++) {
        const logo = logos.nth(i);
        const img = logo.locator('img');
        await img.evaluate(image => image.decode());
        const destination = expected.get(await img.getAttribute('src'));
        expect(destination).toMatch(/^https:\/\/x\.com\//);
        await expect(logo).toHaveAttribute('href', destination);
        await expect(logo).toHaveAttribute('target', '_blank');
        await expect(logo).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(logo).toHaveAccessibleName((await img.getAttribute('alt')) + ' on X');
        if ((width === 390 && route === '/#work') || (width === 1440 && route === '/#other') || (width === 768 && (i === 0 || i === 18))) {
          const popupPromise = page.waitForEvent('popup');
          if (width === 768) { await logo.focus(); await page.keyboard.press('Enter'); }
          else await logo.click();
          const popup = await popupPromise;
          await popup.waitForLoadState();
          expect(popup.url()).toBe(destination);
          await popup.close();
          expect(page.url()).toBe(originalURL);
        }
      }
      await page.mouse.move(0, 0);
      await grid.screenshot({ path: `artifacts/arrow-cleanup/logos-${route === '/#work' ? 'home' : 'detail'}-${width}.png` });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  await page.goto('/#work');
  await page.locator('[data-card="other"] .story-copy').click();
  await expect(page).toHaveURL(/#other$/);
  await page.locator('#other > .back').click();
  await expect(page).toHaveURL(/#work$/);
});

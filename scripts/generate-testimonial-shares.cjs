// Offline social preview artwork using the existing project logos and tokens.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { testimonials } = require('../src/portfolio/testimonials.cjs');
const { escape } = require('../src/portfolio/components.cjs');
const root = path.resolve(__dirname, '..');
const asset = (file, type) => `data:${type};base64,${fs.readFileSync(path.join(root, 'dist', file)).toString('base64')}`;
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    for (const t of testimonials) {
      await page.setContent(`<!doctype html><html lang="en"><head><style>
        @font-face{font-family:Inter;src:url('${asset('/assets/fonts/inter-latin-600-normal.woff2', 'font/woff2')}');font-weight:600}
        *{box-sizing:border-box}body{margin:0;background:#F5F6FC;color:#20243A;font-family:Inter,Arial,sans-serif;padding:44px;width:1200px;height:630px}
        article{height:100%;padding:42px;border:1px solid #E4E5F0;border-radius:12px;background:${t.colour === 'sage' ? '#E4F1E7' : '#EEE8FF'};display:flex;flex-direction:column;justify-content:space-between}
        header,footer{display:flex;justify-content:space-between;align-items:center}header{font-size:19px;letter-spacing:2px}img{width:96px;height:96px;border-radius:12px;object-fit:contain}h1{font-size:64px;line-height:1.1;margin:20px 0 12px;letter-spacing:-2px}p{font-size:27px;margin:0}footer{font-size:22px}.listen{background:#20243A;color:#fff;padding:14px 24px;border-radius:8px;font-size:20px}
      </style></head><body><article><header><span>FOUNDER TESTIMONIAL</span><img src="${asset(t.logo, 'image/jpeg')}" alt=""></header><div><h1>${escape(t.name)}</h1><p>${escape(t.role)}</p></div><footer><span>Olamilekan Alaga · @Ola_Crrypt</span><span class="listen">Listen · 51 seconds</span></footer></article></body></html>`);
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(img => img.decode())); });
      await page.screenshot({ path: path.join(root, 'dist/assets/testimonials', `${t.id}-share.png`) });
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });

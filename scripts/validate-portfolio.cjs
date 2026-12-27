const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
for (const file of ['components.cjs', 'content.cjs', 'pages.cjs', 'work.cjs', 'testimonials.cjs', 'testimonials.js']) execFileSync(process.execPath, ['--check', `src/portfolio/${file}`]);
for (const file of ['build.cjs', 'build-portfolio.cjs']) execFileSync(process.execPath, ['--check', `scripts/${file}`]);
const routes = ['', 'uk', 'web2', 'web3', 'work', 'about', 'insights', 'contact', 'menu', 'business', 'testimonials/edenfi', 'testimonials/breshna'];
for (const route of routes) {
  const file = path.join('dist', route, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  if (route === '' || route === 'uk') {
    // Each hash route has its own title. Exactly one view is displayed at a time.
    const views = html.split(/(?=<(?:section|article) class="view(?: project)?")/).slice(1);
    assert.ok(views.length > 1);
    assert.equal(views.filter(view => !view.split('>')[0].includes(' hidden')).length, 1);
    for (const view of views) {
      if (view.split('>')[0].includes('id="home"')) {
        const heroes = Array.from(view.matchAll(/<section class="intro split-hero" data-market="(blockchain|uk)"([^>]*)>/g));
        assert.equal(heroes.length, 2, 'Both market introductions must be present');
        assert.equal(heroes.filter(h => !h[2].includes('hidden')).length, 1, 'Only one market introduction may be visible');
        assert.equal(heroes.find(h => !h[2].includes('hidden'))[1], route === 'uk' ? 'uk' : 'blockchain');
        assert.equal((view.match(/<h1\b/g) || []).length, 2, 'One heading per market introduction');
      } else assert.equal((view.match(/<h1\b/g) || []).length, 1, 'One heading per project view');
    }
    assert.doesNotMatch(html, /noindex|nofollow/);
    execFileSync(process.execPath, ['--check', 'dist/assets/portfolio/home.js']);
  } else {
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${route}: one h1`);
  }
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${route}: duplicate id`);
  assert.match(html, /<meta name="description" content="[^"]+">/);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /property="og:image"/);
  assert.doesNotMatch(html, /https:\/\/www.figma.com\/api\/mcp\/asset|localhost|upload pending|\{\{\w+\}\}/);
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.ok(value.trim(), 'Empty destination');
    if (value.startsWith('#')) assert.ok(ids.includes(value.slice(1)), `Missing fragment ${value}`);
    if (value.startsWith('/')) assert.ok(fs.existsSync(path.join('dist', value.split(/[?#]/)[0])), `${file}: missing ${value}`);
  }
}
for (const weight of [400, 500, 600]) assert.ok(fs.statSync(`dist/assets/fonts/inter-latin-${weight}-normal.woff2`).size > 1000);
assert.equal(fs.readFileSync('dist/web2/index.html', 'utf8'), fs.readFileSync('dist/business/index.html', 'utf8'));
assert.match(fs.readFileSync('dist/uk/index.html', 'utf8'), /rel="canonical" href="https:\/\/olamilekanalaga\.co\.uk\/uk"/);
console.log('Validated portfolio markup, canonical routes, local fonts, metadata, fragments and static links.');

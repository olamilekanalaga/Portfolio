const fs = require('node:fs');
const path = require('node:path');
const { escape, header, footer } = require('../src/portfolio/components.cjs');
const { metadata, links } = require('../src/portfolio/content.cjs');
const pages = require('../src/portfolio/pages.cjs');
const { testimonials } = require('../src/portfolio/testimonials.cjs');
const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const origin = 'https://olamilekanalaga.co.uk';
const write = (file, data) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); };
const css = ['tokens.css', 'styles.css'].map(f => fs.readFileSync(path.join(root, 'src/portfolio', f), 'utf8')).join('\n');
write(path.join(dist, 'portfolio.css'), css);
write(path.join(dist, 'testimonials.js'), fs.readFileSync(path.join(root, 'src/portfolio/testimonials.js')));
for (const weight of [400, 500, 600, 800]) {
  const name = `inter-latin-${weight}-normal.woff2`;
  write(path.join(dist, 'assets/fonts', name), fs.readFileSync(path.join(root, 'node_modules/@fontsource/inter/files', name)));
}
write(path.join(dist, 'assets/fonts/OFL.txt'), fs.readFileSync(path.join(root, 'node_modules/@fontsource/inter/LICENSE')));
write(path.join(dist, 'assets/fonts/inter-arrow-600.woff2'), fs.readFileSync(path.join(root, 'src/portfolio/fonts/inter-arrow-600.woff2')));
write(path.join(dist, 'assets/fonts/OFL-arrow.txt'), fs.readFileSync(path.join(root, 'src/portfolio/fonts/OFL-arrow.txt')));
const identity = { '@context': 'https://schema.org', '@type': 'Person', name: links.name, url: origin, jobTitle: 'Business Systems Analysis · Data Science · Software Development · Web3 Growth', email: links.email, image: origin + links.photo, sameAs: [links.linkedin, links.x, links.telegram, links.github] };
const portfolioBody = (market) => {
  const isUK = market === 'uk';
  let body = fs.readFileSync(path.join(root, 'src/portfolio/home.html'), 'utf8');
  const hide = (tag, hidden) => tag.replace(/\s+hidden(?=\s|>)/g, '').replace(/>$/, hidden ? ' hidden>' : '>');
  body = body.replace(/<[a-z][^<>]*?\bdata-market="(blockchain|uk)"[^<>]*>/gi, (tag, lane) => hide(tag, lane !== market));
  body = body.replace(/<(?:a|article)\b[^<>]*?\bdata-on="([^"]*)"[^<>]*>/gi, (tag, lanes) =>
    hide(tag, !lanes.split(' ').includes(market) || (!isUK && tag.includes('href="#dissertation"'))));
  body = body.replace(/<div class="voice-pair"[^<>]*>/, tag => hide(tag, isUK));
  body = body.replace('data-collection="all"', 'data-collection="' + market + '"');
  if (isUK) {
    body = body.replace('<a href="/" class="brand">', '<a href="/uk" class="brand">')
      .replace('data-lane="blockchain" aria-current="page"', 'data-lane="blockchain"')
      .replace('data-lane="uk">', 'data-lane="uk" aria-current="page">')
      .replace('id="work-heading">Selected Web3 work', 'id="work-heading">Selected data &amp; operations work')
      .replace('<div class="offers-heading"><h2>How I can help</h2>', '<div class="offers-heading"><h2>Professional capabilities</h2>')
      .replaceAll('<a href="#services">Services</a>', '<a href="#services">Capabilities</a>');
  }
  return body;
};
for (const [name, render] of Object.entries(pages)) {
  const route = name === 'home' ? '/' : '/' + name;
  if (name === 'home') {
    for (const market of ['blockchain', 'uk']) {
    const isUK = market === 'uk';
    const route = isUK ? '/uk' : '/';
    const [title, description] = (isUK
      ? ['Data & Operations', 'MSc Data Science (Merit). Data, reporting, business process analysis, operational support and research.']
      : ['Web3 Research, Distribution & Engineering', 'Data Science (MSc) and Web3 KOL. Research markets, improve products and connect with relevant audiences.']).map(escape);
    const body = portfolioBody(market);
    write(path.join(dist, isUK ? 'uk/index.html' : 'index.html'), `<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Olamilekan Alaga</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#fcfcff">
<link rel="canonical" href="${origin + route}">
<link rel="icon" href="/assets/portfolio/star.svg" type="image/svg+xml">
<link rel="preload" as="font" href="/assets/fonts/inter-latin-600-normal.woff2" type="font/woff2" crossorigin>
<link rel="preload" as="font" href="/assets/fonts/inter-latin-400-normal.woff2" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/portfolio/home.css">
<meta property="og:type" content="website"><meta property="og:site_name" content="Olamilekan Alaga">
<meta property="og:title" content="Olamilekan Alaga · ${title}"><meta property="og:description" content="${description}">
<meta property="og:url" content="${origin + route}"><meta property="og:image" content="${identity.image}">
<meta property="og:image:alt" content="Olamilekan Alaga">
<meta name="twitter:card" content="summary"><meta name="twitter:site" content="@Ola_Crrypt">
<script type="application/ld+json">${JSON.stringify(identity).replace(/</g, '\\u003c')}</script>
<script src="/assets/portfolio/home.js" defer></script>
<noscript><style>
  .folio :is(.filters,.roll-control,.record,.voice-pair,.selector,.screen-tabs,.mobile,.nav){display:none!important}
  .folio .view[hidden]:target{display:block!important}
  main:has(>.view[hidden]:target) #home{display:none}
  .folio .runner{animation:none}
</style></noscript>
</head><body class="folio" data-market="${market}">${body}</body></html>\n`);
    }
    continue;
  }
  const testimonial = testimonials.find(t => name === 'testimonials/' + t.id);
  const [title, description] = testimonial ? [`${testimonial.name} founder testimonial`, `${testimonial.role}. ${testimonial.description} Watch the original 51-second captioned founder recording.`] : metadata[name];
  const shareImage = testimonial ? `/assets/testimonials/${testimonial.id}-share.png` : links.photo;
  const shareAlt = testimonial ? `${testimonial.name} founder testimonial — ${testimonial.role} — Olamilekan Alaga` : 'Olamilekan Alaga';
  const testimonialMeta = testimonial ? `<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${origin + shareImage}"><meta name="twitter:image:alt" content="${escape(shareAlt)}">` : '';
  const mediaScript = testimonial || name === 'work' ? '<script src="/testimonials.js" defer></script>' : '';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} — Olamilekan Alaga</title><meta name="description" content="${escape(description)}"><meta name="theme-color" content="#F5F6FC"><link rel="canonical" href="${origin + route}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/fonts/inter-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/portfolio.css"><meta property="og:type" content="website"><meta property="og:site_name" content="Olamilekan Alaga"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${origin + route}"><meta property="og:image" content="${origin + shareImage}"><meta property="og:image:alt" content="${escape(shareAlt)}"><meta name="twitter:card" content="${testimonial ? 'summary_large_image' : 'summary'}"><meta name="twitter:site" content="@Ola_Crrypt">${testimonialMeta}${mediaScript}${name === 'menu' ? '<meta name="robots" content="noindex,follow">' : ''}<script type="application/ld+json">${JSON.stringify(identity).replace(/</g, '\\u003c')}</script></head>
<body class="route-${name.replaceAll('/', '-')}"><a class="skip-link" href="#main">Skip to content</a>${name === 'menu' ? render() : `<div class="page">${header(route)}<main class="page-content" id="main">${render()}</main>${footer()}</div>`}</body></html>\n`;
  write(path.join(dist, name === 'home' ? 'index.html' : `${name}/index.html`), html);
  // Preserve the previously planned /business route with canonical Web2 content.
  if (name === 'web2') write(path.join(dist, 'business/index.html'), html);
}
write(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /connect/admin\nSitemap: ${origin}/sitemap.xml\n`);
write(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', '/uk', '/web2', '/web3', '/work', '/about', '/insights', '/contact', '/connect', ...testimonials.map(t => '/testimonials/' + t.id)].map(route => `<url><loc>${origin}${route || '/'}</loc></url>`).join('')}</urlset>\n`);
console.log('Built portfolio pages, founder testimonials, navigation menu, /business alias, local fonts and SEO files.');

require('../src/portfolio/b-complete.cjs').build(dist);

// Publish only the accepted Muse Web2 reference and its existing aliases.
// All Web3 output remains byte-identical to the preceding production release.
const museWeb2 = fs.readFileSync(path.join(root,'src/portfolio/muse-web2/index.html'),'utf8');
write(path.join(dist,'assets/muse-web2/style.css'),fs.readFileSync(path.join(root,'src/portfolio/muse-web2/style.css')));
for (const route of ['uk','business']) {
  const canonical=origin+'/uk';
  write(path.join(dist,route,'index.html'),museWeb2.replaceAll('{{CANONICAL}}',canonical));
}
// /web2 is inactive: redirect to /uk (also declared in vercel.json).
write(path.join(dist,'web2','index.html'),'<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>Redirecting to /uk</title><meta http-equiv="refresh" content="0; url=/uk"><link rel="canonical" href="'+origin+'/uk"></head><body><p><a href="/uk">Continue to /uk</a></p><script>location.replace("/uk")</script></body></html>');

// Use the user's actual supplied Web3 HTML, not a Figma approximation.
// Existing Web2, case study, contact, and original testimonial video routes are preserved.
const museWeb3 = fs.readFileSync(path.join(root,'src/portfolio/muse-web3/index.html'),'utf8');
for (const route of ['','web3']) {
  const canonical=origin+(route?'/'+route:'/');
  write(path.join(dist,route,'index.html'),museWeb3.replaceAll('{{CANONICAL}}',canonical));
}

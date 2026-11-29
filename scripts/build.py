"""Build six independent static pages from shared, reviewable source templates."""
from pathlib import Path
from html import escape
import json
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist'
SITE='https://olamilekanalaga.co.uk'
nav=[('','Home'),('web3','Web3'),('business','Business'),('about','About'),('insights','Insights'),('contact','Contact')]
meta={
'':('Understanding business through data.','Olamilekan Alaga — Data Scientist | Business & Economic Intelligence. Helping Web3 and traditional businesses understand people, operations and economic opportunities.'),
'web3':('Web3 & Ecosystem Intelligence','Research, growth strategy, partnerships and campaign support for Web3 teams. Explore Olamilekan Alaga’s research and documented campaign work.'),
'business':('Business & Operational Intelligence','Understand costs, revenue, customer demand and operations. Explore question-driven business intelligence projects by Olamilekan Alaga.'),
'about':('About & the DBB philosophy','Desire → Behaviour → Business. The philosophy connecting Olamilekan Alaga’s data science, research and independent product work.'),
'insights':('Research & Insights','Read Olamilekan Alaga’s research, evidence notes and economic questions. Explore the Aladdin Alert Bot report and DBB thinking.'),
'contact':('Work with Olamilekan','Discuss employment, consulting, contracts or partnerships with Olamilekan Alaga. Connect for business intelligence or Web3 research support.')}
social=json.loads((ROOT/'docs/card-links.json').read_text())['identity_links']
for route,(title,description) in meta.items():
 body=(ROOT/'src'/('home.html' if not route else route+'.html')).read_text()
 links=''.join(f'<a href="/{r}"'+(' aria-current="page"' if r==route else '')+f'>{label}</a>' for r,label in nav)
 schema={'@context':'https://schema.org','@type':'Person','name':'Olamilekan Alaga','url':SITE,'jobTitle':'Data Scientist | Business & Economic Intelligence','sameAs':list(social.values())}
 html=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} | Olamilekan Alaga</title><meta name="description" content="{escape(description)}"><meta name="theme-color" content="#f8f7f3">
<link rel="canonical" href="{SITE}/{route}"><meta property="og:type" content="website"><meta property="og:site_name" content="Olamilekan Alaga"><meta property="og:title" content="{escape(title)}"><meta property="og:description" content="{escape(description)}"><meta property="og:url" content="{SITE}/{route}"><meta property="og:image" content="{SITE}/assets/sharing/{route or 'home'}.png"><meta property="og:image:alt" content="Olamilekan Alaga — {escape(title)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/styles.css"><script src="/site.js" defer></script><script type="application/ld+json">{json.dumps(schema)}</script></head>
<body class="page-{route or 'home'}"><a class="skip" href="#main">Skip to content</a>
<header class="header wrap"><a class="brand" href="/" aria-label="Olamilekan Alaga home"><span class="monogram" aria-hidden="true">oa.</span><span>Olamilekan<br>Alaga</span></a><button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation">Menu <span aria-hidden="true">☰</span></button><nav id="navigation" aria-label="Main navigation">{links}</nav></header>
<main id="main" class="wrap">{body}</main>
<footer class="wrap"><div class="footer-top"><a class="brand" href="/"><span class="monogram" aria-hidden="true">oa.</span><span>Olamilekan Alaga</span></a><p>Desire. Behaviour. Business.<br>One philosophy. Different questions.</p><a class="text-link" href="mailto:Connect@olamilekanalaga.co.uk">Let’s talk</a></div><div class="footer-bottom"><span>© 2026 Olamilekan Alaga</span><div>{''.join(f'<a href="{url}" target="_blank" rel="noopener noreferrer">{label}</a>' for label,url in [('LinkedIn',social['linkedin']),('GitHub',social['github']),('X',social['x']),('Telegram',social['telegram']),('Dune',social['dune'])])}</div></div></footer></body></html>'''
 path=OUT/route/'index.html' if route else OUT/'index.html'
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(html)
(OUT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{SITE}/{r}</loc></url>' for r in meta)+'</urlset>')
(OUT/'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
print('Built 6 static pages, sitemap and robots.txt.')

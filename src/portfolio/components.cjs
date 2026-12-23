const { navigation, links, brand } = require('./content.cjs');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paragraph = (text, className = '') => `<p${className ? ` class="${className}"` : ''}>${escape(text)}</p>`;
const heading = (text, level = 2, className = '') => `<h${level}${className ? ` class="${className}"` : ''}>${escape(text)}</h${level}>`;
const eyebrow = text => paragraph(text, 'eyebrow');
function link(label, href, className = 'text-link') {
  const external = /^https:\/\//.test(href);
  return `<a class="${className}" href="${escape(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(label)}</a>`;
}
const button = (label, href) => link(label, href, 'button');
function navigationLinks(route) {
  return navigation.map(([label, href]) => `<a href="${href}"${route === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
}
function header(route) {
  if (route === '/') return `<header class="site-header panel home-header" data-section="navigation"><a class="brand home-brand" href="/" aria-label="Olamilekan Alaga home"><img class="home-portrait" src="${links.photo}" alt="Olamilekan Alaga" width="44" height="44" fetchpriority="high"><span class="home-brand-copy"><span class="home-brand-name">Olamilekan Alaga</span><span class="home-brand-identity">Data Scientist · Web3 Growth · On-chain Research</span></span></a><nav class="desktop-navigation" aria-label="Main navigation">${navigationLinks(route)}</nav><a class="menu-toggle" href="/menu">Menu</a><h1 id="page-title">I help products grow through community, data and research.</h1></header>`;
  return `<header class="site-header panel" data-section="navigation"><a class="brand" href="/" aria-label="Olamilekan Alaga home"><img src="${brand.avatar}" alt="" width="32" height="32"><span>Olamilekan Alaga</span></a><nav class="desktop-navigation" aria-label="Main navigation">${navigationLinks(route)}</nav><a class="menu-toggle" href="/menu">Menu</a></header>`;
}
function footer() {
  return `<footer class="site-footer panel" data-section="footer"><div class="footer-identity"><p class="footer-name">Olamilekan Alaga</p><p class="footer-alias">${escape(brand.alias)}</p></div><p class="footer-philosophy">Desire. Behaviour. Business.</p>${link('Let’s talk', '/contact')}</footer>`;
}
function hero({ title, description, label, colour = 'white', action, style = 'editorial', extra = '' }) {
  return `<section class="hero panel ${colour} hero--${style}" data-section="hero" aria-labelledby="page-title">${eyebrow(label)}${heading(title, 1, 'page-title').replace('<h1 ', '<h1 id="page-title" ')}${paragraph(description, 'hero-description')}${action ? button(...action) : ''}${extra}</section>`;
}
function panel({ title, label, body, colour = 'white', className = '', attrs = '' }) {
  return `<section class="panel content-panel ${colour} ${className}" ${attrs}>${label ? eyebrow(label) : ''}${title ? heading(title) : ''}${body}</section>`;
}
function cta(title, copy, action = 'Start a conversation', colour = 'white') {
  return `<section class="panel cta ${colour}" data-section="cta">${heading(title)}${paragraph(copy)}${button(action, '/contact')}</section>`;
}
function socialLinks() {
  const icons = [['LinkedIn', links.linkedin, '/assets/social/linkedin.svg'], ['X / Twitter', links.x, null], ['Telegram', links.telegram, '/assets/social/telegram.svg'], ['GitHub', links.github, '/assets/social/github.svg'], ['Dune', links.dune, '/assets/social/dune.ico']];
  return `<div class="profile-links" aria-label="Professional and social links">${icons.map(([name, url, icon]) => `<a class="social-icon" href="${escape(url)}" aria-label="${name}" title="${name}" target="_blank" rel="noopener noreferrer">${icon ? `<img src="${icon}" alt="" width="22" height="22">` : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M18.9 2h3.3L15 10.3 23.5 22h-6.7l-5.2-7.1L5.4 22H2l7.9-9L1.5 2h6.9l4.7 6.5L18.9 2Zm-1.2 18h1.8L7.4 3.9h-2L17.7 20Z"/></svg>'}</a>`).join('')}<a class="cv-link" href="${escape(links.cv)}" download>Download CV</a></div>`;
}
function profileCard() {
  return `<aside class="profile-card panel peach" aria-label="About Olamilekan"><img class="profile-photo" src="${links.photo}" alt="Olamilekan Alaga" width="900" height="900" fetchpriority="high"><div class="profile-caption">${paragraph(brand.name, 'profile-name')}${paragraph('Data Scientist · MSc Data Science', 'profile-title')}${paragraph(brand.alias, 'personal-brand')}${link(brand.handle, links.x)}</div></aside>`;
}
function projectPreview(project) {
  return `<figure class="project-figure"><a href="${escape(project.image)}" target="_blank" rel="noopener" aria-label="View full ${escape(project.name)} screenshot"><img src="${escape(project.image)}" alt="${escape(project.alt)}" width="${project.imageWidth}" height="${project.imageHeight}" loading="lazy" decoding="async"></a><figcaption>${escape(project.note)}</figcaption></figure>`;
}
function projectCard(project, compact = false) {
  return `<article class="panel work-card ${project.colour}"${compact ? '' : ` id="${project.id}"`}><header class="work-heading"><img class="project-logo" src="${project.logo}" alt="${escape(project.name)} logo" width="52" height="52" loading="lazy"><div>${heading(project.name, 3)}${paragraph(project.status, 'work-status')}</div></header>${paragraph(project.question, 'business-question')}${compact ? '' : paragraph(project.description)}${project.image ? projectPreview(project) : paragraph(project.note, 'evidence-note')}<div class="work-actions">${compact ? link('Explore this work →', '/work#' + project.id) : link(project.action, project.url) + (project.secondary ? link(...project.secondary) : '')}</div></article>`;
}
function campaignCard(c) {
  return `<article class="panel campaign-card ${c.colour}" id="${c.id}"><header class="work-heading"><img class="project-logo" src="${c.logo}" alt="${escape(c.name)} logo" width="52" height="52" loading="lazy"><div>${heading(c.name, 3)}${paragraph(c.title, 'work-status')}</div></header>${paragraph(c.question, 'business-question')}${paragraph('My contribution: ' + c.role, 'contribution')}<dl class="metrics">${c.metrics.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>${paragraph(c.note, 'evidence-note')}<details class="evidence-details"><summary>Read the evidence notes</summary><ul>${c.details.map(d => `<li>${escape(d)}</li>`).join('')}</ul></details>${link(c.name + ' on X →', c.url)}</article>`;
}
function logoLinks(items, local = true) {
  return `<div class="logo-links">${items.map(item => `<a href="${escape(local ? '/work#' + item.id : item.url)}"${local ? '' : ' target="_blank" rel="noopener noreferrer"'}><img src="${item.logo}" alt="" width="40" height="40" loading="lazy"><span>${escape(item.name)}</span></a>`).join('')}</div>`;
}
module.exports = { escape, paragraph, heading, eyebrow, link, button, navigationLinks, header, footer, hero, panel, cta, socialLinks, profileCard, projectPreview, projectCard, campaignCard, logoLinks };

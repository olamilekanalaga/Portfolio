const { navigation } = require('./content.cjs');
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
  return `<header class="site-header panel" data-section="navigation"><a class="brand" href="/" aria-label="Olamilekan Alaga home">oa. &nbsp;Olamilekan Alaga</a><nav class="desktop-navigation" aria-label="Main navigation">${navigationLinks(route)}</nav><a class="menu-toggle" href="/menu">Menu</a></header>`;
}
function footer() {
  return `<footer class="site-footer panel" data-section="footer"><p class="footer-name">Olamilekan Alaga</p><p class="footer-philosophy">Desire. Behaviour. Business.</p>${link('Let’s talk', '/contact')}</footer>`;
}
function hero({ title, description, label, colour = 'white', action, style = 'editorial' }) {
  return `<section class="hero panel ${colour} hero--${style}" data-section="hero" aria-labelledby="page-title">${eyebrow(label)}${heading(title, 1, 'page-title').replace('<h1 ', '<h1 id="page-title" ')}${paragraph(description, 'hero-description')}${action ? button(...action) : ''}</section>`;
}
function panel({ title, label, body, colour = 'white', className = '', attrs = '' }) {
  return `<section class="panel content-panel ${colour} ${className}" ${attrs}>${label ? eyebrow(label) : ''}${title ? heading(title) : ''}${body}</section>`;
}
function cta(title, copy, action = 'Start a conversation', colour = 'white') {
  return `<section class="panel cta ${colour}" data-section="cta">${heading(title)}${paragraph(copy)}${button(action, '/contact')}</section>`;
}
module.exports = { escape, paragraph, heading, eyebrow, link, button, navigationLinks, header, footer, hero, panel, cta };

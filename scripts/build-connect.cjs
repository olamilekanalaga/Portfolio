const fs = require('node:fs');
const path = require('node:path');
const QRCode = require('qrcode');
const { vcard } = require('../server/connect-model.cjs');
const profile = require('../data/connect-defaults.json');
const root = path.resolve(__dirname, '..');
const escape = value => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icons = {
  portfolio: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
  linkedin: '<rect x="3" y="8" width="4" height="13" rx="1"/><circle cx="5" cy="4" r="1"/><path d="M11 21V8h4v2c3-4 6-1 6 2v9h-4v-8c0-2-2-2-2 0v8Z"/>',
  x: '<path d="m4 3 12 18h4L8 3H4Zm0 18 6.5-8M14 10l6-7"/>',
  telegram: '<path d="m21 3-4 18-6-5-3 3v-6L21 3ZM8 13l-6-3 19-7M11 16l10-13"/>',
  cv: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  contact: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M9 5V3h6v2M8 18c0-5 8-5 8 0"/><circle cx="12" cy="11" r="2"/>',
  meeting: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18M8 15h2m4 0h2"/>',
};
const svg = (content, className) => `<svg class="${className}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${content}</svg>`;
const labels = { portfolio: 'View Portfolio', linkedin: 'LinkedIn', x: 'X / Twitter', telegram: 'Telegram', cv: 'Download CV', contact: 'Save Contact', meeting: 'Book a Meeting' };
const hrefs = { ...profile, contact: '/assets/connect/Olamilekan_Alaga.vcf', meeting: profile.meeting || `mailto:${profile.email}?subject=Meeting%20request` };
const links = Object.entries(labels).map(([key, label]) => `<a class="contact-button" data-event="${key}" ${hrefs[key] ? `href="${escape(hrefs[key])}"` : 'aria-disabled="true"'} ${['cv', 'contact'].includes(key) ? 'download' : 'target="_blank" rel="noopener noreferrer"'}>${svg(icons[key], 'icon')}<span>${label}<small ${hrefs[key] ? 'hidden' : ''}>Not currently available</small></span>${svg('<path d="m9 5 7 7-7 7"/>', 'arrow')}</a>`).join('\n');
let html = fs.readFileSync(path.join(root, 'src/connect.html'), 'utf8');
html = html.replace(/\{\{(\w+)\}\}/g, (_, key) => key === 'links' ? links : escape(profile[key] || ''));
fs.mkdirSync(path.join(root, 'dist/connect/admin'), { recursive: true });
fs.mkdirSync(path.join(root, 'dist/assets/connect'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/connect/index.html'), html);
fs.copyFileSync(path.join(root, 'src/connect-admin.html'), path.join(root, 'dist/connect/admin/index.html'));
fs.writeFileSync(path.join(root, 'dist/assets/connect/Olamilekan_Alaga.vcf'), vcard(profile));
const sitemapPath = path.join(root, 'dist/sitemap.xml');
const sitemap = fs.readFileSync(sitemapPath, 'utf8');
if (!sitemap.includes('https://olamilekanalaga.co.uk/connect<')) fs.writeFileSync(sitemapPath, sitemap.replace('</urlset>', '<url><loc>https://olamilekanalaga.co.uk/connect</loc></url></urlset>'));
QRCode.toFile(path.join(root, 'dist/assets/connect/olamilekan-connect-qr.png'), 'https://olamilekanalaga.co.uk/connect?source=qr', { width: 2600, margin: 4, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } }).then(() => console.log('Built contact card, owner page, vCard and 2,600px QR code.')).catch(error => { console.error(error); process.exitCode = 1; });

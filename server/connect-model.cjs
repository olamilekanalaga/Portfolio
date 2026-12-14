const { timingSafeEqual, scryptSync, createHmac, randomBytes } = require('node:crypto');
const defaults = require('../data/connect-defaults.json');
const EVENTS = ['visit', 'portfolio', 'linkedin', 'x', 'telegram', 'cv', 'contact', 'meeting'];
const SOURCES = ['nfc', 'qr', 'other'];

function fail(message, status = 400) { const e = new Error(message); e.status = status; throw e; }
function validateProfile(input) {
  const output = {};
  for (const key of Object.keys(defaults)) {
    const value = input?.[key];
    if (typeof value !== 'string' || /[\x00-\x1f\x7f]/.test(value) || value.length > (key === 'bio' ? 500 : 600)) fail(`Invalid ${key}.`);
    output[key] = value.trim();
  }
  for (const key of ['name', 'title', 'qualification', 'bio']) if (!output[key] || output[key].length > (key === 'bio' ? 500 : 120)) fail(`Please enter ${key}.`);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(output.email) || output.email.length > 254) fail('Enter a valid email address.');
  if (output.phone && !/^\+?[\d ()-]{7,25}$/.test(output.phone)) fail('Enter a valid phone number or leave it empty.');
  for (const key of ['portfolio', 'linkedin', 'x', 'telegram', 'meeting', 'cv', 'photo']) {
    const value = output[key];
    if (!value) { if (key === 'photo' || key === 'portfolio') fail(`${key} is required.`); continue; }
    if ((['photo', 'cv'].includes(key) && value === defaults[key]) || (['photo', 'cv'].includes(key) && /^\/api\/connect\?action=media&id=[a-f0-9-]{36}$/.test(value))) continue;
    let url;
    try { url = new URL(value); } catch { fail(`Use a complete HTTPS URL for ${key}.`); }
    if (url.username || url.password) fail('Links must not contain sign-in details.');
    if (url.protocol !== 'https:' || url.port || url.hostname === 'localhost' || !url.hostname.includes('.')) fail(`Use a public HTTPS URL for ${key}.`);
    // Serve photos from this app; prevents visitors being tracked by third-party images.
    if (key === 'photo') fail('Upload a photograph using the photo field.');
  }
  return output;
}
function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
function checkPassword(password) {
  const value = process.env.CONNECT_ADMIN_PASSWORD_HASH || '';
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(value)) return false;
  return timingSafeEqual(Buffer.from(hashPassword(password, value.split(':')[0]).split(':')[1], 'hex'), Buffer.from(value.split(':')[1], 'hex'));
}
function authConfigured() {
  return /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(process.env.CONNECT_ADMIN_PASSWORD_HASH || '') && (process.env.CONNECT_SESSION_SECRET || '').length >= 32;
}
function signature(payload) {
  return createHmac('sha256', process.env.CONNECT_SESSION_SECRET).update(payload + process.env.CONNECT_ADMIN_PASSWORD_HASH).digest('base64url');
}
function makeSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 3600000, nonce: randomBytes(16).toString('hex') })).toString('base64url');
  return payload + '.' + signature(payload);
}
function authenticated(req) {
  if (!authConfigured()) return false;
  const cookie = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('connect_owner='))?.slice(14) || '';
  const [payload, mac] = cookie.split('.');
  if (!payload || !/^[A-Za-z0-9_-]{43}$/.test(mac || '') || cookie.length > 500) return false;
  const expected = signature(payload);
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false;
  try { const exp = JSON.parse(Buffer.from(payload, 'base64url').toString()).exp; return Number.isFinite(exp) && exp > Date.now() && exp <= Date.now() + 8 * 3600000; } catch { return false; }
}
function aggregate(rows, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const week = monday.toISOString().slice(0, 10), month = today.slice(0, 7) + '-01';
  const totals = { all: 0, today: 0, week: 0, month: 0 };
  const clicks = Object.fromEntries(EVENTS.slice(1).map(event => [event, 0]));
  const sources = Object.fromEntries(SOURCES.map(source => [source, 0]));
  const days = {};
  for (const row of rows) {
    const count = Number(row.count);
    if (row.event === 'visit') {
      totals.all += count; sources[row.source] += count; days[row.day] = (days[row.day] || 0) + count;
      if (row.day === today) totals.today += count;
      if (row.day >= week && row.day <= today) totals.week += count;
      if (row.day >= month && row.day <= today) totals.month += count;
    } else clicks[row.event] += count;
  }
  return { totals, clicks, sources, days: Object.entries(days).sort(([a], [b]) => b.localeCompare(a)).slice(0, 90), timezone: 'UTC', generatedAt: now.toISOString() };
}
function vcard(profile) {
  const escape = v => v.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${escape(profile.name)}`, `N:;${escape(profile.name)};;;`, `TITLE:${escape(profile.title)}`, `NOTE:${escape(profile.qualification + '. ' + profile.bio)}`, `EMAIL;TYPE=INTERNET,WORK:${escape(profile.email)}`, `URL:${escape(profile.portfolio)}`];
  if (profile.phone) lines.push(`TEL;TYPE=CELL:${escape(profile.phone)}`);
  for (const key of ['linkedin', 'x', 'telegram']) if (profile[key]) lines.push(`X-SOCIALPROFILE;TYPE=${key}:${escape(profile[key])}`);
  lines.push('END:VCARD');
  // RFC folding uses UTF-8 octets, not JS code units; never split a multibyte character.
  return lines.map(line => {
    let output = '', bytes = 0;
    for (const character of line) { const size = Buffer.byteLength(character); if (bytes + size > 75) { output += '\r\n '; bytes = 1; } output += character; bytes += size; }
    return output;
  }).join('\r\n') + '\r\n';
}
module.exports = { EVENTS, SOURCES, fail, validateProfile, hashPassword, checkPassword, authConfigured, makeSession, authenticated, aggregate, vcard };

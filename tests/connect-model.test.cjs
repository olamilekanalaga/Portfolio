const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { PNG } = require('pngjs');
const jsQR = require('jsqr');
const model = require('../server/connect-model.cjs');
const defaults = require('../data/connect-defaults.json');

test('QR decodes to the stable card address with QR attribution', () => {
  const png = PNG.sync.read(fs.readFileSync('dist/assets/connect/olamilekan-connect-qr.png'));
  assert.equal(png.width, 2600); assert.equal(png.height, 2600);
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  assert.equal(result.data, 'https://olamilekanalaga.co.uk/connect?source=qr');
  // The quiet zone at all four corners is white, not transparent.
  for (const index of [0, png.width - 1, png.width * (png.height - 1), png.width * png.height - 1]) assert.deepEqual([...png.data.subarray(index * 4, index * 4 + 4)], [255,255,255,255]);
});
test('vCard escapes and folds UTF-8 safely for phone contact import', () => {
  const card = model.vcard({ ...defaults, name: 'Olamilekan, Alaga; Research', bio: 'é'.repeat(120) + '\nNew line' });
  assert.ok(card.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(card.endsWith('END:VCARD\r\n'));
  assert.ok(card.includes('TEL;TYPE=CELL:+44 7881 168645'));
  const unfolded = card.replace(/\r\n /g, '');
  assert.ok(unfolded.includes('FN:Olamilekan\\, Alaga\\; Research'));
  assert.ok(unfolded.includes('é'.repeat(120) + '\\nNew line'));
  for (const line of card.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.ok(!card.includes('\ufffd'));
});
test('counts use calendar UTC periods, source attribution and click intent', () => {
  const data = model.aggregate([
    { day: '2026-12-14', source: 'nfc', event: 'visit', count: 2 },
    { day: '2026-12-13', source: 'qr', event: 'visit', count: 3 },
    { day: '2026-12-01', source: 'other', event: 'visit', count: 5 },
    { day: '2026-11-30', source: 'nfc', event: 'visit', count: 7 },
    { day: '2026-12-14', source: 'nfc', event: 'contact', count: 4 },
  ], new Date('2026-12-14T00:30:00Z'));
  assert.deepEqual(data.totals, { all: 17, today: 2, week: 2, month: 10 });
  assert.deepEqual(data.sources, { nfc: 9, qr: 3, other: 5 });
  assert.equal(data.clicks.contact, 4);
});
test('profile validation prevents unsafe URLs and keeps optional fields optional', () => {
  assert.deepEqual(model.validateProfile(defaults), defaults);
  for (const value of ['javascript:alert(1)', 'http://example.com', 'https://user:pass@example.com', '//evil.example']) assert.throws(() => model.validateProfile({ ...defaults, linkedin: value }));
  assert.throws(() => model.validateProfile({ ...defaults, photo: 'https://tracking.example/pixel.png' }));
  assert.throws(() => model.validateProfile({ ...defaults, bio: 'Injected\ncontent' }));
  assert.equal(model.validateProfile({ ...defaults, cv: '', phone: '', meeting: '' }).cv, '');
});
test('signed owner sessions reject tampering, expiry and password rotation', () => {
  process.env.CONNECT_ADMIN_PASSWORD_HASH = model.hashPassword('test-only-password-not-for-deployment');
  process.env.CONNECT_SESSION_SECRET = 'test-only-session-secret-not-for-deployment';
  assert.equal(model.checkPassword('wrong'), false);
  const session = model.makeSession();
  const req = { headers: { cookie: `connect_owner=${session}` } };
  assert.equal(model.authenticated(req), true);
  assert.equal(model.authenticated({ headers: { cookie: `connect_owner=${session}tampered` } }), false);
  const originalNow = Date.now;
  try { const later = originalNow() + 9 * 3600000; Date.now = () => later; assert.equal(model.authenticated(req), false); } finally { Date.now = originalNow; }
  process.env.CONNECT_ADMIN_PASSWORD_HASH = model.hashPassword('a-different-test-only-password');
  assert.equal(model.authenticated(req), false);
});

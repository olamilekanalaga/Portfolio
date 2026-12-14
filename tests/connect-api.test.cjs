const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const { hashPassword } = require('../server/connect-model.cjs');
const defaults = require('../data/connect-defaults.json');

test('card API: privacy, owner authentication, durable edits, files and concurrent counters', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-api-'));
  process.env.CONNECT_SQLITE_PATH = path.join(dir, 'card.sqlite');
  process.env.CONNECT_ADMIN_PASSWORD_HASH = hashPassword('test-only-owner-password');
  process.env.CONNECT_SESSION_SECRET = 'test-only-secret-never-for-a-deployment';
  delete process.env.DATABASE_URL; delete process.env.VERCEL;
  const server = http.createServer(require('../api/connect.js'));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  process.env.CONNECT_ORIGIN = base;
  let cookie = '';
  const call = (action, value, headers = {}, owner = true) => fetch(base + '/api/connect?action=' + action, { method: value === undefined ? 'GET' : 'POST', headers: { ...(value === undefined ? {} : { 'Content-Type': 'application/json', Origin: base }), ...(owner && cookie ? { Cookie: cookie } : {}), ...headers }, body: value === undefined ? undefined : JSON.stringify(value) });
  t.after(() => { server.closeAllConnections(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  await t.test('public profile excludes analytics and private settings', async () => {
    const response = await call('profile'); const result = await response.json();
    assert.equal(response.status, 200); assert.deepEqual(result.profile, defaults); assert.equal(result.storageReady, true);
    assert.equal(result.analytics, undefined); assert.equal(response.headers.get('set-cookie'), null);
    assert.equal((await call('dashboard')).status, 401);
    assert.equal((await call('settings', { profile: defaults, revision: 0 })).status, 401);
  });
  await t.test('owner sign-in rejects cross-origin requests and wrong passwords', async () => {
    assert.equal((await call('login', { password: 'test-only-owner-password' }, { Origin: 'https://evil.example' })).status, 403);
    assert.equal((await call('login', { password: 'wrong' })).status, 401);
    const response = await call('login', { password: 'test-only-owner-password' });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
    cookie = response.headers.get('set-cookie').split(';')[0];
  });
  await t.test('analytics count allowed events atomically and honour privacy signals', async () => {
    const results = await Promise.all(Array.from({ length: 25 }, () => call('event', { event: 'visit', source: 'nfc' }, {}, false)));
    assert.ok(results.every(result => result.status === 204));
    for (const signal of ['DNT', 'Sec-GPC']) assert.equal((await call('event', { event: 'visit', source: 'qr' }, { [signal]: '1' }, false)).status, 204);
    assert.equal((await call('event', { event: 'visit', source: 'made-up' })).status, 400);
    assert.equal((await call('event', { event: 'email_capture', source: 'other' })).status, 400);
    assert.equal((await call('event', { event: 'visit', source: 'qr' }, { Origin: 'https://evil.example' })).status, 403);
    assert.equal((await call('event', { event: 'contact', source: 'qr' })).status, 204);
    const data = await (await call('dashboard')).json();
    assert.equal(data.analytics.totals.all, 25); assert.equal(data.analytics.sources.qr, 0); assert.equal(data.analytics.clicks.contact, 1);
    const query = await require('../server/connect-store.cjs')();
    const columns = await query('PRAGMA table_info(connect_daily)');
    assert.deepEqual(columns.map(column => column.name), ['day', 'source', 'event', 'count']);
  });
  await t.test('profile edits survive a fresh process; stale edits cannot overwrite', async () => {
    const profile = { ...defaults, title: 'Business data scientist', bio: 'A revised owner-approved bio.' };
    assert.equal((await call('settings', { profile, revision: 0 })).status, 200);
    assert.equal((await call('settings', { profile: defaults, revision: 0 })).status, 409);
    const result = spawnSync(process.execPath, ['-e', "require('./server/connect-store.cjs')().then(async q=>{const r=await q('SELECT body FROM connect_profile WHERE id=1'); console.log(JSON.parse(r[0].body).title)})"], { cwd: path.resolve(__dirname, '..'), env: process.env, encoding: 'utf8' });
    assert.equal(result.status, 0); assert.equal(result.stdout.trim(), profile.title);
    const response = await call('vcard'); const card = await response.text();
    assert.match(response.headers.get('content-type'), /text\/vcard/); assert.match(response.headers.get('content-disposition'), /attachment/);
    assert.ok(card.includes('TITLE:Business data scientist'));
  });
  await t.test('uploaded CVs remain private until saved and persist as published media', async () => {
    assert.equal((await call('upload', { kind: 'photo', data: Buffer.from('<svg>not an allowed photograph</svg>').toString('base64') })).status, 400);
    const data = fs.readFileSync('dist/assets/connect/Olamilekan_Alaga_CV.pdf').toString('base64');
    const response = await call('upload', { kind: 'cv', data }); assert.equal(response.status, 201);
    const file = await response.json();
    assert.equal((await fetch(base + file.url)).status, 404);
    assert.equal((await fetch(base + file.url, { headers: { Cookie: cookie } })).status, 200);
    const current = await (await call('profile')).json();
    const updated = { ...current.profile, cv: file.url };
    assert.equal((await call('settings', { profile: updated, revision: current.revision })).status, 200);
    const downloaded = await fetch(base + file.url);
    assert.equal(downloaded.status, 200); assert.equal(downloaded.headers.get('content-type'), 'application/pdf');
    assert.equal(Buffer.from(await downloaded.arrayBuffer()).toString('base64'), data);
  });
  await t.test('logout clears the session and sign-in is rate limited', async () => {
    const response = await call('logout', {}); assert.equal(response.status, 200); assert.match(response.headers.get('set-cookie'), /Max-Age=0/);
    cookie = '';
    assert.equal((await call('dashboard')).status, 401);
    for (let n = 0; n < 10; n++) assert.equal((await call('login', { password: 'wrong' })).status, 401);
    assert.equal((await call('login', { password: 'wrong' })).status, 429);
  });
});

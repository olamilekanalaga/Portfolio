const crypto = require('node:crypto');
const store = require('../server/connect-store.cjs');
const model = require('../server/connect-model.cjs');
const defaults = require('../data/connect-defaults.json');

function json(res, status, body) { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); }
function requireMethod(req, method) { if (req.method !== method) model.fail('Method not allowed.', 405); }
function requireOrigin(req) {
  const allowed = [process.env.CONNECT_ORIGIN, process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`, process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`].filter(Boolean);
  if (!process.env.VERCEL && process.env.CONNECT_SQLITE_PATH) allowed.push(`http://${req.headers.host}`);
  if (!allowed.includes(req.headers.origin)) model.fail('This action must come from your card website.', 403);
}
async function body(req) {
  const limit = 3 * 1024 * 1024;
  if (Number(req.headers['content-length']) > limit) model.fail('Upload must be under 2 MB.', 413);
  if (!(req.headers['content-type'] || '').startsWith('application/json')) model.fail('Send JSON.', 415);
  if (req.body && !Buffer.isBuffer(req.body)) {
    if (JSON.stringify(req.body).length > limit) model.fail('Request is too large.', 413);
    try { return typeof req.body === 'string' ? JSON.parse(req.body) : req.body; } catch { model.fail('Invalid JSON.'); }
  }
  let data = '', length = 0;
  for await (const chunk of req) { length += chunk.length; if (length > limit) model.fail('Request is too large.', 413); data += chunk.toString(); }
  try { return JSON.parse(data); } catch { model.fail('Invalid JSON.'); }
}
function configuredStorage() { return Boolean(process.env.DATABASE_URL || (!process.env.VERCEL && process.env.CONNECT_SQLITE_PATH)); }
async function profile() {
  if (!configuredStorage()) return { profile: defaults, revision: 0, storageReady: false };
  const query = await store();
  const [row] = await query('SELECT body, revision, updated_at FROM connect_profile WHERE id = 1');
  return { profile: JSON.parse(row.body), revision: row.revision, updatedAt: row.updated_at, storageReady: true };
}
function sessionCookie(value, remove = false) {
  return `connect_owner=${value}; Path=/api/connect; HttpOnly; SameSite=Strict; Max-Age=${remove ? 0 : 28800}${process.env.VERCEL || process.env.CONNECT_ORIGIN?.startsWith('https:') ? '; Secure' : ''}`;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const url = new URL(req.url, 'http://card.local');
  const action = url.searchParams.get('action') || 'profile';
  try {
    if (action === 'profile') { requireMethod(req, 'GET'); return json(res, 200, await profile()); }
    if (action === 'vcard') {
      requireMethod(req, 'GET');
      res.setHeader('Content-Type', 'text/vcard; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="Olamilekan_Alaga.vcf"');
      return res.end(model.vcard((await profile()).profile));
    }
    if (action === 'media') {
      requireMethod(req, 'GET');
      const id = url.searchParams.get('id');
      if (!/^[a-f0-9-]{36}$/.test(id || '')) model.fail('File not found.', 404);
      const query = await store();
      // Only published media is public; an upload remains private until the profile is saved.
      const current = (await profile()).profile;
      const published = [current.photo, current.cv].includes(`/api/connect?action=media&id=${id}`);
      if (!published && !model.authenticated(req)) model.fail('File not found.', 404);
      const [file] = await query('SELECT mime, data FROM connect_media WHERE id = $1', [id]);
      if (!file) model.fail('File not found.', 404);
      res.setHeader('Content-Type', file.mime);
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      if (file.mime === 'application/pdf') res.setHeader('Content-Disposition', 'attachment; filename="Olamilekan_Alaga_CV.pdf"');
      return res.end(file.data);
    }
    if (action === 'event') {
      requireMethod(req, 'POST'); requireOrigin(req);
      const value = await body(req);
      if (!model.EVENTS.includes(value.event) || !model.SOURCES.includes(value.source)) model.fail('Unknown event or source.');
      if (req.headers.dnt === '1' || req.headers['sec-gpc'] === '1') { res.statusCode = 204; return res.end(); }
      const query = await store();
      await query('INSERT INTO connect_daily (day, source, event, count) VALUES ($1, $2, $3, 1) ON CONFLICT (day, source, event) DO UPDATE SET count = connect_daily.count + 1', [new Date().toISOString().slice(0, 10), value.source, value.event]);
      res.statusCode = 204; return res.end();
    }
    if (action === 'logout') { requireMethod(req, 'POST'); requireOrigin(req); res.setHeader('Set-Cookie', sessionCookie('', true)); return json(res, 200, { ok: true }); }
    if (!['login', 'dashboard', 'settings', 'upload'].includes(action)) model.fail('Not found.', 404);
    if (!model.authConfigured()) model.fail('Owner access is not configured. Add the owner password hash and session secret in your hosting settings.', 503);
    if (action === 'login') {
      requireMethod(req, 'POST'); requireOrigin(req);
      const value = await body(req);
      if (typeof value.password !== 'string' || value.password.length > 256) model.fail('Invalid password.', 401);
      const query = await store();
      const bucket = String(Math.floor(Date.now() / 900000));
      const [limit] = await query('INSERT INTO connect_login_limits (bucket, attempts) VALUES ($1, 1) ON CONFLICT (bucket) DO UPDATE SET attempts = connect_login_limits.attempts + 1 RETURNING attempts', [bucket]);
      await query('DELETE FROM connect_login_limits WHERE bucket < $1', [String(Number(bucket) - 2)]);
      if (limit.attempts > 10) { res.setHeader('Retry-After', '900'); model.fail('Too many sign-in attempts. Try again in 15 minutes.', 429); }
      if (!model.checkPassword(value.password)) model.fail('Invalid password.', 401);
      await query('DELETE FROM connect_login_limits WHERE bucket = $1', [bucket]);
      res.setHeader('Set-Cookie', sessionCookie(model.makeSession()));
      return json(res, 200, { ok: true });
    }
    if (!model.authenticated(req)) model.fail('Sign in to manage your card.', 401);
    const query = await store();
    if (action === 'dashboard') {
      requireMethod(req, 'GET');
      return json(res, 200, { ...(await profile()), analytics: model.aggregate(await query('SELECT day, source, event, count FROM connect_daily')) });
    }
    requireMethod(req, 'POST'); requireOrigin(req);
    const value = await body(req);
    if (action === 'settings') {
      const next = model.validateProfile(value.profile);
      if (!Number.isInteger(value.revision) || value.revision < 0) model.fail('Reload the current profile before saving.');
      for (const key of ['photo', 'cv']) {
        if (!next[key].startsWith('/api/')) continue;
        const id = new URL(next[key], 'http://card.local').searchParams.get('id');
        const [file] = await query('SELECT mime FROM connect_media WHERE id = $1', [id]);
        if (!file || (key === 'photo' ? !file.mime.startsWith('image/') : file.mime !== 'application/pdf')) model.fail(`Upload a valid ${key} first.`);
      }
      const rows = await query('UPDATE connect_profile SET body = $1, revision = revision + 1, updated_at = $2 WHERE id = 1 AND revision = $3 RETURNING revision', [JSON.stringify(next), new Date().toISOString(), value.revision]);
      if (!rows.length) model.fail('The card changed in another session. Reload before saving so you do not overwrite newer edits.', 409);
      return json(res, 200, await profile());
    }
    if (typeof value.data !== 'string' || value.data.length > 2800000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value.data)) model.fail('Choose a file smaller than 2 MB.');
    const data = Buffer.from(value.data, 'base64');
    if (data.length < 12 || data.length > 2 * 1024 * 1024) model.fail('Choose a file smaller than 2 MB.');
    const mime = data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'image/png' : data[0] === 255 && data[1] === 216 && data[2] === 255 ? 'image/jpeg' : data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP' ? 'image/webp' : data.toString('ascii', 0, 5) === '%PDF-' ? 'application/pdf' : '';
    if (!mime || (value.kind === 'photo' ? !mime.startsWith('image/') : value.kind !== 'cv' || mime !== 'application/pdf')) model.fail('Use a JPG, PNG or WebP photograph, or a PDF CV.');
    const [count] = await query('SELECT COUNT(*) AS count FROM connect_media');
    if (Number(count.count) >= 50) model.fail('The media archive has reached 50 files. Archive unused files before uploading more.', 409);
    const id = crypto.randomUUID();
    await query('INSERT INTO connect_media (id, mime, data, created_at) VALUES ($1, $2, $3, $4)', [id, mime, data, new Date().toISOString()]);
    return json(res, 201, { url: `/api/connect?action=media&id=${id}`, mime });
  } catch (error) {
    // Do not log request bodies, credentials, contact data or database connection strings.
    if (!error.status) console.error('Connect request failed:', action, error.code || 'internal_error');
    return json(res, error.status || 503, { error: error.status ? error.message : 'Card storage is temporarily unavailable. Please try again.' });
  }
};

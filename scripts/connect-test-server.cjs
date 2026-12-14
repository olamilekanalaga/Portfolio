const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { hashPassword } = require('../server/connect-model.cjs');
// Deliberately test-only credentials; never written into deployment configuration.
process.env.CONNECT_SQLITE_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'card-browser-')), 'test.sqlite');
process.env.CONNECT_ADMIN_PASSWORD_HASH = hashPassword('test-only-browser-password');
process.env.CONNECT_SESSION_SECRET = 'test-only-browser-secret-not-for-a-deployment';
process.env.CONNECT_ORIGIN = 'http://127.0.0.1:4177';
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
require('./connect-dev.cjs');

const fs = require('node:fs');
const path = require('node:path');
let ready;

async function open() {
  let query;
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 8000, idleTimeoutMillis: 10000 });
    // The provider connection string controls TLS. Never disable certificate checks.
    query = async (sql, params = []) => (await pool.query(sql, params)).rows;
  } else if (!process.env.VERCEL && process.env.CONNECT_SQLITE_PATH) {
    const { DatabaseSync } = require('node:sqlite');
    const file = path.resolve(process.env.CONNECT_SQLITE_PATH);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const db = new DatabaseSync(file);
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
    query = async (sql, params = []) => db.prepare(sql.replace(/\$\d+/g, '?')).all(...params);
  } else {
    const error = new Error('Persistent card storage is not configured.');
    error.status = 503;
    throw error;
  }
  const schema = fs.readFileSync(path.join(__dirname, '../db/001-connect.sql'), 'utf8');
  for (const sql of schema.split(/;\s*(?:\n|$)/).filter(s => s.trim())) await query(sql);
  await query('INSERT INTO connect_schema (version, applied_at) VALUES (1, $1) ON CONFLICT (version) DO NOTHING', [new Date().toISOString()]);
  const defaults = require('../data/connect-defaults.json');
  await query('INSERT INTO connect_profile (id, body, updated_at) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING', [JSON.stringify(defaults), new Date().toISOString()]);
  return query;
}

module.exports = async function store() {
  if (!ready) ready = open().catch(error => { ready = undefined; throw error; });
  return ready;
};

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const baseline = require('../docs/connect-preserved-files.json');

test('project evidence retains its production bytes and the former homepage is archived', () => {
  for (const [file, expected] of Object.entries(baseline.files)) {
    const preserved = file === 'dist/index.html' ? 'archive/production-432660a/index.html' : file;
    assert.equal(createHash('sha256').update(fs.readFileSync(preserved)).digest('hex'), expected, `${file} changed from production baseline ${baseline.commit}`);
  }
});

test('approved services pages and the business alias exist without removing the digital card', () => {
  for (const route of ['web2', 'web3', 'work', 'business', 'about', 'insights', 'contact', 'menu', 'connect']) assert.equal(fs.existsSync(`dist/${route}/index.html`), true);
  assert.match(fs.readFileSync('dist/business/index.html', 'utf8'), /rel="canonical" href="https:\/\/olamilekanalaga.co.uk\/web2"/);
});

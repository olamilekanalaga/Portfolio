const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const baseline = require('../docs/connect-preserved-files.json');

test('every pre-existing public portfolio file retains its production bytes', () => {
  for (const [file, expected] of Object.entries(baseline.files)) {
    assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'), expected, `${file} changed from production baseline ${baseline.commit}`);
  }
});

test('unapproved redesigned routes are absent from the card-only release', () => {
  for (const route of ['web3', 'business', 'about', 'insights', 'contact']) assert.equal(fs.existsSync(`dist/${route}/index.html`), false, `${route} must remain on the redesign branch`);
});

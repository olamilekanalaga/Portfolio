const fs = require('node:fs');
const path = require('node:path');
for (const relative of ['connect/index.html', 'connect/admin/index.html']) {
  const html = fs.readFileSync(path.join('dist', relative), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) throw new Error(`Duplicate ID in ${relative}`);
  if (/\{\{\w+\}\}/.test(html)) throw new Error(`Unrendered content in ${relative}`);
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!value.startsWith('/')) continue;
    const file = path.join('dist', value.split(/[?#]/)[0]);
    if (!fs.existsSync(file)) throw new Error(`Missing local card target: ${value}`);
  }
}
console.log('Validated both card pages and their static links; existing portfolio left untouched.');

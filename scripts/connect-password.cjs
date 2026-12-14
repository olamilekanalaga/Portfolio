// A local interactive helper. Never writes passwords to Git or logs the password.
const readline = require('node:readline');
const crypto = require('node:crypto');
const { hashPassword } = require('../server/connect-model.cjs');
if (!process.stdin.isTTY) { console.error('Run this in your own interactive terminal.'); process.exit(1); }
process.stdout.write('Choose an owner password (at least 14 characters; input is hidden): ');
readline.emitKeypressEvents(process.stdin); process.stdin.setRawMode(true);
let password = '';
process.stdin.on('keypress', (text, key) => {
  if (key.ctrl && key.name === 'c') process.exit(1);
  if (key.name === 'return') {
    process.stdin.setRawMode(false); process.stdin.pause();
    if (password.length < 14) { console.error('\nUse at least 14 characters. Run this helper again.'); process.exit(1); }
    console.log('\nKeep these values private. Add them to your local .env.local or hosting environment settings.');
    console.log('CONNECT_ADMIN_PASSWORD_HASH=' + hashPassword(password));
    console.log('CONNECT_SESSION_SECRET=' + crypto.randomBytes(32).toString('hex'));
    process.exit(0);
  }
  if (key.name === 'backspace') password = password.slice(0, -1);
  else if (text && !key.ctrl && !key.meta) password += text;
});

const { execFileSync } = require('node:child_process');
for (const script of ['build-portfolio.cjs', 'build-connect.cjs']) execFileSync(process.execPath, [require('node:path').join(__dirname, script)], { stdio: 'inherit' });

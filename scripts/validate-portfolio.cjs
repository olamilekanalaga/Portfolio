const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const { execFileSync }=require('node:child_process');
const {routes}=require('../src/portfolio/b-complete.cjs');
for(const file of ['b-complete.cjs','b-complete.js','components.cjs','content.cjs','pages.cjs','work.cjs','testimonials.cjs','testimonials.js'])execFileSync(process.execPath,['--check','src/portfolio/'+file]);
for(const route of Object.keys(routes)){
 const file=path.join('dist',route==='/'?'index.html':route.slice(1)+'/index.html');
 const html=fs.readFileSync(file,'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,route+' single h1');
 assert.doesNotMatch(html,/—|&mdash;|https:\/\/www\.figma\.com\/api\/mcp\/asset|localhost/);
 assert.match(html,/rel="canonical"/);
 assert.match(html,/property="og:image"/);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length,route+' duplicate id');
 for(const [,raw] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)){
 const v=raw.replaceAll('&amp;','&');
 if(v.startsWith('#'))assert.ok(ids.includes(v.slice(1))||(v==='#story'&&ids.includes('storyOverlay')),route+' missing fragment '+v);
 if(v.startsWith('/')&&!v.startsWith('//'))assert.ok(fs.existsSync(path.join('dist',v.split(/[?#]/)[0])),route+' missing '+v);
 }
}
for(const weight of [400,500,600,800])assert.ok(fs.statSync('dist/assets/fonts/inter-latin-'+weight+'-normal.woff2').size>1000);
const homepage=fs.readFileSync('dist/index.html','utf8');
assert.match(homepage,/I bring Web3<br><span class="hl">users<\/span>, with <span class="hl">data\.<\/span>/);
assert.match(homepage,/Web3 KOL · Data scientist \(MSc\)/);
const order=[...homepage.matchAll(/<article class="card [^"]+"[^>]*>[\s\S]*?<h3>(.*?)<\/h3>/g)].map(x=>x[1]);
assert.deepEqual(order,['deBridge','Superteam','Breshna','SEND','EdenFi','PRINT3R','FoundersLab','Aladdin']);
assert.match(homepage,/https:\/\/calendly\.com\/ola_crrypt\/ola/);
assert.match(fs.readFileSync('dist/web2/index.html','utf8'),/I turn messy records into <span class="hl">clear systems\.<\/span>/);
assert.match(fs.readFileSync('dist/business/index.html','utf8'),/rel="canonical" href="https:\/\/olamilekanalaga\.co\.uk\/web2"/);
console.log('Validated B routes, links, assets, exact work order and metadata.');

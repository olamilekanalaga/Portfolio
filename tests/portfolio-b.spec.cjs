const {test,expect}=require('@playwright/test');
const {routes}=require('../src/portfolio/b-complete.cjs');
test('Muse pages and existing routes render without overflow or failed assets',async({page})=>{
 test.setTimeout(120000);const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  for(const route of ['/', '/web3','/web2','/work','/services','/about','/story','/contact','/testimonials/breshna','/testimonials/edenfi','/case-studies/dj','/case-studies/lab']){
   expect((await page.goto(route,{waitUntil:'domcontentloaded'})).status()).toBe(200);
   await expect(page.locator('h1')).toBeVisible();
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('img[loading="lazy"]').evaluateAll(imgs=>imgs.forEach(i=>i.loading='eager'));
   await expect.poll(()=>page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+route).toBe(true);
  }
 }
 expect(errors).toEqual([]);
});
test('Exact supplied Web3 work order, identity, booking, socials and story',async({page})=>{
 await page.goto('/');await expect(page.locator('h1')).toHaveText(/I bring Web3\s*users, with data\./);
 expect(await page.locator('#work .card h3').allTextContents()).toEqual(['deBridge','Superteam','Breshna','SEND','EdenFi','PRINT3R','FoundersLab','Aladdin']);
 await expect(page.getByRole('link',{name:/Book free 30-min call/}).first()).toHaveAttribute('href','https://calendly.com/ola_crrypt/ola');
 await expect(page.locator('.hero .socials a')).toHaveCount(5);
 await page.locator('a[href="#paths"]').first().click();await expect(page.locator('#paths')).toBeVisible();
 await page.locator('[data-story-open]').first().click();await expect(page.locator('#storyOverlay')).toBeVisible();
 await expect(page.locator('#storyOverlay')).toContainText('The timeline');
 await page.locator('[data-story-close]').first().click();await expect(page.locator('#storyOverlay')).toBeHidden();
 await page.goto('/web2');await expect(page.locator('h1')).toContainText('clear systems.');
});
test('Original 51-second founder recordings play independently and original videos retain captions',async({page,request})=>{
 await page.goto('/');const a=page.locator('.testi audio');
 await a.first().evaluate(x=>x.play());await expect.poll(()=>a.first().evaluate(x=>x.currentTime)).toBeGreaterThan(.2);
 expect(await a.first().evaluate(x=>x.duration)).toBeGreaterThan(50);
 await a.nth(1).evaluate(x=>x.play());await expect.poll(()=>a.nth(1).evaluate(x=>x.currentTime)).toBeGreaterThan(.2);
 expect(await a.first().evaluate(x=>x.paused)).toBe(true);
 for(const id of ['breshna','edenfi']){
  await page.goto('/testimonials/'+id);await expect(page.locator('video')).toHaveAttribute('src','/assets/testimonials/'+id+'-original.mp4');await expect(page.locator('video track')).toHaveAttribute('src','/assets/testimonials/'+id+'.vtt');
  const r=await request.get('/assets/testimonials/'+id+'-original.mp4',{headers:{Range:'bytes=0-1023'}});expect(r.status()).toBe(206);expect((await r.body()).length).toBe(1024);
 }
});
test('All generated routes and existing contact card resolve',async({request})=>{
 for(const route of [...Object.keys(routes),'/connect'])expect((await request.get(route)).status(),route).toBe(200);
});

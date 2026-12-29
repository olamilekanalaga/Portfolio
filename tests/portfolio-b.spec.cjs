const {test,expect}=require('@playwright/test');
const {routes}=require('../src/portfolio/b-complete.cjs');
test('Figma B routes render without overflow, failed images, or script errors',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});
  for(const route of ['/', '/work','/services','/about','/story','/web2','/contact','/testimonials/breshna','/testimonials/edenfi','/case-studies/dj','/case-studies/lab']){
   expect((await page.goto(route,{waitUntil:'domcontentloaded'})).status()).toBe(200);
   await expect(page.locator('h1')).toBeVisible();
   await page.evaluate(()=>document.fonts.ready);
   await expect.poll(()=>page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 expect(errors).toEqual([]);
});
test('work order, profile, bookings, socials, responsive buttons and story navigation',async({page})=>{
 await page.goto('/');
 await expect(page.locator('h1')).toHaveText('I bring Web3 users, with data.');
 const order=await page.locator('.work-grid .work-card h3').allTextContents();
 expect(order).toEqual(['deBridge','Superteam UK','Breshna','SEND','EdenFi','PRINT3R','FoundersLab','Aladdin']);
 await expect(page.getByRole('link',{name:'Book free 30-min call'}).first()).toHaveAttribute('href','https://calendly.com/ola_crrypt/ola');
 await expect(page.locator('.social-line a')).toHaveCount(5);
 await page.getByRole('link',{name:'3 ways to work with me'}).click();
 await expect(page.locator('#work-with-me')).toBeInViewport();
 await page.getByRole('link',{name:'My story',exact:true}).click();
 await expect(page).toHaveURL(/\/story$/);
 await expect(page.locator('.chapters').locator('.essay,.chapter')).toHaveCount(9);
 await page.getByRole('link',{name:'Web2',exact:true}).click();
 await expect(page.locator('h1')).toContainText('clear systems.');
 await expect(page.getByText('169',{exact:true}).first()).toBeVisible();
});
test('both 51-second recordings play independently; originals retain captioned media and byte ranges',async({page,request})=>{
 await page.goto('/');
 const audio=page.locator('audio');
 await page.getByRole('button',{name:'Play Breshna founder testimonial'}).click();
 await expect.poll(()=>audio.nth(0).evaluate(a=>a.currentTime)).toBeGreaterThan(.2);
 expect(await audio.nth(0).evaluate(a=>a.duration)).toBeGreaterThan(50);
 await page.getByRole('button',{name:'Play EdenFi founder testimonial'}).click();
 await expect.poll(()=>audio.nth(1).evaluate(a=>a.currentTime)).toBeGreaterThan(.2);
 expect(await audio.nth(0).evaluate(a=>a.paused)).toBe(true);
 await page.getByRole('button',{name:'Pause EdenFi founder testimonial'}).click();
 expect(await audio.nth(1).evaluate(a=>a.paused)).toBe(true);
 for(const id of ['breshna','edenfi']){
  await page.goto('/testimonials/'+id);
  await expect(page.locator('video')).toHaveAttribute('src','/assets/testimonials/'+id+'-original.mp4');
  await expect(page.locator('video track')).toHaveAttribute('src','/assets/testimonials/'+id+'.vtt');
  const res=await request.get('/assets/testimonials/'+id+'-original.mp4',{headers:{Range:'bytes=0-1023'}});
  expect(res.status()).toBe(206);expect((await res.body()).length).toBe(1024);
 }
});
test('all generated routes and existing contact card resolve',async({request})=>{
 for(const route of [...Object.keys(routes),'/connect'])expect((await request.get(route)).status(),route).toBe(200);
});

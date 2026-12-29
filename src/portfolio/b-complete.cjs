const fs = require('node:fs');
const path = require('node:path');
const { escape: e } = require('./components.cjs');
const { campaigns, projects, otherWork } = require('./work.cjs');
const { testimonials } = require('./testimonials.cjs');
const A = '/assets/portfolio-b/';
const booking = 'https://calendly.com/ola_crrypt/ola';
const name = '⭕️La_Crrypt💰₿';
const realName = 'Olamilekan Alaga';
const origin = 'https://olamilekanalaga.co.uk';
const source = fs.readFileSync(path.join(__dirname,'home.html'),'utf8');
const image = (file, alt='', cls='logo') => '<img class="'+cls+'" src="'+file+'" alt="'+e(alt)+'" width="64" height="64">';
const link = (url, label, cls='') => '<a class="'+cls+'" href="'+e(url)+'"'+(url.startsWith('https://')?' target="_blank" rel="noopener noreferrer"':'')+'>'+label+'</a>';
const button = (url,label,cls='')=>link(url,e(label),'button '+cls);
const label = s=>'<h2 class="section-label">'+e(s)+'</h2>';
const badge = s=>'<span class="badge">'+e(s)+'</span>';
const pfp = (web2=false, hero=false)=>image(web2?'/assets/identity/olamilekan-portrait.jpeg': A+(hero?'imgPfpLaCrryptHero.png':'imgPfpLaCrrypt.png'),'',hero?'pfp hero-pfp':'pfp');
const navs=[['/','Home'],['/work','Work'],['/services','Services'],['/about','About'],['/web2','Web2']];
function header(route,web2) {
 return '<header class="site-header"><a class="brand" href="'+(web2?'/web2':'/')+'">'+pfp(web2)+'<strong>'+e(web2?realName:name)+'</strong></a><nav aria-label="Main navigation">'+navs.map(([url,title])=>'<a href="'+url+'"'+(route===url?' aria-current="page"':'')+'>'+title+'</a>').join('')+'</nav>'+button(booking,'Book a call','book-nav')+'</header>';
}
function footer(){return '<footer><span>'+link('https://x.com/Ola_Crrypt','@Ola_Crrypt')+' · '+link('https://www.linkedin.com/in/olamilekanalaga','LinkedIn')+' · '+link('https://github.com/olamilekanalaga','GitHub')+' · '+link('mailto:connect@olamilekanalaga.co.uk','connect@olamilekanalaga.co.uk')+' · '+link('/connect','Contact card')+'</span></footer>'}
function cta(){return '<section class="cta"><h2>What are you working on?</h2>'+button(booking,'Book free 30-min call','light')+'</section>'}
const metrics=[['73+','startups mapped · Superteam UK'],['4','teams · SEND, Breshna, EdenFi, PRINT3R'],['40+','projects partnered with'],['19','KOL partnerships · DM, agency, Kaito campaigns']];
function proof(items=metrics){return '<div class="proof-grid">'+items.map(([num,desc])=>'<article class="proof"><strong>'+e(num)+'</strong><p>'+e(desc)+'</p><i></i></article>').join('')+'</div>'}
const work = [
 ['bridges','deBridge','9 providers','Competitor & market research','mint', A+'imgLogoDeBridge.jpg'],
 ['superteam','Superteam UK','73+ startups','Ecosystem map','peach', A+'imgLogoSuperteamUk.png'],
 ['founders','Breshna','10K+ registered users','Community and user acquisition','mint', A+'imgLogoBreshna.jpg'],
 ['send','SEND','20K Sendtags','Creator & community programme','blue','/assets/logos/send-app.jpeg'],
 ['edenfi','EdenFi','Founder testimony','Community growth & distribution','blue', A+'imgLogoEdenFi.jpg'],
 ['print3r','PRINT3R','Creator programme','Ambassador & KOL growth','orange','/assets/logos/print3r-logo.jpeg'],
 ['lab','FoundersLab','Founder network','Conversations & distribution','purple', A+'founderslab-speakers.webp'],
 ['wallets','Aladdin','1.48M observations','Wallet intelligence & behaviour modelling','lavender', A+'imgLogoAladdin.jpg']
];
function workCards(){return label('Selected work')+'<div class="grid work-grid">'+work.map(([id,n,m,d,c,img])=>'<a class="work-card card '+c+'" href="/case-studies/'+id+'"><div class="work-top">'+image(img,n)+(badge(m))+'</div><h3>'+e(n)+'</h3><p>'+e(d)+'</p></a>').join('')+'</div>'}
const serviceList=[
 ['01 ★ KOL FIRST','KOL & Creator Campaigns','Creators · briefs · reporting','Campaign fee'],
 ['02','Ambassador & Community','Recruit · onboard · track','Monthly retainer'],
 ['03','On-chain & Market Research','Competitors · wallets · fees','Fixed scope'],
 ['04','Product & Behavioural Analytics','Segments · retention','Fixed scope / retainer'],
 ['05','Data Science & ML','Models · NLP · evaluation','Fixed scope'],
 ['06','AI & Data Infrastructure','Pipelines · APIs · reporting','Build + retainer']
];
function services(){return label('Services')+'<div class="grid service-grid">'+serviceList.map(([n,t,d,b],i)=>'<a href="/contact" class="card service-card '+(!i?'dark':'white')+'"><span class="section-label">'+e(n)+'</span><h3>'+e(t)+'</h3><p>'+e(d)+'</p>'+badge(b)+'</a>').join('')+'</div>'}
function options(){return label('3 ways to work with me')+'<div class="grid options" id="work-with-me">'+[['Hire me','Data / AI / Web3 role','blue'],['Book a service','KOL · Research · Analytics','lavender'],['Partner / build','Product · BD · Growth','mint']].map(([a,b,c])=>'<a class="card '+c+'" href="/contact"><h3>'+a+'</h3><p>'+b+'</p></a>').join('')+'</div>'}
function dbb(){return '<section id="dbb">'+label('Desire · Behaviour · Business')+'<div class="grid dbb-grid">'+[['Desire','What founders, users and people want.','blue'],['Behaviour','What they do daily to achieve it.','lavender'],['Business','Solve friction inside that repeated behaviour.','mint']].map(([a,b,c])=>'<article class="card '+c+'"><h3>'+a+'</h3><p>'+b+'</p></article>').join('')+'</div></section>'}
function testimonialsSmall(){return '<section id="founder-testimonials">'+label('Testimonials')+'<div class="testimonial-pair">'+[testimonials.find(t=>t.id==='breshna'),testimonials.find(t=>t.id==='edenfi')].map((t,i)=>'<article class="testimonial card '+(i?'blue':'mint')+'" data-testimonial><div class="testimony-top">'+image(A+(i?'imgLogoEdenFi.jpg':'imgLogoBreshna.jpg'),t.name)+'<div><h3>'+e(t.name)+'</h3><p>Founder · Audio</p></div></div><div class="play-row"><button type="button" data-play-audio aria-label="Play '+e(t.name)+' founder testimonial"><img src="'+A+'imgEllipse.svg" alt="" width="34" height="34"><span aria-hidden="true">▶︎</span></button>'+badge('0:51')+'<span data-audio-status aria-live="polite"></span></div><audio preload="none" src="'+t.audio+'"></audio><p class="quote">“'+e(t.quote)+'”</p>'+link('/testimonials/'+t.id,'Watch original video','small-link')+'</article>').join('')+'</div></section>'}
function socials(){return '<div class="social-line">'+link('/story','My story','social-story')+link('https://x.com/Ola_Crrypt',image(A+'imgXLogoReal.svg','X','social-icon')+'<span>X</span>','social-x')+link('https://www.linkedin.com/in/olamilekanalaga','<span class="linkedin-mark">in</span><span>LinkedIn</span>','social-in')+link('https://t.me/ola_Crrypt','<span>Telegram <span class="handle">@ola_Crrypt</span></span>','social-tg')+link('https://dune.com/big_ola01','<span>Dune</span>','social-dune')+'</div>'}
function kol(){return '<section class="kol-hook dark"><h2>~$300K moved. ~5 campaigns. <mark>Measured.</mark></h2><p>KOL & creator campaigns · Historical reported programme figures, not personal earnings or verified payouts.</p>'+link('/case-studies/send','Explore campaign evidence →','small-link')+'</section>'}
function creator(){return label('Creator work')+'<div class="creator-grid">'+otherWork.map((v,i)=>link(v.url,image(v.logo,v.name,'chip-logo')+e(v.name),'creator-chip c'+i%5)).join('')+'</div>'}
function teams(){return label('Teams')+'<div class="team-grid">'+work.slice(2,6).map(([id,n,m,d,c,img])=>link('/case-studies/'+id,image(img,n)+e(n),'team-card')).join('')+'</div>'}
function home(){return '<section class="hero">'+badge('WEB3 RESEARCH · DISTRIBUTION · ENGINEERING')+'<h1>I bring Web3 <mark>users,</mark><br> <mark>with data.</mark></h1><div class="hero-identity">'+pfp(false,true)+'<p><strong>'+e(name)+'</strong> · Web3 KOL · Data scientist (MSc)</p></div><div class="actions">'+button(booking,'Book free 30-min call')+button('#work-with-me','3 ways to work with me','outline')+'</div>'+socials()+'</section>'+proof()+kol()+teams()+creator()+workCards()+testimonialsSmall()+services()+options()+dbb()+cta()}
function workPage(){return '<section class="hero">'+badge('SELECTED WORK')+'<h1>Proof, not <mark>promises.</mark></h1></section>'+proof()+workCards()+kol()+testimonialsSmall()+dbb()+insightLinks()+cta()}
function servicePage(){return '<section class="hero">'+badge('SERVICES · KOL FIRST')+'<h1>Growth with <mark>data.</mark></h1></section>'+services()+label('Terms')+'<div class="proof-grid">'+[['Campaign fee','KOL / creator'],['Monthly retainer','Ambassador / community'],['Fixed scope','Research / ML / analytics'],['Build + retainer','AI / data infrastructure']].map(([a,b])=>'<article class="card white"><h3>'+a+'</h3><p>'+b+'</p></article>').join('')+'</div>'+proof()+options()+cta()}
function insightLinks(){return label('Insights')+'<div class="grid two-grid">'+[['dbb','Desire → Behaviour → Business'],['footprints','Footprint Effect'],['loop','Loop Before Launch'],['labels','Who decides a wallet is smart?']].map(([id,t])=>link('/case-studies/'+id,e(t),'card white insight-card')).join('')+'</div>'}
function about(){return '<section class="hero">'+badge('ABOUT')+'<div class="about-profile">'+pfp(false,true)+'<h1>'+e(name)+'</h1></div><p>Web3 Research · Distribution · Engineering</p><p>Web3 KOL · Data scientist (MSc) · University of Greenwich</p>'+button('/story','My story')+socials()+'</section>'+proof()+teams()+dbb()+insightLinks()+cta()}
function contact(){return '<section class="hero">'+badge('BOOK A CALL')+'<h1>What are you<br><mark>working on?</mark></h1><p>Hire me · Book a service · Partner / build</p>'+button(booking,'Book free 30-min call')+'</section>'+options()+label('Direct contact')+'<div class="grid two-grid">'+[['https://x.com/Ola_Crrypt','X · @Ola_Crrypt'],['https://www.linkedin.com/in/olamilekanalaga','LinkedIn'],['https://t.me/ola_Crrypt','Telegram · @ola_Crrypt'],['mailto:connect@olamilekanalaga.co.uk','connect@olamilekanalaga.co.uk']].map(([u,t])=>link(u,t,'card white insight-card')).join('')+'</div>'+cta()}
const webWork=[['dj','DJ Civils','169 records','Delivery / records system','blue','/assets/portfolio/dj-delivery.webp'],['restaurant','RestroNG','Figma','Restaurant prototype','lavender','/assets/portfolio/restro-ng.webp'],['whatsapp','WhatsApp automation','Demo','Customer replies and bookings','mint',''],['flow','Flowgrithm','Concept','Workflow concept','peach','/assets/portfolio/flowgrithm.webp']];
function web2(){return '<section class="hero">'+badge('WEB2 · DATA & OPERATIONS')+'<h1>I turn messy records<br> into <mark>clear systems.</mark></h1><div class="hero-identity">'+pfp(true,true)+'<p>'+realName+' · Data scientist (MSc)</p></div>'+button(booking,'Book free 30-min call')+'</section>'+proof([['169','DJ Civils records'],['5 to 7 days','fixed-price build'],['30 min','free call'],['Fixed price','no retainer lock']])+label('Web2 work')+'<div class="grid two-grid">'+webWork.map(([id,n,b,d,c,img])=>'<a class="card work-card '+c+'" href="/case-studies/'+id+'">'+badge(b)+'<h3>'+n+'</h3><p>'+d+'</p></a>').join('')+'</div>'+label('Services')+'<div class="grid two-grid">'+[['Records → system','Orders · bookings · stock'],['Automation','WhatsApp · reminders · reports'],['Dashboards','Numbers you can see'],['Fixed price','5 to 7 days · no retainer lock']].map(([a,b])=>'<article class="card white"><h3>'+a+'</h3><p>'+b+'</p></article>').join('')+'</div>'+cta()}
const ids=[...source.matchAll(/<article class="view project" id="([^"]+)"[^>]*data-title="([^"]+)"[^>]*>/g)].map(m=>[m[1],m[2]]);
const routeMap={home:'/',blockchain:'/work',work:'/work',story:'/story',insights:'/insights',contact:'/contact',services:'/services',uk:'/web2',about:'/about',...Object.fromEntries(ids.map(([id])=>[id,'/case-studies/'+id]))};
function remap(markup){return markup.replace(/href="#([^"]+)"/g,(m,id)=>routeMap[id]?'href="'+routeMap[id]+'"':m).replace(/\s+hidden(?=>)/g,'').replaceAll('—',' · ')}
function extract(id){const marker=new RegExp('<(?:article|section) class="view(?: project)?"[^>]*id="'+id+'"[^>]*>');const m=source.match(marker);if(!m)return '';let rest=source.slice(m.index+m[0].length);let next=rest.search(/<(?:section|article) class="view(?: project)?"/);if(next<0)next=rest.indexOf('</main>');const close=m[0].startsWith('<article')?'</article>':'</section>';rest=rest.slice(0,next);return remap(rest.slice(0,rest.lastIndexOf(close)))}
function story(){return '<section class="story-content">'+extract('story')+'</section>'+cta()}
function caseStudy(id){if(id==='send'||id==='print3r'){const t=campaigns.find(c=>c.id===id);return '<section class="hero">'+badge('CREATOR WORK')+'<h1>'+t.name+'</h1><p>'+e(t.role)+'</p></section>'+proof(t.metrics.map(([a,b])=>[b,a]))+'<section class="card white"><h2>'+e(t.title)+'</h2><p>'+e(t.question)+'</p><p>'+e(t.note)+'</p>'+t.details.map(d=>'<p>'+e(d)+'</p>').join('')+link(t.url,'Visit '+t.name,'small-link')+'</section>'+cta()}return '<section class="case-content">'+extract(id)+'</section>'+cta()}
function testimonialPage(t){return '<section class="hero">'+badge('TESTIMONIALS')+'<h1>'+t.name+' founder testimonial</h1><p>'+e(t.role)+'</p></section><section class="card white video-card"><video aria-label="'+e(t.name)+' founder testimonial" controls playsinline preload="none" poster="/assets/testimonials/'+t.id+'-poster.jpg" src="'+t.video+'"><track kind="captions" label="English" srclang="en" src="/assets/testimonials/'+t.id+'.vtt"></video><p data-video-status role="status"></p><h2>0:51 · Founder recording</h2><p>'+e(t.quote)+'</p>'+link(t.video,'Open original recording','small-link')+'<p>Founder feedback about my contribution. Programme figures are the speaker’s account, not independently verified results attributable to me alone.</p></section>'+testimonialsSmall()+cta()}
const routes={
 '/': ['Web3 research, distribution & engineering',home],
 '/work':['Selected work',workPage], '/services':['Services',servicePage], '/web3':['Web3 services',servicePage],
 '/about':['About',about], '/story':['My story',story], '/contact':['Contact',contact], '/menu':['Menu',contact],
 '/web2':['Data & operations',web2], '/uk':['Data & operations',web2], '/business':['Data & operations',web2],
 '/insights':['Insights',()=>'<section class="hero">'+badge('INSIGHTS')+'<h1>Research and <mark>ideas.</mark></h1></section>'+dbb()+insightLinks()+cta()],
 '/testimonials':['Testimonials',()=>'<section class="hero">'+badge('TESTIMONIALS')+'<h1>Founders, on <mark>record.</mark></h1></section>'+testimonialsSmall()+cta()],
 ...Object.fromEntries([...ids,['send','SEND'],['print3r','PRINT3R']].map(([id,t])=>['/case-studies/'+id,[t,()=>caseStudy(id)]])),
 ...Object.fromEntries(testimonials.map(t=>['/testimonials/'+t.id,[t.name+' founder testimonial',()=>testimonialPage(t)]]))
};
function build(dist){
 const write=(file,data)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data)};
 write(path.join(dist,'portfolio-b.css'),fs.readFileSync(path.join(__dirname,'b-complete.css')));
 write(path.join(dist,'portfolio-b.js'),fs.readFileSync(path.join(__dirname,'b-complete.js')));
 for(const [route,[title,render]] of Object.entries(routes)){
 const isWeb2=['/web2','/uk','/business','/case-studies/dj','/case-studies/restaurant','/case-studies/flow','/case-studies/whatsapp','/case-studies/dissertation','/case-studies/ecommerce'].includes(route);
 const canonical=route==='/business'?'/web2':route;
 const routeTitle=e(title+' · '+(isWeb2?realName:name));
 const testimonial=testimonials.find(t=>route==='/testimonials/'+t.id);
 const description=e(testimonial?testimonial.description:isWeb2?'I turn messy records into clear systems. Data, business operations and automation.':'I bring Web3 users, with data. Web3 KOL and data scientist (MSc).');
 const og=origin+(testimonial?'/assets/testimonials/'+testimonial.id+'-share.png':isWeb2?'/assets/identity/olamilekan-portrait.jpeg':A+'imgPfpLaCrrypt.png');
 const body=render().replaceAll('—',' · ');
 const doc='<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+routeTitle+'</title><meta name="description" content="'+description+'"><meta name="theme-color" content="#ece8df"><link rel="canonical" href="'+origin+canonical+'"><link rel="icon" href="'+A+'imgPfpLaCrrypt.png"><meta property="og:type" content="website"><meta property="og:title" content="'+routeTitle+'"><meta property="og:description" content="'+description+'"><meta property="og:image" content="'+og+'"><meta property="og:url" content="'+origin+canonical+'"><meta name="twitter:card" content="'+(testimonial?'summary_large_image':'summary')+'"><link rel="stylesheet" href="/portfolio-b.css"><script src="/portfolio-b.js" defer></script></head><body><a class="skip-link" href="#main">Skip to content</a><div class="shell">'+header(canonical,isWeb2)+'<main id="main">'+body+'</main>'+footer()+'</div></body></html>';
 write(path.join(dist,route==='/'?'index.html':route.slice(1)+'/index.html'),doc);
 }
 // Keep existing public URL aliases and include all new deep links.
 write(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...Object.keys(routes).filter(r=>r!=='/business'&&r!=='/menu'),'/connect'].map(r=>'<url><loc>'+origin+r+'</loc></url>').join('')+'</urlset>');
}
module.exports={build,routes};

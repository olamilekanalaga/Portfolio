const $ = (s,root=document) => root.querySelector(s);
const $$ = (s,root=document) => Array.from(root.querySelectorAll(s));
const keyOf = c=>c.dataset.card||c.hash.slice(1);
const filters = $$('[data-filter]'), allCards = $$('#work .story'), mobile = $('.mobile');
const names = {all:'Selected work',uk:'UK Experience',blockchain:'Blockchain Experience',story:'My story',insights:'Insights'};
const notes = {
  uk:'My MSc at Greenwich taught me to find patterns in data. I’ve since applied that thinking to delivery records, restaurant orders and customer messages.',
  blockchain:'I started by helping people discover Web3 products. Then I began studying what they did on-chain, from a wallet’s first purchase to its next decision.'
};
const projects = {
  all:allCards.map(keyOf),
  blockchain:['wallets','bridges','superteam','lab','founders','edenfi','model','alerts','migration','other'],
  uk:['dj','restaurant','flow','whatsapp','ecommerce','dissertation']
};
const projectNames = new Map(allCards.map(card=>[keyOf(card),card.getAttribute('aria-label')||$('#'+keyOf(card)).dataset.title]));
const initialMarket=/^\/uk\/?$/.test(location.pathname)?'uk':'blockchain';
let current='home', path=initialMarket, market=initialMarket;
history.scrollRestoration='manual';
function filter(value){
  path=value;
  const items=projects[value];
  filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===value));
  $('.path-note').hidden=true;
  $('.path-note').textContent=notes[value]||'';
  const grid=$('#work .gallery'), voices=$('.voice-pair',grid);
  grid.dataset.collection=value;
  const ordered=[...new Set(items.map(id=>{const c=allCards.find(x=>keyOf(x)===id);return c?.closest('.voice-pair')||c}).filter(Boolean))];
  ordered.forEach((c,i)=>c.style.order=i);
  const firstVoice=items.indexOf('founders');
  if(firstVoice>=0)voices.style.order=ordered.indexOf(voices);
  for(const card of allCards)card.hidden=!items.includes(keyOf(card));
  voices.hidden=!$('.story:not([hidden])',voices);
  $('#count').textContent=names[value]+', '+items.length+' projects shown.';
}
function save(){
  history.replaceState({...history.state,market,y:window.scrollY},'',location.href);
}
function show(route,options={}){
  mobile.open=false;
  if(!options.initial&&sequenceState!=='idle')finishSequence();
  recordings.forEach(a=>a.pause());
  let section=document.getElementById(route);
  if(!section?.classList.contains('view')) section=$('#home');
  current=section.id;
  const onHome=current==='home';
  if(route==='uk')market='uk';
  else if(route==='home'||route==='blockchain')market='blockchain';
  else if(history.state?.market)market=history.state.market;
  else if(section.classList.contains('project')&&section.dataset.path==='uk')market='uk';
  else if(section.classList.contains('project')&&section.dataset.path==='blockchain')market='blockchain';
  const collection=market;
  document.body.dataset.market=market;
  $$('[data-market]:not(body)').forEach(el=>el.hidden=el.dataset.market!==market);
  $$('.market-switch a').forEach(a=>a.dataset.lane===market?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('.brand').href=market==='uk'?'/uk':'/';
  $('#work-heading').textContent=market==='uk'?'Selected data & operations work':'Selected Web3 work';
  $('.offers-heading h2').textContent=market==='uk'?'Professional capabilities':'How I can help';
  $$('.head nav a[href="#services"]').forEach(a=>a.textContent=market==='uk'?'Capabilities':'Services');
  if(onHome)filter(collection);
  $$('.view').forEach(v=>v.hidden=v!==section);
  const src=history.state?.origin||section.dataset.path;
  if(src && section.classList.contains('project')){
    $$('.back',section).forEach(a=>{a.href='#'+(src==='all'?'work':src);$('span',a).textContent=names[src]||'Selected work'});
    const next=$('.more-stories .txt',section);
    if(next){
      const order=projects[src], index=order?.indexOf(current)??-1;
      if(!next.dataset.original){
        next.dataset.original=next.hash;
        next.dataset.caption=next.firstChild.textContent;
      }
      const id=index>=0?order[index+1]:null;
      next.parentElement.hidden=index>=0&&!id;
      next.href=id?'#'+id:next.dataset.original;
      next.firstChild.textContent=id?projectNames.get(id)+' ':next.dataset.caption;
    }
  }
  const title=onHome?(market==='uk'?'Data & Operations':'Web3 Research, Distribution & Engineering'):section.dataset.title;
  document.title=title+' · Olamilekan Alaga';
  $$('.head nav:not(.market-switch) a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(options.stay)return;
  $('#main').focus({preventScroll:true});
  if(typeof options.y==='number'){
    window.scrollTo(0,options.y);
    if(history.state?.focus){const elem=$('a[href="#'+history.state.focus+'"]',section);elem?.focus({preventScroll:true})}
  } else if(route==='services')$('#services').scrollIntoView();
  else if(route==='work')$('#work').scrollIntoView();
  else window.scrollTo(0,0);
}
function go(route,opts={}){
  save();
  let state={market:route==='uk'?'uk':(route==='home'||route==='blockchain')?'blockchain':market};
  if(opts.next && history.state?.origin){
    state.origin=history.state.origin;
    state.depth=(history.state.depth||1)+1;
  }else if(opts.fromCard || (current==='story'||current==='insights')&&document.getElementById(route)?.classList.contains('project')){
    state.origin=current==='home'?path:current;
    history.replaceState({...history.state,focus:route},'',location.href);
  }
  history.pushState(state,'','#'+route);
  show(route,opts);
}
filters.forEach(b=>b.onclick=()=>{
  const selected=b.dataset.filter;
  if(path!==selected)go(selected==='all'?'work':selected,{stay:true});
});

document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!e.target.closest('.mobile')||a)mobile.open=false;
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  if(a.hash==='#main'){$('#main').focus();return}
  if(a.classList.contains('back')&&history.state?.origin){history.go(-(history.state.depth||1));return}
  go(a.hash.slice(1),{fromCard:!!a.closest('.gallery, .marks'),next:!!a.closest('.more-stories')});
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobile.open){mobile.open=false;$('summary',mobile).focus()}});
addEventListener('popstate',e=>show(location.hash.slice(1)||(initialMarket==='uk'?'uk':'home'),{y:e.state?.y}));
function control(selector,fn){
 const buttons=$$(selector+' button');
 buttons.forEach((button,i)=>button.onclick=()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
   fn(i,button);
 });
}
const sequences={
 'whatsapp-demo':['A customer asks for the menu. The assistant shows the available items and their prices.','The customer selects two portions of jollof rice. The assistant asks whether they want pickup or delivery.','The customer confirms pickup. Staff receive one message with the two portions and the pickup details.'],
 journey:['The wallet buys while the token is still on the launch platform.','The token moves to a new trading pool. I compare the time of the purchase with this event.','The wallet sells at a profit in this example. I check its earlier trades to see whether the pattern repeats.'],
 'orders-demo':['Start with the materials and quantities on the purchase order.','Compare the delivery record with the order to spot missing materials.','Check the invoice against what was ordered and what actually arrived.']
};
for(const [selector,values] of Object.entries(sequences))if(selector!=='orders-demo')control('.'+selector,(i,b)=>$('.step',b.closest('.demo')).textContent=values[i]);
function plot(mode=0){
 $('#bars').innerHTML=[1712,978,527,222].map((n,i)=>'<div class="row"><span>'+[2,3,5,10][i]+'×</span><div><i style="width:'+n/1712*100+'%"></i></div><b>'+(mode?n.toLocaleString('en-GB'):(100*n/8403).toFixed(2)+'%')+'</b></div>').join('');
}
plot();control('.toggle',plot);
for(const gallery of $$('.showcase')){
  const tabs=$$('.screen-tabs button',gallery);
  const panels=$$('.screen-view',gallery);
  const descriptions=$$('.screen-note span',gallery);
  tabs.forEach((button,i)=>button.onclick=()=>{
    tabs.forEach((tab,j)=>{
      tab.setAttribute('aria-pressed',String(i===j));
      panels[j].hidden=descriptions[j].hidden=i!==j;
    });
  });
}
control('.orders-demo', (i,button)=>{
  $('.step',button.closest('.demo')).textContent=sequences['orders-demo'][i];
  $$('#flow .pipeline>div').forEach((node,j)=>node.classList.toggle('stage-current',i===j));
});
const viewer=$('dialog');
$$('.open-picture').forEach(b=>b.onclick=()=>{
 const image=$('img',b),target=$('img',viewer);
 target.src=image.src;target.alt=image.alt;
 viewer.showModal();
});
$('.close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
// Respect reduced motion and allow visitors to stop or restart both rows.
const rollControl=$('.roll-control'), logoArea=$('.community');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function setLogoMotion(on){
  logoArea.classList.toggle('paused',!on);
  const label=(on?'Pause':'Play')+' scrolling logos';
  rollControl.setAttribute('aria-label',label);
  rollControl.title=label;
}
setLogoMotion(!reducedMotion.matches);
reducedMotion.addEventListener('change',e=>setLogoMotion(!e.matches));
rollControl.onclick=()=>setLogoMotion(logoArea.classList.contains('paused'));
const recordings=$$('audio');
// One automatic sequence per tab visit. Later individual replays stay manual.
const sequence=[$('#clip-breshna'),$('#clip-edenfi')];
const sequenceCards=sequence.map(audio=>$('#work [data-clip="'+audio.id.slice(5)+'"]'));
const visibleRecordings=new Set();
const playback=$('.testimonial-playback');
const playbackToggle=$('[data-playback-toggle]',playback);
const playbackStop=$('[data-playback-stop]',playback);
const playedKey='portfolio-founder-sequence-played';
let sequenceState='idle', sequenceIndex=0, playAttempt=0;
try{if(sessionStorage.getItem(playedKey))sequenceState='done'}catch{/* Storage may be unavailable in private browsers. */}
function rememberSequence(){
  try{sessionStorage.setItem(playedKey,'1')}catch{/* Playback still works without storage. */}
}
function sequenceActive(){return !['idle','done'].includes(sequenceState)}
function sequenceInView(){
  return !document.hidden&&current==='home'&&path!=='uk'&&visibleRecordings.has(sequenceIndex);
}
function renderPlayback(){
  playback.hidden=!sequenceActive()||!sequenceInView()||sequenceState==='out-of-view';
  if(playback.hidden)return;
  const name=sequence[sequenceIndex].dataset.name;
  const blocked=sequenceState==='blocked';
  const text={
    loading:'Starting '+name+'…',
    playing:name+' · '+(sequenceIndex+1)+' of 2',
    paused:'Paused · '+name,
    blocked:sequenceIndex?'Continue with EdenFi':'Breshna, then EdenFi',
    failed:name+' could not load'
  }[sequenceState];
  $('p',playback).textContent=text;
  playbackToggle.textContent=['playing','loading'].includes(sequenceState)?'Pause':
    sequenceState==='failed'?'Retry':blocked?(sequenceIndex?'Play EdenFi':'Play both'):'Resume';
  playbackStop.textContent=blocked&&!sequenceIndex?'Not now':'Stop';
}
function finishSequence(){
  sequenceState='done';
  playAttempt++;
  renderPlayback();
}
function pauseSequence(){
  playAttempt++;
  sequenceState='paused';
  sequence[sequenceIndex].pause();
  renderPlayback();
}
function playSequence(index){
  sequenceIndex=index;
  sequenceState='loading';
  const attempt=++playAttempt, audio=sequence[index];
  for(const other of recordings)if(other!==audio)other.pause();
  if(audio.error)audio.load();
  if(audio.ended)audio.currentTime=0;
  renderPlayback();
  audio.play().then(()=>{
    if(attempt!==playAttempt)return;
    sequenceState='playing';
    rememberSequence();
    renderPlayback();
  }).catch(error=>{
    if(attempt!==playAttempt)return;
    sequenceState=error.name==='NotAllowedError'?'blocked':error.name==='AbortError'?'paused':'failed';
    renderPlayback();
  });
}
playbackToggle.onclick=()=>{
  if(['playing','loading'].includes(sequenceState))pauseSequence();
  else playSequence(sequenceIndex);
};
playbackStop.onclick=()=>{
  rememberSequence();
  finishSequence();
  recordings.forEach(audio=>audio.pause());
};
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
for(const audio of recordings){
 audio.loop=false;
 const key=audio.id.slice(5);
 const controls=$$('[data-clip="'+key+'"]');
 function sync(){
   const playing=!audio.paused;
   const elapsed=audio.currentTime||0;
   for(const control of controls){
     const button=$('button',control),range=$('input',control);
     button.classList.toggle('playing',playing);
     button.setAttribute('aria-label',(playing?'Pause ':'Play ')+audio.dataset.name+' founder testimonial');
     const inProgress=elapsed>0&&!audio.ended;
     control.classList.toggle('has-progress',playing||inProgress);
     $('.stamp',button).textContent=playing||inProgress?clock(elapsed)+' / 0:51':'0:51';
     range.hidden=!playing&&!inProgress;
     range.max=Number.isFinite(audio.duration)?audio.duration:51;
     range.value=elapsed;
     range.setAttribute('aria-valuetext',clock(elapsed)+' of 0:51');
   }
 }
 function error(){
    for(const c of controls) $('.audio-error',c).hidden=false;
 }
 for(const c of controls){
   $('button',c).onclick=()=>{
     if(sequenceActive()&&sequence[sequenceIndex]===audio){
       if(!audio.paused)pauseSequence();else playSequence(sequenceIndex);
       return;
     }
     finishSequence();
     if(!audio.paused){audio.pause();return}
     for(const other of recordings)if(other!==audio)other.pause();
     if(audio.error)audio.load();
     if(audio.ended)audio.currentTime=0;
     audio.play().then(rememberSequence).catch(e=>{if(e.name!=='AbortError')error()});
   };
   $('input',c).oninput=e=>{audio.currentTime=Number(e.target.value)};
 }
 for(const event of ['play','pause','timeupdate','ended','loadedmetadata'])audio.addEventListener(event,sync);
 audio.addEventListener('playing',()=>{for(const c of controls) $('.audio-error',c).hidden=true});
 audio.addEventListener('error',()=>{
   error();
   if(sequenceActive()&&sequence[sequenceIndex]===audio){
     sequenceState='failed';
     renderPlayback();
   }
 });
 // Enforce exclusivity even when playback is controlled by the browser.
 audio.addEventListener('play',()=>{
   for(const other of recordings)if(other!==audio)other.pause();
 });
 audio.addEventListener('pause',()=>{
   if(sequenceActive()&&sequence[sequenceIndex]===audio&&!audio.ended&&['loading','playing'].includes(sequenceState)){
     playAttempt++;
     sequenceState='paused';
     renderPlayback();
   }
 });
 audio.addEventListener('ended',()=>{
   if(!sequenceActive()||sequence[sequenceIndex]!==audio)return;
   if(sequenceIndex+1<sequence.length){
     sequenceIndex++;
     sequenceState='out-of-view';
     updateSequenceVisibility();
   }else finishSequence();
 });
}

show(location.hash.slice(1)||(initialMarket==='uk'?'uk':'home'),{y:history.state?.y,initial:true});
// Like an in-feed video: start only when the current card is at least half
// visible. Leaving the viewport pauses the queue, without undoing a manual pause.
function updateSequenceVisibility(){
  if(sequenceState==='done')return;
  if(!sequenceInView()){
    if(['loading','playing'].includes(sequenceState)){
      playAttempt++;
      sequenceState='out-of-view';
      sequence[sequenceIndex].pause();
    }
    renderPlayback();
    return;
  }
  if(['idle','out-of-view'].includes(sequenceState))playSequence(sequenceIndex);
  else renderPlayback();
}
const testimonialObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
    const index=sequenceCards.indexOf(entry.target);
    if(entry.isIntersecting&&entry.intersectionRatio>=0.5)visibleRecordings.add(index);
    else visibleRecordings.delete(index);
  }
  updateSequenceVisibility();
},{threshold:[0,0.5]});
sequenceCards.forEach(card=>testimonialObserver.observe(card));
document.addEventListener('visibilitychange',updateSequenceVisibility);
// Back/forward cache restores must not resume an unfinished sequence.
addEventListener('pagehide',()=>{
  finishSequence();
  recordings.forEach(audio=>audio.pause());
});

const oscreens={
home:['Hey 👋 I’m Ola’s automated assistant. How can I help?', ['👤  Chat with Ola','direct'],['📁  View Portfolio','folio'],['💼  Work with Ola','work'],['Frequently asked questions','faq']],
folio:['Explore Ola’s work',['Aladdin Research','#wallets'],['Data Science & Machine Learning','#model'],['Web3 Growth & Community','#other'],['FoundersLab','#lab'],['Software & Business Systems','#dj'],['Book a Call','book']],
direct:['I’ll pass the conversation to Ola. Share your name, the help you need and your preferred way to hear back.',['Contact Ola','#contact']],
work:['What would you like help with?',['Research and data analysis','data'],['Growth and partnerships','growth'],['Business automation','auto'],['Book a Call','book']],
data:['Tell me which users or wallets you want to understand, what data you have and what decision you need to make.',['Contact Ola','#contact']],
growth:['Which audience do you want to reach? Share the product, campaign goal and timing with Ola.',['Contact Ola','#contact']],
auto:['Which questions do customers ask most often? We can start with those and decide which conversations your team should take over.',['Contact Ola','#contact']],
book:['Choose an available time for a 30-minute call.',['Open Calendly','https://calendly.com/ola_crrypt/ola']],
faq:['What would you like to know?',['What services do you offer?','work'],['How long is a call?','book'],['Can I see examples?','folio'],['Can I get a custom quote?','direct']]};
function menuO(k,stack=[]){
const [msg,...actions]=oscreens[k], box=document.getElementById('oactions');
document.getElementById('omsg').textContent=msg;box.replaceChildren();
if(stack.length)actions.push(['← Back','back']);
for(const [label,dest] of actions){const item=document.createElement(dest.startsWith('#')||dest.startsWith('https:')?'a':'button');item.textContent=label;
if(item.tagName==='A'){item.href=dest;if(dest.startsWith('https:')){item.target='_blank';item.rel='noopener'}}
else item.onclick=()=>{dest==='back'?menuO(stack.at(-1),stack.slice(0,-1)):menuO(dest,[...stack,k]);box.firstChild.focus({preventScroll:true})};box.append(item)}}
menuO('home');

;(()=>{
const el=document.querySelector('.decision'), meals=el.querySelector('.meals'), names=['Rice and beans','Rice and meat'], money=x=>'₦'+x.toLocaleString('en-GB');
function reset(){
meals.innerHTML=[[60,1500,1200],[30,2500,1700]].map((a,j)=>'<section><strong>'+names[j]+'</strong>'+a.map((x,k)=>'<label>'+['Portions sold','Price (₦)','Cost per plate (₦)'][k]+'<input type="number" min="0" max="9999999" aria-label="'+names[j]+' '+['portions','price','cost'][k]+'" value="'+x+'"></label>').join('')+'<output></output></section>').join('');calc()}
function calc(){
let totals=[...meals.children].map(s=>{let [n,p,c]=[...s.querySelectorAll('input')].map(i=>i.validity.valid?i.valueAsNumber:NaN),x=n*(p-c);s.querySelector('output').textContent=isFinite(x)?money(x)+' before fixed costs':'Enter whole numbers of 0 or more';return x});
const [a,b]=totals;el.querySelector('.verdict').textContent=!isFinite(a+b)?'':a===b?'Both combinations contribute equally.':names[a>b?0:1]+' contributes '+money(Math.abs(a-b))+' more.'}
el.querySelector('button').onclick=reset;meals.oninput=calc;reset()})();
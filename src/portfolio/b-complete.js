const routes={story:'/story',work:'/work',blockchain:'/work',uk:'/web2',services:'/services',about:'/about',contact:'/contact',insights:'/insights',bridges:'/case-studies/bridges',superteam:'/case-studies/superteam',founders:'/case-studies/founders',edenfi:'/case-studies/edenfi',wallets:'/case-studies/wallets',model:'/case-studies/model',alerts:'/case-studies/alerts',lab:'/case-studies/lab',dj:'/case-studies/dj',restaurant:'/case-studies/restaurant',whatsapp:'/case-studies/whatsapp',flow:'/case-studies/flow',dissertation:'/case-studies/dissertation',ecommerce:'/case-studies/ecommerce',migration:'/case-studies/migration',footprints:'/case-studies/footprints',loop:'/case-studies/loop',labels:'/case-studies/labels',other:'/case-studies/other'};
function legacyHash(){const id=location.hash.slice(1);if(id&&routes[id]&&!document.getElementById(id))location.replace(routes[id]);}
legacyHash();window.addEventListener('hashchange',legacyHash);
const players=[...document.querySelectorAll('[data-testimonial]')];
for(const player of players){
 const audio=player.querySelector('audio'), button=player.querySelector('[data-play-audio]'), status=player.querySelector('[data-audio-status]'), icon=button.querySelector('span'), original=button.getAttribute('aria-label');
 function refresh(){icon.textContent=audio.paused?'▶︎':'❚❚';button.setAttribute('aria-label',original.replace(/^Play/,audio.paused?'Play':'Pause'));status.textContent=audio.currentTime?Math.floor(audio.currentTime)+'s':'';}
 button.addEventListener('click',async()=>{if(!audio.paused){audio.pause();return;}for(const p of players)if(p!==player)p.querySelector('audio').pause();try{await audio.play()}catch{status.textContent='Tap to retry'}});
 for(const event of ['play','pause','timeupdate','ended'])audio.addEventListener(event,refresh);
 audio.addEventListener('error',()=>status.textContent='Open original video');
}
const videos=[...document.querySelectorAll('video')];
for(const video of videos){
 video.addEventListener('play',()=>{for(const other of videos)if(other!==video)other.pause();for(const p of players)p.querySelector('audio').pause()});
 video.addEventListener('error',()=>{const status=video.parentElement.querySelector('[data-video-status]');if(status)status.textContent='Playback unavailable. Open the original recording below.'});
}
for(const p of players)p.querySelector('audio').addEventListener('play',()=>videos.forEach(v=>v.pause()));

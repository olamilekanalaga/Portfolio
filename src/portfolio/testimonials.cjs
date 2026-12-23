const { escape: e, paragraph: p, link, eyebrow, cta } = require('./components.cjs');
const waveforms = require('./testimonial-waveforms.json');

// Recordings supplied by Olamilekan for publication. Keep the audio, captions,
// role and programme-level evidence separate; see docs/founder-testimonials.md.
const testimonials = [
  {
    id: 'edenfi', name: 'EdenFi', colour: 'sage', logo: '/assets/logos/edenfi.jpg',
    role: 'Community Growth & Distribution',
    description: 'Supported EdenFi’s market awareness in Nigeria through community engagement and network-led distribution.',
    quote: 'That day changed the trajectory of EdenFi.',
    duration: 51, audio: '/assets/testimonials/edenfi.mp3',
    video: '/assets/testimonials/edenfi-original.mp4',
    captions: [
      'Honestly, that day changed the trajectory of EdenFi. On a serious note, because… What happened that day? By you connecting me with Ola, you connected me with someone that had serious influence and motion in Nigeria.',
      'Whereas before, EdenFi was a concept, and we were struggling with connecting with people in Africa because I hadn’t had that experience and exposure to have lived there before, right?',
      'So actually, by connecting with Ola, till now people reach out to me saying they know about EdenFi because of Ola.',
      'And that just shows the importance of, like Ola was saying, relationships and networks. It’s one thing to have a product, but distribution and networks always beats having a good product. And that’s what that connection with Ola has shown me.',
    ],
  },
  {
    id: 'breshna', name: 'Breshna', colour: 'lavender', logo: '/assets/logos/breshna.jpeg',
    role: 'Creator Acquisition & Referral Growth',
    description: 'Supported creator-led user acquisition and referral campaigns.',
    quote: 'Within the Nigerian community, Ola was our first ambassador, and he just opened the floodgates.',
    duration: 51, audio: '/assets/testimonials/breshna.mp3',
    video: '/assets/testimonials/breshna-original.mp4',
    captions: [
      'So guys, Ola over here is like that, that person zero who has just been amazingly responsible for just the kind of amazing, amazing growth that we’ve seen in 2023. He has just mobilized this insane community.',
      'So many of you have come to my DM saying, “Hey, Ola brought us here.” “Ola’s the reason we learned about Breshna.” Within the Nigerian community, Ola was our first ambassador, and he just opened the floodgates.',
      'Officially, as of today, we have crossed 10,000 registered users on Breshna. We used to have US, Saudi and Pakistan as our top three countries, and Nigeria is quickly, quickly growing to be one of those, to join the top three countries.',
    ],
  },
];
const routeFor = t => '/testimonials/' + t.id;

function compactWaveform(t) {
  const bars = waveforms[t.id].map((height, i) => `<rect x="${i * 5 + 1}" y="${(32 - height) / 2}" width="3" height="${height}" rx="1.5"/>`).join('');
  const clip = `waveform-${t.id}-clip`;
  return `<span class="home-audio-waveform" data-waveform hidden><svg viewBox="0 0 180 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><clipPath id="${clip}"><rect width="0" height="32" data-waveform-clip/></clipPath></defs><g class="waveform-unplayed">${bars}</g><g class="waveform-played" clip-path="url(#${clip})">${bars}</g></svg><input class="home-audio-progress" type="range" min="0" max="${t.duration}" step="1" value="0" aria-label="Seek ${e(t.name)} recording" aria-valuetext="0 seconds of ${t.duration} seconds" data-audio-progress></span>`;
}

function compactFounderTestimonials() {
  const summaries = {
    edenfi: 'Community-led awareness and distribution in Nigeria.',
    breshna: 'Creator-led user acquisition and referral campaigns.',
  };
  return testimonials.map(t => `<article class="panel ${t.colour} home-opening-card home-founder" id="home-${t.id}" aria-labelledby="home-${t.id}-title" data-audio-player data-project="${e(t.name)}">
    <div class="home-opening-card-heading"><h2 id="home-${t.id}-title"><a href="${routeFor(t)}"><img class="home-project-logo" src="${t.logo}" alt="" width="24" height="24">${e(t.name)}</a></h2>${eyebrow('Founder testimonial')}</div>
    ${p(t.role, 'home-founder-role')}${p(summaries[t.id], 'home-founder-description')}
    <div class="home-audio-row"><a class="button home-audio-fallback" href="${routeFor(t)}" data-audio-fallback>Listen to founder</a><button class="button home-audio-play" type="button" aria-label="Play ${e(t.name)} founder testimonial" data-audio-play hidden><svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 2 13 8 4 14Z" data-audio-icon/></svg><span data-audio-label>Listen</span></button>${compactWaveform(t)}<span class="home-audio-duration" aria-label="${t.duration} seconds">0:${t.duration}</span></div>
    <audio preload="none" src="${t.audio}" aria-label="${e(t.name)} founder testimonial" hidden></audio><p class="home-audio-status" role="status" aria-live="polite" data-audio-status></p>
  </article>`).join('');
}

function testimonialCard(t, { detail = false } = {}) {
  const label = e(t.name + ' founder testimonial');
  const heading = detail ? 2 : 4;
  return `<article class="panel testimonial-card${detail ? ' testimonial-card--detail' : ''}" id="testimonial-${t.id}" aria-labelledby="testimonial-title-${t.id}">
    ${t.video ? `<div class="testimonial-video" data-video-player data-project="${e(t.name)}">
      <video controls playsinline preload="none" width="1080" height="1350" poster="/assets/testimonials/${t.id}-poster.jpg" aria-label="${label}" src="${t.video}" tabindex="0"><track kind="captions" label="English" srclang="en" src="/assets/testimonials/${t.id}.vtt">Your browser does not support video playback.</video>
      <div class="testimonial-video-toolbar"><button class="testimonial-play" type="button" aria-label="Play ${label}" data-play hidden><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path data-play-icon fill="currentColor" d="M4 2 13 8 4 14Z"/></svg><span data-play-label>Play recording</span></button><span class="testimonial-duration">0:51 · Captioned video</span></div>
      <p class="testimonial-playback-status" role="status" aria-live="polite" data-status></p>
    </div>` : ''}
    <div class="testimonial-copy ${t.colour}">
      <header class="testimonial-heading"><div><h${heading} id="testimonial-title-${t.id}">${detail ? e(t.name) : `<a href="${routeFor(t)}">${e(t.name)}</a>`}</h${heading}>${p(t.role, 'testimonial-role')}</div></header>
      ${p(t.description, 'testimonial-description')}
      ${detail ? p('Founder feedback about my contribution. Any campaign figures mentioned in the recording are the speaker’s account, not independently verified results or results attributable to me alone.', 'evidence-note') + (t.id === 'breshna' ? link('See campaign figures and evidence notes →', '/work#breshna') : '') : ''}
    </div>
  </article>`.replace(/^[ \t]+$/gm, '');
}

function founderTestimonials() {
  return `<section class="founder-testimonials" id="founder-testimonials" aria-labelledby="founder-testimonials-title">${eyebrow('COMMUNITY GROWTH')}<h3 id="founder-testimonials-title">Founder Testimonials</h3>${p('Watch founders describe the work in their own words.')}<div class="testimonial-grid">${testimonials.map(t => testimonialCard(t)).join('')}</div></section>`;
}

function testimonialPage(t) {
  const other = testimonials.find(item => item.id !== t.id);
  return `<section class="testimonial-detail" aria-labelledby="page-title">${eyebrow('COMMUNITY GROWTH · OLAMILEKAN ALAGA')}<h1 id="page-title">${e(t.name)} founder testimonial</h1>${testimonialCard(t, { detail: true })}<nav class="testimonial-navigation" aria-label="Testimonial navigation">${link('← All founder testimonials', '/work#founder-testimonials')}${link('Watch ' + other.name + ' →', routeFor(other))}</nav></section>` + cta('Let’s help your product reach people.', 'Discuss community growth, creator campaigns or distribution for your product.', 'Start a conversation', t.colour);
}
const testimonialPages = Object.fromEntries(testimonials.map(t => ['testimonials/' + t.id, () => testimonialPage(t)]));
module.exports = { testimonials, routeFor, testimonialCard, founderTestimonials, testimonialPages, compactFounderTestimonials };

const { escape: e, paragraph: p, link, eyebrow, cta } = require('./components.cjs');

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

function testimonialCard(t, { detail = false } = {}) {
  const label = e(t.name + ' founder testimonial');
  const heading = detail ? 2 : 4;
  return `<article class="panel testimonial-card ${t.colour}" id="testimonial-${t.id}" aria-labelledby="testimonial-title-${t.id}">
    <header class="testimonial-heading"><img class="project-logo" src="${t.logo}" alt="${e(t.name)} logo" width="52" height="52"><div><h${heading} id="testimonial-title-${t.id}">${e(t.name)}</h${heading}>${p(t.role, 'testimonial-role')}</div></header>
    ${p(t.description, 'testimonial-description')}
    ${t.quote ? `<blockquote class="testimonial-quote"><p>“${e(t.quote)}”</p><cite>${e(t.name)} founder</cite></blockquote>` : ''}
    ${t.audio ? `<div class="testimonial-player" data-audio-player data-project="${e(t.name)}">
      <p class="testimonial-recording-label">Founder recording · <span data-duration>${t.duration} seconds</span></p>
      <audio controls preload="none" aria-label="${label}" src="${t.audio}">Your browser does not support audio playback.</audio>
      <div class="testimonial-controls" hidden>
        <button class="testimonial-play" type="button" aria-label="Play ${label}" data-play><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path data-play-icon fill="currentColor" d="M4 2 13 8 4 14Z"/></svg><span data-play-label>Play</span></button>
        <div class="testimonial-progress"><label class="audio-sr-only" for="seek-${t.id}">Seek ${label}</label><input id="seek-${t.id}" data-seek type="range" min="0" max="${t.duration}" value="0" step="0.1" aria-valuetext="0:00 of 0:51" disabled><div class="testimonial-time" aria-hidden="true"><span data-elapsed>0:00</span><span data-total>0:51</span></div></div>
      </div>
      <p class="testimonial-playback-status" role="status" aria-live="polite" data-status></p>
      <a class="text-link recording-file" href="${t.audio}">Open audio file →</a>
    </div>` : p('Founder recording to follow.', 'evidence-note')}
    ${t.captions ? `<details class="testimonial-captions"><summary>Read recording captions</summary><div>${p('Text from the supplied recording. Statements and figures are the founder’s account at the time of recording.', 'evidence-note')}${t.captions.map(text => p(text)).join('')}</div></details>` : ''}
    <div class="testimonial-actions">${detail ? `<button type="button" class="text-link testimonial-share" data-share="${routeFor(t)}" hidden>Share testimonial →</button><p class="testimonial-share-status" role="status"></p>` : link('Open & share testimonial →', routeFor(t))}${t.video ? link('Watch the captioned recording →', t.video) : ''}</div>
    ${detail ? p('Founder feedback about my contribution. Any campaign figures mentioned in the recording are the speaker’s account, not independently verified results or results attributable to me alone.', 'evidence-note') + (t.id === 'breshna' ? link('See campaign figures and evidence notes →', '/work#breshna') : '') : ''}
  </article>`.replace(/^[ \t]+$/gm, '');
}

function founderTestimonials() {
  return `<section class="founder-testimonials" id="founder-testimonials" aria-labelledby="founder-testimonials-title">${eyebrow('COMMUNITY GROWTH')}<h3 id="founder-testimonials-title">Founder Testimonials</h3>${p('Hear founders describe the work in their own words.')}<div class="testimonial-grid">${testimonials.map(t => testimonialCard(t)).join('')}</div></section>`;
}

function testimonialPage(t) {
  const other = testimonials.find(item => item.id !== t.id);
  return `<section class="testimonial-detail" aria-labelledby="page-title">${eyebrow('COMMUNITY GROWTH · OLAMILEKAN ALAGA')}<h1 id="page-title">${e(t.name)} founder testimonial</h1>${testimonialCard(t, { detail: true })}<nav class="testimonial-navigation" aria-label="Testimonial navigation">${link('← All founder testimonials', '/work#founder-testimonials')}${link('Listen to ' + other.name + ' →', routeFor(other))}</nav></section>` + cta('Let’s help your product reach people.', 'Discuss community growth, creator campaigns or distribution for your product.', 'Start a conversation', t.colour);
}
const testimonialPages = Object.fromEntries(testimonials.map(t => ['testimonials/' + t.id, () => testimonialPage(t)]));
module.exports = { testimonials, routeFor, testimonialCard, founderTestimonials, testimonialPages };

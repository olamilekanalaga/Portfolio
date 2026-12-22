(() => {
  'use strict';
  // Native controls remain available; starting either recording pauses the other.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLMediaElement)) return;
    document.querySelectorAll('audio, video').forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, true);
  document.querySelectorAll('[data-video-player]').forEach(player => {
    const video = player.querySelector('video');
    const play = player.querySelector('[data-play]');
    const status = player.querySelector('[data-status]');
    const update = () => {
      const playing = !video.paused && !video.ended;
      play.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${player.dataset.project} founder testimonial`);
      player.querySelector('[data-play-label]').textContent = playing ? 'Pause recording' : 'Play recording';
      player.querySelector('[data-play-icon]').setAttribute('d', playing ? 'M3 2H6V14H3ZM10 2H13V14H10Z' : 'M4 2 13 8 4 14Z');
    };
    play.addEventListener('click', async () => {
      if (!video.paused) { video.pause(); return; }
      status.textContent = 'Loading recording…';
      try {
        if (video.error) video.load();
        await video.play();
        status.textContent = '';
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Playback could not start. Try again or open the original video below.';
      }
      update();
    });
    ['play', 'pause', 'ended'].forEach(event => video.addEventListener(event, update));
    video.addEventListener('play', () => { video.controls = true; });
    video.addEventListener('click', () => { if (!video.controls) play.click(); });
    video.addEventListener('waiting', () => { status.textContent = 'Loading recording…'; });
    video.addEventListener('playing', () => { status.textContent = ''; });
    video.addEventListener('pause', () => { if (!video.error) status.textContent = ''; });
    video.addEventListener('error', () => { status.textContent = 'This recording could not load. Try again or open the original video below.'; });
    play.hidden = false;
    // Show the original poster without a native-control overlay until playback.
    // With JavaScript disabled, the HTML's native controls remain available.
    video.controls = false;
    update();
  });
  document.querySelectorAll('[data-share]').forEach(button => {
    const status = button.nextElementSibling;
    button.hidden = false;
    button.addEventListener('click', async () => {
      const url = new URL(button.dataset.share, 'https://olamilekanalaga.co.uk').href;
      try {
        if (navigator.share) await navigator.share({ title: document.title, url });
        else if (navigator.clipboard) { await navigator.clipboard.writeText(url); status.textContent = 'Link copied.'; }
        else status.textContent = `Copy this link: ${url}`;
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = `Copy this link: ${url}`;
      }
    });
  });
})();

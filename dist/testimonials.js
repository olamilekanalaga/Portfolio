(() => {
  'use strict';
  const time = value => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}`;
  // Capture native media events too, so the rule holds with native controls.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLMediaElement)) return;
    document.querySelectorAll('audio, video').forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, true);
  document.querySelectorAll('[data-audio-player]').forEach(player => {
    const audio = player.querySelector('audio');
    const controls = player.querySelector('.testimonial-controls');
    const play = player.querySelector('[data-play]');
    const seek = player.querySelector('[data-seek]');
    const status = player.querySelector('[data-status]');
    const initialDuration = Number(seek.max);
    const update = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : initialDuration;
      seek.max = duration;
      seek.value = audio.currentTime;
      seek.disabled = !Number.isFinite(audio.duration);
      seek.setAttribute('aria-valuetext', `${time(audio.currentTime)} of ${time(duration)}`);
      player.querySelector('[data-elapsed]').textContent = time(audio.currentTime);
      player.querySelector('[data-total]').textContent = time(duration);
      player.querySelector('[data-duration]').textContent = `${Math.round(duration)} seconds`;
      const playing = !audio.paused && !audio.ended;
      play.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${player.dataset.project} founder testimonial`);
      player.querySelector('[data-play-label]').textContent = playing ? 'Pause' : 'Play';
      player.querySelector('[data-play-icon]').setAttribute('d', playing ? 'M3 2H6V14H3ZM10 2H13V14H10Z' : 'M4 2 13 8 4 14Z');
    };
    play.addEventListener('click', async () => {
      if (!audio.paused) { audio.pause(); return; }
      status.textContent = 'Loading recording…';
      try {
        if (audio.error) audio.load();
        await audio.play();
        status.textContent = '';
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Playback could not start. Try again or open the audio file below.';
      }
      update();
    });
    seek.addEventListener('input', () => {
      if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
      update();
    });
    ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, update));
    audio.addEventListener('waiting', () => { status.textContent = 'Loading recording…'; });
    audio.addEventListener('playing', () => { status.textContent = ''; });
    audio.addEventListener('pause', () => { if (!audio.error) status.textContent = ''; });
    audio.addEventListener('error', () => { status.textContent = 'This recording could not load. Try again or open the audio file below.'; });
    // Only replace the native controls after the enhancement is ready.
    audio.controls = false;
    audio.hidden = true;
    controls.hidden = false;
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

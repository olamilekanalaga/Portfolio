(() => {
  'use strict';
  // Native controls remain available; starting either recording pauses the other.
  document.addEventListener('play', event => {
    if (!(event.target instanceof HTMLMediaElement)) return;
    document.querySelectorAll('audio, video').forEach(media => {
      if (media !== event.target) media.pause();
    });
  }, true);
  document.querySelectorAll('[data-audio-player]').forEach(player => {
    const audio = player.querySelector('audio');
    const play = player.querySelector('[data-audio-play]');
    const progress = player.querySelector('[data-audio-progress]');
    const waveform = player.querySelector('[data-waveform]');
    const waveformClip = player.querySelector('[data-waveform-clip]');
    const status = player.querySelector('[data-audio-status]');
    const update = () => {
      const playing = !audio.paused && !audio.ended;
      play.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${player.dataset.project} founder testimonial`);
      player.querySelector('[data-audio-label]').textContent = playing ? 'Pause' : 'Listen';
      player.querySelector('[data-audio-icon]').setAttribute('d', playing ? 'M3 2H6V14H3ZM10 2H13V14H10Z' : 'M4 2 13 8 4 14Z');
      progress.value = audio.currentTime;
      waveformClip.setAttribute('width', String(180 * Math.min(1, audio.currentTime / Number(progress.max))));
      progress.setAttribute('aria-valuetext', `${Math.floor(audio.currentTime)} seconds of ${Math.round(Number(progress.max))} seconds`);
    };
    play.addEventListener('click', async () => {
      if (!audio.paused) { audio.pause(); return; }
      status.textContent = 'Loading recording…';
      try {
        if (audio.error) audio.load();
        await audio.play();
        status.textContent = '';
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Could not play. Try Listen again or open the project recording above.';
      }
      update();
    });
    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration)) progress.max = audio.duration;
      progress.disabled = false;
      update();
    });
    progress.addEventListener('input', () => { audio.currentTime = Number(progress.value); update(); });
    ['play', 'pause', 'ended', 'timeupdate', 'seeked'].forEach(event => audio.addEventListener(event, update));
    audio.addEventListener('waiting', () => { status.textContent = 'Loading recording…'; });
    audio.addEventListener('playing', () => { status.textContent = ''; });
    audio.addEventListener('pause', () => { if (!audio.error) status.textContent = ''; });
    audio.addEventListener('error', () => { status.textContent = 'Could not load. Try Listen again or open the project recording above.'; });
    window.addEventListener('pagehide', () => audio.pause());
    progress.disabled = true;
    waveform.hidden = false;
    play.hidden = false;
    player.querySelector('[data-audio-fallback]').hidden = true;
    update();
  });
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
        if (error.name !== 'AbortError') status.textContent = 'Playback could not start. Press Play recording to try again.';
      }
      update();
    });
    ['play', 'pause', 'ended'].forEach(event => video.addEventListener(event, update));
    video.addEventListener('play', () => { video.controls = true; });
    video.addEventListener('click', () => { if (!video.controls) play.click(); });
    video.addEventListener('waiting', () => { status.textContent = 'Loading recording…'; });
    video.addEventListener('playing', () => { status.textContent = ''; });
    video.addEventListener('pause', () => { if (!video.error) status.textContent = ''; });
    video.addEventListener('error', () => { status.textContent = 'This recording could not load. Press Play recording to try again.'; });
    play.hidden = false;
    // Show the original poster without a native-control overlay until playback.
    // With JavaScript disabled, the HTML's native controls remain available.
    video.controls = false;
    update();
  });
})();

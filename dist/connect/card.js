(() => {
  const source = ['nfc', 'qr'].includes(new URLSearchParams(location.search).get('source')) ? new URLSearchParams(location.search).get('source') : 'other';
  let storageReady = false;
  const privateMode = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const pending = [];
  const send = event => {
    if (privateMode) return;
    if (!storageReady) { pending.push(event); return; }
    const blob = new Blob([JSON.stringify({ event, source })], { type: 'application/json' });
    if (!navigator.sendBeacon?.('/api/connect?action=event', blob)) fetch('/api/connect?action=event', { method: 'POST', body: blob, keepalive: true }).catch(() => {});
  };
  document.querySelectorAll('[data-event]').forEach(link => link.addEventListener('click', event => {
    if (link.getAttribute('aria-disabled') === 'true') { event.preventDefault(); return; }
    send(link.dataset.event);
  }));
  send('visit');
  fetch('/api/connect?action=profile', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('Profile unavailable'); return r.json(); }).then(({ profile, storageReady: ready }) => {
    for (const key of ['name', 'title', 'qualification', 'bio']) document.getElementById('profile-' + key).textContent = profile[key];
    const photo = document.getElementById('profile-photo');
    photo.src = profile.photo; photo.alt = profile.name;
    document.title = `Connect with ${profile.name} | ${profile.title}`;
    const destinations = { ...profile, contact: '/api/connect?action=vcard', meeting: profile.meeting || `mailto:${profile.email}?subject=Meeting%20request` };
    for (const key of ['portfolio', 'linkedin', 'x', 'telegram', 'cv', 'contact', 'meeting']) {
      const link = document.querySelector(`[data-event="${key}"]`);
      const target = destinations[key];
      if (!target) { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); link.querySelector('small').hidden = false; }
      else { link.href = target; link.removeAttribute('aria-disabled'); link.querySelector('small').hidden = true; }
    }
    document.getElementById('meeting-note').hidden = Boolean(profile.meeting);
    storageReady = ready;
    if (storageReady) pending.splice(0).forEach(send);
  }).catch(() => { /* The statically rendered card and approved downloads remain usable. */ });
})();

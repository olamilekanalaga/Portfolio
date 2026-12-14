(() => {
  let current, revision;
  const $ = id => document.getElementById(id);
  const status = message => { $('admin-status').textContent = message; };
  async function api(action, data) {
    const response = await fetch('/api/connect?action=' + action, { method: data ? 'POST' : 'GET', headers: data ? { 'Content-Type': 'application/json' } : {}, body: data ? JSON.stringify(data) : undefined, cache: 'no-store' });
    const value = await response.json();
    if (!response.ok) { const error = new Error(value.error || 'Request failed.'); error.status = response.status; throw error; }
    return value;
  }
  function node(tag, text, className) { const element = document.createElement(tag); if (text !== undefined) element.textContent = text; if (className) element.className = className; return element; }
  function list(id, values, labels) {
    $(id).replaceChildren(...Object.entries(values).map(([key, value]) => { const row = node('div'); row.append(node('dt', labels[key] || key), node('dd', Number(value).toLocaleString())); return row; }));
  }
  function stats(data) {
    const names = { all: 'All-time visits', today: 'Today', week: 'This week · Mon–Sun', month: 'This month' };
    $('visit-stats').replaceChildren(...Object.entries(data.totals).map(([key, value]) => { const item = node('dl', undefined, 'stat'); item.append(node('dt', names[key]), node('dd', value.toLocaleString())); return item; }));
    list('click-stats', data.clicks, { portfolio: 'Portfolio', linkedin: 'LinkedIn', x: 'X / Twitter', telegram: 'Telegram', cv: 'CV downloads initiated', contact: 'Contact saves initiated', meeting: 'Meeting booking clicks' });
    list('source-stats', data.sources, { nfc: 'NFC', qr: 'QR code', other: 'Other / direct' });
    $('daily-stats').replaceChildren(...data.days.map(([day, count]) => { const row = node('tr'); row.append(node('th', day), node('td', count.toLocaleString())); row.firstChild.scope = 'row'; return row; }));
    if (!data.days.length) { const row = node('tr'); const cell = node('td', 'No visits recorded yet.'); cell.colSpan = 2; row.append(cell); $('daily-stats').append(row); }
  }
  async function load(populate = true) {
    const data = await api('dashboard');
    $('owner-content').hidden = false; $('login-section').hidden = true; $('logout').hidden = false;
    if (populate) { current = data.profile; revision = data.revision; for (const [key, value] of Object.entries(current)) $(key).value = value; $('photo-preview').src = current.photo; }
    stats(data.analytics);
  }
  $('login-form').addEventListener('submit', async event => {
    event.preventDefault(); const button = event.submitter; button.disabled = true; status('Signing in…');
    try { await api('login', { password: $('password').value }); $('password').value = ''; await load(); status('Signed in. Your analytics are private.'); } catch (error) { status(error.message); } finally { button.disabled = false; }
  });
  $('logout').addEventListener('click', async () => {
    try { await api('logout', {}); location.reload(); } catch { status('Sign-out failed. Please try again.'); }
  });
  $('refresh-stats').addEventListener('click', async () => { try { await load(false); status('Counts refreshed. Your unsaved edits are unchanged.'); } catch (error) { status(error.message); } });
  $('profile-form').addEventListener('submit', async event => {
    event.preventDefault(); $('save-profile').disabled = true;
    try { const profile = Object.fromEntries(new FormData(event.currentTarget)); const result = await api('settings', { profile, revision }); current = result.profile; revision = result.revision; status('Your card is updated. Its NFC and QR addresses have not changed.'); } catch (error) { status(error.message); } finally { $('save-profile').disabled = false; }
  });
  for (const kind of ['photo', 'cv']) $(kind + '-upload').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    if (file.size > 2 * 1024 * 1024) { status('Choose a file smaller than 2 MB.'); event.target.value = ''; return; }
    $('save-profile').disabled = true; status('Uploading…');
    try {
      const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(',')[1]); reader.onerror = reject; reader.readAsDataURL(file); });
      const result = await api('upload', { kind, data }); $(kind).value = result.url;
      if (kind === 'photo') $('photo-preview').src = result.url;
      status('File uploaded. Save card changes to publish it.');
    } catch (error) { status(error.message); } finally { $('save-profile').disabled = false; event.target.value = ''; }
  });
  load().catch(error => { if (error.status !== 401) status(error.message); });
})();

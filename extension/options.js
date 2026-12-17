const input = document.getElementById('o');
chrome.storage.sync.get('origin').then(({ origin }) => (input.value = origin || ''));
input.addEventListener('change', async () => {
  const v = input.value.trim();
  const ok = v === '' || /^https?:\/\/(geo\.atiqisrak\.space|localhost(:\d+)?)\/?$/.test(v);
  if (!ok) {
    document.getElementById('s').textContent = 'Only geo.atiqisrak.space or localhost is allowed.';
    return;
  }
  if (/^http:\/\/localhost/.test(v)) {
    // localhost access is optional: ask for it only when the user opts in (this runs in a user gesture).
    const granted = await chrome.permissions.request({ origins: ['http://localhost/*'] });
    if (!granted) {
      document.getElementById('s').textContent = 'Permission for localhost was not granted.';
      return;
    }
  }
  if (v) await chrome.storage.sync.set({ origin: v });
  else await chrome.storage.sync.remove('origin');
  document.getElementById('s').textContent = 'Saved.';
});

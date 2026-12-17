const input = document.getElementById('o');
chrome.storage.sync.get('origin').then(({ origin }) => (input.value = origin || ''));
input.addEventListener('change', async () => {
  const v = input.value.trim();
  const ok = v === '' || /^https?:\/\/(geo\.atiqisrak\.space|localhost(:\d+)?)\/?$/.test(v);
  if (!ok) {
    document.getElementById('s').textContent = 'Only geo.atiqisrak.space or localhost is allowed.';
    return;
  }
  if (v) await chrome.storage.sync.set({ origin: v });
  else await chrome.storage.sync.remove('origin');
  document.getElementById('s').textContent = 'Saved.';
});

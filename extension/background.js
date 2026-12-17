// Click the toolbar button: read the current page (and its same-origin robots.txt / llms.txt),
// open geo-audit and hand the data to that tab. No server is involved.
const DEFAULT_ORIGIN = 'https://geo.atiqisrak.space';

// Runs inside the audited page. Self-contained: it is serialised by executeScript.
async function collect() {
  const d = document.documentElement.cloneNode(true);
  d.querySelectorAll(
    'script:not([type="application/ld+json"]),style,svg,noscript,iframe,template,link[rel="stylesheet"]',
  ).forEach((n) => n.remove());
  const get = (p) =>
    fetch(location.origin + p)
      .then((r) => (r.ok && !/html/i.test(r.headers.get('content-type') || '') ? r.text() : ''))
      .catch(() => '');
  const [robots, llms] = await Promise.all([get('/robots.txt'), get('/llms.txt')]);
  return { type: 'geo-audit:page', v: 1, html: '<!doctype html>' + d.outerHTML, url: location.href, robots, llms };
}

// Runs inside the geo-audit tab: re-sends until the app acknowledges, then stops.
function deliver(msg) {
  return new Promise((resolve) => {
    let done = false;
    addEventListener('message', (e) => {
      if (e.source === window && e.data === 'geo-audit:ack') done = true;
    });
    const t = setInterval(() => {
      if (done) {
        clearInterval(t);
        resolve(true);
      } else window.postMessage(msg, location.origin);
    }, 300);
    setTimeout(() => {
      clearInterval(t);
      resolve(done);
    }, 10000);
  });
}

function whenLoaded(tabId) {
  return new Promise((resolve) => {
    const on = (id, info) => {
      if (id === tabId && info.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(on);
        resolve();
      }
    };
    chrome.tabs.onUpdated.addListener(on);
    setTimeout(resolve, 15000);
  });
}

async function audit(tab) {
  if (!tab || !tab.id || !/^https?:/i.test(tab.url || '')) return;
  const { origin = DEFAULT_ORIGIN } = await chrome.storage.sync.get('origin');
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: collect });
  const app = await chrome.tabs.create({ url: origin.replace(/\/$/, '') + '/audit/#from=extension' });
  await whenLoaded(app.id);
  await chrome.scripting.executeScript({ target: { tabId: app.id }, func: deliver, args: [result] });
}

chrome.action.onClicked.addListener((tab) => {
  audit(tab).catch((err) => console.error('geo-audit extension:', err));
});

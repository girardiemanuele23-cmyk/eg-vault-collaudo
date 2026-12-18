// EG Vault Collaudo: l'app si apre anche senza rete (i dati li gestisce Firebase, anche offline)
const CACHE = 'egvc-6.0.0-mxsmjlj0';
const FILE = ['./', 'index.html', 'app.js', 'style.css', 'manifest.webmanifest', 'icona-192.png', 'icona-512.png', 'icona-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase: mai dalla cache
  // prima la rete (così arrivano gli aggiornamenti), se manca la rete la copia salvata
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

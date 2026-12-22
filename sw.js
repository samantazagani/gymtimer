/* Service worker: l'app funziona offline dopo la prima apertura.
   Strategia: risponde subito dalla cache e aggiorna in background (stale-while-revalidate).
   Quando pubblichi una nuova versione, incrementa CACHE. */
const CACHE = 'semmytimer-v23';
const ASSETS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'massimali.js',
  'circuiti.js',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));   // 'reload': mai dalla cache HTTP (GitHub Pages la tiene 10 minuti)
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(e.request, { cache: 'no-cache' })       // controlla sempre se il file è cambiato
        .then((res) => {
          if (res && res.ok && new URL(e.request.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

const ONEK = 'feza-piyano-';
const CACHE = ONEK + 'v3-ritim3';

const CORE = [
  './',
  './index.html',
  './style.css?v=ritim3',
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './resim/feza_bekle.png',
  './resim/feza_sevin.png',
  './src/music-theory.js?v=ritim3',
  './src/data-songs.js?v=ritim3',
  './src/upright.js?v=ritim3',
  './sesler/final.mp3',
  './src/audio-engine.js?v=ritim3',
  './src/voice.js?v=ritim3',
  './src/staff-renderer.js?v=ritim3',
  './src/characters.js?v=ritim3',
  './src/highway-canvas.js?v=ritim3',
  './src/piano-ui.js?v=ritim3',
  './src/menu-scene.js?v=ritim3',
  './src/game.js?v=ritim3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE.map(path => new Request(path, {cache:'reload'})))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith(ONEK) && k !== CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope)) return;

  const isHtml =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  if (isHtml) {
    // An in-flight request from the outgoing worker can reopen its own cache
    // after activation. Only remove our two known older releases here.
    event.waitUntil(Promise.all(['v1','v2-akustik-1'].map(id => caches.delete(ONEK + id))));
    // index.html için önce ağ, ağ yoksa önbellek
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE).then(c => c.match(req)).then((cached) => cached || caches.open(CACHE).then(c => c.match('./index.html'))))
    );
    return;
  }

  // Diğer tüm dosyalar için önce önbellek, yoksa ağ
  event.respondWith(
    caches.open(CACHE).then(c => c.match(req)).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});

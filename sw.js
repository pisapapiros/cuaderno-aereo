// Al publicar, publicar.yml cambia 'dev' por el commit publicado: así cada
// versión estrena caché y se borra la anterior. No la cambies a mano.
const CACHE = 'cuaderno-aereo-dev';
const ASSETS = ['./', 'index.html', 'styles.css', 'app.js', 'tricks.js', 'dibujos.js', 'dibujos-maniqui.js', 'dibujo3d.js', 'maniqui.js', 'ejercicios.js', 'rutinas.js', 'ajustes.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(ASSETS.map(a => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Los vídeos se piden por trozos (Range) y la caché no admite respuestas
  // parciales: se sirven siempre desde la red.
  if (e.request.headers.has('range') || /\.(mp4|webm|mov|m4v)$/i.test(new URL(e.request.url).pathname)) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res && res.ok && new URL(e.request.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});

// Service worker mínimo do portal (item 36 da fila — PWA instalável).
// Estratégia conservadora: NUNCA serve página velha no lugar da rede —
// a rede é sempre a primeira tentativa; o cache só entra como reserva
// offline para a página inicial e os ícones. Versione ao mudar.
const VERSAO = 'portal-v1-20261211';
const RESERVA = ['/', '/assets/icone-192.jpg', '/assets/icone-512.jpg', '/manifest.webmanifest'];

self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches.open(VERSAO).then((c) => c.addAll(RESERVA)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  ev.respondWith(
    fetch(req).catch(() => caches.match(req).then((r) => r || caches.match('/')))
  );
});

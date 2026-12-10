// Service worker do Grande Prédio. O plugin do Vite (vite.config.js) troca os marcadores abaixo
// pela lista de arquivos do build e por um hash: cada build ganha um cache novo e o antigo é apagado.
const VERSAO = '__VERSAO__';
const ARQUIVOS = __ARQUIVOS__;
const CACHE = `grande-predio-${VERSAO}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('grande-predio-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
// Cache primeiro: o jogo inteiro roda offline. Página nova só chega no próximo carregamento.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(req, { ignoreSearch: true });
      return hit || fetch(req).catch(() => (req.mode === 'navigate' ? cache.match('./index.html') : Response.error()));
    }),
  );
});

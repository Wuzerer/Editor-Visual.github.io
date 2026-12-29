// Service Worker para RynEditor PWA
// El SW puede servirse desde la raíz o desde una subruta (por ejemplo /editor/ en GitHub Pages):
// todo se calcula relativo a su scope, no a la raíz del dominio.
const CACHE_NAME = 'ryneditor-v3';
const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname;
const STATIC_PREFIX = new URL('static/', SCOPE_URL).pathname;

// Instalar Service Worker y activar la versión nueva sin esperar
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

// Interceptar requests
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Solo GET del mismo origen y dentro del scope del SW
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE_PATH)) return;

  // Navegación (HTML): network-first para no quedar atrapado en un build viejo
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const shell = await caches.match(SCOPE_PATH);
          if (shell) return shell;
          return Response.error();
        })
    );
    return;
  }

  // Estáticos con hash: cache-first (el nombre cambia en cada build)
  if (url.pathname.startsWith(STATIC_PREFIX)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Resto del mismo origen dentro del scope: network-first con respaldo en caché
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

// Activar Service Worker y eliminar cachés viejas
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
          return Promise.resolve();
        })
      ))
      .then(() => self.clients.claim())
  );
});

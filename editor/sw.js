// Service Worker de RynEditor (PWA) con sello de build.
// scripts/stamp-build.js reemplaza 1.0.3-20261229T224118-c612e1b al publicar, así que el
// contenido de este archivo cambia en cada build y el navegador detecta la
// versión nueva sin depender del cache HTTP de index.html.
// El SW puede servirse desde la raíz o desde una subruta (por ejemplo /editor/
// en GitHub Pages): todo se calcula relativo a su scope.
const BUILD_ID = '1.0.3-20261229T224118-c612e1b';
const CACHE_PREFIX = 'ryneditor-';
const CACHE_NAME = `${CACHE_PREFIX}v4-${BUILD_ID}`;
const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname;
const SCOPE_ORIGIN = SCOPE_URL.origin;
const STATIC_PREFIX = new URL('static/', SCOPE_URL).pathname;
const VERSION_FILE = new URL('version.json', SCOPE_URL).pathname;
const ACK_TIMEOUT_MS = 2500;

// Pestañas que contestaron el ping (páginas con el código nuevo).
const ackedClients = new Set();
// Evita navegar dos veces a una página vieja durante la misma activación.
let legacyNavigationDone = false;

// Instalar: activar sin esperar a que se cierren las pestañas viejas.
self.addEventListener('install', () => {
  self.skipWaiting();
});

// Los clientes contestan RYN_SW_ACK cuando escuchan el ping de una versión nueva.
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'RYN_SW_ACK' || data.type === 'RYN_PAGE_READY') {
    const id = event.source && event.source.id;
    if (id) ackedClients.add(id);
  }
  if (data.type === 'RYN_WHO_ARE_YOU') {
    try {
      if (event.source && event.source.postMessage) {
        event.source.postMessage({ type: 'RYN_SW_BUILD', build: BUILD_ID });
      }
    } catch (error) {
      // Sin canal de respuesta: el cliente reintenta en el próximo chequeo.
    }
  }
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function pingWindows() {
  let windows = [];
  try {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: false });
    windows = all.filter((client) => client.url.startsWith(SCOPE_ORIGIN + SCOPE_PATH));
  } catch (error) {
    return;
  }
  if (!windows.length) return;

  for (const client of windows) {
    try {
      client.postMessage({ type: 'RYN_SW_PING', build: BUILD_ID });
    } catch (error) {
      // Un cliente puede desaparecer entre matchAll y postMessage.
    }
  }

  const started = Date.now();
  while (Date.now() - started < ACK_TIMEOUT_MS) {
    if (windows.every((client) => ackedClients.has(client.id))) return;
    await new Promise((resolve) => setTimeout(resolve, 120));
  }

  // Una página nueva contesta el ping y decide ella misma cuándo recargar.
  // Una página de un build viejo no conoce el ping: se navega a la fuerza.
  if (legacyNavigationDone) return;
  legacyNavigationDone = true;
  await Promise.all(
    windows
      .filter((client) => !ackedClients.has(client.id))
      .map((client) => client.navigate(client.url).catch(() => undefined))
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Solo GET del mismo origen y dentro del scope del SW.
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(SCOPE_PATH)) return;

  // Navegación (HTML): revalidar siempre contra la red para no quedar atrapado
  // en un build viejo; el cache queda solo como respaldo sin conexión.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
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

  // version.json: siempre de la red (sin cache), para saber qué build está publicado.
  if (url.pathname === VERSION_FILE) {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(() => caches.match(request))
    );
    return;
  }

  // Estáticos con hash: cache-first (el nombre cambia en cada build).
  if (url.pathname.startsWith(STATIC_PREFIX)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        });
      })
    );
    return;
  }

  // Resto del mismo origen dentro del scope: network-first con respaldo en caché.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});

// Activar: limpiar caches viejas, tomar el control y avisar a las pestañas.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const names = await caches.keys();
        await Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        );
      } catch (error) {
        // Si el cache no está disponible, seguimos igual.
      }
      await self.clients.claim();
      await pingWindows();
    })()
  );
});

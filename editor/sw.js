// Service Worker de RynEditor (PWA) con sello de build.
// scripts/stamp-build.js reemplaza 1.2.5-20270101T034559-f4d1755 al publicar, así que el
// contenido de este archivo cambia en cada build y el navegador detecta la
// versión nueva sin depender del cache HTTP de index.html.
// El SW puede servirse desde la raíz o desde una subruta (por ejemplo /editor/
// en GitHub Pages): todo se calcula relativo a su scope.
const BUILD_ID = '1.2.5-20270101T034559-f4d1755';
const CACHE_PREFIX = 'ryneditor-';
const CACHE_NAME = `${CACHE_PREFIX}v4-${BUILD_ID}`;
const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname;
const SCOPE_ORIGIN = SCOPE_URL.origin;
const STATIC_PREFIX = new URL('static/', SCOPE_URL).pathname;
const VERSION_FILE = new URL('version.json', SCOPE_URL).pathname;
const ACK_TIMEOUT_MS = 4000;
const SHELL_URL = new URL('./', SCOPE_URL).href;
const SHELL_ASSET_PATTERN = /(?:src|href)\s*=\s*["']([^"']+)["']/g;

// Pestañas que contestaron el ping (páginas con el código nuevo).
// Se poda en cada ping y se acota para que no crezca sin límite.
const ackedClients = new Set();
const MAX_ACKED_CLIENTS = 32;
// Evita navegar dos veces a una página vieja durante la misma activación.
let legacyNavigationDone = false;

function rememberAck(clientId) {
  if (!clientId) return;
  if (ackedClients.has(clientId)) {
    // Reinsertar al final para conservar el orden de llegada.
    ackedClients.delete(clientId);
  } else if (ackedClients.size >= MAX_ACKED_CLIENTS) {
    const oldest = ackedClients.values().next().value;
    if (oldest !== undefined) ackedClients.delete(oldest);
  }
  ackedClients.add(clientId);
}

function pruneAckedClients(windowIds) {
  for (const id of Array.from(ackedClients)) {
    if (!windowIds.has(id)) ackedClients.delete(id);
  }
}

// Precarga el shell (index.html y sus assets estáticos) en Cache Storage.
// La primera visita no pasa por el fetch del SW, así que sin esto la primera
// recarga sin conexión depende de la caché HTTP del navegador.
async function precacheShell() {
  let cache;
  try {
    cache = await caches.open(CACHE_NAME);
  } catch (error) {
    return;
  }
  let response;
  try {
    response = await fetch(SHELL_URL, { cache: 'no-cache' });
  } catch (error) {
    return;
  }
  if (!response || !response.ok) return;
  let html = '';
  try {
    html = await response.clone().text();
    await cache.put(SHELL_URL, response.clone());
  } catch (error) {
    return;
  }
  const assetUrls = new Set();
  try {
    assetUrls.add(new URL('manifest.json', SCOPE_URL).href);
  } catch (error) {
    // Sin manifest: seguimos con los assets del HTML.
  }
  const pattern = new RegExp(SHELL_ASSET_PATTERN.source, 'g');
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const raw = match[1];
    if (!raw || raw.startsWith('data:') || raw.startsWith('#')) continue;
    try {
      const assetUrl = new URL(raw, SHELL_URL);
      if (assetUrl.origin !== SCOPE_ORIGIN) continue;
      if (!assetUrl.pathname.startsWith(SCOPE_PATH)) continue;
      assetUrls.add(assetUrl.href);
    } catch (error) {
      // Referencia inválida: se ignora.
    }
  }
  await Promise.all(Array.from(assetUrls).map(async (assetUrl) => {
    try {
      const assetResponse = await fetch(assetUrl, { cache: 'no-cache' });
      if (assetResponse && assetResponse.ok) {
        await cache.put(assetUrl, assetResponse);
      }
    } catch (error) {
      // Un asset que falla no impide cachear los demás.
    }
  }));
}

// Instalar: precachear el shell y activar sin esperar a que se cierren las pestañas viejas.
self.addEventListener('install', (event) => {
  self.skipWaiting();
  const work = precacheShell().catch(() => undefined);
  if (event && typeof event.waitUntil === 'function') {
    event.waitUntil(work);
  }
});

// Los clientes contestan RYN_SW_ACK cuando escuchan el ping de una versión nueva.
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'RYN_SW_ACK' || data.type === 'RYN_PAGE_READY') {
    rememberAck(event.source && event.source.id);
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
  pruneAckedClients(new Set(windows.map((client) => client.id)));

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
  // Una página de un build viejo no conoce el ping: se navega a la fuerza,
  // pero solo si hay más de una pestaña abierta. Con una sola pestaña no hay
  // conflicto de versiones y recargarla a mitad de la carga puede perder estado.
  if (windows.length <= 1) return;
  if (legacyNavigationDone) return;
  const pending = windows.filter((client) => !ackedClients.has(client.id));
  if (!pending.length) return;
  legacyNavigationDone = true;
  await Promise.all(
    pending.map((client) => client.navigate(client.url).catch(() => undefined))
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
          const shell = (await caches.match(SHELL_URL)) || (await caches.match(SCOPE_PATH));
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

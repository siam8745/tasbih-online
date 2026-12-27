const CACHE_NAME = 'tasbih-online-v3';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.svg',
  '/icon-512.svg',
];

function isHtmlResponse(res) {
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('text/html');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        await cache.addAll(APP_SHELL);
        // Discover & precache hashed JS/CSS assets referenced by index.html on the VERY first install
        try {
          const res = await fetch('/index.html', { cache: 'reload' });
          if (res && res.ok && isHtmlResponse(res)) {
            const html = await res.clone().text();
            await cache.put('/index.html', res.clone());
            await cache.put('/', res);
            const matches = html.match(/\/assets\/[^"'()\s>]+\.(?:js|css|woff2|svg|png)/g) || [];
            const unique = Array.from(new Set(matches));
            await Promise.all(
              unique.map(async (assetUrl) => {
                try {
                  const aRes = await fetch(assetUrl);
                  if (aRes && aRes.ok && !isHtmlResponse(aRes)) {
                    await cache.put(assetUrl, aRes);
                  }
                } catch {}
              })
            );
          }
        } catch {}
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Navigation requests: network-first, fallback to cached app shell for SPA routes offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.status === 200 && isHtmlResponse(res)) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }

  // Same-origin static assets: guard against caching HTML SPA fallback for missing JS/CSS chunks
  if (url.origin === self.location.origin) {
    const isAsset = url.pathname.startsWith('/assets/');
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached && !(isAsset && isHtmlResponse(cached))) {
          return cached;
        }
        return fetch(request)
          .then((res) => {
            if (res && res.status === 200 && !(isAsset && isHtmlResponse(res))) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => cached || new Response('', { status: 503, statusText: 'Offline' }));
      })
    );
    return;
  }

  // Quran API & Google Fonts: cache-first with network fallback
  if (
    url.hostname === 'api.alquran.cloud' ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((res) => {
            if (res && res.status === 200) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return res;
          })
          .catch(() => new Response('', { status: 503, statusText: 'Offline' }));
      })
    );
  }
});

/* Masadaki Dava — Offline Service Worker (DLC & App Shell) */
const DLC_CACHE = 'masadaki-dosya-dlc-v1';
const SHELL_CACHE = 'masadaki-dava-shell-v1';
const KEEP_CACHES = new Set([DLC_CACHE, SHELL_CACHE]);

const BYPASS_HOSTS = [
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
];

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => !KEEP_CACHES.has(name))
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (BYPASS_HOSTS.some((host) => url.hostname.includes(host))) return;

  // Cache-first for case media under /cases/ (checks DLC cache first, then shell cache)
  if (url.pathname.includes('/cases/')) {
    event.respondWith(
      caches.open(DLC_CACHE).then(async (dlcCache) => {
        const dlcMatch = await dlcCache.match(request);
        if (dlcMatch) return dlcMatch;

        const shellCache = await caches.open(SHELL_CACHE);
        const shellMatch = await shellCache.match(request);
        if (shellMatch) return shellMatch;

        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            dlcCache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch (err) {
          throw err;
        }
      })
    );
    return;
  }

  // Network-first with SHELL_CACHE fallback for same-origin navigations and static assets
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request);
          if (response && response.ok) {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        } catch (err) {
          const cached = await cache.match(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            const indexFallback = await cache.match('/');
            if (indexFallback) return indexFallback;
          }
          throw err;
        }
      })
    );
  }
});

/* Sacred Harp Minutes — offline service worker.
   Bump the version suffix in CACHE_NAME after each deploy so clients refresh. */
const CACHE_NAME = "shm-cache-v14";
const PRECACHE = ["./", "./singing-minutes.html"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Stale-while-revalidate for same-origin GETs: instant offline load,
   quietly refresh the cache when online. */
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.open(CACHE_NAME).then(async (c) => {
      const cached = await c.match(e.request, { ignoreSearch: true });
      const refresh = fetch(e.request)
        .then((res) => {
          if (res && res.ok) c.put(e.request, res.clone());
          return res;
        })
        .catch(() => cached);
      return cached || refresh;
    })
  );
});

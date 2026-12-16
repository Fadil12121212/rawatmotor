importScripts("/sw-rules.js?v=rawatmotor-v3");

const RULES = self.RawatMotorSwRules;
const ACTIVE_CACHES = [
  RULES.STATIC_CACHE_NAME,
  RULES.HTML_CACHE_NAME,
  RULES.IMAGE_CACHE_NAME,
];
const HTML_TIMEOUT_MS = 3000;

async function trimCache(cacheName, maxEntries, protectedUrls) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const protectedSet = new Set(protectedUrls || []);
  let toDelete = keys.length - maxEntries;
  for (const req of keys) {
    if (toDelete <= 0) break;
    const pathname = new URL(req.url).pathname;
    if (protectedSet.has(pathname)) continue;
    await cache.delete(req);
    toDelete--;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(RULES.STATIC_CACHE_NAME)
      .then((cache) => cache.addAll(RULES.APP_SHELL_ASSETS))
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          RULES.getObsoleteCacheKeys(keys, ACTIVE_CACHES).map((k) =>
            caches.delete(k)
          )
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const strategy = RULES.getCacheStrategy({
    method: event.request.method,
    url: event.request.url,
    origin: self.location.origin,
    mode: event.request.mode,
    headers: event.request.headers,
  });

  if (strategy === "ignore") return;

  if (strategy === "network-first-html") {
    const networkFetch = fetch(event.request).then(async (response) => {
      if (response && response.status === 200) {
        const cache = await caches.open(RULES.HTML_CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    });

    event.waitUntil(networkFetch.catch(() => undefined));

    event.respondWith(
      new Promise((resolve) => {
        let settled = false;
        const timer = setTimeout(async () => {
          if (settled) return;
          const cached =
            (await caches.match(event.request)) || (await caches.match("/"));
          if (cached && !settled) {
            settled = true;
            resolve(cached);
          }
        }, HTML_TIMEOUT_MS);

        networkFetch
          .then((response) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(response);
          })
          .catch(async () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            const cached =
              (await caches.match(event.request)) || (await caches.match("/"));
            resolve(cached || Response.error());
          });
      })
    );
    return;
  }

  if (strategy === "cache-first-static") {
    event.respondWith(
      caches.match(event.request).then(async (cached) => {
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response && response.status === 200) {
          const cache = await caches.open(RULES.STATIC_CACHE_NAME);
          await cache.put(event.request, response.clone());
          event.waitUntil(
            trimCache(
              RULES.STATIC_CACHE_NAME,
              RULES.MAX_STATIC_CACHE_ENTRIES,
              RULES.APP_SHELL_ASSETS
            )
          );
        }
        return response;
      })
    );
    return;
  }

  if (strategy === "stale-while-revalidate-image") {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const fetchPromise = fetch(event.request)
          .then(async (response) => {
            if (response && response.status === 200) {
              const cache = await caches.open(RULES.IMAGE_CACHE_NAME);
              await cache.put(event.request, response.clone());
              await trimCache(
                RULES.IMAGE_CACHE_NAME,
                RULES.MAX_IMAGE_CACHE_ENTRIES,
                RULES.APP_SHELL_ASSETS
              );
            }
            return response;
          })
          .catch(() => cached);

        return cached || fetchPromise;
      })
    );
    return;
  }

  // Fallback: network-first untuk berkas lain (mis. /samples/*.gpx)
  event.respondWith(
    fetch(event.request)
      .then(async (response) => {
        if (response && response.status === 200) {
          const cache = await caches.open(RULES.STATIC_CACHE_NAME);
          await cache.put(event.request, response.clone());
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        return cached || Response.error();
      })
  );
});

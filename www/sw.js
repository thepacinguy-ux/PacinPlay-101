// PACINPLAY KINETIC OFFLINE CACHE PROTOCOL V6
const CACHE_NAME = "pacinplay-kinetic-cache-v6";
const THUMBNAIL_CACHE_NAME = "pacinplay-thumbnails-v1";
const MAX_THUMBNAILS = 100;
const APP_SHELL = [
  "/",
  "/dashboard",
  "/index.html",
  "/manifest.json",
  "/favicon.ico",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/maskable-icon-512x512.png",
  "/pacinplay-icon.png",
];

function isCacheableUrl(rawUrl) {
  const url = new URL(rawUrl, self.location.origin);
  return url.origin === self.location.origin &&
    !url.pathname.startsWith("/api/") &&
    !url.pathname.startsWith("/trpc");
}

function isThumbnailUrl(rawUrl) {
  const url = new URL(rawUrl, self.location.origin);
  return url.origin === self.location.origin &&
    url.pathname.startsWith("/manus-storage/") &&
    url.pathname.endsWith(".webp");
}

async function putBoundedThumbnail(request, response) {
  const cache = await caches.open(THUMBNAIL_CACHE_NAME);
  await cache.put(request, response.clone());
  const keys = await cache.keys();
  if (keys.length > MAX_THUMBNAILS) {
    await Promise.all(keys.slice(0, keys.length - MAX_THUMBNAILS).map(key => cache.delete(key)));
  }
}

async function cacheRuntimeUrls(urls) {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(urls.filter(isCacheableUrl).map(async (rawUrl) => {
    try {
      const request = new Request(rawUrl, { method: "GET", credentials: "same-origin" });
      const response = await fetch(request, { cache: "no-store" });
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
    } catch {
      // Individual optional assets must not block the rest of the offline cache.
    }
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => ![CACHE_NAME, THUMBNAIL_CACHE_NAME].includes(cacheName))
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
  if (event.data?.type === "CACHE_URLS" && Array.isArray(event.data.urls)) {
    event.waitUntil(cacheRuntimeUrls(event.data.urls));
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Never cache API, tRPC, auth, cross-origin, or non-GET traffic.
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/trpc")
  ) return;

  if (isThumbnailUrl(request.url)) {
    event.respondWith(
      caches.open(THUMBNAIL_CACHE_NAME).then(cache =>
        cache.match(request).then(cachedResponse => {
          if (cachedResponse) return cachedResponse;
          return fetch(request).then(networkResponse => {
            if (networkResponse.ok) {
              event.waitUntil(putBoundedThumbnail(request, networkResponse));
            }
            return networkResponse;
          }).catch(() => new Response("", { status: 504, statusText: "Thumbnail unavailable" }));
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const networkUpdate = fetch(request).then((networkResponse) => {
        if (networkResponse.ok && networkResponse.type === "basic") {
          return caches.open(CACHE_NAME)
            .then((cache) => cache.put(request, networkResponse.clone()))
            .then(() => networkResponse);
        }
        return networkResponse;
      });

      if (cachedResponse) {
        event.waitUntil(networkUpdate.catch(() => undefined));
        return cachedResponse;
      }

      return networkUpdate.catch(() => {
        if (request.mode === "navigate") {
          return caches.match("/dashboard").then((dashboard) => dashboard || caches.match("/"));
        }
        return new Response("Network connection required.", {
          status: 503,
          statusText: "Offline Service Unavailable",
        });
      });
    })
  );
});

// PACINPLAY KINETIC OFFLINE CACHE PROTOCOL V5
const CACHE_NAME = "pacinplay-kinetic-cache-v5";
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
          .filter((cacheName) => cacheName !== CACHE_NAME)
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

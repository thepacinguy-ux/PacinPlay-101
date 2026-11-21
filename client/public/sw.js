// PACINGAME KINETIC OFFLINE CACHE PROTOCOL V4
const CACHE_NAME = "pacingame-kinetic-cache-v4";
const APP_SHELL = [
  "/",
  "/dashboard",
  "/index.html",
  "/manifest.json",
  "/manus-storage/107493_7cec6f8b.jpg",
];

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

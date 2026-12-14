const CACHE_NAME = "dxm-admin-v3";
const APP_SHELL = ["/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)),
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (name) => name.startsWith("dxm-admin-") && name !== CACHE_NAME,
            )
            .map((name) => caches.delete(name)),
        ),
      ),
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Never cache API responses.
  if (url.pathname.startsWith("/api/")) return;

  // Cache Next.js static assets such as CSS and JavaScript.
  // if (url.pathname.startsWith("/_next/static/")) {
  //   event.respondWith(
  //     caches.open(CACHE_NAME).then(async (cache) => {
  //       const cachedResponse = await cache.match(request);

  //       if (cachedResponse) return cachedResponse;

  //       const response = await fetch(request);

  //       if (response.ok) {
  //         await cache.put(request, response.clone());
  //       }

  //       return response;
  //     }),
  //   );

  //   return;
  // }

  // Network-first navigation with cached homepage fallback.
  // Only the dashboard homepage can use the cached homepage as an offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        if (url.pathname === "/") {
          return (await caches.match("/")) || Response.error();
        }

        return Response.error();
      }),
    );
  }
});

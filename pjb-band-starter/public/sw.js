const APP_CACHE = "pjb-app-v1";
const MEDIA_CACHE = "pjb-media-v1";
const MAX_MEDIA_ITEMS = 80;

const STATIC_EXTENSION =
  /\.(?:js|mjs|css|woff2?|ttf|otf|eot|png|jpe?g|gif|svg|webp|avif|ico)$/i;

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Offline | Prophet Jeremiah Band</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #090f72; color: #ffffff; font-family: Arial, Helvetica, sans-serif; text-align: center; }
    h1 { font-size: 24px; margin: 0 0 10px; }
    p { color: #b9c4e8; line-height: 1.6; margin: 0 auto; max-width: 420px; }
  </style>
</head>
<body>
  <div>
    <h1>You are offline</h1>
    <p>Connect to the internet to load the latest content from Prophet Jeremiah Band.</p>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP_CACHE);
      await Promise.all(
        ["/", "/icon-192x192.png", "/icon-512x512.png", "/manifest.webmanifest"].map(
          async (url) => {
            try {
              await cache.add(url);
            } catch {
            }
          }
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== APP_CACHE && key !== MEDIA_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    if (url.pathname.startsWith("/storage/v1/object/public/")) {
      event.respondWith(staleWhileRevalidate(request, MEDIA_CACHE));
    }
    return;
  }

  if (url.pathname === "/sw.js") return;

  if (request.mode === "navigate") {
    if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/")) return;
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (
    STATIC_EXTENSION.test(url.pathname) ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(staleWhileRevalidate(request, APP_CACHE));
  }
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(APP_CACHE);

  try {
    const response = await fetch(request);
    if (response.ok && !response.headers.has("set-cookie")) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;

    const root = await cache.match("/");
    if (root) return root;

    return new Response(OFFLINE_HTML, {
      status: 503,
      statusText: "Offline",
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) {
    fetch(request)
      .then((response) => {
        if (response.ok || response.type === "opaque") {
          return cache.put(request, response.clone());
        }
      })
      .catch(() => undefined);
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok || response.type === "opaque") {
      await cache.put(request, response.clone());
      if (cacheName === MEDIA_CACHE) {
        await trimMediaCache(cache);
      }
    }
    return response;
  } catch {
    return new Response("Offline", {
      status: 503,
      statusText: "Offline",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

async function trimMediaCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_MEDIA_ITEMS) return;
  await Promise.all(keys.slice(0, keys.length - MAX_MEDIA_ITEMS).map((key) => cache.delete(key)));
}

const CACHE = "flowt-shell-v2";
const OFFLINE = "/offline.html";
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([OFFLINE, "/icons/flowt-192.png", "/icons/flowt-512.png"]);
    const shellRoutes = ["/home", "/add", "/add/review", "/transactions", "/accounts", "/expenses", "/budget", "/reports", "/bills", "/targets", "/assistant", "/recap", "/settings", "/help", "/premium", "/shared"];
    const staticAssets = new Set();
    await Promise.all(shellRoutes.map(async (route) => {
      try {
        const response = await fetch(route, { credentials: "same-origin" });
        if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
          const html = await response.clone().text();
          await cache.put(route, response);
          for (const match of html.matchAll(/(?:src|href)=["'](\/_next\/static\/[^"']+)["']/g)) {
            staticAssets.add(match[1]);
          }
        }
      } catch {
        // A route that cannot be fetched during installation can be cached on its next visit.
      }
    }));
    await Promise.all([...staticAssets].map(async (asset) => {
      try {
        const response = await fetch(asset, { credentials: "same-origin" });
        if (response.ok) await cache.put(asset, response);
      } catch {
        // A static chunk that cannot be fetched during installation is cached on its next online visit.
      }
    }));
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith("flowt-shell-") && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/data/") || url.pathname.startsWith("/shared/view/")) return;
  if (request.mode === "navigate") {
    const cacheableRoutes = new Set(["/home", "/add", "/add/review", "/transactions", "/accounts", "/expenses", "/budget", "/reports", "/bills", "/targets", "/assistant", "/recap", "/settings", "/help", "/premium", "/shared"]);
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && cacheableRoutes.has(url.pathname) && !url.search) {
          const copy = response.clone();
          void caches.open(CACHE).then((cache) => cache.put(url.pathname, copy));
        }
        return response;
      } catch {
        const cached = cacheableRoutes.has(url.pathname) && !url.search ? await caches.match(url.pathname) : undefined;
        return cached || (await caches.match(OFFLINE)) || Response.error();
      }
    })());
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) { const copy = response.clone(); void caches.open(CACHE).then((cache) => cache.put(request, copy)); }
      return response;
    })));
  }
});
self.addEventListener("message", (event) => { if (event.data === "SKIP_WAITING") void self.skipWaiting(); });

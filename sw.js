const CACHE_VERSION = "bunny-learn-20261212-160159";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./data/content-bundle.js",
  "./js/engine.js",
  "./js/app.js",
  "./fonts/BpmfIansui-Subset.ttf",
  "./assets/characters/blue-sister.png",
  "./assets/characters/yellow-sister.png",
  "./assets/characters/playroom-bg.jpg",
  "./assets/characters/cabinet-bg.jpg",
  "./assets/characters/garden-bg.jpg",
  "./assets/characters/icon-192.png",
  "./assets/characters/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  // HTML、CSS、JS 與單字庫一律採「網路優先、離線快取備援」，徹底杜絕新版 HTML 配到舊版 CSS 的排版錯位問題！
  const isCodeOrDoc =
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".webmanifest");

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  // 字型、角色圖片、插圖與童音 MP3 採快取優先
  event.respondWith(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          cache.put(event.request, res.clone());
          return res;
        });
      })
    )
  );
});

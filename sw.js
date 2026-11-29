const CACHE_VERSION = "bunny-learn-20261129-090014";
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

  // 單字庫與主畫面採網路優先，確保家長更新單字或錄音後手機連網打開即刻進版；離線則讀快取
  if (url.pathname.endsWith("content-bundle.js") || url.pathname.endsWith("index.html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // 字型、角色圖片、獎勵音檔採快取優先
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then((c) => c.put(event.request, copy));
        return res;
      });
    })
  );
});

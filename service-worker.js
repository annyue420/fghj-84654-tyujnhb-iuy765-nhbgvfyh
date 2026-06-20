// 日々是帳記 Service Worker
// このアプリは外部サーバーと通信しません。すべてのデータはこの端末内のIndexedDBに保存されます。
//
// 【アプリを更新するたびにこのCACHE_NAMEの数字を1つ増やしてください】
// こうすることで、利用者が次にアプリを開いたときに自動で新しいバージョンに切り替わります。
const CACHE_NAME = 'hibikorechouki-cache-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// キャッシュファースト（オフラインでも常に起動できるようにする）
// ただし新しいバージョンがあれば裏側で取得し、次回起動時に反映する
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request).then((response) => {
        if (response && response.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

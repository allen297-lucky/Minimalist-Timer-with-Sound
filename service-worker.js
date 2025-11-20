// 缓存名称，更新应用时更改此名称
const CACHE_NAME = 'minimalist-timer-v1';

// 需要缓存的资源
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './audio/rain.mp3',
  './audio/waves.mp3',
  './audio/forest.mp3',
  './audio/cafe.mp3',
  './audio/fireplace.mp3',
  './audio/wind.mp3'
];

// 安装 Service Worker 并缓存资源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('缓存已打开');
        return cache.addAll(urlsToCache);
      })
  );
});

// 激活 Service Worker 并清理旧缓存
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// 拦截请求并返回缓存或网络响应
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 如果找到缓存，则返回缓存的响应
        if (response) {
          return response;
        }
        // 否则从网络获取
        return fetch(event.request)
          .then(response => {
            // 检查是否为有效的响应
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // 复制响应以便同时缓存和返回
            const responseToCache = response.clone();

            // 缓存新的响应
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          });
      }).catch(() => {
        // 如果所有请求都失败，可以返回一个离线页面
        if (event.request.mode === 'navigate') {
          return caches.match('./');
        }
      })
  );
});
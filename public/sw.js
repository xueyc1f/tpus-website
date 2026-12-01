// 退役旧版官网缓存；新版静态站直接遵循浏览器的 HTTP 缓存策略。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith('turbopush-'))
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
      await self.registration.unregister();
    })()
  );
});

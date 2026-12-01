// 清理已安装的旧官网缓存；前缀必须与旧版本一致，避免旧页面覆盖 Tpus 官网。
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

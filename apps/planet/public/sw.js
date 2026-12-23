// 旧版本曾在这里注册离线 Service Worker。新版不再离线缓存：
// 保留此文件用于让仍缓存着旧版的设备自动卸载 SW、清空 Cache Storage 并刷新到最新页面。
// 等确认旧设备都已更新后，可以移除本文件（届时服务器返回 404 也会让浏览器放弃旧 SW）。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  try {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => caches.delete(key)));
  } catch {}
  try { await self.registration.unregister(); } catch {}
  try {
    const clients = await self.clients.matchAll({type: 'window'});
    clients.forEach(client => client.navigate(client.url));
  } catch {}
})()));

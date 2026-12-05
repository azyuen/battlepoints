// Retire the Morning Quest worker and release its scope on returning devices.
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('battlepoints-')).map(name => caches.delete(name)));
    await self.registration.unregister();
  })());
});

/* The first version ran from this address. This retires its offline copy, so
   that browsers which saved it move on to play/. Saved progress is not touched. */
const PREFIX = 'bit-typing:' + new URL(self.registration.scope).pathname + ':';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX)) await caches.delete(name);
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await self.registration.unregister();
    for (const page of pages) if (page.url.split('#')[0] === self.registration.scope) page.navigate(page.url).catch(() => undefined);
  })());
});

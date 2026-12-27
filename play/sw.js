/* Generated at build time from scripts/sw-template.js. Do not edit in dist. */
const PREFIX = 'bit-typing:' + new URL(self.registration.scope).pathname + ':';
const CACHE = PREFIX + '272686016ad6';
const FILES = [
  "./",
  "./assets/atkinson-hyperlegible-latin-400-normal-DgMneo_T.woff2",
  "./assets/atkinson-hyperlegible-latin-700-normal-BA2dYcgI.woff2",
  "./assets/atkinson-hyperlegible-mono-latin-500-normal-DjSzUDyx.woff2",
  "./assets/bagel-fat-one-latin-400-normal-kWt3xej3.woff2",
  "./assets/index-DoMeoNj0.js",
  "./assets/index-w1moAOSD.css",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
  "./manifest.webmanifest",
  "./third-party-notices.txt"
];

// addAll stores every file or none. If any fails, this version never installs
// and the one already working stays in charge.
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// The page asks for this once the learner chooses to update.
self.addEventListener('message', (event) => {
  if (event.data === 'use-new-version') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true });
    return hit ?? fetch(request);
  })());
});

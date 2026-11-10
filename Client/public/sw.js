// Self-destructing service worker.
// This file replaces the previous caching service worker.
// When the browser fetches this updated sw.js, it will:
//   1. Skip waiting to activate immediately
//   2. Delete ALL caches left by the old service worker
//   3. Unregister itself so no service worker runs going forward
//
// This ensures every user gets fresh assets from Vercel's CDN on every visit.

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 1. Delete every cache the old SW created
      const cacheNames = await caches.keys()
      await Promise.all(cacheNames.map((name) => caches.delete(name)))

      // 2. Unregister this service worker so it never intercepts fetches again
      const registration = await self.registration
      await registration.unregister()

      // 3. Tell all open tabs to reload so they get fresh assets
      const clients = await self.clients.matchAll({ type: 'window' })
      clients.forEach((client) => {
        client.navigate(client.url)
      })
    })()
  )
})

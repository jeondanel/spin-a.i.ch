const cacheName = 'spin-shell-v2'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([
      new Request('/', { cache: 'reload' }),
      '/manifest.webmanifest', '/app-192.png', '/app-512.png', '/spinach-camera.jpg',
    ])
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('spin-shell-') && key !== cacheName).map((key) => caches.delete(key)))).then(() => self.clients.claim()))
})

self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== 'spin-notification-test') return
  event.notification.close()
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const app = windows.find((client) => client.url.startsWith(self.registration.scope))
    if (app) return app.focus()
    return self.clients.openWindow(self.registration.scope)
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname === '/api/weather') return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(request, request.mode === 'navigate' ? { cache: 'no-cache' } : undefined)
      if (response.ok) await cache.put(request, response.clone())
      return response
    } catch {
      return (await cache.match(request)) ?? (request.mode === 'navigate' ? await cache.match('/') : Response.error())
    }
  })())
})

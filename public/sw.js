const cacheName = 'spin-shell-v3'
const assetPath = /^\/assets\/[\w.-]+$/

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    const shell = await fetch('/', { cache: 'reload' })
    if (!shell.ok) throw new Error('App shell unavailable')
    const assets = [...(await shell.clone().text()).matchAll(/(?:src|href)="(\/assets\/[\w.-]+)"/g)].map((match) => match[1])
    await cache.addAll([...new Set(['/manifest.webmanifest', '/app-192.png', '/app-512.png', ...assets])])
    const styles = await Promise.all(assets.filter((asset) => asset.endsWith('.css')).map(async (asset) => (await cache.match(asset)).text()))
    const fonts = styles.flatMap((style) => [...style.matchAll(/url\(["']?(\/assets\/[\w.-]+\.woff2)["']?\)/g)].map((match) => match[1]))
    await cache.addAll([...new Set(fonts)])
    await cache.put('/', shell)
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
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  const navigation = request.mode === 'navigate'
  const asset = assetPath.test(url.pathname)
  if (!navigation && !asset && !['/app-192.png', '/app-512.png', '/manifest.webmanifest'].includes(url.pathname)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    if (asset) {
      const stored = await cache.match(request)
      if (stored) return stored
    }
    let response
    try {
      response = await fetch(request, navigation ? { cache: 'no-cache' } : undefined)
      if (response.ok && (asset || url.pathname === '/')) await cache.put(request, response.clone())
      if (!navigation || response.status < 500) return response
    } catch { /* Fall back to the cached app shell or asset when offline. */ }

    return (await cache.match(request)) ?? (navigation ? await cache.match('/') : undefined) ?? response ?? Response.error()
  })())
})

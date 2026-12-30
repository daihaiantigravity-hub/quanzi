/* MíngQuán Production Service Worker — DATA-OFFLINE §D4 */
/* Never returns HTML fallback for missing JSON/data assets. Never calls skipWaiting blindly. */

const SHELL_CACHE = 'quanzi-shell-v1'
const PACK_CACHE_PREFIX = 'quanzi-pack-'
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/data/catalog.json',
  '/data/packs/starter-core-v1.json',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && !key.startsWith(PACK_CACHE_PREFIX))
          .map((key) => caches.delete(key)),
      ),
    ),
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'QUANZI_SKIP_WAITING') {
    self.skipWaiting()
  }
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // Static JSON / data assets: cache-first strictly, NEVER return HTML fallback!
  if (url.pathname.startsWith('/data/')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached
        return fetch(req).then((resp) => {
          if (resp.ok && (resp.headers.get('content-type') || '').includes('json')) {
            const clone = resp.clone()
            void caches.open(SHELL_CACHE).then((c) => c.put(req, clone))
          }
          return resp
        })
      }),
    )
    return
  }

  // SPA navigation requests: network first with offline app shell fallback
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp.ok) {
            const clone = resp.clone()
            void caches.open(SHELL_CACHE).then((c) => c.put('/index.html', clone))
          }
          return resp
        })
        .catch(() => caches.match('/index.html').then((r) => r || Response.error())),
    )
    return
  }

  // Hashed app assets: cache first, populate on fetch success
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached
      return fetch(req).then((resp) => {
        if (resp.ok) {
          const clone = resp.clone()
          void caches.open(SHELL_CACHE).then((c) => c.put(req, clone))
        }
        return resp
      })
    }),
  )
})

const SHELL_CACHE = 'wellbeing-shell-v1'
const RUNTIME_CACHE = 'wellbeing-runtime-v1'
const SHELL_FILES = ['/', '/index.html', '/manifest.webmanifest', '/icon.svg']

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_FILES))
      .catch((error) => {
        void error
      }),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') {
    return
  }

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const responseClone = response.clone()
          void caches
            .open(RUNTIME_CACHE)
            .then((cache) => cache.put('/index.html', responseClone))
          return response
        })
        .catch(() =>
          caches
            .match('/index.html')
            .then((cached) => cached || caches.match('/')),
        ),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached
      }

      return fetch(request)
        .then((response) => {
          if (response.status !== 200 || response.type !== 'basic') {
            return response
          }
          const responseClone = response.clone()
          void caches
            .open(RUNTIME_CACHE)
            .then((cache) => cache.put(request, responseClone))
          return response
        })
        .catch(() => caches.match('/index.html'))
    }),
  )
})

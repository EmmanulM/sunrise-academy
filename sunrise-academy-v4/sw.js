// ═══════════════════════════════════════════════════════════════════════
//  SERVICE WORKER  —  Sunrise Academy Portal PWA
//  Enables offline access, caching, push notifications
// ═══════════════════════════════════════════════════════════════════════

const CACHE_NAME = 'sunrise-v2';
const CORE_FILES = [
  '/', '/index.html',
  '/css/main.css',
  '/js/data.js', '/js/views.js', '/js/app.js',
  '/js/modules/ai.js', '/js/modules/lms.js',
  '/js/modules/security.js', '/js/modules/analytics.js',
  '/firebase/firebase.js',
  'https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap',
];

// Install — cache core files
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(CORE_FILES.filter(f => !f.startsWith('http')));
    }).then(() => self.skipWaiting())
  );
});

// Activate — clear old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Fetch — cache-first for static assets, network-first for API
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Skip chrome-extension and non-http requests
  if (!e.request.url.startsWith('http')) return;
  // Network-first for API/external calls
  if (url.hostname !== self.location.hostname) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }
  // Cache-first for local files
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
        }
        return response;
      }).catch(() => {
        // Offline fallback
        if (e.request.destination === 'document') return caches.match('/index.html');
      });
    })
  );
});

// Push notifications
self.addEventListener('push', e => {
  const data = e.data ? e.data.json() : { title: 'Sunrise Academy', body: 'New notification' };
  e.waitUntil(
    self.registration.showNotification(data.title || 'Sunrise Academy', {
      body: data.body || '',
      icon: '/assets/icons/icon-192.png',
      badge: '/assets/icons/icon-192.png',
      tag: data.tag || 'general',
      data: { url: data.url || '/' },
    })
  );
});

// Notification click
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || '/'));
});

// Offline support: always try the network first, fall back to the last copy seen.
const CACHE = 'tj-v2';
const HOSTS = [self.location.hostname, 'www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([
    './',
    'https://www.gstatic.com/firebasejs/11.9.0/firebase-app.js',
    'https://www.gstatic.com/firebasejs/11.9.0/firebase-auth.js',
    'https://www.gstatic.com/firebasejs/11.9.0/firebase-firestore.js'
  ])).catch(() => {}));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !HOSTS.includes(url.hostname)) return; // database and login go straight through
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }))
  );
});

// EDITAFACIL - funciona sin conexión después de la primera visita.
const CACHE = 'editafacil-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const isCore = u.hostname === 'cdn.jsdelivr.net' && u.pathname.includes('/@ffmpeg/core@');
  if (u.origin !== location.origin && !isCore) return;
  if (u.protocol === 'blob:') return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(r => {
      if (r.ok && (isCore || SHELL.some(s => u.pathname.endsWith(s.replace('./', '/')) ))) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return r;
    });
    return isCore ? (hit || net) : net.catch(() => hit);
  }));
});

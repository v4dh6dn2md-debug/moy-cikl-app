// Офлайн-кэш «Мой цикл». Данные пользователя здесь не хранятся — они в localStorage на телефоне.
const CACHE = 'moy-cikl-5385c80019';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'moy-cikl-ics').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.endsWith('/napominaniya.ics')) {   // напоминания для Календаря iPhone, их кладёт страница
    e.respondWith(caches.open('moy-cikl-ics').then(c => c.match(url.href)).then(r => r || new Response('', { status: 404 })));
    return;
  }
  if (req.mode === 'navigate') {   // страница: сначала сеть (чтобы получать обновления), без сети — из кэша
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('./index.html', c)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  const cdn = /fonts\.(googleapis|gstatic)\.com$|cdnjs\.cloudflare\.com$/.test(url.hostname);
  if (url.origin === location.origin || cdn) {   // шрифты, иконки, библиотеки PDF: из кэша, обновляем в фоне
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});

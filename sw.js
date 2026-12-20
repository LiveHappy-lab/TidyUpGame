const C = 'aufraeum-v1';
const FILES = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/tf.min.js', 'lib/coco-ssd.min.js', 'model/model.json',
  'model/group1-shard1of5', 'model/group1-shard2of5', 'model/group1-shard3of5', 'model/group1-shard4of5', 'model/group1-shard5of5'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // App-Dateien: erst Netz (damit Updates ankommen), sonst Cache. Modell: erst Cache.
  if (url.pathname.includes('/model/') || url.pathname.includes('/lib/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  } else {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  }
});

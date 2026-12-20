const C = 'aufraeum-v3';
const FILES = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'lib/tf.min.js', 'lib/coco-ssd.min.js', 'model/model.json',
  'model/group1-shard1of5', 'model/group1-shard2of5', 'model/group1-shard3of5', 'model/group1-shard4of5', 'model/group1-shard5of5', 'emb/model.json', 'emb/group1-shard1of1', 'emb/group2-shard1of1', 'emb/group3-shard1of1', 'emb/group4-shard1of1', 'emb/group5-shard1of1', 'emb/group6-shard1of1', 'emb/group7-shard1of1', 'emb/group8-shard1of1', 'emb/group9-shard1of1', 'emb/group10-shard1of1', 'emb/group11-shard1of1', 'emb/group12-shard1of1', 'emb/group13-shard1of1', 'emb/group14-shard1of1', 'emb/group15-shard1of1', 'emb/group16-shard1of1', 'emb/group17-shard1of1', 'emb/group18-shard1of1', 'emb/group19-shard1of1', 'emb/group20-shard1of1', 'emb/group21-shard1of1', 'emb/group22-shard1of1', 'emb/group23-shard1of1', 'emb/group24-shard1of1', 'emb/group25-shard1of1', 'emb/group26-shard1of1', 'emb/group27-shard1of1', 'emb/group28-shard1of1', 'emb/group29-shard1of1', 'emb/group30-shard1of1', 'emb/group31-shard1of1', 'emb/group32-shard1of1', 'emb/group33-shard1of1', 'emb/group34-shard1of1', 'emb/group35-shard1of1', 'emb/group36-shard1of1', 'emb/group37-shard1of1', 'emb/group38-shard1of1', 'emb/group39-shard1of1', 'emb/group40-shard1of1', 'emb/group41-shard1of1', 'emb/group42-shard1of1', 'emb/group43-shard1of1', 'emb/group44-shard1of1', 'emb/group45-shard1of1', 'emb/group46-shard1of1', 'emb/group47-shard1of1', 'emb/group48-shard1of1', 'emb/group49-shard1of1', 'emb/group50-shard1of1', 'emb/group51-shard1of1', 'emb/group52-shard1of1', 'emb/group53-shard1of1', 'emb/group54-shard1of1', 'emb/group55-shard1of1'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // App-Dateien: erst Netz (damit Updates ankommen), sonst Cache. Modell: erst Cache.
  if (url.pathname.includes('/model/') || url.pathname.includes('/lib/') || url.pathname.includes('/emb/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  } else {
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  }
});

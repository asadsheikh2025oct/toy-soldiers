'use strict';
/* Keeps a copy of the game on the phone. The network is asked first, so a new
 * version shows as soon as it is there; the copy is for playing offline. */
const CACHE = 'toy-soldiers-3';
const FILES = ['./', 'apple-touch-icon.png','audio.js','carousel.js','controls.js','engine.js','fx.js','game.js','icon-192.png','icon-512.png','icon-maskable-512.png','index.html','jack.js','level2.html','level2.js','level3.html','level3.js','level4.html','level4.js','level5.html','level5.js','level6.html','level6.js','levelmap.js','levels.css','manifest.webmanifest','mouse.js','overhaul.js','pose.js','pwa.js','rescue.js','room.js','rusty.js','scenes.js','lettering.js', 'skins.js', 'toyart.js', 'housemap.js','soldier-moves.js','soldier.js','style.css','tank.html','tank.js','toy-moves.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('toy-soldiers-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' })
    .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(hit => hit || Response.error())));
});

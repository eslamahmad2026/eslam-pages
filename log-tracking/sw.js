/* Log Tracking service worker — simplified items site. */
var VERSION = 'log-tracking-v52';
var SHELL = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png','qr-tracking.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); })); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(keys){ return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e) {
  var url = new URL(e.request.url);
  if (url.pathname.indexOf('/data/') !== -1 || url.pathname.endsWith('/') || url.pathname.endsWith('index.html')) {
    e.respondWith(fetch(e.request).then(function(r) { var cp = r.clone(); caches.open(VERSION).then(function(c) { c.put(e.request, cp); }); return r; }).catch(function() { return caches.match(e.request); }));
  } else {
    e.respondWith(caches.match(e.request).then(function(hit) { return hit || fetch(e.request); }));
  }
});

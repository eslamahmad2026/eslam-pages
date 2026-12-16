/* TRACKING service worker — cache-first data, network-first pages. */
var VERSION = 'tracking-v10';
var SHELL = ['index.html','data.html','item.html','sections.html','worklists.html',
  'serrano.html','eleven.html','atika.html','talah.html','lamborghini.html',
  'item-serrano.html','item-eleven.html','item-atika.html','item-talah.html','item-lamborghini.html',
  'manifest.webmanifest','icon-192.png','icon-512.png','qr-tracking.png','data/meta.json'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k===VERSION ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if(e.request.method !== 'GET') return;
  var isData = url.pathname.indexOf('/data/') >= 0 && url.pathname.slice(-5) === '.json';
  var isHTML = e.request.mode === 'navigate' || url.pathname.slice(-5) === '.html';
  if(isData){
    e.respondWith(caches.open(VERSION).then(function(c){
      return c.match(e.request).then(function(hit){
        var net = fetch(e.request).then(function(res){ if(res && res.ok) c.put(e.request, res.clone()); return res; });
        return hit || net;
      });
    }));
  } else if(isHTML){
    e.respondWith(fetch(e.request).then(function(res){
      var copy = res.clone();
      caches.open(VERSION).then(function(c){ c.put(e.request, copy); });
      return res;
    }).catch(function(){ return caches.match(e.request).then(function(h){ return h || caches.match('index.html'); }); }));
  } else {
    e.respondWith(caches.match(e.request).then(function(hit){
      return hit || fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(VERSION).then(function(c){ c.put(e.request, copy); });
        return res;
      });
    }));
  }
});

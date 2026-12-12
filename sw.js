// 旅遊記帳 service worker: network first, so a new index.html is always picked up right away;
// the cached copy is only used when the phone is offline. Firebase / map traffic is never touched.
const V='travel-ledger-v41-footprint-map-navigation';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(['./','./index.html','./secure.html','./footprint-world-v40.js','./footprint-opencc-v1.js','./manifest-warm-taupe.webmanifest','./icon-192-warm-taupe.png','./icon-512-warm-taupe.png','./icon-maskable-512-warm-taupe.png','./apple-touch-icon-warm-taupe.png'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&/^travel-ledger-v[0-9]+(?:[-_].*)?$/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(
    fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(new URL(r.url).pathname.endsWith('/secure.html')?caches.match('./secure.html'):caches.match('./index.html'))))
  );
});

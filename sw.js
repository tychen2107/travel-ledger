// 旅遊記帳 service worker: network first, so a new index.html is always picked up right away;
// the cached copy is only used when the phone is offline. Firebase / map traffic is never touched.
const V='travel-ledger-v16';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(['./','./index.html','./manifest-warm-taupe.webmanifest','./icon-192-warm-taupe.png','./icon-512-warm-taupe.png','./icon-maskable-512-warm-taupe.png','./apple-touch-icon-warm-taupe.png'])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(
    fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html')))
  );
});

const CACHE="fraudshield-v6";
const QR="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js";
const FILES=["./","./index.html","./manifest.json","./config.js","./account.js","./icon-192.png","./icon-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(async c=>{
    await c.addAll(FILES);
    await c.add(new Request(QR,{mode:"no-cors"})).catch(()=>{});
  }));
  self.skipWaiting();
});

self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(k=>k.startsWith("fraudshield-")&&k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});

// Сначала интернет (чтобы обновления доходили), без интернета - из кэша
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  // Ответы базы данных не кэшируем: там личные данные
  const u=new URL(e.request.url);
  if(u.origin!==location.origin && u.hostname!=="cdn.jsdelivr.net") return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok||r.type==="opaque"){
      const copy=r.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy));
    }
    return r;
  }).catch(()=>caches.match(e.request)));
});

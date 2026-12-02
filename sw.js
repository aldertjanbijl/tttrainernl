// Service worker: maakt de app offline bruikbaar.
// Bij elke wijziging van de app: verhoog de versie hieronder.
const CACHE="tttrainernl-v0.20";
const SHELL=["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./img/logo.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Netwerk eerst (zodat je altijd de nieuwste versie krijgt); bij geen of traag netwerk: de opgeslagen versie.
self.addEventListener("fetch",e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=="GET"||url.origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const net=await Promise.race([fetch(e.request),new Promise((_,rej)=>setTimeout(()=>rej(new Error("traag")),4000))]);
      if(net&&net.ok)cache.put(e.request,net.clone());
      return net;
    }catch(err){
      const hit=await cache.match(e.request,{ignoreSearch:true});
      if(hit)return hit;
      throw err;
    }
  })());
});

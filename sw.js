const CACHE="m-onais-pwa-v52";
const CORE=["./","./index.html","./admin.html","./app.html","./manifest.webmanifest","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png"];
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin)return;
 if(req.mode==="navigate"){
  event.respondWith((async()=>{
   try{
    const fresh=await fetch(req,{cache:"no-store"});
    if(fresh.ok){const copy=fresh.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}
    return fresh;
   }catch(error){
    const cached=await caches.match(req)||await caches.match("./index.html");
    if(cached)return cached;
    return new Response("M.Onais is temporarily unavailable. Please check your internet connection and try again.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
   }
  })());
 }else{
  event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{
   if(res.ok)caches.open(CACHE).then(cache=>cache.put(req,res.clone()));
   return res;
  })));
 }
});
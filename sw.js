const CACHE="m-onais-pwa-v85";
const CORE=[
 "./","./index.html","./admin.html","./all-products.html","./app.html",
 "./manifest.webmanifest","./admin-animation-studio.js?v=1","./animation-studio.js?v=1","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png"
];

self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});

self.addEventListener("activate",event=>{
 event.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
   .then(()=>self.clients.claim())
 );
});

self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin)return;

 if(request.mode==="navigate"){
  event.respondWith((async()=>{
   try{
    const fresh=await fetch(request,{cache:"no-store"});
    if(fresh.ok)caches.open(CACHE).then(cache=>cache.put(request,fresh.clone()));
    return fresh;
   }catch(error){
    const cached=await caches.match(request)||await caches.match("./index.html");
    if(cached)return cached;
    return new Response("M.Onais is temporarily unavailable. Please check your internet connection and try again.",{
     status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}
    });
   }
  })());
  return;
 }

 const isImage=request.destination==="image"||/\.(?:avif|webp|png|jpe?g|gif|svg)$/i.test(url.pathname);
 if(isImage){
  /* Keep the protected main M.Onais banner on its original fresh-network path. */
  const protectedBrandBanner=url.pathname.endsWith("/wide_vibrant_commercial_banner_on_a_blue_dynamic_b(1)-1.png");
  if(protectedBrandBanner){
   event.respondWith((async()=>{
    try{
     const fresh=await fetch(request,{cache:"no-cache"});
     if(fresh.ok)caches.open(CACHE).then(cache=>cache.put(request,fresh.clone()));
     return fresh;
    }catch(error){
     const cached=await caches.match(request);
     if(cached)return cached;
     return Response.error();
    }
   })());
   return;
  }
  /* Other same-origin images: serve a cached copy immediately and refresh it in the background. */
  const cachedPromise=caches.match(request);
  const refreshPromise=fetch(request,{cache:"no-cache"}).then(async response=>{
   if(response.ok){
    const cache=await caches.open(CACHE);
    await cache.put(request,response.clone());
   }
   return response;
  });
  event.waitUntil(refreshPromise.then(()=>undefined).catch(()=>undefined));
  event.respondWith(cachedPromise.then(cached=>cached||refreshPromise).catch(async()=>{
   return await caches.match(request)||Response.error();
  }));
  return;
 }

 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
  if(response.ok)caches.open(CACHE).then(cache=>cache.put(request,response.clone()));
  return response;
 })));
});

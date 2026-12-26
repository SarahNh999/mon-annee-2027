'use strict';
// Stable cache: future content-only updates can replace index.html alone.
// Navigation is network-first; the last successfully fetched app shell is saved for offline use.
const CACHE='mon-annee-2027-v81-20261226';
const absolute=(file)=>new URL(file,self.registration.scope).href;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-v81-180.png','./icon-v81-192.png','./icon-v81-512.png','./icon-v81-maskable-512.png'].map(absolute);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mon-annee-2027-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(req,{cache:'no-cache'});
    if(!response.ok)throw Error('network');
    // Update offline snapshot only for the actual app entry point, not arbitrary pages.
    if([new URL(absolute('./')).pathname,new URL(absolute('./index.html')).pathname].includes(u.pathname)&&/text\/html/i.test(response.headers.get('content-type')||'')){
     try{const c=await caches.open(CACHE);await c.put(absolute('./index.html'),response.clone())}catch(e){/* a full storage quota must not block an online page */}
    }
    return response;
   }catch(e){return (await caches.match(absolute('./index.html')))||Response.error()}
  })());return;
 }
 if(ASSETS.includes(req.url)){event.respondWith(caches.match(req).then(cached=>cached||fetch(req)))}
});

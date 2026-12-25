'use strict';
const CACHE='mon-annee-2027-v2-20261225';
const absolute=(file)=>new URL(file,self.registration.scope).href;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'].map(absolute);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mon-annee-2027-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{const req=event.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).then(response=>{if(!response.ok)throw Error('network');return response}).catch(()=>caches.match(absolute('./index.html')).then(r=>r||Response.error())));return;}
 if(ASSETS.includes(req.url)){event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));}
});

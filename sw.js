'use strict';
const scopeURL=new URL(self.registration.scope);
const prefix='nexus27:'+scopeURL.pathname+':';
const cacheName=prefix+'122cc1a9e34703f6';
const assets=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./assets/favicon.svg','./assets/apple-touch-icon.png'];
const urls=assets.map(p=>new URL(p,scopeURL).href);
self.addEventListener('install',ev=>ev.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',ev=>{if(ev.data==='APPLY_UPDATE')ev.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',ev=>{
 const req=ev.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==scopeURL.origin)return;
 const root=u.pathname===scopeURL.pathname||u.pathname===scopeURL.pathname+'index.html';
 if(!root&&!urls.includes(u.href))return;
 ev.respondWith((async()=>{const cache=await caches.open(cacheName);const response=await cache.match(root?urls[1]:req.url);return response||fetch(req)})());
});

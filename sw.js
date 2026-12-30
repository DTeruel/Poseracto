const CACHE="poseracto-v42";
const ASSETS=["./index.html","./style.css?v=42","./engine.js?v=42","./app.js?v=42","./gizmo.js?v=42","./manifest.json?v=42","./icon-192.png","./icon-512.png"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(path=>new Request(path,{cache:"reload"})));await self.skipWaiting()})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith("poseracto-v")&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 // Version checks must go to the server, never to the offline shell.
 if(u.searchParams.has("_pa_check"))return;
 if(req.mode==="navigate"){
  event.respondWith((async()=>{try{const response=await fetch(req,{cache:"no-store"});if(response.ok)return response;throw Error("Network")}catch{const saved=await caches.match(new URL("./index.html",self.registration.scope));return saved||Response.error()}})());return
 }
 const relative=u.href.slice(self.registration.scope.length);
 if(!ASSETS.includes("./"+relative))return;
 event.respondWith((async()=>{const hit=await caches.match(req);return hit||fetch(req)})())
});
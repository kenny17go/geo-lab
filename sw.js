const version='geo-lab-v1.3-1'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./index.html','./style.css','./areas.js','./app.js','./data.js','./rivers.js','./tw.webp','./icon.svg','./180.png','./192.png','./512.png','./manifest.webmanifest'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('geo-lab-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 e.respondWith(caches.open(version).then(c=>c.match(e.request.mode==='navigate'?'./index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}

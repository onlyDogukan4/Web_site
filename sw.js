const C='moderra-app-v1',SHELL=['/app','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;
e.respondWith(fetch(e.request).then(r=>{if(u.pathname==='/app'){const cp=r.clone();caches.open(C).then(c=>c.put('/app',cp));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/app'))));});

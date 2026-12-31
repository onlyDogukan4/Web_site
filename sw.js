const C='asmali-app-v3',SHELL=['/app','/manifest.webmanifest','/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
// Yalnızca yönetim uygulaması çevrimdışı açılır; mağaza sayfalarına dokunulmaz.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!SHELL.includes(u.pathname))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const cp=r.clone();caches.open(C).then(c=>c.put(u.pathname,cp));}return r;}).catch(()=>caches.match(u.pathname)));});
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch{}
e.waitUntil(self.registration.showNotification(d.title||'Asmalı Ambalaj',{body:d.body||'',icon:'/icon-192.png',badge:'/icon-192.png',tag:d.tag,renotify:!!d.tag,requireInteraction:true,vibrate:[200,100,200],data:{url:d.url||'/app'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data?.url||'/app',location.origin).href;
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const w=l.find(c=>/\/(app|admin)/.test(new URL(c.url).pathname));return w?w.focus():clients.openWindow(url);}));});

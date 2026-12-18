const C='obvio-v6',F=['./','index.html','app.js','tema.js','manifest.json','icon.svg','vendor/supabase.js','vendor/jspdf.umd.min.js','vendor/jszip.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const guardar=x=>{if(x&&x.ok){const k=x.clone();caches.open(C).then(c=>c.put(e.request,k))}return x};   // solo se guardan respuestas correctas (nunca un error 404)
if(u.pathname.indexOf('/vendor/')>-1){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(guardar)));return}
e.respondWith(fetch(e.request).then(guardar).catch(()=>caches.match(e.request)))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}
e.waitUntil(self.registration.showNotification(d.title||'Obvio!',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus'in c)return c.focus()}return clients.openWindow(e.notification.data.url)}))});

const C='hesab-v16',F=['./','index.html','app.css?v=16','icons.js?v=16','app.js?v=16','sync.js?v=16','lock.js?v=16','config.js?v=16','firebase.js?v=16','Vazirmatn.woff2','icon.svg','icon.svg?v=16','icon.png?v=16','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hesab-')&&x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.open(C).then(c=>c.match(e.request))))});

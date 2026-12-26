const C='hesab-v17',F=['./','index.html','app.css?v=17','icons.js?v=17','app.js?v=17','sync.js?v=17','lock.js?v=17','config.js?v=17','firebase.js?v=17','Vazirmatn.woff2','icon.svg','icon.svg?v=17','icon.png?v=17','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hesab-')&&x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.open(C).then(c=>c.match(e.request))))});

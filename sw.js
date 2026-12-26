const C='hesab-v20',F=['./','index.html','app.css?v=20','i18n.js?v=20','icons.js?v=20','app.js?v=20','sync.js?v=20','lock.js?v=20','config.js?v=20','firebase.js?v=20','Vazirmatn.woff2','icon.svg','icon.svg?v=20','icon.png?v=20','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hesab-')&&x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.open(C).then(c=>c.match(e.request))))});

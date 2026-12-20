// Network first, so updates show straight away; falls back to the saved copy offline.
const C='readease-3',CORE=['./','index.html','styles.css','config.js','books.js','auth.js','app.js','manifest.webmanifest','library/catalog.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('readease-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 // Only the app, its library, fonts and the sign-in code are saved. Login traffic is never touched.
 const h=new URL(e.request.url);if(h.origin!==location.origin&&!['fonts.googleapis.com','fonts.gstatic.com'].includes(h.host)&&!(h.host==='www.gstatic.com'&&h.pathname.startsWith('/firebasejs/')))return;
 // Book texts carry a version (?v=), so a saved copy is always right: use it first, and drop older versions.
 const u=new URL(e.request.url);if(u.searchParams.has('v')){e.respondWith(caches.open(C).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok){const k=r.clone();e.waitUntil((async()=>{for(const q of await c.keys())if(new URL(q.url).pathname===u.pathname&&q.url!==e.request.url)await c.delete(q);await c.put(e.request,k)})())}return r}));return}
 e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});

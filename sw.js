// Codice sempre fresco dalla rete, modelli e font dalla memoria: il gioco si installa e parte anche senza connessione
const V='zt-12270616',FISSI=/\/(m|c|f|i|lib)\//;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./','game.js?v=12270610','beast.js?v=12270610','manifest.json','lib/three.module.min.js'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const salva=r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r};
 e.respondWith(FISSI.test(u.pathname)?caches.match(e.request).then(r=>r||fetch(e.request).then(salva)):fetch(e.request,{cache:'no-cache'}).then(salva).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});

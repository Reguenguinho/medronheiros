const APP='app-v4';
const FILES=['./','index.html','medronheiros.json','manifest.json','leaflet.js','leaflet.css','icon-192.png','icon-512.png','limites.json'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==APP&&n!=='tiles').map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  if(u.includes('/World_Imagery/MapServer/tile/')){
    // satélite: primeiro o que está guardado; se não houver, vai à rede e guarda
    e.respondWith(caches.open('tiles').then(c=>c.match(u).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(u,r.clone());return r}))));
    return;
  }
  // só os ficheiros da própria app; a base de dados (supabase) passa direto
  if(e.request.method!=='GET'||new URL(u).origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(APP).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});

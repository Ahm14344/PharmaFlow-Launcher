/* PharmaFlow launcher: instant start and offline shell. The portal itself always loads live. */
const CACHE='pf-launcher-v6.5.76-page1156-20261222-speedlive';
const SHELL=['./','./index.html','./manifest.webmanifest','./pharmaflow-icon-180.png','./pharmaflow-icon-192.png','./pharmaflow-icon-512.png','./app/index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>{const hadOld=k.some(x=>x!==CACHE);return Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x))).then(()=>self.clients.claim()).then(()=>hadOld?self.clients.matchAll({type:'window'}):[]).then(cs=>Promise.all(cs.map(c=>c.navigate(c.url).catch(()=>null))));}));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/trial')||u.pathname.includes('/review4'))return; // trial pages: never intercepted, never cached
  if(u.pathname.endsWith('version.json')){e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));return;}
  // Network-first for the Launcher document itself: a stale cached index must
  // never be served again (the pre-29/11 original Launcher came from this cache).
  if((u.pathname.endsWith('index.html')&&!u.pathname.includes('/app/'))||u.pathname.endsWith('/PharmaFlow-Launcher/')){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request)));return;}
  // Stale-while-revalidate: open instantly from cache, refresh in the background.
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return r;}).catch(()=>hit);
    return hit||net;
  }));
});

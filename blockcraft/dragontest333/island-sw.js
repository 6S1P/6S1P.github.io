// Scoped to Dragon 333. Never intercept account requests or store player data.
const home=self.registration.scope,html=home+'index.html',cacheName='island-333-shell-v1';
const art=new Set(['island-dusk.png','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest'].map(f=>home+f));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const pending=new Map();
function refresh(url){
  if(pending.has(url))return pending.get(url);
  const task=(async()=>{
    const response=await fetch(url,{cache:'no-cache',credentials:'omit'});
    if(response.ok&&!response.redirected){
      const copy=response.clone();
      if(url===html){
        const page=await copy.text();
        if(!page.includes("prepareIslandAccount('island-dragontest333')")||!page.includes('</html>'))throw Error('Incomplete page');
      }
      const cache=await caches.open(cacheName).catch(()=>null);
      if(cache)await cache.put(url,response.clone()).catch(()=>{});
    }
    return response;
  })().finally(()=>pending.delete(url));
  pending.set(url,task);
  return task;
}
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET'||!r.url.startsWith(home))return;
  const u=new URL(r.url),base=u.origin+u.pathname;
  const page=r.mode==='navigate'&&(base===home||base===html);
  if(!page&&!art.has(r.url))return;
  const url=page?html:r.url;
  const cached=caches.match(url,{cacheName}).catch(()=>null);
  // The mobile frame shares its parent's copy. Refresh the shell once per top-level visit.
  const network=cached.then(hit=>{
    if(!hit||page&&!u.searchParams.has('frame')||!page&&r.cache==='reload')return refresh(url);
  });
  event.waitUntil(network.catch(()=>{}));
  event.respondWith((async()=>{
    const hit=await cached;
    if(hit){
      if(page&&r.cache==='reload'){
        const latest=await Promise.race([network.catch(()=>null),new Promise(ok=>setTimeout(ok,700))]);
        if(latest?.ok)return latest.clone();
      }
      return hit;
    }
    try{return (await network).clone();}catch{return fetch(r);}
  })());
});
// Warm the shell after the first launch even if this worker didn't handle that navigation.
self.addEventListener('message',e=>{
  if(e.data==='warm')e.waitUntil(Promise.all([html,home+'island-dusk.png'].map(async url=>{
    if(!await caches.match(url,{cacheName}))await refresh(url);
  })).catch(()=>{}));
});

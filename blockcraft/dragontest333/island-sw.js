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
      const cache=await caches.open(cacheName).catch(()=>null);
      if(url===html){
        const page=await response.clone().text();
        if(!page.includes("prepareIslandAccount('island-dragontest333')")||
          !page.includes('watchIslandUpdates(islandScript,')||!page.trimEnd().endsWith('</html>'))throw Error('Incomplete page');
        const old=await cache?.match(url);
        if(old&&Date.parse(old.headers.get('last-modified'))>Date.parse(response.headers.get('last-modified')))return old;
      }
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

// A 333 release may replace only the inline world patch. Compare the script
// that actually runs, independently of the encrypted base bundle or its URL.
async function checkRelease(client){
  if(!client?.url.startsWith(home))return;
  const response=await refresh(html);
  if(!response.ok||response.redirected)return;
  const stored=await caches.match(html,{cacheName});
  if(!stored)return;
  const text=(await stored.text()).replace(/\r/g,'');
  if(text!==(await response.clone().text()).replace(/\r/g,''))return;
  const start=text.lastIndexOf('<script>'),end=text.lastIndexOf('</script>');
  if(start<0||end<=start||!text.trimEnd().endsWith('</html>'))return;
  const code=text.slice(start+8,end);
  if(!code.includes('window.islandClientReady=true;')||!code.includes('watchIslandUpdates('))return;
  const version=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code)))).join('.');
  client.postMessage({type:'island-333-version',version,modified:Date.parse(stored.headers.get('last-modified'))});
}
self.addEventListener('message',e=>{
  if(e.data==='check-333')e.waitUntil(checkRelease(e.source).catch(()=>{}));
});
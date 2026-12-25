// Opens the page at once on a slow or dead connection. The page itself (index.html, function keep) decides what is stored here.
const HOME=new URL('./',self.location).href,WAIT=1200;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),h=u.origin+u.pathname;
  if(e.request.mode!=='navigate'||(h!==HOME&&h!==HOME+'index.html'))return;
  e.respondWith((async()=>{
    const net=fetch(e.request),had=await caches.match(HOME,{cacheName:'blockcraft-legacy'}).catch(()=>null);
    if(!had)return net;
    net.catch(()=>0);const built=async r=>+((/BUILT=(\d+);/.exec(await r.clone().text())||[])[1]||0);
    try{return await Promise.race([net.then(async r=>{if(!r.ok||await built(r)<await built(had))throw 0;return r;}),new Promise((_,no)=>setTimeout(no,WAIT))]);}
    catch(x){return had;}
  })());
});

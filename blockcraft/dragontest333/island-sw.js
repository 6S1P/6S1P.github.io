// Scoped to Dragon 333. Never intercept account requests or store player data.
const home=self.registration.scope,html=home+'index.html',cacheName='island-333-shell-v1';
const art=new Set(['island-dusk.png','island-moonrise.webp','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest'].map(f=>home+f));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const phone="<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta name=\"robots\" content=\"noindex,nofollow\">\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=overlays-content\">\n<meta name=\"mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\"><meta name=\"theme-color\" content=\"#000000\">\n<title>Islands</title>\n<meta name=\"apple-mobile-web-app-title\" content=\"Islands\">\n<link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"./apple-touch-icon.png\">\n<link rel=\"icon\" type=\"image/png\" sizes=\"192x192\" href=\"./icon-192.png\">\n<link rel=\"manifest\" href=\"./manifest.webmanifest\">\n<link rel=\"preconnect\" href=\"https://blockcraft-island-login.pages.dev\" crossorigin>\n<style>body{margin:0;overflow:hidden;background:#0a1928}#sideways{position:fixed;left:0;top:0;border:0;transform-origin:0 0}</style></head><body><script>\n// The install event belongs to the top-level page, even when the game is rotated in a frame.\nif(window===window.top){\n  // Clean old bookmarks on the visible page, including the phone's outer shell.\n  if(window.location?.hostname==='playislands.net'){\n    const url=new URL(location.href);\n    url.searchParams.delete('room');\n    if(url.pathname==='/index.html'&&!url.searchParams.has('update333'))url.pathname='/';\n    if(url.href!==location.href)history.replaceState(history.state,'',url);\n  }\n  window.addEventListener('beforeinstallprompt',event=>{\n    event.preventDefault();\n    window.islandPrompt=event;\n    window.dispatchEvent(new Event('island-install-ready'));\n  });\n  window.addEventListener('appinstalled',()=>{\n    window.islandInstalled=true;\n    window.islandPrompt=null;\n    window.dispatchEvent(new Event('island-install-ready'));\n  });\n  // The root worker caches the main launcher only.\n  if(navigator.serviceWorker&&!window.location?.pathname?.startsWith('/test/')){\n    const sw=navigator.serviceWorker;\n    const first=!sw.controller||!sw.controller.scriptURL.endsWith('/island-sw.js');\n    // A first visit can otherwise fetch the entire page twice while the\n    // bundle is still arriving. The rotated game signals its parent too.\n    const playable=new Promise(ok=>window.addEventListener('island-playable',ok,{once:true}));\n    sw.register('./island-sw.js',{scope:'./'}).then(reg=>{\n      if(document.documentElement.className==='shell'||'ontouchstart' in window&&matchMedia('(pointer:coarse)').matches){\n        sw.ready.then(active=>{if(active.scope===reg.scope)active.active?.postMessage('phone');});\n      }\n      if(!first){\n        // Check for new releases on an idle sign-in screen. During a join\n        // the game takes over this check once it has opened.\n        setTimeout(()=>{\n          const game=document.getElementById('sideways')?.contentWindow||window;\n          if(!game.islandAccount&&game.document.querySelector('#acct:not(.quick) #acGo:not(:disabled)'))\n            sw.controller?.postMessage('check-333');\n        },4500);\n        return;\n      }\n      // A player can return before the first join completes. Let the worker\n      // reuse this navigation from the HTTP cache without a second transfer.\n      const parsed=document.readyState==='loading'\n        ?new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true})):Promise.resolve();\n      Promise.all([parsed,sw.ready]).then(([,active])=>{\n        const revision=window.dragon333Version;\n        if(revision&&active.scope===reg.scope)active.active?.postMessage({prime333:revision});\n      }).catch(()=>{});\n      const warm=()=>sw.ready.then(active=>{if(active.scope===reg.scope)active.active?.postMessage('warm');});\n      playable.then(warm);\n    }).catch(()=>{});\n  }\n}\ndocument.documentElement.className='shell';\n(()=>{\n  if(document.documentElement.className==='shell'){\n    const f=document.createElement('iframe'),u=new URL(location.href),probe=document.createElement('div');f.id='sideways';f.title='Island';f.allow='fullscreen; autoplay; screen-wake-lock';\n    probe.style.cssText='display:block;visibility:hidden;position:fixed;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';\n    u.searchParams.set('frame','1');f.src=u.href; // another address, because a page may not always hold itself\n    let W0=0,up0=false;const fit=()=>{\n      const w=innerWidth,h=innerHeight,up=w===W0?up0:h>w;W0=w;up0=up; // the same width: only the keyboard came or went\n      f.style.width=(up?h:w)+'px';f.style.height=(up?w:h)+'px';f.style.transform=up?'translateX('+w+'px) rotate(90deg)':'none';\n      const c=getComputedStyle(probe),e=[c.paddingLeft,c.paddingTop,c.paddingRight,c.paddingBottom],r=up?[e[1],e[2],e[3],e[0]]:e; // notch and home line, seen from the game: left, top, right, bottom\n      try{['--sl','--st','--sr','--sb'].forEach((k,i)=>f.contentDocument.documentElement.style.setProperty(k,r[i]));}catch(x){}\n      scrollTo(0,0);keys();\n    };\n    // the keyboard always lies at the bottom of the phone: below the game, or on its right when the phone is upright\n    const V=window.visualViewport,keys=()=>{const k=V&&Math.abs(V.scale-1)<0.05?Math.max(0,Math.round(innerHeight-V.height)):0,q=k>80?k+'px':'0px';if(k>80&&V.offsetTop>0)scrollTo(0,0);try{const s=f.contentDocument.documentElement.style;s.setProperty('--kr',up0?q:'0px');s.setProperty('--kb',up0?'0px':q);}catch(x){}};\n    if(V){V.addEventListener('resize',keys);V.addEventListener('scroll',keys);}\n    document.body.append(probe,f);fit();f.addEventListener('load',fit);addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300));\n    return;\n  }\n\n})();\n</script></body></html>",phoneFlag=home+'island-phone';
const pending=new Map();
const tag=r=>(r.headers.get('etag')||'').replace(/^W\//,'');
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
async function incremental(old){
  // A one-byte probe checks the canonical page even if another publisher
  // replaced only index.html. Never install an unverified partial response.
  const opts={cache:'no-store',credentials:'omit',redirect:'error'};
  const probe=await fetch(html,{...opts,headers:{Range:'bytes=0-0'}});
  if(probe.status===200)return probe;
  if(probe.status!==206||!tag(probe))return;
  if(tag(probe)===tag(old))return old;
  const modified=probe.headers.get('last-modified');
  const size=Number(/^bytes 0-0\/(\d+)$/.exec(probe.headers.get('content-range'))?.[1]);
  if(!modified||!size||size>8000000)return;
  const res=await fetch(home+'island-delta.json',opts);
  // Pages timestamps the files sequentially, sometimes across a second boundary.
  const skew=Math.abs(Date.parse(res.headers.get('last-modified'))-Date.parse(modified));
  if(!res.ok||!Number.isFinite(skew)||skew>5000)return;
  const patch=await res.json();
  if(patch.size!==size)return;
  const base=new Uint8Array(await old.clone().arrayBuffer()),digest=await sha(base);
  let bytes=base;
  if(digest!==patch.to){
    if(patch.from!==digest||!patch.parts?.length)return;
    bytes=new Uint8Array(size);
    let offset=0;
    for(const part of patch.parts){
      const block=typeof part==='string'?Uint8Array.from(atob(part),c=>c.charCodeAt(0)):base.subarray(part[0],part[0]+part[1]);
      bytes.set(block,offset);offset+=block.length;
    }
    if(offset!==size||await sha(bytes)!==patch.to)return;
  }
  if(bytes.length!==size)return;
  return new Response(bytes,{headers:{'Content-Type':'text/html; charset=utf-8','ETag':tag(probe),'Last-Modified':modified}});
}

function completePage(page){
  return page.includes('mapProtocol:1')&&page.includes("prepareIslandAccount('island-dragontest333')")&&
    page.includes('watchIslandUpdates(islandScript,')&&page.trimEnd().endsWith('</html>');
}
function refresh(url){
  if(pending.has(url))return pending.get(url);
  const task=(async()=>{
    const cache=await caches.open(cacheName).catch(()=>null);
    let old=url===html&&await cache?.match(url);
    // A pre-map launcher cannot sign in. Never reuse its ETag or delta.
    if(old&&!completePage(await old.clone().text()))old=null;
    const updated=old&&await incremental(old).catch(()=>null);
    if(old&&updated===old)return old;
    const response=updated||await fetch(url,{cache:'no-cache',credentials:'omit'});
    if(response.ok&&!response.redirected){
      if(url===html){
        const page=await response.clone().text();
        if(!completePage(page))throw Error('Incomplete page');
        if(old){
          const patch=text=>Number(text.match(/window\.dragon333Version="0\.1\.(\d+)"/)?.[1]);
          if(patch(page)<patch(await old.clone().text()))return old;
        }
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
  // Retired GitHub bookmarks, including installed shortcuts and phone frames.
  // Do not read a stale playable shell or intercept the domain's navigations.
  if(page&&u.hostname==='6s1p.github.io'){
    event.respondWith(new Response(null,{status:410,headers:{'Cache-Control':'no-store'}}));
    return;
  }
  if(!page&&!art.has(r.url))return;
  const url=page?html:r.url;
  const cached=caches.match(url,{cacheName}).catch(()=>null);
  // The running game checks releases after launch. A reload must not wait
  // for the CDN or start competing with the account and game downloads.
  // A missing navigation shell should stream from the proxied homepage.
  // Keep /index.html for update checks and never cache a partial page.
  if(page){
    const force=u.searchParams.get('update333')==='1';
    const rotated=phone&&r.destination==='document'&&!u.searchParams.has('frame')&&
      (r.headers.get('sec-ch-ua-mobile')==='?1'||/Android|iPhone|iPad|iPod/.test(self.navigator.userAgent)||
        caches.match(phoneFlag,{cacheName}).catch(()=>null));
    const network=(async()=>{
      if(force||await rotated||await cached)return;
      const response=await fetch(home,{cache:'no-cache',credentials:'omit',redirect:'error'});
      if(!response.ok||!response.headers.get('content-type')?.startsWith('text/html'))throw Error('Missing homepage');
      return response;
    })();
    event.waitUntil(network.then(async response=>{
      if(!response)return;
      const copy=response.clone();
      if(!completePage(await copy.clone().text()))return;
      const cache=await caches.open(cacheName);
      if(!pending.has(html)&&!await cache.match(html))await cache.put(html,copy);
    }).catch(()=>{}));
    event.respondWith((async()=>{
      if(await rotated)return new Response(phone,{headers:{'Content-Type':'text/html; charset=utf-8'}});
      // Only bypass the local shell on a protocol mismatch. The normal
      // path stays local, including when the device has a slow connection.
      const hit=await cached;
      if(hit){
        const text=await hit.clone().text();
        // Migrate pre-check launchers once, even when they support the map.
        if(!completePage(text))return refresh(html);
        if(!force&&text.includes('window.islandReleaseCheck'))return hit;
        // A failed update must not strand a compatible launcher on an error page.
        const fresh=await refresh(html).catch(()=>null);
        return fresh?.ok&&!fresh.redirected?fresh:hit;
      }
      if(force)return refresh(html);
      try{return await network;}catch{return refresh(html);}
    })());
    return;
  }
  const network=cached.then(hit=>{
    if(!hit||r.cache==='reload')return refresh(url);
  });
  event.waitUntil(network.catch(()=>{}));
  event.respondWith((async()=>{
    const hit=await cached;
    if(hit)return hit;
    try{return (await network).clone();}catch{return fetch(r);}
  })());
});
// On the first navigation there is no worker yet. Copy only the complete
// static page of this release from the HTTP cache. Never fetch a new copy
// here, store request parameters, or replace a previously verified shell.
async function primeNavigation(client,revision){
  if(!client?.url.startsWith(home)||!/^\d+\.\d+\.\d+$/.test(revision))return;
  const url=new URL(client.url);
  const page=url.origin+url.pathname;
  if(page!==home&&page!==html)return;
  const cache=await caches.open(cacheName);
  if(await cache.match(html))return;
  const res=await fetch(page,{cache:'only-if-cached',mode:'same-origin',credentials:'omit',redirect:'error'});
  if(res.status!==200||res.redirected||!res.headers.get('content-type')?.startsWith('text/html'))return;
  const text=await res.clone().text();
  if(!completePage(text)||!text.includes('window.dragon333Version="'+revision+'";'))return;
  if(!await cache.match(html)&&!pending.has(html))await cache.put(html,res);
}
// Warm the shell after the first launch even if this worker didn't handle that navigation.
self.addEventListener('message',e=>{
  if(e.data?.prime333)e.waitUntil(primeNavigation(e.source,e.data.prime333).catch(()=>{}));
  if(e.data==='phone'&&e.source?.url.startsWith(home)){
    e.waitUntil(caches.open(cacheName).then(async c=>{if(!await c.match(phoneFlag))await c.put(phoneFlag,new Response('1'));}).catch(()=>{}));
  }
  if(e.data==='warm')e.waitUntil(Promise.all([html,home+'island-dusk.png',home+'island-moonrise.webp'].map(async url=>{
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

// Blockcraft networking: one shared world with no server of our own. Two kinds of free public service are used:
//  - LIVE (an MQTT broker): positions, animals, chat and block changes, a fraction of a second after they happen.
//    The broker silently drops anything above 10 messages/s per player, so everything is packed into a few frames.
//  - STORES (Nostr relays): keep the world while nobody is online. Several at once; any one of them is enough.
//    They are also the spare line: some networks block the broker's port. Whoever cannot reach it talks through the
//    stores once a second, in messages they pass on but do not keep, and everybody who hears that answers there too.
//    Everybody also says hello there now and then: whoever hears a hello from somebody the broker never brings
//    (seen in tests: two connected players who did not hear each other for 45 s, cause unknown) uses it as well.
//  - DIRECT (WebRTC, off unless the player wants it): browsers of friends talk to each other, see createDirect. Never needed, only faster.
// Every changed block is a last-writer-wins cell {type, timestamp}, grouped per chunk. Merging is order-independent,
// so the stores, every visitor's own copy (IndexedDB) and live changes all converge to the same world.
// No game code in here; index.html talks to it through createNet().
(function(root){
'use strict';
const enc=new TextEncoder(),dec=new TextDecoder();
const WH=400,DAY_MS=864e5;

// ---- minimal MQTT 3.1.1 client (QoS 0) -------------------------------------------------------------
const mstr=s=>{const b=enc.encode(s);return [b.length>>8,b.length&255,...b];};
function packet(head,parts){
  let n=0;for(const p of parts)n+=p.length;
  const len=[];let m=n;do{let x=m%128;m=Math.floor(m/128);if(m)x|=128;len.push(x);}while(m);
  const out=new Uint8Array(1+len.length+n);
  out[0]=head;out.set(len,1);
  let o=1+len.length;for(const p of parts){out.set(p,o);o+=p.length;}
  return out;
}
// Splits the byte stream into MQTT packets; a packet may span several WebSocket frames.
function makeParser(onPacket){
  let buf=new Uint8Array(0);
  return chunk=>{
    if(buf.length){const j=new Uint8Array(buf.length+chunk.length);j.set(buf);j.set(chunk,buf.length);buf=j;}
    else buf=chunk;
    let o=0;
    for(;;){
      let p=o+1,n=0,mul=1,x=128;
      while(p<buf.length&&(x&128)&&p-o<5){x=buf[p++];n+=(x&127)*mul;mul*=128;}
      if(x&128){if(p-o>=5)throw new Error('bad MQTT length');break;}
      if(p+n>buf.length)break;
      onPacket(buf[o],buf.subarray(p,p+n));
      o=p+n;
    }
    buf=buf.slice(o);
  };
}
class Link{
  constructor(url,o){this.url=url;this.o=o;this.up=false;this.wait=1000;this.open();}
  open(){ // some connections hang, some are just slow: every two seconds try one more beside the others, the first to answer stays
    this.tries=new Set();
    this.late=setInterval(()=>{if(this.tries.size<4)this.dial();},2000);
    this.dial();
  }
  lost(){
    const was=this.up;this.up=false;this.ws=null;clearInterval(this.ping);clearInterval(this.late);
    if(was)this.o.onDown(this);
    if(!this.closed)this.timer=setTimeout(()=>this.open(),this.wait*(0.7+Math.random()*0.6));
    this.wait=Math.min(60000,this.wait*2);
  }
  dial(){
    const o=this.o;let ws,t;
    const gone=()=>{
      clearTimeout(t);
      const mine=this.tries.delete(ws);
      if(this.ws===ws||(mine&&!this.ws&&!this.tries.size))this.lost();
    };
    const quit=()=>{ws.onclose=null;gone();try{if(ws.readyState===1)ws.send(Uint8Array.of(0xE0,0));ws.close();}catch(e){}};
    try{ws=new WebSocket(this.url,'mqtt');}catch(e){ws={};this.tries.add(ws);return gone();}
    ws.quit=quit;this.tries.add(ws);ws.binaryType='arraybuffer';
    t=setTimeout(()=>{if(this.ws!==ws)quit();},20000);
    ws.onclose=gone;ws.onerror=()=>{};
    ws.onopen=()=>ws.send(packet(0x10,[mstr('MQTT'),[4,0x06,0,180],
      mstr('bc'+o.id+Math.random().toString(36).slice(2,8)),mstr(o.root+'/x/'+o.id),[0,1,49]]));
    const parse=makeParser((h,b)=>{
      const type=h>>4;
      if(type===2){
        if(b[1]!==0||this.ws){quit();return;}
        this.ws=ws;clearTimeout(t);clearInterval(this.late);this.tries.delete(ws);
        for(const w of [...this.tries])w.quit();
        this.up=true;this.wait=1000;
        ws.send(packet(0x82,[[0,1],mstr(o.root+'/#'),[0]]));
        this.last=this.upAt=Date.now();
        this.ping=setInterval(()=>{
          if(Date.now()-this.last>150000){this.drop();return;}
          this.raw(Uint8Array.of(0xC0,0));
        },45000);
        o.onUp(this);
      }else if(type===3){
        const tl=b[0]<<8|b[1],topic=dec.decode(b.subarray(2,2+tl));
        const skip=(h>>1&3)?2:0;
        if(topic.startsWith(o.root+'/'))try{o.onMsg(this,topic.slice(o.root.length+1),b.subarray(2+tl+skip));}catch(err){console.warn('net: bad message',err);} // must not cut the line
      }
    });
    ws.onmessage=e=>{
      if(this.ws&&this.ws!==ws)return;
      this.last=Date.now();
      try{parse(new Uint8Array(e.data));}catch(err){console.warn('net:',err);quit();}
    };
  }
  wake(){ // the page was asleep or the network changed: is the line still alive? A dead one says nothing by itself
    if(this.closed)return;
    if(!this.up){this.wait=1000;if(this.tries.size){if(this.tries.size<4)this.dial();}else{clearTimeout(this.timer);clearInterval(this.late);this.open();}return;}
    const ws=this.ws,had=this.last;this.raw(Uint8Array.of(0xC0,0));
    setTimeout(()=>{if(this.ws!==ws||this.last!==had)return;this.wait=300;this.drop();},2500);
  }
  drop(){const w=this.ws;if(w){try{w.close();}catch(e){}if(w.onclose)w.onclose();}}
  raw(b){if(this.up&&this.ws&&this.ws.readyState===1){this.ws.send(b);return true;}return false;}
  pub(topic,body){return this.raw(packet(0x30,[mstr(this.o.root+'/'+topic),body]));}
  close(){this.closed=true;clearTimeout(this.timer);clearInterval(this.late);for(const w of [...this.tries])w.quit();this.drop();}
}

// ---- block changes: last-writer-wins cells grouped by chunk ----------------------------------------
class EditStore{
  constructor(okBlock){this.okBlock=okBlock;this.map=new Map();this.clock=0;}
  now(){return this.clock=Math.max(Date.now(),this.clock+1);}
  static key(dim,x,z){return dim+'/'+(x>>4)+'/'+(z>>4);}
  static idx(x,y,z){return (x&15)+(z&15)*16+y*256;}
  put(key,i,t,ts){ // true when this cell is newer than what we had (ties: higher block id wins)
    let c=this.map.get(key);
    if(!c)this.map.set(key,c=new Map());
    const o=c.get(i);
    if(o&&(o[1]>ts||(o[1]===ts&&o[0]>=t)))return false;
    c.set(i,[t,ts]);
    if(ts>this.clock)this.clock=ts;
    return true;
  }
  valid(i,t,ts,key){return i>=256&&i<256*WH&&this.okBlock(t,+key[0])&&ts>0&&ts<Date.now()+DAY_MS;}
  // Packed chunk: [2, parts, part] then 12 bytes per cell. Big chunks are split into parts by cell index.
  pack(key,n=1,j=0){
    const c=[...this.map.get(key)].filter(e=>e[0]%n===j),v=new DataView(new ArrayBuffer(3+c.length*12));
    v.setUint8(0,2);v.setUint8(1,n);v.setUint8(2,j);let o=3;
    for(const [i,e] of c){v.setUint32(o,i|e[0]<<17);v.setFloat64(o+4,e[1]);o+=12;}
    return new Uint8Array(v.buffer);
  }
  // Merge a packed chunk. Returns the cells that changed here, and whether we know something it doesn't.
  merge(key,b){
    const changed=[],n=b[1],j=b[2];let same=0;
    if(b.length<3||b[0]!==2||!n||j>=n||(b.length-3)%12)return {changed,ahead:false,bad:true};
    const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
    for(let o=3;o<b.length;o+=12){
      const w=v.getUint32(o),ts=v.getFloat64(o+4),i=w&0x1ffff,t=w>>>17;
      if(!this.valid(i,t,ts,key)||i%n!==j)continue;
      if(this.put(key,i,t,ts)){changed.push([i,t]);same++;}
      else{const e=this.map.get(key).get(i);if(e[0]===t&&e[1]===ts)same++;}
    }
    let mine=0;const c=this.map.get(key);
    if(c)for(const i of c.keys())if(i%n===j)mine++;
    return {changed,ahead:same<mine};
  }
}
const KEYRE=/^([0-5])\/(-?\d{1,7})\/(-?\d{1,7})$/;

// ---- world storage on Nostr relays -------------------------------------------------------------------
// One replaceable event per chunk (kind 30078, tag d = chunk key). All players sign with the same key, made from the
// world's name, so a relay keeps exactly one newest copy per chunk. The key is no secret: anyone may build here.
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const sha=async b=>new Uint8Array(await crypto.subtle.digest('SHA-256',b));
const pipe=async(b,t)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
const deflate=b=>pipe(b,new CompressionStream('deflate-raw'));
const inflate=b=>pipe(b,new DecompressionStream('deflate-raw'));
const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const SPARE=20078; // kinds from 20000 to 29999 are passed on, not kept
const PAGE=100,PART=80000; // events per page (some relays cap at 100); compressed bytes per event (relays cap at 128 KB)
// Signing is slow arithmetic (on a weak phone 130 ms for the key, 17 for a signature), so a worker does it; without workers, or if it does not answer, this page.
const SIGNWORK="const IN_WORKER=1;let S,K;self.onmessage=async e=>{const [n,h,u]=e.data;try{if(u){S=await import(u);K=h;}postMessage([n,u?S.getPublicKey(K,true):await S.schnorr.signAsync(h,K)]);}catch(x){postMessage([n]);}};";
async function makeMath(sk){ // (hash) -> signature, () -> public key
  const url=await(globalThis.SECP_URL||'./secp256k1.js'),wait=new Map();let w=null,n=0,here=null;
  const gone=()=>{if(w)w.terminate();w=null;for(const f of wait.values())f();wait.clear();};
  const ask=(h,u)=>new Promise(f=>{if(!w)return f();const i=++n,t=setTimeout(gone,15000);wait.set(i,v=>{clearTimeout(t);f(v);});w.postMessage([i,h,u]);});
  if(typeof Worker!=='undefined'&&typeof document!=='undefined')try{
    const b=URL.createObjectURL(new Blob([SIGNWORK],{type:'text/javascript'}));w=new Worker(b);
    w.onmessage=e=>{const f=wait.get(e.data[0]);wait.delete(e.data[0]);if(f)f(e.data[1]);};w.onerror=e=>{e.preventDefault();gone();};
  }catch(e){w=null;}
  const key=w&&await ask(sk,new URL(url,document.baseURI).href);if(!key)gone();
  const secp=()=>here||(here=import(url));
  return {key:key||(await secp()).getPublicKey(sk,true),sign:async h=>await ask(h)||(await secp()).schnorr.signAsync(h,sk)};
}
async function makeSigner(name){
  const math=await makeMath(await sha(enc.encode(name)));
  const pubkey=hex(math.key.slice(1)); // BIP340 public key = x coordinate
  return {pubkey,async event(d,content,created_at){ // without d: a message nobody keeps
    const e={pubkey,created_at,kind:d===null?SPARE:30078,tags:d===null?[['t','blockcraft']]:[['d',d],['t','blockcraft']],content};
    const h=await sha(enc.encode(JSON.stringify([0,pubkey,created_at,e.kind,e.tags,content])));
    e.id=hex(h);e.sig=hex(await math.sign(h));return e;
  }};
}
class Store{
  // o: signer, make(key)->[[d,content]...], onItem(store,d,content), onState(), keys()->all local keys
  constructor(url,o){this.url=url;this.o=o;this.wait=500;this.ready=false;this.q=new Map();this.ver=new Map();this.pauseTo=0;this.wants=new Map();this.open();}
  open(){
    let ws;
    const again=()=>{
      if(this.ws!==ws)return;
      this.ws=null;this.ready=false;clearTimeout(this.late);this.o.onState();
      if(!this.closed)this.timer=setTimeout(()=>this.open(),this.wait*(0.7+Math.random()*0.6));
      this.wait=Math.min(120000,this.wait*2);
    };
    try{ws=new WebSocket(this.url);}catch(e){this.ws=ws=null;return again();}
    this.ws=ws;ws.onclose=again;ws.onerror=()=>{};
    this.late=setTimeout(()=>this.drop(),11500+this.wait);
    ws.onopen=()=>{
      clearTimeout(this.late);this.late=setTimeout(()=>{if(!this.ready)this.drop();},60000);
      const back=this.read&&Date.now()-this.heard<36e5; // all of it was read once: only what came since then, with room for wrong clocks
      this.fresher=false;if(!back){this.seen=new Set();this.ids=new Set();}this.until=0;this.pages=0;this.back=back;
      if(!this.o.volatile)this.send(['REQ','live',{kinds:[30078],authors:[this.o.signer.pubkey],since:Math.floor((back?this.heard-6e5:Date.now()-12e4)/1000)}]);
      this.send(['REQ','spare',{kinds:[SPARE],authors:[this.o.signer.pubkey],since:Math.floor(Date.now()/1000)-3600}]);
      if(!this.o.volatile&&!back)this.page();
    };
    this.jobs=Promise.resolve();
    ws.onmessage=e=>{
      if(this.ws!==ws)return;
      let m;try{m=JSON.parse(e.data);}catch(err){return;}
      this.heard=Date.now();if(m[1]==='wake')return;
      if(m[0]==='EOSE'&&m[1]==='live'&&this.back){this.back=false;this.jobs=this.jobs.then(()=>this.ws===ws&&this.caughtUp());return;}
      if(m[0]==='EVENT'&&m[1]==='spare'){if(m[2]&&typeof m[2].content==='string')this.o.onSpare(m[2].content,this.fresher);}
      else if(m[0]==='EOSE'&&m[1]==='spare'){this.fresher=true;if(this.o.volatile)this.caughtUp();}
      else if(m[0]==='EVENT')this.jobs=this.jobs.then(()=>this.item(m[1],m[2])).catch(()=>{});
      else if(m[0]==='EOSE'&&m[1]!=='live'&&m[1]!=='spare')this.jobs=this.jobs.then(()=>this.ws===ws&&this.pageDone(m[1]));
      else if(m[0]==='CLOSED'&&m[1]!=='live'&&m[1]!=='spare')this.drop();
      else if(m[0]==='OK')this.answer(m[1],m[2],String(m[3]||''));
    };
  }
  send(m){if(this.ws&&this.ws.readyState===1){this.ws.send(JSON.stringify(m));return true;}return false;}
  page(){
    this.got=0;this.fresh=0;this.low=Infinity;
    const f={kinds:[30078],authors:[this.o.signer.pubkey],limit:PAGE};
    if(this.until)f.until=this.until;
    this.send(['REQ','p'+this.pages++,f]);
  }
  pageDone(sub){
    this.send(['CLOSE',sub]);
    if(this.got>=PAGE&&this.pages<400){ // more to come: continue from the oldest one we were given
      this.until=this.fresh?this.low:this.low-1;this.page();return;
    }
    this.read=true;this.caughtUp();
    for(const k of this.o.keys())if(!this.seen.has(k))this.add(k,Math.random()*4000); // refill what this store lost
  }
  caughtUp(){clearTimeout(this.late);this.ready=true;this.wait=500;this.o.onState();}
  wake(){
    if(this.closed||this.dead)return;
    if(!this.ws){clearTimeout(this.timer);this.wait=500;this.open();return;}
    if(!this.ready)return;
    const ws=this.ws,had=this.heard;this.send(['REQ','wake',{kinds:[30078],authors:[this.o.signer.pubkey],limit:1}]);
    setTimeout(()=>{if(this.ws!==ws)return;if(this.heard===had)this.drop();else this.send(['CLOSE','wake']);},5000);
  }
  async item(sub,e){
    if(!e||typeof e.content!=='string'||!Array.isArray(e.tags))return;
    if(sub!=='live'){this.got++;this.low=Math.min(this.low,e.created_at);}
    if(this.ids.has(e.id))return;
    this.ids.add(e.id);this.fresh++;
    const d=(e.tags.find(t=>t[0]==='d')||[])[1];
    if(typeof d!=='string'||e.created_at<(this.ver.get(d)||0))return;
    this.ver.set(d,e.created_at);
    const k=d.split('#')[0],r=await this.o.onItem(k,e.content);
    if(!r)return;
    this.seen.add(k);
    // it is missing something we have: put the merged version back, unless another player does so first
    if(r.ahead)this.add(k,4000+Math.random()*8000);else if(!d.includes('#'))this.q.delete(k);
  }
  add(k,ms,cap=20000){ // waits for a pause in building, but not longer than cap after the first change
    const t=Date.now(),c=this.q.get(k)||{first:t};
    c.at=Math.min(t+ms,Math.max(t,c.first+cap));this.q.set(k,c);
  }
  async pump(all){ // called about once a second: at most one chunk per call, relays dislike bursts
    if(all)this.rush=true;       // also speeds up a save that is already running
    if(!this.ready||this.pumping||this.dead||Date.now()<this.pauseTo)return;
    this.pumping=true;
    try{
      for(const [k,c] of this.q){
        if(!this.rush&&c.at>Date.now())continue;
        this.q.delete(k);
        for(const [d,content] of await this.o.make(k)){
          const at=Math.max(Math.floor(Date.now()/1000),(this.ver.get(d)||0)+1),e=await this.o.signer.event(d,content,at);
          this.ver.set(d,at);this.ids.add(e.id);
          const t=setTimeout(()=>{if(this.wants.delete(e.id))this.add(k,15000);},10000);
          this.wants.set(e.id,{k,t});
          if(!this.send(['EVENT',e]))this.answer(e.id,false,'offline');
        }
        if(!this.rush)break;
      }
    }finally{this.pumping=this.rush=false;}
  }
  answer(id,ok,why){
    const w=this.wants.get(id);
    if(!w){if(!ok)this.quiet=Date.now()+(/^rate/.test(why)?15000:600000);return;} // it does not want the spare messages: too many, or none at all
    clearTimeout(w.t);this.wants.delete(id);
    if(ok){this.saved=Date.now();return;}
    if(/^(blocked|restricted|auth-required|pow|invalid)/.test(why)){this.dead=why;this.o.onState();return;} // read-only for us
    this.pauseTo=Date.now()+(/^rate/.test(why)?60000:5000);this.add(w.k,this.pauseTo-Date.now());
  }
  drop(){const w=this.ws;if(w){try{w.close();}catch(e){}if(w.onclose)w.onclose();}}
  close(){this.closed=true;clearTimeout(this.timer);clearTimeout(this.late);for(const w of this.wants.values())clearTimeout(w.t);this.drop();}
}

// ---- direct links between two browsers ---------------------------------------------------------------
// The broker introduces two players who both have it switched on, and it stays the backup: everything that must arrive goes
// over the broker as before and over the link as well, whichever is first counts. A link only makes things arrive sooner, so it may break at any moment.
//   "fast" channel (may lose or swap messages): where one is and what one owns, {n, b, p, r} or {n, m}, and a sign of life {h}
//   "sure" channel (everything, in order): block changes (bytes as on the broker), events, settings of the world, and now and then a whole position {n, w:1, b, p}
// A position is sent as the difference to the last whole one (b: its number, r: what is no longer in it).
// The introduction goes through the broker, as events that old versions skip: ask (the higher id asks) -> offer -> answer, or no.
// It names internet addresses, and anybody can read the broker, so it is locked for the one it is meant for.
const STUN='';           // a server that tells a browser its address as seen from outside, e.g. 'stun:host:port'. Without one, links only work in the same network.
const NEAREST=8;         // most links at a time; the nearest players win
const LINKV=1;           // goes up when the messages change; only equal numbers link
const ALIVE=2000,DEAD=12000; // ms without an answer: the broker works at full speed again; the link is given up
const FASTMAX=16384,SUREMAX=65536; // bytes in one message; more is ignored
// h: id, dist(id) -> blocks (Infinity: unknown), say(event) through the broker, fresh(), away(), onText(id,m,ms), onEdits(id,bytes)
function createDirect(h){
  const all=new Map(),heard=new Map(),later=new Map(),log=[],edits=[]; // links by player; who is on the broker; when to try somebody again; what went out lately
  const can=typeof RTCPeerConnection!=='undefined'&&!!(globalThis.crypto&&crypto.subtle),T=()=>performance.now();
  let on=false,key=null,planAt=0,logN=0,editN=0,frameP=null,frameM=null,pv=0,mv=0,base=null,baseN=0,mText='',mTextV=0,made=12,madeAt=0,num=()=>0;
  const good=l=>!!l&&l.open&&T()-l.ack<ALIVE;
  const keys=()=>key=key||crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']).then(async k=>({k:k.privateKey,w:b64(new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey)))}));
  const shared=async w=>crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',unb64(w),{name:'ECDH',namedCurve:'P-256'},false,[])},(await keys()).k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const lock=async(k,s)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(s))),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return b64(o);};
  const unlock=async(k,s)=>{const b=unb64(s);return dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12)));};
  const say=(l,k,o)=>h.say({t:'link',to:l.id,k,s:l.s,...o});
  // only what a link for data needs: no sound or picture lines, few addresses
  const okSdp=s=>typeof s==='string'&&s.length<8000&&/^v=0\r?\n/.test(s)&&(s.match(/^m=/gm)||[]).length===1&&/^m=application /m.test(s)&&(s.match(/^a=candidate:/gm)||[]).length<=20;

  function drop(l,failed){
    if(all.get(l.id)!==l)return;
    all.delete(l.id);l.open=false;if(l.pc)try{l.pc.close();}catch(e){}
    const n=failed&&!(l.openAt&&T()-l.openAt>60000)?((later.get(l.id)||{}).n||0)+1:0;
    if(later.size>200)later.clear();later.set(l.id,{n,to:T()+(n?Math.min(600000,5000*3**(n-1)):3000)});
  }
  function rank(){ // everybody who could have a link, the nearest first; who has one keeps it unless another is clearly nearer
    const ids=new Set(all.keys());for(const [id,q] of heard)if(q.k===LINKV)ids.add(id);
    return [...ids].map(id=>[h.dist(id)*(all.has(id)?0.7:1),id]).filter(q=>q[0]<Infinity).sort((a,b)=>a[0]-b[0]).slice(0,NEAREST).map(q=>q[1]);
  }
  function plan(){ // once a second
    const t=T();
    for(const [id,q] of heard)if(t-q.at>15000)heard.delete(id);
    for(const l of [...all.values()])if(l.open?t-l.seen>DEAD:t-l.born>15000)drop(l,true);
    while(log.length&&t-log[0].at>4000)log.shift();
    let i=0;while(i<edits.length&&t-edits[i].at>10000)i++;if(i)edits.splice(0,i);
    if(!on||!frameP)return; // not in the world yet: nobody could know me
    const top=rank(),thrift=(c=>c&&(c.saveData||c.type==='cellular')?2:1)(globalThis.navigator&&navigator.connection);
    for(const l of [...all.values()]){
      if(!top.includes(l.id)){say(l,'no');drop(l);continue;}
      const d=h.dist(l.id);l.gap=(d<64?50:d<160?100:d<1e5?250:2000)*thrift;
    }
    for(const id of top)if(!all.has(id)&&h.id>id&&!((later.get(id)||{}).to>t)&&heard.has(id)){
      const l=start(id,Math.random().toString(36).slice(2,10));keys().then(k=>{if(all.get(id)===l)say(l,'ask',{w:k.w});}).catch(()=>drop(l,true));
    }
  }
  function start(id,s){const t=T(),l={id,s,born:t,open:false,ack:-1e9,seen:t,gap:50,pv:-1,pAt:0,mAt:0,mT:'',b:0,pingAt:0,echo:0,echoAt:0,rtt:0,msgs:300,bytes:6e5,roomAt:t};all.set(id,l);return l;}
  function connect(l){
    const pc=l.pc=new RTCPeerConnection(STUN?{iceServers:[{urls:STUN}]}:{});
    pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed')drop(l,true);else if(s==='disconnected')l.ack=-1e9;};
    pc.ondatachannel=e=>e.channel.close(); // both sides make the same two themselves; no others
    l.fast=pc.createDataChannel('fast',{negotiated:true,id:1,ordered:false,maxRetransmits:0});l.sure=pc.createDataChannel('sure',{negotiated:true,id:2});
    for(const c of [l.fast,l.sure]){
      c.binaryType='arraybuffer';c.onclose=()=>drop(l,true);c.onerror=()=>{};
      c.onmessage=e=>{try{got(l,c===l.sure,e.data);}catch(err){console.warn('net: bad direct message',err);}};
      c.onopen=()=>{if(l.fast.readyState!=='open'||l.sure.readyState!=='open'||all.get(l.id)!==l)return;
        l.open=true;l.openAt=l.seen=T();l.logN=l.editN=0;}; // what went out in the last seconds goes over the link once more, so that nothing is overtaken
    }
  }
  async function describe(l,d){ // my side of the introduction, with my addresses in it
    const pc=l.pc;await pc.setLocalDescription(d);
    if(pc.iceGatheringState!=='complete')await new Promise(k=>{setTimeout(k,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')k();});});
    return lock(l.key,pc.localDescription.sdp);
  }
  async function signal(id,m){ // an event of kind "link" for me
    if(!on||typeof m.s!=='string'||m.s.length>12)return;
    let l=all.get(id);
    if(m.k==='no'){if(l&&l.s===m.s){drop(l);later.set(id,{n:0,to:T()+20000});}return;}
    try{
      if(m.k==='ask'){
        if(!(h.id<id)||(l&&l.s===m.s)||typeof m.w!=='string'||m.w.length>100)return;
        if(l)drop(l); // the other side lost it
        const t=T();made=Math.min(12,made+(t-madeAt)/8000);madeAt=t;
        if(made<1||all.size>NEAREST||(later.get(id)||{}).bad&&later.get(id).to>t||!rank().includes(id)){h.say({t:'link',to:id,k:'no',s:m.s});return;}
        made--;l=start(id,m.s);l.key=await shared(m.w);if(all.get(id)!==l)return;
        connect(l);const d=await describe(l,await l.pc.createOffer()),w=(await keys()).w;if(all.get(id)===l)say(l,'offer',{w,d});
      }else if(m.k==='offer'){
        if(!l||l.s!==m.s||l.pc||l.key||typeof m.w!=='string'||m.w.length>100||typeof m.d!=='string'||m.d.length>12000)return;
        l.key=1;l.key=await shared(m.w);const sdp=await unlock(l.key,m.d);if(!okSdp(sdp)||all.get(id)!==l)throw 0;
        connect(l);await l.pc.setRemoteDescription({type:'offer',sdp});const d=await describe(l,await l.pc.createAnswer());if(all.get(id)===l)say(l,'answer',{d});
      }else if(m.k==='answer'){
        if(!l||l.s!==m.s||!l.pc||l.pc.signalingState!=='have-local-offer'||l.got||typeof m.d!=='string'||m.d.length>12000)return;
        l.got=true;const sdp=await unlock(l.key,m.d);if(!okSdp(sdp)||all.get(id)!==l)throw 0;
        await l.pc.setRemoteDescription({type:'answer',sdp});
      }
    }catch(e){if(l)drop(l,true);}
  }

  function got(l,sure,data){
    if(all.get(l.id)!==l)return;
    const t=T(),text=typeof data==='string',size=text?data.length:data.byteLength;
    l.msgs=Math.min(300,l.msgs+(t-l.roomAt)*0.1);l.bytes=Math.min(6e5,l.bytes+(t-l.roomAt)*150);l.roomAt=t;
    if(--l.msgs<0||(l.bytes-=size)<0){say(l,'no');drop(l,true);later.get(l.id).bad=true;later.get(l.id).to=t+120000;return;} // a flood: over 100 messages or 150 KB a second for a while
    if(size>(sure?SUREMAX:FASTMAX))return;
    l.seen=t;
    if(!text){if(sure&&size%20===0)h.onEdits(l.id,new Uint8Array(data));return;}
    let m;try{m=JSON.parse(data);}catch(e){return;}
    if(!m||typeof m!=='object')return;
    if(Array.isArray(m.h)){ // [their clock, my clock when I last wrote, how long ago that came]
      const [a,b,c]=m.h;if(!Number.isFinite(a))return;l.echo=a;l.echoAt=t;
      if(b>0&&b<=t&&b>l.ack&&c>=0){const r=Math.min(2000,Math.max(0,t-b-c));l.rtt=l.rtt?l.rtt*0.7+r*0.3:r;l.ack=b;}
      return;
    }
    if(m.p&&typeof m.p==='object'){
      if(m.w){if(sure)l.base={b:m.b,p:m.p};}
      else if(l.base&&l.base.b===m.b){const p={...l.base.p,...m.p};if(Array.isArray(m.r))for(const k of m.r.slice(0,40))delete p[k];m.p=p;}
      else delete m.p; // the whole position it belongs to is still on its way
    }
    h.onText(l.id,m,l.rtt/2);
  }

  function put(l,c,b){if(c.readyState!=='open')return;try{c.send(b);}catch(e){drop(l,true);}}
  function sendTo(l,t){
    if(l.sure.bufferedAmount>4e5){drop(l,true);return;} // it cannot follow
    // changes first, then what happened, in the order in which it was
    const e0=editN-edits.length,g0=logN-log.length;
    if(l.editN<editN){
      const i=Math.max(0,l.editN-e0),room=Math.min(1000,Math.round((t-(l.tickAt||t-50))*3)),part=edits.slice(i,i+room);l.editN=e0+i+part.length;
      if(part.length)put(l,l.sure,packEdits(part.map(q=>q.e)));
    }
    if(l.logN<logN){
      const i=Math.max(0,l.logN-g0),part=log.slice(i,i+60),v=[],m={};l.logN=g0+i+part.length;
      for(const q of part){if(q.t)m.t={...m.t,...q.t};else if(!q.v.to||q.v.to===l.id)v.push(q.v);}
      if(v.length)m.v=v;if(m.v||m.t)put(l,l.sure,JSON.stringify(m));
    }
    l.tickAt=t;
    if(l.fast.bufferedAmount>3e4)return;
    if(frameP&&l.pv!==pv&&t-l.pAt>=l.gap-12){
      const s=place(t);
      const whole=l.b!==base.b;if(whole){l.b=base.b;put(l,l.sure,base.s);}
      if(s)put(l,whole?l.sure:l.fast,s); // behind the whole one it belongs to
      l.pv=pv;l.pAt=t;
    }
    if(frameM&&t-l.mAt>=Math.max(100,l.gap,mText.length/16)-12){ // a big herd less often
      if(mTextV!==mv){mTextV=mv;mText=JSON.stringify(frameM);}
      l.mAt=t;if(mText!==l.mT&&mText.length<FASTMAX-60){l.mT=mText;put(l,l.fast,'{"n":'+num()+',"m":'+mText+'}');}
    }
    if(t-l.pingAt>=450){l.pingAt=t;put(l,l.fast,JSON.stringify({h:[Math.round(t),l.echo,Math.round(t-l.echoAt)]}));}
  }
  let placeV=0,placeS='';
  function place(t){ // my position as the difference to the last whole one; the same text for everybody
    if(placeV===pv)return placeS;
    placeV=pv;const flat={},p={},r=[];for(const k in frameP)flat[k]=JSON.stringify(frameP[k]);
    if(base){
      for(const k in flat)if(flat[k]!==base.f[k])p[k]=frameP[k];
      for(const k in base.f)if(!(k in flat))r.push(k);
      const q={n:num(),b:base.b,p};if(r.length)q.r=r;const s=JSON.stringify(q);
      if(s.length<150||t-base.at<1000)return placeS=s;
    }
    base={b:++baseN,f:flat,at:t};base.s=JSON.stringify({n:num(),w:1,b:baseN,p:frameP});return placeS='';
  }
  function tick(){
    if(!on)return;
    const t=T();if(t>=planAt){planAt=t+1000;plan();}
    if(!all.size||h.away())return;
    let due=false;for(const l of all.values())if(l.open&&t-l.pAt>=l.gap-12)due=true;
    if(due)h.fresh();
    for(const l of [...all.values()])if(l.open)sendTo(l,t);
  }
  function stop(){for(const l of [...all.values()]){if(!l.open)say(l,'no');drop(l);}later.clear();}
  return {
    links:all,tick,signal,stop,good:id=>good(all.get(id)),can,flag:()=>on?LINKV:0,
    get on(){return on;},set on(v){v=!!v&&can;if(v===on)return;on=v;if(!v)stop();},
    get count(){let n=0;for(const l of all.values())if(good(l))n++;return n;},
    get all(){if(!all.size||!heard.size)return false;for(const id of heard.keys())if(!good(all.get(id)))return false;return true;}, // everybody on the broker is linked with me
    hear(id,k){if(on){if(heard.size>300)heard.clear();heard.set(id,{at:T(),k});}},
    player(m){frameP=m;pv++;},ents(m){frameM=m;mv++;},number(f){num=f;},
    edit(e){if(all.size){edits.push({e,at:T()});editN++;}},
    note(v,t){if(all.size&&!(v&&v.t==='link')){log.push({v,t,at:T()});logN++;}}
  };
}
function packEdits(part){ // 20 bytes per changed block
  const v=new DataView(new ArrayBuffer(part.length*20));
  part.forEach((e,i)=>{const p=i*20;v.setUint8(p,e[0]);v.setInt32(p+1,e[1]);v.setInt32(p+5,e[3]);v.setUint16(p+9,e[2]|(e[4]>>8)<<9);
    v.setUint8(p+11,e[4]&255);v.setFloat64(p+12,e[5]);});
  return new Uint8Array(v.buffer);
}

// ---- IndexedDB copy of the world -------------------------------------------------------------------
function openDisk(name){
  return new Promise(ok=>{
    let done=false;const fin=v=>{if(!done){done=true;ok(v);}};
    setTimeout(()=>fin(null),2000);
    try{
      const r=indexedDB.open(name,1);
      r.onupgradeneeded=()=>r.result.createObjectStore('c');
      r.onerror=()=>fin(null);
      r.onsuccess=()=>{
        const db=r.result;
        fin({
          all:()=>new Promise(res=>{
            const out=[],q=db.transaction('c').objectStore('c').openCursor();
            q.onsuccess=()=>{const c=q.result;if(c){out.push([c.key,c.value]);c.continue();}else res(out);};
            q.onerror=()=>res(out);
          }),
          put:rows=>{try{const s=db.transaction('c','readwrite').objectStore('c');for(const [k,v] of rows)s.put(v,k);}catch(e){}}
        });
      };
    }catch(e){fin(null);}
  });
}

/* createNet({root,id,live:[urls],stores:[urls],okBlock, onEdits(dim,cells[[x,y,z,t]]), onPlayer(id,msg,ms), onLeave(id), // ms: how long it took over a direct link
              direct: whether links are wanted, dist(id) -> how far away somebody is,
              onEnts(id,msg), onEvent(id,msg), onMeta(key,value), onStatus()}) */
async function createNet(o){
  const cells=new EditStore(o.okBlock),meta={};
  let seeding=o.volatile;
  const disk=o.volatile||typeof indexedDB==='undefined'?null:await openDisk(o.root);
  if(disk)for(const [k,v] of await disk.all())if(KEYRE.test(k))cells.merge(k,v);
  const dirtyDisk=new Set(),frames=new Map();   // frames: sender id -> number of the last position and of the last animals (drops duplicates)
  const cellsOf=(key,ch)=>{const [,d,cx,cz]=KEYRE.exec(key);
    return [+d,ch.map(([i,t])=>[+cx*16+(i&15),i>>8,+cz*16+(i>>4&15),t])];};
  function takeMeta(k,m){
    const c=meta[k];
    if(!m||!(m.ts>0&&m.ts<Date.now()+DAY_MS)||(c&&m.ts<=c.ts))return false;
    meta[k]={v:m.v,ts:m.ts};if(m.ts>cells.clock)cells.clock=m.ts;
    o.onMeta(k,m.v);return true;
  }

  // ---- stores ----
  const signer=await makeSigner(o.root),stores=[];
  const save=(k,ms,cap)=>{if(o.volatile)return;for(const s of stores)s.add(k,ms,cap);};
  const so={signer,volatile:o.volatile,onSpare:(s,now)=>{try{onSpare(s,now);}catch(e){console.warn(e);}},onState:()=>o.onStatus(),keys:()=>[...cells.map.keys(),...(Object.keys(meta).length?['meta']:[])],
    async make(k){
      if(k==='meta')return [['meta',JSON.stringify(meta)]];
      let z=await deflate(cells.pack(k));const n=Math.min(200,Math.ceil(z.length/PART)),out=[];
      for(let j=0;j<n;j++){if(n>1)z=await deflate(cells.pack(k,n,j));out.push([j?k+'#'+j:k,b64(z)]);}
      return out;
    },
    async onItem(k,content){
      if(k==='meta'){
        let m;try{m=JSON.parse(content);}catch(e){return null;}
        if(!m||typeof m!=='object')return null;
        for(const n of Object.keys(m).slice(0,20))takeMeta(n,m[n]);
        return {ahead:Object.keys(meta).some(n=>!m[n]||m[n].ts<meta[n].ts)};
      }
      if(!KEYRE.test(k))return null;
      let r;try{r=cells.merge(k,await inflate(unb64(content)));}catch(e){return {ahead:cells.map.has(k)};}
      if(r.changed.length){dirtyDisk.add(k);o.onEdits(...cellsOf(k,r.changed));}
      return r.bad?{ahead:cells.map.has(k)}:r;
    }};
  for(const u of o.stores)stores.push(new Store(u,so));

  // ---- live ----
  const links=[],each=(t,b)=>{for(const l of links)l.pub(t,b);};
  // the broker may drop a message: block changes go out twice, events three times (receivers skip repeats)
  let out=[],again=[],outAt=0,frameN=Date.now(),evN=Date.now(),next={},evs=[];
  let sp=null,spE=[],spQ=[],spGot=new WeakSet(),spareTo=0,downAt=Date.now(),spareOn=false,spareBusy=false,deafTo=0,deafs=0,hiAt=0,hiN=0;const liveAt=new Map(); // the spare line: frame and block changes not sent there yet
  const evSeen=new Map(),late=[];
  const event=m=>{if(evs.length<300){m.n=++evN;evs.push({m,left:3,at:Date.now()});dir.note(m);}};
  const dir=createDirect({id:o.id,dist:o.dist||(()=>0),say:event,fresh:()=>{if(o.fresh)o.fresh();},away:()=>Date.now()-goneAt<3000,onText:onFrame,onEdits:(from,b)=>onBytes(b)});
  dir.number(()=>++frameN);dir.on=o.direct;
  const sentAt=new Map(),trips=[];let frameAt=0,lag=0,goneAt=0; // the broker sends me my own frames as well: that tells how long a trip takes
  function echo(b){
    const q=/"n":(\d+)\}$/.exec(dec.decode(b.subarray(Math.max(0,b.length-40)))),t=q&&sentAt.get(+q[1]);if(!t)return;
    sentAt.delete(+q[1]);trips.push(performance.now()-t);if(trips.length>9)trips.shift();lag=[...trips].sort((a,b)=>a-b)[trips.length>>1];
  }
  function sendEdits(){
    if(!spareOn&&!links.some(l=>l.up)&&out.length<2000&&Date.now()-(downAt||Date.now())<90000)return; // nobody would hear it: wait for the line
    const first=out.splice(0,1000);
    each('e/'+o.id,packEdits([...again,...first]));outAt=Date.now();again=first;
    if(spareOn)spE.push(...first);
  }
  function sendFrame(){
    frameAt=Date.now();if(frameAt-goneAt<3000)return; // said goodbye: nothing more, or the others think I am back
    if(o.fresh)o.fresh();
    if(evs.length){ // a try only counts when somebody could have heard it; what waited a minute is too old
      const heard=spareOn||links.some(l=>l.up),old=Date.now()-60000;
      next.v=evs.slice(0,60).map(e=>{if(heard)e.left--;if(spareOn&&!spGot.has(e.m)){spGot.add(e.m);spQ.push({m:e.m,left:2});}return e.m;});
      evs=evs.filter(e=>e.left>0&&(heard||e.at>old));
    }
    if(!next.p&&!next.m&&!next.v&&!next.t)return;
    if(dir.on)next.k=dir.flag();next.n=++frameN;each('f/'+o.id,enc.encode(JSON.stringify(next)));sentAt.set(frameN,performance.now());if(sentAt.size>40)sentAt.delete(sentAt.keys().next().value);
    if(spareOn){
      // The slower relay coalesces frames. Keep the latest infrequent wildlife update.
      const wild=sp?.m?.w;
      sp={...sp,...next,t:{...(sp&&sp.t),...next.t}};
      if(wild&&sp.m&&!sp.m.w&&sp.m.d===0)sp.m.w=wild;
    }
    next={};
  }
  async function sendSpare(){ // once a second, while I cannot reach the broker or somebody else cannot
    const t=Date.now(),up=links.some(l=>l.up);if(up)downAt=0;else if(!downAt)downAt=t;
    const on=(!up&&t-downAt>4000)||t<spareTo;
    if(spareBusy)return;
    if(on!==spareOn&&(on||(!spE.length&&!spQ.length))){spareOn=on;sp=null;o.onStatus();return;} // what still waits goes out before the line closes
    if(!sp&&!spE.length&&!spQ.length)return;
    const to=stores.filter(s=>s.ready&&!s.dead&&!(s.quiet>t)).slice(0,3);if(!to.length)return;
    const f=sp||{n:++frameN};sp=null;f.v=spQ.slice(0,60).map(q=>{q.left--;return q.m;});spQ=spQ.filter(q=>q.left>0); // events go out twice here as well
    spareBusy=true;
    try{const e=await signer.event(null,JSON.stringify({i:o.id,q:up&&t>=deafTo?0:1,f,e:spE.splice(0,500)}),Math.floor(t/1000));for(const s of to)s.send(['EVENT',e]);}finally{spareBusy=false;}
  }
  async function sayHi(){ // 3, 8 and 20 seconds after I start to play, then every 20 seconds
    const t=Date.now();if(!hiAt||t<hiAt)return;
    const to=stores.filter(s=>s.ready&&!s.dead&&!(s.quiet>t)).slice(0,3);if(!to.length)return;
    hiAt=t+[5000,12000][hiN++]||t+20000;
    const e=await signer.event(null,JSON.stringify({i:o.id,hi:1,q:links.some(l=>l.up)?0:1}),Math.floor(t/1000));for(const s of to)s.send(['EVENT',e]);
  }
  function deafTo1(id){ // it says it is on the broker, but nothing of it arrives here
    const t=Date.now(),l=links.find(l=>l.up);
    if(!l||dir.good(id)||t-l.upAt<9000||t-(liveAt.get(id)||0)<15000)return;
    if(t>=deafTo)deafs++;
    deafTo=spareTo=t+25000;
  }
  function onSpare(s,now){ // now: just said, not something a store still had
    let m;try{m=JSON.parse(s);}catch(e){return;}
    if(!m||m.i===o.id||typeof m.i!=='string'||!/^[a-z0-9]{4,16}$/.test(m.i))return;
    if(m.bye){o.onLeave(m.i);return;}
    if(now&&!m.q)setTimeout(()=>deafTo1(m.i),3000); // the broker may only be a little later
    if(m.hi)return;
    if(m.q)spareTo=Date.now()+15000; // that one hears me only here
    if(Array.isArray(m.e))onCells(m.e.slice(0,500).filter(c=>Array.isArray(c)&&c.length===6&&c.every(Number.isFinite)&&c.slice(0,5).every(Number.isInteger)&&c[0]>=0&&c[0]<6&&c[2]>=0&&c[2]<WH));
    onFrame(m.i,m.f);
  }
  // budget, under the broker's limit of 10 messages/s: 7 to 8 frames/s, or 5 frames/s + 3 edits/s while somebody builds;
  // 2 to 3 frames/s while a direct link brings the same sooner to everybody, so that the broker can take over at any moment
  const slowly=()=>!spareOn&&!evs.length&&!next.t&&dir.all;
  const pace=[setInterval(()=>{const t=Date.now();if(t-frameAt>=(out.length||again.length||t-outAt<1200?185:slowly()?400:120))sendFrame();},65),setInterval(()=>{if((out.length||again.length)&&Date.now()-outAt>=330)sendEdits();},40),setInterval(sendSpare,1000),setInterval(()=>sayHi().catch(()=>{}),1000),setInterval(()=>dir.tick(),50)];
  function onMsg(link,topic,b){
    const cut=topic.indexOf('/'),kind=topic.slice(0,cut),from=topic.slice(cut+1);
    if(from===o.id&&kind==='f')echo(b);
    if(from===o.id||!/^[a-z0-9]{4,16}$/.test(from))return;
    if(kind==='x'){liveAt.set(from,Date.now());o.onLeave(from);return;}
    if(kind==='e')return onBytes(b);
    if(kind!=='f')return;
    if(liveAt.size>200)liveAt.clear();liveAt.set(from,Date.now());
    let m;try{m=JSON.parse(dec.decode(b));}catch(e){return;}
    onFrame(from,m);
  }
  function onBytes(b){
    if(b.length%20)return;
    const v=new DataView(b.buffer,b.byteOffset,b.byteLength),l=[];
    for(let p=0;p<b.length;p+=20){
      const d=v.getUint8(p),x=v.getInt32(p+1),z=v.getInt32(p+5),w=v.getUint16(p+9),y=w&511,t=v.getUint8(p+11)|(w>>9)<<8,ts=v.getFloat64(p+12);l.push([d,x,y,z,t,ts]);
    }
    onCells(l);
  }
  function onCells(l){
    const dims=[[],[],[],[],[],[]];
    for(const [d,x,y,z,t,ts] of l){
      const i=EditStore.idx(x,y,z),k=EditStore.key(d,x,z);
      if(!KEYRE.test(k)||!cells.valid(i,t,ts,k))continue;
      if(cells.put(k,i,t,ts)){
        dims[d].push([x,y,z,t]);if(o.volatile)continue;
        dirtyDisk.add(k);
        for(const s of stores)if(!s.q.has(k))s.add(k,30000+Math.random()*20000,60000); // backup in case the builder leaves before saving
      }
    }
    dims.forEach((c,d)=>{if(c.length)o.onEdits(d,c);});
  }
  function onFrame(from,m,ms){ // ms: it came over a direct link and was that long on its way
    if(!m||typeof m!=='object')return;
    if(ms===undefined)dir.hear(from,m.k);
    if(Array.isArray(m.v)){ // events come over two lines, so not always in order: remember which ones were here
      let q=evSeen.get(from);if(!q)evSeen.set(from,q={top:0,s:new Set()});
      for(const e of m.v.slice(0,60)){
        if(!e||!Number.isFinite(e.n)||e.n<=q.top-400||q.s.has(e.n))continue;
        q.s.add(e.n);if(e.n>q.top)q.top=e.n;if(q.s.size>900)for(const n of q.s)if(n<=q.top-400)q.s.delete(n);
        late.push(e);
      }
    }
    let f=frames.get(from);if(!f)frames.set(from,f={p:0,m:0}); // over two ways a newer one may come first: never go back to an older one
    if(m.p&&typeof m.p==='object'&&m.n>f.p){f.p=m.n;o.onPlayer(from,m.p,ms);}
    if(m.m&&typeof m.m==='object'&&m.n>f.m){f.m=m.n;o.onEnts(from,m.m);}
    if(m.t&&typeof m.t==='object')for(const k of Object.keys(m.t).slice(0,20))takeMeta(k,m.t[k]);
    hear(from);
  }
  function hear(from){while(late.length){const e=late.shift();if(e.t==='link'){if(e.to===o.id)dir.signal(from,e);}else if(!e.to||e.to===o.id)o.onEvent(from,e);}}
  const lo={root:o.root,id:o.id,onMsg,onUp:()=>o.onStatus(),onDown:()=>o.onStatus()};
  for(const u of o.live)links.push(new Link(u,lo));

  function toDisk(){if(disk&&dirtyDisk.size){disk.put([...dirtyDisk].map(k=>[k,cells.pack(k)]));dirtyDisk.clear();}}
  pace.push(setInterval(()=>{for(const s of stores)s.pump();toDisk();},1100));

  return {
    cells,meta,links,stores,seeded(){seeding=false;},
    direct:dir, // .on switches it, .count: how many players are linked right now
    get up(){return links.some(l=>l.up)||this.spare||dir.count>0;},
    get spare(){return spareOn&&!links.some(l=>l.up)&&stores.some(s=>s.ready&&!s.dead);}, // only the slow line works
    get saving(){return stores.some(s=>s.ready&&!s.dead);},
    edit(d,x,y,z,t){
      const k=EditStore.key(d,x,z),ts=cells.now();
      cells.put(k,EditStore.idx(x,y,z),t,ts);
      if(seeding)return; // each participant starts with the same fleet
      const e=[d,x,y,z,t,ts];out.push(e);dir.edit(e);
      if(!o.volatile)dirtyDisk.add(k);save(k,6000);
    },
    chunk(d,cx,cz){return cells.map.get(d+'/'+cx+'/'+cz);},
    get deafs(){return deafs;}, // how often somebody was online whom the broker did not bring
    get slow(){return spareOn;},
    get lag(){return links.some(l=>l.up)?lag:0;}, // milliseconds to the broker and back
    player(m){next.p=m;dir.player(m);if(!hiAt)hiAt=Date.now()+3000;},ents(m){next.m=m;dir.ents(m);},
    event,
    setMeta(k,v){meta[k]={v,ts:cells.now()};(next.t=next.t||{})[k]=meta[k];dir.note(null,{[k]:meta[k]});save('meta',1500);},
    wake(){for(const l of [...links,...stores])l.wake();}, // the phone was locked, or changed from wifi to mobile data
    saveNow(){toDisk();for(const s of stores)s.pump(true);},
    bye(){if(out.length||again.length)sendEdits();each('x/'+o.id,Uint8Array.of(49));goneAt=Date.now();dir.stop();this.saveNow();
      if(spareOn)signer.event(null,JSON.stringify({i:o.id,bye:1}),Math.floor(Date.now()/1000)).then(e=>{for(const s of stores.filter(s=>s.ready&&!s.dead).slice(0,3))s.send(['EVENT',e]);}).catch(()=>{});},
    close(){pace.forEach(clearInterval);dir.stop();for(const l of [...links,...stores])l.close();}
  };
}
const api={createNet,createDirect,EditStore,makeParser,packet};
if(typeof module!=='undefined')module.exports=api;else root.BlockNet=api;
})(typeof self!=='undefined'?self:globalThis);

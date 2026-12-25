// The look of everything that is a menu, a window or lies on the screen: our own letters, one size for all, the windows with things.
// Inside an element with the class "gui" one CSS pixel is one big pixel of the picture; --g says how large that is on the screen, always whole pixels of the display.
// Another window: UI.WIN.name=(ui,phone)=>({w,h,title,slots:[[key,x,y]],...}), opened with openInventory('name',{...}); see WIN below.
// Another row in the settings: UI.option({page:'video',text:()=>'Name: ON',click(){}}) or, for a bar, {page,label,min,max,step,get,set,say}.
window.UI=(()=>{
const D=document,R=D.documentElement,$=id=>D.getElementById(id);
const make=(tag,cls,up,text)=>{const e=D.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(up)up.appendChild(e);return e;};
const pos=(e,x,y,w,h)=>{const s=e.style;s.left=x+'px';s.top=y+'px';if(w!==undefined)s.width=w+'px';if(h!==undefined)s.height=h+'px';return e;};
const fillR=(g,c,...l)=>{g.fillStyle=c;for(const r of l)g.fillRect(...r);};

// ---- the letters: 5 wide, 8 high, a base 32 digit a row. The browser gets them as a font that is put together here ----
const ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,:;!?'\"()[]{}<>/\\+-=_*&%#@$|~`^×·•…ß°",
 BITS='ehhvhhh0uhhuhhu0ehggghe0uhhhhhu0vgguggv0vgguggg0fggjhhf0hhhvhhh0s88888s01111hhe0hikokih0ggggggv0hrllhhh0hpljhhh0ehhhhhe0uhhuggg0ehhhlid0uhhukih0fgge11u0v4444440hhhhhhe0hhhhaa40hhhllrh0hha4ahh0hha44440v1248gv000e1fhf0ggmphhu000ehghe011djhhf000ehvgf068u8888000fhhf1uggmphhh0g0ggggg010111hheggikoki0gggggg8000qllhh000uhhhh000ehhhe000mphugg00djhf1100mpggg000fge1u088s8884000hhhjd000hhha4000hhlla000ha4ah000hhhf1u00v248v0ehjlphe04c4444e0eh1248v0eh161he026aiv220vgu11he068guhhe0v1124440ehhehhe0ehhf12c000000gg000000ggg0gg00gg00gg00gggggggg0g0eh124040gg000000kk00000048ggg840g84448g0sgggggs0s44444s0488g8840g88488g0248g8420g84248g0122488g0g88422100044v440000v000000v00v000000000v00k8k000cicdiid0ji448ip0aavavaa0ehnlngf04fge1u40gggggggg009li000g80000004ah0000000ha4ah0000oo00000cuuc00000000l0cikmhhm08k800000';
function letters(){
  const G=[[0,null,4]],base={},put=(c,r)=>{let w=0;for(let x=0;x<5;x++)if(r.some(q=>q>>4-x&1))w=x+1;G.push([c,r,w+1]);};
  [...ABC].forEach((c,i)=>{base[c]=[0,0,...[...BITS.substr(i*8,8)].map(q=>parseInt(q,32))];put(c.charCodeAt(0),base[c]);});G.push([32,null,4],[160,null,4]);
  const MARK={'\u0300':[8,4],'\u0301':[2,4],'\u0302':[4,10],'\u0303':[9,22],'\u0308':[10,0],'\u030a':[4,10,4],'\u030c':[10,4],'\u0327':[4]}; // the same letters with something above them
  for(let c=0xc0;c<0x180;c++){
    const [a,m,z]=String.fromCharCode(c).normalize('NFD');if(z||!m||!MARK[m]||!base[a])continue;
    let r=[...base[a]],k=MARK[m];if(a==='i'){r=r.map((q,i)=>i<4?0:q>>1);k=k.map(q=>q<<1&28);}
    if(m==='\u0327')r[9]|=4;else{const top=r.findIndex((q,i)=>q&&(i>3||a<'a'));k.forEach((q,i)=>r[Math.max(0,top-k.length+i)]|=q);}
    put(c,r);
  }
  G.sort((a,b)=>a[0]-b[0]);
  const U=128,s=(a,...v)=>{for(const x of v)a.push(x>>8&255,x&255);return a;},l=(a,...v)=>{for(const x of v)s(a,x>>>16,x);return a;};
  const glyf=[],loca=[0],hmtx=[],n=G.length;let most=0;
  for(const [,r,w] of G){
    s(hmtx,w*U,0);
    if(r){
      const box=[];r.forEach((q,y)=>{for(let x=0;x<5;x++){if(!(q>>4-x&1))continue;const a=x;while(x<4&&q>>3-x&1)x++;const o=box.find(b=>b[0]===a&&b[1]===x+1&&b[3]===y);if(o)o[3]++;else box.push([a,x+1,y,y+1]);}});
      const Y=y=>(9-y)*U,xy=box.flatMap(([a,b,t,e])=>[[a*U,Y(e)],[a*U,Y(t)],[b*U,Y(t)],[b*U,Y(e)]]),X=xy.map(p=>p[0]),V=xy.map(p=>p[1]);most=Math.max(most,box.length);
      s(glyf,box.length,Math.min(...X),Math.min(...V),Math.max(...X),Math.max(...V),...box.map((_,i)=>i*4+3),0);
      for(let i=0;i<xy.length;i++)glyf.push(1);
      for(const k of [0,1])xy.forEach((p,i)=>s(glyf,p[k]-(i?xy[i-1][k]:0)));
      while(glyf.length&3)glyf.push(0);
    }
    loca.push(glyf.length);
  }
  const C=G.slice(1),m=C.length+1,lg=Math.floor(Math.log2(m)),T={
    'OS/2':l(s([],0,640,400,5,0,512,512,0,0,512,512,0,512,128,384,0,0,0,0,0,0),0,0,0,0,0x20202020).concat(s([],0x40,32,C[C.length-1][0],7*U,-U,0,9*U,U)),
    cmap:s(l(s([],0,1,3,1),12),4,16+m*8,0,m*2,2<<lg,lg,m*2-(2<<lg),...C.map(g=>g[0]),65535,0,...C.map(g=>g[0]),65535,...C.map((g,i)=>i+1-g[0]),1,...Array(m).fill(0)),
    glyf,head:s(l(s([],1,0,1,0),0,0x5f0f3cf5),3,8*U,0,0,0,0,0,0,0,0,0,-U,6*U,9*U,0,8,2,1,0),hhea:s([],1,0,7*U,-U,0,6*U,0,0,5*U,1,0,0,0,0,0,0,0,n),hmtx,loca:l([],...loca),
    maxp:s([],1,0,n,most*4,most,0,0,1,0,0,0,0,0,0,0,0),name:s([],0,0,6),post:l([],0x30000,0,0,0,0,0,0,0)};
  const tags=Object.keys(T).sort(),head=s([],1,0,tags.length,128,3,tags.length*16-128),body=[];
  for(const t of tags){for(const c of t)head.push(c.charCodeAt(0));l(head,0,12+tags.length*16+body.length,T[t].length);for(const b of T[t])body.push(b);while(body.length&3)body.push(0);}
  return new Uint8Array(head.concat(body)).buffer;
}
try{const f=new FontFace('Blocky',letters(),{weight:'100 900'});D.fonts.add(f);f.load().catch(()=>{});}catch(e){}

// ---- how large it is: the largest whole size at which 320 x 240 big pixels fit, or the one chosen in the settings ----
const Z={hud:{s:2,g:2,w:320,h:240},menu:{s:2,g:2,w:320,h:240},most:1,safe:[0,0,0,0]};
let want=0;try{want=+localStorage.getItem('blockcraft.gui')||0;}catch(e){}
const seen=[];
function fit(){
  const r=window.devicePixelRatio||1,iw=innerWidth,ih=innerHeight,w=iw*r,h=ih*r,touch=D.body.classList.contains('touchy'),st=getComputedStyle(R),px=k=>parseFloat(st.getPropertyValue(k))||0;
  const [l,,q]=Z.safe=[px('--sl'),px('--st'),px('--sr'),px('--sb')],top=Math.max(1,Math.min(w/320|0,h/240|0));Z.most=top;Z.touch=touch;
  let a=want?Math.min(want,top):top,b=a;
  if(touch){a=Math.max(1,Math.floor(r*Math.max(1,Math.min(2.7,(iw/2-80-q)/115,(iw/2-146-l)/91))));b=Math.max(1,Math.min(Math.ceil(40*r/18),Math.floor(Math.min((w-(l+q)*r)/250,h/146))));}
  for(const [k,s] of [['hud',a],['menu',b]]){
    const g=s/r,W=2*Math.ceil(iw/g/2-1e-6),H=2*Math.ceil(ih/g/2-1e-6);
    Object.assign(Z[k],{s,g,w:W,h:H,x:Math.round((iw-W*g)/2*r)/r,y:ih-H*g});
  }
  R.style.setProperty('--hg',Z.hud.g);
  for(const e of D.querySelectorAll('.gui'))layer(e);
  for(const f of seen)f();
}
function layer(e){ // makes an element a sheet of big pixels over the whole screen
  const z=Z[e.id==='hudg'?'hud':'menu'],s=e.style;e.classList.add('gui');s.setProperty('--g',z.g);s.setProperty('--W',z.w+'px');s.setProperty('--H',z.h+'px');s.setProperty('--x0',z.x+'px');s.setProperty('--y0',z.y+'px');return e;
}
let fitT=0;addEventListener('resize',()=>{fit();clearTimeout(fitT);fitT=setTimeout(fit,250);});

// ---- drawing ----
function pic(w,h,f){const c=make('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return 'url('+c.toDataURL()+')';}
function panel(g,x,y,w,h,c='#c6c6c6',hi='#fff',lo='#555'){ // a window: black line round it, light from the upper left
  fillR(g,'#000',[x+2,y,w-4,h],[x,y+2,w,h-4],[x+1,y+1,w-2,h-2]);fillR(g,c,[x+3,y+1,w-6,h-2],[x+1,y+3,w-2,h-6],[x+2,y+2,w-4,h-4]);
  fillR(g,hi,[x+2,y+1,w-5,2],[x+1,y+2,2,h-5],[x+3,y+3,1,1]);fillR(g,lo,[x+3,y+h-3,w-5,2],[x+w-3,y+3,2,h-5],[x+w-4,y+h-4,1,1]);
}
function slot(g,x,y,w=18,h=18){fillR(g,'#8b8b8b',[x,y,w,h]);fillR(g,'#373737',[x,y,w-1,1],[x,y,1,h-1]);fillR(g,'#fff',[x+1,y+h-1,w-1,1],[x+w-1,y+1,1,h-1]);}
function bits(g,x,y,art,col){art.split('/').forEach((r,j)=>{for(let i=0;i<r.length;i++)if(col[r[i]])fillR(g,col[r[i]],[x+i,y+j,1,1]);});}
const ARROW=(g,x,y,w,c)=>{const h=8;fillR(g,c,[x,y+6,w-9,3]);for(let i=0;i<h;i++)fillR(g,c,[x+w-9+i,y+i,1,15-i*2]);}; // points to the right, 15 high
const FLAME='......#......./.....##......./.....###....../..#..####...../..##.####.#.../..##.#####.#../.###.#####.##./.##########.##/.#############/##############/######++######/.####++++####./.###+++++####./..###++++###..';
const STONE=(lo,hi,c)=>pic(64,20,g=>{let n=7;fillR(g,c,[0,0,64,20]);for(let i=0;i<230;i++){n=n*16807%2147483647;fillR(g,n&64?hi:lo,[n%64,(n>>8)%20,1+(n>>14&1),1]);}});
const css=(k,v)=>R.style.setProperty(k,v);
css('--stone',STONE('#666','#777','#6f6f6f'));css('--stone2',STONE('#6b76a6','#8791c4','#7883b6'));css('--dark',STONE('#292929','#303030','#2c2c2c'));
css('--bar',pic(182,22,g=>{fillR(g,'rgba(0,0,0,.42)',[1,1,180,20]);fillR(g,'#000',[1,0,180,1],[1,21,180,1],[0,1,1,20],[181,1,1,20]);for(let i=0;i<9;i++){const x=1+i*20;fillR(g,'#8d8d8d',[x,1,20,1],[x,1,1,20]);fillR(g,'#5a5a5a',[x+19,2,1,19],[x+1,20,19,1]);}}));
css('--sel',pic(24,23,g=>{fillR(g,'#1b1b1b',[1,0,22,1],[1,22,22,1],[0,1,1,21],[23,1,1,21],[4,4,16,1],[4,18,16,1],[4,4,1,15],[19,4,1,15]);fillR(g,'#d9d9d9',[1,1,22,3],[1,19,22,3],[1,1,3,21],[20,1,3,21]);fillR(g,'#fff',[1,1,22,1],[1,1,1,21]);fillR(g,'#8a8a8a',[2,21,21,1],[22,2,1,20]);}));

// ---- one thing in a box: picture, number, wear. Drawn anew only when it became another one ----
let G=null;
function thing(e,q,s,count=true){
  const k=q?[q.t,q.n,q.d|0,q.e|0,s,count,G.look(q)].join():'';if(e.q===k)return;e.q=k;
  if(!q){e.textContent='';e.classList.remove('ench','splash');return;}
  let c=e.firstChild;if(!c||c.tagName!=='CANVAS'){e.textContent='';c=make('canvas','',e);}else while(c.nextSibling)c.nextSibling.remove();
  const p=16*s;c.width=c.height=p;c.getContext('2d').drawImage(G.icon(q.t,p),0,0);
  const [ench,splash]=G.look(q).split('');e.classList.toggle('ench',ench==='1');e.classList.toggle('splash',splash==='1');
  if(q.n>1&&count)make('span','cnt',e,q.n);
  const m=q.d>0&&G.wear(q.t);if(m){const v=1-q.d/m,w=make('i','wear',e),b=make('b','',w);b.style.width=Math.round(v*13)+'px';b.style.background='hsl('+Math.round(v*120)+',100%,50%)';}
}

// ---- the windows with things ----
const row=(p,from,n,x,y,cols=9)=>Array.from({length:n},(_,i)=>[p+(from+i),x+i%cols*18,y+(i/cols|0)*18]);
const nice=s=>/[a-z]/.test(s)?s:s.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
// w, h: size. slots: [key, x, y, big]. title: [text, x, y], without x in the middle. inv: where the own things begin. crop: the part a phone shows on the left (or on top of the own things, with book).
// draw(g): what is painted once. live(): called when something may have changed; mark(x,y,w,h) wipes that part back to the window.
const WIN={
  chest(u){
    const n=u.n||27,t=[nice(u.title||'Chest')];
    if(n===5)return {w:176,h:133,title:[...t,8,6],inv:51,slots:row('c',0,5,44,20)};
    if(n===9)return {w:176,h:166,title:t,inv:84,slots:row('c',0,9,62,17,3)};
    const r=Math.ceil(n/9);return {w:176,h:114+18*r,title:[...t,8,6],inv:31+18*r,slots:row('c',0,n,8,18)};
  },
  craft:()=>({w:176,h:166,title:['Crafting',29,6],inv:84,book:[5,34],slots:[...row('g',0,9,30,17,3),['o0',124,35,1]],crop:[29,16,118,56],draw(g){ARROW(g,90,35,22,'#8b8b8b');}}),
  inv(u,touch){
    const worn=touch&&armPage&&{slots:row('a',0,5,4,1,5),crop:[0,0,96,18]};
    if(G.survival)return {w:176,h:166,title:['Crafting',97,8],inv:84,plain:1,book:[104,61],fig:touch?null:[26,8,49,70],
      slots:[...(touch?[]:row('a',0,4,8,8,1).concat([['a4',77,62]])),...row('g',0,4,98,18,2),['o0',154,28]],crop:[97,17,75,37],
      draw(g){if(!touch)fillR(g,'#000',[25,7,51,72]);if(!worn)ARROW(g,135,29,16,'#8b8b8b');},...worn};
    if(touch)return {w:0,h:0,inv:0,plain:1,list:1,bin:1,title:[''],slots:[],...worn};
    const own=G.tab===-2;
    return {w:195,h:136,plain:1,creative:1,list:!own,title:own?['Survival Inventory',8,6]:[G.tab<0?'Search Items':G.bag[G.tab].name,8,6],fig:own?[73,6,32,43]:null,
      slots:[...(own?[['a0',54,6],['a1',54,33],['a2',108,6],['a3',108,33],['a4',35,20],...row('i',9,27,9,54),['x0',173,112]]:[]),...row('i',0,9,9,112)],
      draw(g){
        if(own){fillR(g,'#000',[72,5,34,45]);bits(g,177,116,'.xx./xxxx/..../x.xx/x.xx/x.xx/xxxx',{x:'#b33'});return;}
        for(let j=0;j<5;j++)for(let i=0;i<9;i++)slot(g,8+i*18,17+j*18);
        slot(g,174,17,14,112);if(G.tab===-1){fillR(g,'#000',[80,4,90,12]);fillR(g,'#373737',[81,5,88,10]);}
      }};
  },
  furn:()=>({w:176,h:166,title:['Furnace'],inv:84,slots:[['f0',56,17],['f1',56,53],['f2',116,35,1]],crop:[52,14,92,58],draw(g){bits(g,56,36,FLAME,{'#':'#8b8b8b','+':'#8b8b8b'});ARROW(g,79,34,24,'#8b8b8b');},
    live(o){const s=G.furn(),f=s.b>0?Math.max(1,Math.min(14,Math.ceil(s.b/(s.bt||1)*14))):0,p=Math.min(24,Math.floor(s.p*2.4));
      o.once('f',f,g=>{o.mark(56,36,14,14);bits(g,56,50-f,FLAME.split('/').slice(14-f).join('/'),{'#':'#f0801c','+':'#ffe05a'});});
      o.once('p',p,g=>{o.mark(79,34,24,16);g.save();g.beginPath();g.rect(79,34,p,16);g.clip();ARROW(g,79,34,24,'#fff');g.restore();});}}),
  ench:(u,touch)=>({w:176,h:166,title:['Enchant',8,6],inv:84,slots:[touch?['g0',60,1]:['g0',25,47]],crop:[59,0,110,74],
    draw(g){if(!touch)g.drawImage(G.icon(G.T.BOOK,32),17,12);fillR(g,'#373737',[59,13+(touch?8:0),109,1],[59,13+(touch?8:0),1,58]);fillR(g,'#fff',[60,71+(touch?8:0),109,1],[168,14+(touch?8:0),1,58]);},
    live(o){
      const l=G.offers(),y0=touch?22:14;
      for(let i=0;i<3;i++){
        const q=l[i],ok=q&&(!G.survival||G.lvl>=q.cost),e=o.el('off'+i,'offer rune',60,y0+19*i,108,19);
        o.once('e'+i,q?[q.cost,ok,q.hint].join():'-',()=>{
          e.className='offer rune'+(ok?'':' no');e.textContent='';if(q)e.dataset.en=i;else{delete e.dataset.en;return;}
          make('i','',e,String(i+1));
          if(touch)make('b','',e,q.hint);else{const c=make('canvas','',e);c.width=78;c.height=16;runes(c.getContext('2d'),q.hint+q.cost+i,ok?'#5c4f3a':'#3d3428');}
          make('span','',e,String(q.cost));
        });
      }
    }}),
  brew:()=>({w:176,h:166,title:['Brewing Stand'],inv:84,slots:[['b4',17,17],['b3',79,17],['b0',56,51],['b1',79,58],['b2',102,51]],crop:[14,13,108,64],
    draw(g){
      fillR(g,'#6e6e6e',[80,36,14,3],[86,39,2,10],[64,43,46,2],[63,43,2,6],[109,43,2,6],[86,49,2,7]);
      fillR(g,'#373737',[59,43,20,6]);fillR(g,'#8b8b8b',[60,44,18,4]);bits(g,97,16,DOWN,{x:'#8b8b8b'});bits(g,63,14,FOAM,{x:'#8b8b8b'});fillR(g,'#6e6e6e',[36,24,10,2],[46,24,2,22],[46,45,13,2]);
    },
    live(o){const s=G.brew(),c=Math.ceil(s.ch/20*18),d=Math.floor(s.p/20*28),b=s.p>0?1+(performance.now()/140|0)%7:0;
      o.once('c',c,g=>{o.mark(60,44,18,4);fillR(g,'#f0a818',[60,44,c,4]);fillR(g,'#ffd860',[60,44,c,1]);});
      o.once('d',d,g=>{o.mark(97,16,9,28);bits(g,97,16,DOWN.split('/').slice(0,d).join('/'),{x:'#fff'});});
      o.once('b',b,g=>{o.mark(63,14,12,28);if(b)bits(g,63,14+(7-b)*4,FOAM.split('/').slice((7-b)*4).join('/'),{x:'#fff'});});}}),
  anvil:()=>({w:176,h:166,title:['Repair & Combine',60,6],inv:84,slots:[['g0',27,47],['g1',76,47],['v0',134,47]],crop:[25,45,128,34],
    draw(g){bits(g,17,8,'.....xxxx..../...xxxxxxx.../..xxxxxxxxx../..xxxx.xxxx../..xx..xx.xx../......yy...../......yy...../......yy...../......yy...../......yy...../......yy...../......yy...../......yy.....'.replace(/x/g,'x'),{x:'#6a6a6a',y:'#7a5a34'});
      fillR(g,'#8b8b8b',[53,53,13,3],[58,48,3,13]);ARROW(g,102,48,22,'#8b8b8b');},
    live(o){const r=G.anvil(),no=r&&G.survival&&G.lvl<r.cost,t=r?r.cost?'Cost: '+r.cost+' levels':'':G.uget('g0')&&G.uget('g1')?'These do not go together':'';
      o.once('t',t+no,g=>{o.mark(99,45,28,21);if(t&&!r){for(let i=0;i<15;i++)fillR(g,'#c03030',[104+i,48+i,3,2],[118-i,48+i,3,2]);}const e=o.el('cost','cost');e.textContent=t;e.style.display=t?'':'none';e.classList.toggle('bad',!r||!!no);});}}),
  trade(u,touch){
    return {w:276,h:166,title:[G.job(u),107,6],inv:84,invX:108,side:['Trades',5,6],slots:[['g0',136,37],['g1',162,37],['t0',220,37,1]],crop:[134,33,110,26],offers:1,
      draw(g){ARROW(g,186,37,22,'#8b8b8b');if(!touch){fillR(g,'#373737',[4,17,96,1],[4,17,1,142]);fillR(g,'#8b8b8b',[5,18,95,141]);fillR(g,'#fff',[5,159,96,1],[100,18,1,142]);}},
      live(o){
        const l=G.deals();
        l.forEach((d,i)=>{
          const e=o.list.children[i]||make('div','offer',o.list);e.dataset.tr=i;e.classList.toggle('no',!d.ok);e.classList.toggle('cur',u.pick===i);
          if(!e.firstChild){for(const c of ['in','to','out'])make('div',c,e);}
          thing(e.children[0],d.give,Z.menu.s);thing(e.children[2],d.get,Z.menu.s);e.children[1].textContent=d.left?'':'×';
        });
      }};
  },
};
const DOWN=Array.from({length:28},(_,i)=>i<20?'...xxx...':'.'.repeat(i-20>>1)+'x'.repeat(9-(i-20>>1)*2)+'.'.repeat(i-20>>1)).join('/');
const FOAM='....xx....../...x..x...../...x..x...../....xx....../.........x../........x.x./.........x../..x........./.x.x......../..x.....xx../.......x..x./.......x..x./...xx...xx../..x..x....../..x..x....../...xx......./........x.../.......x.x../..x.....x.../.x.x......../..x........./......xx..../.....x..x.../.....x..x.../......xx..../...x......../..x.x......./...x........';
function runes(g,s,c){ // signs nobody can read: made up from the text, half of each is the mirror of the other
  let h=7;for(const q of s)h=(h*31+q.charCodeAt(0))%2147483647;const r=n=>(h=h*16807%2147483647)%n;let x=1;
  for(let l=0;l<2;l++,x=1)while(x<72){if(r(6)===0){x+=3;continue;}const w=3+r(2)*2;for(let y=0;y<6;y++){const b=r(8);for(let i=0;i<w;i++)if(b>>Math.min(i,w-1-i)&1)fillR(g,c,[x+i,1+l*8+y,1,1]);}x+=w+1;}
}

let win,bg,lay='',q=null,cells=[],live={},lab=[],box=null,arm=0,armPage=0,bookOn=false,only=false,bookTab=0,shift=[0,0],recs=[],recKey='',pageN=0;
try{bookOn=localStorage.getItem('blockcraft.book')==='1';}catch(e){}
const label=(t,x,y,c='')=>{const e=pos(make('div','lab '+c,win,t),x,y);lab.push(e);return e;};
const cell=(k,x,y,up)=>{const d=pos(make('div','icell',up||box),x-1,y-1);d.dataset.k=k;cells.push(d);return d;};
const button=(cls,up,x,y,w,h,f,t)=>{const b=pos(make('div',cls,up,t),x,y,w,h);b.act=f;lab.push(b);return b;};
const bigIn=()=>q&&q.book&&G.R.length;
const ctxOf=(w,h)=>{bg.width=w;bg.height=h;bg.style.width=w+'px';bg.style.height=h+'px';return bg.getContext('2d');};
function build(){
  const u=G.ui,touch=Z.touch,z=Z.menu;win=$('iwin');bg=$('ibg');box=$('invbody');
  const old=box.querySelector('.plist,.two'),top=old?old.scrollTop:0;
  box.textContent='';for(const e of lab)e.remove();lab=[];cells=[];live={};recKey='';G.fig=null;
  q=(WIN[u.kind]||WIN.chest)(u,touch);win.className='ipanel k-'+u.kind;
  const bagQ=$('bagQ'),recQ=$('recQ'),bw=$('ibook');bagQ.style.display=q.list&&(touch||G.tab===-1)?'':'none';$('ititle').textContent=q.title[0];
  const book=!!q.book&&(touch||bookOn);bw.style.display=book?'block':'none';
  (touch?phone:desk)(u,z,book);
  const l=box.querySelector('.plist,.two');if(l){l.scrollTop=top;l.addEventListener('scroll',seeList);}
  if(book)bookLook();
}
function slots(g,l){for(const [k,x,y,big] of l){if(big)slot(g,x-5,y-5,26,26);else slot(g,x-1,y-1);cell(k,x,y,q.two);}}
function desk(u,z,book){
  let x=z.w-q.w>>1;const y=z.h-q.h>>1,bw=$('ibook');
  if(book){const wide=z.w>=379;if(wide)x=177+((z.w-q.w-200)>>1);pos(bw,(z.w-147>>1)-(wide?86:0),z.h-166>>1,147,166);}
  pos(win,x,y,q.w,q.h);shift=[0,0];const g=ctxOf(q.w,q.h);panel(g,0,0,q.w,q.h);
  if(q.side)label(q.side[0],5+(88>>1)-24,6);
  const t=$('ititle');t.style.top=(q.title[2]||6)+'px';if(q.title[1]!==undefined){t.style.left=q.title[1]+'px';t.style.width='';}else{t.style.left=0;t.style.width=q.w+'px';}
  if(u.two)q.two=make('div','two',box);
  slots(g,q.slots);q.two=null;
  if(q.inv!==undefined&&!q.creative){const X=q.invX||8;if(!q.plain)label('Inventory',X-(q.invX?1:0),q.inv-12);slots(g,[...row('i',9,27,X,q.inv),...row('i',0,9,X,q.inv+58)]);}
  if(q.draw)q.draw(g);
  if(q.creative)creative();
  if(q.fig)figure(...q.fig);
  if(q.offers){q.at=pos(make('div','offs',box),5,18,96,140);}
  if(q.book)button('bookb',win,q.book[0],q.book[1],20,18,()=>{bookOn=!bookOn;try{localStorage.setItem('blockcraft.book',bookOn?'1':'0');}catch(e){}G.click();lay='';G.render();}).title='recipe book';
}
function figure(x,y,w,h){const c=pos(make('canvas','fig',win),x,y,w,h);lab.push(c);c.width=w*Z.menu.s;c.height=h*Z.menu.s;G.fig={c,key:''};}
function creative(){
  // Keep search and the player's inventory at the right edge of their rows.
  const split=Math.ceil(G.bag.length/2),width=Math.min(26,Math.floor(q.w/(split+1))-1);
  for(const i of [...G.bag.keys(),-1,-2]){
    const low=i===-2||i>=split,x=i<0?q.w-width:(i%split)*(width+1);
    const c=i===-1?'eye':G.icon(i===-2?G.T.CHEST:G.bag[i].icon,16*Z.menu.s);
    const on=G.tab===i,d=pos(make('div','icell btab'+(low?' low':'')+(on?' cur':''),box),x,low?q.h-4:-22,width,26);d.dataset.tab=i;
    if(c==='eye')d.innerHTML=PX.of('eye');else{const p=make('canvas','',d);p.width=p.height=c.width;p.getContext('2d').drawImage(c,0,0);}
  }
  if(q.list){pos(plist(9),8,17,162,90);q.scr=pos(make('div','scrollThumb',box),175,18,12,15);}
}
function plist(cols){ // everything there is; pictures only where one looks
  const l=G.found(),d=make('div','plist',box);d.style.gridTemplateColumns='repeat('+cols+',18px)';d.cols=cols;q.pl=d;
  for(const t of l){const c=make('div','icell',d);c.dataset.k='p'+t;}
  if(!l.length)make('div','none',d,'nothing found');return d;
}
function seeList(){
  const l=q&&q.pl;if(!l)return;const a=(l.scrollTop/18|0)*l.cols,b=a+(Math.ceil(l.clientHeight/18)+1)*l.cols;
  for(let i=a;i<b&&i<l.children.length;i++){const c=l.children[i];if(c.dataset.k&&!c.firstChild)thing(c,G.uget(c.dataset.k),Z.menu.s);}
  const m=l.scrollHeight-l.clientHeight;if(q.scr){q.scr.style.top=18+(m>0?Math.round(l.scrollTop/m*95):0)+'px';q.scr.classList.toggle('off',m<=0);}
}
function phone(u,z,book){ // two windows side by side over the whole height, tabs on the left
  const g0=z.g,sl=Math.ceil(Z.safe[0]/g0),sr=Math.ceil(Z.safe[2]/g0),x0=sl+2,x1=z.w-sr-2,y0=2+Math.ceil(Z.safe[1]/g0-z.y/g0),y1=z.h-2-Math.ceil(Z.safe[3]*0.5/g0),tabs=book||q.list?21:0,av=x1-x0-tabs-2,n=(av-28)/18|0;
  let lw,cr;const cw=q.crop?q.crop[2]:0;
  if(book||q.list){cr=Math.max(Math.ceil((n-1)/2),Math.ceil((q.top=cw)/18));cr=Math.min(9,cr);lw=18*Math.min(10,n-cr);}
  else if(q.offers){lw=96;cr=Math.min(9,(av-28-lw)/18|0);q.top=cw;}
  else if(q.crop){lw=Math.max(cw,18*Math.min(9,n>>1));cr=Math.min(9,(av-28-lw)/18|0);}
  else{const c=q.slots.length;lw=18*Math.min(c>9?9:c===9?3:5,Math.ceil(n/2));cr=Math.min(9,(av-28-lw)/18|0);if(c<10)lw=Math.max(lw,72);}
  const w=tabs+lw+14+2+18*cr+14,h=y1-y0,ox=x0+((x1-x0-w)>>1),rx=tabs+lw+16,rw=18*cr+14;
  pos(win,ox,y0,w,h);const g=ctxOf(w,h);panel(g,tabs,0,lw+14,h);panel(g,rx,0,rw,h);
  const t=$('ititle'),yy=20;pos(t,tabs+7,7);t.style.width=lw+'px';label('Inventory',rx+7,7);
  const list=(x,y,W,H,cls)=>{const d=pos(make('div',cls,box),x,y,W,H);return d;};
  if(u.kind==='inv')button('hbtn'+(armPage?' on':''),win,rx+rw-46,2,20,16,()=>{armPage=armPage?0:1;G.click();lay='';G.render();}).innerHTML=PX.of('man');
  let ry=yy;const part=(dx,dy)=>{shift=[dx,dy];const c=q.crop;g.save();g.beginPath();g.rect(dx+c[0]-6,dy+c[1]-6,c[2]+12,c[3]+12);g.clip();g.translate(dx,dy);
    for(const [k,x,y,big] of q.slots){if(big)slot(g,x-5,y-5,26,26);else slot(g,x-1,y-1);cell(k,x+dx,y+dy);}if(q.draw)q.draw(g);g.restore();};
  if(q.top&&q.crop){part(rx+7+((18*cr-cw)>>1)-q.crop[0],yy-q.crop[1]);ry=yy+q.crop[3]+4;}
  else if(q.crop&&!book&&!q.list){part(tabs+7+((lw-cw)>>1)-q.crop[0],yy+Math.max(0,(h-yy-8-q.crop[3])>>1)-q.crop[1]);}
  else if(!book&&!q.list){const cols=lw/18|0,d=list(tabs+7+((lw-cols*18)>>1),yy,cols*18,h-yy-7,'two');d.style.gridTemplateColumns='repeat('+cols+',18px)';for(const [k] of q.slots){const c=cell(k,0,0,d);c.classList.add('fr');}}
  if(q.list){
    const l=pos(plist(lw/18|0),tabs+7,yy,lw,h-yy-7);l.classList.add('frs');
    const ids=[-1,...G.bag.keys()],th=Math.min(22,(h/ids.length)|0);ids.forEach((i,j)=>{const d=pos(make('div','icell btab side'+(G.tab===i?' cur':''),box),0,j*th,tabs+2,th);d.dataset.tab=i;if(i<0)d.innerHTML=PX.of('eye');else{const c=G.icon(G.bag[i].icon,16*z.s),p=make('canvas','',d);p.width=p.height=c.width;p.getContext('2d').drawImage(c,0,0);}});
    pos($('bagQ'),tabs+7+Math.max(0,lw-62),4,62,12);t.style.width=Math.max(0,lw-66)+'px';t.textContent=G.tab<0?'All':G.bag[G.tab].name;
  }
  if(q.offers)q.at=list(tabs+7,yy,lw,h-yy-7,'offs');
  if(book){pos($('ibook'),ox,y0,tabs+lw+14,h);t.textContent='Recipes';}
  const own=list(rx+7,ry,18*cr,h-ry-7,'own');own.style.gridTemplateColumns='repeat('+cr+',18px)';
  for(let i=0;i<36;i++)cell('i'+i,0,0,own).classList.add('fr');
  if(q.bin)cell('x0',0,0,own).classList.add('fr','bin');
}
const api={ // for live()
  get list(){return q.at;},once(k,v,f){if(live[k]===v)return;const first=!(k in live);live[k]=v;const g=bg.getContext('2d');g.save();g.translate(...shift);f(g,first);g.restore();},
  mark(x,y,w,h){const g=bg.getContext('2d');fillR(g,'#c6c6c6',[x,y,w,h]);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();q.draw(g);g.restore();},
  el(k,cls,x,y,w,h){const o=lab.find(e=>e.id==='u-'+k);if(o)return o;const e=make('div',cls,win);e.id='u-'+k;if(x!==undefined)pos(e,x+shift[0],y+shift[1],w,h);lab.push(e);return e;},
};
// the book of recipes: 20 on a page, those that cannot be made now are red
const BTABS=[['all',null],['tools',[5]],['building',[0,1,3]],['redstone',[4]],['other',[2,6,7]]];
function bookLook(){
  const b=$('ibook'),z=Z.menu,touch=Z.touch,cv=$('bbg'),list=$('recipes'),W=b.offsetWidth,H=b.offsetHeight,tw=touch?21:0;
  for(const e of [...b.querySelectorAll('.btab,.bbtn')])e.remove();
  cv.width=W;cv.height=H;cv.style.width=W+'px';cv.style.height=H+'px';const g=cv.getContext('2d');
  if(!touch){panel(g,0,0,147,166);fillR(g,'#000',[23,11,86,14]);fillR(g,'#373737',[24,12,84,12]);}
  const th=touch?22:27;
  BTABS.forEach(([n],i)=>{const d=pos(make('div','btab side'+(bookTab===i?' cur':''),b),touch?0:-30,touch?i*th:3+i*th,touch?tw+2:33,touch?th:27);d.dataset.bt=i;d.title=n;const t=[G.T.BOOK,G.T.TOOL,G.T.BRICK,G.T.REDST,G.T.APPLE][i],p=make('canvas','',d),c=G.icon(t,16*z.s);p.width=p.height=c.width;p.getContext('2d').drawImage(c,0,0);});
  const f=(c,x,y,w,h,k,html)=>{const d=pos(make('div','bbtn '+c,b),x,y,w,h);d.dataset.bb=k;d.innerHTML=html||'';return d;};
  f('btn'+(only?' on':''),touch?W-32:110,touch?3:12,touch?24:26,touch?14:14,'only',PX.of('make')).title='show what can be made';
  if(touch){pos($('recQ'),W-32-46,4,44,12);const c=(W-tw-14)/25|0;pos(list,tw+7,20,W-tw-14,H-27);list.style.gridTemplateColumns='repeat('+c+',25px)';}
  else{pos($('recQ'),26,14,80,9);pos(list,11,31,125,100);list.style.gridTemplateColumns='repeat(5,25px)';f('pgb',38,137,12,17,'-1',PX.of('back'));f('pgb',97,137,12,17,'1',PX.of('play'));f('pgn',50,142,47,9,'n');}
  bookList(true);
}
function bookList(fresh){ // which recipes there are, and which of them can be made
  const c=G.stock(),t=BTABS[bookTab][1],find=$('recQ').value.trim(),hit=find?new Set(G.find(find)):null,fams=new Set(),l=[];
  G.R.forEach((r,i)=>{
    if(G.OFF.has(r.out)||(t&&!t.includes(G.bagOf(r.out)))||(hit&&!hit.has(r.out)))return;
    const ok=G.can(r,c);if(only&&!ok)return;
    if(r.fam&&!ok){if(fams.has(r.fam))return;fams.add(r.fam);} // of ten colours the ones that can be made, and one more
    l.push([i,ok]);
  });
  const k=l.map(q=>q[0]).join(),list=$('recipes');
  if(fresh||k!==recKey){recKey=k;recs=l;list.textContent='';for(const [i] of l){const d=make('div','icell rec',list);d.dataset.r=i;}if(!l.length)make('div','none',list,only?'nothing can be made now':'nothing found');list.scrollTop=pageN=0;}
  l.forEach(([,ok],j)=>list.children[j].classList.toggle('no',!ok));bookSee();
}
function bookSee(){
  const list=$('recipes'),cols=Math.max(1,Math.round(list.clientWidth/25)),a=(list.scrollTop/25|0)*cols,b=a+(Math.ceil(list.clientHeight/25)+1)*cols;
  for(let i=a;i<b&&i<recs.length;i++){const d=list.children[i];if(!d.firstChild){const r=G.R[recs[i][0]];thing(d,{t:r.out,n:r.n},Z.menu.s);}}
  const n=$('ibook').querySelector('.pgn');if(n){const m=Math.max(1,Math.ceil(recs.length/20));n.textContent=(pageN+1)+'/'+m;for(const e of $('ibook').querySelectorAll('.pgb'))e.classList.toggle('off',e.dataset.bb==='1'?pageN>=m-1:pageN<1);}
}
function page(d){const m=Math.max(1,Math.ceil(recs.length/20)),n=Math.max(0,Math.min(m-1,pageN+d));if(n===pageN)return;pageN=n;$('recipes').scrollTop=n*100;bookSee();G.click();}
function render(){ // shows the open window; only what changed is drawn
  const u=G.ui;if(!u)return;
  const key=[u.kind,u.n,u.title,!!u.two,G.survival,G.tab,G.query,bookOn,armPage,Z.menu.s,Z.menu.w,Z.menu.h,Z.touch,G.offN].join('|');
  if(key!==lay){lay=key;build();}
  const s=Z.menu.s,gh=G.ghost;
  for(const d of cells){
    const k=d.dataset.k,v=G.uget(k),e=!v&&(k[0]==='a'||k[0]==='b')?G.empty(k):!v&&gh&&k[0]==='g'?gh[k]:null;
    const p=G.drag&&G.drag.get(k);thing(d,p||v||e,s);d.classList.toggle('ghost',!v&&!!e&&k[0]!=='g');d.classList.toggle('red',!v&&!!e&&k[0]==='g');d.classList.toggle('cur',Z.touch&&k==='i'+G.sel);d.classList.toggle('drag',!!p);
  }
  if(q.live)q.live(api);seeList();if(q.book&&(Z.touch||bookOn))bookList();
  const c=$('curitem');thing(c,G.CUR,s);c.style.display=G.CUR?'block':'none';
}
// what a press in a window does besides the boxes; true: it was for me
let pull=null;
function press(x,y,e){
  const b=e.closest('.bookb,.hbtn');if(b&&b.act){b.act();return true;}
  const t=e.closest('[data-bt]');if(t){bookTab=+t.dataset.bt;G.click();bookLook();return true;}
  const f=e.closest('[data-bb]');if(f){const k=f.dataset.bb;if(k==='only'){only=!only;G.click();f.classList.toggle('on',only);bookList(true);}else if(k!=='n')page(+k);return true;}
  if(q&&q.scr&&inBar(x,y)){pull=true;drag(x,y);return true;}
  return false;
}
const inBar=(x,y)=>{const r=win.getBoundingClientRect(),g=Z.menu.g;x=(x-r.left)/g;y=(y-r.top)/g;return x>=174&&x<188&&y>=17&&y<129;};
function drag(x,y){if(!pull||!q||!q.pl)return false;const r=win.getBoundingClientRect(),v=Math.max(0,Math.min(1,((y-r.top)/Z.menu.g-25)/95)),m=q.pl.scrollHeight-q.pl.clientHeight;q.pl.scrollTop=Math.round(v*m/18)*18;return true;}
let wheel=0;
function roll(e,dy){ // the wheel over a list: a row a notch
  if(!e)return;if(e.closest('#ibook')){wheel+=dy;if(Math.abs(wheel)>=50){page(Math.sign(wheel));wheel=0;}return;}
  const l=e.closest('.offs')||q&&q.pl;if(!l)return;wheel+=dy;const n=Math.trunc(wheel/50);if(n){wheel-=n*50;l.scrollTop+=n*(l===q.pl?18:20);}
}
const shut=()=>{lay='';q=null;pull=null;armPage=0;for(const e of lab)if(e.tagName==='CANVAS')e.remove();G.fig=null;};

// ---- what lies on the screen while playing ----
const HEART='.xx...xx./x##x.x##x/x#o#x###x/x#######x/x#######x/.x#####x./..x###x../...x#x.../....x....',MEAT='....xxx../...x###x./..x#o###x/..x#####x/..x####x./..xx##x../.x+xxx.../x++x...../.xx......',
 PLATE='xxx...xxx/x##x.x##x/x#oxxx##x/x#######x/xx#####xx/.x#####x./.x#####x./.x#####x./..xxxxx..',AIR='..xxxx.../.x....x../x.oo...x./x.o....x./x......x./x....o.x./.x....x../..xxxx...',POP='x.......x/..x...x../........./x.......x/........./..x...x../x.......x';
function tens(c,art,val,o){ // ten pictures, full, half or empty; o: right to left, colours, how much each one hops
  const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);const rows=art.split('/');
  for(let i=0;i<10;i++){
    const full=val>=i*2+2,half=!full&&val===i*2+1,was=o.was>=i*2+2?9:o.was===i*2+1?4:0,x0=(o.flip?9-i:i)*8,y0=2+(o.hop?o.hop(i):0);
    rows.forEach((r,y)=>{for(let x=0;x<9;x++){
      const q=r[x];if(q==='.'||q===undefined)continue;const left=o.flip?x>3:x<5,lit=full||(half&&left);
      g.fillStyle=q==='x'?(o.blink?'#fff':'#000'):lit?o.col[q]:was===9||(was===4&&left)?'#fff':o.off;g.fillRect(x0+x,y0+y,1,1);
    }});
  }
}
const hud={hp:20,was:20,at:-1e9,hop:0};
const RED={'#':'#e01414','o':'#ff9c94'},BROWN={'#':'#a5682c','o':'#d59b5c','+':'#eadfc4'},GREY={'#':'#b9bcc4','o':'#fff'};
function hearts(o,now=performance.now()){ // {hp,food,armor,regen,dry}
  if(o.hp<hud.hp){hud.was=hud.hp;hud.at=now;}hud.o=o;hud.hp=o.hp;
  const t=now-hud.at,blink=t<1000&&(t/150|0)%2===0,hp=Math.ceil(o.hp),low=hp<=4&&hp>0,wave=o.regen?(now/50|0)%25:-1;
  tens($('hearts'),HEART,hp,{col:RED,off:'#2b1414',blink,was:blink?Math.ceil(hud.was):0,hop:i=>(low?Math.random()*2|0:0)-(i===wave?2:0)});
  tens($('food'),MEAT,o.food,{col:BROWN,off:'#2a2018',flip:true,hop:()=>o.dry&&Math.random()<0.12?1:0});
  tens($('armor'),PLATE,o.armor,{col:GREY,off:'#33343a'});hud.live=t<1200||low||o.regen||(o.dry&&o.food<20);
}
let hudT=0;
function tick(now){if(hud.live&&hud.o&&now-hudT>(hud.o.dry?120:60)){hudT=now;hearts(hud.o,now);}}
function bubbles(c,n){ // of ten; the last one bursts
  const g=c.getContext('2d');g.clearRect(0,0,82,13);const k=Math.ceil(n);for(let i=0;i<k;i++)bits(g,(9-i)*8,2,i===k-1&&k-n>0.75?POP:AIR,{x:'#7fb8ff',o:'#fff'});
}
css('--xp0',pic(182,5,g=>{fillR(g,'#000',[1,0,180,5],[0,1,182,3]);fillR(g,'#2b3a1c',[1,1,180,3]);for(let i=1;i<18;i++)fillR(g,'#000',[i*10+1,1,1,3]);}));
css('--xp1',pic(182,5,g=>{fillR(g,'#000',[1,0,180,5],[0,1,182,3]);fillR(g,'#7fe02c',[1,1,180,3]);fillR(g,'#c8ff8a',[1,1,180,1]);for(let i=1;i<18;i++)fillR(g,'#3f7d14',[i*10+1,1,1,3]);}));
// small windows in the corner that tell something: at most five at a time
function toast(text,icon,head,key){
  const l=$('toasts');
  let d=key&&[...l.children].find(e=>e.noticeKey===key);
  if(!d){
    d=make('div','toast'+(head?' big':''),l);d.noticeKey=key;
    if(icon){const c=make('canvas','',d),i=G.icon(icon,16*Z.menu.s);c.width=c.height=i.width;c.getContext('2d').drawImage(i,0,0);}
    const t=make('div','',d);if(head)make('b','',t,head);make('span','',t);
    while(l.children.length>5)l.firstChild.remove();
  }
  PX.text(d.querySelector('span'),text);
  clearTimeout(d.hideTimer);clearTimeout(d.removeTimer);d.classList.remove('gone');
  const delay=key?1400:4600;
  d.hideTimer=setTimeout(()=>d.classList.add('gone'),delay);
  d.removeTimer=setTimeout(()=>d.remove(),delay+400);
}
function face(c,l){ // a head of 8 x 8, seen from the front
  const h=n=>'#'+n.toString(16).padStart(6,'0'),g=c.getContext('2d'),[skin,hair,cut,shirt,,extra]=l;c.width=c.height=8;
  fillR(g,h(skin),[0,0,8,8]);if(cut!=='bald')fillR(g,h(cut==='cap'?shirt:hair),[0,0,8,2],[0,2,1,2],[7,2,1,2]);if(cut==='long')fillR(g,h(hair),[0,2,1,6],[7,2,1,6]);
  fillR(g,'#fff',[1,4,2,1],[5,4,2,1]);fillR(g,'#2b3f8f',[2,4,1,1],[5,4,1,1]);fillR(g,'rgba(0,0,0,.35)',[3,6,2,1]);
  if(extra==='beard')fillR(g,h(hair),[1,6,6,2]);if(extra==='crown')fillR(g,'#e8b830',[0,0,8,1]);if(extra==='glasses')fillR(g,'#16181e',[1,4,6,1]);return c;
}
function players(e,l,head){e.textContent='';make('div','head',e,head);const b=make('div','list',e);if(l.length>10)b.classList.add('two');for(const p of l){const d=make('div',p.away?'away':'',b);face(make('canvas','',d),p.look);make('span','',d,p.name);}}

// ---- the name of the game, built from our letters: grass on top, earth below ----
function logo(c,word){
  const S=4,P=2;c.width=word.length*6*S-S+2*P;c.height=7*S+5+2*P;const g=c.getContext('2d'),on=[];
  [...word].forEach((q,i)=>{const n=ABC.indexOf(q);for(let y=0;y<7;y++){const r=parseInt(BITS[n*8+y],32);for(let x=0;x<5;x++)if(r>>4-x&1)on.push([P+(i*6+x)*S,P+y*S,y]);}});
  for(const [x,y] of on)fillR(g,'#000',[x-2,y-2,S+4,S+4+5]);for(const [x,y,j] of on)fillR(g,j<2?'#2c4a17':'#3f2c1c',[x,y+S,S,5]);
  let n=11;const r=k=>(n=n*16807%2147483647)%k;
  for(const [x,y,j] of on){const top=j<2;for(let a=0;a<S;a++)for(let b=0;b<S;b++){const grass=top||(j===2&&b<1+r(3));fillR(g,(grass?['#6fb540','#7cc64a','#5f9f36']:['#8a6242','#79543a','#9a7050'])[r(3)],[x+a,y+b,1,1]);}if(j===0)fillR(g,'#a5e070',[x,y,S,1]);}
}

// ---- the settings: pages with bars and buttons ----
const PAGES={main:'Options',video:'Video Settings',sound:'Music & Sounds',controls:'Controls'};let pageOn='main';
function options(p=pageOn){
  pageOn=PAGES[p]?p:'main';const s=$('settings');$('optT').textContent=PAGES[pageOn];s.dataset.p=pageOn;
  for(const e of s.querySelectorAll('.optl>*,.lbtnrow>*'))if(!e.classList.contains('lbtnrow'))e.style.display=(e.dataset.page||'main')===pageOn?'':'none';
  for(const e of s.querySelectorAll('[data-go]'))e.classList.toggle('on',e.dataset.go===pageOn);for(const e of s.querySelectorAll('.opt'))if(e.say)e.say();s.querySelector('.optl').scrollTop=0;keys(s);
}
function option(o){
  const up=$('settings').querySelector('.lbtnrow');let e;
  if(o.max===undefined){e=make('div','btn lbtn opt',up);e.say=()=>{e.innerHTML=o.text();};e.addEventListener('click',()=>{o.click();e.say();setTimeout(e.say,300);});}
  else{e=make('div','setrow opt',up);make('div','',e,o.label);const i=make('input','',e),v=make('div','setval',e);i.type='range';i.min=o.min;i.max=o.max;i.step=o.step||1;e.say=()=>{i.max=o.max;i.value=o.get();v.textContent=o.say?o.say(o.get()):o.get();};i.addEventListener('input',()=>{o.set(+i.value);v.textContent=o.say?o.say(+i.value):i.value;});}
  if(o.id)e.id=o.id;e.dataset.page=o.page||'main';e.say();return e;
}
// everything can be reached with Tab or the arrows and pressed with Enter
const BTN='.btn,.play,.lbtn,.key,.lch button,input,textarea',TOP=['keysP','helpP','lookP','modP','settings','death','winP','overlay'];
function keys(e){for(const b of e.querySelectorAll('.btn,.play,.lbtn,.key'))if(!b.hasAttribute('tabindex')){b.tabIndex=0;b.setAttribute('role','button');}}
addEventListener('keydown',e=>{
  if(e.defaultPrevented||!e.isTrusted||$('acct'))return;const id=TOP.find(i=>{const p=$(i);return p&&p.style.display&&p.style.display!=='none'})||(!G||!G.started?'overlay':'');if(!id)return;
  const p=$(id),a=D.activeElement,mine=a&&p.contains(a),down=e.key==='Tab'?!e.shiftKey:e.key==='ArrowDown',up=e.key==='Tab'?e.shiftKey:e.key==='ArrowUp';
  if((e.key==='Enter'||e.key===' ')&&mine&&a.getAttribute('role')==='button'){e.preventDefault();if(!e.repeat)a.click();return;}
  if(!down&&!up)return;keys(p);const l=[...p.querySelectorAll(BTN)].filter(b=>b.offsetParent&&!b.classList.contains('off'));if(!l.length)return;
  e.preventDefault();const i=mine?l.indexOf(a):up?0:-1;l[(i+(up?-1:1)+l.length)%l.length].focus();
});

function start(g){G=g;fit();}
if('ontouchstart' in window&&matchMedia('(pointer:coarse)').matches)D.body.classList.add('touchy'); // a phone; game.js decides the same way
fit();logo($('logo'),'BLOCKCRAFT');
return {start,fit,layer,Z,WIN,PAGES,option,options,keys,render,press,drag,drop(){const w=!!pull;pull=null;return w;},roll,shut,thing,hearts,bubbles,tick,toast,players,logo,face,ARROW,slot,panel,make,again(){lay='';},
  onfit:f=>seen.push(f),get size(){return want;},set size(v){want=v;try{localStorage.setItem('blockcraft.gui',v);}catch(e){}fit();},get book(){return bookOn;},set book(v){bookOn=v;lay='';}};
})();

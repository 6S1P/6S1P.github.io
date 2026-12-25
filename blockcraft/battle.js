// Crown Basin. Only battle rooms load this file. Workers receive the same terrain function.
// The ridges, sills, radial cuts and outer trench use the concept chart's 4-block sample grid.
globalThis.ISLEKIT=(B,SEA)=>{
  const N=513,depth=new Float32Array(N*N),pi=Math.PI,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,abs=Math.abs,min=Math.min,max=Math.max,pow=Math.pow,round=Math.round,cap=x=>max(0,min(1,x)),smooth=(a,b,v)=>{let t=cap((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,v)=>a+v*(b-a);
  let seed=1971;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),grid=Float32Array.from({length:65536},()=>rng()*2-1);
  function noise(x,z){let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,k=(i&255)+((j&255)<<8);u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(grid[k],grid[k+1&65535],u),mix(grid[k+256&65535],grid[k+257&65535],u),v)}
  const polar=(a,r)=>[sin(a)*r,-cos(a)*r],A=[0,2*pi/3,4*pi/3],seedRocks=[];
  for(let a of A){
   for(let [r,off,rx,rz,d,ang] of [[340,-.47,125,214,42,-.28],[360,.41,127,191,56,.39],[595,-.39,91,134,84,.1],[694,.33,80,160,126,-.25],[830,-.26,68,109,118,.18],[120,.81,35,46,176,-.2],[490,.09,54,86,118,.15],[324,-.023,69,92,83,-.15]]){
   const [x,z]=polar(a+off,r);seedRocks.push([x,z,rx,rz,d,a+ang])}}
  for(let j=0;j<13;j++){let [x,z]=polar(.7+rng()*.69,515+rng()*345);seedRocks.push([x,z,35+rng()*30,40+rng()*30,55+rng()*109,rng()*pi])}
  for(let i of [-1,0,1])seedRocks.push([i*193,650-i*42,62,238,78+abs(i)*61,.18]);
  for(let i=0;i<5;i++){let [x,z]=polar(4.92+.38*(i%3),535+i*72);seedRocks.push([x,z,115,125,75+i*34,2.2])}
  const mask=new Float32Array(N*N);mask.fill(500)
  for(let [x,z,w,h,top,a] of seedRocks){let size=Math.ceil(max(w,h)*1.52),cs=cos(a),sn=sin(a);
  for(let j=max(-1024,(round(z)-size)&~3);j<=min(1024,round(z)+size);j+=4)for(let i=max(-1024,(round(x)-size)&~3);i<=min(1024,round(x)+size);i+=4){let dx=i-x,dz=j-z,ax=(dx*cs+dz*sn)/w,az=(-dx*sn+dz*cs)/h,q=Math.sqrt(ax*ax+az*az);if(q>1.45)continue;let n=noise(i/59,j/59)*.16+noise(i/23,j/23)*.075+noise(i/9,j/9)*.035;let y=mix(top,480,smooth(.38,1.36,q+n));let k=((j+1024)*N+i+1024)/4;mask[k]=min(mask[k],y)}}
  for(let z=-1024,k=0;z<=1024;z+=4)for(let x=-1024;x<=1024;x+=4,k++){
   let r=Math.sqrt(x*x+z*z),a=Math.atan2(x,-z),f=a-round(a/(2*pi/3))*(2*pi/3),u=sin(f)*r,v=cos(f)*r;
   let n=noise(x/117,z/117),m=noise(x/58,z/58),s=noise(x/19,z/19),h=noise(x/7,z/7),b=noise(x/3,z/3),ir=n*24+m*14+s*6+h*3;
   let base=306+ir*1.9+30*sin(7*a+v*.012),floor=min(base,mask[k]+ir*.55);
   if(x<-306&&z<145&&z>-549)floor=mix(floor,round(floor/47)*47,.82*smooth(320,500,-x)*smooth(-555,-404,z)*smooth(150,0,z))
   let trench=abs(u-101*sin((v-170)/108)*smooth(860,630,v)+ir*.3);
   floor=max(floor,mix(0,358+n*18,smooth(92,47,trench)*smooth(70,240,v)*smooth(900,705,v)));
   let rim=r+ir+12*cos(9*a);
   floor=max(floor,mix(0,386+ir*.55,smooth(118,51,abs(rim-526))));
   floor=mix(335+ir*.4,floor,smooth(94,177,r));
   floor=min(floor,mask[k]+ir*.36+420*smooth(124,170,r));
   let st=hyp(u,v-840);
   floor=mix(258+ir*.55,floor,smooth(76,148,st));
   floor=mix(floor,26+ir*.2,smooth(889,1040,rim));
   floor+=s*4+h*2+b*1.5;
   depth[k]=min(405,max(22,floor));
  }

  function bed(x,z){
    const r2=x*x+z*z;if(r2>=972**2)return 4;
    const i=((x+1024)>>2)+((z+1024)>>2)*N,u=(x&3)*.25,v=(z&3)*.25;
    const d=mix(mix(depth[i],depth[i+1],u),mix(depth[i+N],depth[i+N+1],u),v);
    return -round(mix(d,1,smooth(930**2,972**2,r2)));
  }
  const col=(x,z)=>{const h=bed(x,z);return {h,w:h>0?null:0,l:null,b:0,s:0,way:0};};
  function top(x,z){
    const c=col(x,z),h=c.h;
    return {h:SEA+h,w:h<0?SEA:-1,wf:0,t:B.STONE,inR:false,desert:false,swamp:false,beach:false,b:0,s:0,way:0,isl:c};
  }
  function chunk(cx,cz){
    const X=cx*16,Z=cz*16,heights=new Int16Array(256);
    let lo=0;
    for(let a=-1;a<=16;a++)for(let b=-1;b<=16;b++){
      const y=SEA+bed(X+a,Z+b);
      if(a>=0&&a<16&&b>=0&&b<16)heights[a+b*16]=y;
      lo=min(lo,y-8);
    }
    lo&=~15;
    const blocks=new Uint16Array((SEA+16-lo)*256);blocks.fill(B.WATER,0,(SEA+1-lo)*256);
    for(let i=0;i<256;i++){
      const h=heights[i];
      for(let y=lo;y<=h;y++)blocks[(y-lo)*256+i]=y===lo||h>SEA?B.BEDROCK:y===h?B.GRAVEL:(y>>3)&1?B.STONE:B.DSLA;
    }
    return {b:blocks,o:lo*256};
  }
  const none=()=>null;
  return {arena:true,col,top,chunk,plans:none,tree:none,riverInfo:none,zone:()=>5,band:()=>B.STONE,at:none,places:()=>[],floor:()=>-512};
};

// One referee at a time, chosen from the live roster. Positions carry the last ruling
// so that another crew can take over if the referee leaves or loses the connection.
window.CrownBattle=function(G){
  const b=window.BATTLE,teams=b.teams,ids=teams.flat().sort(),mine=teams.findIndex(l=>l.includes(G.MYID));
  const fleet=G.sub().fleet,names=['Orca','Manta','Nautilus'],born=performance.now();
  const status=new Map(),gone=new Set(),hold=60;
  b.radius=160;b.live=false;b.label='WAITING';
  let state={live:false,out:0,owner:-1,seconds:0,done:false,winner:-1,reason:''};
  let sent=0,last=born,next=born,leaving=false,ended=false,ready=false,notice=0;
  // Start outside torpedo range and point each bow into its own approach.
  for(let i=0;i<teams.length;i++){
    const a=i*2*Math.PI/3;
    fleet.prepare(i,Math.sin(a)*840,-Math.cos(a)*840,Math.PI-a,i+1);
  }
  function home(reason,ms){
    if(leaving)return;
    leaving=true;G.toast(reason);G.message(reason);
    setTimeout(()=>{sessionStorage.removeItem('battle.'+b.room);G.travel(b.home);},ms);
  }
  function giveUp(){
    if(leaving)return;
    gone.add(G.MYID);G.sendPos(true);home('Leaving Sub Battle…',1100);
  }
  const present=(id,t)=>!gone.has(id)&&(id===G.MYID||t-(status.get(id)?.at??born)<13000);
  const referee=t=>ids.find(id=>present(id,t));
  function finish(winner,reason){state.done=true;state.winner=winner;state.reason=reason;}
  function judge(t,dt){
    if(!state.live){
      if(ids.some(id=>!gone.has(id)&&!(id===G.MYID?ready:status.get(id)?.ready)))return;
      state.live=true;
    }
    const alive=[],inside=[];
    teams.forEach((members,i)=>{
      const s=fleet.boats.get(i);
      if(!s||fleet.sunk(s)||!members.some(id=>present(id,t)))state.out|=1<<i;
      if(state.out>>i&1)return;
      alive.push(i);
      if(Math.hypot(s.x,s.z)<=b.radius)inside.push(i);
    });
    if(alive.length<2){finish(alive[0]??-1,'last submarine');return;}
    if(!inside.includes(state.owner)){state.owner=-1;state.seconds=0;}
    state.contested=inside.length>1;
    if(inside.length===1){
      state.owner=inside[0];state.seconds+=dt;
      if(state.seconds>=hold)finish(state.owner,'hot zone');
    }
  }
  function tick(){
    const t=performance.now();if(t<next)return;next=t+100;
    const dt=Math.min(.5,(t-last)/1000);last=t;
    if(!ready&&G.playing&&G.ready())ready=true;
    if(G.dead&&!leaving&&!state.done)giveUp();
    if(!state.live&&t-born>90000){home('Match cancelled. A crew did not arrive.',1800);return;}
    if(!state.done&&referee(t)===G.MYID&&G.NET.up&&!leaving)judge(t,dt);
    if(!state.live&&t>notice){notice=t+5000;G.toast('Crown Basin · Waiting for all crews to enter');}
    if(state.live&&!b.live&&!state.done&&!leaving){G.toast(names[mine]+' · Battle started! Hold the zone for 60s or sink all rivals.');G.message('Sub Battle · /give up to leave');}
    b.live=state.live&&!state.done&&!leaving;
    b.label=!state.live?'WAITING':(state.contested?'CONTESTED ':state.owner>=0?names[state.owner].toUpperCase()+' ':'')+(state.owner>=0?Math.max(0,Math.ceil(hold-state.seconds))+'S':'');
    for(let i=0;i<teams.length;i++)if((state.out>>i&1)&&fleet.boats.has(i))fleet.drop(i);
    if(state.done&&!ended){
      ended=true;b.label='FINISHED';
      home(state.winner<0?'Draw':names[state.winner]+' wins · '+state.reason,5000);
    }else if((state.out>>mine&1)&&!state.done)home('Submarine lost. Returning to Harbour City.',3500);
    if(t-sent>550){sent=t;G.sendPos(true);}
  }
  return {
    tick,giveUp,get state(){return state;},
    send(m){
      m.battle={ready,quit:gone.has(G.MYID)};
      if(referee(performance.now())===G.MYID||state.done)m.battle.state={...state,seconds:Math.round(state.seconds*10)/10};
    },
    receive(r,m){
      const q=m.battle;if(!q||!ids.includes(r.id))return;
      const t=performance.now();
      status.set(r.id,{at:t,ready:q.ready===true});if(q.quit)gone.add(r.id);
      const s=q.state;
      if(!s||r.id!==referee(t)||state.done||!Number.isFinite(s.seconds)||s.seconds<0||s.seconds>61||
        ![s.owner,s.winner].every(i=>Number.isInteger(i)&&i>=-1&&i<teams.length)||!Number.isInteger(s.out))return;
      if(state.live&&!s.live)return;
      state={...s,out:s.out|state.out};
    }
  };
};

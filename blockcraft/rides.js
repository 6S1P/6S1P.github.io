// Two small mods: a surfboard, and a little airplane that comes with wheels or with floats (a seaplane). How the sea moves: docs/sea-waves.md.
// Both are vehicles (see VEH in game.js): the game asks for them, seats people, shows them to the others; here is only how they look and move.
(window.BLOCKDEFS=window.BLOCKDEFS||[]).push(
  {id:'surf',things:[{t:1130,a:1020,name:'Surfboard',zh:'冲浪板',bag:'Travel',ver:23,art:['/...........www/..........wwwo/.........wwwow/........wwwoww/.......wwboww/......wwbboww/.....wwbboww/....wwbboww/...wwbboww/...wwboww/..wwboww/..wwoww/..wwww/...ww',{w:'f4efe0',o:'f08a3c',b:'3cb4c8'}]}],
    recipes:[{out:1130,n:1,w:1,h:3,g:['White Wool','Planks','White Wool']}]},
  {id:'plane',things:[
    {t:1131,a:1021,name:'Airplane',zh:'飞机',bag:'Travel',ver:23,art:['/.......kk/.......rr/......rrrr/......rggr/.wwwwwwwwwwwwww/.wwwwwwwwwwwwww/......crrc/......crrc/.......rr/.......rr/.......rr/....wwwwwwww/.......rr/',{k:'3a3f48',r:'d8442c',w:'f4ead0',g:'9cd0e8',c:'b83420'}]},
    {t:1132,a:1022,name:'Seaplane',zh:'水上飞机',bag:'Travel',ver:23,art:['/.......kk/.......rr/...s..rrrr..s/...s..rggr..s/.wwwwwwwwwwwwww/.wwwwwwwwwwwwww/...s..crrc..s/...s..crrc..s/...s...rr...s/...s...rr...s/.......rr/....wwwwwwww/.......rr/bbbb.bbbb.bbbbb',{k:'3a3f48',r:'d8442c',w:'f4ead0',g:'9cd0e8',c:'b83420',s:'c8ccd4',b:'4c8cd8'}]}],
    recipes:[{out:1131,n:1,w:3,h:3,g:['White Wool','Iron Ingot','White Wool','Iron Ingot','Redstone','Iron Ingot','White Wool','Iron Ingot','White Wool']},{out:1132,n:1,w:3,h:1,g:['Iron Ingot','Airplane','Iron Ingot']}]});
(window.BLOCKMODS=window.BLOCKMODS||[]).push(G=>{ // ---- surfing ----
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,B=(...a)=>G.mbox(...a);
const board={kind:'surf',item:1130,w:0.45,h:0.3,reach:0.9,cam:5,roll:0.35,
  get hint(){return G.touch?'Stick: paddle and turn. Wait for a wave, then paddle with it. The door gets off':'W paddles, A / D turn, S brakes. Wait for a wave behind you, then paddle with it. SPACE gets off';},
  build(){const g=new THREE.Group(),b=new THREE.Group();for(const [w,l,z] of [[0.56,1.2,0.05],[0.44,0.34,-0.72],[0.28,0.2,-0.98],[0.42,0.2,0.75]])b.add(B(w,0.09,l,0xf4efe0,0,0.05,z));b.add(B(0.07,0.02,1.9,0xf08a3c,0,0.1,-0.1),B(0.14,0.02,1.1,0x3cb4c8,0.15,0.1,0),B(0.04,0.2,0.22,0x3cb4c8,0,-0.08,0.68));g.add(b);return {group:g,sf:0,sr:0,lean:0,up:0,v:0};},
  drive(k,dt,c){
    const ws=G.sea(k.x,k.y+0.5,k.z),inW=ws!==null&&k.y<ws+0.4,[sf,sr]=inW?G.tilt(k.x,k.z,k.yaw,0.9,0.4):[0,0],f=c?c.f:0,t=c?c.t:0;let fx=-Math.sin(k.yaw),fz=-Math.cos(k.yaw),v=k.vx*fx+k.vz*fz,s=k.vx*-fz+k.vz*fx;
    if(inW){ // the hands are slow; a wave behind pushes the board downhill, and once it is fast it slides over the water. The fin holds it to the side
      v+=((f>0?f*8.5*Math.max(0,1-v/3.9):f*4)-(c?9.8*sf:0))*dt;v*=Math.exp(-((v>4.2||sf<-0.1?0.5:1.2)+(f<0?1.6:0))*dt);s=(s-(c?2*sr:0)*dt)*Math.exp(-5*dt);
      k.yawV+=t*(v>4.2?7:4.5)*dt;G.float(k,dt,ws,-0.03);
      const on=c&&v>4.2&&sf<-0.07;if(on){k.ride=(k.ride||0)+v*dt;k.off=0;}else if(k.ride&&(k.off=(k.off||0)+dt)>0.7){if(k.ride>12){k.best=Math.max(k.best||0,k.ride);G.toast('You surfed '+Math.round(k.ride)+' blocks'+(k.best===k.ride?', your best':''));}k.ride=0;}
      if(on&&(k.hiss=(k.hiss||0)-dt)<=0){k.hiss=0.3;G.SND.noise({f:1500,q:0.4,dur:0.5,vol:0.12,atk:0.1});G.splash(Math.floor(k.x-fx),Math.floor(k.y),Math.floor(k.z-fz));}
    }else{k.wsl=undefined;k.vy=Math.max(-40,k.vy-24*dt);if(k.onGround){v=(v+f*8*dt)*Math.exp(-6*dt);s*=Math.exp(-9*dt);k.yawV+=t*2*dt;}}
    k.yawV*=Math.exp(-3*dt);v=clamp(v,-3,13);k.vx=fx*v-fz*s;k.vz=fz*v+fx*s;k.v=v;G.move(k,dt);k.yaw+=k.yawV*dt;k.up+=((v>3.6&&inW?1:0)-k.up)*Math.min(1,dt*4);k.lean+=(-clamp(k.yawV*0.28,-0.5,0.5)*-1*Math.min(1,v/5)-k.lean)*Math.min(1,dt*7);
  },
  look(k,dt,ghost){const e=Math.min(1,dt*9),q=G.DIM===0?G.tilt(k.x,k.z,k.yaw,0.9,0.4):[0,0];if(ghost){k.up=k.ex&2?1:0;k.lean+=(((k.fl||0)-k.lean))*e;}k.sf+=(Math.atan(q[0])-k.sf)*e;k.sr+=(Math.atan(q[1])*0.8-k.sr)*e;k.sy=k.sy===undefined||Math.abs(k.sy-k.y)>1.5?k.y:k.sy+(k.y-k.sy)*Math.min(1,dt*16);
    k.group.position.set(k.x,k.sy,k.z);k.group.rotation.set(k.sf+k.up*0.07,k.yaw,k.sr+k.lean);},
  pack:k=>[k.lean,k.up>0.5?2:0],stands:k=>k.up>0.5,
  seat:k=>[k.x+Math.sin(k.yaw)*0.12,(k.sy===undefined?k.y:k.sy)+(k.up>0.5?0.1:-0.5+k.up*0.6),k.z+Math.cos(k.yaw)*0.12]};
return {id:'surf',std:true,name:'Surfing',icon:'swap',about:'A surfboard. Waves break on every open beach.',vehicles:[board],commands:{},enable(){},disable(){},mayStop:()=>''};
});
(window.BLOCKMODS=window.BLOCKMODS||[]).push(G=>{ // ---- the airplane, with wheels or floats ----
'use strict';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,B=(...a)=>G.mbox(...a),RED=0xd8442c,DARK=0xa83020,CREAM=0xf4ead0,GRAY=0x4a505a,LIGHT=0xc8ccd4,GLASS=0x9cd0e8;
const POWER=8,DRAG=0.0032,FLY=14; // blocks a second and second; so it flies at most 50, and carries itself from 14 on
function build(floats){
  const g=new THREE.Group(),p=new THREE.Group(),a=(...l)=>g.add(...l);
  a(B(1.1,0.28,3.0,RED,0,0.86,-0.1),B(0.12,0.62,2.6,RED,-0.49,1.2,0.1),B(0.12,0.62,2.6,RED,0.49,1.2,0.1),B(1.0,0.75,0.9,RED,0,1.15,-1.6),B(0.8,0.55,0.3,CREAM,0,1.15,-2.15), // the body, open above; the engine
    B(0.9,0.7,0.5,RED,0,1.15,1.6),B(0.66,0.52,1.1,RED,0,1.22,2.3),B(0.42,0.36,0.9,RED,0,1.3,3.2),B(0.86,0.06,0.1,GRAY,0,1.55,-1.12),B(0.9,0.3,0.05,GLASS,0,1.68,-1.1), // tail boom, windscreen
    B(0.1,0.9,0.75,CREAM,0,1.95,3.35),B(0.12,0.3,0.4,RED,0,2.25,3.5),B(2.7,0.1,0.75,CREAM,0,1.42,3.3), // rudder and tailplane
    B(8.4,0.14,1.35,CREAM,0,2.72,-0.35),B(1.5,0.15,1.36,RED,-3.45,2.725,-0.35),B(1.5,0.15,1.36,RED,3.45,2.725,-0.35),B(8.4,0.06,0.14,DARK,0,2.68,-1.05)); // one wing, high up, so that one can look down
  for(const s of [-1,1]){a(B(0.09,1.25,0.09,LIGHT,s*0.5,2.05,-0.85),B(0.09,1.25,0.09,LIGHT,s*0.5,2.05,0.2));const r=new THREE.Group();r.position.set(s*0.5,0.95,-0.35);r.rotation.z=-s*0.93;r.add(B(0.08,2.95,0.12,LIGHT,0,1.45,0));a(r);
    if(floats){a(B(0.6,0.42,3.6,LIGHT,s*1.0,0.21,-0.35),B(0.44,0.3,0.6,LIGHT,s*1.0,0.3,-2.35),B(0.4,0.26,0.7,LIGHT,s*1.0,0.28,1.75),B(0.62,0.06,3.4,RED,s*1.0,0.42,-0.35));for(const z of [-1.3,0.7]){const q=new THREE.Group();q.position.set(s*1.0,0.4,z);q.rotation.z=s*0.85;q.add(B(0.08,0.72,0.08,GRAY,0,0.34,0));a(q);}}
    else{a(B(0.16,0.56,0.56,0x26282c,s*0.85,0.28,-0.75),B(0.18,0.2,0.2,LIGHT,s*0.85,0.28,-0.75));const q=new THREE.Group();q.position.set(s*0.82,0.3,-0.75);q.rotation.z=s*0.62;q.add(B(0.1,0.7,0.1,GRAY,0,0.32,0));a(q);}}
  if(!floats)a(B(0.12,0.26,0.26,0x26282c,0,0.75,3.3),B(0.06,0.35,0.06,GRAY,0,1.0,3.3));
  p.position.set(0,1.15,-2.38);p.add(B(0.16,2.1,0.06,GRAY,0,0,0),B(0.24,0.24,0.2,RED,0,0,-0.04));const disc=new THREE.Mesh(new THREE.CircleGeometry(1.05,20),new THREE.MeshBasicMaterial({color:0xdfe6ee,transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false}));disc.position.z=-0.02;disc.visible=false;g.add(disc);disc.position.set(0,1.15,-2.4);g.add(p);
  return {group:g,prop:p,disc,s:0,pit:0,bank:0,sink:0,thr:0};
}
const make=(kind,item,floats)=>({kind,item,floats,w:0.75,h:1.9,reach:1.7,seats:2,cam:11,free:true,roll:0.3,build:()=>build(floats),
  get hint(){return G.touch?'Push the stick: more power. Drag to steer: it flies where you look. Pull the stick: slower. The door gets out':'W power, S slower. It flies where you look: look up to take off. A / D turn. SPACE gets out. F3 from behind';},
  drive(k,dt,c){
    const ws=G.sea(k.x,k.y+0.7,k.z),inW=ws!==null&&k.y<ws+(floats?0.15:0.4),down=k.onGround||inW,f=c?c.f:0,ang=G.angDiff;
    if(c&&c.t){G.turn(c.t*1.5*dt);c.yaw+=c.t*1.5*dt;}
    k.thr+=((c?f>0?0.45+0.55*f:f<0||down?0:0.45:0)-k.thr)*Math.min(1,dt*1.6);
    const L=clamp((k.s/FLY)**2,0,1),dy=c?ang(c.yaw,k.yaw):0,rate=clamp(dy*1.8,-1.15,1.15)*(down?Math.min(1,Math.abs(k.s)/4)*(k.s<0?-1:1):0.25+0.75*L);
    let want,tr=0;const tl=inW?G.tilt(k.x,k.z,k.yaw,1.7,1):[0,0];
    if(down){want=Math.atan(tl[0])*0.7;if(c&&k.s>FLY-1&&c.pitch>0.03&&f>=0)want=Math.max(want,Math.min(0.35,c.pitch));tr=Math.atan(tl[1])*0.6;}
    else{want=(c?clamp(c.pitch,-1.15,0.8):-0.1)*L-0.4*(1-L);if(k.y>375)want=Math.min(want,-0.05);tr=clamp(rate*0.85,-0.95,0.95);}
    k.pit+=(want-k.pit)*Math.min(1,dt*(down?5:2.4));k.bank+=(tr-k.bank)*Math.min(1,dt*(down?6:3.2));k.yaw+=rate*dt;
    let rub=0;if(inW)rub=floats?(k.s>9?0.13:0.3)*k.s+(f<0?3:0):2.6*k.s;else if(k.onGround)rub=floats?7:k.s>0.3?0.7+(f<0?9:0):0;else if(f<0)rub=2.6;
    k.s+=(k.thr*POWER-DRAG*k.s*Math.abs(k.s)-9.8*0.8*Math.sin(k.pit)*(down&&!inW?0:1))*dt;k.s=k.s>0?Math.max(0,k.s-rub*dt):Math.min(0,k.s+Math.abs(rub)*dt);if(down&&f<0&&k.s<0.4)k.s=Math.max(-2,k.s-3*dt); // backwards, slowly
    k.sink=down?0:k.sink+(9.8*(1-L)-k.sink*1.1)*dt;
    const cp=Math.cos(k.pit),rise=Math.min(Math.sin(k.pit)*k.s-k.sink,G.planeTop===undefined?99:Math.max(-3,(G.planeTop-k.y)*0.8));k.vx=-Math.sin(k.yaw)*cp*k.s;k.vz=-Math.cos(k.yaw)*cp*k.s;
    const off=k.s>FLY-1.5&&k.pit>0.07&&rise>0.6;
    if(inW&&!off){if(floats){if(k.vy<-5)splash(k);if(k.wsl===undefined)k.vy=Math.max(k.vy,-4);G.float(k,dt,ws,-0.22);}else{k.vy+=(-0.8-k.vy)*Math.min(1,dt*3);}} // wheels do not swim: it sinks slowly
    else{k.wsl=undefined;k.vy=k.onGround&&!off?-2:rise;}
    if(inW&&floats&&k.s>5&&(k.foam=(k.foam||0)-dt)<=0){k.foam=0.12;for(const q of [-1,1])G.splash(Math.floor(k.x+Math.cos(k.yaw)*q+Math.sin(k.yaw)*1.8),Math.floor(k.y),Math.floor(k.z-Math.sin(k.yaw)*q+Math.cos(k.yaw)*1.8));}
    const was=k.onGround,vy=k.vy,n=Math.ceil(Math.hypot(k.vx,k.vy,k.vz)*dt/0.4)||1;let wall=false,gr=false,ex=k.vx,ez=k.vz;
    for(let i=0;i<n;i++){k.vx=ex;k.vz=ez;G.move(k,dt/n);wall=wall||k.hitWall;gr=gr||k.onGround;if(k.hitWall)break;}k.onGround=gr;k.hitWall=wall;
    if(wall&&k.s>1){if(k.s>9&&c){G.shake(Math.min(1,k.s/40));G.SND.noise({f:240,q:0.6,dur:0.5,vol:0.5,type:'lowpass'});}k.s*=-0.12;} // nobody and nothing breaks
    if(gr&&!was&&vy<-3.5&&c){G.SND.noise({f:500,q:0.8,dur:0.2,vol:0.3});G.shake(Math.min(0.6,-vy*0.04));}
    if(c)noise(k,1);
  },
  look(k,dt,ghost){
    if(ghost){const e=Math.min(1,dt*7),x=k.ex||0;k.pit+=((k.fl||0)-k.pit)*e;k.bank+=(((x>>1&31)/15-1)-k.bank)*e;k.thr=(x>>6&3)/3;if(x&1)noise(k,1/(1+Math.hypot(k.x-G.P.x,k.y-G.P.y,k.z-G.P.z)*0.07));}
    const spin=k.thr*30+Math.abs(k.s||0)*0.3+(k.rider||k.ex&1?5:0);k.prop.rotation.z-=Math.min(2.2,spin*dt);k.disc.visible=spin>14;k.prop.visible=spin<26;
    k.sy=k.sy===undefined||Math.abs(k.sy-k.y)>1.2||Math.abs(k.vy)>4||ghost?k.y:k.sy+(k.y-k.sy)*Math.min(1,dt*18);k.group.position.set(k.x,k.sy,k.z);k.group.rotation.set(k.pit,k.yaw,k.bank);},
  pack:k=>[k.pit,Math.round((clamp(k.bank,-1,1)+1)*15)<<1|Math.round(k.thr*3)<<6],
  seat(k,rear){ // the feet of who sits there: one looks out below the wing
    const z=rear?0.85:-0.35,y=0.36,w=k.group.rotation.y,c=Math.cos(k.pit),s=Math.sin(k.pit),f=-z*c-y*s;return [k.x-Math.sin(w)*f,k.group.position.y+y*c-z*s,k.z-Math.cos(w)*f];}});
function splash(k){G.SND.noise({f:700,q:0.4,dur:0.7,vol:0.42,type:'lowpass'});for(let i=0;i<4;i++)G.splash(Math.floor(k.x+(Math.random()-0.5)*4),Math.floor(k.y),Math.floor(k.z+(Math.random()-0.5)*4));}
let loud=0,tone=0;function noise(k,v){const q=v*(0.05+0.1*k.thr);if(q>loud){loud=q;tone=70+k.thr*75+Math.abs(k.s||20)*0.8;}}
return {id:'plane',std:true,name:'Airplanes',icon:'fly',about:'A small airplane for two, and the same one with floats for the water.',vehicles:[make('plane',1131,false),make('seaplane',1132,true)],commands:{},enable(){},disable(){G.SND.loop('plane',0,100);},
  mayStop:()=>'',frame(){G.SND.loop('plane',loud,tone,'lowpass',4);loud=0;}};
});

// The submarine mod. Switched on for the whole world with /mod, a boat of your own comes with /sub.
// game.js hands over what this file may touch (G) and calls the functions returned at the end; nothing here runs while the mod is off.
//
// Everything aboard is measured from the submarine itself: x to the right, y up from the keel, z to the back (the bow is at -13, the propeller at 18).
// Who is aboard is kept, moved and sent in these numbers, so nobody shakes or slides through a wall while the boat moves.
// One computer sails the boat: the pilot's, else that of the player aboard with the lowest number. The others get its place
// and speed about five times a second and work out the rest. With nobody aboard it stands still, and only the saved numbers count.
// Saved: 256 cells for each boat in dimension 3 far away from everything, next to where shulker boxes are kept.
//
// What the mod adds to the world. game.js reads this before it makes the land (see MODDEF there), and hides it all while the mod is off.
(window.BLOCKDEFS=window.BLOCKDEFS||[]).push({id:'sub',
  things:[
    {t:1000,a:1000,name:'Uranium Ore',zh:'铀矿石',bag:'Nature',ver:18,hard:[3,0,1],light:6,drops:[[1100,1]],xp:[3,7],tough:true,
      draw(x,y,v){const n=v(9),q=[[3,3,2.3],[11,4,1.9],[7,9,2.6],[13,11,1.7],[3,13,1.8]].reduce((a,[p,o,w])=>Math.min(a,Math.hypot(x-p,y-o)-w),9);return q<-1?[190+n,255,150+n]:q<0?[74+n,214+n,84+n]:q<0.8?[52+n,84+n,58+n]:[86+n,88+n,94+n];}},
    {t:505,a:1001,name:'Diving Tank',zh:'潜水氧气瓶',bag:'Tools and fighting',ver:18,wear:{p:1,m:7,pts:0,max:900,plain:true}, // worn instead of a chestplate; its wear is the air that is used, in seconds
      body:[[0.2,0.56,0.2,0xe09628,-0.12,1.14,0.24],[0.2,0.56,0.2,0xe09628,0.12,1.14,0.24],[0.36,0.08,0.12,0x46484e,0,1.46,0.24],[0.54,0.07,0.32,0x2c2f36,0,1.2,0]],
      art:['//......dddd/.....dMMMMd/......yyyy/.....oooooo/....oloooood/....oloooood/....yyyyyyyy/....oloooood/....oloooood/....oloooood/....oloooood/....oooooodd/.....dddddd',{d:'46484e',M:'9aa0aa',y:'e2b446',o:'e09628',l:'fad66e'}]},
    {t:1100,a:1002,name:'Uranium',zh:'铀',bag:'Materials',ver:18,art:['///......GGGG/....GGmllmGG/...GmmllmmmG/...GmlmmmdmG/..GmmmmmddmG/..GmllmmdmmG/...GmlmmmmGG/....GGmmmGG/......GGG',{G:'1c5c2a',m:'4cc85c',l:'c8ffb0',d:'2e8c3e'}]},
    {t:1101,a:1003,name:'Torpedo',zh:'鱼雷',bag:'Tools and fighting',ver:20,art:['/............ggg/..........gGggG/.........gyyGgg/........gyyyyGg/.......gllyyyG/......gllmmyyG/.....gllmmmmG/....gllmmmmG/...rllmmmmG/.b.rrlmmmG/.bbrrrmmG/..bbrrrG/.bbbbrr/bbb.bbb/.b...bb',{g:'e06a4a',G:'2c3038',y:'e8c83c',l:'c8d0da',m:'8b95a2',r:'b87a34',b:'d8a048'}]},
    {t:1102,a:1004,name:'Welding Tool',zh:'焊枪 焊接工具',bag:'Tools and fighting',ver:20,art:['/.sS/.SsS/..Sks/...Sks..y/....Skk.yy/.....kmmy/......mmMM/.....yymMMr/......yMMrrr/........rrrRr/.........rRkrr/..........rrkkr/...........rrkk/............kk',{s:'fff0b0',S:'ff9a3c',k:'3a3f48',m:'aab2bc',M:'6c747f',y:'d8a048',r:'c03a2c',R:'e8705a'}]}],
  seams:[{t:1000,every:1200}],
  loot:{vents:[5,0,[1100,1,2,4]]},
  recipes:[
    {out:1101,n:2,w:3,h:3,g:['Iron Ingot','Sulfur Crust','Iron Ingot','Iron Ingot','Sulfur Crust','Iron Ingot','Iron Ingot','Redstone','Iron Ingot']},
    {out:1102,n:1,w:2,h:2,g:['Iron Ingot','Iron Ingot','Copper Ingot','Redstone']}]});
(window.BLOCKMODS=window.BLOCKMODS||[]).push(G=>{
'use strict';
const TANK=505,URAN=1000,URANI=1100,TORP=1101,WELD=1102;
const P=G.P,SND=G.SND,PW=0.3,PH=1.8,EYE=1.62,LOW=0.42,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=(r,dt)=>1-Math.exp(-r*dt),fin=(...a)=>a.every(Number.isFinite);
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
const WL=G.SEA+0.82;                 // height of the sea
const DRAFT=4.5,TOP=WL-DRAFT;        // where the keel is when the boat floats
const FLOOR=1;

// ---- shape: whole blocks, like everything else in this world ----
// Cell i,j,k covers i-0.5..i+0.5 (x), j..j+1 (y), k..k+1 (z). Half the width of every layer, for each slice from the bow to the stern:
const S0={0:2,1:3,2:3,3:3,4:2},S1={0:1,1:2,2:2,3:2,4:1};
const sliceOf=k=>k<-13||k>17?null:k===-13?{0:2,1:2,2:2,3:2,4:1}:k<15?S0:k<17?S1:{1:1,2:1,3:1};
const KA=-13,KB=17,IM=3,JM=6;                    // how far the cells go
const BULK=new Map([[-4,0],[2,1],[9,0]]),DOORS=[[-3.5,0],[2.5,1],[9.5,0]]; // walls between the rooms, and where their doors are
const TUBEK=[3,5,7],TUBEX=-0.5,TUBEO=-3.5;        // three torpedo tubes in the left side: 3 long, 1 wide and high, 1 above the floor
const bore=(i,j,k)=>j===2&&i<=-1&&i>=-3&&TUBEK.includes(k),casing=(i,k)=>i<0&&k>=3&&k<=8;
const hollow=(i,j,k)=>bore(i,j,k)||(j>=1&&j<=3&&i>=-2&&i<=2&&k>=-12&&k<=14?!(BULK.has(k)&&!(i===BULK.get(k)&&j<3))&&!casing(i,k)
  :k===-13?j===2&&i>=-1&&i<=1:i===0&&k===1&&j>=4&&j<=6);
function solidAt(i,j,k){
  if(hollow(i,j,k))return false;
  if(j===-1)return Math.abs(i)<=1&&k>=-10&&k<=12;                       // keel
  if(j===5||j===6)return Math.abs(i)<=1&&k>=-1&&k<=3;                    // tower
  const s=sliceOf(k);return !!s&&s[j]!==undefined&&Math.abs(i)<=s[j];
}

// The bow: whole blocks like the rest. Only the edges that look ahead are taken off in quarter blocks, and the window has round corners. What one bumps into stays the whole blocks.
const BOWZ=-11,TIP=-13,Q=0.25,SOFT=2; // how much of an edge goes: 2 one quarter block, 3 three of them
const hullAt=(x,y,z)=>solidAt(Math.floor(x+0.5),Math.floor(y),Math.floor(z)),inPane=(x,y,z)=>z>-13&&z<-12&&Math.abs(x)<1.5&&y>2&&y<3.5,paneAt=(x,y,z)=>inPane(x,y,z)&&Math.abs(x)<1.5-Q*Math.floor(Math.abs(y-2.75)/Q);
function bowAt(x,y,z){
  if(inPane(x,y,z))return !paneAt(x,y,z);if(!hullAt(x,y,z))return false;if(z>-12.25&&z<-12&&Math.abs(x)<2.5&&y>1&&y<4)return true; // the wall of the bridge stays shut
  const free=(a,b,c)=>{for(let i=1;i<3;i++){const p=x+a*Q*i,q=y+b*Q*i,r=z+c*Q*i;if(!hullAt(p,q,r))return r>-13&&Math.abs(p)<2.5&&q>1&&q<4?9:i;}return 9;}; // how many quarters under a side it lies; the room and the window do not count
  const f=free(0,0,-1),s=Math.min(free(1,0,0),free(-1,0,0)),u=Math.min(free(0,1,0),free(0,-1,0));
  return f+Math.min(s,u)>SOFT&&(z>-12||s+u>SOFT);
}

// ---- own pictures, 16 dots to a block like all the others ----
let rs=7;const rnd=()=>{rs=(Math.imul(rs,1103515245)+12345)&0x7fffffff;return rs/0x7fffffff;};
const OWN={hull:0,wall:1,grate:2,frame:3,steel:4,dark:5,green:6,red:7,brass:8,teal:9,white:10,blue:11,wheel:12,door:16,tank:14};
let ownTex=null;
function ownAtlas(){
  if(ownTex)return ownTex;
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
  const fill=(n,fn,w=16)=>{const ox=n%8*16,oy=(n>>3)*16;for(let y=0;y<w;y++)for(let x=0;x<w;x++){const c=fn(x,y);if(!c)continue;g.fillStyle='rgb('+c.map(v=>clamp(v,0,255)|0).join()+')';g.fillRect(ox+x,oy+y,1,1);}};
  const plate=(c,n,edge)=>(x,y)=>{const q=(rnd()-0.5)*n,m=Math.min(x,y,15-x,15-y),r=(x===2||x===13)&&(y===2||y===13),u=(x===2||x===13)&&(y===3||y===12&&0);
    const d=m===0?(x===0||y===0?edge*0.5:-edge):r?edge*0.9:u?-edge*0.7:0;return c.map(v=>v+q+d);};
  fill(OWN.hull,plate([70,78,90],9,24));fill(OWN.wall,plate([188,190,186],7,30));fill(OWN.teal,plate([82,128,116],10,24));fill(OWN.frame,plate([178,104,72],12,30));
  fill(OWN.grate,(x,y)=>{const a=x%4===0||y%4===0,q=(rnd()-0.5)*8;return (a?[118,122,130]:[58,61,68]).map(v=>v+q+(x%4===0&&y%4===0?16:0));});
  const noise=(c,n)=>()=>{const q=(rnd()-0.5)*n;return c.map(v=>v+q);};
  fill(OWN.steel,noise([168,174,182],14));fill(OWN.dark,noise([44,47,54],9));fill(OWN.green,(x,y)=>{const q=((x>>1)*7+(y>>1)*13)%5*16+(rnd()-0.5)*14;return [96+q*0.6,226+q*0.4,118+q*0.6];});
  fill(OWN.red,noise([176,44,36],16));fill(OWN.brass,noise([218,170,78],20));fill(OWN.white,noise([226,224,214],8));fill(OWN.blue,noise([58,84,132],12));
  fill(OWN.tank,(x,y)=>{const q=(rnd()-0.5)*10,e=x<4||x>11;if(e||y<1)return null;const c=y<3?[70,72,78]:y<5?[226,180,70]:y===9?[226,180,70]:x===5?[250,214,110]:[224,150,40];return c.map(v=>v+q-(x===11?40:0));});
  fill(OWN.wheel,(x,y)=>{const a=x-7.5,b=y-7.5,d=Math.hypot(a,b),q=(rnd()-0.5)*14,sp=Math.abs(a)<1||Math.abs(b)<1||Math.abs(Math.abs(a)-Math.abs(b))<0.8;return d<1.8?[218+q,170+q,78]:d>4.4&&d<6.2||sp&&d<7.9?[122+q,80+q,44+q]:null;});
  fill(OWN.door,(x,y)=>{const a=x-15.5,b=y-15.5,d=Math.hypot(a,b),q=(rnd()-0.5)*12,t=Math.atan2(b,a);if(d>15.8)return null; // the round door of a tube, two blocks wide
    const bolt=Math.abs((t/(TAU/12)+99)%1-0.5)<0.17;let c=d>11.6?(d>12.6&&d<15&&bolt?[120,124,132]:[204,156,70]):d>10.8?[52,55,62]:[150,156,166];
    if(d<=10.8){const w=d>4.6&&d<6.3||(d<5&&(Math.abs(a)<1||Math.abs(b)<1));if(w)c=[222,176,84];else if(d<9.6&&d>8.8)c=[128,134,144];}
    return c.map(v=>v+q-(b>0?10:-6));},32);
  ownTex=new THREE.CanvasTexture(cv);ownTex.magFilter=ownTex.minFilter=THREE.NearestFilter;ownTex.generateMipmaps=false;return ownTex;
}
// letters of three by five dots, a row is a digit from 0 to 7
const FONT={};'0 75557 1 26227 2 71747 3 71717 4 55711 5 74717 6 74757 7 71122 8 75757 9 75717 A 25755 B 65656 C 34443 D 65556 E 74647 F 74644 G 34553 H 55755 I 72227 J 11152 K 55655 L 44447 M 57755 N 65555 O 25552 P 65644 Q 25563 R 65655 S 34216 T 72222 U 55557 V 55552 W 55775 X 55255 Y 55222 Z 71247 % 51245 - 00700 . 00002 : 02020 / 11244 ? 71202 ! 22202'.split(' ').forEach((v,i,l)=>{if(i%2===0)FONT[v]=l[i+1];});
function write(g,s,x,y,k,col,al=0){ // al: 0 from the left, 1 in the middle, 2 to the right
  s=String(s).toUpperCase();const w=(s.length*4-1)*k;x=Math.round(x-w*al/2);g.fillStyle=col;
  for(const c of s){const f=FONT[c];if(f)for(let r=0;r<5;r++)for(let q=0;q<3;q++)if(+f[r]>>(2-q)&1)g.fillRect(x+q*k,y+r*k,k,k);x+=4*k;}
}

// ---- lamps: how bright every spot inside is gets worked out once, when the model is built ----
const ROOMS=[[-21,-3.5],[-3.5,2.5],[2.5,9.5],[9.5,20]];
const LAMPS=[[-1,-11],[1,-11],[-1,-6],[1,-6],[-1,-2],[1,-2],[-1,1],[1,4],[1,7],[0,10],[-1,13],[1,13]];
const lampAt=(i,k)=>LAMPS.some(l=>l[0]===i&&l[1]===k);
function lamp(x,y,z){
  const r=ROOMS.find(q=>z>=q[0]&&z<q[1])||ROOMS[1];let s=0.42;
  for(const [a,c] of LAMPS){if(c<r[0]||c>r[1])continue;const d=Math.hypot(a-x,3.8-y,c+0.5-z);s=Math.max(s,1.04-d*0.07);}
  if(x<TUBEX-0.05&&z>3&&z<9)s=Math.max(0.3,0.75-(TUBEX-x)*0.14);
  if(z>10)s=Math.max(s,1-Math.hypot(x+1.8,y-2.5,z-11.2)*0.1);return Math.min(1,s);
}
const SH=[0.8,0.8,0.68,0.68,1,0.55],AOL=[0.55,0.72,0.86,1];
// the six sides of a box: corner, two directions
const SIDE=[[[1,0,1],[0,0,-1],[0,1,0]],[[0,0,0],[0,0,1],[0,1,0]],[[0,0,1],[1,0,0],[0,1,0]],[[1,0,0],[-1,0,0],[0,1,0]],[[0,1,1],[1,0,0],[0,0,-1]],[[0,0,0],[1,0,0],[0,0,1]]];
class Mesher{ // collects faces for the pictures of the game (g) and for the own ones (s)
  constructor(light){this.light=light;this.m={};}
  get(k){return this.m[k]||(this.m[k]={p:[],c:[],u:[],i:[]});}
  put(tex,f,pts,uvs,tint,ao){ // pts: four corners; uvs: where in the picture, 0..1
    const own=typeof tex==='string',M=this.get(own?'s':'g'),t=own?OWN[tex]:G.texOf(tex,f),b=M.p.length/3,glow=this.glow;
    for(let n=0;n<4;n++){
      const p=pts[n],l=(glow?1:this.light(...p))*(glow?1:SH[f])*(ao?ao[n]:1);if(tex==='hull'||this.towel)(M.paint||(M.paint=[])).push([M.c.length,l,!!this.towel]);M.p.push(...p);M.c.push(tint[0]*l,tint[1]*l,tint[2]*l);
      if(own){const e=0.001;M.u.push((t%8+e+uvs[n][0]*(1-2*e))/8,1-((t>>3)+1-e-uvs[n][1]*(1-2*e))/8);}else M.u.push(...G.uvOf(t,uvs[n][0],uvs[n][1]));
    }
    if(ao&&ao[0]+ao[2]<ao[1]+ao[3])M.i.push(b+1,b+2,b+3,b+1,b+3,b);else M.i.push(b,b+1,b+2,b,b+2,b+3);
  }
  side(tex,f,a,b,tint){ // one side of the box a..b, a new picture every block
    const [o,u,v]=SIDE[f],O=o.map((q,n)=>q?b[n]:a[n]),len=d=>{const n=d.findIndex(q=>q);return b[n]-a[n];},U=len(u),V=len(v);
    for(let s=0;s<U-1e-6;s++)for(let t=0;t<V-1e-6;t++){const s1=Math.min(U,s+1),t1=Math.min(V,t+1),at=(p,q)=>O.map((w,n)=>w+u[n]*p+v[n]*q);
      this.put(tex,f,[at(s,t),at(s1,t),at(s1,t1),at(s,t1)],[[0,0],[s1-s,0],[s1-s,t1-t],[0,t1-t]],tint);}
  }
  box(x0,y0,z0,x1,y1,z1,tex,tint=[1,1,1],skip=''){for(let f=0;f<6;f++)if(!skip.includes(f))this.side(tex,f,[x0,y0,z0],[x1,y1,z1],tint);return this;}
  cut(x0,y0,z0,x1,y1,z1,tex,v0,v1,skip='',tint=[1,1,1]){ // a box that shows only the part v0..v1 of the height of its pictures
    const a=[x0,y0,z0],b=[x1,y1,z1];for(let f=0;f<6;f++)if(!skip.includes(f)){const [o,u,v]=SIDE[f],O=o.map((q,n)=>q?b[n]:a[n]),len=d=>{const n=d.findIndex(q=>q);return b[n]-a[n];},U=len(u),V=len(v),at=(p,q)=>O.map((w,n)=>w+u[n]*p+v[n]*q),[lo,hi]=f<4?[v0,v1]:[0,1];this.put(tex,f,[at(0,0),at(U,0),at(U,V),at(0,V)],[[0,lo],[1,lo],[1,hi],[0,hi]],tint);}return this;
  }
  pic(tex,f,a,b,n=1,tint=[1,1,1]){ // a whole picture (n blocks wide) on one side of the box a..b
    const [o,u,v]=SIDE[f],O=o.map((q,m)=>q?b[m]:a[m]),len=d=>{const m=d.findIndex(q=>q);return b[m]-a[m];},U=len(u),V=len(v),at=(p,q)=>O.map((w,m)=>w+u[m]*p+v[m]*q),M=this.get('s'),t=OWN[tex],i=M.p.length/3,P4=[at(0,0),at(U,0),at(U,V),at(0,V)],q=[[0,0],[1,0],[1,1],[0,1]];
    P4.forEach((p,m)=>{const l=this.light(...p)*SH[f];M.p.push(...p);M.c.push(tint[0]*l,tint[1]*l,tint[2]*l);M.u.push((t%8+q[m][0]*n)/8,1-((t>>3)+n-q[m][1]*n)/8);});M.i.push(i,i+1,i+2,i,i+2,i+3);
  }
  group(mats){const g=new THREE.Group();for(const k in this.m){const M=this.m[k],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(M.p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(M.c,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(M.u,2));q.setIndex(M.i);const mesh=new THREE.Mesh(q,mats[k]);mesh.userData.paint=M.paint;g.add(mesh);}return g;}
}
const B=G.B,HATCH={x:0,z:1.5,r:0.5},TOW=7,SEAT=[0,0.93,-10],TUBES=TUBEK.map(k=>k+0.5),RACKS=[0.77,1.22,1.77,2.22],AXLE=2.5;
// where one can sit: place, which way one looks, where one stands up. 1 steers the boat; 2, 3, 4 are the three tubes; 7 bends over the chart; 17 fires and steers the torpedoes
const SEATS={1:{p:SEAT,yaw:0,pitch:-0.23,out:[-1.25,1.001,-10]},...Object.fromEntries([[6,-2.05,0],[8,-1.15,0],[9,-2.05,1],[10,-1.15,1]].map(([k,x,b])=>[k,{p:[x,0.93,b?1.7:0.3],yaw:b?0:Math.PI,pitch:-0.12,out:[-0.3,1.001,0.95]}])), // the table
  ...Object.fromEntries([[11,-3,1.57],[12,-3,2.92],[13,-1,1.57],[14,-1,2.92]].map(([k,z,y])=>[k,{p:[2.05,y-0.1,z+0.34],yaw:Math.PI,pitch:0.2,out:[1.2,1.001,z+1],bed:[2.05,y+0.13,z+1.9]}])), // the bunks
  15:{p:[-2.12,0.9,-2.42],yaw:-Math.PI/2,pitch:-0.05,out:[-1.38,1.001,-2.42]},16:{p:[0.875,1.001,-0.055],yaw:0,pitch:0,out:[0.5,1.001,-0.2]},
  5:{p:[-1.5,0.93,-5.1],yaw:Math.PI/2,pitch:-0.05,out:[-0.75,1.001,-5.1]},7:{p:[1.6,1.001,-7.75],yaw:Math.PI/2,pitch:0,out:[1.6,1.001,-7.75]},
  17:{p:[1.5,0.93,-5.1],yaw:-Math.PI/2,pitch:-0.05,out:[0.75,1.001,-5.1]}},EYE7=[-1.6,0.81,0],NOWHERE=[0,0,0];
const DIM_=[0.62,0.62,0.64],HULLT=[1,1,1];
function inTile(i,j,k,f,a,b,c){ // what a side of a block looks like from the inside; a, b, c: the hollow cell in front of it
  if(bore(a,b,c))return f===4||f===5?'dark':'steel';
  if(f===4)return k<-12?'dark':k<-3?B.DSTI:k<3?B.SPLANK:'grate';
  if(f===5)return lampAt(i,k)&&j===4?B.LAMP+1:j===4?'wall':'steel';
  if(j>3)return 'steel';if(k<-12&&f!==2)return 'dark';
  if(BULK.has(k))return f<2||(Math.abs(i-BULK.get(k))<=1)?'frame':j===1?'teal':'wall';
  if(casing(i,k))return j===2?'hull':j===1?'teal':'wall';
  return j===1?(k>=-3&&k<2&&!(i<-1&&k<-1)?B.SPLANK:'teal'):'wall';
}
function outTile(i,j,k,f){
  if(f===4&&(j===4&&Math.abs(i)<=1&&k>-13&&k<15||j===6))return B.SPLANK;
  if(j===2&&f<4&&k>-13&&k<15&&!(f===1&&k>=2&&k<=8))return 'frame';
  return 'hull';
}
function bow(inn,out){
  const N=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]],hard=(x,y,z)=>z<BOWZ?bowAt(x,y,z):solidAt(Math.floor(x+0.5),Math.floor(y),Math.floor(z)),fr=v=>v-Math.floor(v+1e-6),dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
  const face=(x,y,z,f)=>{ // 0 nothing to see there, else [picture, inside]
    if(!hard(x,y,z))return 0;const n=N[f],a=x+n[0]*Q,b=y+n[1]*Q,c=z+n[2]*Q;if(z>BOWZ&&c>BOWZ||hard(a,b,c))return 0;
    const room=c>-12&&Math.abs(a)<2.5&&b>1&&b<4;if(room&&z>-12)return 0;
    if(room)return [b<2?'teal':'wall',1];if(paneAt(a,b,c))return ['steel',1];
    return [f<4&&y>2&&y<3&&z>-12?'frame':'hull',0];};
  for(let z=TIP+Q/2;z<BOWZ+Q;z+=Q)for(let y=Q/2;y<5;y+=Q)for(let x=-3.5+Q/2;x<3.5;x+=Q)for(let f=0;f<6;f++){
    const t=face(x,y,z,f);if(!t)continue;const [o,u,v]=SIDE[f],p=[x,y,z],same=n=>{const q=face(x+u[0]*Q*n,y+u[1]*Q*n,z+u[2]*Q*n,f);return q&&q[0]===t[0]&&q[1]===t[1];};
    const cu=dot(p,u)+(u[0]?0.5:0),c0=fr(cu-Q/2),v0=fr(dot(p,v)-Q/2);if(c0>1e-3&&same(-1))continue; // the one before already covers it
    let n=1;while(c0+n*Q<1-1e-3&&same(n))n++;
    const O=o.map((w,m)=>p[m]+(w-0.5)*Q),at=(s,r)=>O.map((w,m)=>w+u[m]*s+v[m]*r),M=t[1]?inn:out;
    M.put(t[0],f,[at(0,0),at(n*Q,0),at(n*Q,Q),at(0,Q)],[[c0,v0],[c0+n*Q,v0],[c0+n*Q,v0+Q],[c0,v0+Q]],HULLT);
  }
}
const FURN=[]; // the boxes of the furniture one bumps into
function shell(inn,out){
  const N=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
  for(let k=KA;k<=KB;k++)for(let j=-1;j<=JM;j++)for(let i=-IM;i<=IM;i++)if(solidAt(i,j,k))for(let f=0;f<6;f++){
    const n=N[f],a=i+n[0],b=j+n[1],c=k+n[2];if(solidAt(a,b,c)||k<-12||k<BOWZ&&!hollow(a,b,c))continue;
    const [o,u,v]=SIDE[f],O=[i-0.5+o[0],j+o[1],k+o[2]],at=(s,t)=>O.map((w,m)=>w+u[m]*s+v[m]*t),in_=hollow(a,b,c),M=in_?inn:out;
    const occ=(s,t)=>solidAt(a+u[0]*s+v[0]*t,b+u[1]*s+v[1]*t,c+u[2]*s+v[2]*t)?1:0,ao=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{const p=occ(s,0),q=occ(0,t);return AOL[p&&q?0:3-p-q-occ(s,t)];});
    const tex=in_?inTile(i,j,k,f,a,b,c):outTile(i,j,k,f);M.glow=in_&&f===5&&j===4&&lampAt(i,k);
    M.put(tex,f,[at(0,0),at(1,0),at(1,1),at(0,1)],[[0,0],[1,0],[1,1],[0,1]],HULLT,M.glow?null:ao);M.glow=false;
  }
}
function furnish(M){ // everything that stands in the rooms; what is hard goes to FURN as well
  const b=(x0,y0,z0,x1,y1,z1,t,c,s)=>{M.box(x0,y0,z0,x1,y1,z1,t,c,s);},hard=(...q)=>FURN.push(q),B_=(x0,y0,z0,x1,y1,z1,t,c,s)=>{hard(x0,y0,z0,x1,y1,z1);b(x0,y0,z0,x1,y1,z1,t,c,s);};
  const chair=(x,z,dir,w,h=0.45)=>{ // a seat of planks with a cushion; dir: where the back is. One walks round it, not over it
    hard(x-h,1,z-h,x+h,1.95,z+h);b(x-h,1,z-h,x+h,1.44,z+h,B.SPLANK);b(x-h+0.05,1.44,z-h+0.05,x+h-0.05,1.5,z+h-0.05,w||B.WOOLR);
    if(dir){const [X,Z]=dir,q=0.16;b(X?(X>0?x+h-q:x-h):x-h,1.44,Z?(Z>0?z+h-q:z-h):z-h,X?(X>0?x+h:x-h+q):x+h,2.15,Z?(Z>0?z+h:z-h+q):z+h,B.SPLANK);}};
  // pipes under the ceiling
  for(const s of [-1,1])for(const [z0,z1] of s<0?[[-12,3],[9,15]]:[[-12,15]]){b(s*2.36-0.1,3.74,z0,s*2.36+0.1,3.94,z1,B.COPB);b(s*2.4-0.06,3.56,z0,s*2.4+0.06,3.68,z1,'steel');}
  // bridge: a desk under the big window, its screens lean back (they are put on later), the engine lever to the right of the seat
  B_(-2,1,-12,2,1.38,-11.3,'steel',DIM_,'3');b(-2,1.38,-12,2,1.66,-11.62,'dark',undefined,'3');b(-2,1.66,-12,2,1.94,-11.88,'dark',undefined,'3');hard(-2,1.38,-12,2,2,-11.7);
  b(-2,1.3,-11.34,2,1.4,-11.26,'frame');
  {const h=Q/2,rim=(x,y)=>{if(paneAt(x,y,-12.5))return false;for(const p of [-h,0,h])for(const q of [-h,0,h])if(paneAt(x+p,y+q,-12.5))return true;return false;}; // brass round the window
   for(let y=2-h;y<3.5+h;y+=h)for(let x=-1.5-h;x<1.5+h;x+=h){const x0=x;while(x<1.5+h&&rim(x+h/2,y+h/2))x+=h;if(x>x0)b(x0,y,-12,x,y+h,-11.9,'brass');}}
  chair(0,-10,[0,1]);B_(0.6,1,-10.6,0.95,1.5,-9.9,'steel',DIM_);b(0.58,1.5,-10.62,0.97,1.56,-9.88,'frame');
  B_(-2.5,1,-11,-2.08,3,-9.4,B.SHELF);b(-2.5,3,-11,-2.05,3.08,-9.4,B.SPLANK);
  b(-1.25,3.26,-9.62,1.25,4,-9.5,'dark');b(-1.29,3.2,-9.64,1.29,3.27,-9.48,'brass'); // the depth, for everybody
  // the chart table
  B_(-1,1.8,-9,1,2,-6.5,B.SPLANK);hard(-0.95,1,-8.95,0.95,1.8,-6.55);for(const x of [-0.94,0.72])for(const z of [-8.94,-6.78])b(x,1,z,x+0.22,1.8,z+0.22,B.SPRUCELOG);b(-0.65,1,-8.6,0.65,1.8,-6.9,B.SHELF);
  for(const x of [-1,0.94])b(x,2,-9,x+0.06,2.05,-6.5,'frame');for(const z of [-9,-6.56])b(-0.94,2,z,0.94,2.05,z+0.06,'frame');
  b(-0.05,3.75,-5.55,0.05,4,-5.45,'dark');b(-0.2,3.35,-5.7,0.2,3.75,-5.3,B.LAMP+1,[1.15,1.15,1.15]);b(-0.26,3.68,-5.76,0.26,3.8,-5.24,'frame');
  // left: the uranium scanner and its chair
  B_(-2.5,1,-6,-2.02,1.7,-4.2,'steel',DIM_,'1');b(-2.5,1.7,-6.04,-1.98,1.78,-4.16,'frame',undefined,'1');b(-2.5,1.9,-6,-2.38,3.2,-4.2,'dark',undefined,'1');for(const z of [-6.04,-4.24])b(-2.5,1.9,z,-2.34,3.24,z+0.08,'brass');b(-2.5,3.16,-6,-2.34,3.24,-4.2,'brass');
  ['red','brass','green','white'].forEach((t,i)=>b(-2.2,1.78,-4.7-i*0.25,-2.08,1.85,-4.58-i*0.25,t));chair(-1.5,-5.1,[1,0],B.WOOLK,0.34);
  // right, across from it: the weapons station
  B_(2.02,1,-6.2,2.5,1.7,-4,'steel',DIM_,'0');b(1.98,1.7,-6.24,2.5,1.78,-3.96,'frame',undefined,'0');b(2.38,1.9,-6.2,2.5,3.2,-4,'dark',undefined,'0');for(const z of [-6.24,-4.04])b(2.34,1.9,z,2.5,3.24,z+0.08,'brass');b(2.34,3.16,-6.2,2.5,3.24,-4,'brass');
  b(2.06,1.78,-4.72,2.24,1.84,-4.5,'dark');b(2.1,1.84,-4.68,2.2,1.9,-4.54,'red');['red','red','red'].forEach((t,i)=>b(2.08,1.78,-5.7+i*0.2,2.18,1.83,-5.6+i*0.2,t));chair(1.5,-5.1,[-1,0],B.WOOLR,0.34);
  // a grip above every door between the rooms, on both sides
  for(const [z,x] of DOORS)for(const q of [z-0.56,z+0.5]){b(x-0.3,3.04,q,x+0.3,3.3,q+0.06,'brass');b(x-0.2,3.12,q<z?q-0.04:q+0.06,x+0.2,3.22,q<z?q:q+0.1,'red');}
  // right: the board with the dials, the switch for the lights below
  b(2.38,1.92,-10.02,2.5,3.3,-6.7,'dark',undefined,'0');for(const y of [1.88,3.26])b(2.34,y,-10.06,2.5,y+0.07,-6.66,'brass');for(const z of [-10.06,-8.94,-7.83,-6.73])b(2.34,1.92,z,2.5,3.3,z+0.07,'brass');
  b(2.32,1.9,-11,2.5,2.7,-10.2,'steel',DIM_,'0');
  // galley, starboard: two times two bunks and a locker
  for(const [z,c] of [[-3,B.WOOLR],[-1,B.WOOLB]])for(const y of [1.15,2.5]){
    b(1.6,y,z,2.5,y+0.17,z+2,B.SPLANK);b(1.64,y+0.17,z+0.5,2.5,y+0.42,z+2,c);b(1.64,y+0.17,z,2.5,y+0.38,z+0.5,'white');hard(1.6,y<2?1:y,z,2.5,y+0.42,z+2);
    b(1.6,y+0.17,z+0.7,1.64,y+0.55,z+1.5,'frame');b(2.42,y+0.75,z+0.12,2.5,y+0.9,z+0.4,B.LAMP+1); // a board against falling out, a reading lamp
    if(y<2)for(const q of [z,z+1.86])b(1.6,1,q,1.74,4,q+0.14,B.SPRUCELOG);}
  B_(1.75,1,1.04,2.5,3.3,1.96,'steel',DIM_);b(1.72,1.08,1.1,1.76,3.22,1.48,'frame');b(1.72,1.08,1.52,1.76,3.22,1.9,'frame');for(const z of [1.42,1.54])b(1.69,2,z,1.73,2.24,z+0.04,'brass');
  // port: a bathroom one can just turn round in, with a folding door
  const wall=(x0,z0,x1,z1,y0=1,y1=4)=>{hard(x0,y0,z0,x1,y1,z1);if(y0<2)b(x0,y0,z0,x1,2,z1,'teal');b(x0,Math.max(2,y0),z0,x1,y1,z1,'wall');};
  wall(-2.5,-1.94,-0.97,-1.88);wall(-1.03,-3,-0.97,-2.87);wall(-1.03,-2.03,-0.97,-1.88);wall(-1.03,-2.87,-0.97,-2.03,3,4);
  for(const z of [-2.9,-2.05])b(-1.05,1,z,-0.95,3.04,z+0.05,'frame');b(-1.05,3,-2.9,-0.95,3.05,-2,'frame');
  b(-2.5,1,-3,-1,1.012,-1.9,'white',[0.8,0.86,0.86]);b(-1.6,1.012,-2.5,-1.4,1.016,-2.3,'dark');for(let i=1;i<5;i++)b(-2.5+i*0.3,1.012,-3,-2.485+i*0.3,1.015,-1.9,'steel');for(let i=1;i<4;i++)b(-2.5,1.012,-3+i*0.3,-1,1.015,-2.985+i*0.3,'steel');
  hard(-2.5,1,-2.66,-1.95,2,-2.18);b(-2.42,1,-2.55,-2.06,1.2,-2.29,'white');b(-2.46,1.2,-2.64,-1.95,1.38,-2.2,'white');b(-2.3,1.38,-2.64,-1.95,1.44,-2.56,'white');b(-2.3,1.38,-2.28,-1.95,1.44,-2.2,'white');b(-2.02,1.38,-2.56,-1.95,1.44,-2.28,'white');
  b(-2.5,1.38,-2.68,-2.27,2.02,-2.16,'white');b(-2.52,2.02,-2.7,-2.25,2.07,-2.14,'steel');b(-2.27,1.84,-2.62,-2.21,1.89,-2.48,'brass');b(-2.27,1.46,-2.6,-2.23,1.86,-2.24,'white'); // the bowl, the tank with its lever, the lid
  hard(-1.94,1.6,-3,-1.5,1.95,-2.72);b(-1.94,1.82,-3,-1.5,1.86,-2.72,'white');for(const [x0,z0,x1,z1] of [[-1.94,-3,-1.5,-2.95],[-1.94,-2.77,-1.5,-2.72],[-1.94,-3,-1.89,-2.72],[-1.55,-3,-1.5,-2.72]])b(x0,1.86,z0,x1,1.96,z1,'white');b(-1.75,1.2,-2.95,-1.69,1.82,-2.89,'steel');
  b(-1.74,1.96,-2.98,-1.7,2.16,-2.94,'brass');b(-1.74,2.12,-2.98,-1.7,2.16,-2.84,'brass');b(-1.98,2.3,-3,-1.46,2.96,-2.97,'brass');b(-1.94,2.34,-2.975,-1.5,2.92,-2.955,'white',[0.62,0.82,0.88]);b(-1.9,2.7,-2.955,-1.78,2.88,-2.952,'white',[1,1.1,1.1]); // sink and mirror
  b(-2,1.95,-2,-1.82,2.1,-1.94,'white');b(-2.03,2.01,-2,-1.79,2.04,-1.96,'brass');
  // The hand towel hangs from the locker at the foot of the bunks.
  b(1.53,2.83,1.11,1.73,2.89,1.91,'brass');
  M.towel=true;b(1.52,2.05,1.19,1.59,2.9,1.83,'white');M.towel=false;
  b(1.51,2.16,1.19,1.52,2.22,1.83,'white');
  // the stove, the food chest, a shelf above them
  B_(-2.5,1,-1.87,-1.6,2,-1,B.FURN,undefined,'5');b(-1.6,1.2,-1.8,-1.57,1.75,-1.07,'dark');b(-1.58,1.8,-1.75,-1.54,1.84,-1.12,'brass');b(-2.3,2,-1.7,-1.8,2.03,-1.2,'dark');b(-2.2,2.03,-1.62,-1.9,2.2,-1.32,'steel');b(-1.9,2.12,-1.5,-1.6,2.16,-1.44,'dark'); // a pan
  hard(-2.5,1,-1,-1.5,2,0);b(-2.5,2.9,-1.86,-2.12,3,-0.05,B.SPLANK);for(let i=0;i<4;i++){const z=-1.76+i*0.42;b(-2.44,3,z,-2.18,3.26+(i%3)*0.06,z+0.27,[B.WOOLO,'white',B.MELON,B.HAY][i]);}
  // a table for four between two benches
  for(const [z0,z1,q0,q1] of [[0.02,0.5,0,0.08],[1.5,1.98,1.92,2]]){hard(-2.5,1,z0,-0.7,2.15,z1);b(-2.5,1,z0,-0.7,1.42,z1,B.SPLANK);b(-2.5,1.42,z0+0.04,-0.74,1.5,z1-0.04,B.WOOLB);b(-2.5,1.42,q0,-0.7,2.15,q1,B.SPLANK);}
  b(-2.5,1.74,0.62,-0.72,1.82,1.38,B.SPLANK);hard(-2.5,1,0.6,-0.72,1.82,1.4);b(-1.7,1,0.9,-1.5,1.74,1.1,'steel');b(-0.76,1.72,0.6,-0.7,1.84,1.4,'brass');
  for(const [x,z] of [[-2.05,0.78],[-1.15,0.78],[-2.05,1.22],[-1.15,1.22]])b(x-0.12,1.82,z-0.1,x+0.12,1.85,z+0.1,'white');b(-1.68,1.82,0.92,-1.56,2,1.04,'red');b(-1.5,1.82,1.0,-1.4,1.94,1.1,B.WOOLO);
  b(-1.62,3.3,0.96,-1.58,4,1.04,'dark');b(-1.78,3.14,0.82,-1.42,3.32,1.18,'brass');b(-1.7,3.1,0.9,-1.5,3.15,1.1,B.LAMP+1);
  b(0.62,3.82,-0.73,1.13,4,-0.22,'frame'); // here the periscope comes down
  // torpedo room: three tubes to the left, the rack for three torpedoes to the right, the diving tanks on the wall behind
  TUBEK.forEach((k,i)=>{b(-0.5,1.94,k-0.06,-0.42,2,k+1.06,'brass');b(-0.5,3,k-0.06,-0.42,3.06,k+1.06,'brass');b(-0.5,2,k-0.06,-0.42,3,k,'brass');b(-0.5,2,k+1,-0.42,3,k+1.06,'brass');b(-0.5,3.2,k+0.2,-0.44,3.8,k+0.8,'dark',undefined,'1');});
  hard(1.65,1,3,2.5,1.8,4);
  hard(1.76,1,4.3,2.5,3.5,7.1);for(const z of [5,6.4]){b(1.7,1,z,1.8,4,z+0.14,'dark');for(const y of [1,1.84,2.68])b(1.7,y-0.02,z,2.5,y+0.07,z+0.14,'dark');}
  for(const x of RACKS){b(x-0.2,1.5,8.92,x+0.2,2.75,9,B.SPLANK);b(x-0.18,1.55,8.68,x+0.18,1.63,8.92,'dark');b(x-0.18,2.3,8.68,x+0.18,2.36,8.92,'brass');}hard(0.55,1,8.68,2.5,2.75,9);
  // reactor to the left, uranium and the red switch, and the engine that turns the propeller
  B_(-2.5,1,10.3,-1.1,1.6,12.1,'steel',DIM_);b(-2.5,1.56,10.26,-1.06,1.66,12.14,'frame');b(-2.5,3.4,10.3,-1.1,4,12.1,'steel',DIM_);b(-2.5,3.36,10.26,-1.06,3.46,12.14,'frame');hard(-2.5,1.6,10.35,-1.15,4,12.05);
  for(const z of [10.3,11.9])b(-1.3,1.66,z,-1.1,3.36,z+0.2,'frame');
  B_(-2.5,1,12.9,-2.1,2.4,13.9,'dark',undefined,'1');b(-2.12,1.6,13.15,-2.06,2.2,13.65,'red');
  hard(1.65,1,10,2.5,1.85,11);hard(1.65,1,11,2.5,1.85,12);
  // the electric motor on the shaft: copper windings between dark ribs, a box for the cable that comes from the reactor
  hard(-0.9,1,12.55,0.9,3.3,15);b(-0.9,1,12.7,0.9,1.2,15,'dark');for(const x of [-0.72,0.42])b(x,1.2,12.9,x+0.3,1.95,14.5,'steel');
  const round=(r,z0,z1,t,c)=>{for(const a of [0.2,0.5,0.785,1.07,1.37]){const p=r*Math.cos(a),q=r*Math.sin(a);b(-p,AXLE-q,z0,p,AXLE+q,z1,t,c);}};
  round(0.6,12.95,14.45,B.COPB);for(let i=0;i<6;i++)round(0.7,12.98+i*0.27,13.1+i*0.27,'dark');round(0.74,12.88,12.98,'steel');round(0.74,14.42,14.54,'steel');round(0.55,12.86,12.89,'dark');
  b(-0.24,3.14,13.4,0.24,3.5,14,'steel');b(-0.2,3.22,13.36,0.2,3.42,13.4,'brass');b(-0.16,AXLE-0.16,14.54,0.16,AXLE+0.16,15,'steel');
  b(-0.06,3.5,13.64,0.06,3.86,13.76,'dark');b(-0.06,3.76,11.2,0.06,3.88,13.76,'dark');b(-1.15,3.76,11.1,0.06,3.88,11.22,'dark');for(const z of [11.9,12.9])b(-0.1,3.72,z,0.1,4,z+0.08,'frame');
}

// ---- the boat itself ----
let MATS=null;
function materials(){
  if(MATS)return MATS;const t=ownAtlas(),mat=(map,fog)=>new THREE.MeshBasicMaterial({map,vertexColors:true,alphaTest:0.5,fog});
  MATS={in:{g:mat(G.atlas,false),s:mat(t,false)},out:{g:mat(G.atlas,true),s:mat(t,true)}};
  MATS.glass=new THREE.MeshBasicMaterial({color:0x9fd0dc,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide});
  MATS.water=new THREE.MeshBasicMaterial({color:0x2a62c8,transparent:true,opacity:0.55,depthWrite:false,side:THREE.DoubleSide,fog:false});
  MATS.hide=new THREE.MeshBasicMaterial({colorWrite:false,transparent:true,side:THREE.DoubleSide,fog:false}); // keeps the sea out of the hatch
  return MATS;
}
function pixels(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const tex=new THREE.CanvasTexture(cv);tex.magFilter=tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;return {g:cv.getContext('2d'),w,h,tex,key:null};}
function panel(c,n,w,h,map){ // a flat picture at c that looks along n
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,fog:false}));
  m.position.set(...c);m.lookAt(c[0]+n[0],c[1]+n[1],c[2]+n[2]);return m;
}
function sign(txt,c,n,k=1/32){const w=txt.length*4+5,h=11,s=pixels(w,h),g=s.g;g.fillStyle='#b8782e';g.fillRect(0,0,w,h);g.fillStyle='#22262c';g.fillRect(1,1,w-2,h-2);write(g,txt,3,3,1,'#f4e3b0');return panel(c,n,w*k,h*k,s.tex);}
function screen(w,h,c,n,sw,sh){const s=pixels(w,h);s.mesh=panel(c,n,sw,sh,s.tex);return s;} // a picture that changes while you look
const outside=()=>1,lamp0=()=>0.9;
function part(light,mats,fn){const M=new Mesher(light);fn(M);return M.group(mats);}
const TILT=-Math.PI/4,DESK=[0,1.4,-11.28];
function deskScreen(w,h,x,sw,sh){const s=pixels(w,h);s.mesh=new THREE.Mesh(new THREE.PlaneGeometry(sw,sh),new THREE.MeshBasicMaterial({map:s.tex,fog:false}));s.mesh.position.set(x,0.43,0.006);return s;}
function buildSub(){
  materials();const g=new THREE.Group(),I=new Mesher(lamp),O=new Mesher(outside);shell(I,O);bow(I,O);FURN.length=0;furnish(I);
  // outside: fins, rudders, railing, periscope, ladder
  for(const s of [-1,1]){
    O.box(s<0?-5:3.5,2.5,-9,s<0?-3.5:5,3,-7,'hull');O.box(s<0?-5:4.75,2.44,-9.06,s<0?-4.75:5,3.06,-6.94,'frame');
    O.box(s<0?-3.5:1.5,2.25,15.5,s<0?-1.5:3.5,2.75,17.3,'hull');
    for(const [z0,z1] of [[-10,-2],[5,15]]){for(let z=z0;z<=z1;z+=2)O.box(s*2.4-0.06,5,z-0.06,s*2.4+0.06,5.95,z+0.06,'steel');for(const y of [5.42,5.87])O.box(s*2.4-0.04,y,z0,s*2.4+0.04,y+0.08,z1,'steel');}
    O.box(s*1.44-0.06,TOW,-1,s*1.44+0.06,TOW+0.12,4,'frame');for(const z of [-0.94,1.5,3.94])O.box(s*1.44-0.06,TOW,z-0.06,s*1.44+0.06,TOW+1,z+0.06,'steel');for(const y of [0.5,0.92])O.box(s*1.44-0.04,TOW+y,-1,s*1.44+0.04,TOW+y+0.08,4,'steel');
    O.box(s*0.9-0.25,5.2,-1.4,s*0.9+0.25,5.7,-1,'dark');O.pic('white',3,[s*0.9-0.18,5.27,-1.42],[s*0.9+0.18,5.63,-1.4]);
  }
  O.box(-1.5,TOW,-1,1.5,TOW+0.12,-0.88,'frame');for(const y of [0.5,0.92])O.box(-1.5,TOW+y,-0.98,1.5,TOW+y+0.08,-0.9,'steel');
  O.box(-0.125,5,14.8,0.125,6.6,17.4,'hull');O.box(-0.125,-1.6,14.8,0.125,0,17.4,'hull');O.box(-0.3,AXLE-0.3,18,0.3,AXLE+0.3,18.4,'steel');
  O.box(0.69,TOW,-0.66,1.06,TOW+0.3,-0.29,'frame');O.box(-1.1,TOW,-0.5,-1.04,TOW+3.5,-0.44,'dark');
  O.side(B.LADDER,2,[-0.5,5,4],[0.5,TOW,4.04],[1,1,1]);
  // the ladder inside hangs on the wall behind the galley and goes up through the shaft
  I.side(B.LADDER,3,[-0.5,1,1.96],[0.5,TOW,2],[1,1,1]);
  const inside=I.group(MATS.in),out=O.group(MATS.out),m={group:g,inside,outside:out,scr:{}};g.add(inside,out);
  const glass=new THREE.Mesh(new THREE.BoxGeometry(3,1.5,0.1),MATS.glass);glass.position.set(0,2.75,-12.6);glass.renderOrder=3;g.add(glass);
  // what moves: propeller, hatch, engine lever, helm, switch, the glow of the reactor
  m.prop=part(outside,MATS.out,M=>{for(let i=0;i<2;i++){const l=i?[-0.2,-1.6,0,0.2,1.6,0.19]:[-1.6,-0.2,0,1.6,0.2,0.19];M.box(...l,'brass');}M.box(-0.3,-0.3,-0.1,0.3,0.3,0.3,'frame');});m.prop.position.set(0,AXLE,18.5);out.add(m.prop);
  m.hinge=new THREE.Group();m.hinge.position.set(0,TOW,HATCH.z-0.5);m.hinge.add(part(outside,MATS.out,M=>{M.box(-0.5,0,0,0.5,0.1875,1,'wall',[0.7,0.74,0.8]);M.box(-0.25,0.1875,0.44,0.25,0.25,0.56,'brass');M.box(-0.06,0.1875,0.25,0.06,0.25,0.75,'brass');}));g.add(m.hinge);
  const bright=()=>0.95;
  m.lever=part(bright,MATS.in,M=>{M.box(-0.05,0,-0.05,0.05,0.38,0.05,B.SPLANK);M.box(-0.09,0.32,-0.09,0.09,0.5,0.09,'red');});m.lever.position.set(0.77,1.56,-10.3);inside.add(m.lever);
  m.wheel=new THREE.Group();m.wheel.add(part(bright,MATS.in,M=>{M.pic('wheel',2,[-0.32,-0.32,-0.02],[0.32,0.32,0]);M.pic('wheel',3,[-0.32,-0.32,-0.04],[0.32,0.32,0]);}));m.wheel.position.set(0,1.2,-11.2);inside.add(m.wheel);
  m.sw=part(bright,MATS.in,M=>{M.box(-0.3,-0.05,-0.05,0,0.05,0.05,B.SPLANK);M.box(-0.36,-0.08,-0.08,-0.24,0.08,0.08,'red');});m.sw.position.set(2.32,2.2,-10.6);inside.add(m.sw);
  m.core=part(outside,{s:m.coreMat=new THREE.MeshBasicMaterial({map:ownAtlas(),vertexColors:true,fog:false})},M=>{M.glow=true;M.box(-0.3,0,-0.3,0.3,1.8,0.3,'green');});m.core.position.set(-1.85,1.6,11.2);
  m.halo=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,1.5),new THREE.MeshBasicMaterial({color:0x58e07c,transparent:true,opacity:0.28,depthWrite:false,fog:false}));m.halo.position.set(-1.9,2.51,11.2);inside.add(m.core,m.halo);
  // the motor: a fan in front of it and the coupling on the shaft turn
  m.fly=part(bright,MATS.in,M=>{M.box(-0.5,-0.09,-0.03,0.5,0.09,0.03,'brass');M.box(-0.09,-0.5,-0.03,0.09,0.5,0.03,'brass');M.box(-0.14,-0.14,-0.08,0.14,0.14,0.08,'steel');});m.fly.position.set(0,AXLE,12.76);inside.add(m.fly);
  m.coup=part(bright,MATS.in,M=>{M.box(-0.3,-0.12,-0.07,0.3,0.12,0.07,'brass');M.box(-0.12,-0.3,-0.07,0.12,0.3,0.07,'brass');M.box(-0.22,-0.22,-0.06,0.22,0.22,0.06,'steel');});m.coup.position.set(0,AXLE,14.76);inside.add(m.coup);
  // four chests with lids; the hinge is at the wall
  m.lids=[[-2.5,1,-1,-1.5,2,0,3],[1.65,1,3,2.5,1.8,4,1],[1.65,1,10,2.5,1.85,11,1],[1.65,1,11,2.5,1.85,12,1]].map(([x0,y0,z0,x1,y1,z1,q])=>{
    const y=y0+(y1-y0)*0.66,t=B.CHEST+q,l=new THREE.Group(),hx=x0<0?x0:x1,w=x1-x0;inside.add(part(lamp,MATS.in,M=>{M.cut(x0,y0,z0+0.03,x1,y,z1-0.03,t,0,0.66,'4');M.cut(x0+0.05,y0,z0+0.08,x1-0.05,y-0.22,z1-0.08,t,0,0.5,'01235',[0.3,0.28,0.28]);
      for(const [k,...s] of [['1235',x0,y-0.22,z0+0.08,x0+0.05,y,z1-0.08],['0235',x1-0.05,y-0.22,z0+0.08,x1,y,z1-0.08],['0135',x0,y-0.22,z0+0.03,x1,y,z0+0.08],['0125',x0,y-0.22,z1-0.08,x1,y,z1-0.03]])M.cut(...s,t,0.4,0.6,k,[0.7,0.7,0.7]); // the rim: only its top and the inner side, or it fights with the outside of the chest
}));
    l.add(part(()=>0.9,MATS.in,M=>{M.cut(x0<0?0:-w,0,z0+0.03,x0<0?w:0,y1-y,z1-0.03,t,0.66,1);}));l.position.set(hx,y+0.004,0);inside.add(l);return {l,s:x0<0?1:-1,x:(x0+x1)/2,z:(z0+z1)/2,a:0,on:false};});
  // the folding door, the water in the bowl and from the tap
  const leaf=o=>{const g=new THREE.Group();g.add(part(lamp0,MATS.in,M=>{M.box(-0.025,0,0,0.025,2,0.42,'steel',[0.85,0.95,0.95]);M.box(-0.035,0.95,o?0.05:0.3,0.035,1.07,o?0.09:0.34,'brass');M.box(-0.03,0.15,0.05,0.03,0.2,0.37,'frame');M.box(-0.03,1.8,0.05,0.03,1.85,0.37,'frame');}));return g;};
  m.leaf=[leaf(0),leaf(1)];m.leaf[0].position.set(-1,1,-2.87);m.leaf[1].position.set(0,0,0.42);m.leaf[0].add(m.leaf[1]);inside.add(m.leaf[0]);
  m.bowl=part(bright,MATS.in,M=>{M.box(-0.13,-0.02,-0.13,0.13,0,0.13,'blue',[1.1,1.2,1.2]);M.box(-0.1,0,-0.02,0.1,0.004,0.02,'white');});m.bowl.position.set(-2.15,1.36,-2.42);inside.add(m.bowl);
  m.tap=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.26,0.03),MATS.water);m.tap.position.set(-1.72,1.99,-2.86);m.tap.renderOrder=2;inside.add(m.tap);
  // the periscope: the lower end with its two handles, and the mast above the tower
  m.peri=new THREE.Group();m.peri.add(part(lamp0,MATS.in,M=>{M.box(-0.09,0.2,-0.09,0.09,3.2,0.09,'steel',[1.1,1.1,1.1]);M.box(-0.13,-0.16,-0.12,0.13,0.22,0.14,'dark',[1.3,1.3,1.3]);M.box(-0.11,0.22,-0.11,0.11,0.28,0.11,'brass');M.box(-0.08,-0.05,0.14,0.08,0.09,0.2,'brass');M.box(-0.055,-0.03,0.2,0.055,0.065,0.215,'dark');}));
  m.grip=[-1,1].map(q=>{const g=new THREE.Group();g.add(part(lamp0,MATS.in,M=>{M.box(q<0?-0.34:0,-0.03,-0.03,q<0?0:0.34,0.03,0.03,'steel');M.box(q<0?-0.36:0.12,-0.045,-0.045,q<0?-0.12:0.36,0.045,0.045,'dark',[0.8,0.8,0.8]);}));g.position.set(q*0.13,-0.06,0.02);m.peri.add(g);return g;});m.peri.position.set(SCOPE[0],3.94,SCOPE[1]);inside.add(m.peri);
  m.mast=part(outside,MATS.out,M=>{M.box(-0.1,-5,-0.1,0.1,0,0.1,'dark');M.box(-0.17,0,-0.2,0.17,0.32,0.17,'frame');M.box(-0.1,0.06,-0.23,0.1,0.24,-0.2,'blue',[1.5,1.6,1.7]);M.box(-0.12,0.32,-0.12,0.12,0.37,0.12,'dark');});m.mast.position.set(SCOPE[0],LENS,SCOPE[1]);out.add(m.mast);
  for(const x of RACKS){const M=new Mesher(lamp);M.pic('tank',3,[x-0.4,1.62,8.68],[x+0.4,2.7,8.74]);M.box(x-0.17,1.64,8.72,x+0.17,2.3,8.9,B.WOOLO);const q=M.group(MATS.in);inside.add(q);(m.tanks=m.tanks||[]).push(q);}
  // two beams of light, ahead and a little down
  m.beams=new THREE.Group();for(const q of [-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(6,30,8,1,true),new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:0.05,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));c.position.set(0,0,-15);c.rotation.x=Math.PI/2;const h=new THREE.Group();h.add(c);h.position.set(q*0.8,4.62,-13.12);h.rotation.x=-0.12;h.rotation.y=-q*0.05;m.beams.add(h);
    const L=(w,d,z,col,to)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,w,d),new THREE.MeshBasicMaterial({color:col}));b.position.set(q*0.8,4.62,z);to.add(b);};L(0.5,0.75,-12.6,0x3a3f48,g);L(0.36,0.06,-13,0xeaf6ff,m.beams);} // the two lamps on the bow
  g.add(m.beams);
  // the doors of the tubes: one to the room, one to the sea, water in between
  m.tubes=TUBEK.map((k,i)=>{
    const a=part(lamp,MATS.in,M=>{M.box(0,0,0,0.1,1,1,'steel');M.pic('door',0,[0,0,0],[0.11,1,1],2);M.pic('door',1,[-0.01,0,0],[0,1,1],2);}),o=part(outside,MATS.out,M=>{M.box(-0.1,0,0,0,1,1,'hull');M.pic('door',1,[-0.11,0,0],[0,1,1],2);M.pic('door',0,[-0.1,0,0],[0.01,1,1],2);});
    a.position.set(TUBEX,2,k);o.position.set(TUBEO,2,k);
    const w=new THREE.Mesh(new THREE.BoxGeometry(2.96,1,0.98),MATS.water);w.position.set(-2,2.5,k+0.5);w.renderOrder=2;
    const l=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.16,0.16),new THREE.MeshBasicMaterial({color:0x40e060,fog:false}));l.position.set(-0.46,3.5,k+0.96);
    g.add(o);inside.add(a,l,w);return {a,o,w,l};
  });
  // screens and signs
  const s=m.scr,desk=new THREE.Group();desk.position.set(...DESK);desk.rotation.x=TILT;inside.add(desk);
  desk.add(part(bright,MATS.in,M=>{M.box(-2,0,-0.08,2,0.86,0,'dark');for(const x of [-2,-1.08,1.02,1.94])M.box(x,0,-0.04,x+0.06,0.86,0.03,'brass');M.box(-2,0.82,-0.04,2,0.88,0.03,'brass');M.box(-2,-0.02,-0.04,2,0.04,0.03,'brass');}));
  s.sonar=deskScreen(64,64,-1.51,0.78,0.78);s.ahead=deskScreen(160,62,0,2.02,0.78);s.helm=deskScreen(96,96,1.51,0.78,0.78);for(const q of [s.sonar,s.ahead,s.helm])desk.add(q.mesh);
  s.depth=screen(96,28,[0,3.63,-9.49],[0,0,1],2.4,0.7);
  s.fuel=screen(32,32,[2.36,2.7,-8.35],[-1,0,0],0.98,0.98);s.air=screen(32,32,[2.36,2.7,-7.25],[-1,0,0],0.98,0.98);
  s.hull=screen(56,56,[2.36,2.7,-9.47],[-1,0,0],0.98,0.98);s.weap=screen(WW,WH,WSCR.slice(0,3),[-1,0,0],WSCR[3],WSCR[4]);
  s.scan=screen(80,54,[-2.37,2.52,-5.1],[1,0,0],1.68,1.13);s.chart=screen(CW,CH,[0,2.012,-7.75],[0,1,0],2.36,1.57);s.chart.mesh.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ');
  for(const q of ['depth','fuel','air','hull','weap','scan','chart'])inside.add(s[q].mesh);
  const put=(...a)=>inside.add(sign(...a));
  put('GALLEY',[0,3.5,-4.02],[0,0,-1]);put('BRIDGE',[0,3.5,-2.98],[0,0,1]);put('TUBES',[1,3.5,1.98],[0,0,-1]);put('GALLEY',[1,3.5,3.02],[0,0,1]);put('REACTOR',[0,3.5,8.98],[0,0,-1]);put('TUBES',[0,3.5,10.02],[0,0,1]);
  TUBES.forEach((z,i)=>put(String(i+1),[-0.43,3.5,z],[1,0,0],1/20));put('FUEL',[2.36,2.07,-8.35],[-1,0,0]);put('OXYGEN',[2.36,2.07,-7.25],[-1,0,0]);put('LIGHTS',[2.31,2.56,-10.6],[-1,0,0],1/44);put('URANIUM',[-2.01,1.4,-5.1],[1,0,0]);put('HULL',[2.36,2.07,-9.47],[-1,0,0]);put('WEAPONS',[2.01,1.4,-5.1],[-1,0,0]);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(0.99,0.4,0.99),MATS.hide);cap.position.set(0,DRAFT,HATCH.z);cap.renderOrder=1;g.add(cap);
  return m;
}

// ---- pictures on the screens, dot by dot ----
const show=(s,key,fn)=>{if(s.key===key)return;s.key=key;fn(s.g,s.w,s.h);s.tex.needsUpdate=true;};
const depthOf=s=>Math.max(0,Math.round(TOP-s.y));
function drawHelm(g,w,h,rows,rud,back_){ // depth, heading and engine as numbers; the rudder as a needle, straight up when the boat goes straight
  back(g,w,h,'#0b1613');rows.forEach(([a,b],i)=>{write(g,a,4,i*18+7,2,'#4c9c7c');write(g,b,92,i*18+2,3,i===2&&back_?'#ffb84a':'#8ff0c0',2);});
  const x=48,y=93,at=(a,r)=>[x-Math.sin(a)*r,y-Math.cos(a)*r],M=1.15,a=rud*M,arc=(r,p,q,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.arc(x,y,r,-Math.PI/2-Math.max(p,q),-Math.PI/2-Math.min(p,q));g.stroke();};
  arc(27,-M,M,'#17382c',7);if(rud)arc(27,0,a,'#ffb84a',7);
  for(let i=-2;i<=2;i++){const [p,q]=at(i*M/2,32),[u,v]=at(i*M/2,i?29:24);line(g,p,q,u,v,i?'#4c9c7c':'#8ff0c0');}
  const [p,q]=at(a,30),[u,v]=at(a+Math.PI/2,2.5),[e,f]=at(a-Math.PI/2,2.5);g.fillStyle=rud?'#ffe0a0':'#8ff0c0';g.beginPath();g.moveTo(p,q);g.lineTo(u,v);g.lineTo(e,f);g.fill();g.fillRect(x-3,y-2,6,5);
}
const COMPASS=['N','NE','E','SE','S','SW','W','NW'],headOf=s=>((Math.round(-s.yaw/TAU*360)%360)+360)%360;
const FUEL_MIN=120,AIR_MIN=120;      // minutes at full speed, minutes for one player
const hours=m=>m>=60?Math.floor(m/60)+'H'+String(Math.floor(m%60)).padStart(2,'0'):Math.floor(m)+'MIN';
const back=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h);};
const line=(g,x0,y0,x1,y1,c)=>{g.fillStyle=c;const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);};
const dots=(g,w,h,fn)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=fn(x,y);if(c){g.fillStyle=c;g.fillRect(x,y,1,1);}}};
function dial(g,w,h,v,col,txt){ // like the clock one holds in the hand
  back(g,w,h,'#2c2f36');const c=w/2-0.5,R=w/2-1;
  dots(g,w,h,(x,y)=>{const a=x-c,b=y-c,d=Math.hypot(a,b);if(d>R)return null;if(d>R-2)return a+b<0?'#e8b84e':'#a8752a';const t=((Math.atan2(b,a)/TAU+1-0.375)%1)/0.75;if(d>R-5&&t<=1)return t<0.2?'#c8382a':col;return '#efe4c4';});
  const t=(0.375+0.75*clamp(v,0,1))*TAU;line(g,c,c,c+Math.cos(t)*(R-4),c+Math.sin(t)*(R-4),'#2a2018');g.fillStyle='#2a2018';g.fillRect(c-0.5,c-0.5,2,2);write(g,txt,w/2+0.5,h-8,1,v<0.2?'#c02a1c':'#4a3a24',1);
}
function drawScreens(s){
  if(awash(s,0)){for(const k in s.m.scr)show(s.m.scr[k],'dark',(g,w,h)=>back(g,w,h,'#05080a'));return;} // the bridge is full of water
  const m=s.m.scr,d=depthOf(s),hd=headOf(s),cp=COMPASS[Math.round(hd/45)%8],t=Math.round(s.thr*20)*5;
  const ov=s.over>0?Math.ceil(s.over):0;show(m.depth,ov?'!'+ov:d+'/'+cp,(g,w,h)=>{back(g,w,h,ov&&ov%2?'#5a0c08':'#101418');if(ov){write(g,'OVERLOAD',4,4,1,'#ff5a3c');write(g,ov,w/2+20,4,4,'#ff5a3c',1);return;}write(g,'DEPTH',4,4,1,'#b07a3c');write(g,'M',64,19,1,'#b07a3c');write(g,d,61,4,4,d>150?'#ff5a3c':'#ffb84a',2);write(g,cp,82,9,2,'#8fe0cc',1);});
  s.rudS=s.rudS===undefined?s.rud:s.rudS+(s.rud-s.rudS)*0.3;if(Math.abs(s.rud-s.rudS)<0.004)s.rudS=s.rud;show(m.helm,d+','+hd+','+t+','+Math.round(s.rudS*80),(g,w,h)=>drawHelm(g,w,h,[['DEP',d+'M'],['HDG',String(hd).padStart(3,'0')],['ENG',t+'%']],s.rudS,t<0));
  lookAhead(s,8);if(s.ah.d.length===AHN)show(m.ahead,Math.floor(performance.now()/140),(g,w,h)=>drawAhead(g,w,h,s));
  show(m.fuel,Math.round(s.fuel*120)+'.'+s.rods,(g,w,h)=>dial(g,w,h,s.fuel,'#4f9a4c',hours((s.fuel+s.rods)*FUEL_MIN)));
  const lu=Math.max(1,lungs(s));show(m.air,Math.round(s.o2*120)+'.'+lu,(g,w,h)=>dial(g,w,h,s.o2,'#3f8cc4',hours(s.o2*AIR_MIN/lu)));
  show(m.sonar,Math.floor(performance.now()/66),(g,w,h)=>drawSonar(g,w,h,s));
  show(m.scan,aboard(s).some(q=>q.st===5)?Math.floor(performance.now()/120):'0',(g,w,h)=>drawScan(g,w,h,s));
  show(m.hull,[s.torp,s.dmg,s.gates,s.w.map(v=>Math.round(v*100)),s.dmg&&(performance.now()/350|0)%2].join(),(g,w,h)=>drawHull(g,w,h,s));
  {const u=aboard(s).some(q=>q.st===17);show(m.weap,u?Math.floor(performance.now()/(!me||me.st!==17?90:G.touch?32:15)):'0',(g,w,h)=>{if(u)drawWeapons(g,w,h,s);else{back(g,w,h,'#140a08');write(g,'STANDBY',w/2,70,6,'#8a5230',1);write(g,'SIT DOWN TO FIRE',w/2,118,3,'#8a5230',1);}});}
  drawChart(s,m.chart);
}

// ---- the bottom and what hangs above it, ahead of the bow, for the pilot ----
const AHN=64,AHS=2;                              // so many places, so many blocks apart
const standing=(x,z,h)=>{for(const [a,b] of G.overAt(x,z)||[])if(a<=h+2)h=Math.max(h,b);return h;}, // the ground, or the top of the rock that stands on it
  rockAt=(x,z,lo,hi)=>(G.overAt(x,z)||[]).some(([a,b])=>a<=hi&&b>=lo);
function profile(A,X0,Z0,yaw,mid,r0,step,n){ // a few places in every picture; [bottom, underside of what is above or null]
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  while(n-->0){
    const r=r0+A.i*step,x=Math.floor(X0+fx*r),z=Math.floor(Z0+fz*r);let lo,hi=null;
    if(G.built(x,z)){
      const solid=y=>G.isSolid(G.getBlock(x,y,z));let y=mid;
      if(solid(y)){while(y<G.SEA+4&&solid(y))y++;lo=y;}else{while(y>G.low&&!solid(y))y--;lo=y+1;}
      for(y=Math.max(mid,lo);y<=G.SEA;y++)if(solid(y)){hi=y;break;}
    }else{const t=G.topAt(x,z);lo=t.h+1;if(t.cap)hi=Math.max(lo,t.cap[1]);for(const [a,b] of G.overAt(x,z)||[])if(b<a||b<lo)continue;else if(a<=mid)lo=b+1;else hi=hi===null?a:Math.min(hi,a);if(hi!==null)hi=Math.max(lo,hi);}
    A.d[A.i]=[lo,hi];A.i=(A.i+1)%AHN;
  }
}
function lookAhead(s,n){
  const A=s.ah||(s.ah={d:[],i:0,beep:0}),fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw);profile(A,s.x,s.z,s.yaw,Math.floor(s.y+2.5),15,AHS,n);
  // how far until the boat, going on like this, touches something
  const v=Math.max(1,s.vx*fx+s.vz*fz);A.hit=-1;
  if(A.d.length===AHN)for(let i=0;i<AHN;i++){const y=s.y+s.vy*(i*AHS/v)*0.6,q=A.d[i];if(q[0]>y-1||(q[1]!==null&&q[1]<Math.min(WL,y+TOW+1))){A.hit=i;break;}}
  A.warn=A.hit>=0&&s.thr>0.05&&A.hit*AHS/v<9;return A;
}
function drawAhead(g,w,h,s){
  const A=s.ah,L=26,H=h-9,deep=y=>WL-y;let max=30;for(const q of A.d)max=Math.max(max,deep(q[0])+5);max=Math.max(max,deep(s.y)+6);let up0=0;if(max>140){up0=Math.max(0,Math.round((deep(s.y)-60)/20)*20);max=Math.min(max,up0+140);} // far down only the 140 m around the boat fit on it
  max=Math.ceil(max/20)*20;
  const Y=d=>3+Math.round(clamp((d-up0)/(max-up0),0,1)*(H-3)),keel=deep(s.y-1),top=deep(s.y+TOW),blink=A.warn&&(performance.now()/300|0)%2===0;
  back(g,w,h,'#06140f');const st=max-up0>100?40:20;
  for(let d=Math.ceil(up0/st)*st;d<=max;d+=st){g.fillStyle='#123a2c';g.fillRect(L,Y(d),w-L,1);if(Y(d)<H-3)write(g,d,L-3,Math.max(0,Y(d)-2),1,'#4c9c7c',2);}
  for(let x=0;x<AHN;x++){
    const q=A.d[x];if(!q)continue;const X=L+6+x*2,c=A.hit>=0&&x>=A.hit&&x<A.hit+6;
    const f=Math.max(0,Y(Math.max(0,deep(q[0]))));g.fillStyle=c?'#7c2a1c':'#5a4a2c';g.fillRect(X,f,2,H-f);g.fillStyle=c?'#ff6a4a':'#e8c47c';g.fillRect(X,f,2,1);
    if(q[1]!==null){const u=Y(Math.max(0,deep(q[1])));g.fillStyle=c?'#7c2a1c':'#4a6a84';g.fillRect(X,3,2,Math.max(1,u-3));g.fillStyle=c?'#ff6a4a':'#c8e8ff';g.fillRect(X,u,2,1);}
  }
  if(!up0){g.fillStyle='#2f7fb8';g.fillRect(L,3,w-L,1);} // the surface
  for(let x=L+8;x<w;x+=4){g.fillStyle='#2c7a5c';g.fillRect(x,Y(Math.max(0,top)),1,1);g.fillRect(x,Y(keel),1,1);}
  const a=Y(Math.max(0,top)),b=Math.max(a+2,Y(keel));g.fillStyle='#8ff0c0';g.fillRect(L-1,a+1,7,b-a);g.fillRect(L+1,a,2,1);
  back(g,0,0,'#000');g.fillStyle='#0b1f18';g.fillRect(0,H,w,h-H);
  const n=A.d.slice(0,20),fl=Math.min(...n.map(q=>s.y-1-q[0])),up=n.filter(q=>q[1]!==null).map(q=>q[1]-s.y-TOW),m=v=>Math.max(0,Math.round(v))+'M';
  write(g,'BELOW '+m(fl),2,H+2,1,fl<8?'#ff6a4a':'#8ff0c0');write(g,up.length?'ABOVE '+m(Math.min(...up)):'ABOVE FREE',56,H+2,1,up.length&&Math.min(...up)<8?'#ff6a4a':'#8ff0c0');
  write(g,A.warn?(blink?'DANGER':''):'128M',w-2,H+2,1,A.warn?'#ff6a4a':'#4c9c7c',2);
}

// ---- what you bump into: the blocks, put together to long boxes, and the furniture ----
const COL=[],USE=[],AW=0.25;                     // a little slimmer aboard: the doors are narrow
{
  const done=new Set(),K=(i,j,k)=>i+','+j+','+k,full=(i,j,k)=>solidAt(i,j,k)||bore(i,j,k),free=(i,j,k)=>full(i,j,k)&&!done.has(K(i,j,k)); // nobody walks into a tube: one crawls
  for(let j=-1;j<=JM;j++)for(let i=-IM;i<=IM;i++)for(let k=KA;k<=KB;k++){
    if(!free(i,j,k))continue;let c=k;while(free(i,j,c+1))c++;let a=i;const row=n=>{for(let q=k;q<=c;q++)if(!free(n,j,q))return false;return true;};while(row(a+1))a++;
    for(let x=i;x<=a;x++)for(let q=k;q<=c;q++)done.add(K(x,j,q));COL.push([i-0.5,j,k,a+0.5,j+1,c+1]);
  }
  furnish({box(){return this;},pic(){}});COL.push(...FURN);
  COL.push([-1.5,2,-13,1.5,3,-12.5],[-1.5,TOW,-1,-1.38,TOW+1.5,4],[1.38,TOW,-1,1.5,TOW+1.5,4],[-1.5,TOW,-1,1.5,TOW+1.5,-0.88]); // glass, railing of the tower
}
const LID=[-0.5,TOW,HATCH.z-0.5,0.5,TOW+0.19,HATCH.z+0.5];
// for somebody in the water the boat is a solid thing; b[4] is how high its top is
const OUTER=[[-3.5,1,-12,3.5,4,15],[-2.5,0,-13,2.5,5,15],[-2.5,1,-13,2.5,4,17],[-1.5,1,15,1.5,5,17],[-1.5,0,-13,1.5,1,17],[-1.5,1,17,1.5,4,18],[-1.5,-1,-10,1.5,0,13],[-1.5,5,-1,1.5,TOW,4]];
const overlaps=(b,x,y,z,w,h)=>x+w>b[0]&&x-w<b[3]&&y+h>b[1]&&y<b[4]&&z+w>b[2]&&z-w<b[5];
const solidsOf=s=>{const k=(s.hatch>0.5?1:0)|(s.bath>0.5?2:0)|(s.gates||0)<<2,c=s.cols||(s.cols=[]);return c[k]||(c[k]=[...COL,...(k&1?[]:[LID]),...(k&2?[]:[BDOOR]),...GATES.filter((q,i)=>k>>(2+i)&1)]);};
const blocked=(l,x,y,z)=>l.some(b=>overlaps(b,x,y,z,AW-1e-4,PH-1e-4));
const inHull=(x,y,z)=>y<4.3&&y>0.4&&Math.abs(x)<2.6&&z>-13&&z<15.2||(Math.abs(x)<=0.5&&Math.abs(z-HATCH.z)<=0.5&&y>=4&&y<TOW-0.05);

// ---- all submarines of this world ----
const SUBS=new Map(); // number -> boat
const match=window.BATTLE,paints=[
  ['Graphite',1,1,1],['Azure',.32,1.1,2.75],['Coral',2.85,.48,.37],
  ['Gold',2.9,1.97,.23],['Jade',.34,2.1,1.24],['Violet',1.85,.64,2.45],['Pearl',2.8,2.8,2.5]
];
function repaint(m,n){
  if(n===m.paint)return;
  const f=paints[n]||paints[0];m.paint=n;
  for(const mesh of [...m.outside.children,...m.inside.children]){
    const a=mesh.geometry?.attributes.color,paint=mesh.userData.paint;if(!paint)continue;
    for(const [i,l,towel] of paint)for(let j=0;j<3;j++)a.array[i+j]=l*f[j+1]*(towel ? .33 : 1);
    a.needsUpdate=true;
  }
}
function changePaint(s){
  s.paint=(s.paint+1)%paints.length;wr(s.n,13,s.paint);
  G.toast('Submarine colour: '+paints[s.paint][0]);
}
let on=false,me=null,meId=0,lastP=null,scanT=0,hintT=0,aim=null,hum=null,seatT=0;   // me: where I am aboard {n,x,y,z,vx,vy,vz,g,st}
const CX=6000000,cellAt=(n,k)=>[16*CX+(k&15),1+n%350,16*(n/350|0)+(k>>4)];
const rd=(n,k)=>{const m=G.NET.chunk(3,CX,n/350|0),c=m&&m.get((1+n%350)*256+k);return c?c[0]:0;};
const wr=(n,k,v)=>{v=clamp(Math.round(v),0,32767);if(rd(n,k)!==v)G.NET.edit(3,...cellAt(n,k),v);};
const big=(n,k)=>rd(n,k)*32768+rd(n,k+1),wrBig=(n,k,v)=>{v=Math.round(v);wr(n,k,Math.floor(v/32768));wr(n,k+1,v%32768);};
const OFF=2**29;
function owner(){ // a number for this browser, so that your boat stays yours
  if(meId)return meId;try{meId=+(window.islandAccount?.store||localStorage).getItem('blockcraft.me')||0;if(!meId){meId=1+Math.floor(Math.random()*(2**30-2));(window.islandAccount?.store||localStorage).setItem('blockcraft.me',meId);}}catch(e){meId=1+Math.floor(Math.random()*(2**30-2));}return meId;
}
function readSub(n){
  const x=(big(n,3)-OFF)/16,z=(big(n,5)-OFF)/16,y7=rd(n,7),y=(y7>16000?y7-32767:y7)/32,yaw=rd(n,8)/32768*TAU;let who='';for(let i=0;i<16;i++){const c=rd(n,32+i);if(!c)break;who+=String.fromCharCode(c);}
  return {paint:rd(n,13)%paints.length,x,y:y>TOP-1.2?TOP:y,z,yaw,fuel:rd(n,9)/10000,o2:rd(n,10)/10000,flags:rd(n,11),rods:Math.min(NRODS,rd(n,12)),rack:[0,1,2,3].map(i=>Math.min(TANKS,rd(n,16+i)-1)),torp:Math.min(RACKMAX,rd(n,20)),load:rd(n,21)&7,dmg:rd(n,22)&255,gates:rd(n,23)&7,w:[0,1,2,3].map(i=>Math.min(1,rd(n,24+i)/1000)),own:big(n,1),who};
}
function saveSub(s){
  if(!s||!fin(s.x,s.y,s.z,s.yaw))return;const n=s.n;wrBig(n,3,s.x*16+OFF);wrBig(n,5,s.z*16+OFF);wr(n,7,s.y<0?32767+Math.min(-1,s.y*32):s.y*32);wr(n,8,(((s.yaw%TAU)+TAU)%TAU)/TAU*32767);wr(n,9,s.fuel*10000);wr(n,10,s.o2*10000);wr(n,11,s.light?1:0);wr(n,12,s.rods);for(let i=0;i<4;i++)wr(n,16+i,s.rack[i]+1);wr(n,20,s.torp||0);wr(n,21,s.load||0);wr(n,22,s.dmg||0);wr(n,23,s.gates||0);for(let i=0;i<4;i++)wr(n,24+i,s.w?s.w[i]*1000:0);s.savedAt=performance.now();
}
function scan(){ // look through the saved boats, once a second
  for(let cz=0;cz<3;cz++){
    const m=G.NET.chunk(3,CX,cz);if(!m)continue;
    for(let i=0;i<350;i++){
      const n=cz*350+i,c=m.get((1+i)*256),alive=c&&c[0]>0,s=SUBS.get(n);
      if(!alive){if(s)dropSub(n);continue;}
      const q=readSub(n);if(q.x<-1.6e7)continue; // not all of it has arrived
      if(!s)SUBS.set(n,{n,paint:q.paint,x:q.x,y:q.y,z:q.z,yaw:q.yaw,vx:0,vy:0,vz:0,yawV:0,thr:0,rud:0,fuel:q.fuel,o2:q.o2,light:!!(q.flags&1),rods:q.rods,rack:q.rack,torp:q.torp,load:q.load,dmg:q.dmg,gates:q.gates,w:q.w,wet:true,shot:[0,0,0],over:0,own:q.own,who:q.who,hatch:0,hatchTo:0,bob:0,dyaw:0,net:null,netT:0,m:null,tubes:newTubes(),view:newView()});
      else{s.paint=q.paint;s.own=q.own;s.who=q.who;if(!aboard(s).length&&!(performance.now()-s.netT<4000)){const low=sunk(s)&&q.y>s.y;if(Math.hypot(q.x-s.x,low?0:q.y-s.y,q.z-s.z)>0.1){s.x=q.x;if(!low)s.y=q.y;s.z=q.z;}s.torp=q.torp;s.load=q.load;if(!fresh(s.dmgAt)){if(q.dmg!==s.dmg)s.wet=true;s.dmg=q.dmg;}if(!fresh(s.gateAt))s.gates=q.gates;s.yaw=q.yaw;s.fuel=q.fuel;s.o2=q.o2;s.light=!!(q.flags&1);s.rods=q.rods;s.rack=q.rack;s.vx=s.vy=s.vz=s.yawV=s.thr=s.rud=0;}}
    }
  }
}
function dropSub(n){const s=SUBS.get(n);if(!s)return;if(me&&me.n===n){const deep=inside();leave();if(deep&&!(s.over>0||s.boomT))P.y=Math.max(P.y,WL-1);}if(s.m){G.scene.remove(s.m.group);s.m.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});for(const k in s.m.scr)s.m.scr[k].tex.dispose();}SUBS.delete(n);}
const crew=s=>[...G.REM.values()].filter(r=>r.j&&r.j.n===s.n&&r.dim===0&&!r.dead);
function aboard(s){const l=crew(s).map(r=>({id:r.id,st:r.j.st,act:r.active}));if(me&&me.n===s.n)l.push({id:G.MYID,st:me.st,act:G.active});return l;}
function captainOf(s){ // whose computer sails it
  const l=aboard(s);if(!l.length)return '';const a=l.filter(q=>q.act),k=a.length?a:l,p=k.filter(q=>q.st===1),b=p.length?p:k;return b.reduce((m,q)=>q.id<m?q.id:m,b[0].id);
}
const toWorld=(s,x,y,z)=>{const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return [s.x+x*c+z*n,s.y+s.bob+y,s.z-x*n+z*c];};
const toLocal=(s,x,y,z)=>{const c=Math.cos(s.yaw),n=Math.sin(s.yaw),dx=x-s.x,dz=z-s.z;return [dx*c-dz*n,y-s.y-s.bob,dx*n+dz*c];};
const spin=(s,x,z)=>{const c=Math.cos(s.yaw),n=Math.sin(s.yaw);return [x*c+z*n,-x*n+z*c];};
const surfaced=s=>s.y>TOP-0.35;

// ---- sonar: goes round once in four seconds, sees the bottom, rock, other submarines and torpedoes that come, and nothing else ----
const SNR=30,SNB=3.2,SNT=4,SNN=64,RAYS=[];       // dots from the middle to the rim, blocks per dot, seconds for one turn
for(let z=-SNR;z<=SNR;z++)for(let x=-SNR;x<=SNR;x++)if(x*x+z*z<=SNR*SNR)RAYS.push([x,z,(Math.atan2(x,-z)+TAU)%TAU]);
RAYS.sort((a,b)=>a[2]-b[2]);
const mod=(a,n)=>((a%n)+n)%n;
function echoes(s){ // what gives an echo of its own: [x, z, its course]. Only other submarines; one that hides is just another lump on the bottom
  const l=[];for(const q of SUBS.values())if(q!==s&&!hides(q))l.push([q.x,q.z,q.yaw]);return l;
}
// ---- hiding: a boat that lies still close to the bottom looks like rock on every sonar, and there is enough rock that looks like a boat ----
const chance=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);},LUMPG=90,LUMPS=new Map();
const floorAt=(x,z,y)=>{x=Math.floor(x);z=Math.floor(z);let h=G.topAt(x,z).h;for(const [a,b] of G.overAt(x,z)||[])if(b<=y&&b>h)h=b;return h+1;}; // the ground under somebody at the height y
function hides(q){
  const t=performance.now();if(!(t-q.hidT<500)){q.hidT=t;q.hid=!surfaced(q)&&Math.hypot(q.vx,q.vz)<1&&Math.abs(q.vy)<0.5&&[-9,2,12].some(k=>{const p=toWorld(q,0,0,k);return q.y-1-floorAt(p[0],p[2],q.y+1)<6;});}return q.hid;
}
const lump=(x,z,yaw,a,b)=>({x,z,a,b,c:Math.cos(yaw),n:Math.sin(yaw)}),inLump=(L,x,z)=>{const p=x-L.x,q=z-L.z;if(p*p+q*q>420)return false;return ((p*L.n+q*L.c)/L.a)**2+((p*L.c-q*L.n)/L.b)**2<0.7+0.6*chance(x>>2,z>>2,7);};
function lumps(x,z,r,s){ // what sticks out of the bottom around a place: hidden boats, and rock of about their size
  const l=[];for(const q of SUBS.values())if(q!==s&&Math.hypot(q.x-x,q.z-z)<r+20&&hides(q))l.push(lump(q.x,q.z,q.yaw,15.5,4.4));
  for(let a=Math.floor((x-r)/LUMPG);a<=Math.floor((x+r)/LUMPG);a++)for(let b=Math.floor((z-r)/LUMPG);b<=Math.floor((z+r)/LUMPG);b++){
    const k=a+','+b;let L=LUMPS.get(k);if(L===undefined){if(LUMPS.size>4000)LUMPS.clear();L=null;if(chance(a,b,1)<0.45){const X=(a+chance(a,b,2))*LUMPG,Z=(b+chance(a,b,3))*LUMPG;if(G.topAt(Math.floor(X),Math.floor(Z)).h<G.SEA-24)L=lump(X,Z,chance(a,b,4)*TAU,9+chance(a,b,5)*8,3.4+chance(a,b,6)*2.4);}LUMPS.set(k,L);}
    if(L)l.push(L);
  }
  return l;
}
function sweep(s,dt){
  const o=s.snr||(s.snr={i:0,q:0,x:new Int32Array(SNN*SNN).fill(1e9),z:new Int32Array(SNN*SNN),v:new Uint8Array(SNN*SNN),t:new Float64Array(SNN*SNN),blips:[],list:[],lumps:[]}),now=performance.now();
  o.q=Math.min(o.q+dt/SNT*RAYS.length,RAYS.length/8);const n=Math.floor(o.q);if(!n)return;o.q-=n;
  const mx=Math.floor(s.x/SNB),mz=Math.floor(s.z/SNB),keel=Math.floor(s.y-1),top=Math.min(G.SEA,Math.floor(s.y+TOW));
  let a0=RAYS[o.i][2],a1=a0,wrap=false;if(!(now-o.lt<1000)){o.lt=now;o.lumps=lumps(s.x,s.z,SNR*SNB,s);}
  for(let k=0;k<n;k++){
    const r=RAYS[o.i];a1=r[2];const wx=mx+r[0],wz=mz+r[1],x=Math.floor((wx+0.5)*SNB),z=Math.floor((wz+0.5)*SNB),t=G.topAt(x,z),c=mod(wx,SNN)+mod(wz,SNN)*SNN;
    let hit=t.h>=keel||(t.cap&&t.cap[1]<=top)||!G.built(x,z)&&rockAt(x,z,keel,top);
    if(G.built(x,z)){hit=false;for(let y=keel;y<=top&&!hit;y++)hit=G.isSolid(G.getBlock(x,y,z));} // here also what somebody has built or dug
    const under=keel-t.h;o.x[c]=wx;o.z[c]=wz;o.v[c]=hit?5:Math.min(4,(under<5?4:under<14?3:under<32?2:1)+(o.lumps.some(L=>inLump(L,x,z))?1:0));o.t[c]=now;
    ink(x>>3,z>>3);
    if(++o.i>=RAYS.length){o.i=0;wrap=true;}
  }
  if(wrap||!o.list.length){o.list=echoes(s);if(wrap&&me&&me.n===s.n&&me.z<-3.5&&inside()){SND.tone({f:1180,dur:0.9,vol:0.05,slide:0.99,atk:0.01});[0.55,1.05,1.6].forEach((at,i)=>SND.tone({f:1172-i*4,dur:0.8,vol:0.016/(1+i),atk:0.12,at}));} // the ping, and how it comes back
    }
  for(const e of o.list){const dx=e[0]-s.x,dz=e[1]-s.z;if(Math.hypot(dx,dz)>SNR*SNB)continue;const a=(Math.atan2(dx,-dz)+TAU)%TAU;if(wrap?a>=a0||a<a1:a>=a0&&a<a1)o.blips.push({x:e[0],z:e[1],a:e[2],t:now});}
  o.blips=o.blips.filter(b=>now-b.t<SNT*1050);
}
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],GREEN=['#06140f','#0e3b2a','#17694a','#25986a','#4cd48e','#e4fff0'].map(hex);
function drawSonar(g,w,h,s){
  const o=s.snr,img=g.createImageData(w,h),d=img.data,now=performance.now(),C=31.5,fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),rx=-fz,rz=fx,line_=o?(RAYS[o.i][2]+s.yaw+TAU)%TAU:-9;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=x-C,b=y-C,e=Math.hypot(a,b),i=(y*w+x)*4;let c=GREEN[0],f=1;
    if(e<=SNR+0.4){
      let v=0;if(o){const wx=Math.floor((s.x+(rx*a-fx*b)*SNB)/SNB),wz=Math.floor((s.z+(rz*a-fz*b)*SNB)/SNB),k=mod(wx,SNN)+mod(wz,SNN)*SNN;if(o.x[k]===wx&&o.z[k]===wz){v=o.v[k];f=Math.max(0.4,1-Math.floor((now-o.t[k])/650)*0.1);}}
      c=GREEN[v];if(v<3&&(Math.abs(e-10)<0.5||Math.abs(e-20)<0.5)){c=GREEN[2];f=1;}
      if(o&&e>2&&Math.abs(angDiff(Math.atan2(a,-b),line_))*e<0.7){c=GREEN[4];f=1;}
    }else if(e<SNR+1.5){c=GREEN[3];}
    d[i]=c[0]*f;d[i+1]=c[1]*f;d[i+2]=c[2]*f;d[i+3]=255;
  }
  g.putImageData(img,0,0);
  const at=(x,z)=>{const dx=x-s.x,dz=z-s.z;return [Math.round(C+(dx*rx+dz*rz)/SNB),Math.round(C-(dx*fx+dz*fz)/SNB)];};
  if(o)for(const b of o.blips){const [x,y]=at(b.x,b.z);if(Math.hypot(x-C,y-C)>SNR)continue;g.globalAlpha=Math.max(0.35,1-(now-b.t)/5000);const a=b.a-s.yaw,u=Math.sin(a)*4,v=Math.cos(a)*4;line(g,x-u,y-v,x+u,y+v,'#ff8a3c');g.fillRect(x-1,y-1,3,3);} // another submarine, and which way it lies
  g.globalAlpha=1;for(const t of TORPS)if(t.n!==s.n&&(now/160|0)%2){const [x,y]=at(t.x,t.z);if(Math.hypot(x-C,y-C)<=SNR){g.fillStyle='#ff2a1a';g.fillRect(x-1,y-1,3,3);}} // a torpedo comes
  g.fillStyle='#8ff0c0';g.fillRect(31,29,2,6);g.fillRect(30,31,4,2);
  const n=at(s.x,s.z-SNR*SNB*0.9);write(g,'N',n[0]+0.5,n[1]-2,1,'#ffb84a',1);
}

// ---- the chart: what the sonar has seen, the same for everybody in this world ----
// Kept is only which squares of 8 by 8 blocks somebody has been over: 15 of them, 3 wide and 5 high, are the bits of one saved number.
// How deep it is there every computer works out alone, the land is the same everywhere.
const MCX=6100000,MARKX=6200000,INK=new Map(),dirty=new Set();let inkV=0,flushT=10;
const wordAt=(wx,wz)=>[MCX+(wx>>5),wz>>5,((1+((wx>>4)&1)+((wz>>4)&1)*2)<<8)|((wz&15)<<4)|(wx&15)],wkey=(wx,wz)=>(wx+2**20)*2**21+wz+2**20;
const saved=(wx,wz)=>{const [cx,cz,i]=wordAt(wx,wz),m=G.NET.chunk(3,cx,cz),c=m&&m.get(i);return c?c[0]:0;};
const known=(wx,wz)=>(INK.get(wkey(wx,wz))||0)|saved(wx,wz);
function ink(cx,cz){
  if(match)return;
  const wx=Math.floor(cx/3),wz=Math.floor(cz/5),b=1<<(cx-wx*3+(cz-wz*5)*3),k=wkey(wx,wz),l=INK.get(k)||0,o=saved(wx,wz);
  if(!(o&b))dirty.add(k);                          // also when another boat has written over it
  if(!((l|o)&b))inkV++;if(!(l&b))INK.set(k,l|b);
}
function flush(){ // the computer that sails the boat writes it down for everybody
  for(const k of dirty){const wx=Math.floor(k/2**21)-2**20,wz=k%2**21-2**20,v=known(wx,wz);if(v!==saved(wx,wz)){const [cx,cz,i]=wordAt(wx,wz);G.NET.edit(3,cx*16+(i&15),i>>8,cz*16+((i>>4)&15),v);}}
  dirty.clear();
}
// marks: kind, x and z; 300 of them
// 7 to 9 only the scanner can put there
const KINDS=['','CROSS','DANGER','WRECK','HOME','ORE','FISH','HOT VENTS','SUNKEN CITY','WHALE BONES'],PKIND=[0,7,8,3,9],ICON=['',
  ['#c02a1c','x.....x/.x...x./..x.x../...x.../..x.x../.x...x./x.....x'],['#a8401c','...x.../..xxx../..x.x../.xx.xx./.xx.xx./xxxxxxx/xxx.xxx'],['#5a3414','...x.../...xx../...xxx./...x.../xxxxxxx/.xxxxx./..xxx..'],
  ['#1c5a9a','...x.../..xxx../.xxxxx./xxxxxxx/.xxxxx./.xx.xx./.xx.xx.'],['#2a7a2c','..xxx../.x...x./x.xxx.x/x.xxx.x/x.xxx.x/.x...x./..xxx..'],['#27486a','......./..xxx.x/.xxxxxx/xx.xxx./.xxxxxx/..xxx.x/.......'],
  ['#7a2a14','.x...x./..x.x../.x...x./..x.x../..xxx../.xxxxx./xxxxxxx'],['#2c6a68','...x.../..xxx../xxxxxxx/.x.x.x./.x.x.x./.x.x.x./xxxxxxx'],['#5c5040','x..x..x/x..x..x/.x.x.x./..xxx../...x.../..xxx../.x...x.']];
const mget=(i,f)=>{const m=G.NET.chunk(3,MARKX,0),c=m&&m.get((1+i)*256+f);return c?c[0]:0;},mput=(i,f,v)=>{if(mget(i,f)!==v)G.NET.edit(3,MARKX*16+f,1+i,0,v);};
let MARKS=[];
function readMarks(){const l=[];if(G.NET.chunk(3,MARKX,0))for(let i=0;i<300;i++){const k=mget(i,0),x=mget(i,1)*32768+mget(i,2)-OFF,z=mget(i,3)*32768+mget(i,4)-OFF;if(k>=1&&k<=9&&Math.abs(x)<1.7e7&&Math.abs(z)<1.7e7)l.push({i,k,x,z});}MARKS=l;}
function addMark(k,x,z){
  let i=(Math.random()*300)|0,n=0;while(n<300&&mget(i,0)){i=(i+1)%300;n++;}if(n>=300){G.toast('The chart is full of marks');return;}
  x=Math.round(x)+OFF;z=Math.round(z)+OFF;[Math.floor(x/32768),x%32768,Math.floor(z/32768),z%32768].forEach((v,f)=>mput(i,f+1,v));mput(i,0,k);readMarks();
}
// what the paper shows
const CW=192,CH=128,ZOOM=[2,4,8,16,32],EDGE=5,PAGES=new Map();let todo=[],pageV=0;   // dots, blocks per dot
const INKS=['#d3e0c0','#b4d2c2','#93bdc0','#72a2b4','#5488a2','#3f6c8c','#305474','#263f5e'].map(hex),DEEP=[8,24,60,140,260,350,450],band=h=>{const d=G.SEA-h;let i=0;while(i<7&&d>DEEP[i])i++;return i;};
const newView=()=>({x:0,z:0,l:match?3:1,f:!match}),viewAt=s=>{const v=s.view,b=ZOOM[v.l];return [Math.floor((v.f?s.x:v.x)/b)-CW/2,Math.floor((v.f?s.z:v.z)/b)-CH/2,b];};
const page=(l,x,z)=>{const k=l+','+x+','+z;let p=PAGES.get(k);if(!p){if(PAGES.size>900)PAGES.clear();PAGES.set(k,p=new Int16Array(1024).fill(-1));}return p;};
function soundings(){ // the depths that are still missing, about a millisecond in every picture
  if(!todo.length)return;const t=performance.now();
  while(todo.length&&performance.now()-t<1){for(let i=0;i<4&&todo.length;i++){const [p,k,x,z]=todo.pop();if(p[k]<0){const q=G.topAt(x,z);p[k]=(q.cap?1000:standing(x,z,q.h))-G.low;}}}
  if(!todo.length||t-(soundings.t||0)>150){soundings.t=t;pageV++;}
}
const HT=new Int16Array((CW+1)*(CH+1)),grain=[];for(let i=0;i<CW*CH;i++)grain.push(rnd());
function drawPaper(m,ox,oz,l){
  const b=ZOOM[l],W=CW+1,want_=[];
  for(let y=0;y<=CH;y++){
    const iz=oz+y,z=Math.floor((iz+0.5)*b),cz=z>>3,wz=Math.floor(cz/5);let p=null,pt=1e9,w=0,wl=1e9;
    for(let x=0;x<=CW;x++){
      const ix=ox+x,X=Math.floor((ix+0.5)*b),cx=X>>3,wx=Math.floor(cx/3);if(wx!==wl){wl=wx;w=known(wx,wz);}
      if(!match&&!(w>>(cx-wx*3+(cz-wz*5)*3)&1)){HT[y*W+x]=-9999;continue;}
      if(ix>>5!==pt){pt=ix>>5;p=page(l,pt,iz>>5);}const k=(iz&31)*32+(ix&31);if(p[k]<0&&want_.length<6000)want_.push([p,k,X,z]);HT[y*W+x]=p[k]<0?-9999:p[k]+G.low;
    }
  }
  todo=want_;
  const img=m.paper||(m.paper=m.g.createImageData(CW,CH)),d=img.data;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){
    const i=y*W+x,h=HT[i],r=HT[i+1],u=HT[i+W],q=grain[y*CW+x],e=Math.min(x,y,CW-1-x,CH-1-y);let c;
    if(e<EDGE)c=e<1||(e<3&&q<0.3)?[184,154,98]:e===4?[138,100,52]:[230,212,164];
    else if(h===-9999||((r===-9999||u===-9999)&&q<0.4))c=((ox+x)&31)===0||((oz+y)&31)===0?[211,189,136]:q<0.16?[221,200,150]:[230,212,164];
    else if(h>=1000)c=r<1000||u<1000?[150,178,190]:[244,246,240];
    else{const land=h>=G.SEA,n=r===-9999?h:r,o=u===-9999?h:u;
      if(land!==(n>=G.SEA&&n<1000)||land!==(o>=G.SEA&&o<1000))c=[84,54,28];
      else if(land)c=h>G.SEA+22?[176,138,84]:[205,170,112];
      else{const k=band(h);c=INKS[k];if(n<1000&&o<1000&&(band(n)!==k||band(o)!==k))c=[c[0]*0.74,c[1]*0.76,c[2]*0.82];else if(q<0.12)c=[c[0]*0.95,c[1]*0.95,c[2]*0.95];}}
    const j=(y*CW+x)*4;d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255;
  }
}
const stamp=(g,k,x,y)=>{const [c,p]=ICON[k];for(const [col,a] of [['#f4e8c4',1],[c,0]]){g.fillStyle=col;p.split('/').forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='x')g.fillRect(x-3+i-a,y-3+j-a,1+2*a,1+2*a);});}};
function dart(g,x,y,yaw,c){ // an arrow with a notch at the back
  const a=-Math.sin(yaw),b=-Math.cos(yaw),in_=(p,q,o)=>{const l=p*a+q*b,w=Math.abs(p*b-q*a);return l<=5.2+o*1.6&&w<=(5.4+o*2-l)*0.42&&l>=-3.4-o+Math.max(0,1.8-w)*0.9;};
  for(const [col,o] of [['#f4e8c4',1],[c,0]]){g.fillStyle=col;for(let q=-7;q<=7;q++)for(let p=-7;p<=7;p++)if(in_(p,q,o))g.fillRect(x+p,y+q,1,1);}
}
function drawChart(s,m){
  const now=performance.now(),[ox,oz,b]=viewAt(s),l=s.view.l,nav=me&&me.n===s.n&&me.st===7?me:null;soundings();
  const base=[ox,oz,l,inkV,pageV].join();
  if((m.base!==base&&now-(m.at||0)>(nav?30:120))||now-(m.at||0)>2000){m.base=base;m.at=now;m.ox=ox;m.oz=oz;m.b=b;drawPaper(m,ox,oz,l);m.rev=(m.rev||0)+1;}
  const X=x=>Math.round(x/m.b-m.ox),Y=z=>Math.round(z/m.b-m.oz),boats=(match?[s]:[...SUBS.values()]).map(q=>[q,X(q.x),Y(q.z)]);
  const key=[m.rev,match?.label,boats.map(q=>[q[1],q[2],Math.round(q[0].yaw*8)]).join(),MARKS.map(q=>q.i+'.'+q.k).join(),nav?[Math.round(nav.cur.x),Math.round(nav.cur.y),nav.kind].join():''].join('/');
  show(m,key,g=>{
    g.putImageData(m.paper,0,0);if(match)zoneRing(g,X,Y,m.b,CW,CH);const E=EDGE+3,on_=(x,y)=>x>=E&&y>=E&&x<CW-E&&y<CH-E;
    const c=CW-20,d=21;for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?5:9;line(g,c,d+3,c+Math.sin(a)*q,d+3-Math.cos(a)*q,i===0?'#b03a24':'#6a4a26');}write(g,'N',c+0.5,d-13,1,'#b03a24',1);
    g.fillStyle='#4a3018';g.fillRect(12,CH-12,33,1);g.fillRect(12,CH-14,1,3);g.fillRect(44,CH-14,1,3);write(g,32*m.b+'M',12,CH-20,1,'#4a3018');
    for(const q of MARKS){const x=X(q.x),y=Y(q.z);if(on_(x,y))stamp(g,q.k,x,y);}
    for(const [q,x,y] of boats)if(q!==s&&on_(x,y))dart(g,x,y,q.yaw,'#5a3414');
    const [,x,y]=boats.find(q=>q[0]===s);
    if(on_(x,y)){const r=SNR*SNB/m.b;if(r>7){g.fillStyle='#8a3a28';const n=Math.max(12,Math.round(r*1.1));for(let i=0;i<n;i++){const a=i/n*TAU,px=Math.round(x+Math.cos(a)*r),py=Math.round(y+Math.sin(a)*r);if(px>EDGE&&py>EDGE&&px<CW-EDGE-1&&py<CH-EDGE-1)g.fillRect(px,py,1,1);}}dart(g,x,y,s.yaw,'#b8281a');}
    else{g.fillStyle='#b8281a';g.fillRect(clamp(x,E,CW-E)-2,clamp(y,E,CH-E)-2,4,4);} // that way
    if(nav){
      const px=Math.round(nav.cur.x),py=Math.round(nav.cur.y);g.fillStyle='#2a1a0c';for(const [a,e,w,h] of [[-5,0,4,1],[2,0,4,1],[0,-5,1,4],[0,2,1,4]])g.fillRect(px+a,py+e,w,h);
      const h=HT[py*(CW+1)+px],wx=Math.round((m.ox+px+0.5)*m.b),wz=Math.round((m.oz+py+0.5)*m.b),t=wx+' '+wz+(h===-9999?'':h>=1000?' ICE':h>=G.SEA?' LAND':' '+(G.SEA-h)+'M');
      g.fillStyle='#8a6434';g.fillRect(CW/2-29,CH-18,58,12);g.fillStyle='#f4e8c4';g.fillRect(CW/2-28,CH-17,56,10);stamp(g,nav.kind,CW/2-22,CH-12);write(g,KINDS[nav.kind],CW/2-14,CH-14,1,'#4a3018');g.fillStyle='#e6d4a4';g.fillRect(CW-14-t.length*4,CH-16,t.length*4+4,9);write(g,t,CW-12,CH-14,1,'#4a3018',2);
    }
  });
}
// somebody stands at the table and moves the paper; everybody else sees it move
const LOOKS=2.6;                       // how far the pointer goes when the mouse turns
function moveView(s,dx,dz){const v=s.view,b=ZOOM[v.l];if(v.f){v.x=s.x;v.z=s.z;v.f=false;}v.x=clamp(v.x+dx*b,-1.6e7,1.6e7);v.z=clamp(v.z+dz*b,-1.6e7,1.6e7);}
function zoomBy(s,d){
  const v=s.view,l=clamp(v.l+d,0,ZOOM.length-1);if(l===v.l)return;const a=ZOOM[v.l],b=ZOOM[l],cx=me.cur.x-CW/2,cy=me.cur.y-CH/2;
  if(!v.f){v.x+=cx*(a-b);v.z+=cy*(a-b);}v.l=l;SND.tone({f:d>0?420:560,dur:0.05,vol:0.1,type:'triangle'});
}
function chartKeys(s,dt){
  const k=G.keys,c=me.cur;let mx=0,mz=0;
  if(!G.busy){mz=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-G.joyY;mx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+G.joyX;}
  if(Math.abs(mx)+Math.abs(mz)>0.15)moveView(s,mx*70*dt,-mz*70*dt);
  c.x-=angDiff(G.yaw,s.yaw+Math.PI/2)*57*LOOKS;c.y-=G.pitch*57*LOOKS;G.setYaw(s.yaw+Math.PI/2,0);
  const x=clamp(c.x,EDGE+1,CW-EDGE-2),y=clamp(c.y,EDGE+1,CH-EDGE-2);if(Math.abs(x-c.x)+Math.abs(y-c.y)>0.01)moveView(s,c.x-x,c.y-y);c.x=x;c.y=y; // past the edge: the paper moves
  const z=(k.Equal||k.NumpadAdd||touch.up?-1:0)+(k.Minus||k.NumpadSubtract||touch.down?1:0);if(z&&!me.zk)zoomBy(s,z);me.zk=z;
  if(k.Space)s.view.f=true;
}
function chartClick(s,other){
  if(other){me.kind=me.kind%6+1;SND.tone({f:700,dur:0.04,vol:0.1,type:'square',filter:2200});return;}
  const [ox,oz,b]=viewAt(s),c=me.cur;let best=null,bd=5.5;for(const q of MARKS){const d=Math.hypot(q.x/b-ox-c.x,q.z/b-oz-c.y);if(d<bd){bd=d;best=q;}}
  if(best){mput(best.i,0,0);readMarks();}else addMark(me.kind,(ox+c.x)*b,(oz+c.y)*b);
  SND.noise({f:2600,q:1.5,dur:0.09,vol:0.16});
}

// ---- air, fuel, lights, the racks for the diving tanks; worked out by the computer that sails the boat ----
const TANKS=900,NRODS=9;               // seconds of air in a full diving tank, how many uranium wait in the reactor
const lungs=s=>{let n=0;for(const r of crew(s))if(isTube(r.j.st)?s.tubes[r.j.st-2].w<0.6:inHull(r.j.x,r.j.y+0.3,r.j.z))n++;if(me&&me.n===s.n&&inside())n++;return n;}; // how many breathe the air of the boat
const airOpen=s=>surfaced(s)&&s.hatch>0.5,foul=s=>s.o2<=0&&!airOpen(s),power=s=>s.fuel>0||s.rods>0;
function supplies(s,dt){
  s.o2=clamp(s.o2-lungs(s)*dt/(AIR_MIN*60)+(airOpen(s)?dt/60:0),0,1);
  for(let i=0;i<4;i++){const a=s.rack[i];if(a>=0&&a<TANKS&&s.o2>0.02){const d=Math.min(TANKS-a,dt*TANKS/60);s.rack[i]=a+d;s.o2-=d/(AIR_MIN*60);}} // a tank is full after a minute, with air from the boat
  s.fuel-=(0.02+0.98*Math.abs(s.thr))*(s.light?2:1)*dt/(FUEL_MIN*60);
  if(s.fuel<=0){if(s.rods>0){s.rods--;s.fuel+=1;}else{s.fuel=0;s.thr=0;s.light=false;}}
  if(performance.now()-(s.keptAt||0)>20000){s.keptAt=performance.now();saveSub(s);}
}
let alarmT=0;
function alarms(s,dt){ // for everybody aboard
  if((alarmT-=dt)>0)return;alarmT=6;
  if(foul(s)&&inside()){G.toast('No air left! Surface and open the hatch, or put on a diving tank');for(const a of [0,0.25,0.5])SND.tone({f:760,dur:0.16,vol:0.2,type:'square',filter:1800,at:a});}
  else if(s.o2<0.12&&inside()&&!airOpen(s)){G.toast('The air is running out: '+hours(s.o2*AIR_MIN/Math.max(1,lungs(s)))+' left');for(const a of [0,0.3])SND.tone({f:620,dur:0.18,vol:0.14,type:'square',filter:1500,at:a});}
  if(!power(s)&&!s.toldF){s.toldF=true;G.toast('The reactor is empty: the engine stands still. It needs uranium');}else if(power(s))s.toldF=false;
  if(s.fuel<0.1&&!s.rods&&power(s)&&!s.toldL){s.toldL=true;G.toast('Little fuel left: '+hours(s.fuel*FUEL_MIN));}else if(s.fuel>0.1)s.toldL=false;
}
// the tank on your back
let tankT=0,tankAt=-1e9;
const tank=()=>{const b=G.body;return b&&b.t===TANK?b:null;},clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function breathe(dt){ // true: the air comes from the tank
  const t=on&&tank();if(!t||t.d>=TANKS)return false;tankAt=performance.now();
  if((tankT+=dt)>=1){
    tankT-=1;t.d++;const left=TANKS-t.d,beep=n=>{for(let i=0;i<n;i++)SND.tone({f:1480,dur:0.12,vol:0.26,type:'square',filter:3000,at:i*0.22});};
    if(left===120){beep(3);G.toast('2 minutes of air left in the tank');}else if(left===60||left===30)beep(2);else if(left<=10&&left>0)beep(1);else if(left===0){beep(4);G.toast('The diving tank is empty');}
    if(left%4===0)SND.noise({f:left%8?900:500,q:0.8,dur:0.5,vol:0.05});G.changed();
  }
  return true;
}
let breath=0;
function breathing(dt){ // under water with a tank on: in, the valve hisses; out, bubbles past the ears
  if(!on||G.dead||!tank())return false;
  const o=breath;breath+=dt/(Math.hypot(P.vx,P.vz)>3.2?3.1:4.6);
  if(Math.floor(o)!==Math.floor(breath)){SND.noise({dry:true,f:1700,q:1.1,dur:1.25,vol:0.055,atk:0.18,sweep:1.25});SND.noise({dry:true,f:420,q:1.6,dur:1.1,vol:0.05,atk:0.15});}
  else if(Math.floor(o+0.5)!==Math.floor(breath+0.5)){SND.noise({dry:true,f:520,q:0.7,dur:1.3,vol:0.06,type:'lowpass',atk:0.06});G.sound.bubbles(14,0.055,0.05);}
  return true;
}
const hud=document.createElement('div');hud.style.cssText='position:absolute;left:50%;bottom:118px;transform:translateX(-50%);color:#9fe8ff;font-size:13px;font-weight:bold;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:nowrap;display:none';document.getElementById('ui').appendChild(hud);
let rackT=0;
function getTank(a){const s={t:TANK,n:1,d:clamp(TANKS-Math.round(a),0,TANKS)};if(!G.body)G.wear(s);else G.giveOrDrop(s.t,1,s.d);SND.noise({f:1400,q:1.2,dur:0.14,vol:0.25});SND.tone({f:260,dur:0.12,vol:0.14,type:'triangle'});}
function myTank(){const b=tank(),h=G.held();if(b){G.wear(null);return b;}if(h&&h.t===TANK){G.clearHeld();return h;}return null;}
function rackClick(s,i){ // the sailing computer decides, so that a tank never goes to two people
  const t=performance.now(),a=s.rack[i];if(t-rackT<600||ASK.size)return;rackT=t;
  if(a>=0){if(G.body&&G.room(TANK)<1){G.toast('You have no room for it');return;}ask(s,{k:0,i});}
  else{const q=myTank();if(!q){G.toast('Diving tanks hang here and fill up');return;}const v=TANKS-(q.d||0);ask(s,{k:1,i,a:v});SND.noise({f:700,q:1.5,dur:0.12,vol:0.25});}
}
// Racks and reactor belong to the computer that sails the boat. A question goes out again until the answer is there; the same
// question is never done twice. Without an answer one gets back what one gave.
const ASKN=[4,4,4,1,3,3,8,8,0,3],ASK=new Map(),DONE=new Map();let askN=Math.floor(Math.random()*1e6);
function decide(s,q){ // 3: a torpedo onto the rack, 4: into tube i (a 1: out of the hand, 0: from the rack), 5: fire tube i, 6: a hit, 7: a hole is welded, 9: a torpedo out of tube i. -3: it goes back
  if(q.k>2){const v=decideT(s,q);saveSub(s);return v;} // k 0: take a tank from rack i, 1: hang one up with a seconds of air, 2: uranium into the reactor. Answers with the tank that comes back, -1 for none; -2: uranium does not fit
  if(q.k===2){if(s.rods>=NRODS)return -2;s.rods++;saveSub(s);return -1;}
  let a=q.k===1?q.a:s.rack[q.i];if(q.k===1){const i=[q.i,0,1,2,3].find(v=>s.rack[v]<0);if(i!==undefined){s.rack[i]=a;a=-1;}}else s.rack[q.i]=-1; // no place any more: it comes back
  saveSub(s);return a;
}
function decideT(s,q){
  const b=1<<q.i;if(q.k===3){if(s.torp>=RACKN||awash(s,2))return -3;s.torp++;return -1;}
  if(q.k===4){if(awash(s,2)||!canLoad(s,q.i))return q.a?-3:-4;if(!q.a){if(!s.torp)return -4;s.torp--;}s.load|=b;return -1;}
  if(q.k===5){if(!(s.load&b)||sunk(s)||awash(s,0))return -1;s.load&=~b;return 1;}
  if(q.k===9){if(!(s.load&b))return -1;s.load&=~b;return -3;}
  if(q.k===7){if(s.dmg&b)tellHole(s,q.i,0);return -1;}
  const r=q.i>>1,e=q.i&1,l=[0,1,2,3].sort((x,y)=>Math.abs(x-r)-Math.abs(y-r)||x-y).map(x=>x*2),i=[...l.map(x=>x+e),...l.map(x=>x+1-e)].find(i=>!(s.dmg>>i&1)); // is there a hole already, the plates next to it go
  if(i!==undefined)tellHole(s,i,1);return -1;
}
function answer(q,v){
  if(q.k>2){const s=SUBS.get(q.b);
    if(q.k===5){if(v===1&&s){s.load&=~(1<<q.i);launch(s,q.i);}return;}
    if(v===-3&&(q.k===9||q.paid))G.giveOrDrop(TORP,1);if(q.k===9){if(v===-3)clank();}else if(v===-1&&(q.k===3||q.k===4))clank();else if(q.k===4||q.k===3)G.toast('That did not work');return;}
  if(v>=0)getTank(v);else if(v===-2)G.giveOrDrop(URANI,1);}
function ask(s,q){q.b=s.n;if(s.mine||!captainOf(s))return answer(q,decide(s,q));q.t0=performance.now();q.at=0;ASK.set(++askN,q);asking();}
function asking(){
  const t=performance.now();for(const [n,q] of ASK){const s=SUBS.get(q.b);
    if(s&&(s.mine||!captainOf(s))&&t-q.t0>1500){ASK.delete(n);answer(q,decide(s,q));continue;} // now it is me who sails
    if(!s||t-q.t0>15000){ASK.delete(n);answer(q,q.k===1?q.a:q.k===2?-2:q.k===3||q.k===4?-3:-1);continue;}
    if(t-q.at>1200){q.at=t;G.NET.event({t:'subask',b:q.b,q:n,k:q.k,i:q.i|0,a:q.a||0});}}
}
function asked(s,m,id){
  if(!s||!s.mine||!fin(m.q,m.a)||!Number.isInteger(m.k)||!(ASKN[m.k]>0)||!Number.isInteger(m.i)||m.i<0||m.i>=ASKN[m.k])return;const k=id+':'+m.q,r=G.REM.get(id);
  if(m.k>2&&!DONE.has(k)){if(!r)return;const near=Math.hypot(r.x-s.x,r.z-s.z)<30,t=performance.now();if(m.k<6?!crew(s).some(q=>q.id===id):m.k===6?!BANGS.some(q=>q.id===id&&t-q.t<20000&&Math.hypot(q.x-s.x,q.z-s.z)<45):!near||m.k===7&&r.held!==WELD)return;}
  if(!DONE.has(k)){DONE.set(k,decide(s,{k:m.k,i:m.i,a:clamp(m.a,0,TANKS)}));if(DONE.size>200)DONE.delete(DONE.keys().next().value);}
  G.NET.event({t:'subans',to:id,q:m.q,v:DONE.get(k)});
}
// the reactor
function reactor(s){
  const h=G.held();if(!h||h.t!==URANI){G.toast('Fuel for '+hours((s.fuel+s.rods)*FUEL_MIN)+(s.rods?', '+s.rods+' uranium waiting':'')+'. Hold uranium and click to add some');return;}
  if(s.rods>=NRODS){G.toast('The reactor is full');return;}
  G.useHeld();ask(s,{k:2,i:0});
  SND.tone({f:180,dur:0.5,vol:0.25,slide:1.8});SND.noise({f:900,q:2,dur:0.2,vol:0.2});
}
function lights(s){if(!s.light&&!power(s)){G.toast('No power');return;}s.light=!s.light;G.NET.event({t:'sublight',b:s.n,o:s.light?1:0});SND.tone({f:s.light?900:600,dur:0.05,vol:0.2,type:'square',filter:2400});}
// chests that belong to the boat: 0 food, 1 tools and ore, 2 and 3 uranium
const BOXN=4,boxOf=(s,i)=>({x:6300000+s.n,y:1+i,z:0,sub:s.n,box:i,title:['FOOD CHEST','TOOLS AND ORE','URANIUM STORAGE','URANIUM STORAGE'][i]}),BOXAT=[[-2,-0.5],[2.05,3.5],[2.05,10.5],[2.05,11.5]];
const boxOk=u=>!!me&&me.n===u.sub&&free()&&Math.hypot(me.x-BOXAT[u.box][0],me.z-BOXAT[u.box][1])<4;
const emptyBoxes=n=>{for(let i=0;i<BOXN;i++){const c=boxOf({n},i);if(G.NET.chunk(3,c.x,c.z))for(let q=0;q<27;q++)if(G.boxGet(c,q))G.boxSet(c,q,null);}};
// the stove: what you hold gets cooked, one after the other, while you stay near
let cook=null;
function stove(){
  const h=G.held(),o=h&&G.cooked(h.t);if(cook){cook=null;return;}if(!o){G.toast('Hold raw fish or meat and click the stove');return;}
  cook={t:h.t,o,w:0,k:0};SND.noise({f:3200,q:0.8,dur:1.2,vol:0.14});
}
function cooking(dt){
  if(!cook)return;if(!me||!free()||Math.hypot(me.x+2,me.z+2.5)>3.2){cook=null;return;}
  cook.w+=dt;if((cook.k-=dt)<=0){cook.k=0.9;SND.noise({f:2600+Math.random()*1200,q:0.8,dur:0.9,vol:0.08});}
  if(cook.w<2)return;cook.w=0;
  if(G.room(cook.o)<1){G.toast('You have no room for it');cook=null;return;}
  if(!G.takeOne(cook.t)){cook=null;return;}
  G.give(cook.o,1);SND.tone({f:880,dur:0.1,vol:0.14,type:'triangle'});if(!G.survival)cook=null;
}
// the bunks: here you wake up after you died
let bed=null;const BEDKEY=()=>KEY+'.bed';
function bunk(s){if(match)return;bed={n:s.n,x:G.spawnPt.x,z:G.spawnPt.z};try{(window.islandAccount?.store||localStorage).setItem(BEDKEY(),JSON.stringify(bed));}catch(e){}SND.noise({f:500,q:0.6,dur:0.3,vol:0.2});G.toast('You wake up here if you die');}
function wake(){const s=on&&bed&&SUBS.get(bed.n);if(!s||s.over>0||bed.x!==G.spawnPt.x||bed.z!==G.spawnPt.z)return false;const q=[[1,0.9,-1],[2,0.9,6],[0,0,-5],[3,0.6,10.8]].find(q=>s.w[q[0]]<0.4);if(!q||sunk(s))return false;board(s,q[1],FLOOR+0.01,q[2]);return true;} // a bed ashore since then counts more

// ---- uranium: the scanner on the left wall knows roughly where, and only while somebody sits at it ----
const SCANR=420,mined=c=>{const m=G.NET.chunk(0,c[0]>>4,c[2]>>4),e=m&&m.get((c[0]&15)+(c[2]&15)*16+c[1]*256);return !!e&&e[0]!==URAN;};
function ores(s){const t=performance.now();if(t-(s.oreT||-1e9)>1000){s.oreT=t;s.ores=G.seamsNear(URAN,s.x,s.z,SCANR).filter(d=>d.cells.some(c=>!mined(c))).map(d=>({d,r:Math.hypot(d.x-s.x,d.z-s.z)})).sort((a,b)=>a.r-b.r);}return s.ores;}
const haze=o=>clamp(o.r*0.11,2,40);  // how wrong it may be, in blocks: the closer, the better
// Places nobody knows yet: while somebody sits at the scanner it hears them from afar, and once the boat is close they go on the chart for everybody
const FINDR=130,SEENP=new Set();
function places(s){const t=performance.now();if(t-(s.plT||-1e9)>1000){s.plT=t;s.pl=G.places(s.x,s.z,SCANR).filter(p=>!MARKS.some(q=>q.k===PKIND[p[0]]&&Math.hypot(q.x-p[1],q.z-p[2])<30)&&!SEENP.has(p[1]+','+p[2])).map(p=>({d:{x:p[1],z:p[2]},k:p[0],r:Math.hypot(p[1]-s.x,p[2]-s.z)})).sort((a,b)=>a.r-b.r);}return s.pl;}
function search(){ // the computer of whoever sits there
  const s=me&&me.st===5&&SUBS.get(me.n);if(!s||!power(s))return;const p=places(s)[0];if(!p||p.r>FINDR)return;
  SEENP.add(p.d.x+','+p.d.z);s.plT=-1e9; // rubbed out on the chart it does not come back at once
  addMark(PKIND[p.k],p.d.x,p.d.z);G.NET.event({t:'subfound',b:s.n,k:p.k});foundIt(s,p.k);
}
function foundIt(s,k){if(!me||me.n!==s.n||!PKIND[k])return;G.toast('Found: '+KINDS[PKIND[k]].toLowerCase()+'. It is on the chart now');[523,659,784,1047].forEach((f,i)=>SND.tone({f,dur:0.35,vol:0.13,type:'triangle',at:i*0.11}));}
function drawScan(g,w,h,s){
  back(g,w,h,'#12140a');dots(g,w,h,(x,y)=>x%12===4||y%12===3?'#20250f':null);
  if(!aboard(s).some(q=>q.st===5)){write(g,'STANDBY',w/2,18,2,'#6a742e',1);write(g,'SIT DOWN TO SCAN',w/2,34,1,'#6a742e',1);return;}
  const cx=40,cy=23,k=SCANR/21,fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),l=ores(s),pl=places(s),t=performance.now()/1000;
  for(const o of [...pl,...l]){const pc=o.k?['#8ff4ff','#2f9ab8']:['#e8ff6a','#9ab82e'];
    const a=o.d.x*0.37+o.d.z*0.71,e=haze(o),dx=o.d.x+Math.cos(a)*e*0.7-s.x,dz=o.d.z+Math.sin(a)*e*0.7-s.z,x=cx+(dx*-fz+dz*fx)/k,y=cy-(dx*fx+dz*fz)/k,R=1.2+e/k*1.6;
    for(let j=Math.floor(y-R);j<=y+R;j++)for(let i=Math.floor(x-R);i<=x+R;i++){const q=Math.hypot(i-x,j-y);if(q<=R&&i>=0&&i<w&&j<44&&Math.random()<1.1-q/R*0.7){g.fillStyle=q<R*0.5?pc[0]:pc[1];g.fillRect(i,j,1,1);}}
  }
  g.globalAlpha=0.5;const r=(t*9)%23;for(let i=0;i<60;i++){const a=i/60*TAU;g.fillStyle='#8aa03a';g.fillRect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),1,1);}g.globalAlpha=1;
  g.fillStyle='#f4ffd0';g.fillRect(cx-1,cy-2,2,5);g.fillRect(cx-2,cy,4,1);back(g,w,0,'#000');g.fillStyle='#1c200e';g.fillRect(0,45,w,9);
  const way=o=>COMPASS[Math.round((Math.atan2(o.d.x-s.x,-(o.d.z-s.z))/TAU*8+8))%8];
  if(pl.length&&(!l.length||t%6<3)){const o=pl[0];write(g,Math.round(o.r/20)*20+'M '+way(o),3,47,1,'#8ff4ff');write(g,'PLACE ?',w-3,47,1,'#4fb4c8',2);return;}
  if(!l.length){write(g,'NOTHING NEAR',w/2,47,1,'#aab84a',1);return;}
  const o=l[0],n=o.r<60?5:20,m=o.d.cells.filter(c=>!mined(c)).length;write(g,o.r<9?'RIGHT BELOW':Math.round(o.r/n)*n+'M '+COMPASS[Math.round((Math.atan2(o.d.x-s.x,-(o.d.z-s.z))/TAU*8+8))%8],3,47,1,'#e8ff6a');write(g,m+' ORE',w-3,47,1,'#aab84a',2);
}
let geigT=0,geigN=0,geigD=99;
function geiger(dt){ // it ticks in the scanner's chair, and softly for a diver with a tank
  const s=me&&SUBS.get(me.n);let rate=0;
  if(me&&me.st===5&&s){const l=ores(s);rate=l.length?0.7+12*Math.pow(1-l[0].r/SCANR,4):0.25;}
  else if(!me&&tank()&&performance.now()-tankAt<1500){
    if((geigN-=dt)<=0){geigN=0.4;geigD=99;for(const d of G.seamsNear(URAN,P.x,P.z,60))for(const c of d.cells)if(!mined(c))geigD=Math.min(geigD,Math.hypot(c[0]+0.5-P.x,c[1]+0.5-P.y-1,c[2]+0.5-P.z));}
    if(geigD<26)rate=0.8+22*Math.pow(1-geigD/26,2);
  }
  if(!rate)return;geigT-=dt*rate*(0.4+Math.random()*1.2);if(geigT<=0){geigT=1;SND.noise({f:3800,q:3,dur:0.015,vol:0.22});}
}

// ---- the red switch: hold it for three seconds, and a minute later there is nothing left ----
const OVER=60,LATE=10;
let hold=0;
function overText(s){return s.over>0?(s.over<=LATE?'Too late!':hold>0?'Stopping ...':'Hold to stop the overload ('+Math.ceil(s.over)+' s)'):hold>0?'OVERLOAD in '+(3-hold).toFixed(1)+' ...':'Hold 3 seconds: OVERLOAD the reactor';}
function holding(s,dt){ // every picture, for whoever stands in front of it
  if(!aim||!aim.over||G.busy||!G.holding){hold=0;return;}
  if(s.over>0&&s.over<=LATE){hold=0;return;}const o=hold;hold+=dt;if(Math.floor(o*4)!==Math.floor(hold*4))SND.tone({f:300+hold*180,dur:0.08,vol:0.16,type:'square',filter:1600});
  if(hold>=(s.over>0?1.5:3)){hold=-1e9;const on_=s.over>0?0:1;setOver(s,on_,G.MYID);G.NET.event({t:'subover',b:s.n,o:on_});}
}
function setOver(s,o,id){
  if(o&&!(s.over>0)){s.over=OVER;s.who0=id;s.boomT=0;if(me&&me.n===s.n)G.toast('REACTOR OVERLOAD! '+OVER+' seconds. Get out, or hold the red switch again');}
  else if(!o&&s.over>LATE-3){s.over=0;if(me&&me.n===s.n)G.toast('Overload stopped');SND.tone({f:500,dur:0.6,vol:0.25,slide:0.4});}
}
function countdown(s,dt){ // runs on every computer, also when nobody is aboard any more
  if(!(s.over>0)&&!s.boomT)return;
  if(s.over>0){
    const a=Math.ceil(s.over);s.over-=dt;const b=Math.ceil(s.over),d=Math.hypot(s.x-P.x,s.y-P.y,s.z-P.z),v=0.3/(1+d*0.06);
    if(a!==b&&d<80){SND.tone({f:b%2?620:460,dur:0.4,vol:v,type:'square',filter:1300});if(b<=LATE)SND.tone({f:1240,dur:0.1,vol:v,type:'square',at:0.5});if([30,LATE,3].includes(b))G.toast('The reactor blows up in '+b+' seconds!');}
    if(s.over>0)return;s.over=0;s.boomT=1e-6;
  }
  s.boomT+=dt;const c=captainOf(s)||s.who0,l=[G.MYID,...[...G.REM.values()].filter(r=>r.active).map(r=>r.id)].sort((x,y)=>(y===c)-(x===c)||(x<y?-1:1)); // one does it; if that one is gone the next
  if(s.boomT>l.indexOf(G.MYID)*3)boom(s,true);
}
function boom(s,mine){
  const [x,y,z]=toWorld(s,0,2.5,2),d=Math.hypot(P.x-x,P.y-y,P.z-z),ab=me&&me.n===s.n;s.over=0;s.boomT=0;
  if(mine){G.NET.event({t:'subboom',b:s.n});emptyBoxes(s.n);wr(s.n,0,0);}
  if(d<140){const v=1/(1+d*0.012);G.flash(v);G.shake(2.2*v);SND.noise({f:90,q:0.4,dur:3.2,vol:0.9*v,type:'lowpass',sweep:0.3});SND.tone({f:44,dur:2.4,vol:0.8*v,slide:0.4});SND.noise({f:1500,q:0.5,dur:0.7,vol:0.5*v,sweep:0.15});
    for(let i=0;i<46;i++){const a=Math.random()*TAU,q=Math.random()*9;G.splash(Math.floor(x+Math.cos(a)*q),Math.floor(Math.min(G.SEA,y-3+Math.random()*9)),Math.floor(z+Math.sin(a)*q));}}
  dropSub(s.n);if(ab||(d<17&&G.DIM===0&&!me))G.kill();
  if(mine)G.crater(x,y,z,7);
}

// ---- sailing ----
const FEEL=[];                       // points on the hull that notice rock
for(let k=KA;k<=KB;k++)for(let j=-1;j<=JM;j++)for(let i=-IM;i<=IM;i++)if((i+j+k)%2===0&&solidAt(i,j,k)&&[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].some(n=>!solidAt(i+n[0],j+n[1],k+n[2])&&!hollow(i+n[0],j+n[1],k+n[2])))FEEL.push([i,j+0.5,k+0.5]);
for(const s of [-1,1])FEEL.push([s*4.8,2.8,-8],[s*3.3,2.5,16.5]);FEEL.push([0,6.4,17],[0,-1.4,17],[0,AXLE,18.6]);
function rock(x,y,z,yaw,max){
  const c=Math.cos(yaw),s=Math.sin(yaw);let n=0;
  for(const p of FEEL){const Y=Math.floor(y+p[1]);if(G.isSolid(G.getBlock(Math.floor(x+p[0]*c+p[2]*s),Y,Math.floor(z-p[0]*s+p[2]*c)))&&++n>=max)return n;}
  return n;
}
function clash(s,x,y,z,yaw){ // how far this hull would stick in the hull of another boat, in blocks
  const c=Math.cos(yaw),n=Math.sin(yaw);let m=0;
  for(const o of SUBS.values()){
    if(o===s||Math.abs(o.y-y)>10.5||(o.x-x)**2+(o.z-z)**2>1700)continue;const oc=Math.cos(o.yaw),on=Math.sin(o.yaw);
    for(let q=-14;q<=17;q+=1.5){const a=x+q*n-o.x,b=z+q*c-o.z,u=a*oc-b*on,v=a*on+b*oc;m=Math.max(m,8.6-Math.hypot(u,v-clamp(v,-14,17)));}
  }
  return m;
}
const SPEED=9,SINK=3.4,TURN=0.2;
function sail(s,dt){
  const pilot=me.st===1&&G.playing&&!G.busy,k=G.keys,helm=aboard(s).some(q=>q.st===1);let turn=0,up=0;
  if(pilot){
    const f=clamp((k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY,-1,1);const r=clamp((k.KeyA?1:0)-(k.KeyD?1:0)-G.joyX,-1,1);up=(k.Space||touch.up?1:0)-(k.KeyC||touch.down?1:0);
    if(Math.abs(r)>0.35&&(k.KeyA||k.KeyD||Math.abs(G.joyX)>0.6*Math.abs(G.joyY))){const o=s.rud;if(s.rhold>0)s.rhold-=dt;else{s.rud=clamp(o+r*dt*0.7,-1,1);if(o*s.rud<0){s.rud=0;s.rhold=0.35;SND.tone({f:760,dur:0.05,vol:0.12,type:'square',filter:2000});}else if(Math.floor(o*7)!==Math.floor(s.rud*7))SND.tone({f:1050,dur:0.02,vol:0.06,type:'square',filter:2600});}}else s.rhold=0; // the wheel stays where it is left, and stops once in the middle
    if(Math.abs(f)>0.3){const o=s.thr;if(s.hold>0)s.hold-=dt;else{s.thr=clamp(s.thr+f*dt*0.45,-0.5,1);if(o*s.thr<0){s.thr=0;s.hold=0.35;SND.tone({f:900,dur:0.05,vol:0.12,type:'square',filter:2000});}else if(Math.floor(o*10)!==Math.floor(s.thr*10))SND.tone({f:1300,dur:0.02,vol:0.06,type:'square',filter:2600});}}else s.hold=0;
  }
  if(!pilot){if(Math.abs(s.thr)<0.004)s.thr=0;if(Math.abs(s.rud)<0.015)s.rud=0;}turn=s.rud; // nobody at the wheel: engine and wheel stay as they were left, and so does the depth
  if(up<0&&s.hatchTo){if(inShaft(s)){up=0;say(s,'Somebody is in the hatch');}else{s.hatchTo=0;tellHatch(s);}}
  if(s.hatch>0.02&&surfaced(s))up=Math.max(0,up);
  if(!power(s))s.thr=0;
  if(stuck(s)){if(pilot&&(up||s.thr))say(s,sunk(s)?'The submarine is full of water':'The reactor room is full of water: the submarine cannot move');s.thr=0;turn=0;up=sunk(s)&&!(s.hatch>0.02&&inShaft(s))?-0.7:0;if(sunk(s)&&s.hatchTo){s.hatchTo=0;tellHatch(s);}}
  // heavy: it takes long to get going and long to stop
  const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),along=s.vx*fx+s.vz*fz,want=s.thr*SPEED,a=ease(want*along<0||Math.abs(want)<Math.abs(along)?0.22:0.3,dt),v=along+(want-along)*a;
  s.vx=fx*v;s.vz=fz*v;s.vy+=(up*SINK-s.vy)*ease(0.8,dt);if(Math.abs(s.vy)<0.004&&!up)s.vy=0;
  s.yawV+=(turn*TURN*(helm||s.thr?0.35+0.65*Math.min(1,Math.abs(v)/4):Math.min(1,Math.abs(v)/4))*(v<-0.5?-1:1)-s.yawV)*ease(0.9,dt);if(Math.abs(s.yawV)<0.0004&&!turn)s.yawV=0;
  let y=s.y+s.vy*dt;if(y>TOP){y=TOP;if(s.vy>1.2){SND.noise({f:500,q:0.5,dur:1.1,vol:0.35,type:'lowpass',sweep:0.4});s.splash=1;}s.vy=0;}
  // Only the crew's elected captain integrates drift. The engine still measures
  // speed through water, and collision checks see the entire displacement.
  const depth=Math.max(0,TOP-s.y),flow=depth<26&&!stuck(s)?G.waveDrift(s.x,s.z):null;
  const response=flow?0.32*(1-depth/26)**2:0;
  s.currentX=flow?flow.vx*response:0;s.currentZ=flow?flow.vz*response:0;
  let x=s.x+(s.vx+s.currentX)*dt,z=s.z+(s.vz+s.currentZ)*dt;const yw=s.yaw+s.yawV*dt,c0=clash(s,s.x,s.y,s.z,s.yaw);
  if(c0>0.3){let o=null,d=1e9;for(const q of SUBS.values())if(q!==s&&Math.hypot(q.x-s.x,q.z-s.z)<d){d=Math.hypot(q.x-s.x,q.z-s.z);o=q;}const l=toLocal(o,s.x,s.y,s.z)[0],e=(l<0?-1:1)*1.6*dt;x+=e*Math.cos(o.yaw);z-=e*Math.sin(o.yaw);} // two in one place: they slide apart
  if(x===s.x&&y===s.y&&z===s.z&&yw===s.yaw)return;
  const n0=()=>s.n0===undefined?s.n0=rock(s.x,s.y,s.z,s.yaw,99):s.n0,free=(a,b,c,w)=>{const n=rock(a,b,c,w,99);if((n===0||n<=n0())&&(c0>0.3||clash(s,a,b,c,w)<=c0+0.001))return s.hitN=n,true;return false;};
  const hit=f=>{const v=Math.hypot(s.vx,s.vz)*(f&1?1:0)+Math.abs(s.vy)*(f&2?1:0);if(v>0.9&&!(s.bumpT>0))bump(s,v);if(f&1)s.vx=s.vz=s.currentX=s.currentZ=0;if(f&2)s.vy=0;if(f&4)s.yawV=0;};
  s.n0=undefined;
  if(free(x,y,z,yw)){s.x=x;s.y=y;s.z=z;s.yaw=yw;}
  else if(free(x,s.y,z,yw)){s.x=x;s.z=z;s.yaw=yw;hit(2);}
  else if(free(s.x,y,s.z,yw)){s.y=y;s.yaw=yw;hit(1);}
  else if(free(s.x,y,s.z,s.yaw)){s.y=y;hit(5);}
  else{hit(7);}
}
function bump(s,v){
  s.bumpT=0.8;s.thr*=0.4;shudder(v);G.NET.event({t:'subhit',b:s.n,v:Math.round(v*10)/10});
}
function shudder(v){const q=Math.min(1,v/6);SND.noise({f:120,q:0.6,dur:0.9,vol:0.35+0.4*q,type:'lowpass',sweep:0.5});SND.tone({f:58,dur:0.8,vol:0.3+0.3*q,slide:0.6});SND.tone({f:310,dur:0.7,vol:0.08,type:'sawtooth',filter:700,slide:0.7,at:0.1});G.shake(0.5+q);}
const inShaft=s=>{const q=(x,y,z)=>Math.abs(x)<0.8&&Math.abs(z-HATCH.z)<0.8&&y+PH>TOW-0.1&&y<TOW+0.02;return (me&&me.n===s.n&&q(me.x,me.y,me.z))||crew(s).some(r=>q(r.j.x,r.j.y,r.j.z));};
let sayT=0;function say(s,t){const n=performance.now();if(n-sayT>2500){sayT=n;G.toast(t);}}
function tellHatch(s){s.hatchAt=performance.now();G.NET.event({t:'subhatch',b:s.n,o:s.hatchTo});hatchNoise();}
function hatchNoise(){SND.noise({f:900,q:3,dur:0.35,vol:0.22,sweep:0.6});SND.tone({f:140,dur:0.25,vol:0.25,slide:0.6,at:0.3});}

function moveSubs(dt){
  for(const s of SUBS.values()){
    const oy=s.yaw,cap=captainOf(s),mine=cap===G.MYID,t=performance.now();s.bumpT=(s.bumpT||0)-dt;
    if(mine){
      if(!s.mine){s.mine=true;s.net=null;s.currentX=s.currentZ=0;if(s.last&&fresh(s.last.t))asLeft(s);}
      if(G.active&&(!match||match.live))sail(s,dt);
      supplies(s,dt);
      const moved=Math.hypot(s.x-(s.sx||0),s.y-(s.sy||0),s.z-(s.sz||0))>0.4||Math.abs(angDiff(s.yaw,s.sw||0))>0.02;
      if(moved&&t-(s.savedAt||0)>8000){saveSub(s);s.sx=s.x;s.sy=s.y;s.sz=s.z;s.sw=s.yaw;}
    }else{
      if(s.mine){s.mine=false;if(cap)G.NET.event({t:'subhelm',b:s.n,e:Math.round(s.thr*1000)/1000,r:Math.round(s.rud*1000)/1000});} // the next one goes on with exactly this
      const q=s.net;
      if(q&&cap){ // go on as the captain's computer said last, and quietly correct the difference
        const age=(t-s.netT)/1000,f=age>1.6?Math.exp(-(age-1.6)*2):1;q.x+=q.vx*f*dt;q.y=Math.min(TOP,q.y+q.vy*f*dt);q.z+=q.vz*f*dt;q.yaw+=q.yawV*f*dt;
        if(Math.hypot(q.x-s.x,q.y-s.y,q.z-s.z)>12){s.x=q.x;s.y=q.y;s.z=q.z;s.yaw=q.yaw;}
        const k=ease(2.6,dt);s.x+=q.vx*f*dt+(q.x-s.x)*k;s.y+=q.vy*f*dt+(q.y-s.y)*k;s.z+=q.vz*f*dt+(q.z-s.z)*k;s.yaw+=q.yawV*f*dt+angDiff(q.yaw,s.yaw)*k;
        s.vx=q.vx;s.vy=q.vy;s.vz=q.vz;s.yawV=q.yawV;s.thr=q.thr;s.rud=q.rud;s.fuel=q.fuel;s.o2=q.o2;s.light=q.light;
      }else if(!cap){s.vx=s.vy=s.vz=s.yawV=s.thr=s.rud=0;}
    }
    if(s.hatchTo&&!surfaced(s))s.hatchTo=0;
    s.hatch+=(s.hatchTo-s.hatch)*ease(4,dt);if(Math.abs(s.hatch-s.hatchTo)<0.01)s.hatch=s.hatchTo;
    {const f=Math.max(0,1-(TOP-s.y)/26);let h=0,p=0,r=0;if(f>0&&Math.hypot(s.x-P.x,s.z-P.z)<170){const a=Math.sin(s.yaw),b=Math.cos(s.yaw);
      const bow=G.seaOff(s.x-11*a,s.z-11*b),stern=G.seaOff(s.x+11*a,s.z+11*b);
      h=(bow+G.seaOff(s.x,s.z)+stern)/3*0.85;p=Math.atan((bow-stern)/22);
      r=Math.atan((G.seaOff(s.x+3*b,s.z-3*a)-G.seaOff(s.x-3*b,s.z+3*a))/6)*0.35;} // the sea carries it; the deeper, the calmer
    const e=ease(2.2,dt);s.bob=(s.bob||0)+(h*f*f+(surfaced(s)?Math.sin(t*0.0009+s.n)*0.05:0)-(s.bob||0))*e;s.nod=(s.nod||0)+(p*f*f-(s.nod||0))*e;s.lean=(s.lean||0)+(r*f*f-(s.lean||0))*e;}
    s.dyaw=angDiff(s.yaw,oy);moveTubes(s,dt);water(s,Math.min(dt,0.25));if(!cap&&sunk(s))settle(s,Math.min(dt,0.25));countdown(s,dt);
  }
}

// ---- the torpedo tubes: in from the room, door shut, water in, outer door open; and the same backwards ----
// Everybody works the doors out alone from what the tube is asked to do: 0 shut and dry, 1 open to the room, 2 flooded and open to the sea
const FILL=1.6; // seconds for the water to come or go
const newTubes=()=>TUBEK.map(()=>({to:0,inn:0,out:0,w:0,wait:0}));
const lane=(v,to,d)=>v<to?Math.min(to,v+d):Math.max(to,v-d);
const isTube=st=>st>=2&&st<=4,inTube=(s,i)=>(me&&me.n===s.n&&me.st===2+i)||crew(s).some(r=>r.j.st===2+i);
function moveTubes(s,dt){
  s.tubes.forEach((u,i)=>{
    const w0=u.w,wet=u.to===2;
    if(wet?u.inn<=0:u.out<=0)u.w=lane(u.w,wet?1:0,dt/FILL);
    const i0=u.inn,o0=u.out;u.inn=lane(u.inn,u.to===1&&u.w<=0&&u.out<=0?1:0,dt/0.4);u.out=lane(u.out,wet&&u.w>=1?1:0,dt/0.4);
    if(Math.hypot(s.x-P.x,s.z-P.z)<24){
      if((i0===0)!==(u.inn===0)||(o0===0)!==(u.out===0))hatchNoise();
      if((w0===0||w0===1)&&u.w!==w0){SND.noise({f:700,q:0.6,dur:2.3,vol:0.3,type:'lowpass',atk:0.12,sweep:u.w>w0?0.35:1.8});G.sound.bubbles(16,0.07,0.2);}
    }
    // nobody in it and the door to the room open: shut it after a while
    if(u.to===1&&!inTube(s,i)&&!(me&&me.n===s.n&&me.tube===i)){if((u.wait+=dt)>4&&s.mine){u.wait=0;tellTube(s,i,0);}}else u.wait=0;
  });
}
function tellTube(s,i,to){const u=s.tubes[i];if(u.to===to)return;u.to=to;u.at=performance.now();u.wait=0;G.NET.event({t:'subtube',b:s.n,i,o:to});}
// One lies in a tube and moves through it oneself: me.x goes from the room (-0.5) to the sea (-3.5). me.back: on the way into the boat.
// As soon as the whole body is inside, the door behind shuts, the water comes or goes, and the other door opens.
const TIN=-1.45,TOUT=-2.55;
function askTube(s,i){ // from the room
  if(inTube(s,i)){G.toast('Somebody is in tube '+(i+1));return;}
  me.tube=i;tellTube(s,i,1);
}
function fromSea(s,i){ // from the water: the same tube, the other door
  if(inTube(s,i)){G.toast('Somebody is in tube '+(i+1));return;}
  if(loaded(s,i)){takeOut(s,i);return;}
  if(s.tubes[i].out<0.9)tellTube(s,i,2);
}
function lieIn(s,i,back){me.st=2+i;me.tube=undefined;me.back=back;me.t=0;me.push=0;me.vx=0;G.sendPos(true);SND.noise({f:back?380:900,q:0.7,dur:0.35,vol:0.14,type:back?'lowpass':'bandpass'});}
function mouths(s,mz){ // somebody walks into an open tube
  if(mz<=0||me.x>0.35||me.x<-0.5||me.y>1.6)return false;if(-Math.sin(G.yaw-s.yaw)*mz>-0.5)return false;
  const i=TUBES.findIndex((z,i)=>Math.abs(me.z-z)<0.62&&s.tubes[i].inn>=0.9&&!inTube(s,i));if(i<0)return false;
  glide(()=>{me.x=-0.65;me.y=2.12;me.eh=LOW;});lieIn(s,i,false);return true;
}
function swimIn(s){ // somebody in the sea swims into an open tube
  const l=toLocal(s,P.x,P.y,P.z),h=G.myH,k=G.keys,cy=l[1]+Math.min(h,1.8)/2,y=G.yaw-s.yaw,mz=G.busy?0:(k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY;
  if(l[0]>-3.3||l[0]<-4.7||cy<1.6||cy>3.4||-Math.sin(y)*mz<0.4)return false;
  const i=TUBES.findIndex((z,i)=>Math.abs(l[2]-z)<0.75&&s.tubes[i].out>=0.9&&!inTube(s,i));if(i<0||G.seated)return false;
  const e=G.myEye;P.fly=false;G.swim(false);board(s,l[0],l[1],l[2]);me.eh=e;const v=Math.hypot(P.vx,P.vz);lieIn(s,i,true);me.vx=Math.max(2,Math.min(4.2,v));return true;
}
function crawl(s,dt){ // while in a tube, instead of walking
  const i=me.st-2,u=s.tubes[i],k=G.keys,mz=G.busy?0:(k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY;me.t=(me.t||0)+dt;
  const o=crew(s).find(r=>r.j.st===me.st&&r.id<G.MYID); // both at once: one steps back
  if(o){glide(()=>{me.st=0;me.x=0.2;me.y=FLOOR+0.001;me.eh=EYE;});me.back=false;G.toast(o.name+' was quicker');put(s);camera(s,dt,0);G.sendPos(true);return true;}
  const wet=u.w>0.55,dir=-Math.sin(G.yaw-s.yaw)*mz,want_=Math.abs(dir)<0.3?0:dir*(wet?4.2:3);me.vx=(me.vx||0)+(want_-(me.vx||0))*ease(wet?4:9,dt);
  const q=ease(7,dt);me.y+=(2.12+(wet?0.06*Math.sin(me.t*2):0)-me.y)*q;me.z+=(TUBES[i]-me.z)*q;me.x+=me.vx*dt;
  // the doors: a shut one, or one that is shutting, keeps the body in
  const inn=u.to===1&&u.inn>=0.95,out=u.to===2&&u.out>=0.95,hi=inn||(!me.back&&me.x>TIN&&u.to===1)?9:TIN,lo=out||(me.back&&me.x<TOUT&&u.to===2)?-9:TOUT;let stop=0;
  if(me.x>hi){me.x+=(hi-me.x)*ease(12,dt);if(me.vx>0)me.vx=0;stop=dir>0.3?1:0;}if(me.x<lo){me.x+=(lo-me.x)*ease(12,dt);if(me.vx<0)me.vx=0;stop=dir<-0.3?-1:0;}
  if(!me.back&&u.to===1&&me.x<=TIN+0.05)tellTube(s,i,2);
  if(me.back&&u.to===2&&me.x>=TOUT-0.05)tellTube(s,i,1);
  me.push=stop?(me.push||0)+dt:0; // against the wrong door for a moment, or Shift: turn round
  if((k.ShiftLeft||k.ShiftRight||touch.back)&&!wet&&me.t>0.5&&!me.back||me.push>0.6&&(stop>0)!==me.back&&me.x<=TIN+0.1&&me.x>=TOUT-0.1){me.back=!me.back;touch.back=false;me.push=0;tellTube(s,i,me.back?1:2);}
  else if((k.ShiftLeft||k.ShiftRight||touch.back)&&wet&&u.out>0&&!me.back&&!mz){me.back=true;touch.back=false;tellTube(s,i,1);}
  me.crawled=(me.crawled||0)+Math.abs(me.vx)*dt;if(me.crawled>(wet?1.4:0.7)){me.crawled=0;if(wet)SND.noise({f:420,q:0.6,dur:0.5,vol:0.08,type:'lowpass',sweep:0.5});else{SND.noise({f:700+Math.random()*300,q:2.5,dur:0.08,vol:0.12});SND.tone({f:150+Math.random()*30,dur:0.12,vol:0.05,type:'triangle'});}}
  if(me.x>-0.5&&inn){glide(()=>{me.st=0;me.x=-0.15;me.y=FLOOR+0.001;me.eh=EYE;});me.back=false;me.tube=undefined;me.vx=me.vy=me.vz=0;G.sendPos(true);}
  else if(me.x<-3.9&&out){
    const w=toWorld(s,-4.4,2.4,TUBES[i]);
    if(G.isSolid(G.getBlock(...w.map(Math.floor)))){me.x=-3.9;me.vx=0;say(s,'There is rock in front of the tube');}
    else{const v=me.vx;me.st=0;put(s);leave(v,0,0);G.swim(true);G.camAt();return true;} // from here on one simply swims
  }
  P.vx=P.vy=P.vz=0;P.onGround=true;put(s);camera(s,dt,0);return true;
}
function tubeText(s){ // only the keys
  const u=s.tubes[me.st-2],t=G.touch;if(me.back)return u.inn>=0.95?(t?'Stick forward: crawl out':'W crawl out'):'';
  return u.out>=0.95?(t?'Stick forward: swim out':'W swim out, SHIFT back into the boat'):u.w>0?(t?'':'SHIFT back into the boat'):'';
}
const flooded=()=>{const s=me&&isTube(me.st)&&SUBS.get(me.n);return !!s&&s.tubes[me.st-2].w>0.6;};

// ---- four sections with doors between them; a torpedo makes a hole in the right or the left side of one ----
// s.dmg has a bit for every place a hole can be: section*2, one more for the left side. s.gates has a bit for every door that is shut.
// s.w is how full the four sections are, 0 to 1. Everybody works the water out alone from holes and doors; the captain's numbers count.
// Nothing stops working before a section is full to the ceiling.
const ROOMN=['bridge','galley','torpedo room','reactor room'],FILLS=45,DRAINS=15,AWASH=0.97,HOLEZ=[[-6.36,0,7.8,12.5],[-6.36,0,8.55,12.5]];
const section=z=>z<-3.5?0:z<2.5?1:z<9.5?2:3,awash=(s,r)=>s.w[r]>=AWASH;
const sunk=s=>{let n=0;for(let r=0;r<4;r++)if(awash(s,r))n++;return n>2;},stuck=s=>awash(s,3)||sunk(s);
const under=s=>!!me&&1+3*s.w[section(me.z)]>me.y+me.eh+0.04&&s.w[section(me.z)]>0;   // the eyes are under water
function water(s,dt){
  const w=s.w;if(!s.dmg&&!s.wet)return;
  for(let r=0;r<4;r++){const h=(s.dmg>>r*2&1)+(s.dmg>>r*2+1&1);if(h)w[r]=Math.min(1,w[r]+h*dt/FILLS);}
  let rush=0;const f=(1-Math.exp(-2.4*dt))/2;for(let i=0;i<3;i++)if(!(s.gates>>i&1)){const d=(w[i]-w[i+1])*f;w[i]-=d;w[i+1]+=d;if(Math.abs(d)>0.05*dt)rush=Math.max(rush,Math.abs(d)/dt);}
  // the pumps empty every section from which no hole can be reached through open doors
  for(let a=0;a<4;){let b=a,h=s.dmg>>a*2&3;while(b<3&&!(s.gates>>b&1)){b++;h|=s.dmg>>b*2&3;}if(!h)for(let r=a;r<=b;r++)w[r]=Math.max(0,w[r]-dt/DRAINS);a=b+1;}
  if(!captainOf(s)&&performance.now()-(s.wetAt||0)>4000&&Math.hypot(s.x-P.x,s.z-P.z)<120){s.wetAt=performance.now();for(let r=0;r<4;r++)if(Math.abs(rd(s.n,24+r)/1000-w[r])>0.15)wr(s.n,24+r,w[r]*1000);} // nobody aboard writes it down
  s.wet=w[0]>0||w[1]>0||w[2]>0||w[3]>0;
  if(me&&me.n===s.n&&(s.rushT=(s.rushT||0)-dt)<=0&&(rush||s.dmg)){s.rushT=0.45;const v=rush?Math.min(0.3,0.06+rush*0.6):0.05;SND.noise({f:rush?700:420,q:0.5,dur:0.7,vol:v,type:'lowpass',atk:0.1,sweep:0.8});}
  let k=0;for(let r=0;r<4;r++)if(awash(s,r))k|=1<<r;if(sunk(s))k|=16;const o=s.toldW||0;s.toldW=k;
  if(k&~o&&me&&me.n===s.n){const q=k&~o;G.toast(q&16?'The submarine sinks! Out through a tube, and weld the holes':q&8?'The reactor room is full of water: the submarine cannot move':q&4?'The torpedo room is full of water: no loading':q&1?'The bridge is full of water: the screens are dark':'The galley is full of water');}
  else if(o&24&&!(k&24)&&me&&me.n===s.n)G.toast('The submarine can move again');
}
const holeSay=i=>ROOMN[i>>1]+(i&1?', left side':', right side');
function holed(s,i,o){ // a hole more or a hole less, on every computer
  const b=1<<i;if(o)s.dmg|=b;else s.dmg&=~b;if(o)s.wet=true;s.dmgAt=performance.now();
  if(me&&me.n===s.n){G.toast(o?'Hit! A hole in the '+holeSay(i)+'. Shut the doors':'Welded: '+holeSay(i)+'. The pumps take the water out');if(o){shudder(7);for(const a of [0.3,0.7,1.1])SND.tone({f:540,dur:0.28,vol:0.2,type:'square',filter:1300,slide:0.7,at:a});}}
}
function tellHole(s,i,o){G.NET.event({t:'subhole',b:s.n,i,o});holed(s,i,o);}
const GATES=DOORS.map(([z,x])=>[x-0.5,1,z-0.12,x+0.5,3,z+0.12]);
function setGate(s,i,to){
  if(to){const hit=(x,y,z)=>overlaps(GATES[i],x,y,z,AW,PH);if((me&&me.n===s.n&&hit(me.x,me.y,me.z))||crew(s).some(r=>!r.j.st&&hit(r.j.x,r.j.y,r.j.z))){G.toast('Somebody is in the door');return;}}
  gated(s,i,to);G.NET.event({t:'subgate',b:s.n,i,o:to});
}
function gated(s,i,to){s.gates=to?s.gates|1<<i:s.gates&~(1<<i);s.gateAt=performance.now();there(s,DOORS[i][1],2,DOORS[i][0],v=>{SND.noise({f:to?500:800,q:1.4,dur:0.4,vol:0.2*v,sweep:to?0.6:1.5});SND.tone({f:to?95:130,dur:0.25,vol:0.26*v,type:'triangle',at:0.3});});}
// a full submarine goes down, also when everybody has left it: every computer finds the same sea floor
const LOWP=(()=>{const m=new Map();for(let k=KA;k<=KB;k++)for(let i=-IM;i<=IM;i++)for(let j=-1;j<=JM;j++)if(solidAt(i,j,k)){m.set(i+','+k,[i,j,k+0.5]);break;}return [...m.values()];})();
function bedUnder(s){
  const c=Math.cos(s.yaw),n=Math.sin(s.yaw);let m=-3;
  for(const [x,j,z] of LOWP){const X=Math.floor(s.x+x*c+z*n),Z=Math.floor(s.z-x*n+z*c);let h;if(G.built(X,Z)){h=Math.floor(s.y+j+0.5);while(h>0&&!G.isSolid(G.getBlock(X,h,Z)))h--;}else h=G.topAt(X,Z).h;m=Math.max(m,h+1-j);}
  return Math.min(s.y,m+0.02);
}
function settle(s,dt){ // nobody aboard
  const t=performance.now();if(!(s.bedAt>t-4000)){const far=Math.hypot(s.x-P.x,s.z-P.z)>200;s.bedAt=t+(far?60000:0);s.bed=bedUnder(s);}
  if(s.y>s.bed+0.01){s.y=Math.max(s.bed,s.y-2.4*dt);if(s.y===s.bed&&Math.hypot(s.x-P.x,s.z-P.z)<60)shudder(1.5);}
  else if(G.built(Math.floor(s.x),Math.floor(s.z))&&Math.abs(rd(s.n,7)/32-s.y)>0.25)wr(s.n,7,s.y*32);
}

// ---- torpedoes: from the bag onto the rack or into a tube, from the rack into a tube, and out ----
const RACKN=3,RACKMAX=6,TV=20,TLIFE=34, // seconds until one that has met nothing goes off by itself
  TORPS=[],NOISES=[],POPS=[];let job=null,torpN=Math.floor(Math.random()*1e6);
const holds=t=>{const h=G.held();return !!h&&h.t===t;},loaded=(s,i)=>!!(s.load>>i&1),canLoad=(s,i)=>!loaded(s,i)&&!s.tubes[i].to&&!(s.tubes[i].w>0)&&!inTube(s,i);
function startJob(s,k,i,need){
  if(job){job=null;G.toast('Stopped');return;}if(awash(s,2)){G.toast('The torpedo room is full of water: no loading');return;}
  job={n:s.n,k,i,need,t:0,x:me.x,z:me.z,c:0};SND.noise({f:900,q:2,dur:0.12,vol:0.2});
}
function rackUse(s){
  if(job||holds(TORP)){if(!job&&s.torp>=RACKN){G.toast('The rack is full');return;}startJob(s,3,0,4);return;}
  if(!s.torp){G.toast('Hold a torpedo and click to put it on the rack');return;}if(awash(s,2)){G.toast('The torpedo room is full of water: no loading');return;}
  const i=[0,1,2].find(i=>canLoad(s,i));if(i===undefined){G.toast('No tube is free');return;}if(ASK.size)return;ask(s,{k:4,i,a:0});
}
function tubeUse(s,i){
  if(job){startJob(s);return;}if(loaded(s,i)){takeOut(s,i);return;}
  if(holds(TORP)&&canLoad(s,i))startJob(s,4,i,8);else askTube(s,i);
}
function takeOut(s,i){if(ASK.size)return;if(G.room(TORP)<1){G.toast('You have no room for it');return;}ask(s,{k:9,i});}
function working(dt){ // loading by hand takes its time; whoever walks away or puts the torpedo away stops
  if(!job)return;const s=me&&me.n===job.n&&SUBS.get(me.n);if(!s||me.st||!holds(TORP)||awash(s,2)||Math.hypot(me.x-job.x,me.z-job.z)>1.3){job=null;return;}
  job.t+=dt;if((job.c-=dt)<=0){job.c=0.8;SND.noise({f:1500,q:4,dur:0.05,vol:0.16});SND.tone({f:170,dur:0.1,vol:0.1,type:'triangle',at:0.06});}
  if(job.t<job.need)return;const q={k:job.k,i:job.i,a:1,paid:G.survival};job=null;G.useHeld();ask(s,q);
}
const clank=()=>{SND.tone({f:120,dur:0.25,vol:0.3,type:'triangle',slide:0.6});SND.noise({f:1100,q:1.5,dur:0.12,vol:0.25});};
const BANGS=[];                       // where torpedoes have just gone off, and whose they were
// the running ones. The computer of whoever fired one works it out and says twice a second where it is; the others draw it
function fire(s){
  if(match&&!match.live)return;
  if(!power(s)){G.toast('No power');return;}
  if(awash(s,0)||sunk(s)){G.toast('The weapons station is dark');return;}if([...ASK.values()].some(q=>q.k===5)||me.fireT>performance.now())return;me.fireT=performance.now()+400;
  if(TORPS.filter(t=>t.mine).length>2){G.toast('Three torpedoes are running already');return;}
  const i=[0,1,2].find(i=>loaded(s,i));if(i===undefined){G.toast('No torpedo in the tubes');SND.tone({f:120,dur:0.12,vol:0.2,type:'square',filter:500});return;}ask(s,{k:5,i});
}
const tellTorp=(t,i)=>{const q=v=>Math.round(v*100)/100,m={t:'subtorp',b:t.n,k:t.k,x:q(t.x),y:q(t.y),z:q(t.z),a:q(t.a),p:q(t.p)};if(i!==undefined)m.i=i;G.NET.event(m);t.tell=0.5;};
function away(s,i){ // the noise of the shot is heard far away, as loud as a boat at full speed
  if(i!==undefined&&s.shot)s.shot[i]=1.4;const [x,y,z]=toWorld(s,-4.2,2.5,TUBES[i||0]),d=Math.hypot(x-P.x,y-P.y,z-P.z);NOISES.push({x,z,t:performance.now()});if(NOISES.length>20)NOISES.shift();
  if(d<70){const v=1/(1+d*0.05);SND.noise({f:500,q:0.5,dur:1.1,vol:0.55*v,type:'lowpass',sweep:0.4});SND.tone({f:75,dur:0.6,vol:0.5*v,slide:0.5});G.sound.bubbles(18,0.09*v,0.1);if(d<20)G.shake(0.25);}
}
const depthAt=y=>Math.max(0,Math.round(TOP-y+2.4)); // the depth on the screens for a height in the sea: the same number as that of a boat means its middle
function launch(s,i){ // the push of the tube takes it clear of the hull; it looks ahead like the boat from the first moment on
  const [x,y,z]=toWorld(s,-4.2,2.5,TUBES[i]),t={id:G.MYID,mine:true,n:s.n,k:++torpN,x,y,z,a:s.yaw,p:0,dx:s.vx-Math.cos(s.yaw)*4.5,dz:s.vz+Math.sin(s.yaw)*4.5,t:0,arm:false,chk:0,rise:0,riseT:-1e9};TORPS.push(t);away(s,i);tellTorp(t,i);
}
const steered=()=>{for(let i=TORPS.length-1;i>=0;i--)if(TORPS[i].mine)return TORPS[i];return null;};
const HITY=5, // a torpedo that passes over or under the hull counts as a hit up to so many blocks away
  inBoat=(s,x,y,z)=>{const l=toLocal(s,x,y,z);return Math.abs(l[0])<3.8&&l[1]>-1.2-HITY&&l[1]<5.2+HITY&&l[2]>-13.3&&l[2]<18.2?l:null;};
function runTorp(t,dt){ // true: it is over. Nothing steers it but the hand of whoever fired it: left alone it keeps its course and its depth to the end
  t.t+=dt;const src=SUBS.get(t.n);if(!t.arm&&(!src||Math.hypot(t.x-src.x,t.z-src.z)>26))t.arm=true;if(t.t>TLIFE){pop(t);return true;}
  if((t.chk-=dt)<=0){t.chk=0.12;
    if(t.t>0.6){for(const m of G.swimmers(300))if(m.kind!=='fish'&&m.kind!=='tuna'&&Math.hypot(m.x-t.x,m.y+0.4-t.y,m.z-t.z)<1.8){pop(t);return true;}
      for(const r of G.REM.values())if(r.active&&!r.dead&&r.dim===0&&!r.j&&Math.hypot(r.x-t.x,r.y+0.8-t.y,r.z-t.z)<1.6){pop(t);return true;}}}
  t.p=lane(t.p,(performance.now()-t.riseT<150?t.rise:0)*0.6,5*dt);
  const v=TV*Math.min(1,0.45+t.t*0.5),c=Math.cos(t.p),n=Math.ceil(v*dt/0.5)||1,e=Math.exp(-1.5*t.t);
  for(let i=0;i<n;i++){
    const q=dt/n;t.x+=(-Math.sin(t.a)*c*v+t.dx*e)*q;t.z+=(-Math.cos(t.a)*c*v+t.dz*e)*q;t.y=Math.min(WL-0.7,t.y+Math.sin(t.p)*v*q);
    for(const s of SUBS.values()){if(Math.abs(s.x-t.x)>22||Math.abs(s.z-t.z)>22||s.n===t.n&&!t.arm)continue;const l=inBoat(s,t.x,t.y,t.z);if(l){t.y=s.y+clamp(l[1],-1,5);pop(t);if(!awash(s,section(l[2]))||!(s.dmg>>section(l[2])*2&3))ask(s,{k:6,i:section(l[2])*2+(l[0]>0?0:1)});return true;}}
    const X=Math.floor(t.x),Y=Math.floor(t.y),Z=Math.floor(t.z);if(G.built(X,Z)?G.isSolid(G.getBlock(X,Y,Z)):Y<=G.topAt(X,Z).h||rockAt(X,Z,Y,Y)){pop(t);return true;}
  }
  if((t.tell-=dt)<=0)tellTorp(t);return false;
}
function pop(t){const q=v=>Math.round(v*10)/10;G.NET.event({t:'subbang',k:t.k,x:q(t.x),y:q(t.y),z:q(t.z)});bang(t.x,t.y,t.z);}
function bang(x,y,z){ // hurts who swims there, no block is ever harmed
  if(!(me&&inside()))G.blast(x,y,z,3);const d=Math.hypot(x-P.x,y-P.y,z-P.z);if(d>120)return;if(d<45){G.flash(0.35/(1+d*0.08));G.shake(0.9/(1+d*0.06));}G.sound.bubbles(20,0.1/(1+d*0.05),0.3);
  for(let i=0;i<9;i++)G.splash(Math.floor(x+(Math.random()-0.5)*4),Math.floor(Math.min(G.SEA,y+(Math.random()-0.5)*4)),Math.floor(z+(Math.random()-0.5)*4));
  if(POPS.length<4){const m=new THREE.Mesh(popGeo||(popGeo=new THREE.SphereGeometry(1,10,7)),new THREE.MeshBasicMaterial({color:0xffd890,transparent:true,opacity:0.8,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.position.set(x,y,z);G.scene.add(m);POPS.push({m,t:0});}
}
let popGeo=null,torpGeo=null,trailT=0;
function torpBox(M){ // nearly three blocks long, the nose at the front
  M.box(-0.32,-0.19,-0.95,0.32,0.19,1,'steel');M.box(-0.19,-0.32,-0.95,0.19,0.32,1,'steel');M.box(-0.32,-0.19,-1.2,0.32,0.19,-0.95,'red');M.box(-0.19,-0.32,-1.2,0.19,0.32,-0.95,'red');M.box(-0.18,-0.2,-1.4,0.18,0.2,-1.2,'red');
  M.box(-0.34,-0.21,-0.3,0.34,0.21,-0.1,'brass');M.box(-0.21,-0.34,-0.3,0.21,0.34,-0.1,'brass');M.box(-0.15,-0.19,1,0.15,0.19,1.25,'dark');M.box(-0.04,-0.32,1.15,0.04,0.32,1.4,'brass');M.box(-0.32,-0.04,1.15,0.32,0.04,1.4,'brass');
}
function moveTorps(dt){
  for(let i=TORPS.length-1;i>=0;i--){
    const t=TORPS[i];let end=false;
    if(t.mine)end=runTorp(t,Math.min(dt,0.1));
    else{ // as its owner said last, a little further on
      const src=SUBS.get(t.n);if(!t.arm&&(!src||Math.hypot(t.x-src.x,t.z-src.z)>26))t.arm=true;const c=Math.cos(t.q.p),v=TV*dt,k=ease(4,dt);t.q.x-=Math.sin(t.q.a)*c*v;t.q.z-=Math.cos(t.q.a)*c*v;t.q.y=Math.min(WL-0.7,t.q.y+Math.sin(t.q.p)*v);
      t.x+=-Math.sin(t.q.a)*c*v+(t.q.x-t.x)*k;t.z+=-Math.cos(t.q.a)*c*v+(t.q.z-t.z)*k;t.y+=Math.sin(t.q.p)*v+(t.q.y-t.y)*k;t.a+=angDiff(t.q.a,t.a)*k;t.p+=(t.q.p-t.p)*k;end=performance.now()-t.at>4000;
    }
    if(end){if(t.m)G.scene.remove(t.m);TORPS.splice(i,1);}
  }
  for(const s of SUBS.values())if(s.shot)for(let i=0;i<3;i++)if(s.shot[i]>0)s.shot[i]-=dt;
}
function drawTorps(dt){
  const puff=(trailT-=dt)<=0;if(puff)trailT=0.14;
  for(const t of TORPS){const near=G.DIM===0&&Math.hypot(t.x-P.x,t.z-P.z)<Math.max(70,G.viewR);if(!near){if(t.m)t.m.visible=false;continue;}
    if(!t.m){materials();if(!torpGeo)torpGeo=part(()=>1,MATS.out,torpBox);t.m=torpGeo.clone();t.m.rotation.order='YXZ';G.scene.add(t.m);}
    t.m.visible=true;t.m.position.set(t.x,t.y,t.z);t.m.rotation.set(t.p,t.a,t.m.rotation.z+dt*3);if(puff&&Math.hypot(t.x-P.x,t.z-P.z)<45)G.splash(Math.floor(t.x+Math.sin(t.a)*1.6),Math.floor(t.y),Math.floor(t.z+Math.cos(t.a)*1.6));}
  for(let i=POPS.length-1;i>=0;i--){const q=POPS[i];q.t+=dt/0.55;if(q.t>=1){G.scene.remove(q.m);q.m.material.dispose();POPS.splice(i,1);continue;}q.m.scale.setScalar(0.6+5*Math.sqrt(q.t));q.m.material.opacity=0.8*(1-q.t);}
}
let warnT=0;
function warned(s,dt){ // a torpedo comes nearer: beeps, faster and faster
  let d=110;for(const t of TORPS){if(t.n===s.n&&!t.arm)continue;const dx=s.x-t.x,dz=s.z-t.z,q=Math.hypot(dx,dz,s.y+2-t.y);if(q>=d||(-Math.sin(t.a)*dx-Math.cos(t.a)*dz)<0.2*q)continue;d=q;if(!t.told){t.told=true;G.toast('Torpedo! It is coming at us');}}
  if(d>=110){warnT=0;return;}if((warnT-=dt)<=0){warnT=0.1+0.8*d/110;SND.tone({f:1180,dur:0.07,vol:0.2,type:'square',filter:2600});}
}
// ---- the weapons station: a map of the sea around, north at the top, and beside it what lies ahead of the torpedo, seen from the side ----
// How well another boat can be made out depends on how far away it is: RING[0] sharp and with the name of its pilot, RING[1] sharp, RING[2] thin and
// blurred, RING[3] a blur that could as well be a whale. Beyond that, up to WR, only sound tells of it. Torpedoes show inside of RING[1].
const RING=[200,600,900,1200],WR=1600,loud=s=>clamp((Math.hypot(s.vx,s.vz)/SPEED-0.2)/0.8,0,1),tier=d=>{let i=0;while(i<4&&d>=RING[i])i++;return i;};
const WW=360,WH=192,MAPW=204,WSCR=[2.37,2.52,-5.1,2.1,1.12],MC=128,MR=120; // dots of the screen, how wide the map on it is; where it hangs; squares of a layer of the ground, two to four dots each
const WCOL=['#140a08','#261610','#3a2215','#53341c','#6e4826','#946a3a'].map(hex);
const MORDER=[...Array(MC*MR).keys()].sort((a,b)=>Math.hypot(a%MC-MC/2,(a/MC|0)-MR/2)-Math.hypot(b%MC-MC/2,(b/MC|0)-MR/2)); // from the middle outwards, like the echo comes back
function hears(s){ // [x, z, how loud, how well it is seen (4: not at all), the boat]; a boat that hides is not among them, a shot has no boat
  const l=[],t=performance.now();for(const q of SUBS.values()){if(q===s)continue;const d=Math.hypot(q.x-s.x,q.z-s.z),v=loud(q),k=tier(d);if(d<WR&&(v>0||k<4&&!hides(q)))l.push([q.x,q.z,v,k,q]);}
  for(const q of NOISES){const d=Math.hypot(q.x-s.x,q.z-s.z);if(t-q.t<3000&&d<WR&&d>12)l.push([q.x,q.z,1-(t-q.t)/3000,4]);}return l;
}
// v.f: what stays in the middle, 0 my boat, 1 my torpedo, 2 the place v.x, v.z where the hand has moved it to. v.l: how far one sees, 0 near to 4 far.
// v.sx, v.sz and v.sl are what the picture shows: they glide after it
function mapMid(s){
  const v=s.wv||(s.wv={l:2,f:0}),t=v.f===1?steered():null,now=performance.now();
  if(v.f===1&&!t){if(now-(v.t||0)>2500)v.f=0;}else if(v.f===1){v.x=t.x;v.z=t.z;v.t=now;} // it is over: a moment longer at that place
  if(v.f===0){v.x=s.x;v.z=s.z;}return [v.x,v.z];
}
function mapGlide(s,dt){
  const [x,z]=mapMid(s),v=s.wv;if(v.sx===undefined||Math.hypot(x-v.sx,z-v.sz)>2*WR){v.sx=x;v.sz=z;v.sl=v.l;}
  const a=ease(v.f===2?22:9,dt),b=ease(10,dt);v.sx+=(x-v.sx)*a;v.sz+=(z-v.sz)*a;v.sl+=(v.l-v.sl)*b;if(Math.abs(v.l-v.sl)<0.002)v.sl=v.l;
}
function mapZoom(s,d){mapMid(s);s.wv.l=clamp(s.wv.l+d,0,ZOOM.length-1);}
function mapClick(s){const v=s.wv;v.f=steered()&&v.f!==1?1:0;SND.tone({f:1500,dur:0.05,vol:0.1,type:'square',filter:2600});}
// The ground comes in layers, one for each scale of the chart. The coarsest is always there and lies under the one that fits,
// so there is never a hole while the finer one is still being worked out. A layer is larger than the picture and only moves on when its rim comes near.
function layer(v,l){
  const b=ZOOM[l],L=v.L[l]||(v.L[l]={l,b,left:0,i:0,rev:0}),x=v.sx/b-MC/2,z=v.sz/b-MR/2;
  if(L.ox===undefined||Math.abs(x-L.ox)>10||Math.abs(z-L.oz)>10){Object.assign(L,{ox:Math.floor(x),oz:Math.floor(z),left:MORDER.length,i:0,tiles:[]});L.tx=L.ox>>5;L.tz=L.oz>>5;for(let q=0;q<5;q++)for(let p=0;p<5;p++)L.tiles.push(page(l,L.tx+p,L.tz+q));}
  return L;
}
function layerFill(L,ms){ // about a millisecond in every picture; the pages are those of the chart
  const t=performance.now(),b=L.b;let n=0,k=0;
  while(L.left>0){
    L.left--;const o=MORDER[L.i];L.i=(L.i+1)%MORDER.length;const ix=L.ox+o%MC,iz=L.oz+(o/MC|0),p=L.tiles[(ix>>5)-L.tx+((iz>>5)-L.tz)*5],q=(iz&31)*32+(ix&31);
    if(p[q]<0){const X=Math.floor((ix+0.5)*b),Z=Math.floor((iz+0.5)*b),h=G.topAt(X,Z);p[q]=(h.cap?1000:standing(X,Z,h.h))-G.low;n++;}
    if((++k&(n?7:255))===0&&performance.now()-t>ms)break;
  }
  if(n)L.rev++;
}
const mapLevel=v=>Math.min(ZOOM.length-1,Math.ceil(v.sl-0.01));
function mapFill(s){
  if(s.wv===undefined||s.wv.sx===undefined)mapGlide(s,0);const v=s.wv;v.L=v.L||[];const l=mapLevel(v),A=layer(v,l),B_=layer(v,ZOOM.length-1);
  layerFill(A,A===B_?1.3:0.8);if(A!==B_)layerFill(B_,0.6);
}
function paintLayer(s,L,deep){ // bright is what stands higher than the torpedo runs, or than my own keel; what is not known yet stays clear
  const v=s.wv,b=L.b,now=performance.now();if(b<=8&&!(now-L.lt<700)){L.lt=now;L.lumps=lumps(v.sx,v.sz,b*90,s);L.lk=L.lumps.map(q=>Math.round(q.x)+Math.round(q.z)).join();}
  const at=[L.ox,L.oz].join(),key=[at,L.rev,deep,L.lk].join();if(L.key===key||L.cv&&L.at===at&&now-L.pt<70)return L.cv;L.key=key;L.at=at;L.pt=now;
  if(!L.cv){L.cv=document.createElement('canvas');L.cv.width=MC;L.cv.height=MR;L.g=L.cv.getContext('2d');L.img=L.g.createImageData(MC,MR);L.c=new Uint8Array(MC*MR);}
  const c=L.c,d=L.img.data;
  for(let y=0,i=0;y<MR;y++)for(let x=0;x<MC;x++,i++){const ix=L.ox+x,iz=L.oz+y,h=L.tiles[(ix>>5)-L.tx+((iz>>5)-L.tz)*5][(iz&31)*32+(ix&31)],u=deep-(h+G.low);c[i]=h<0?0:h>=1000||u<=0?5:u<6?4:u<16?3:u<34?2:1;}
  for(const P of L.lumps||[]){const r=Math.ceil(20/b),X=Math.floor(P.x/b)-L.ox,Z=Math.floor(P.z/b)-L.oz;for(let y=Math.max(0,Z-r);y<=Math.min(MR-1,Z+r);y++)for(let x=Math.max(0,X-r);x<=Math.min(MC-1,X+r);x++){const i=y*MC+x;if(c[i]>0&&c[i]<4&&inLump(P,Math.floor((L.ox+x+0.5)*b),Math.floor((L.oz+y+0.5)*b)))c[i]++;}}
  for(let i=0;i<c.length;i++){const q=WCOL[c[i]];d[i*4]=q[0];d[i*4+1]=q[1];d[i*4+2]=q[2];d[i*4+3]=c[i]?255:0;}
  L.g.putImageData(L.img,0,0);return L.cv;
}
function hullFrom(g,x,y,yaw,L,col,dark){ // a submarine from above, L dots long
  g.save();g.translate(x,y);g.rotate(-yaw);g.scale(L/31,L/31);g.fillStyle=col;g.strokeStyle='#140a08';g.lineWidth=62/L;g.beginPath();g.moveTo(-1,-13.5);g.lineTo(1,-13.5);g.lineTo(3.4,-10);g.lineTo(3.5,8);g.lineTo(1.2,17);g.lineTo(-1.2,17);g.lineTo(-3.5,8);g.lineTo(-3.4,-10);g.closePath();g.stroke();g.fill();
  g.fillRect(-6,-9,12,2.4);g.fillRect(-4.4,14.6,8.8,2.4);if(dark){g.fillStyle=dark;g.fillRect(-1.5,-1.5,3,5.5);}g.restore();
}
function blur(g,x,y,yaw,L,W,rgb,a){ // the same boat, badly seen
  g.save();g.translate(x,y);g.rotate(-yaw);g.scale(W/2,L/2);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba('+rgb+','+a+')');q.addColorStop(0.45,'rgba('+rgb+','+a*0.55+')');q.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();
}
const label=(g,t,x,y,k,c)=>{t=String(t);g.fillStyle='rgba(20,10,8,0.75)';g.fillRect(x-1,y-1,t.length*4*k-k+2,5*k+2);write(g,t,x,y,k,c);};
// Both chart and weapons screens use their existing world-to-pixel transforms.
function zoneRing(g,X,Y,b,w,h){
  g.save();g.beginPath();g.rect(4,4,w-8,h-8);g.clip();
  const x=X(0),z=Y(0),r=match.radius/b;
  for(const [d,c] of [[972,'#77ddd7'],[match.radius,'#ff9f26']]){
    g.beginPath();g.arc(x,z,d/b,0,TAU);g.strokeStyle='#362118';g.lineWidth=3;g.stroke();
    g.strokeStyle=c;g.lineWidth=1.5;g.stroke();
  }
  const t='HOT ZONE'+(match.label?' '+match.label:''),l=t.length*4+6,a=clamp(Math.round(x-l/2),6,w-l-6),y=clamp(Math.round(z-r-12),6,h-28);
  g.fillStyle='#291913';g.fillRect(a,y,l,10);write(g,t,a+3,y+2,1,'#ffbd54');g.restore();
}
function drawMap(g,s,m,T){
  const v=s.wv,now=performance.now(),k=2**v.sl,mx=v.sx,mz=v.sz,CX_=MAPW/2,CY=WH/2,X=x=>CX_+(x-mx)/k,Y=z=>CY+(z-mz)/k;
  g.save();g.beginPath();g.rect(0,0,MAPW,WH);g.clip();g.fillStyle='#261610';g.fillRect(0,0,MAPW,WH);g.imageSmoothingEnabled=true;
  {const l=mapLevel(v),deep=Math.floor(T?T.y:s.y-1),put_=(L,cv)=>{if(cv)g.drawImage(cv,X(L.ox*L.b),Y(L.oz*L.b),MC*L.b/k,MR*L.b/k);},far=v.L[ZOOM.length-1],A=v.L[l];if(A!==far)put_(far,paintLayer(s,far,deep));if(A.left>0)for(let i=ZOOM.length-2;i>=0;i--)if(i!==l&&v.L[i])put_(v.L[i],v.L[i].cv);put_(A,paintLayer(s,A,deep));}
  if(match)zoneRing(g,X,Y,k,MAPW,WH);
  const px=X(s.x),py=Y(s.z);g.lineWidth=1;
  [...RING,WR].forEach((r,i)=>{g.strokeStyle=i===4?'#8a5a2c':'rgba(232,180,104,'+(0.5-i*0.08)+')';g.beginPath();g.arc(px,py,r/k,0,TAU);g.stroke();const a=r/k*0.707;if(r/k>14)label(g,r,Math.round(px+a)-5,Math.round(py-a)-2,1,'#b0804a');});
  const vec=(x,y,vx,vz,c)=>{const n=Math.hypot(vx,vz);if(n<0.8)return;for(let i=1;i<=10;i++){g.fillStyle=c;const q=i===10?2:1;g.fillRect(Math.round(x+vx*i/k-q/2),Math.round(y+vz*i/k-q/2),q,q);}}; // a dot for every second to come
  const all=hears(s);
  for(const [x,z,l] of all)if(l>0){const M=12+36*l,q=X(x),r=Y(z);for(let u=(now*0.02)%9;u<M;u+=9){g.strokeStyle='rgba(130,230,255,'+(0.25+0.7*l)*(1-u/M)+')';g.beginPath();g.arc(q,r,u+1,0,TAU);g.stroke();}} // the waves run outward
  vec(px,py,s.vx,s.vz,'#ffe0a0');hullFrom(g,px,py,s.yaw,Math.max(16,31/k),'#ffe0a0','#5a4020');
  for(const [x,z,l,t,q] of all){
    if(!q||t>3||hides(q)&&!l)continue;const a=X(x),c=Y(z);if(a<-20||c<-20||a>MAPW+20||c>WH+20)continue;const L=31/k;
    if(t===3){const w=Math.sin(now*0.0004+q.n)*4,u=Math.cos(now*0.0003+q.n*2)*4;blur(g,a+w,c+u,q.yaw,Math.max(17,L),Math.max(11,L*0.55),'214,170,120',0.5);continue;}
    if(t===2){blur(g,a,c,q.yaw,Math.max(17,L*1.1),Math.max(5,L*0.24),'255,190,120',0.85);label(g,Math.round(depthOf(q)/20)*20+'?',Math.round(a)+9,Math.round(c)-2,1,'#c89a60');continue;}
    const e=Math.max(t?14:18,L);vec(a,c,q.vx,q.vz,'#ffb070');hullFrom(g,a,c,q.yaw,e,t?'#ffa050':'#ffb468',t?null:'#5a2408');
    const o=Math.round(a+e*0.3+5);label(g,depthOf(q),o>MAPW-20?Math.round(a-e*0.3-24):o,Math.round(c)-5,2,'#ffe9a8');
    if(!t){const w=crew(q).find(r=>r.j.st===1);if(w){const n=w.name.toUpperCase().slice(0,12);label(g,n,clamp(Math.round(a-n.length*2),1,MAPW-n.length*4),Math.round(c+e*0.5+5),1,'#ffd0a0');}}
  }
  for(const t of TORPS){if(Math.hypot(t.x-s.x,t.z-s.z)>RING[1])continue;const a=X(t.x),c=Y(t.z),me_=t.n===s.n;if(t===T)vec(a,c,-Math.sin(t.a)*TV,-Math.cos(t.a)*TV,'#7cff8a');else if(!me_&&(now/160|0)%2)continue;
    g.save();g.translate(a,c);g.rotate(-t.a);g.fillStyle=t===T?'#7cff8a':me_?'#3fae58':'#ff3a2a';g.beginPath();g.moveTo(0,-5);g.lineTo(2.6,4);g.lineTo(-2.6,4);g.fill();g.restore();}
  label(g,'N',CX_-1,2,1,'#ffb84a');label(g,v.f===1?'TORPEDO':v.f===2?'MOVED BY HAND':'MY BOAT',2,2,1,'#b0804a');g.fillStyle='#e8b468';const n=[20,50,100,200,500].find(q=>q/k>24)||500,w=Math.round(n/k);g.fillRect(MAPW-5-w,WH-5,w,1);g.fillRect(MAPW-5-w,WH-7,1,3);g.fillRect(MAPW-6,WH-7,1,3);label(g,n+'M',Math.round(MAPW-5-w/2)-7,WH-13,1,'#e8b468');
  g.restore();
}
// what the torpedo sees: from the side, itself always in the middle of the left edge. Without one: what one fired now would see
const SEES=3,bowOf=s=>{const q=toWorld(s,0,2.5,-13);return {x:q[0],y:q[1],z:q[2],a:s.yaw};};
function drawSees(g,s,T,x0,y0,w,h){
  const o=T||bowOf(s),A=s.wa||(s.wa={d:[],i:0,half:50}),now=performance.now(),fx=-Math.sin(o.a),fz=-Math.cos(o.a),L=x0+22,cy=y0+(h>>1),R=AHN*SEES;
  if(!(now-A.lt<400)){A.lt=now;A.lumps=lumps(o.x,o.z,R,s);}
  const l=[];let need=0;for(const q of SUBS.values()){if(!T&&q===s||T&&q===s&&!T.arm||hides(q))continue;const dx=q.x-o.x,dz=q.z-o.z,f=dx*fx+dz*fz,e=-dx*fz+dz*fx;if(f<-8||f>R+16||Math.abs(e)>Math.max(14,f*0.5))continue;const r=q.yaw-o.a,c=Math.abs(Math.cos(r)),n=Math.abs(Math.sin(r));l.push([f,e,q,(31*c+7*n)/2,(31*n+7*c)/2]);need=Math.max(need,Math.abs(q.y+2.5-o.y)+9);}
  const want=l.length?need<25?25:need<50?50:need<100?100:200:50;if(want>A.half||need<A.half*0.4)A.half=want;
  const k=(h/2)/A.half,Y=y=>clamp(Math.round(cy-(y-o.y)*k),y0,y0+h);g.fillStyle='#1a0e0a';g.fillRect(L,y0,w-22,h);
  const st=A.half>100?100:A.half>50?50:A.half>25?20:10;for(let d=Math.max(0,Math.ceil(depthAt(o.y+A.half)/st)*st);d<=depthAt(o.y-A.half);d+=st){const y=Y(TOP+2.4-d);g.fillStyle='#3a2416';g.fillRect(L,y,w-22,1);if(y>y0+2&&y<y0+h-3)write(g,d,L-3,y-2,1,'#b07a3c',2);}
  for(let i=0;i<AHN;i++){const q=A.d[i];if(!q)continue;const r=4+i*SEES,x=L+i*2;let lo=q[0];if(A.lumps.some(P=>inLump(P,Math.floor(o.x+fx*r),Math.floor(o.z+fz*r))))lo+=4+chance(i>>1,3,1)*2;
    const stop=lo>o.y-0.3||q[1]!==null&&q[1]<=o.y,f=Y(lo); // red: there it would hit rock
    g.fillStyle=stop?'#8a2a1a':'#6a4422';g.fillRect(x,f,2,y0+h-f);g.fillStyle=stop?'#ff6a4a':'#e8b468';if(f<y0+h)g.fillRect(x,f,2,1);
    if(q[1]!==null){const u=Y(q[1]);g.fillStyle=stop?'#8a2a1a':'#4a4a5a';g.fillRect(x,y0,2,u-y0);g.fillStyle=stop?'#ff6a4a':'#a8b0c8';if(u>y0)g.fillRect(x,u-1,2,1);}}
  const sky=Y(WL);if(sky>y0){g.fillStyle='#1c3a4a';g.fillRect(L,y0,w-22,sky-y0);g.fillStyle='#5ab8e8';g.fillRect(L,sky,w-22,1);}
  for(let x=L+9;x<x0+w;x+=4){g.fillStyle='#7cff8a';g.fillRect(x,cy,2,1);g.fillStyle='#2f6a38';for(const e of [-HITY,HITY])g.fillRect(x,Y(o.y+e),1,1);} // straight on, and how much it may miss by
  for(const [f,e,q,a,r] of l){const x1=clamp(L+(f-a)/SEES*2,L,x0+w),x2=clamp(L+(f+a)/SEES*2,L,x0+w),y1=Y(q.y+5),y2=Math.max(y1+3,Y(q.y-1)),on_=Math.abs(e)<r;if(x2-x1<1)continue;g.fillStyle=q===s?'#ffe0a0':on_?'#ff9c50':'#96582c';g.fillRect(x1,y1,x2-x1,y2-y1);const c=clamp(L+f/SEES*2,L,x0+w-3);g.fillRect(c-1,Math.max(y0,y1-3),4,3);
    if(!on_){const u=e<0?-1:1,p=clamp(c+1,L+6,x0+w-8),z=Math.max(y0+4,y1-9);g.fillStyle='#ffe9a8';for(let i=0;i<4;i++)g.fillRect(p+u*i-(u<0?1:0),z-(3-i),1,(3-i)*2+1);}} // it lies to that side
  g.fillStyle=T?'#7cff8a':'#ffe0a0';g.fillRect(L-1,cy-1,7,3);g.fillRect(L+6,cy,2,1);
}
function drawWeapons(g,w,h,s){
  const T=steered(),x=MAPW+6,m=s.m.scr.weap;if(!me||me.st!==17||!s.wv||s.wv.sx===undefined||!s.wv.L||!s.wv.L[mapLevel(s.wv)]){mapGlide(s,0.09);look(s,T,16);}back(g,w,h,'#140a08');drawMap(g,s,m,T);g.fillStyle='#8a5a2c';g.fillRect(MAPW,0,2,h);
  write(g,T?'THE TORPEDO SEES':'AHEAD OF THE BOW',x,3,1,T?'#7cff8a':'#c08a4a');drawSees(g,s,T,x,11,w-x-1,108);
  const o=T||{y:s.y+2.5,a:s.yaw},c=T?'#7cff8a':'#8a6a48',H=String(headOf({yaw:o.a})).padStart(3,'0'),pair=(a,b,p,q)=>{write(g,a,p,q+4,1,'#c08a4a');write(g,b,p+27,q,2,c);};
  pair('DEPTH',depthAt(o.y),x,125);pair('COURSE',H,x+80,125);if(T){pair('AWAY',Math.round(Math.hypot(T.x-s.x,T.z-s.z))+'M',x,139);pair('LEFT',Math.max(0,Math.ceil(TLIFE-T.t))+' S',x+80,139);}else write(g,s.load?'READY TO FIRE':'NO TORPEDO IN THE TUBES',x,142,1,s.load?'#ffe9a8':'#8a6a48');
  for(let i=0;i<3;i++){g.fillStyle=loaded(s,i)?'#e0402c':inTube(s,i)||s.tubes[i].to?'#3a78ff':'#3a2a1c';g.fillRect(x+i*18,157,15,14);write(g,i+1,x+5+i*18,159,2,loaded(s,i)?'#ffffff':'#8a6a48');}
  write(g,'ON THE RACK',x+62,157,1,'#c08a4a');write(g,s.torp,x+110,157,2,'#ffb84a');const nz=loud(s);write(g,'NOISE',x,180,1,'#c08a4a');g.fillStyle='#3a2a1c';g.fillRect(x+24,180,100,5);g.fillStyle=nz>0.6?'#ff5a3c':'#7ad0e8';g.fillRect(x+24,180,Math.round(100*nz),5);
}
function look(s,t,n){mapFill(s);const q=t||bowOf(s);profile(s.wa||(s.wa={d:[],i:0,half:50}),q.x,q.z,q.a,Math.floor(q.y),4,SEES,n);}
function weaponKeys(s,dt){
  const k=G.keys,f=!G.busy&&(k.Space||touch.fire);if(f&&!me.fk)fire(s);me.fk=f;touch.fire=false;
  const j=q=>G.busy?0:q,x=j(clamp((k.KeyA?1:0)-(k.KeyD?1:0)-G.joyX,-1,1)),y=j(clamp((k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY,-1,1)),t=steered(),hand=Math.abs(G.joyX)+Math.abs(G.joyY)>0;
  if(t){if(Math.abs(x)>0.2&&(!hand||Math.abs(x)>0.4*Math.abs(y)))t.a+=x*1.1*dt;if(Math.abs(y)>0.25&&(!hand||Math.abs(y)>0.4*Math.abs(x))){t.rise=y;t.riseT=performance.now();}} // only as long as somebody steers
  mapMid(s);const v=s.wv,b=2**v.sl||1,px=-angDiff(G.yaw,s.yaw-Math.PI/2)*57*3,py=-(G.pitch+0.03)*57*3;G.setYaw(s.yaw-Math.PI/2,-0.03); // the eyes stay on the screen: the mouse moves the map
  const z=(k.Equal||k.NumpadAdd?-1:0)+(k.Minus||k.NumpadSubtract?1:0);if(z&&!G.busy)mapZoom(s,z*2.2*dt);
  let mx=px,my=py;if(!G.busy){mx+=((k.ArrowRight?1:0)-(k.ArrowLeft?1:0))*110*dt;my+=((k.ArrowDown?1:0)-(k.ArrowUp?1:0))*110*dt;}
  if(Math.hypot(mx,my)>0.02){mapMid(s);v.fx=(v.f===2?0:v.fx||0)+mx;v.fy=(v.f===2?0:v.fy||0)+my;if(v.f===2||Math.hypot(v.fx,v.fy)>6){const u=v.f===2?[mx,my]:[v.fx,v.fy];v.f=2;v.fx=v.fy=0;v.x=clamp(v.x+u[0]*b,s.x-WR,s.x+WR);v.z=clamp(v.z+u[1]*b,s.z-WR,s.z+WR);}}else if(v.f!==2){v.fx=(v.fx||0)*0.9;v.fy=(v.fy||0)*0.9;} // a hand that only trembles moves nothing
  mapGlide(s,dt);if(awash(s,0))return;look(s,t,8);
  if((me.ear=(me.ear||0)-dt)<=0){let l=0;for(const q of hears(s))l=Math.max(l,q[2]*(1-0.85*Math.sqrt(Math.hypot(q[0]-s.x,q[1]-s.z)/WR)));me.ear=l?0.62-0.36*l:0.3;if(l){SND.tone({f:62+30*l,dur:0.16,vol:0.05+0.2*l,type:'triangle',slide:0.8});SND.noise({f:260,q:0.8,dur:0.16,vol:0.04+0.12*l,type:'lowpass'});}} // the propeller of another boat in the headphones
}
// ---- welding: from outside, about four seconds for a hole ----
let weld=null,weldAt=-1e9,weldT=0,sparkT=0,sparkSay=0;
const holeAt=i=>[i&1?-3.5:3.5,2.5,HOLEZ[i&1][i>>1]];
function weldAim(){
  if(!on||G.DIM!==0||G.dead||!holds(WELD)||me&&inside())return null;const cp=Math.cos(G.pitch);let best=null,bt=4.8;
  for(const s of SUBS.values()){if(!s.dmg||Math.hypot(s.x-P.x,s.z-P.z)>26)continue;const y=G.yaw-s.yaw,o=toLocal(s,P.x,P.y+(me?EYE:G.myEye),P.z),d=[-Math.sin(y)*cp,Math.sin(G.pitch),-Math.cos(y)*cp];
    for(let i=0;i<8;i++)if(s.dmg>>i&1){const [x,h,z]=holeAt(i);if(i&1?o[0]>x:o[0]<x)continue;const t=rayTo([x-0.25,h-0.75,z-0.75,x+0.25,h+0.75,z+0.75],o,d);if(t!==null&&t<bt){bt=t;best={s,i,weld:true,t:'Hold: weld the hole'};}}}
  return best;
}
function spark(s,i){s.spark=[i,performance.now()+450];there2(s,holeAt(i),v=>{SND.noise({f:3600+Math.random()*1800,q:1,dur:0.2,vol:0.14*v});SND.tone({f:110,dur:0.2,vol:0.06*v,type:'sawtooth',filter:900});});}
const there2=(s,p,f)=>{const [x,y,z]=toWorld(s,...p),d=Math.hypot(x-P.x,y-P.y,z-P.z);if(d<30)f(1/(1+d*0.12));};
function weldHold(q){const k=q.s.n*8+q.i;if(!weld||weld.k!==k)weldT=0;weld={s:q.s,i:q.i,k};weldAt=performance.now();} // every picture while one points at the hole
function welding(dt){
  const t=performance.now();if(!weld)return;const {s,i}=weld;if(t-weldAt>200||!G.holding||G.busy||!(s.dmg>>i&1)){weldT=0;weld=null;return;}
  weldT=Math.min(4,weldT+dt);if((sparkT-=dt)<=0){sparkT=0.22;spark(s,i);if(t-sparkSay>900){sparkSay=t;G.NET.event({t:'subspark',b:s.n,i});}}
  if(weldT>=4&&!ASK.size)ask(s,{k:7,i});
}
// ---- what one sees of all that: water in the rooms, holes, shut doors, the torpedoes on the rack ----
const FLOODB=[[-2.49,-11.99,2.49,-3.5],[-2.49,-3.5,2.49,2.5],[-0.49,2.5,2.49,9.5],[-2.49,9.5,2.49,14.99]];
function holeMesh(m,i){ // torn plates outside, a dark patch and a jet of water inside
  const s=i&1?-1:1,[X,Y,Z]=holeAt(i),g=new THREE.Group(),bx=(M,x0,x1,y,z,h,w,t,c)=>M.box(Math.min(x0,x1),y-h/2,z-w/2,Math.max(x0,x1),y+h/2,z+w/2,t,c),tear=[[0,0,0.5,0.9],[0.3,0.08,0.3,0.5],[-0.32,-0.1,0.3,0.55],[0.02,0.02,0.86,0.4]];
  const o=part(outside,MATS.out,M=>{for(const [y,z,h,w] of tear)bx(M,X,X+s*0.015,Y+y,Z+z,h,w,'dark',[0.35,0.35,0.4]);for(const [y,z,h,w] of [[0.3,-0.42,0.22,0.16],[-0.28,0.46,0.2,0.16],[0.48,0.2,0.12,0.3],[-0.5,-0.2,0.12,0.34]])bx(M,X,X+s*0.14,Y+y,Z+z,h,w,'steel',[0.8,0.6,0.5]);});
  if(!MATS.hot)MATS.hot=new THREE.MeshBasicMaterial({color:0xff7a30});for(const [y,z,h,w] of [[0.44,0.1,0.05,0.34],[-0.44,-0.05,0.05,0.36],[0.12,0.46,0.4,0.05],[-0.05,-0.47,0.3,0.05]]){const q=new THREE.Mesh(new THREE.BoxGeometry(0.05,h,w),MATS.hot);q.position.set(X+s*0.02,Y+y,Z+z);o.add(q);} // the edges glow, so that a diver finds it in the dark
  const xi=i===5?-0.5:s*2.5,a=part(lamp0,MATS.in,M=>{for(const [y,z,h,w] of tear)bx(M,xi,xi-s*0.02,Y+0.1+y*0.7,Z+z*0.7,h*0.7,w*0.6,'dark',[0.4,0.45,0.6]);});
  const jet=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.2,0.24),MATS.water);jet.position.set(xi-s*0.42,Y,Z);jet.rotation.z=s*0.4;jet.renderOrder=2;m.outside.add(o);m.inside.add(a,jet);return {o,a,jet};
}
let bubT=0;
function drawDamage(s,m,dt){
  if(!m.gate){
    m.gate=DOORS.map(([z,x])=>{const q=part(lamp0,MATS.in,M=>{M.box(-0.5,0,-0.07,0.5,2,0.07,'steel');for(const e of [-0.09,0.07]){M.box(-0.5,0,e,0.5,0.1,e+0.02,'frame');M.box(-0.5,1.9,e,0.5,2,e+0.02,'frame');M.box(-0.5,0.1,e,-0.42,1.9,e+0.02,'frame');M.box(0.42,0.1,e,0.5,1.9,e+0.02,'frame');}M.pic('wheel',2,[-0.32,0.7,0],[0.32,1.34,0.13]);M.pic('wheel',3,[-0.32,0.7,-0.13],[0.32,1.34,0]);});q.position.set(x,1,z);m.inside.add(q);return q;});
    m.rackT=[];for(let i=0;i<RACKN;i++){const q=i?m.rackT[0].clone():part(()=>0.92,MATS.in,torpBox);q.position.set(2.14,1.4+i*0.84,5.7);m.inside.add(q);m.rackT.push(q);}
    m.flood=[];m.hole=[];
  }
  m.gate.forEach((q,i)=>{const a=s.gateA||(s.gateA=[1,1,1]);a[i]=lane(a[i],s.gates>>i&1?0:1,dt/0.45);q.visible=a[i]<1;q.position.x=DOORS[i][1]+a[i];});
  m.rackT.forEach((q,i)=>{q.visible=i<s.torp;});
  for(let i=0;i<8;i++){const on_=s.dmg>>i&1;if(!on_&&!m.hole[i])continue;const h=m.hole[i]||(m.hole[i]=holeMesh(m,i));h.o.visible=h.a.visible=!!on_;h.jet.visible=!!on_&&s.w[i>>1]<0.45;if(h.jet.visible)h.jet.scale.y=0.8+0.4*Math.random();}
  for(let r=0;r<4;r++){const w=s.w[r];if(!(w>0.004)&&!m.flood[r])continue;let q=m.flood[r];if(!q){const [x0,z0,x1,z1]=FLOODB[r];q=m.flood[r]=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,1,z1-z0),MATS.water);q.position.set((x0+x1)/2,1,(z0+z1)/2);q.renderOrder=2;m.inside.add(q);}q.visible=w>0.004;q.scale.y=Math.max(0.01,2.98*w);q.position.y=1.01+1.49*w;}
  const k=s.spark&&performance.now()<s.spark[1];if(k&&!m.spark){m.spark=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.3,0.3),new THREE.MeshBasicMaterial({color:0xffe8b0,transparent:true,opacity:0.9,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.group.add(m.spark);}
  if(m.spark){m.spark.visible=!!k;if(k){m.spark.position.set(...holeAt(s.spark[0]));m.spark.rotation.set(Math.random()*3,Math.random()*3,0);m.spark.scale.setScalar(0.5+Math.random()*1.3);}}
  if(s.dmg&&(bubT-=dt)<=0){bubT=0.3;if(!(me&&me.n===s.n&&inside())&&Math.hypot(s.x-P.x,s.z-P.z)<45)for(let i=0;i<8;i++)if(s.dmg>>i&1){const h=holeAt(i),p=toWorld(s,h[0]*1.12,h[1]+Math.random(),h[2]);if(p[1]<WL-0.5)G.splash(...p.map(Math.floor));}}
}
function drawHull(g,w,h,s){ // from above, the bow at the top: where the holes are, how high the water stands, which doors are shut
  back(g,w,h,'#0b1218');write(g,'L',15,1,1,'#7a93a8');write(g,'R',40,1,1,'#7a93a8');const bl=(performance.now()/350|0)%2;
  ['BRI','GAL','TUB','REA'].forEach((t,r)=>{
    const y=8+r*12,f=awash(s,r);write(g,t,1,y+3,1,f?'#ff6a4a':'#8fb0c4');g.fillStyle='#8a94a0';g.fillRect(19,y,20,11);g.fillStyle='#1a2630';g.fillRect(21,y+(r?0:2),16,11-(r?0:2));
    const q=Math.round(11*Math.min(1,s.w[r]));if(q){g.fillStyle=f?'#c83a2a':'#2f78d8';g.fillRect(21,y+11-q,16,q);}
    if(r<3){const c=s.gates>>r&1;g.fillStyle='#8a94a0';g.fillRect(19,y+11,20,1);g.fillStyle=c?'#ffb84a':'#1a2630';g.fillRect(26,y+11,6,1);}
    for(const e of [0,1])if(s.dmg>>r*2+e&1){g.fillStyle=bl?'#ff4a2a':'#8a2a1a';g.fillRect(e?14:39,y+2,5,7);g.fillRect(e?19:37,y+4,2,3);}
    write(g,Math.round(Math.min(1,s.w[r])*100),w-1,y+3,1,q?'#7ab8ff':'#3a5a70',2);
  });
}

const GWAY=[0,1,2].map(i=>({t:'Shut the door',f:s=>setGate(s,i,1)}));
const gateText=i=>s=>!(s.gates>>i&1)?'Shut the door':(q=>s.w[q===i?i+1:i]-s.w[q===i?i:i+1]>0.1)(section(me.z)<=i?i:i+1)?'Open the door: there is water behind it':'Open the door';
function farTorp(s,id,m){ // a torpedo of somebody else: where it is, or where it went off
  const i=TORPS.findIndex(t=>!t.mine&&t.id===id&&t.k===m.k),t=TORPS[i],r=G.REM.get(id),now=performance.now();if(!r||!fin(m.k,m.x,m.y,m.z)||Math.abs(m.x)>1.7e7||Math.abs(m.z)>1.7e7||m.y<G.low-4||m.y>400)return;
  if(m.t==='subbang'){if(!t&&!r.j)return;if(t){if(t.m)G.scene.remove(t.m);TORPS.splice(i,1);}BANGS.push({id,x:m.x,z:m.z,t:now});if(BANGS.length>12)BANGS.shift();bang(m.x,m.y,m.z);return;}
  if(!fin(m.a,m.p)||!s)return;const q={x:m.x,y:m.y,z:m.z,a:m.a,p:clamp(m.p,-1,1)};if(t){t.q=q;t.at=now;return;}
  if(!crew(s).some(c=>c.id===id)||TORPS.filter(t=>t.id===id).length>3)return;TORPS.push({id,n:s.n,k:m.k,x:m.x,y:m.y,z:m.z,a:m.a,p:q.p,q,at:now,arm:false});away(s,Number.isInteger(m.i)&&m.i>=0&&m.i<3?m.i:undefined);
}

// ---- aboard: walking, climbing, sitting ----
function board(s,x,y,z){
  me={n:s.n,x,y,z,vx:0,vy:0,vz:0,g:true,st:0,eh:EYE,off:[0,0,0]};P.glide=false;P.rip=null;P.vx=P.vy=P.vz=0;put(s);
}
function glide(f){ // changes the place at once, but the eyes follow softly
  const a=[me.x,me.y+me.eh,me.z],o=me.off;f();me.off=[o[0]+a[0]-me.x,o[1]+a[1]-me.y-me.eh,o[2]+a[2]-me.z];
}
function put(s){const [x,y,z]=toWorld(s,me.x,me.y,me.z);P.x=x;P.y=y;P.z=z;lastP=[x,y,z];}
function leave(vx=0,vy=0,vz=0){
  const s=me&&SUBS.get(me.n);if(s&&s.mine)flush();me=null;lastP=null;touchShow(false);
  if(s){const [a,b]=spin(s,vx,vz);P.vx=a+s.vx;P.vy=vy;P.vz=b+s.vz;if(!crew(s).length){s.vx=s.vy=s.vz=s.yawV=s.thr=s.rud=0;saveSub(s);}}
  P.wind=undefined;G.sendPos(true);
}
function step(l,ax,mv){ // move along one axis and stop at what is in the way
  const w=AW,q=1e-4;me[ax]+=mv;let hit=false;
  for(const b of l){
    if(!(me.x+w>b[0]+q&&me.x-w<b[3]-q&&me.y+PH>b[1]+q&&me.y<b[4]-q&&me.z+w>b[2]+q&&me.z-w<b[5]-q))continue;
    const o={x:me.x,y:me.y,z:me.z};o[ax]-=mv;if(o.x+w>b[0]+q&&o.x-w<b[3]-q&&o.y+PH>b[1]+q&&o.y<b[4]-q&&o.z+w>b[2]+q&&o.z-w<b[5]-q)continue; // was in it before: let out
    if(ax==='y'){if(mv>0){me.y=b[1]-PH-0.001;}else{me.y=b[4];me.g=true;}me.vy=0;continue;}
    if(b[4]-me.y<=0.62&&!me.down&&(me.g0||(me.lad&&me.vy>0))&&!blocked(l,me.x,b[4]+0.002,me.z)){P.lift=(P.lift||0)+b[4]+0.001-me.y;me.y=b[4]+0.001;continue;}
    if(ax==='x')me.x=mv>0?b[0]-w-0.001:b[3]+w+0.001;else me.z=mv>0?b[2]-w-0.001:b[5]+w+0.001;hit=true;
  }
  return hit;
}
let bobP=0,stepD=0;
function camera(s,dt,bob){
  const c=G.camera,o=me.off,f=Math.exp(-9*dt);const T=me.st===7?EYE7:NOWHERE;for(let i=0;i<3;i++)o[i]=T[i]+(o[i]-T[i])*f;me.bend=(me.bend||0)+((me.st===7?1:0)-(me.bend||0))*ease(9,dt);me.eh+=((isTube(me.st)||isBed(me.st)?LOW:EYE)-me.eh)*ease(5,dt);const e=toWorld(s,me.x+o[0],me.y+me.eh+o[1],me.z+o[2]);P.lift=(P.lift||0)*Math.exp(-14*dt);P.low=(P.low||0)+((G.keys.KeyC&&!me.st?0.22:0)-(P.low||0))*Math.min(1,dt*12);
  const sc=scoping();if(sc){G.shakeNow(dt);c.position.set(...lens(sc));c.rotation.set(clamp(G.pitch,-0.5,0.8),G.yaw,0);G.fov(ZF[me.zm||0],dt*2);return;}
  const k=G.shakeNow(dt);c.position.set(e[0]+(Math.random()-0.5)*0.12*k,e[1]-P.lift-P.low+Math.sin(bobP*2)*0.045*bob+(Math.random()-0.5)*0.12*k,e[2]);c.rotation.set(G.pitch+(-Math.PI/2-G.pitch)*me.bend,G.yaw,Math.sin(bobP)*0.009*bob-((s.nod||0)*Math.sin(G.yaw-s.yaw)-(s.lean||0)*Math.cos(G.yaw-s.yaw))*0.7*(1-me.bend));
  if(G.third&&me.st!==7&&me.st!==16){ // from behind, but never through a wall of the boat
    const d=G.third===1?1:-1,cp=Math.cos(G.pitch),y=G.yaw-s.yaw,v=[Math.sin(y)*cp*d,-Math.sin(G.pitch)*d,Math.cos(y)*cp*d],l=solidsOf(s);let t=0.3;
    for(;t<4;t+=0.1){const x=me.x+v[0]*t,q=me.y+me.eh+v[1]*t,z=me.z+v[2]*t;if(l.some(b=>x>b[0]-0.12&&x<b[3]+0.12&&q>b[1]-0.12&&q<b[4]+0.12&&z>b[2]-0.12&&z<b[5]+0.12))break;}
    t=Math.max(0,t-0.15);me.tight=t<0.7;if(me.tight)t=0;const w=toWorld(s,me.x+v[0]*t,me.y+me.eh+v[1]*t,me.z+v[2]*t);c.position.set(...w);if(G.third===2)c.rotation.set(-G.pitch,G.yaw+Math.PI,0);
  }
  G.fov(me.st===7?66:me.st===17?clamp(2*Math.atan(Math.max(0.58,1.08/(c.aspect||1.7))/0.87)*57.3,60,105):72,dt); // the whole screen of the weapons is in the picture
}
const inside=()=>!!me&&(isTube(me.st)?!flooded():inHull(me.x,me.y+0.3,me.z));
function gone(s){ // died, or was taken somewhere else: not aboard any more
  if(s&&G.DIM===0&&!G.dead&&!G.seated&&!(lastP&&Math.hypot(P.x-lastP[0],P.y-lastP[1],P.z-lastP[2])>1.5))return false;
  me=null;lastP=null;touchShow(false);if(s&&!crew(s).length){s.vx=s.vy=s.vz=s.yawV=s.thr=s.rud=0;saveSub(s);}G.sendPos(true);return true;
}
function walk(dt){ // instead of the usual walking, true if it is done
  if(!on||!me)return false;
  const s=SUBS.get(me.n);
  if(gone(s))return false;
  const inn=inside(),k=G.keys;if(P.fly){if((inn||me.st)&&!G.spec)P.fly=false;else{leave();return false;}}
  const dive=under(s);if(flooded()||dive||(inn&&foul(s))){if(!breathe(dt))G.choke(dt);}else G.calm(dt);
  if(isTube(me.st))return crawl(s,dt);
  if(me.tube!==undefined){const u=s.tubes[me.tube];if(Math.hypot(me.x+0.3,me.z-TUBES[me.tube])>2.6||u.to!==1)me.tube=undefined;}
  if(me.st){
    const o=crew(s).find(r=>r.j.st===me.st&&r.id<G.MYID);if(o){standUp();G.toast(o.name+' was quicker');}
    else if((k.ShiftLeft||k.ShiftRight)&&seatT<=0){standUp();}
    else{seatT-=dt;[me.x,me.y,me.z]=SEATS[me.st].p;if(me.st===16){const a=G.yaw-s.yaw;me.x=SCOPE[0]+Math.sin(a)*0.42;me.z=SCOPE[1]+Math.cos(a)*0.42;}else if(isBed(me.st)&&!G.dayOnly&&k.Space&&!G.busy&&seatT<=0){seatT=2;G.sleep();}if(me.st===7)chartKeys(s,dt);if(me.st===17)weaponKeys(s,dt);P.vx=P.vy=P.vz=0;P.onGround=true;put(s);camera(s,dt,0);return true;}
  }
  let mx=0,mz=0;if(!G.busy){mz=(k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY;mx=(k.KeyD?1:0)-(k.KeyA?1:0)+G.joyX;}const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
  if(mouths(s,mz))return crawl(s,dt);
  const y=G.yaw-s.yaw,sneak=!!k.KeyC,run=(k.ShiftLeft||k.ShiftRight||G.sprint)&&!sneak&&(G.food>6||!G.survival),wade=inn?1+3*s.w[section(me.z)]-me.y:0,sp=(run?6.4:sneak?1.4:4.3)*(wade>0.5?Math.max(0.5,1.2-wade*0.45):1),tx=(-Math.sin(y)*mz+Math.cos(y)*mx)*sp,tz=(-Math.cos(y)*mz-Math.sin(y)*mx)*sp;
  const l=solidsOf(s),shaft=Math.abs(me.x)<0.5&&me.z>HATCH.z-0.65&&me.z<HATCH.z+0.5&&me.y<TOW-0.001,rungs=Math.abs(me.x)<0.7&&me.z>4&&me.z<4.6&&me.y>4.4&&me.y<TOW-0.001;
  me.lad=shaft||rungs;
  const b=ease(me.g?16:5,dt);me.vx+=(tx-me.vx)*b;me.vz+=(tz-me.vz)*b;let half=0;
  if(k.Space&&me.g&&!me.lad&&!G.busy){me.vy=8.2;me.g=false;}
  if(mz<=0||(me.g&&me.y<2))me.down=false; // walked in from the deck: down, until W is let go
  me.vy-=24*dt;half=12*dt;if(wade>1.1&&!me.lad){half=0;me.vy=k.Space&&!G.busy?2.6:Math.max(me.vy+18*dt,-1.8);} // it carries
  if(me.lad){half=0;if(me.vy<-2.6)me.vy=-2.6;if((k.Space&&!G.busy)||(me.wall&&mz>0&&!me.down))me.vy=2.8;else if(sneak&&me.vy<0)me.vy=0;}
  const over=s.hatch>0.5&&Math.abs(me.x)<0.62&&Math.abs(me.z-HATCH.z)<0.58; // over the open hatch: it catches whoever walks onto it, but lets out who climbs
  if(!over)me.out=false;else if(me.lad)me.out=true;else if(me.y<TOW+0.15&&!me.out&&!sneak){me.down=true;me.vx=me.vz=0;const q=ease(16,dt);me.x-=me.x*q;me.z+=(HATCH.z-me.z)*q;}
  me.g0=me.g;me.g=false;me.wall=false;const vy=me.vy;let stuck=false;
  for(let n=Math.ceil(Math.max(Math.abs(me.vx),Math.abs(me.vz),Math.abs(me.vy))*dt/0.2)||1,i=0;i<n;i++){
    if(step(l,'x',me.vx*dt/n)){me.wall=true;me.vx=0;}if(step(l,'z',me.vz*dt/n)){me.wall=stuck=true;me.vz=0;}step(l,'y',(me.vy+half)*dt/n);if(me.g)half=0;}
  if(stuck&&!me.lad&&Math.abs(tz)>1.5)for(const [z,x] of DOORS)if(Math.abs(me.z-z)<0.95&&(z-me.z)*tz>0&&Math.abs(me.x-x)<0.85)step(l,'x',(x-me.x)*ease(9,dt)); // nearly in front of a door: slip in
  if(me.g&&vy<-14&&G.survival){const d=Math.floor(vy*vy/48-3);if(d>0)G.hurt(d);}
  const speed=Math.hypot(me.vx,me.vz),bob=me.g?Math.min(1,speed/4.3):0;if(bob>0.05)bobP+=dt*speed*1.7;
  if(me.g||me.lad){stepD+=(me.g?speed:Math.abs(me.vy))*dt;if(stepD>2.1&&!sneak){stepD=0;const w=me.y<1.2&&me.z>-3&&me.z<2.1;SND.noise({f:w?420:1500+Math.random()*400,q:w?1.2:3,dur:0.07,vol:0.13});if(!w)SND.tone({f:210+Math.random()*30,dur:0.09,vol:0.05,type:'triangle'});}}
  // over the side or washed off the deck
  if(!inside()){const sea=WL-s.y;if(Math.abs(me.x)>3.75||me.z<-15.2||me.z>18.2||me.y<3.4||sea>me.y+1.05){put(s);leave(me.vx,Math.min(0,me.vy),me.vz);G.camAt();return true;}}
  P.vx=P.vy=P.vz=0;P.onGround=me.g;put(s);camera(s,dt,bob);return true;
}
function standUp(){const q=SEATS[me.st];if(!q)return;if(me.st===7)G.setYaw(G.yaw,-0.6);if(me.st===1){const s=SUBS.get(me.n),e=Math.round(s.thr*20)*5;if(e)G.toast('It sails on: engine '+e+'%, '+(Math.abs(s.rud)<0.015?'straight ahead':s.rud>0?'turning left':'turning right'));}glide(()=>{me.st=0;[me.x,me.y,me.z]=q.out;});me.vx=me.vy=me.vz=0;touchShow(false);const s=SUBS.get(me.n);if(s)put(s);SND.tone({f:300,dur:0.1,vol:0.14,type:'triangle',slide:0.6});G.sendPos(true);}
function sit(s,st=1){
  if(crew(s).some(r=>r.j.st===st)){G.toast(st===1?'Somebody else steers':st===7?'Somebody is at the chart':st===16?'Somebody is at the periscope':isBed(st)?'Somebody lies there':st===17?'Somebody is at the weapons':'Somebody sits there');return;}
  const q=SEATS[st];if(st===7){me.cur={x:CW/2,y:CH/2};me.kind=me.kind||1;readMarks();}glide(()=>{me.st=st;[me.x,me.y,me.z]=q.p;});me.tube=undefined;seatT=0.4;G.setYaw(st===16?G.yaw:s.yaw+q.yaw,q.pitch);me.zm=0;if(st===17)s.wv=Object.assign(s.wv||{l:2},{f:0,sx:undefined});delete G.keys.ShiftLeft;delete G.keys.ShiftRight;touchShow(true,st===1||st===7);SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});
  if(st===17)G.toast(G.touch?'The stick steers the torpedo while it runs':'SPACE fires. W A S D steer the torpedo while it runs');else if(st!==7&&st!==16)G.toast(st!==1?(G.touch?isBed(st)&&!G.dayOnly?PX.c.up+' sleeps until morning, '+PX.c.x+' stands up':PX.c.x+' stands up':isBed(st)&&!G.dayOnly?'SHIFT stands up, SPACE sleeps until morning':'SHIFT stands up'):G.touch?'Stick: engine and turning   '+PX.c.fly+' '+PX.c.dive+' up, down   '+PX.c.x+' stands up':'W / S engine, A / D turn, SPACE up, C down, SHIFT stands up');G.sendPos(true);
}

// ---- in the water beside it: the hull is solid, and its deck can be climbed ----
function pushOut(s,o,w,h,climb){ // o: {x,y,z} in the world; true: on top of the deck now
  let [x,y,z]=toLocal(s,o.x,o.y,o.z),moved=false;const sea=WL-s.y;
  for(let i=0;i<3;i++){
    const b=OUTER.find(q=>overlaps(q,x,y,z,w,h));if(!b)break;moved=true;
    if(climb&&b[4]-y<=0.75&&sea<b[4]+0.7)return [x,b[4]+0.001,z];
    const d=[[b[3]+w-x,1,0,0],[x-b[0]+w,-1,0,0],[b[5]+w-z,0,0,1],[z-b[2]+w,0,0,-1],[b[4]-y,0,1,0],[y+h-b[1],0,-1,0]].sort((p,q)=>p[0]-q[0])[0];
    x+=d[1]*(d[0]+0.002);y+=d[2]*(d[0]+0.002);z+=d[3]*(d[0]+0.002);
  }
  if(moved)[o.x,o.y,o.z]=toWorld(s,x,y,z);return moved;
}
function after(dt){ // after the usual walking and swimming
  if(!on||me||G.DIM!==0||G.dead||G.spec)return;
  for(const s of SUBS.values()){
    if(match&&!match.teams[s.n]?.includes(G.MYID))continue;
    if(Math.hypot(s.x-P.x,s.z-P.z)>30||Math.abs(s.y+4-P.y)>16)continue;
    if(swimIn(s))return;
    if(!G.seated){const q=pushOut(s,P,PW,G.myH,P.fly?P.vy<-1:P.vy<4);if(Array.isArray(q)){const v=P.vy;P.fly=false;G.swim(false);board(s,...q);me.vy=Math.min(0,v);G.sendPos(true);return;}if(q){P.vx*=0.6;P.vz*=0.6;if(P.vy<0)P.vy*=0.6;G.camAt();}}
  }
}
function floatOff(){for(const s of SUBS.values())for(const k of G.boats())if(k.dim===0&&Math.hypot(s.x-k.x,s.z-k.z)<26&&Math.abs(k.y-s.y-DRAFT)<4){const y=k.y;if(pushOut(s,k,0.9,0.5,false)){k.y=y;k.vx*=0.4;k.vz*=0.4;}}}

// ---- what moves in the galley: the door of the bathroom, the water there, the periscope ----
const BDOOR=[-1.03,1,-2.87,-0.97,3,-2.03],SCOPE=[0.875,-0.475],LENS=TOW+0.42,MAST=3.1,ZF=[58,26,11];
const isBed=st=>st>=11&&st<=14,isSeat=st=>st===1||st===5||st===17||st===6||(st>=8&&st<=10)||st===15;
function setBath(s,to){
  if(!to){const hit=(x,y,z)=>overlaps(BDOOR,x,y,z,AW,PH);if((me&&me.n===s.n&&hit(me.x,me.y,me.z))||crew(s).some(r=>!r.j.st&&hit(r.j.x,r.j.y,r.j.z))){G.toast('Somebody is in the door');return;}}
  s.bathTo=to;s.bathAt=performance.now();bathNoise(s,to);G.NET.event({t:'subdoor',b:s.n,o:to});
}
const quiet=(s,x,y,z)=>{if(!me||me.n!==s.n)return 0;const d=Math.hypot(me.x-x,me.y+1-y,me.z-z);return d>14?0:1/(1+d*0.25);}; // how loud something aboard is for me
const there=(s,x,y,z,f)=>{const v=quiet(s,x,y,z);if(v)SND.from(...toWorld(s,x,y,z),()=>f(v));}; // and from which side it comes
function bathNoise(s,to){there(s,-1,2,-2.4,v=>{for(let i=0;i<3;i++)SND.noise({f:900+i*250,q:3,dur:0.05,vol:0.16*v,at:i*0.09});SND.tone({f:to?170:130,dur:0.1,vol:0.16*v,type:'triangle',at:0.3});});}
function flushIt(s,tell){
  if(s.wcT>0)return;s.wcT=4.2;if(tell)G.NET.event({t:'subwc',b:s.n,k:0});there(s,-2.2,1.5,-2.4,v=>{
  SND.tone({f:240,dur:0.06,vol:0.2*v,type:'square',filter:900});SND.noise({f:900,q:0.5,dur:1.7,vol:0.34*v,type:'lowpass',sweep:0.35,at:0.08});SND.noise({f:300,q:2,dur:0.9,vol:0.3*v,at:1.3,sweep:0.5});for(let i=0;i<4;i++)SND.tone({f:150-i*12,dur:0.12,vol:0.12*v,at:1.7+i*0.16,slide:0.6});SND.noise({f:2600,q:0.8,dur:2,vol:0.06*v,at:2});G.sound.bubbles(6,0.06*v,1.5);});
}
function washIt(s,tell){if(s.tapT>0)return;s.tapT=2.6;if(tell)G.NET.event({t:'subwc',b:s.n,k:1});there(s,-1.7,1.9,-2.9,v=>{SND.tone({f:1500,dur:0.05,vol:0.08*v,type:'triangle'});SND.noise({f:2400,q:0.7,dur:2.5,vol:0.14*v,atk:0.1});for(let i=0;i<12;i++)SND.tone({f:500+Math.random()*900,dur:0.05,vol:0.04*v,slide:1.5,at:0.2+Math.random()*2});});}
const across=s=>{const y=G.yaw-s.yaw,far=me.z<0.95,x=me.x+Math.tan(y)*((far?1.75:0.25)-me.z);return far?x<-1.6?9:10:x<-1.6?6:8;}; // over the table: the seat behind it that one looks at
const booth=st=>s=>{const l=[st,6,8,9,10].find(q=>q!==me.st&&!crew(s).some(r=>r.j.st===q));if(l)sit(s,l);else G.toast('All four seats are taken');};
function lie(s,st){sit(s,st);if(me.st===st&&!(bed&&bed.n===s.n&&bed.x===G.spawnPt.x&&bed.z===G.spawnPt.z))bunk(s);}
const scoper=s=>me&&me.n===s.n&&me.st===16?me:crew(s).find(r=>r.j.st===16)||null;
function rooms(s,dt){ // doors, water and the periscope, whether one sees them or not
  const go=(k,to,v)=>{const a=s[k]||0;s[k]=to>a?Math.min(to,a+v*dt):Math.max(to,a-v*dt);};
  go('bath',s.bathTo||0,3.2);if(s.wcT>0)s.wcT-=dt;if(s.tapT>0)s.tapT-=dt;const u=scoper(s),was=s.peri||0;go('peri',u?1:0,0.95);
  if(u)s.periA=u===me?G.yaw-s.yaw:(s.periA||0)+angDiff(u.j.yaw,s.periA||0)*ease(9,dt);
  if((was>0)!==(s.peri>0)||(was<1)!==(s.peri<1))there(s,SCOPE[0],2.6,SCOPE[1],v=>{if(was===0||was===1){SND.noise({f:was?500:700,q:1.5,dur:0.9,vol:0.16*v,atk:0.06,sweep:was?1.5:0.7});SND.tone({f:was?150:210,dur:0.85,vol:0.05*v,type:'sawtooth',filter:500,slide:was?1.4:0.7,atk:0.08});}else{SND.tone({f:190,dur:0.09,vol:0.2*v,type:'triangle'});SND.noise({f:2300,q:2.5,dur:0.02,vol:0.16*v});}});
}
const scoping=()=>{const s=on&&me&&me.st===16&&SUBS.get(me.n);return s&&s.peri>=1?s:null;};
function lens(s){const a=G.yaw-s.yaw,w=toWorld(s,SCOPE[0]-Math.sin(a)*0.2,LENS+MAST+0.12,SCOPE[1]-Math.cos(a)*0.2);w[1]+=s.bob||0;return w;}
function drawRooms(s,m,dt){
  const a=(s.bath||0)*Math.PI/2;m.leaf[0].rotation.y=-a;m.leaf[1].rotation.y=2*a;
  const f=s.wcT>0?s.wcT/4.2:0;m.bowl.rotation.y-=dt*(f>0.3?9:0.0);m.bowl.position.y=1.36-0.12*Math.max(0,Math.sin(Math.min(1,(1-f)*1.6)*Math.PI))*(f>0?1:0);m.tap.visible=s.tapT>0;
  m.lids.forEach((q,i)=>{const open=[me&&me.n===s.n?G.box:null,...crew(s).map(r=>r.box)].some(b=>b&&b[0]===6300000+s.n&&b[1]===1+i);if(open!==q.on){q.on=open;there(s,q.x,1.8,q.z,v=>G.lidSound(open,v));}q.a+=clamp((open?1:0)-q.a,-dt*4.2,dt*3.4);q.l.rotation.z=q.s*1.35*(1-Math.pow(1-q.a,3));});
  const p=s.peri||0,dn=Math.min(1,p/0.72),e=dn*dn*(3-2*dn),h=Math.max(0,(p-0.72)/0.28);
  m.peri.position.y=2.62+1.58*(1-e);m.peri.rotation.y=s.periA||0;m.grip.forEach((q,i)=>{q.rotation.z=(i?-1:1)*(1-h)*1.5;});
  m.mast.position.y=LENS+MAST*e;m.mast.rotation.y=s.periA||0;
}
// the round picture of the periscope
let glassT=null;
function scopeView(s){
  if(!s){if(glassT&&glassT.on){glassT.on=false;glassT.el.style.display='none';}return;}
  if(!glassT){
    const el=document.createElement('div');el.style.cssText='position:absolute;inset:0;pointer-events:none;display:none';let t='';
    for(let i=0;i<72;i++){const a=i*5,l=a%45===0?6:a%15===0?4:2;t+=`<line x1="0" y1="${-92}" x2="0" y2="${-92+l}" transform="rotate(${a})"/>`;}
    let n='';['N','E','S','W'].forEach((c,i)=>{n+=`<text y="-79" transform="rotate(${i*90})">${c}</text>`;});for(let i=0;i<12;i++)if(i%3)n+=`<text y="-80" font-size="5" transform="rotate(${i*30})">${i*30}</text>`;
    let h='';for(let i=-8;i<=8;i++)if(i)h+=`<line x1="${i*8}" y1="${i%2?-1.5:-3}" x2="${i*8}" y2="${i%2?1.5:3}"/><line y1="${i*8}" x1="${i%2?-1.5:-3}" y2="${i*8}" x2="${i%2?1.5:3}"/>`;
    el.innerHTML=`<svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><defs><radialGradient id="pg"><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-opacity=".75"/></radialGradient></defs><path fill-rule="evenodd" fill="#020405" d="M-900-900H900V900H-900Z M-94 0A94 94 0 1 0 94 0A94 94 0 1 0-94 0Z"/><circle r="94.5" fill="url(#pg)"/><g stroke="#0a1210" stroke-width=".7" opacity=".85"><line x1="-72" x2="-3" y1="0" y2="0"/><line x1="3" x2="72" y1="0" y2="0"/><line y1="-72" y2="-3" x1="0" x2="0"/><line y1="3" y2="72" x1="0" x2="0"/>${h}</g><g id="pr" stroke="#ffcf7a" stroke-width=".6" fill="none">${t}<g stroke="none" fill="#ffcf7a" font-family="monospace" font-weight="bold" font-size="9" text-anchor="middle">${n}</g></g><path d="M0-95l-3-5h6z" fill="#ff7a4a"/><text id="pt" x="36" y="56" fill="#ffcf7a" font-family="monospace" font-weight="bold" font-size="6" text-anchor="middle"></text></svg>`;
    const ui=document.getElementById('ui');ui.insertBefore(el,ui.firstChild);glassT={el,on:false,ring:el.querySelector('#pr'),txt:el.querySelector('#pt'),k:''};
  }
  if(!glassT.on){glassT.on=true;glassT.el.style.display='block';}
  const d=((-G.yaw/TAU*360)%360+360)%360,z=me.zm||0,k=d.toFixed(1)+z;if(k!==glassT.k){glassT.k=k;glassT.ring.setAttribute('transform','rotate('+(-d).toFixed(1)+')');glassT.txt.textContent=String(Math.round(d)%360).padStart(3,'0')+'\u00B0  '+['1.5x','3x','7x'][z];}
}
const zoomScope=d=>{me.zm=clamp((me.zm||0)+d,0,2);SND.tone({f:900+me.zm*200,dur:0.03,vol:0.08,type:'square',filter:2400});};
// plants brush along the hull while it sails through them
let brushT=0;
function brush(s,dt){
  const v=Math.hypot(s.vx,s.vz,s.vy);if((brushT-=dt)>0||v<0.6)return;brushT=0.22;let n=0;
  for(let i=0;i<9;i++){const q=toWorld(s,(Math.random()<0.5?-1:1)*(2.5+Math.random()*1.6),Math.random()*5.5,-14+Math.random()*30);if(G.plant(...q.map(Math.floor)))n++;}
  if(n){const k=(inside()?0.6:1)*Math.min(1,v/5)*Math.min(1,n/4);SND.noise({f:1300+Math.random()*900,q:0.7,dur:0.42,vol:0.13*k,sweep:0.6+Math.random()*0.6});if(Math.random()<0.3)SND.noise({f:420,q:1,dur:0.3,vol:0.12*k,type:'lowpass'});}
}

// ---- what you can use, and the line that says so ----
const BOXB=[[-2.5,1,-1,-1.5,2.05,0],[1.65,1,3,2.5,1.85,4],[1.65,1,10,2.5,1.9,11],[1.65,1,11,2.5,1.9,12]];
USE.unshift({b:[1.48,2,1.15,1.64,2.95,1.87],t:s=>'Towel: change hull colour ('+paints[s.paint][0]+')',f:changePaint});
USE.push({b:[-1,1.8,-9,1,2.08,-6.5],t:s=>crew(s).some(r=>r.j.st===7)?'Somebody is at the chart':'Use the chart',f:s=>sit(s,7)},{b:[-0.5,1,-10.5,0.5,2.2,-9.5],t:'Pilot seat',k:1,f:s=>sit(s,1)},{b:[-2,1,-5.6,-1,2.2,-4.6],t:'Sit at the scanner',k:5,f:s=>sit(s,5)},{b:[1,1,-5.6,2,2.2,-4.6],t:'Weapons station',k:17,f:s=>sit(s,17)},
  ...DOORS.flatMap(([z,x],i)=>[{b:[x-0.34,3,z-0.62,x+0.34,3.34,z+0.62],t:gateText(i),f:s=>setGate(s,i,s.gates>>i&1?0:1)},{b:GATES[i],when:s=>s.gates>>i&1,t:gateText(i),f:s=>setGate(s,i,0)}]),
  {b:[1.7,1,4.3,2.5,3.5,7.1],t:s=>holds(TORP)?s.torp>=RACKN?'The rack is full':'Put the torpedo on the rack ('+s.torp+' of '+RACKN+')':s.torp?'Load a tube ('+s.torp+' of '+RACKN+' on the rack)':'Torpedo rack: empty',f:rackUse},...[[6,-2.5,-1.6,0,0.5],[8,-1.6,-0.7,0,0.5],[9,-2.5,-1.6,1.5,2],[10,-1.6,-0.7,1.5,2]].map(([k,x0,x1,z0,z1])=>({b:[x0,1,z0,x1,2.2,z1],t:'Sit down',k,f:booth(k)})),{b:[-2.5,1.7,0.55,-0.7,1.95,1.45],t:'Sit down',f:s=>booth(me.st===6||me.st>=8&&me.st<=10?across(s):me.z<0.95?8:10)(s)},
  {b:[-1.07,1,-2.87,-0.93,3,-2.03],when:s=>!(s.bath>0.5),t:'Open the door',f:s=>setBath(s,1)},{b:[-1.46,1,-2.96,-0.93,3,-2.8],when:s=>s.bath>0.5,t:'Shut the door',f:s=>setBath(s,0)},{b:[-1.07,1,-2.87,-0.93,3,-2.03],when:s=>s.bath>0.5&&me.st===15,t:'Shut the door',f:s=>setBath(s,0)}, // sitting there: the doorway will do
 
  {b:[-2.5,1.5,-2.7,-2.15,2.1,-2.14],t:'Flush',f:s=>flushIt(s,true)},{b:[-2.3,1,-2.66,-1.93,1.5,-2.18],t:'Sit down',k:15,f:s=>sit(s,15)},{b:[-1.96,1.7,-3,-1.48,2.25,-2.7],t:'Wash your hands',f:s=>washIt(s,true)},
  {b:[0.6,3.5,-0.75,1.15,4,-0.2],t:s=>scoper(s)?'Somebody is at the periscope':'Periscope',f:s=>sit(s,16)},{b:[0.65,2.2,-0.7,1.1,4,-0.25],when:s=>s.peri>0.3,t:'Somebody is at the periscope',f:s=>sit(s,16)},
  {b:[2.2,1.9,-11,2.5,2.7,-10.2],t:s=>s.light?'Lights off':'Lights on (they need as much power as the engine)',f:lights},
  ...[0,1,2,3].map(i=>({b:BOXB[i],t:['Food chest','Tools and ore','Uranium storage','Uranium storage'][i],f:s=>G.openBox(boxOf(s,i))})),
  {b:[-2.5,1,-1.87,-1.55,2.25,-1],t:()=>{const h=G.held(),o=h&&G.cooked(h.t);return cook?'Stop cooking':o?'Cook it':'Stove';},f:stove},
  ...[[11,1,2.2,-3],[12,2.3,3.7,-3],[13,1,2.2,-1],[14,2.3,3.7,-1]].map(([k,y0,y1,z])=>({b:[1.6,y0,z,2.5,y1,z+2],t:'Lie down',k,f:s=>lie(s,k)})),
  ...RACKS.map((x,i)=>({b:[x-0.22,1.5,8.6,x+0.22,2.8,9],t:s=>s.rack[i]>=0?'Take the diving tank ('+clock(s.rack[i])+' of air)':tank()||(G.held()&&G.held().t===TANK)?'Hang up your diving tank':'Empty rack',f:s=>rackClick(s,i)})),
  {b:[-2.5,1,10.3,-1.05,3.4,12.1],t:s=>G.held()&&G.held().t===URANI?'Put the uranium into the reactor':'Reactor: fuel for '+hours((s.fuel+s.rods)*FUEL_MIN),f:reactor},
  {b:[-2.5,1.5,13.05,-2,2.35,13.75],over:true,t:overText,f:()=>{}},
  ...TUBES.map((z,i)=>({b:[TUBEX-0.15,1.9,z-0.56,TUBEX+0.15,3.1,z+0.56],t:s=>inTube(s,i)?'Tube '+(i+1)+': somebody is in it':loaded(s,i)?'Take the torpedo out of tube '+(i+1):holds(TORP)&&canLoad(s,i)?'Load tube '+(i+1):s.tubes[i].inn>=0.9?(G.touch?'Stick forward: crawl in':'W crawl in'):me.tube===i?'':'Open tube '+(i+1),f:s=>tubeUse(s,i)})),
  {b:[-0.5,TOW-0.2,HATCH.z-0.5,0.5,TOW+0.25,HATCH.z+0.5],t:s=>s.hatchTo?'Close the hatch':'Open the hatch',f:toggleHatch},
  {b:[-0.5,TOW,HATCH.z-0.8,0.5,TOW+1,HATCH.z-0.4],when:s=>s.hatch>0.5,t:'Close the hatch',f:toggleHatch});
function toggleHatch(s){
  if(s.hatchTo){if(inShaft(s)){G.toast('Somebody is in the hatch');return;}s.hatchTo=0;}
  else{if(!surfaced(s)){G.toast('Only at the surface');SND.tone({f:120,dur:0.12,vol:0.2,type:'square',filter:500});return;}s.hatchTo=1;}
  tellHatch(s);
}
function rayTo(b,o,d){let a=0,z=1e9;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-9){if(o[i]<b[i]||o[i]>b[i+3])return null;continue;}let p=(b[i]-o[i])/d[i],q=(b[i+3]-o[i])/d[i];if(p>q)[p,q]=[q,p];a=Math.max(a,p);z=Math.min(z,q);if(a>z)return null;}return a;}
const free=()=>!me.st||isSeat(me.st)||isBed(me.st); // hands free: not in a tube, at the chart or the periscope
function aimed(){
  if(!me||!free())return null;const s=SUBS.get(me.n);if(!s)return null;
  const cp=Math.cos(G.pitch),y=G.yaw-s.yaw,o=[me.x,me.y+(me.st?me.eh:EYE),me.z],d=[-Math.sin(y)*cp,Math.sin(G.pitch),-Math.cos(y)*cp];let best=null,bt=3.4;
  for(const u of USE){if(u.when&&!u.when(s)||me.st&&u.k===me.st)continue;const t=rayTo(u.b,o,d);if(t!==null&&t<bt){bt=t;best=u;}}
  if(!best&&!me.st)for(let i=0;i<3;i++)if(!(s.gates>>i&1)){const t=rayTo(GATES[i],o,d);if(t!==null&&t>0.1&&t<2.4&&t<bt){bt=t;best=GWAY[i];}} // an open door, if there is nothing else to use
  if(!best)return null;for(const b of solidsOf(s)){const t=rayTo(b,o,d);if(t!==null&&t>0&&t<bt-0.35&&!(b===LID))return null;}
  return best;
}
function aimedSea(){ // a tube of a boat close by, for somebody in the water
  if(me||G.DIM!==0||G.dead)return null;let best=null,bt=3.9;const cp=Math.cos(G.pitch);
  for(const s of SUBS.values()){if(Math.hypot(s.x-P.x,s.z-P.z)>24)continue;const y=G.yaw-s.yaw,o=toLocal(s,P.x,P.y+G.myEye,P.z),d=[-Math.sin(y)*cp,Math.sin(G.pitch),-Math.cos(y)*cp];if(o[0]>TUBEO)continue;
    TUBES.forEach((z,i)=>{const t=rayTo([TUBEO-0.3,1.85,z-0.62,TUBEO+0.2,3.15,z+0.62],o,d);if(t!==null&&t<bt){bt=t;best={s,i,t:inTube(s,i)?'Tube '+(i+1)+': somebody is in it':loaded(s,i)?'Take the torpedo out of tube '+(i+1):s.tubes[i].out>=0.9?G.touch?'Stick forward: swim in':'W swim in':s.tubes[i].to===2?'':'Open tube '+(i+1)};}});}
  return best;
}
function act(first,tap){ // true: nothing else may happen with this click
  if(!on)return false;{const w=weldAim();if(w){weldHold(w);return true;}}if(!me){const q=first||tap?aimedSea():null;if(q)fromSea(q.s,q.i);return !!q;}const s=SUBS.get(me.n);if(!s)return false;
  if((first||tap)&&me.st===7&&me.cur){if(!G.busy)chartClick(s,first);return true;}
  if((first||tap)&&me.st===16){if(!G.busy&&scoping()){const z=me.zm||0;zoomScope(z>1?-2:1);}return true;}
  if((first||tap)&&me.st===17){if(!G.busy)mapClick(s);return true;}
  if(first||tap){const u=aimed();if(u){u.f(s);return true;}}
  return inside()||!!me.st;
}
const hint=document.createElement('div');hint.style.cssText='position:absolute;left:50%;top:56%;transform:translateX(-50%);color:#ffe9a8;font-size:13px;font-weight:bold;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:pre;text-align:center;display:none';document.getElementById('ui').appendChild(hint);

const gunHelp=()=>G.touch?'Stick: steers the torpedo\nDrag: moves the map    Two fingers: zoom    Tap: boat or torpedo':'W S: torpedo up, down    A D: turn it    SPACE: fire    SHIFT: leave\nMouse: moves the map    Wheel: zoom    Click: boat or torpedo';
const xh=document.getElementById('xh'),chartHelp=()=>G.touch?'Tap: put a mark or take it away\nDrag: pointer    Stick: move    Two fingers: zoom':'Click: put a mark or take it away    Right click: other mark\nWASD: move    Wheel or + -: zoom    SPACE: back to the boat    SHIFT: leave';
// buttons for the pilot on a phone
const touch={up:false,down:false,back:false,fire:false,box:null};
const hotbar=document.getElementById('hotbar'),BARS=['hearts','food','armor','xp','lvl'].map(q=>document.getElementById(q));
function touchShow(v,all=true){
  hotbar.style.visibility=(v&&all)||(me&&(me.st===5||me.st===16||me.st===17))?'hidden':''; // the screens of the pilot are down there
  for(const e of BARS){e.style.marginBottom=v&&all?'-58px':'';e.style.visibility=(v&&me&&me.st===7)||(me&&(me.st===5||me.st===16||me.st===17))?'hidden':'';} // hearts and food go down with it, or make room for the chart
  if(!G.touch)return;
  if(!touch.box){const b=touch.box=document.createElement('div');b.style.cssText='position:absolute;right:calc(16px + var(--sr));bottom:calc(18px + var(--sb));display:none;flex-direction:column;gap:10px;pointer-events:auto';
    for(const [t,k] of [['torp','fire'],['fly','up'],['dive','down'],['x','']]){const e=document.createElement('button');e.className='tb';e.dataset.do=k||'leave';e.innerHTML=PX.of(t);e.style.position='relative';
      e.addEventListener('touchstart',q=>{q.preventDefault();if(k)touch[k]=true;else if(me&&isTube(me.st))touch.back=true;else if(me&&me.st)standUp();},{passive:false});e.addEventListener('touchend',q=>{q.preventDefault();if(k)touch[k]=false;},{passive:false});b.appendChild(e);}
    document.getElementById('ui').appendChild(b);}
  {const eye=v&&!!me&&me.st===16,gun=v&&!!me&&me.st===17,c=document.body.classList;c.toggle('seat',v&&(all||eye||gun));c.toggle('scope',eye);touch.gun=gun;touch.box.style.right='calc(21px + var(--sr))';touch.box.style.bottom='calc('+(all||eye||gun?16:158)+'px + var(--sb))';} // alone it stands above the other buttons
  const gun=touch.gun;touch.box.style.display=v?'flex':'none';for(const e of touch.box.children){const k=e.dataset.do;e.style.display=k==='leave'||(k==='fire'?gun:all)?'':'none';}touch.up=touch.down=touch.fire=false;
}

// ---- the others aboard ----
function takeView(s,a,i){const l=a[i+2]&7;if(Math.abs(a[i])<=1.7e7&&Math.abs(a[i+1])<=1.7e7&&l<ZOOM.length)Object.assign(s.view,{x:a[i],z:a[i+1],l,f:!!(a[i+2]&8)});}
const giveView=s=>[Math.round(s.view.f?s.x:s.view.x),Math.round(s.view.f?s.z:s.view.z),s.view.l|(s.view.f?8:0)];
const fresh=t=>performance.now()-(t||-1e9)<1500; // somebody just used that door: what the pilot sent before does not count
function onPlayer(r,m){ // what somebody says about where they are aboard and, if they sail it, about the boat
  const j=m.j,h=m.h;
  if(!Array.isArray(j)||(j.length!==6&&j.length!==9)||!fin(...j)||!Number.isInteger(j[0])||j[0]<0||j[0]>1049||Math.abs(j[1])>8||j[2]<-1||j[2]>14||Math.abs(j[3])>23){r.j=null;}
  else{const o=r.j&&r.j.n===j[0]?r.j:{x:j[1],y:j[2],z:j[3],yaw:j[5]};r.j=Object.assign(o,{n:j[0],tx:j[1],ty:j[2],tz:j[3],st:Number.isInteger(j[4])&&j[4]>=0&&j[4]<=17?j[4]:0,tyaw:j[5]});if(on&&j.length===9&&r.j.st===7){const s=SUBS.get(j[0]);if(s)takeView(s,j,6);}}
  if(!on||!r.j||!Array.isArray(h)||(h.length!==22)||!fin(...h)||h[0]!==r.j.n)return;
  const s=SUBS.get(h[0]);if(!s||captainOf(s)!==r.id||Math.abs(h[1])>1.6e7||Math.abs(h[3])>1.6e7||h[2]<G.low-4||h[2]>TOP+1)return;
  const c=(v,q)=>clamp(v,-q,q);const w=r.lag||0;s.net={x:h[1]+c(h[5],15)*w,y:Math.min(TOP,h[2]+c(h[6],8)*w),z:h[3]+c(h[7],15)*w,yaw:h[4]+c(h[8],1)*w,vx:c(h[5],15),vy:c(h[6],8),vz:c(h[7],15),yawV:c(h[8],1),thr:clamp(h[9],-0.5,1),rud:h[12]>>9&127?clamp(((h[12]>>9&127)-51)/50,-1,1):0,fuel:clamp(h[10],0,1),o2:clamp(h[11],0,1),light:!!(h[12]&1)};s.netT=performance.now();s.rods=clamp(h[16]|0,0,NRODS);s.rack=h.slice(17,21).map(v=>clamp(v,-1,TANKS));{const o=clamp(h[21],0,OVER);if(o>0&&!(s.over>0)&&!s.boomT){if(s.overDiff){s.over=o;s.who0=r.id;}s.overDiff=!s.overDiff;}else s.overDiff=false;}if(!aboard(s).some(q=>q.st===7))takeView(s,h,13);
  s.tubes.forEach((u,i)=>{const to=Math.min(2,h[12]>>(2+i*2)&3);if(to!==u.to&&!fresh(u.at)){if(u.diff)u.to=to;u.diff=!u.diff;}else u.diff=false;});
  const bath=h[12]&256?1:0;if(bath!==(s.bathTo||0)&&!fresh(s.bathAt)){if(s.bathDiff)s.bathTo=bath;s.bathDiff=!s.bathDiff;}else s.bathDiff=false;
  const hatch=h[12]&2?1:0;if(hatch!==s.hatchTo&&!fresh(s.hatchAt)){if(s.hatchDiff)s.hatchTo=surfaced(s)?hatch:0;s.hatchDiff=!s.hatchDiff;}else s.hatchDiff=false; // twice the same: not just an event still on its way
  const q=m.q;if(!Array.isArray(q)||q.length!==9||!fin(...q)||q[0]!==s.n)return; // torpedoes, holes, doors and water
  s.torp=clamp(q[1]|0,0,RACKMAX);s.load=q[2]&7;const same=(k,v,t)=>{const d=k+'Diff';if(v===s[k]||fresh(t)){s[d]=false;return;}if(s[d]){s[k]=v;s.wet=true;}s[d]=!s[d];};same('dmg',q[3]&255,s.dmgAt);same('gates',q[4]&7,s.gateAt);
  for(let i=0;i<4;i++){const v=clamp(q[5+i],0,1),d=v-s.w[i];if(Math.abs(d)>0.3)s.w[i]=v;else if(Math.abs(d)>0.03)s.w[i]+=d*0.3;if(v>0)s.wet=true;}
}
function send(m){ // goes out with my own place
  if(!on||!me)return;const s=SUBS.get(me.n);if(!s)return;const q=v=>Math.round(v*100)/100,p=v=>Math.round(v*1000)/1000;
  m.j=[me.n,q(me.x),q(me.y),q(me.z),me.st,q(angDiff(G.yaw,s.yaw))];if(me.st===7)m.j.push(...giveView(s));
  if(s.mine)m.h=[s.n,q(s.x),q(s.y),q(s.z),p(s.yaw),q(s.vx+(s.currentX||0)),q(s.vy),q(s.vz+(s.currentZ||0)),p(s.yawV),q(s.thr),p(s.fuel),p(s.o2),(s.light?1:0)|(s.hatchTo?2:0)|(s.bathTo?256:0)|s.tubes.reduce((q,u,i)=>q|u.to<<(2+i*2),0)|(Math.round(s.rud*50)+51)<<9,...giveView(s),s.rods,...s.rack.map(v=>Math.round(v)),Math.ceil(s.over||0)];
  if(s.mine)m.q=[s.n,s.torp,s.load,s.dmg,s.gates,...s.w.map(q)];
}
function seat(r,dt){ // draws somebody who is aboard; true: done
  if(!on||!r.j)return false;const s=SUBS.get(r.j.n);if(!s)return false;
  const j=r.j,k=ease(r.gap>600?2.5:13,dt),ox=j.x,oz=j.z;j.x+=(j.tx-j.x)*k;j.y+=(j.ty-j.y)*k;j.z+=(j.tz-j.z)*k;j.yaw+=angDiff(j.tyaw,j.yaw)*k;
  [r.x,r.y,r.z]=toWorld(s,j.x,j.y,j.z);r.tx=r.x;r.ty=r.y;r.tz=r.z;r.yaw=r.tyaw=j.yaw+s.yaw;r.sit=isSeat(j.st);r.hands=j.st===16;r.bed=null;if(isBed(j.st)){const q=SEATS[j.st].bed;[r.x,r.y,r.z]=toWorld(s,...q);r.tx=r.x;r.ty=r.y;r.tz=r.z;r.bed=true;r.yaw=r.tyaw=s.yaw+Math.PI;}if(j.st===7)r.pitch=-0.8;r.glide=false;r.swim=isTube(j.st);r.h=r.swim?0.6:PH;if(r.sit)r.y+=0.02;if(r.swim)r.pitch=0;
  if(r.tag)r.tag.position.y=r.swim?1.2:r.bed?1.5:2.2;G.pose(r,dt>0?Math.min(8,Math.hypot(j.x-ox,j.z-oz)/dt):0,dt);return true;
}
function self(r){ // how I look from behind while aboard
  const s=on&&me&&SUBS.get(me.n);r.bed=null;r.hands=false;if(!s)return false;r.sit=isSeat(me.st);r.swim=isTube(me.st);r.hands=me.st===16;if(isBed(me.st)){[r.x,r.y,r.z]=toWorld(s,...SEATS[me.st].bed);r.bed=true;r.yaw=s.yaw+Math.PI;}r.group.visible=!me.tight;return false;
}
function asLeft(s){if(me&&me.st!==1){s.thr=s.last.e;s.rud=s.last.r;}} // engine and wheel as the last one at the helm left them, unless I am at it myself
function onEvent(id,m){
  if(!on)return false;const s=SUBS.get(m.b); // (the network counts events in m.n)
  if(m.t==='subhatch'){if(s){s.hatchTo=m.o&&surfaced(s)?1:0;s.hatchAt=performance.now();if(Math.hypot(s.x-P.x,s.z-P.z)<30)hatchNoise();}return true;}
  if(m.t==='subtube'){if(s&&Number.isInteger(m.i)&&m.i>=0&&m.i<3&&[0,1,2].includes(m.o)){const u=s.tubes[m.i];u.to=m.o;u.wait=0;u.at=performance.now();}return true;}
  if(m.t==='subfound'){if(s&&Number.isInteger(m.k))foundIt(s,m.k);return true;}
  if(m.t==='subhelm'){if(s&&Number.isFinite(m.e)&&Number.isFinite(m.r)){s.last={e:clamp(m.e,-0.5,1),r:clamp(m.r,-1,1),t:performance.now()};if(s.mine)asLeft(s);}return true;}
  if(m.t==='subdoor'){if(s){s.bathTo=m.o?1:0;s.bathAt=performance.now();s.bathDiff=false;bathNoise(s,s.bathTo);}return true;}
  if(m.t==='subwc'){if(s){if(m.k===1)washIt(s);else flushIt(s);}return true;}
  if(m.t==='sublight'){if(s)s.light=!!m.o&&power(s);return true;}
  if(m.t==='subgate'){if(s&&Number.isInteger(m.i)&&m.i>=0&&m.i<3)gated(s,m.i,m.o?1:0);return true;}
  if(m.t==='subhole'){if(s&&Number.isInteger(m.i)&&m.i>=0&&m.i<8){const c=captainOf(s);if((!c||c===id)&&(s.dmg>>m.i&1)!==(m.o?1:0))holed(s,m.i,m.o?1:0);}return true;}
  if(m.t==='subspark'){if(s&&Number.isInteger(m.i)&&m.i>=0&&m.i<8)spark(s,m.i);return true;}
  if(m.t==='subtorp'||m.t==='subbang'){farTorp(s,id,m);return true;}
  if(m.t==='subask'){asked(s,m,id);return true;}
  if(m.t==='subans'){const q=m.to===G.MYID&&ASK.get(m.q);if(q&&fin(m.v)){ASK.delete(m.q);answer(q,m.v>=0?clamp(m.v,0,TANKS):m.v);}return true;}
  if(m.t==='subover'){if(s&&crew(s).some(q=>q.id===id))setOver(s,m.o?1:0,id);return true;}
  if(m.t==='subboom'){if(s&&(s.boomT>0||(s.over>0&&s.over<15)))boom(s,false);return true;}
  if(m.t==='subhit'){if(s&&me&&me.n===s.n&&fin(m.v))shudder(clamp(m.v,0,12));return true;}
  return false;
}

// ---- commands ----
function deepAt(x,z,need){const t=G.topAt(Math.floor(x),Math.floor(z));return t.w>0&&!t.cap&&WL-t.h-1>=need;}
function roomAt(x,z,yaw){ // is it deep enough under the whole boat?
  const s={x,y:0,z,yaw,bob:0};for(let q=-16;q<=20;q+=4)for(const w of [-5,0,5]){const [a,,b]=toWorld(s,w,0,q);if(!deepAt(a,b,9))return false;}return rock(x,TOP,z,yaw,1)===0;
}
function nearestDeep(){ // rough: the map of the land is asked every 80 blocks, further and further out
  for(let r=80;r<=8000;r+=r<1600?80:160){const n=Math.max(8,Math.round(r*TAU/(r<1600?160:420)));for(let i=0;i<n;i++){const a=i/n*TAU,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(G.roughHeight(Math.round(x),Math.round(z))<G.SEA-30&&deepAt(x,z,24))return {x,z,r};}}return null;
}
// ---- the harbour: a boat only comes to the pier when somebody asks for it with /sub spawn or /sub reset ----
const PORTN=[1044,1045,1046,1047,1048,1049];let resetT=-1e9;
const KIT=[WELD,G.SPEARG,G.PICK]; // what lies in the chest of the torpedo room of every new boat
const holdsAny=n=>{for(let i=0;i<BOXN;i++){const c=boxOf({n},i);if(G.NET.chunk(3,c.x,c.z))for(let q=0;q<27;q++){const o=G.boxGet(c,q);if(o&&!(i===1&&o.t===KIT[q]&&o.n===1&&!o.d&&!o.e))return true;}}return false;}; // tools nobody has touched do not count
function makeSub(n,x,z,yaw,own,who){ // a new boat: full of fuel and air, three torpedoes on the rack, the tubes empty, tools in the chest
  emptyBoxes(n);KIT.forEach((t,i)=>G.boxSet(boxOf({n},1),i,{t,n:1,d:0}));
  saveSub({n,x,y:TOP,z,yaw:((yaw%TAU)+TAU)%TAU,fuel:1,o2:1,light:false,rods:0,rack:[TANKS,TANKS,TANKS,TANKS],torp:RACKN,load:0});
  wr(n,13,0);wrBig(n,1,own);for(let i=0;i<16;i++)wr(n,32+i,i<who.length?Math.min(32767,who.charCodeAt(i)):0);wr(n,0,1);scan();
}
// Each island bay faces open water. The original pier keeps its offshore overflow berths.
const BERTHS=G.port.bays||[[0,0],[0,-10],[44,-20],[88,-20],[132,-20]];
const berthFree=(x,z)=>![...SUBS.values()].some(s=>{for(let q=-13;q<=18;q+=2){const [a,,b]=toWorld(s,0,0,q);if(Math.abs(a-x)<21&&Math.abs(b-z)<8)return true;}return false;});
function harbour(){
  return {count:SUBS.size,free:BERTHS.map(([x,z])=>berthFree(G.port.boat[0]+x,G.port.boat[1]+z))};
}
function recall(){
  if(match||G.DIM!==0)return;
  scan();let count=0;
  for(let n=0;n<1050;n++)if(rd(n,0)){emptyBoxes(n);wr(n,0,0);dropSub(n);count++;}
  want=null;G.NET.saveNow();G.toast('Recalled '+count+' submarines');
}
function spawn(bay){ // one more at the pier, for everybody; the others stay
  if(G.DIM!==0){G.toast('There is no sea here');return;}
  scan();const p=G.port,free=harbour().free,i=bay===undefined?free.indexOf(true):bay;if(!free[i]){G.toast('The harbour is full. Sail a submarine away first');return;}
  let n=p.bays&&!rd(PORTN[i],0)?PORTN[i]:PORTN.find(n=>!rd(n,0));if(n===undefined){n=0;while(n<1044&&rd(n,0))n++;if(n>=1044){G.toast('There are too many submarines in this world');return;}}
  const x=p.boat[0]+BERTHS[i][0],z=p.boat[1]+BERTHS[i][1];makeSub(n,x,z,p.boat[2],0,'');const s=SUBS.get(n);if(s)s.splash=1;
  if(p.bays){G.toast('Submarine ready in bay 0'+(i+1));return;}
  G.toast('A new submarine lies '+(i<2?'at the pier':'in the harbour')+(G.op&&Math.hypot(P.x-x,P.z-z)>90?'. /tp pier takes you there':''));
}
function reset(){ // every submarine of the world goes, one new one that belongs to nobody lies at the pier
  if(G.DIM!==0){G.toast('There is no sea here');return;}
  scan();const p=G.port,all=[];for(let n=0;n<1050;n++)if(rd(n,0))all.push(n);
  const full=all.filter(holdsAny).length,who=[...SUBS.values()].flatMap(s=>crew(s).map(r=>r.name)),t=performance.now();
  if((full||who.length)&&t-resetT>20000){resetT=t;G.toast((who.length?who.join(', ')+(who.length>1?' are':' is')+' aboard. ':'')+(full?'There are things in the chests of '+(full>1?full+' submarines':'a submarine')+', they would be gone. ':'')+'Type /sub reset again to do it');return;}
  resetT=-1e9;const n=PORTN.find(n=>!all.includes(n))||PORTN[0]; // a new number if there is one: nobody aboard an old boat is taken along
  for(const o of all){emptyBoxes(o);wr(o,0,0);dropSub(o);}
  makeSub(n,p.boat[0],p.boat[1],p.boat[2],0,'');G.toast('One new submarine lies at the pier'+(all.length?', the '+(all.length>1?all.length+' others are':'other one is')+' gone':''));
}
const mySub=()=>[...SUBS.values()].filter(s=>s.own===owner()).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0]; // the nearest one, if there are several
function command(p){
  const sort=(p&&p[1]||'').toLowerCase();if(sort==='reset'){reset();return;}if(sort==='spawn'){spawn();return;}
  scan();const s=sort==='summon'?null:mySub(); // summon: a new one here, also for somebody who has one already
  if(s){const d=Math.hypot(s.x-P.x,s.z-P.z);if(me&&me.n===s.n)G.toast('You are aboard your submarine');else G.toast('Your submarine: '+G.toward(s.x,s.z)+(depthOf(s)>0?', '+depthOf(s)+' m deep':', at the surface')+(d<60&&surfaced(s)?'. Swim to it and climb on':''));return;}
  if(G.DIM!==0){G.toast('There is no sea here');return;}
  if(me&&sort==='summon')G.toast('You are aboard a submarine. Leave it first');if(me||G.dead)return;
  let spot=null;const f=G.yaw;
  for(const r of [16,22,30,40,52])for(const a of [0,0.5,-0.5,1,-1,1.6,-1.6,2.4,-2.4,3.1]){if(spot)break;const x=P.x-Math.sin(f+a)*r,z=P.z-Math.cos(f+a)*r;for(const w of [f+Math.PI/2,f,f+0.8,f-0.8])if(roomAt(x,z,w)&&![...SUBS.values()].some(q=>Math.hypot(q.x-x,q.z-z)<38)){spot={x,z,yaw:w};break;}}
  if(!spot){const d=nearestDeep();G.toast(d?'The water here is not deep enough. Deep sea: '+G.toward(d.x,d.z):'The water here is not deep enough');return;}
  let n=0;while(n<1050&&rd(n,0))n++;if(n>=1050){G.toast('There are too many submarines in this world');return;}
  makeSub(n,spot.x,spot.z,spot.yaw,owner(),G.name.slice(0,16));
  const b=SUBS.get(n);if(!b)return;b.splash=1;if(G.seated)G.getOut();P.fly=false;board(b,0,TOW+0.001,-0.1);G.setYaw(b.yaw+Math.PI,-0.75);
  SND.noise({f:400,q:0.4,dur:1.6,vol:0.5,type:'lowpass',sweep:0.4});G.toast('Your submarine! Click the hatch to open it, then climb down');G.sendPos(true);
}

// ---- every frame ----
function draw(s,dt){
  const near=G.DIM===0&&Math.hypot(s.x-P.x,s.z-P.z)<Math.max(90,G.viewR);
  if(!near){if(s.m)s.m.group.visible=false;return;}
  if(!s.m){s.m=buildSub();G.scene.add(s.m.group);}
  repaint(s.m,s.paint);
  const m=s.m,g=m.group,here=!!me&&me.n===s.n,inn=here&&inside()&&!scoping();g.visible=true;g.position.set(s.x,s.y+s.bob,s.z);g.rotation.order='YXZ';g.rotation.set(here?0:s.nod||0,s.yaw,here?0:s.lean||0); // aboard the boat stays level and the view leans instead, or one would slide through the floor

  m.outside.visible=!(inn&&!G.third)||me.y>3;m.inside.visible=here||s.hatch>0.05||Math.hypot(s.x-P.x,s.z-P.z)<26; // inside you see no outside, and the other way round
  m.prop.rotation.z-=dt*s.thr*14;m.hinge.rotation.x=-s.hatch*1.75;m.lever.rotation.x=0.1-s.thr*0.7;m.wheel.rotation.z+=(s.rud*2.4-m.wheel.rotation.z)*ease(8,dt);m.sw.rotation.z=s.light?0.55:-0.55;
  m.tubes.forEach((q,i)=>{const u=s.tubes[i];q.a.rotation.y=u.inn*1.9;const e=s.shot[i]>0?Math.min(1,s.shot[i]*2,(1.4-s.shot[i])*6):0;q.o.rotation.y=-Math.max(u.out,e)*1.9;q.w.visible=u.w>0;q.w.scale.y=Math.max(0.01,u.w);q.w.position.y=2+u.w/2;q.l.material.color.setHex(loaded(s,i)?0xff3020:u.w<=0&&u.out<=0?0x40e060:u.w>=1&&u.out>=1?0x3a78ff:0xffb030);});
  m.turn=(m.turn||0)+dt*(s.thr*16);m.fly.rotation.z=-m.turn;m.coup.rotation.z=-m.turn;drawRooms(s,m,dt);drawDamage(s,m,dt);
  if(m.inside.visible)drawScreens(s);m.tanks.forEach((q,i)=>{q.visible=s.rack[i]>=0;});m.beams.visible=s.light&&!!depthOf(s);
  const f=0.35+0.65*s.fuel,p=0.9+0.1*Math.sin(performance.now()*0.003);m.coreMat.color.setScalar(f*p);m.halo.material.opacity=0.12+0.2*s.fuel*p;
  if(s.splash){s.splash=0;for(let i=0;i<10;i++){const [x,,z]=toWorld(s,(Math.random()-0.5)*9,0,(Math.random()-0.5)*32);G.splash(Math.floor(x),G.SEA,Math.floor(z));}}
}
function engine(){ // the hum you hear and feel aboard
  const r=SND.raw&&(hum||me)?SND.raw():null;if(!r)return;
  if(!hum){const a=r.ac,o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='triangle';o2.type='sine';f.type='lowpass';f.frequency.value=400;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(r.master);o.start();o2.start();hum={o,o2,f,g,a};}
  const s=me&&SUBS.get(me.n),v=s&&on&&!SND.muted&&!document.hidden?(inside()||me.st?0.035+0.05*Math.abs(s.thr):0.015*Math.abs(s.thr)):0,t=hum.a.currentTime,q=s?Math.abs(s.thr):0;
  hum.g.gain.setTargetAtTime(v,t,0.3);hum.o.frequency.setTargetAtTime(100,t,0.6);hum.o2.frequency.setTargetAtTime(150+q*430,t,1.1);hum.f.frequency.setTargetAtTime(240+q*700,t,0.8); // the mains, and the motor that whines higher the faster it turns
}
let creakT=8,tint=0;
function tick(dt){ // first thing in a frame
  if(!on)return;
  scanT-=dt;if(scanT<=0){scanT=1;scan();readMarks();search();}
  if(me)gone(SUBS.get(me.n));
  moveSubs(dt);moveTorps(dt);floatOff();
  {const s=me&&SUBS.get(me.n);if(s){sweep(s,dt);if((flushT-=dt)<=0){flushT=10;if(s.mine)flush();else dirty.clear();}}}
  if(me){const s=SUBS.get(me.n);if(s){G.turn(s.dyaw);put(s);if(!G.playing)camera(s,0,0);}}
  else if(want)comeBack();
}
function frame(dt){ // last thing before the picture is drawn
  if(!on){return;}
  for(const s of SUBS.values()){rooms(s,dt);draw(s,dt);}
  {const s=me?SUBS.get(me.n):[...SUBS.values()].find(s=>Math.hypot(s.x-P.x,s.z-P.z)<22);if(s)brush(s,dt);}scopeView(scoping());
  G.hulls([...SUBS.values()].filter(s=>Math.hypot(s.x-P.x,s.z-P.z)<140).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,4).map(s=>[s.x,s.y+(s.bob||0),s.z,s.yaw]));
  drawTorps(dt);asking();cooking(dt);working(dt);welding(dt);{const s=me&&SUBS.get(me.n);if(s)warned(s,dt);}geiger(dt);{const s=me&&SUBS.get(me.n);if(s){alarms(s,dt);holding(s,dt);}else hold=0;const t=tank(),v=t&&!G.busy&&performance.now()-tankAt<1600?'TANK '+clock(TANKS-t.d):'';if(hud.textContent!==v){hud.textContent=v;hud.style.color=t&&TANKS-t.d<=120?'#ff7a5a':'#9fe8ff';}hud.style.display=v?'block':'none';}
  engine();
  const s=me&&SUBS.get(me.n),inn=!!s&&inside()&&!scoping();
  if(s){
    const d=depthOf(s);tint+=((d>22?1:0)-tint)*ease(0.5,dt);
    if(inn&&d>45&&(creakT-=dt)<=0){creakT=9+Math.random()*22;const v=Math.min(0.2,d/900);SND.from(...toWorld(s,Math.random()<0.5?-2.4:2.4,3,me.z+Math.random()*12-6),()=>{G.sound.creak(38+Math.random()*34,1.1+Math.random(),v,0,0.8+Math.random()*0.5);SND.noise({f:240,q:5,dur:0.9,vol:v,sweep:0.7,atk:0.1});if(Math.random()<0.4)SND.tone({f:61,dur:1.1,vol:v*1.4,slide:0.7,at:0.5});});}
  }
  if(MATS){const al=s&&s.over>0?0.5+0.5*Math.sin(s.over*TAU):0,r=1-0.22*tint,g=(1-0.62*tint)*(1-0.7*al),b=(1-0.66*tint)*(1-0.7*al);for(const k in MATS.in)MATS.in[k].color.setRGB(r,g,b);}
  if(s&&s.ah&&s.ah.warn&&(me.st===1||inn&&me.z<-3.5&&!aboard(s).some(q=>q.st===1))){if((s.ah.beep-=dt)<=0){s.ah.beep=0.9;SND.tone({f:880,dur:0.09,vol:0.12,type:'square',filter:2400});}}
  if(MATS){const bm=beam()||0,c=Math.max(G.light*Math.max(0.16,Math.exp(-Math.max(0,WL-P.y-6)/40)),0.7*bm);for(const k in MATS.out)MATS.out[k].color.setScalar(c);}
  if((hintT-=dt)<=0){hintT=0.1;aim=!G.playing||G.busy||G.spec?null:(!(me&&inside())&&weldAim())||(me?aimed():aimedSea());const t=job?(job.k===3?'Onto the rack':'Loading tube '+(job.i+1))+' ... '+Math.ceil(job.need-job.t)+' s':weld?'Welding ... '+Math.ceil(4-weldT)+' s':me&&isTube(me.st)&&s&&!G.busy?tubeText(s):aim?(typeof aim.t==='function'?aim.t(s):aim.t):'';const v=me&&me.st===16&&!G.busy,gun=me&&me.st===17&&!G.busy,c=(me&&me.st===7&&!G.busy)||v,u=v?(G.touch?'Tap or two fingers: zoom':'Wheel: zoom    SHIFT: leave'):c?chartHelp():t||(gun?gunHelp():'');if(hint.textContent!==u)hint.textContent=u;hint.style.top=c||(gun&&!t)?'92%':'56%';hint.style.display=u?'block':'none';xh.style.visibility=me&&(me.st===7||me.st===16||me.st===17)?'hidden':'';}
  if(inn){ // no fish, things or rain in the rooms
    G.rainOff();for(const e of G.swimmers()){const [x,y,z]=toLocal(s,e.x,e.y,e.z);if(inHull(x,y,z)||(Math.abs(x)<3.6&&y>0&&y<5.2&&z>-15&&z<18))e.group.visible=false,e.subHid=true;else if(e.subHid){e.subHid=false;e.group.visible=true;}}
  }
}
function beam(){ // how much of the light of a submarine is here
  let v=0;if(on&&G.DIM===0)for(const s of SUBS.values())if(s.light&&(me&&me.n===s.n||Math.hypot(s.x-P.x,s.y+3-P.y,s.z-P.z)<55))v=Math.max(v,me&&me.n===s.n?1:1-Math.max(0,Math.hypot(s.x-P.x,s.y+3-P.y,s.z-P.z)-18)/37);return v;
}
const deepInside=()=>on&&!!me&&inside(),scope=()=>{const s=scoping();return s?lens(s):null;};
// the place aboard is kept on this computer, so that you wake up where you were
let want=null;const KEY='blockcraft.sub.'+G.WORLD;
const rest=()=>{const q=isTube(me.st)?[0.2,FLOOR+0.01,TUBES[me.st-2]]:me.st?SEATS[me.st].out:[me.x,me.y,me.z];return {x:q[0],y:q[1],z:q[2]};};
function save(){if(match)return;try{const s=me&&SUBS.get(me.n);if(me)(window.islandAccount?.store||localStorage).setItem(KEY,JSON.stringify({n:me.n,...rest(),px:P.x,py:P.y,pz:P.z}));else if(!want)(window.islandAccount?.store||localStorage).removeItem(KEY);if(s&&s.mine){saveSub(s);if(document.hidden)flush();}}catch(e){}}
function comeBack(){
  const s=SUBS.get(want.n);if(!s){if((want.t=(want.t||0)+1)>1800)want=null;return;}
  if(Math.hypot(P.x-want.px,P.y-want.py,P.z-want.pz)<12||want.sure){const bad=want.y<FLOOR||(blocked(solidsOf(s),want.x,want.y+0.05,want.z)&&want.y<TOW-0.5);board(s,...(bad?[0,FLOOR+0.01,-5]:[want.x,want.y,want.z]));me.g=false;}want=null;
}
return {
  id:'sub',std:true,name:'Submarine',icon:'sub',about:'A big submarine for you and your friends. /sub brings one to deep water.',
  enable(){if(on)return;on=true;scanT=0;try{const q=JSON.parse((window.islandAccount?.store||localStorage).getItem(BEDKEY()));if(q&&fin(q.n,q.x,q.z))bed=q;}catch(e){}try{const q=JSON.parse((window.islandAccount?.store||localStorage).getItem(KEY));if(q&&fin(q.n,q.x,q.y,q.z,q.px,q.py,q.pz)){want=q;scan();if(SUBS.has(q.n))comeBack();}}catch(e){}},
  disable(){if(!on)return;if(me)leave();on=false;for(const s of [...SUBS.keys()])dropSub(s);for(const t of TORPS)if(t.m)G.scene.remove(t.m);for(const q of POPS)G.scene.remove(q.m);TORPS.length=POPS.length=NOISES.length=BANGS.length=0;job=weld=null;INK.clear();dirty.clear();hint.style.display=hud.style.display='none';xh.style.visibility='';if(hum)hum.g.gain.value=0;G.hulls([]);},
  join(r){const s=G.DIM===0&&r.j&&SUBS.get(r.j.n);if(!s)return false;board(s,0,FLOOR+0.01,-4.6);G.sendPos(true);return true;}, // to a friend who is aboard
  mayStop(){return [...SUBS.values()].some(s=>aboard(s).length)?'Somebody is aboard a submarine':'';},
  commands:{sub:command},harbour,spawnBay:spawn,recall,
  fleet:match?{boats:SUBS,sunk,drop(n){if(rd(n,0))wr(n,0,0);dropSub(n);},
    prepare(n,x,z,a,paint){
      makeSub(n,x,z,a,0,'');const s=SUBS.get(n);s.y=TOP-195;s.paint=paint;wr(n,13,paint);
      s.load=7;s.torp=RACKMAX;saveSub(s);
      if(match.teams[n].includes(G.MYID)){
        const i=match.teams[n].indexOf(G.MYID);
        board(s,[0,1.4,-1.4,0][i],FLOOR+.01,[-9,-5,-5,-4.5][i]);G.setYaw(s.yaw,-.08);
      }
    }}:null,
  panel(){return !!me&&(me.st===7||me.st===16||me.st===17);}, // the chart, the periscope and the weapons take the whole screen
  wheel(d){if(scoping()){zoomScope(d<0?1:-1);return true;}const s=me&&(me.st===7||me.st===17)&&SUBS.get(me.n);if(!s)return false;if(me.st===17)mapZoom(s,d*(G.touch?0.32:0.5));else zoomBy(s,d);return true;},
  breathe,breathing,wake,boxOk,beam,
  tick,walk,after,frame,act,seat,send,onPlayer,onEvent,save,
  inside:deepInside,scope,self,seated:()=>on&&!!me&&!!me.st,aboard:()=>on&&!!me,
  light(l){return deepInside()&&!scoping()?0.86-0.3*tint:l;},
  test:{SUBS,clash,reset,places,echoes,get marks(){return MARKS;},get me(){return me;},get want(){return want;},toWorld,toLocal,inHull,captainOf,aboard,depthOf,saveSub,readSub,TOP,WL,COL,SEAT,board,leave,sit,standUp,toggleHatch,scan,mySub,rock,roomAt,nearestDeep,aimed,aimedSea,scoping,lens,SEATS,TUBES,TOW,HATCH,askTube,fromSea,solidsOf,blocked,known,flush,INK,RAYS,ZOOM,CW,CH,viewAt,addMark,get marks(){return MARKS;},get todo(){return todo.length;},get aim(){return aim;},breathe,ores,mined,boxOf,power,lungs,setOver,TANKS,rackClick,TORPS,NOISES,BANGS,HOLEZ,holeAt,fire,launch,hears,loud,drawWeapons,mapFill,hides,lumps,inLump,inBoat,mapClick,mapZoom,mapMid,RING,WR,TLIFE,get tv(){return TV;},setGate,holed,tellHole,tubeUse,rackUse,sunk,stuck,awash,under,weldAim,steered,WSCR,mapGlide,drawHelm,get job(){return job;},get weld(){return weld&&weldT;},reactor,stove,bunk,lights,get cook(){return cook;}}
};
});

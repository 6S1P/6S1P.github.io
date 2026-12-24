// The submarine mod. Switched on for the whole world with /mod, a boat of your own comes with /sub.
// game.js hands over what this file may touch (G) and calls the functions returned at the end; nothing here runs while the mod is off.
//
// Everything aboard is measured from the submarine itself: x to the right, y up from the keel, z to the back (the bow is at -13, the propeller at 18).
// Who is aboard is kept, moved and sent in these numbers, so nobody shakes or slides through a wall while the boat moves.
// One computer sails the boat: the pilot's, else that of the player aboard with the lowest number. The others get its place
// and speed about five times a second and work out the rest. With nobody aboard it stands still, and only the saved numbers count.
// Saved: 256 cells for each boat in dimension 3 far away from everything, next to where shulker boxes are kept.
(window.BLOCKMODS=window.BLOCKMODS||[]).push(G=>{
'use strict';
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
      const p=pts[n],l=(glow?1:this.light(...p))*(glow?1:SH[f])*(ao?ao[n]:1);M.p.push(...p);M.c.push(tint[0]*l,tint[1]*l,tint[2]*l);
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
  group(mats){const g=new THREE.Group();for(const k in this.m){const M=this.m[k],q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(M.p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(M.c,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(M.u,2));q.setIndex(M.i);g.add(new THREE.Mesh(q,mats[k]));}return g;}
}
const B=G.B,HATCH={x:0,z:1.5,r:0.5},TOW=7,SEAT=[0,0.93,-10],TUBES=TUBEK.map(k=>k+0.5),RACKS=[0.77,1.22,1.77,2.22],AXLE=2.5;
// where one can sit: place, which way one looks, where one stands up. 1 steers the boat; 2, 3, 4 are the three tubes; 7 bends over the chart
const SEATS={1:{p:SEAT,yaw:0,pitch:-0.23,out:[-1.25,1.001,-10]},...Object.fromEntries([[6,-2.05,0],[8,-1.15,0],[9,-2.05,1],[10,-1.15,1]].map(([k,x,b])=>[k,{p:[x,0.93,b?1.7:0.3],yaw:b?0:Math.PI,pitch:-0.12,out:[-0.3,1.001,0.95]}])), // the table
  ...Object.fromEntries([[11,-3,1.57],[12,-3,2.92],[13,-1,1.57],[14,-1,2.92]].map(([k,z,y])=>[k,{p:[2.05,y-0.1,z+0.34],yaw:Math.PI,pitch:0.2,out:[1.2,1.001,z+1],bed:[2.05,y+0.13,z+1.9]}])), // the bunks
  15:{p:[-2.12,0.9,-2.42],yaw:-Math.PI/2,pitch:-0.05,out:[-1.38,1.001,-2.42]},16:{p:[0.875,1.001,-0.055],yaw:0,pitch:0,out:[0.5,1.001,-0.2]},
  5:{p:[-1.5,0.93,-5.1],yaw:Math.PI/2,pitch:-0.05,out:[-0.55,1.001,-5.1]},7:{p:[1.6,1.001,-7.5],yaw:Math.PI/2,pitch:0,out:[1.6,1.001,-7.5]}},EYE7=[-1.6,1.1,0],NOWHERE=[0,0,0];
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
  B_(-1,1.8,-9,1,2,-6,B.SPLANK);hard(-0.95,1,-8.95,0.95,1.8,-6.05);for(const x of [-0.94,0.72])for(const z of [-8.94,-6.28])b(x,1,z,x+0.22,1.8,z+0.22,B.SPRUCELOG);b(-0.65,1,-8.6,0.65,1.8,-6.4,B.SHELF);
  for(const x of [-1,0.94])b(x,2,-9,x+0.06,2.05,-6,'frame');for(const z of [-9,-6.06])b(-0.94,2,z,0.94,2.05,z+0.06,'frame');
  b(-0.05,3.75,-5.55,0.05,4,-5.45,'dark');b(-0.2,3.35,-5.7,0.2,3.75,-5.3,B.LAMP+1,[1.15,1.15,1.15]);b(-0.26,3.68,-5.76,0.26,3.8,-5.24,'frame');
  // left: the uranium scanner and its chair
  B_(-2.5,1,-6,-2.02,1.7,-4.2,'steel',DIM_,'1');b(-2.5,1.7,-6.04,-1.98,1.78,-4.16,'frame',undefined,'1');b(-2.5,1.9,-6,-2.38,3.2,-4.2,'dark',undefined,'1');for(const z of [-6.04,-4.24])b(-2.5,1.9,z,-2.34,3.24,z+0.08,'brass');b(-2.5,3.16,-6,-2.34,3.24,-4.2,'brass');
  ['red','brass','green','white'].forEach((t,i)=>b(-2.2,1.78,-4.7-i*0.25,-2.08,1.85,-4.58-i*0.25,t));chair(-1.5,-5.1,[1,0],B.WOOLK);
  // right: the board with the dials, the switch for the lights below
  b(2.38,1.92,-8.9,2.5,3.3,-6.7,'dark',undefined,'0');for(const y of [1.88,3.26])b(2.34,y,-8.94,2.5,y+0.07,-6.66,'brass');for(const z of [-8.94,-7.83,-6.73])b(2.34,1.92,z,2.5,3.3,z+0.07,'brass');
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
  b(-2,1.95,-2,-1.82,2.1,-1.94,'white');b(-2.03,2.01,-2,-1.79,2.04,-1.96,'brass');b(-1.3,1.9,-1.98,-1.2,2.5,-1.94,'blue'); // paper, a towel
  // the stove, the food chest, a shelf above them
  B_(-2.5,1,-1.87,-1.6,2,-1,B.FURN,undefined,'5');b(-1.6,1.2,-1.8,-1.57,1.75,-1.07,'dark');b(-1.58,1.8,-1.75,-1.54,1.84,-1.12,'brass');b(-2.3,2,-1.7,-1.8,2.03,-1.2,'dark');b(-2.2,2.03,-1.62,-1.9,2.2,-1.32,'steel');b(-1.9,2.12,-1.5,-1.6,2.16,-1.44,'dark'); // a pan
  hard(-2.5,1,-1,-1.5,2,0);b(-2.5,2.9,-1.86,-2.12,3,-0.05,B.SPLANK);for(let i=0;i<4;i++){const z=-1.76+i*0.42;b(-2.44,3,z,-2.18,3.26+(i%3)*0.06,z+0.27,[B.WOOLO,'white',B.MELON,B.HAY][i]);}
  // a table for four between two benches
  for(const [z0,z1,q0,q1] of [[0.02,0.5,0,0.08],[1.5,1.98,1.92,2]]){hard(-2.5,1,z0,-0.7,2.15,z1);b(-2.5,1,z0,-0.7,1.42,z1,B.SPLANK);b(-2.5,1.42,z0+0.04,-0.74,1.5,z1-0.04,B.WOOLB);b(-2.5,1.42,q0,-0.7,2.15,q1,B.SPLANK);}
  b(-2.5,1.74,0.62,-0.72,1.82,1.38,B.SPLANK);hard(-2.5,1,0.6,-0.72,1.82,1.4);b(-1.7,1,0.9,-1.5,1.74,1.1,'steel');b(-0.76,1.72,0.6,-0.7,1.84,1.4,'brass');
  for(const [x,z] of [[-2.05,0.78],[-1.15,0.78],[-2.05,1.22],[-1.15,1.22]])b(x-0.12,1.82,z-0.1,x+0.12,1.85,z+0.1,'white');b(-1.68,1.82,0.92,-1.56,2,1.04,'red');b(-1.5,1.82,1.0,-1.4,1.94,1.1,B.WOOLO);
  b(-1.62,3.3,0.96,-1.58,4,1.04,'dark');b(-1.78,3.14,0.82,-1.42,3.32,1.18,'brass');b(-1.7,3.1,0.9,-1.5,3.15,1.1,B.LAMP+1);
  b(0.62,3.82,-0.73,1.13,4,-0.22,'frame'); // here the periscope comes down
  // torpedo room: three tubes to the left, the torpedoes that fit in them to the right, the diving tanks on the wall behind
  TUBEK.forEach((k,i)=>{b(-0.5,1.94,k-0.06,-0.42,2,k+1.06,'brass');b(-0.5,3,k-0.06,-0.42,3.06,k+1.06,'brass');b(-0.5,2,k-0.06,-0.42,3,k,'brass');b(-0.5,2,k+1,-0.42,3,k+1.06,'brass');b(-0.5,3.2,k+0.2,-0.44,3.8,k+0.8,'dark',undefined,'1');});
  hard(1.65,1,3,2.5,1.8,4);
  for(const y of [1.08,1.92,2.76]){
    b(1.82,y+0.13,4.75,2.46,y+0.51,6.7,'steel');b(1.95,y,4.75,2.33,y+0.64,6.7,'steel');b(1.82,y+0.13,4.5,2.46,y+0.51,4.75,'red');b(1.95,y,4.5,2.33,y+0.64,4.75,'red');b(1.96,y+0.12,4.3,2.32,y+0.52,4.5,'red');
    b(1.8,y+0.11,5.4,2.48,y+0.53,5.6,'brass');b(1.93,y-0.02,5.4,2.35,y+0.66,5.6,'brass');b(1.99,y+0.13,6.7,2.29,y+0.51,6.95,'dark');b(2.1,y,6.85,2.18,y+0.64,7.1,'brass');b(1.82,y+0.28,6.85,2.46,y+0.36,7.1,'brass');}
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
  s.sonar=deskScreen(64,64,-1.51,0.78,0.78);s.ahead=deskScreen(160,62,0,2.02,0.78);s.helm=deskScreen(48,48,1.51,0.78,0.78);for(const q of [s.sonar,s.ahead,s.helm])desk.add(q.mesh);
  s.depth=screen(96,28,[0,3.63,-9.49],[0,0,1],2.4,0.7);
  s.fuel=screen(32,32,[2.36,2.7,-8.35],[-1,0,0],0.98,0.98);s.air=screen(32,32,[2.36,2.7,-7.25],[-1,0,0],0.98,0.98);
  s.scan=screen(80,54,[-2.37,2.52,-5.1],[1,0,0],1.68,1.13);s.chart=screen(CW,CH,[0,2.012,-7.5],[0,1,0],2.86,1.86);s.chart.mesh.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ');
  for(const q of ['depth','fuel','air','scan','chart'])inside.add(s[q].mesh);
  const put=(...a)=>inside.add(sign(...a));
  put('GALLEY',[0,3.5,-4.02],[0,0,-1]);put('BRIDGE',[0,3.5,-2.98],[0,0,1]);put('TUBES',[1,3.5,1.98],[0,0,-1]);put('GALLEY',[1,3.5,3.02],[0,0,1]);put('REACTOR',[0,3.5,8.98],[0,0,-1]);put('TUBES',[0,3.5,10.02],[0,0,1]);
  TUBES.forEach((z,i)=>put(String(i+1),[-0.43,3.5,z],[1,0,0],1/20));put('FUEL',[2.36,2.07,-8.35],[-1,0,0]);put('OXYGEN',[2.36,2.07,-7.25],[-1,0,0]);put('LIGHTS',[2.31,2.56,-10.6],[-1,0,0],1/44);put('URANIUM',[-2.01,1.4,-5.1],[1,0,0]);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(0.99,0.4,0.99),MATS.hide);cap.position.set(0,DRAFT,HATCH.z);cap.renderOrder=1;g.add(cap);
  return m;
}

// ---- pictures on the screens, dot by dot ----
const show=(s,key,fn)=>{if(s.key===key)return;s.key=key;fn(s.g,s.w,s.h);s.tex.needsUpdate=true;};
const depthOf=s=>Math.max(0,Math.round(TOP-s.y));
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
  const m=s.m.scr,d=depthOf(s),hd=headOf(s),cp=COMPASS[Math.round(hd/45)%8],t=Math.round(s.thr*20)*5;
  const ov=s.over>0?Math.ceil(s.over):0;show(m.depth,ov?'!'+ov:d+'/'+cp,(g,w,h)=>{back(g,w,h,ov&&ov%2?'#5a0c08':'#101418');if(ov){write(g,'OVERLOAD',4,4,1,'#ff5a3c');write(g,ov,w/2+20,4,4,'#ff5a3c',1);return;}write(g,'DEPTH',4,4,1,'#b07a3c');write(g,'M',64,19,1,'#b07a3c');write(g,d,61,4,4,d>150?'#ff5a3c':'#ffb84a',2);write(g,cp,82,9,2,'#8fe0cc',1);});
  show(m.helm,d+','+hd+','+t,(g,w,h)=>{back(g,w,h,'#0b1613');[['DEP',d+'M'],['HDG',String(hd).padStart(3,'0')],['ENG',t+'%']].forEach(([a,b],i)=>{write(g,a,2,i*16+5,1,'#4c9c7c');write(g,b,46,i*16+3,2,i===2&&t<0?'#ffb84a':'#8ff0c0',2);});});
  lookAhead(s,8);if(s.ah.d.length===AHN)show(m.ahead,Math.floor(performance.now()/140),(g,w,h)=>drawAhead(g,w,h,s));
  show(m.fuel,Math.round(s.fuel*120)+'.'+s.rods,(g,w,h)=>dial(g,w,h,s.fuel,'#4f9a4c',hours((s.fuel+s.rods)*FUEL_MIN)));
  const lu=Math.max(1,lungs(s));show(m.air,Math.round(s.o2*120)+'.'+lu,(g,w,h)=>dial(g,w,h,s.o2,'#3f8cc4',hours(s.o2*AIR_MIN/lu)));
  show(m.sonar,Math.floor(performance.now()/66),(g,w,h)=>drawSonar(g,w,h,s));
  show(m.scan,aboard(s).some(q=>q.st===5)?Math.floor(performance.now()/120):'0',(g,w,h)=>drawScan(g,w,h,s));
  drawChart(s,m.chart);
}

// ---- the bottom and what hangs above it, ahead of the bow, for the pilot ----
const AHN=64,AHS=2;                              // so many places, so many blocks apart
function lookAhead(s,n){ // a few places in every picture; [bottom, underside of what is above or null]
  const A=s.ah||(s.ah={d:[],i:0,beep:0}),fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),mid=Math.floor(s.y+2.5);
  while(n-->0){
    const r=15+A.i*AHS,x=Math.floor(s.x+fx*r),z=Math.floor(s.z+fz*r);let lo,hi=null;
    if(G.built(x,z)){
      const solid=y=>G.isSolid(G.getBlock(x,y,z));let y=mid;
      if(solid(y)){while(y<G.SEA+4&&solid(y))y++;lo=y;}else{while(y>0&&!solid(y))y--;lo=y+1;}
      for(y=Math.max(mid,lo);y<=G.SEA;y++)if(solid(y)){hi=y;break;}
    }else{const t=G.topAt(x,z);lo=t.h+1;if(t.cap)hi=Math.max(lo,t.cap[1]);}
    A.d[A.i]=[lo,hi];A.i=(A.i+1)%AHN;
  }
  // how far until the boat, going on like this, touches something
  const v=Math.max(1,s.vx*fx+s.vz*fz);A.hit=-1;
  if(A.d.length===AHN)for(let i=0;i<AHN;i++){const y=s.y+s.vy*(i*AHS/v)*0.6,q=A.d[i];if(q[0]>y-1||(q[1]!==null&&q[1]<Math.min(WL,y+TOW+1))){A.hit=i;break;}}
  A.warn=A.hit>=0&&s.thr>0.05&&A.hit*AHS/v<9;return A;
}
function drawAhead(g,w,h,s){
  const A=s.ah,L=26,H=h-9,deep=y=>WL-y;let max=30;for(const q of A.d)max=Math.max(max,deep(q[0])+5);max=Math.max(max,deep(s.y)+6);max=Math.ceil(max/20)*20;
  const Y=d=>3+Math.round(d/max*(H-3)),keel=deep(s.y-1),top=deep(s.y+TOW),blink=A.warn&&(performance.now()/300|0)%2===0;
  back(g,w,h,'#06140f');const st=max>100?40:20;
  for(let d=0;d<=max;d+=st){g.fillStyle='#123a2c';g.fillRect(L,Y(d),w-L,1);if(Y(d)<H-3)write(g,d,L-3,Math.max(0,Y(d)-2),1,'#4c9c7c',2);}
  for(let x=0;x<AHN;x++){
    const q=A.d[x];if(!q)continue;const X=L+6+x*2,c=A.hit>=0&&x>=A.hit&&x<A.hit+6;
    const f=Math.max(0,Y(Math.max(0,deep(q[0]))));g.fillStyle=c?'#7c2a1c':'#5a4a2c';g.fillRect(X,f,2,H-f);g.fillStyle=c?'#ff6a4a':'#e8c47c';g.fillRect(X,f,2,1);
    if(q[1]!==null){const u=Y(Math.max(0,deep(q[1])));g.fillStyle=c?'#7c2a1c':'#4a6a84';g.fillRect(X,3,2,Math.max(1,u-3));g.fillStyle=c?'#ff6a4a':'#c8e8ff';g.fillRect(X,u,2,1);}
  }
  g.fillStyle='#2f7fb8';g.fillRect(L,3,w-L,1); // the surface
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
const solidsOf=s=>{const k=(s.hatch>0.5?1:0)|(s.bath>0.5?2:0),c=s.cols||(s.cols=[]);return c[k]||(c[k]=[...COL,...(k&1?[]:[LID]),...(k&2?[]:[BDOOR])]);};
const blocked=(l,x,y,z)=>l.some(b=>overlaps(b,x,y,z,AW-1e-4,PH-1e-4));
const inHull=(x,y,z)=>y<4.3&&y>0.4&&Math.abs(x)<2.6&&z>-13&&z<15.2||(Math.abs(x)<=0.5&&Math.abs(z-HATCH.z)<=0.5&&y>=4&&y<TOW-0.05);

// ---- all submarines of this world ----
const SUBS=new Map();                // number -> boat
let on=false,me=null,meId=0,lastP=null,scanT=0,hintT=0,aim=null,hum=null,seatT=0;   // me: where I am aboard {n,x,y,z,vx,vy,vz,g,st}
const CX=6000000,cellAt=(n,k)=>[16*CX+(k&15),1+n%350,16*(n/350|0)+(k>>4)];
const rd=(n,k)=>{const m=G.NET.chunk(3,CX,n/350|0),c=m&&m.get((1+n%350)*256+k);return c?c[0]:0;};
const wr=(n,k,v)=>{v=clamp(Math.round(v),0,32767);if(rd(n,k)!==v)G.NET.edit(3,...cellAt(n,k),v);};
const big=(n,k)=>rd(n,k)*32768+rd(n,k+1),wrBig=(n,k,v)=>{v=Math.round(v);wr(n,k,Math.floor(v/32768));wr(n,k+1,v%32768);};
const OFF=2**29;
function owner(){ // a number for this browser, so that your boat stays yours
  if(meId)return meId;try{meId=+localStorage.getItem('blockcraft.me')||0;if(!meId){meId=1+Math.floor(Math.random()*(2**30-2));localStorage.setItem('blockcraft.me',meId);}}catch(e){meId=1+Math.floor(Math.random()*(2**30-2));}return meId;
}
function readSub(n){
  const x=(big(n,3)-OFF)/16,z=(big(n,5)-OFF)/16,y=rd(n,7)/32,yaw=rd(n,8)/32768*TAU;let who='';for(let i=0;i<16;i++){const c=rd(n,32+i);if(!c)break;who+=String.fromCharCode(c);}
  return {x,y:y>TOP-1.2?TOP:y,z,yaw,fuel:rd(n,9)/10000,o2:rd(n,10)/10000,flags:rd(n,11),rods:Math.min(NRODS,rd(n,12)),rack:[0,1,2,3].map(i=>Math.min(TANKS,rd(n,16+i)-1)),own:big(n,1),who};
}
function saveSub(s){
  if(!s||!fin(s.x,s.y,s.z,s.yaw))return;const n=s.n;wrBig(n,3,s.x*16+OFF);wrBig(n,5,s.z*16+OFF);wr(n,7,s.y*32);wr(n,8,(((s.yaw%TAU)+TAU)%TAU)/TAU*32767);wr(n,9,s.fuel*10000);wr(n,10,s.o2*10000);wr(n,11,s.light?1:0);wr(n,12,s.rods);for(let i=0;i<4;i++)wr(n,16+i,s.rack[i]+1);s.savedAt=performance.now();
}
function scan(){ // look through the saved boats, once a second
  for(let cz=0;cz<3;cz++){
    const m=G.NET.chunk(3,CX,cz);if(!m)continue;
    for(let i=0;i<350;i++){
      const n=cz*350+i,c=m.get((1+i)*256),alive=c&&c[0]>0,s=SUBS.get(n);
      if(!alive){if(s)dropSub(n);continue;}
      const q=readSub(n);if(q.x<-1.6e7)continue; // not all of it has arrived
      if(!s)SUBS.set(n,{n,x:q.x,y:q.y,z:q.z,yaw:q.yaw,vx:0,vy:0,vz:0,yawV:0,thr:0,fuel:q.fuel,o2:q.o2,light:!!(q.flags&1),rods:q.rods,rack:q.rack,over:0,own:q.own,who:q.who,hatch:0,hatchTo:0,bob:0,dyaw:0,net:null,netT:0,m:null,tubes:newTubes(),view:newView()});
      else{s.own=q.own;s.who=q.who;if(!aboard(s).length&&!(performance.now()-s.netT<4000)){if(Math.hypot(q.x-s.x,q.y-s.y,q.z-s.z)>0.1){s.x=q.x;s.y=q.y;s.z=q.z;}s.yaw=q.yaw;s.fuel=q.fuel;s.o2=q.o2;s.light=!!(q.flags&1);s.rods=q.rods;s.rack=q.rack;s.vx=s.vy=s.vz=s.yawV=s.thr=0;}}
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

// ---- sonar: goes round once in four seconds, sees the bottom, rock, animals, divers, other boats, and the places the scanner has found ----
const SNR=30,SNB=3.2,SNT=4,SNN=64,RAYS=[];       // dots from the middle to the rim, blocks per dot, seconds for one turn
for(let z=-SNR;z<=SNR;z++)for(let x=-SNR;x<=SNR;x++)if(x*x+z*z<=SNR*SNR)RAYS.push([x,z,(Math.atan2(x,-z)+TAU)%TAU]);
RAYS.sort((a,b)=>a[2]-b[2]);
const mod=(a,n)=>((a%n)+n)%n;
function echoes(s){ // what gives an echo of its own: [x, z, kind]  1 fish, 2 something big, 3 diver, 4 submarine, 5 a place on the chart
  const l=[];
  for(const m of G.swimmers(110))l.push([m.x,m.z,m.kind==='fish'?1:2]);
  for(const r of G.REM.values())if(r.dim===0&&!r.dead&&!(r.j&&r.j.n===s.n)&&r.active&&r.y<G.SEA+1)l.push([r.x,r.z,3]);
  for(const q of SUBS.values())if(q!==s)l.push([q.x,q.z,4]);
  for(const q of MARKS)if((q.k===3||q.k>6)&&Math.hypot(q.x-s.x,q.z-s.z)<110)l.push([q.x,q.z,5]);
  return l;
}
function sweep(s,dt){
  const o=s.snr||(s.snr={i:0,q:0,x:new Int32Array(SNN*SNN).fill(1e9),z:new Int32Array(SNN*SNN),v:new Uint8Array(SNN*SNN),t:new Float64Array(SNN*SNN),blips:[],list:[]}),now=performance.now();
  o.q=Math.min(o.q+dt/SNT*RAYS.length,RAYS.length/8);const n=Math.floor(o.q);if(!n)return;o.q-=n;
  const mx=Math.floor(s.x/SNB),mz=Math.floor(s.z/SNB),keel=Math.floor(s.y-1),top=Math.min(G.SEA,Math.floor(s.y+TOW));
  let a0=RAYS[o.i][2],a1=a0,wrap=false;
  for(let k=0;k<n;k++){
    const r=RAYS[o.i];a1=r[2];const wx=mx+r[0],wz=mz+r[1],x=Math.floor((wx+0.5)*SNB),z=Math.floor((wz+0.5)*SNB),t=G.topAt(x,z),c=mod(wx,SNN)+mod(wz,SNN)*SNN;
    let hit=t.h>=keel||(t.cap&&t.cap[1]<=top);
    if(G.built(x,z)){hit=false;for(let y=keel;y<=top&&!hit;y++)hit=G.isSolid(G.getBlock(x,y,z));} // here also what somebody has built or dug
    const under=keel-t.h;o.x[c]=wx;o.z[c]=wz;o.v[c]=hit?5:under<5?4:under<14?3:under<32?2:1;o.t[c]=now;
    ink(x>>3,z>>3);
    if(++o.i>=RAYS.length){o.i=0;wrap=true;}
  }
  if(wrap||!o.list.length){o.list=echoes(s);if(wrap&&me&&me.n===s.n&&me.z<-3.5&&inside()){SND.tone({f:1180,dur:0.9,vol:0.05,slide:0.99,atk:0.01});[0.55,1.05,1.6].forEach((at,i)=>SND.tone({f:1172-i*4,dur:0.8,vol:0.016/(1+i),atk:0.12,at}));} // the ping, and how it comes back
    }
  for(const e of o.list){const dx=e[0]-s.x,dz=e[1]-s.z;if(Math.hypot(dx,dz)>SNR*SNB)continue;const a=(Math.atan2(dx,-dz)+TAU)%TAU;if(wrap?a>=a0||a<a1:a>=a0&&a<a1)o.blips.push({x:e[0],z:e[1],k:e[2],t:now});}
  o.blips=o.blips.filter(b=>now-b.t<SNT*1050);
}
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)],GREEN=['#06140f','#0e3b2a','#17694a','#25986a','#4cd48e','#e4fff0'].map(hex);
const BLIP=[null,['#58c8ff',0],['#ffb84a',1],['#ffe27a',1],['#ff8a3c',2],['#ff6a4a',2]];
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
  if(o)for(const b of o.blips){const [x,y]=at(b.x,b.z),[c,r]=BLIP[b.k];if(Math.hypot(x-C,y-C)>SNR)continue;g.globalAlpha=Math.max(0.35,1-(now-b.t)/5000);g.fillStyle=c;if(r===2){g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5);g.fillRect(x-1,y-1,3,3);}else g.fillRect(x,y,1+r,1+r);}
  g.globalAlpha=1;g.fillStyle='#8ff0c0';g.fillRect(31,29,2,6);g.fillRect(30,31,4,2);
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
const INKS=['#d3e0c0','#b4d2c2','#93bdc0','#72a2b4','#5488a2','#3f6c8c','#305474','#263f5e'].map(hex),DEEP=[4,11,22,36,54,74,96],band=h=>{const d=G.SEA-h;let i=0;while(i<7&&d>DEEP[i])i++;return i;};
const newView=()=>({x:0,z:0,l:1,f:true}),viewAt=s=>{const v=s.view,b=ZOOM[v.l];return [Math.floor((v.f?s.x:v.x)/b)-CW/2,Math.floor((v.f?s.z:v.z)/b)-CH/2,b];};
const page=(l,x,z)=>{const k=l+','+x+','+z;let p=PAGES.get(k);if(!p){if(PAGES.size>900)PAGES.clear();PAGES.set(k,p=new Int16Array(1024).fill(-1));}return p;};
function soundings(){ // the depths that are still missing, about a millisecond in every picture
  if(!todo.length)return;const t=performance.now();
  while(todo.length&&performance.now()-t<1){for(let i=0;i<4&&todo.length;i++){const [p,k,x,z]=todo.pop();if(p[k]<0){const q=G.topAt(x,z);p[k]=q.cap?1000:Math.max(0,q.h);}}}
  if(!todo.length||t-(soundings.t||0)>150){soundings.t=t;pageV++;}
}
const HT=new Int16Array((CW+1)*(CH+1)),grain=[];for(let i=0;i<CW*CH;i++)grain.push(rnd());
function drawPaper(m,ox,oz,l){
  const b=ZOOM[l],W=CW+1,want_=[];
  for(let y=0;y<=CH;y++){
    const iz=oz+y,z=Math.floor((iz+0.5)*b),cz=z>>3,wz=Math.floor(cz/5);let p=null,pt=1e9,w=0,wl=1e9;
    for(let x=0;x<=CW;x++){
      const ix=ox+x,X=Math.floor((ix+0.5)*b),cx=X>>3,wx=Math.floor(cx/3);if(wx!==wl){wl=wx;w=known(wx,wz);}
      if(!(w>>(cx-wx*3+(cz-wz*5)*3)&1)){HT[y*W+x]=-1;continue;}
      if(ix>>5!==pt){pt=ix>>5;p=page(l,pt,iz>>5);}const k=(iz&31)*32+(ix&31);if(p[k]<0&&want_.length<6000)want_.push([p,k,X,z]);HT[y*W+x]=p[k];
    }
  }
  todo=want_;
  const img=m.paper||(m.paper=m.g.createImageData(CW,CH)),d=img.data;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){
    const i=y*W+x,h=HT[i],r=HT[i+1],u=HT[i+W],q=grain[y*CW+x],e=Math.min(x,y,CW-1-x,CH-1-y);let c;
    if(e<EDGE)c=e<1||(e<3&&q<0.3)?[184,154,98]:e===4?[138,100,52]:[230,212,164];
    else if(h<0||((r<0||u<0)&&q<0.4))c=((ox+x)&31)===0||((oz+y)&31)===0?[211,189,136]:q<0.16?[221,200,150]:[230,212,164];
    else if(h>=1000)c=r<1000||u<1000?[150,178,190]:[244,246,240];
    else{const land=h>=G.SEA,n=r<0?h:r,o=u<0?h:u;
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
  const X=x=>Math.round(x/m.b-m.ox),Y=z=>Math.round(z/m.b-m.oz),boats=[...SUBS.values()].map(q=>[q,X(q.x),Y(q.z)]);
  const key=[m.rev,boats.map(q=>[q[1],q[2],Math.round(q[0].yaw*8)]).join(),MARKS.map(q=>q.i+'.'+q.k).join(),nav?[Math.round(nav.cur.x),Math.round(nav.cur.y),nav.kind].join():''].join('/');
  show(m,key,g=>{
    g.putImageData(m.paper,0,0);const E=EDGE+3,on_=(x,y)=>x>=E&&y>=E&&x<CW-E&&y<CH-E;
    const c=CW-20,d=21;for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?5:9;line(g,c,d+3,c+Math.sin(a)*q,d+3-Math.cos(a)*q,i===0?'#b03a24':'#6a4a26');}write(g,'N',c+0.5,d-13,1,'#b03a24',1);
    g.fillStyle='#4a3018';g.fillRect(12,CH-12,33,1);g.fillRect(12,CH-14,1,3);g.fillRect(44,CH-14,1,3);write(g,32*m.b+'M',12,CH-20,1,'#4a3018');
    for(const q of MARKS){const x=X(q.x),y=Y(q.z);if(on_(x,y))stamp(g,q.k,x,y);}
    for(const [q,x,y] of boats)if(q!==s&&on_(x,y))dart(g,x,y,q.yaw,'#5a3414');
    const [,x,y]=boats.find(q=>q[0]===s);
    if(on_(x,y)){const r=SNR*SNB/m.b;if(r>7){g.fillStyle='#8a3a28';const n=Math.max(12,Math.round(r*1.1));for(let i=0;i<n;i++){const a=i/n*TAU,px=Math.round(x+Math.cos(a)*r),py=Math.round(y+Math.sin(a)*r);if(px>EDGE&&py>EDGE&&px<CW-EDGE-1&&py<CH-EDGE-1)g.fillRect(px,py,1,1);}}dart(g,x,y,s.yaw,'#b8281a');}
    else{g.fillStyle='#b8281a';g.fillRect(clamp(x,E,CW-E)-2,clamp(y,E,CH-E)-2,4,4);} // that way
    if(nav){
      const px=Math.round(nav.cur.x),py=Math.round(nav.cur.y);g.fillStyle='#2a1a0c';for(const [a,e,w,h] of [[-5,0,4,1],[2,0,4,1],[0,-5,1,4],[0,2,1,4]])g.fillRect(px+a,py+e,w,h);
      const h=HT[py*(CW+1)+px],wx=Math.round((m.ox+px+0.5)*m.b),wz=Math.round((m.oz+py+0.5)*m.b),t=wx+' '+wz+(h<0?'':h>=1000?' ICE':h>=G.SEA?' LAND':' '+(G.SEA-h)+'M');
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
const tank=()=>{const b=G.body;return b&&b.t===G.TANK?b:null;},clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function breathe(dt){ // true: the air comes from the tank
  const t=on&&tank();if(!t||t.d>=TANKS)return false;tankAt=performance.now();
  if((tankT+=dt)>=1){
    tankT-=1;t.d++;const left=TANKS-t.d,beep=n=>{for(let i=0;i<n;i++)SND.tone({f:1480,dur:0.12,vol:0.26,type:'square',filter:3000,at:i*0.22});};
    if(left===120){beep(3);G.toast('2 minutes of air left in the tank');}else if(left===60||left===30)beep(2);else if(left<=10&&left>0)beep(1);else if(left===0){beep(4);G.toast('The diving tank is empty');}
    if(left%4===0)SND.noise({f:left%8?900:500,q:0.8,dur:0.5,vol:0.05});G.changed();
  }
  return true;
}
const hud=document.createElement('div');hud.style.cssText='position:absolute;left:50%;bottom:118px;transform:translateX(-50%);color:#9fe8ff;font-size:13px;font-weight:bold;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:nowrap;display:none';document.getElementById('ui').appendChild(hud);
let rackT=0;
function getTank(a){const s={t:G.TANK,n:1,d:clamp(TANKS-Math.round(a),0,TANKS)};if(!G.body)G.wear(s);else G.giveOrDrop(s.t,1,s.d);SND.noise({f:1400,q:1.2,dur:0.14,vol:0.25});SND.tone({f:260,dur:0.12,vol:0.14,type:'triangle'});}
function myTank(){const b=tank(),h=G.held();if(b){G.wear(null);return b;}if(h&&h.t===G.TANK){G.clearHeld();return h;}return null;}
function rackClick(s,i){ // the sailing computer decides, so that a tank never goes to two people
  const t=performance.now(),a=s.rack[i];if(t-rackT<600||ASK.size)return;rackT=t;
  if(a>=0){if(G.body&&G.room(G.TANK)<1){G.toast('You have no room for it');return;}ask(s,{k:0,i});}
  else{const q=myTank();if(!q){G.toast('Diving tanks hang here and fill up');return;}const v=TANKS-(q.d||0);ask(s,{k:1,i,a:v});SND.noise({f:700,q:1.5,dur:0.12,vol:0.25});}
}
// Racks and reactor belong to the computer that sails the boat. A question goes out again until the answer is there; the same
// question is never done twice. Without an answer one gets back what one gave.
const ASK=new Map(),DONE=new Map();let askN=Math.floor(Math.random()*1e6);
function decide(s,q){ // k 0: take a tank from rack i, 1: hang one up with a seconds of air, 2: uranium into the reactor. Answers with the tank that comes back, -1 for none; -2: uranium does not fit
  if(q.k===2){if(s.rods>=NRODS)return -2;s.rods++;saveSub(s);return -1;}
  let a=q.k===1?q.a:s.rack[q.i];if(q.k===1){const i=[q.i,0,1,2,3].find(v=>s.rack[v]<0);if(i!==undefined){s.rack[i]=a;a=-1;}}else s.rack[q.i]=-1; // no place any more: it comes back
  saveSub(s);return a;
}
function answer(q,v){if(v>=0)getTank(v);else if(v===-2)G.giveOrDrop(G.URANI,1);}
function ask(s,q){if(s.mine)return answer(q,decide(s,q));q.b=s.n;q.t0=performance.now();q.at=0;ASK.set(++askN,q);asking();}
function asking(){
  const t=performance.now();for(const [n,q] of ASK){const s=SUBS.get(q.b);
    if(s&&s.mine&&t-q.t0>1500){ASK.delete(n);answer(q,decide(s,q));continue;} // now it is me who sails
    if(!s||t-q.t0>15000){ASK.delete(n);answer(q,q.k===1?q.a:q.k===2?-2:-1);continue;}
    if(t-q.at>1200){q.at=t;G.NET.event({t:'subask',b:q.b,q:n,k:q.k,i:q.i|0,a:q.a||0});}}
}
function asked(s,m,id){
  if(!s||!s.mine||!fin(m.q,m.a)||![0,1,2].includes(m.k)||!Number.isInteger(m.i)||m.i<0||m.i>3)return;const k=id+':'+m.q;
  if(!DONE.has(k)){DONE.set(k,decide(s,{k:m.k,i:m.i,a:clamp(m.a,0,TANKS)}));if(DONE.size>200)DONE.delete(DONE.keys().next().value);}
  G.NET.event({t:'subans',to:id,q:m.q,v:DONE.get(k)});
}
// the reactor
function reactor(s){
  const h=G.held();if(!h||h.t!==G.URANI){G.toast('Fuel for '+hours((s.fuel+s.rods)*FUEL_MIN)+(s.rods?', '+s.rods+' uranium waiting':'')+'. Hold uranium and click to add some');return;}
  if(s.rods>=NRODS){G.toast('The reactor is full');return;}
  G.useHeld();ask(s,{k:2,i:0});
  SND.tone({f:180,dur:0.5,vol:0.25,slide:1.8});SND.noise({f:900,q:2,dur:0.2,vol:0.2});
}
function lights(s){if(!s.light&&!power(s)){G.toast('No power');return;}s.light=!s.light;G.NET.event({t:'sublight',b:s.n,o:s.light?1:0});SND.tone({f:s.light?900:600,dur:0.05,vol:0.2,type:'square',filter:2400});}
// chests that belong to the boat: 0 food, 1 ore, 2 and 3 uranium
const BOXN=4,boxOf=(s,i)=>({x:6300000+s.n,y:1+i,z:0,sub:s.n,box:i,title:['FOOD CHEST','ORE STORAGE','URANIUM STORAGE','URANIUM STORAGE'][i]}),BOXAT=[[-2,-0.5],[2.05,3.5],[2.05,10.5],[2.05,11.5]];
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
function bunk(s){bed={n:s.n,x:G.spawnPt.x,z:G.spawnPt.z};try{localStorage.setItem(BEDKEY(),JSON.stringify(bed));}catch(e){}SND.noise({f:500,q:0.6,dur:0.3,vol:0.2});G.toast('You wake up here if you die');}
function wake(){const s=on&&bed&&SUBS.get(bed.n);if(!s||s.over>0||bed.x!==G.spawnPt.x||bed.z!==G.spawnPt.z)return false;board(s,0.9,FLOOR+0.01,-1);return true;} // a bed ashore since then counts more

// ---- uranium: the scanner on the left wall knows roughly where, and only while somebody sits at it ----
const SCANR=420,mined=c=>{const m=G.NET.chunk(0,c[0]>>4,c[2]>>4),e=m&&m.get((c[0]&15)+(c[2]&15)*16+c[1]*256);return !!e&&e[0]!==G.URAN;};
function ores(s){const t=performance.now();if(t-(s.oreT||-1e9)>1000){s.oreT=t;s.ores=G.uranNear(s.x,s.z,SCANR).filter(d=>d.cells.some(c=>!mined(c))).map(d=>({d,r:Math.hypot(d.x-s.x,d.z-s.z)})).sort((a,b)=>a.r-b.r);}return s.ores;}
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
    if((geigN-=dt)<=0){geigN=0.4;geigD=99;for(const d of G.uranNear(P.x,P.z,60))for(const c of d.cells)if(!mined(c))geigD=Math.min(geigD,Math.hypot(c[0]+0.5-P.x,c[1]+0.5-P.y-1,c[2]+0.5-P.z));}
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
  const pilot=me.st===1&&G.playing&&!G.busy,k=G.keys;let turn=0,up=0;
  if(pilot){
    const f=clamp((k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY,-1,1);turn=clamp((k.KeyA?1:0)-(k.KeyD?1:0)-G.joyX,-1,1);up=(k.Space||touch.up?1:0)-(k.KeyC||touch.down?1:0);
    if(Math.abs(turn)<0.15)turn=0;
    if(Math.abs(f)>0.3){const o=s.thr;if(s.hold>0)s.hold-=dt;else{s.thr=clamp(s.thr+f*dt*0.45,-0.5,1);if(o*s.thr<0){s.thr=0;s.hold=0.35;SND.tone({f:900,dur:0.05,vol:0.12,type:'square',filter:2000});}else if(Math.floor(o*10)!==Math.floor(s.thr*10))SND.tone({f:1300,dur:0.02,vol:0.06,type:'square',filter:2600});}}else s.hold=0;
  }else if(!aboard(s).some(q=>q.st===1))s.thr*=Math.exp(-2.5*dt);
  if(Math.abs(s.thr)<0.004&&!pilot)s.thr=0;
  if(up<0&&s.hatchTo){if(inShaft(s)){up=0;say(s,'Somebody is in the hatch');}else{s.hatchTo=0;tellHatch(s);}}
  if(s.hatch>0.02&&surfaced(s))up=Math.max(0,up);
  if(!power(s))s.thr=0;
  // heavy: it takes long to get going and long to stop
  const fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw),along=s.vx*fx+s.vz*fz,want=s.thr*SPEED,a=ease(want*along<0||Math.abs(want)<Math.abs(along)?0.22:0.3,dt),v=along+(want-along)*a;
  s.vx=fx*v;s.vz=fz*v;s.vy+=(up*SINK-s.vy)*ease(0.8,dt);if(Math.abs(s.vy)<0.004&&!up)s.vy=0;
  s.yawV+=(turn*TURN*(0.35+0.65*Math.min(1,Math.abs(v)/4))*(v<-0.5?-1:1)-s.yawV)*ease(0.9,dt);if(Math.abs(s.yawV)<0.0004&&!turn)s.yawV=0;
  let y=s.y+s.vy*dt;if(y>TOP){y=TOP;if(s.vy>1.2){SND.noise({f:500,q:0.5,dur:1.1,vol:0.35,type:'lowpass',sweep:0.4});s.splash=1;}s.vy=0;}
  let x=s.x+s.vx*dt,z=s.z+s.vz*dt;const yw=s.yaw+s.yawV*dt,c0=clash(s,s.x,s.y,s.z,s.yaw);
  if(c0>0.3){let o=null,d=1e9;for(const q of SUBS.values())if(q!==s&&Math.hypot(q.x-s.x,q.z-s.z)<d){d=Math.hypot(q.x-s.x,q.z-s.z);o=q;}const l=toLocal(o,s.x,s.y,s.z)[0],e=(l<0?-1:1)*1.6*dt;x+=e*Math.cos(o.yaw);z-=e*Math.sin(o.yaw);} // two in one place: they slide apart
  if(x===s.x&&y===s.y&&z===s.z&&yw===s.yaw)return;
  const n0=()=>s.n0===undefined?s.n0=rock(s.x,s.y,s.z,s.yaw,99):s.n0,free=(a,b,c,w)=>{const n=rock(a,b,c,w,99);if((n===0||n<=n0())&&(c0>0.3||clash(s,a,b,c,w)<=c0+0.001))return s.hitN=n,true;return false;};
  const hit=f=>{const v=Math.hypot(s.vx,s.vz)*(f&1?1:0)+Math.abs(s.vy)*(f&2?1:0);if(v>0.9&&!(s.bumpT>0))bump(s,v);if(f&1)s.vx=s.vz=0;if(f&2)s.vy=0;if(f&4)s.yawV=0;};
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
      if(!s.mine){s.mine=true;s.net=null;}
      if(G.active)sail(s,dt);
      supplies(s,dt);
      const moved=Math.hypot(s.x-(s.sx||0),s.y-(s.sy||0),s.z-(s.sz||0))>0.4||Math.abs(angDiff(s.yaw,s.sw||0))>0.02;
      if(moved&&t-(s.savedAt||0)>8000){saveSub(s);s.sx=s.x;s.sy=s.y;s.sz=s.z;s.sw=s.yaw;}
    }else{
      if(s.mine){s.mine=false;}
      const q=s.net;
      if(q&&cap){ // go on as the captain's computer said last, and quietly correct the difference
        const age=(t-s.netT)/1000,f=age>1.6?Math.exp(-(age-1.6)*2):1;q.x+=q.vx*f*dt;q.y=Math.min(TOP,q.y+q.vy*f*dt);q.z+=q.vz*f*dt;q.yaw+=q.yawV*f*dt;
        if(Math.hypot(q.x-s.x,q.y-s.y,q.z-s.z)>12){s.x=q.x;s.y=q.y;s.z=q.z;s.yaw=q.yaw;}
        const k=ease(2.6,dt);s.x+=q.vx*f*dt+(q.x-s.x)*k;s.y+=q.vy*f*dt+(q.y-s.y)*k;s.z+=q.vz*f*dt+(q.z-s.z)*k;s.yaw+=q.yawV*f*dt+angDiff(q.yaw,s.yaw)*k;
        s.vx=q.vx;s.vy=q.vy;s.vz=q.vz;s.yawV=q.yawV;s.thr=q.thr;s.fuel=q.fuel;s.o2=q.o2;s.light=q.light;
      }else if(!cap){s.vx=s.vy=s.vz=s.yawV=s.thr=0;}
    }
    if(s.hatchTo&&!surfaced(s))s.hatchTo=0;
    s.hatch+=(s.hatchTo-s.hatch)*ease(4,dt);if(Math.abs(s.hatch-s.hatchTo)<0.01)s.hatch=s.hatchTo;
    s.bob=surfaced(s)?Math.sin(t*0.0009+s.n)*0.05:0;s.dyaw=angDiff(s.yaw,oy);moveTubes(s,dt);countdown(s,dt);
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
function tellTube(s,i,to){const u=s.tubes[i];if(u.to===to)return;u.to=to;u.wait=0;G.NET.event({t:'subtube',b:s.n,i,o:to});}
// One lies in a tube and moves through it oneself: me.x goes from the room (-0.5) to the sea (-3.5). me.back: on the way into the boat.
// As soon as the whole body is inside, the door behind shuts, the water comes or goes, and the other door opens.
const TIN=-1.45,TOUT=-2.55;
function askTube(s,i){ // from the room
  if(inTube(s,i)){G.toast('Somebody is in tube '+(i+1));return;}
  me.tube=i;tellTube(s,i,1);
}
function fromSea(s,i){ // from the water: the same tube, the other door
  if(inTube(s,i)){G.toast('Somebody is in tube '+(i+1));return;}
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
  if(s){const [a,b]=spin(s,vx,vz);P.vx=a+s.vx;P.vy=vy;P.vz=b+s.vz;if(!crew(s).length){s.vx=s.vy=s.vz=s.yawV=s.thr=0;saveSub(s);}}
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
  const k=G.shakeNow(dt);c.position.set(e[0]+(Math.random()-0.5)*0.12*k,e[1]-P.lift-P.low+Math.sin(bobP*2)*0.045*bob+(Math.random()-0.5)*0.12*k,e[2]);c.rotation.set(G.pitch+(-Math.PI/2-G.pitch)*me.bend,G.yaw,Math.sin(bobP)*0.009*bob);
  if(G.third&&me.st!==7&&me.st!==16){ // from behind, but never through a wall of the boat
    const d=G.third===1?1:-1,cp=Math.cos(G.pitch),y=G.yaw-s.yaw,v=[Math.sin(y)*cp*d,-Math.sin(G.pitch)*d,Math.cos(y)*cp*d],l=solidsOf(s);let t=0.3;
    for(;t<4;t+=0.1){const x=me.x+v[0]*t,q=me.y+me.eh+v[1]*t,z=me.z+v[2]*t;if(l.some(b=>x>b[0]-0.12&&x<b[3]+0.12&&q>b[1]-0.12&&q<b[4]+0.12&&z>b[2]-0.12&&z<b[5]+0.12))break;}
    t=Math.max(0,t-0.15);me.tight=t<0.7;if(me.tight)t=0;const w=toWorld(s,me.x+v[0]*t,me.y+me.eh+v[1]*t,me.z+v[2]*t);c.position.set(...w);if(G.third===2)c.rotation.set(-G.pitch,G.yaw+Math.PI,0);
  }
  G.fov(me.st===7?66:72,dt);
}
const inside=()=>!!me&&(isTube(me.st)?!flooded():inHull(me.x,me.y+0.3,me.z));
function gone(s){ // died, or was taken somewhere else: not aboard any more
  if(s&&G.DIM===0&&!G.dead&&!G.seated&&!(lastP&&Math.hypot(P.x-lastP[0],P.y-lastP[1],P.z-lastP[2])>1.5))return false;
  me=null;lastP=null;touchShow(false);if(s&&!crew(s).length){s.vx=s.vy=s.vz=s.yawV=s.thr=0;saveSub(s);}G.sendPos(true);return true;
}
function walk(dt){ // instead of the usual walking, true if it is done
  if(!on||!me)return false;
  const s=SUBS.get(me.n);
  if(gone(s))return false;
  const inn=inside(),k=G.keys;if(P.fly){if((inn||me.st)&&!G.spec)P.fly=false;else{leave();return false;}}
  if(flooded()||(inn&&foul(s))){if(!breathe(dt))G.choke(dt);}else G.calm(dt);
  if(isTube(me.st))return crawl(s,dt);
  if(me.tube!==undefined){const u=s.tubes[me.tube];if(Math.hypot(me.x+0.3,me.z-TUBES[me.tube])>2.6||u.to!==1)me.tube=undefined;}
  if(me.st){
    const o=crew(s).find(r=>r.j.st===me.st&&r.id<G.MYID);if(o){standUp();G.toast(o.name+' was quicker');}
    else if((k.ShiftLeft||k.ShiftRight)&&seatT<=0){standUp();}
    else{seatT-=dt;[me.x,me.y,me.z]=SEATS[me.st].p;if(me.st===16){const a=G.yaw-s.yaw;me.x=SCOPE[0]+Math.sin(a)*0.42;me.z=SCOPE[1]+Math.cos(a)*0.42;}else if(isBed(me.st)&&!G.dayOnly&&k.Space&&!G.busy&&seatT<=0){seatT=2;G.sleep();}if(me.st===7)chartKeys(s,dt);P.vx=P.vy=P.vz=0;P.onGround=true;put(s);camera(s,dt,0);return true;}
  }
  let mx=0,mz=0;if(!G.busy){mz=(k.KeyW?1:0)-(k.KeyS?1:0)-G.joyY;mx=(k.KeyD?1:0)-(k.KeyA?1:0)+G.joyX;}const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
  if(mouths(s,mz))return crawl(s,dt);
  const y=G.yaw-s.yaw,sneak=!!k.KeyC,run=(k.ShiftLeft||k.ShiftRight||G.sprint)&&!sneak&&(G.food>6||!G.survival),sp=run?6.4:sneak?1.4:4.3,tx=(-Math.sin(y)*mz+Math.cos(y)*mx)*sp,tz=(-Math.cos(y)*mz-Math.sin(y)*mx)*sp;
  const l=solidsOf(s),shaft=Math.abs(me.x)<0.5&&me.z>HATCH.z-0.65&&me.z<HATCH.z+0.5&&me.y<TOW-0.001,rungs=Math.abs(me.x)<0.7&&me.z>4&&me.z<4.6&&me.y>4.4&&me.y<TOW-0.001;
  me.lad=shaft||rungs;
  const b=ease(me.g?16:5,dt);me.vx+=(tx-me.vx)*b;me.vz+=(tz-me.vz)*b;let half=0;
  if(k.Space&&me.g&&!me.lad&&!G.busy){me.vy=8.2;me.g=false;}
  if(mz<=0||(me.g&&me.y<2))me.down=false; // walked in from the deck: down, until W is let go
  me.vy-=24*dt;half=12*dt;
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
  if(!inside()){const sea=WL-s.y-s.bob;if(Math.abs(me.x)>3.75||me.z<-15.2||me.z>18.2||me.y<3.4||sea>me.y+1.05){put(s);leave(me.vx,Math.min(0,me.vy),me.vz);G.camAt();return true;}}
  P.vx=P.vy=P.vz=0;P.onGround=me.g;put(s);camera(s,dt,bob);return true;
}
function standUp(){const q=SEATS[me.st];if(!q)return;if(me.st===7)G.setYaw(G.yaw,-0.6);glide(()=>{me.st=0;[me.x,me.y,me.z]=q.out;});me.vx=me.vy=me.vz=0;touchShow(false);const s=SUBS.get(me.n);if(s)put(s);SND.tone({f:300,dur:0.1,vol:0.14,type:'triangle',slide:0.6});G.sendPos(true);}
function sit(s,st=1){
  if(crew(s).some(r=>r.j.st===st)){G.toast(st===1?'Somebody else steers':st===7?'Somebody is at the chart':st===16?'Somebody is at the periscope':isBed(st)?'Somebody lies there':'Somebody sits there');return;}
  const q=SEATS[st];if(st===7){me.cur={x:CW/2,y:CH/2};me.kind=me.kind||1;readMarks();}glide(()=>{me.st=st;[me.x,me.y,me.z]=q.p;});me.tube=undefined;seatT=0.4;G.setYaw(st===16?G.yaw:s.yaw+q.yaw,q.pitch);me.zm=0;delete G.keys.ShiftLeft;delete G.keys.ShiftRight;touchShow(true,st===1||st===7);SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});
  if(st!==7&&st!==16)G.toast(st!==1?(G.touch?isBed(st)&&!G.dayOnly?PX.c.up+' sleeps until morning, '+PX.c.x+' stands up':PX.c.x+' stands up':isBed(st)&&!G.dayOnly?'SHIFT stands up, SPACE sleeps until morning':'SHIFT stands up'):G.touch?'Stick: engine and turning   '+PX.c.fly+' '+PX.c.dive+' up, down   '+PX.c.x+' stands up':'W / S engine, A / D turn, SPACE up, C down, SHIFT stands up');G.sendPos(true);
}

// ---- in the water beside it: the hull is solid, and its deck can be climbed ----
function pushOut(s,o,w,h,climb){ // o: {x,y,z} in the world; true: on top of the deck now
  let [x,y,z]=toLocal(s,o.x,o.y,o.z),moved=false;const sea=WL-s.y-s.bob;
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
    if(Math.hypot(s.x-P.x,s.z-P.z)>30||Math.abs(s.y+4-P.y)>16)continue;
    if(swimIn(s))return;
    if(!G.seated){const q=pushOut(s,P,PW,G.myH,P.fly?P.vy<-1:P.vy<4);if(Array.isArray(q)){const v=P.vy;P.fly=false;G.swim(false);board(s,...q);me.vy=Math.min(0,v);G.sendPos(true);return;}if(q){P.vx*=0.6;P.vz*=0.6;if(P.vy<0)P.vy*=0.6;G.camAt();}}
  }
}
function floatOff(){for(const s of SUBS.values())for(const k of G.boats())if(k.dim===0&&Math.hypot(s.x-k.x,s.z-k.z)<26&&Math.abs(k.y-s.y-DRAFT)<4){const y=k.y;if(pushOut(s,k,0.9,0.5,false)){k.y=y;k.vx*=0.4;k.vz*=0.4;}}}

// ---- what moves in the galley: the door of the bathroom, the water there, the periscope ----
const BDOOR=[-1.03,1,-2.87,-0.97,3,-2.03],SCOPE=[0.875,-0.475],LENS=TOW+0.42,MAST=3.1,ZF=[58,26,11];
const isBed=st=>st>=11&&st<=14,isSeat=st=>st===1||st===5||st===6||(st>=8&&st<=10)||st===15;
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
USE.push({b:[-1,1.8,-9,1,2.08,-6],t:s=>crew(s).some(r=>r.j.st===7)?'Somebody is at the chart':'Use the chart',f:s=>sit(s,7)},{b:[-0.5,1,-10.5,0.5,2.2,-9.5],t:'Pilot seat',k:1,f:s=>sit(s,1)},{b:[-2,1,-5.6,-1,2.2,-4.6],t:'Sit at the scanner',k:5,f:s=>sit(s,5)},...[[6,-2.5,-1.6,0,0.5],[8,-1.6,-0.7,0,0.5],[9,-2.5,-1.6,1.5,2],[10,-1.6,-0.7,1.5,2]].map(([k,x0,x1,z0,z1])=>({b:[x0,1,z0,x1,2.2,z1],t:'Sit down',k,f:booth(k)})),{b:[-2.5,1.7,0.55,-0.7,1.95,1.45],t:'Sit down',f:s=>booth(me.st===6||me.st>=8&&me.st<=10?across(s):me.z<0.95?8:10)(s)},
  {b:[-1.07,1,-2.87,-0.93,3,-2.03],when:s=>!(s.bath>0.5),t:'Open the door',f:s=>setBath(s,1)},{b:[-1.46,1,-2.96,-0.93,3,-2.8],when:s=>s.bath>0.5,t:'Shut the door',f:s=>setBath(s,0)},{b:[-1.07,1,-2.87,-0.93,3,-2.03],when:s=>s.bath>0.5&&me.st===15,t:'Shut the door',f:s=>setBath(s,0)}, // sitting there: the doorway will do
 
  {b:[-2.5,1.5,-2.7,-2.15,2.1,-2.14],t:'Flush',f:s=>flushIt(s,true)},{b:[-2.3,1,-2.66,-1.93,1.5,-2.18],t:'Sit down',k:15,f:s=>sit(s,15)},{b:[-1.96,1.7,-3,-1.48,2.25,-2.7],t:'Wash your hands',f:s=>washIt(s,true)},
  {b:[0.6,3.5,-0.75,1.15,4,-0.2],t:s=>scoper(s)?'Somebody is at the periscope':'Periscope',f:s=>sit(s,16)},{b:[0.65,2.2,-0.7,1.1,4,-0.25],when:s=>s.peri>0.3,t:'Somebody is at the periscope',f:s=>sit(s,16)},
  {b:[2.2,1.9,-11,2.5,2.7,-10.2],t:s=>s.light?'Lights off':'Lights on (they need as much power as the engine)',f:lights},
  ...[0,1,2,3].map(i=>({b:BOXB[i],t:['Food chest','Ore storage','Uranium storage','Uranium storage'][i],f:s=>G.openBox(boxOf(s,i))})),
  {b:[-2.5,1,-1.87,-1.55,2.25,-1],t:()=>{const h=G.held(),o=h&&G.cooked(h.t);return cook?'Stop cooking':o?'Cook it':'Stove';},f:stove},
  ...[[11,1,2.2,-3],[12,2.3,3.7,-3],[13,1,2.2,-1],[14,2.3,3.7,-1]].map(([k,y0,y1,z])=>({b:[1.6,y0,z,2.5,y1,z+2],t:'Lie down',k,f:s=>lie(s,k)})),
  ...RACKS.map((x,i)=>({b:[x-0.22,1.5,8.6,x+0.22,2.8,9],t:s=>s.rack[i]>=0?'Take the diving tank ('+clock(s.rack[i])+' of air)':tank()||(G.held()&&G.held().t===G.TANK)?'Hang up your diving tank':'Empty rack',f:s=>rackClick(s,i)})),
  {b:[-2.5,1,10.3,-1.05,3.4,12.1],t:s=>G.held()&&G.held().t===G.URANI?'Put the uranium into the reactor':'Reactor: fuel for '+hours((s.fuel+s.rods)*FUEL_MIN),f:reactor},
  {b:[-2.5,1.5,13.05,-2,2.35,13.75],over:true,t:overText,f:()=>{}},
  ...TUBES.map((z,i)=>({b:[TUBEX-0.15,1.9,z-0.56,TUBEX+0.15,3.1,z+0.56],t:s=>inTube(s,i)?'Tube '+(i+1)+': somebody is in it':s.tubes[i].inn>=0.9?(G.touch?'Stick forward: crawl in':'W crawl in'):me.tube===i?'':'Open tube '+(i+1),f:s=>askTube(s,i)})),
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
  if(!best)return null;for(const b of solidsOf(s)){const t=rayTo(b,o,d);if(t!==null&&t>0&&t<bt-0.35&&!(b===LID))return null;}
  return best;
}
function aimedSea(){ // a tube of a boat close by, for somebody in the water
  if(me||G.DIM!==0||G.dead)return null;let best=null,bt=3.9;const cp=Math.cos(G.pitch);
  for(const s of SUBS.values()){if(Math.hypot(s.x-P.x,s.z-P.z)>24)continue;const y=G.yaw-s.yaw,o=toLocal(s,P.x,P.y+G.myEye,P.z),d=[-Math.sin(y)*cp,Math.sin(G.pitch),-Math.cos(y)*cp];if(o[0]>TUBEO)continue;
    TUBES.forEach((z,i)=>{const t=rayTo([TUBEO-0.3,1.85,z-0.62,TUBEO+0.2,3.15,z+0.62],o,d);if(t!==null&&t<bt){bt=t;best={s,i,t:inTube(s,i)?'Tube '+(i+1)+': somebody is in it':s.tubes[i].out>=0.9?G.touch?'Stick forward: swim in':'W swim in':s.tubes[i].to===2?'':'Open tube '+(i+1)};}});}
  return best;
}
function act(first,tap){ // true: nothing else may happen with this click
  if(!on)return false;if(!me){const q=first||tap?aimedSea():null;if(q)fromSea(q.s,q.i);return !!q;}const s=SUBS.get(me.n);if(!s)return false;
  if((first||tap)&&me.st===7&&me.cur){if(!G.busy)chartClick(s,first);return true;}
  if((first||tap)&&me.st===16){if(!G.busy&&scoping()){const z=me.zm||0;zoomScope(z>1?-2:1);}return true;}
  if(first||tap){const u=aimed();if(u){u.f(s);return true;}}
  return inside()||!!me.st;
}
const hint=document.createElement('div');hint.style.cssText='position:absolute;left:50%;top:56%;transform:translateX(-50%);color:#ffe9a8;font-size:13px;font-weight:bold;text-shadow:1px 1px 0 #000,0 0 4px #000;white-space:pre;text-align:center;display:none';document.getElementById('ui').appendChild(hint);

const xh=document.getElementById('xh'),chartHelp=()=>G.touch?'Tap: put a mark or take it away\nDrag: pointer    Stick: move    Two fingers: zoom':'Click: put a mark or take it away    Right click: other mark\nWASD: move    Wheel or + -: zoom    SPACE: back to the boat    SHIFT: leave';
// buttons for the pilot on a phone
const touch={up:false,down:false,back:false,box:null};
const hotbar=document.getElementById('hotbar'),BARS=['hearts','food','armor','xp','lvl'].map(q=>document.getElementById(q));
function touchShow(v,all=true){
  hotbar.style.visibility=(v&&all)||(me&&(me.st===5||me.st===16))?'hidden':''; // the screens of the pilot are down there
  for(const e of BARS){e.style.marginBottom=v&&all?'-58px':'';e.style.visibility=(v&&me&&me.st===7)||(me&&(me.st===5||me.st===16))?'hidden':'';} // hearts and food go down with it, or make room for the chart
  if(!G.touch)return;
  if(!touch.box){const b=touch.box=document.createElement('div');b.style.cssText='position:absolute;right:calc(16px + var(--sr));bottom:calc(18px + var(--sb));display:none;flex-direction:column;gap:10px;pointer-events:auto';
    for(const [t,k] of [['fly','up'],['dive','down'],['x','']]){const e=document.createElement('button');e.className='tb';e.dataset.do=k||'leave';e.innerHTML=PX.of(t);e.style.position='relative';
      e.addEventListener('touchstart',q=>{q.preventDefault();if(k)touch[k]=true;else if(me&&isTube(me.st))touch.back=true;else if(me&&me.st)standUp();},{passive:false});e.addEventListener('touchend',q=>{q.preventDefault();if(k)touch[k]=false;},{passive:false});b.appendChild(e);}
    document.getElementById('ui').appendChild(b);}
  {const eye=v&&!!me&&me.st===16,c=document.body.classList;c.toggle('seat',v&&(all||eye));c.toggle('scope',eye);touch.box.style.right='calc(21px + var(--sr))';touch.box.style.bottom='calc('+(all||eye?16:158)+'px + var(--sb))';} // alone it stands above the other buttons
  touch.box.style.display=v?'flex':'none';[...touch.box.children].forEach((e,i)=>{e.style.display=all||i===2?'':'none';});touch.up=touch.down=false;
}

// ---- the others aboard ----
function takeView(s,a,i){const l=a[i+2]&7;if(Math.abs(a[i])<=1.7e7&&Math.abs(a[i+1])<=1.7e7&&l<ZOOM.length)Object.assign(s.view,{x:a[i],z:a[i+1],l,f:!!(a[i+2]&8)});}
const giveView=s=>[Math.round(s.view.f?s.x:s.view.x),Math.round(s.view.f?s.z:s.view.z),s.view.l|(s.view.f?8:0)];
const fresh=t=>performance.now()-(t||-1e9)<1500; // somebody just used that door: what the pilot sent before does not count
function onPlayer(r,m){ // what somebody says about where they are aboard and, if they sail it, about the boat
  const j=m.j,h=m.h;
  if(!Array.isArray(j)||(j.length!==6&&j.length!==9)||!fin(...j)||!Number.isInteger(j[0])||j[0]<0||j[0]>1049||Math.abs(j[1])>8||j[2]<-1||j[2]>14||Math.abs(j[3])>23){r.j=null;}
  else{const o=r.j&&r.j.n===j[0]?r.j:{x:j[1],y:j[2],z:j[3],yaw:j[5]};r.j=Object.assign(o,{n:j[0],tx:j[1],ty:j[2],tz:j[3],st:Number.isInteger(j[4])&&j[4]>=0&&j[4]<=16?j[4]:0,tyaw:j[5]});if(on&&j.length===9&&r.j.st===7){const s=SUBS.get(j[0]);if(s)takeView(s,j,6);}}
  if(!on||!r.j||!Array.isArray(h)||(h.length!==22)||!fin(...h)||h[0]!==r.j.n)return;
  const s=SUBS.get(h[0]);if(!s||captainOf(s)!==r.id||Math.abs(h[1])>1.6e7||Math.abs(h[3])>1.6e7||h[2]<-4||h[2]>TOP+1)return;
  const c=(v,q)=>clamp(v,-q,q);const w=r.lag||0;s.net={x:h[1]+c(h[5],15)*w,y:Math.min(TOP,h[2]+c(h[6],8)*w),z:h[3]+c(h[7],15)*w,yaw:h[4]+c(h[8],1)*w,vx:c(h[5],15),vy:c(h[6],8),vz:c(h[7],15),yawV:c(h[8],1),thr:clamp(h[9],-0.5,1),fuel:clamp(h[10],0,1),o2:clamp(h[11],0,1),light:!!(h[12]&1)};s.netT=performance.now();s.rods=clamp(h[16]|0,0,NRODS);s.rack=h.slice(17,21).map(v=>clamp(v,-1,TANKS));{const o=clamp(h[21],0,OVER);if(o>0&&!(s.over>0)&&!s.boomT){if(s.overDiff){s.over=o;s.who0=r.id;}s.overDiff=!s.overDiff;}else s.overDiff=false;}if(!aboard(s).some(q=>q.st===7))takeView(s,h,13);
  s.tubes.forEach((u,i)=>{const to=Math.min(2,h[12]>>(2+i*2)&3);if(to!==u.to){if(u.diff)u.to=to;u.diff=!u.diff;}else u.diff=false;});
  const bath=h[12]&256?1:0;if(bath!==(s.bathTo||0)&&!fresh(s.bathAt)){if(s.bathDiff)s.bathTo=bath;s.bathDiff=!s.bathDiff;}else s.bathDiff=false;
  const hatch=h[12]&2?1:0;if(hatch!==s.hatchTo&&!fresh(s.hatchAt)){if(s.hatchDiff)s.hatchTo=surfaced(s)?hatch:0;s.hatchDiff=!s.hatchDiff;}else s.hatchDiff=false; // twice the same: not just an event still on its way
}
function send(m){ // goes out with my own place
  if(!on||!me)return;const s=SUBS.get(me.n);if(!s)return;const q=v=>Math.round(v*100)/100,p=v=>Math.round(v*1000)/1000;
  m.j=[me.n,q(me.x),q(me.y),q(me.z),me.st,q(angDiff(G.yaw,s.yaw))];if(me.st===7)m.j.push(...giveView(s));
  if(s.mine)m.h=[s.n,q(s.x),q(s.y),q(s.z),p(s.yaw),q(s.vx),q(s.vy),q(s.vz),p(s.yawV),q(s.thr),p(s.fuel),p(s.o2),(s.light?1:0)|(s.hatchTo?2:0)|(s.bathTo?256:0)|s.tubes.reduce((q,u,i)=>q|u.to<<(2+i*2),0),...giveView(s),s.rods,...s.rack.map(v=>Math.round(v)),Math.ceil(s.over||0)];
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
function onEvent(id,m){
  if(!on)return false;const s=SUBS.get(m.b); // (the network counts events in m.n)
  if(m.t==='subhatch'){if(s){s.hatchTo=m.o&&surfaced(s)?1:0;s.hatchAt=performance.now();if(Math.hypot(s.x-P.x,s.z-P.z)<30)hatchNoise();}return true;}
  if(m.t==='subtube'){if(s&&Number.isInteger(m.i)&&m.i>=0&&m.i<3&&[0,1,2].includes(m.o)){s.tubes[m.i].to=m.o;s.tubes[m.i].wait=0;}return true;}
  if(m.t==='subfound'){if(s&&Number.isInteger(m.k))foundIt(s,m.k);return true;}
  if(m.t==='subdoor'){if(s){s.bathTo=m.o?1:0;s.bathAt=performance.now();s.bathDiff=false;bathNoise(s,s.bathTo);}return true;}
  if(m.t==='subwc'){if(s){if(m.k===1)washIt(s);else flushIt(s);}return true;}
  if(m.t==='sublight'){if(s)s.light=!!m.o&&power(s);return true;}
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
// ---- the harbour: a boat only comes to the pier when somebody asks for it with /sub reset ----
const PORTN=[1044,1045,1046,1047,1048,1049];let resetT=-1e9;
const holdsAny=n=>{for(let i=0;i<BOXN;i++){const c=boxOf({n},i);if(G.NET.chunk(3,c.x,c.z))for(let q=0;q<27;q++)if(G.boxGet(c,q))return true;}return false;};
function reset(){ // every submarine of the world goes, one new one that belongs to nobody lies at the pier
  scan();const p=G.port,all=[];for(let n=0;n<1050;n++)if(rd(n,0))all.push(n);
  const full=all.filter(holdsAny).length,who=[...SUBS.values()].flatMap(s=>crew(s).map(r=>r.name)),t=performance.now();
  if((full||who.length)&&t-resetT>20000){resetT=t;G.toast((who.length?who.join(', ')+(who.length>1?' are':' is')+' aboard. ':'')+(full?'There are things in the chests of '+(full>1?full+' submarines':'a submarine')+', they would be gone. ':'')+'Type /sub reset again to do it');return;}
  resetT=-1e9;const n=PORTN.find(n=>!all.includes(n))||PORTN[0]; // a new number if there is one: nobody aboard an old boat is taken along
  for(const o of all){emptyBoxes(o);wr(o,0,0);dropSub(o);}emptyBoxes(n);
  const q={n,x:p.boat[0],y:TOP,z:p.boat[1],yaw:((p.boat[2]%TAU)+TAU)%TAU,fuel:1,o2:1,light:false,rods:0,rack:[TANKS,TANKS,TANKS,TANKS]};
  saveSub(q);wrBig(n,1,0);for(let i=0;i<16;i++)wr(n,32+i,0);wr(n,0,1);scan();G.toast('One new submarine lies at the pier'+(all.length?', the '+(all.length>1?all.length+' others are':'other one is')+' gone':''));
}
const mySub=()=>[...SUBS.values()].find(s=>s.own===owner());
function command(p){
  if(p&&(p[1]||'').toLowerCase()==='reset'){reset();return;}
  scan();const s=mySub();
  if(s){const d=Math.hypot(s.x-P.x,s.z-P.z);if(me&&me.n===s.n)G.toast('You are aboard your submarine');else G.toast('Your submarine: '+G.toward(s.x,s.z)+(depthOf(s)>0?', '+depthOf(s)+' m deep':', at the surface')+(d<60&&surfaced(s)?'. Swim to it and climb on':''));return;}
  if(G.DIM!==0){G.toast('There is no sea here');return;}
  if(me||G.dead)return;
  let spot=null;const f=G.yaw;
  for(const r of [16,22,30,40,52])for(const a of [0,0.5,-0.5,1,-1,1.6,-1.6,2.4,-2.4,3.1]){if(spot)break;const x=P.x-Math.sin(f+a)*r,z=P.z-Math.cos(f+a)*r;for(const w of [f+Math.PI/2,f,f+0.8,f-0.8])if(roomAt(x,z,w)&&![...SUBS.values()].some(q=>Math.hypot(q.x-x,q.z-z)<38)){spot={x,z,yaw:w};break;}}
  if(!spot){const d=nearestDeep();G.toast(d?'The water here is not deep enough. Deep sea: '+G.toward(d.x,d.z):'The water here is not deep enough');return;}
  let n=0;while(n<1050&&rd(n,0))n++;if(n>=1050){G.toast('There are too many submarines in this world');return;}
  const q={n,x:spot.x,y:TOP,z:spot.z,yaw:((spot.yaw%TAU)+TAU)%TAU,fuel:1,o2:1,light:false,rods:0,rack:[TANKS,TANKS,TANKS,TANKS]};emptyBoxes(n);
  saveSub(q);wrBig(n,1,owner());const nm=G.name.slice(0,16);for(let i=0;i<16;i++)wr(n,32+i,i<nm.length?Math.min(32767,nm.charCodeAt(i)):0);wr(n,0,1);
  scan();const b=SUBS.get(n);if(!b)return;b.splash=1;if(G.seated)G.getOut();P.fly=false;board(b,0,TOW+0.001,-0.1);G.setYaw(b.yaw+Math.PI,-0.75);
  SND.noise({f:400,q:0.4,dur:1.6,vol:0.5,type:'lowpass',sweep:0.4});G.toast('Your submarine! Click the hatch to open it, then climb down');G.sendPos(true);
}

// ---- every frame ----
function draw(s,dt){
  const near=G.DIM===0&&Math.hypot(s.x-P.x,s.z-P.z)<Math.max(90,G.viewR);
  if(!near){if(s.m)s.m.group.visible=false;return;}
  if(!s.m){s.m=buildSub();G.scene.add(s.m.group);}
  const m=s.m,g=m.group,here=!!me&&me.n===s.n,inn=here&&inside()&&!scoping();g.visible=true;g.position.set(s.x,s.y+s.bob,s.z);g.rotation.y=s.yaw;
  m.outside.visible=!(inn&&!G.third)||me.y>3;m.inside.visible=here||s.hatch>0.05||Math.hypot(s.x-P.x,s.z-P.z)<26; // inside you see no outside, and the other way round
  m.prop.rotation.z-=dt*s.thr*14;m.hinge.rotation.x=-s.hatch*1.75;m.lever.rotation.x=0.1-s.thr*0.7;m.wheel.rotation.z+=(s.yawV*6-m.wheel.rotation.z)*ease(6,dt);m.sw.rotation.z=s.light?0.55:-0.55;
  m.tubes.forEach((q,i)=>{const u=s.tubes[i];q.a.rotation.y=u.inn*1.9;q.o.rotation.y=-u.out*1.9;q.w.visible=u.w>0;q.w.scale.y=Math.max(0.01,u.w);q.w.position.y=2+u.w/2;q.l.material.color.setHex(u.w<=0&&u.out<=0?0x40e060:u.w>=1&&u.out>=1?0x3a78ff:0xffb030);});
  m.turn=(m.turn||0)+dt*(s.thr*16);m.fly.rotation.z=-m.turn;m.coup.rotation.z=-m.turn;drawRooms(s,m,dt);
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
  moveSubs(dt);floatOff();
  {const s=me&&SUBS.get(me.n);if(s){sweep(s,dt);if((flushT-=dt)<=0){flushT=10;if(s.mine)flush();else dirty.clear();}}}
  if(me){const s=SUBS.get(me.n);if(s){G.turn(s.dyaw);put(s);if(!G.playing)camera(s,0,0);}}
  else if(want)comeBack();
}
function frame(dt){ // last thing before the picture is drawn
  if(!on){return;}
  for(const s of SUBS.values()){rooms(s,dt);draw(s,dt);}
  {const s=me?SUBS.get(me.n):[...SUBS.values()].find(s=>Math.hypot(s.x-P.x,s.z-P.z)<22);if(s)brush(s,dt);}scopeView(scoping());
  G.hulls([...SUBS.values()].filter(s=>Math.hypot(s.x-P.x,s.z-P.z)<140).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,4).map(s=>[s.x,s.y+(s.bob||0),s.z,s.yaw]));
  asking();cooking(dt);geiger(dt);{const s=me&&SUBS.get(me.n);if(s){alarms(s,dt);holding(s,dt);}else hold=0;const t=tank(),v=t&&!G.busy&&performance.now()-tankAt<1600?'TANK '+clock(TANKS-t.d):'';if(hud.textContent!==v){hud.textContent=v;hud.style.color=t&&TANKS-t.d<=120?'#ff7a5a':'#9fe8ff';}hud.style.display=v?'block':'none';}
  engine();
  const s=me&&SUBS.get(me.n),inn=!!s&&inside()&&!scoping();
  if(s){
    const d=depthOf(s);tint+=((d>22?1:0)-tint)*ease(0.5,dt);
    if(inn&&d>45&&(creakT-=dt)<=0){creakT=9+Math.random()*22;const v=Math.min(0.2,d/900);SND.from(...toWorld(s,Math.random()<0.5?-2.4:2.4,3,me.z+Math.random()*12-6),()=>{G.sound.creak(38+Math.random()*34,1.1+Math.random(),v,0,0.8+Math.random()*0.5);SND.noise({f:240,q:5,dur:0.9,vol:v,sweep:0.7,atk:0.1});if(Math.random()<0.4)SND.tone({f:61,dur:1.1,vol:v*1.4,slide:0.7,at:0.5});});}
  }
  if(MATS){const al=s&&s.over>0?0.5+0.5*Math.sin(s.over*TAU):0,r=1-0.22*tint,g=(1-0.62*tint)*(1-0.7*al),b=(1-0.66*tint)*(1-0.7*al);for(const k in MATS.in)MATS.in[k].color.setRGB(r,g,b);}
  if(s&&s.ah&&s.ah.warn&&me.st===1){if((s.ah.beep-=dt)<=0){s.ah.beep=0.9;SND.tone({f:880,dur:0.09,vol:0.12,type:'square',filter:2400});}}
  if(MATS){const bm=beam()||0,c=Math.max(G.light*Math.max(0.16,Math.exp(-Math.max(0,WL-P.y-6)/40)),0.7*bm);for(const k in MATS.out)MATS.out[k].color.setScalar(c);}
  if((hintT-=dt)<=0){hintT=0.1;aim=!G.playing||G.busy||G.spec?null:me?aimed():aimedSea();const t=me&&isTube(me.st)&&s&&!G.busy?tubeText(s):aim?(typeof aim.t==='function'?aim.t(s):aim.t):'';const v=me&&me.st===16&&!G.busy,c=(me&&me.st===7&&!G.busy)||v,u=v?(G.touch?'Tap or two fingers: zoom':'Wheel: zoom    SHIFT: leave'):c?chartHelp():t;if(hint.textContent!==u)hint.textContent=u;hint.style.top=c?'92%':'56%';hint.style.display=u?'block':'none';xh.style.visibility=me&&(me.st===7||me.st===16)?'hidden':'';}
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
function save(){try{const s=me&&SUBS.get(me.n);if(me)localStorage.setItem(KEY,JSON.stringify({n:me.n,...rest(),px:P.x,py:P.y,pz:P.z}));else if(!want)localStorage.removeItem(KEY);if(s&&s.mine){saveSub(s);if(document.hidden)flush();}}catch(e){}}
function comeBack(){
  const s=SUBS.get(want.n);if(!s){if((want.t=(want.t||0)+1)>1800)want=null;return;}
  if(Math.hypot(P.x-want.px,P.y-want.py,P.z-want.pz)<12||want.sure){const bad=want.y<FLOOR||(blocked(solidsOf(s),want.x,want.y+0.05,want.z)&&want.y<TOW-0.5);board(s,...(bad?[0,FLOOR+0.01,-5]:[want.x,want.y,want.z]));me.g=false;}want=null;
}
return {
  id:'sub',std:true,name:'Submarine',icon:'sub',about:'A big submarine for you and your friends. /sub brings one to deep water.',
  enable(){if(on)return;on=true;scanT=0;try{const q=JSON.parse(localStorage.getItem(BEDKEY()));if(q&&fin(q.n,q.x,q.z))bed=q;}catch(e){}try{const q=JSON.parse(localStorage.getItem(KEY));if(q&&fin(q.n,q.x,q.y,q.z,q.px,q.py,q.pz)){want=q;scan();if(SUBS.has(q.n))comeBack();}}catch(e){}},
  disable(){if(!on)return;if(me)leave();on=false;for(const s of [...SUBS.keys()])dropSub(s);INK.clear();dirty.clear();hint.style.display=hud.style.display='none';xh.style.visibility='';if(hum)hum.g.gain.value=0;G.hulls([]);},
  join(r){const s=G.DIM===0&&r.j&&SUBS.get(r.j.n);if(!s)return false;board(s,0,FLOOR+0.01,-4.6);G.sendPos(true);return true;}, // to a friend who is aboard
  mayStop(){return [...SUBS.values()].some(s=>aboard(s).length)?'Somebody is aboard a submarine':'';},
  commands:{sub:command},
  panel(){return !!me&&(me.st===7||me.st===16);}, // the pilot's chart and the periscope take the whole screen
  wheel(d){if(scoping()){zoomScope(d<0?1:-1);return true;}const s=me&&me.st===7&&SUBS.get(me.n);if(!s)return false;zoomBy(s,d);return true;},
  breathe,wake,boxOk,beam,
  tick,walk,after,frame,act,seat,send,onPlayer,onEvent,save,
  inside:deepInside,scope,self,seated:()=>on&&!!me&&!!me.st,aboard:()=>on&&!!me,
  light(l){return deepInside()&&!scoping()?0.86-0.3*tint:l;},
  test:{SUBS,clash,reset,places,echoes,get marks(){return MARKS;},get me(){return me;},get want(){return want;},toWorld,toLocal,inHull,captainOf,aboard,depthOf,saveSub,readSub,TOP,WL,COL,SEAT,board,leave,sit,standUp,toggleHatch,scan,mySub,rock,roomAt,nearestDeep,aimed,aimedSea,scoping,lens,SEATS,TUBES,TOW,HATCH,askTube,fromSea,solidsOf,blocked,known,flush,INK,RAYS,ZOOM,CW,CH,viewAt,addMark,get marks(){return MARKS;},get todo(){return todo.length;},get aim(){return aim;},breathe,ores,mined,boxOf,power,lungs,setOver,TANKS,rackClick,reactor,stove,bunk,lights,get cook(){return cook;}}
};
});

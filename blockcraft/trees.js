// Trees of every kind. Pure: from a kind, an age and a number to a list of blocks, the same on the page, in the workers and in a test without a browser.
//   const TREES=TREEKIT({LOG,BIRCH,...});       the numbers of the blocks, from game.js
//   const t=TREES.tree('maple',1,seed);         age 0 young, 1 grown, 2 old; the seed picks one of the shapes and which way it is turned
//   TREES.each(t,(x,y,z,block,how)=>...)        y 0 is the first block above the ground. how: LEAF only takes the place of air, WOOD of anything,
//                                               FOOT goes down to the ground (only air, water and plants), HANG only air, after everything else
//   t.h how high, t.r how far from the middle, t.leaf the block of its crown (for the far view)
// A shape is worked out once and then kept: planting a tree is only walking through a list. No crown is hollow, no leaf is farther than REACH from wood (palms and willows: 13).
// The great tree of the island: TREES.great(put).
globalThis.TREEKIT=B=>{
  'use strict';
  const {SPLANK,FENCE,LANT,SLABS,LOG,BIRCH,SPRUCELOG,JLOG,CHLOG,RLOG,PLOG,MOLOG,LEAVES,BLEAF,MLEAF,PLEAF,SPRUCELEAVES,JLEAF,CHLEAF,VINE,COCOA,MUSHR,MUSHB}=B;
  const LEAF=0,WOOD=1,FOOT=2,HANG=3,REACH=6,DIR=[[0,-1],[1,0],[0,1],[-1,0]],SIX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],R=Math.round,TAU=Math.PI*2;
  const dice=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
  // ---- tools to draw with: C holds what has been drawn, key -> block + how*1024 ----
  const S=128,key=(x,y,z)=>x+64+(z+64)*S+(y+16)*S*S,unkey=k=>[k%S-64,(k/(S*S)|0)-16,(k/S|0)%S-64];
  function pen(r,wood,leaf){
    const C=new Map(),salt=r()*1e9|0;
    const p={C,r,ri:n=>r()*n|0,wood,leaf,
      log(x,y,z,t=p.wood){C.set(key(R(x),R(y),R(z)),t+WOOD*1024);},
      foot(x,z,t=p.wood,n=5){for(let y=-1;y>=-n;y--)C.set(key(R(x),y,R(z)),t+FOOT*1024);}, // on a slope nothing floats
      hang(x,y,z,t){const k=key(R(x),R(y),R(z));if(!C.has(k))C.set(k,t+HANG*1024);},
      soft(x,y,z,t=p.leaf){const k=key(R(x),R(y),R(z));if(!C.has(k))C.set(k,t);},
      bit(x,y,z){let h=(Math.imul(x,374761393)+Math.imul(y,982451653)+Math.imul(z,668265263)+salt)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;},
      ball(cx,cy,cz,rx,ry,o={}){ // a cloud of leaves. down: how round it is below, rough: how ragged its edge
        const {down=0.7,rough=0.22,rz=rx,t=p.leaf}=o;
        for(let y=Math.floor(cy-ry*down);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++){
          const v=(y-cy)/(y<cy?ry*down||1:ry),d=((x-cx)/rx)**2+((z-cz)/rz)**2+v*v;if(d<1-p.bit(x,y,z)*rough)p.soft(x,y,z,t);}
      },
      limb(a,b,o={}){ // wood from a to b, bend: how far it sags or rises in the middle, w: how thick
        const {bend=0,w=1,t=p.wood}=o,n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]),Math.abs(b[2]-a[2]))));
        for(let i=0;i<=n;i++){const f=i/n,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f+Math.sin(f*Math.PI)*bend,z=a[2]+(b[2]-a[2])*f;for(let q=0;q<w;q++)p.log(x,y-q,z,t);}
      },
      trunk(w,h,o={}){ // w 1 to 4 wide. An even one stands between the four cells 0 and 1
        const {t=p.wood,foot=t,from=0}=o,lo=-((w-1)>>1);
        for(let x=lo;x<lo+w;x++)for(let z=lo;z<lo+w;z++){if(w>3&&(x===lo||x===lo+w-1)&&(z===lo||z===lo+w-1))continue;for(let y=from;y<h;y++)p.log(x,y,z,t);if(!from)p.foot(x,z,foot);}
      }};
    return p;
  }
  const around=(p,n,fn,a0=p.r()*TAU)=>{for(let i=0;i<n;i++){const a=a0+(i+(p.r()-0.5)*0.35)/n*TAU;fn(Math.cos(a),Math.sin(a),i);}}; // n of something, evenly round the trunk
  const vines=(p,x,y,z,n,d)=>{for(let i=0;i<n&&y-i>0;i++)p.hang(x,y-i,z,VINE+d);};
  const curtain=(p,rad,y,odds,len)=>{ // vines that hang from the rim of a crown
    around(p,Math.round(rad*5),(a,b)=>{if(p.r()>odds)return;const d=Math.abs(a)>Math.abs(b)?(a>0?3:1):(b>0?0:2);let x=R(a*(rad+2)),z=R(b*(rad+2)),i=0;const h=key(x+DIR[d][0],y,z+DIR[d][1]);
      while(i++<4&&!p.C.has(key(x+DIR[d][0],y,z+DIR[d][1]))){x+=DIR[d][0];z+=DIR[d][1];}if(p.C.has(key(x+DIR[d][0],y,z+DIR[d][1]))&&!p.C.has(key(x,y,z)))vines(p,x,y,z,1+p.ri(len),d);});};
  const frond=(p,x,y,z,a,n,up)=>{ // a leaf of a palm: up, over and down, every block touches the next
    const c=Math.cos(a),s=Math.sin(a),at=[R(x),R(y),R(z)];for(let i=1;i<=n;i++){const f=i/n,to=[R(x+c*i),R(y+up*Math.sin(Math.min(1,f*1.6)*Math.PI/2)-(f>0.6?(f-0.6)*n*0.9:0)),R(z+s*i)];
      for(const k of to[1]>at[1]?[1,0,2]:[0,2,1])while(at[k]!==to[k]){at[k]+=Math.sign(to[k]-at[k]);p.soft(...at);}}};
  const cone=(p,from,top,r0,o={})=>{ // the skirts of a fir: every third layer sticks out
    const {step=3,t=p.leaf,rough=0.5}=o;for(let y=from;y<=top;y++){const f=(top-y)/(top-from||1),q=(top-y)%step/(step-1||1),w=y>=top-1?0.4:Math.max(1,r0*f*(0.62+0.38*q)+0.55);const m=Math.ceil(w);
      for(let x=-m;x<=m;x++)for(let z=-m;z<=m;z++)if(Math.hypot(x,z)<=w-(w>2?p.bit(x,y,z)*rough:0))p.soft(x,y,z,t);}
  };
  // ---- the kinds: [shapes, wood, leaves, how] ----
  const KIND={
    oak:[5,LOG,LEAVES,(p,age)=>{
      if(age<1){const h=4+p.ri(2);p.trunk(1,h);p.ball(0,h-0.4,0,2.5,2,{rough:0.3});return;}
      const h=age>1?8:5+p.ri(2);p.trunk(1,h);p.ball(0,h+0.6,0,age>1?3.7:3.2,age>1?2.9:2.5);
      around(p,age>1?3:1+p.ri(2),(a,b)=>{const l=age>1?3:2,y=h-3+p.ri(2);p.limb([0,y,0],[a*l,y+1.6,b*l]);p.ball(a*(l+0.7),y+2.2,b*(l+0.7),age>1?2.9:2.2,age>1?2.1:1.7);});}],
    birch:[5,BIRCH,BLEAF,(p,age)=>{ // slender, its leaves begin high up
      const h=[5,9,12][age]+p.ri(age?3:2),w=[1.6,2.3,2.8][age],m=h*(age?0.42:0.3);p.trunk(1,h);p.ball(0,h-m+1.2,0,w,m,{down:1,rough:0.3});if(age>1)p.ball(p.ri(3)-1,h-m*1.5,p.ri(3)-1,2.2,1.6);}],
    maple:[4,LOG,MLEAF,(p,age)=>{ // a round, full crown
      if(age<1){const h=4+p.ri(2);p.trunk(1,h);p.ball(0,h+0.2,0,2.2,2.3,{down:0.9});return;}
      const w=age>1?5:3.8,h=age>1?9:7;p.trunk(1,h);p.ball(0,h+0.4,0,w,w*0.98,{down:0.85,rough:0.16});around(p,3,(a,b)=>p.limb([0,h-4,0],[a*w*0.6,h-0.5,b*w*0.6]));}],
    beech:[4,LOG,LEAVES,(p,age)=>{ // a long smooth trunk under a high dome
      if(age<1){p.trunk(1,7);p.ball(0,6.5,0,2.3,3,{down:0.9});return;}
      const h=age>1?14:12,w=age>1?6.2:4.8;p.trunk(age>1?2:1,h);const o=age>1?0.5:0;p.ball(o,h,o,w,w*0.85,{down:0.6,rough:0.16});around(p,age>1?5:3,(a,b)=>p.limb([o,h-5,o],[o+a*w*0.68,h-0.5,o+b*w*0.68]));}],
    old:[5,LOG,LEAVES,(p,age)=>{ // the giants of an old forest: thick, crooked limbs, moss at the foot, some with room inside
      if(age<1){p.trunk(1,6);p.limb([0,3,0],[2,5,1]);p.ball(0,6.4,0,3,2.2);p.ball(2.4,5.6,1,2,1.5);return;}
      const big=age>1,w=big?3:2,o=big?0:0.5,h=big?10:8,hollow=big&&p.ri(2),far=big?6.4:4.6;p.trunk(w,h,{foot:MOLOG});
      for(let x=-1;x<=w;x++)for(let z=-1;z<=w;z++){const e=big?Math.max(Math.abs(x),Math.abs(z))===2:false;if(e||p.r()<0.45)continue;const k=key(x,0,z);if(p.C.has(k)){p.log(x,0,z,MOLOG);if(p.r()<0.5)p.log(x,1,z,MOLOG);}}
      around(p,big?5:4,(a,b)=>{const m=big?2:1.6;p.log(o+a*m,0,o+b*m,MOLOG);p.foot(o+a*m,o+b*m,MOLOG);if(big&&p.r()<0.6){p.log(o+a*2,1,o+b*2,MOLOG);p.log(o+a*3.2,0,o+b*3.2,MOLOG);p.foot(o+a*3.2,o+b*3.2,MOLOG);}}); // roots
      p.ball(o,h+3.2,o,big?5:4,big?3:2.6,{down:0.6});for(let y=h;y<h+3;y++)p.log(o-0.1,y,o-0.1);
      around(p,big?5:4,(a,b,i)=>{const y=h-3+(i%2)*2,l=far*(0.85+p.r()*0.25),k=[o+a*l*0.55,y+(i%2?2.6:0.8),o+b*l*0.55],e=[o+a*l,y+(i%2?3:2.6),o+b*l];p.limb([o+a,y,o+b],k,{w:big?2:1});p.limb(k,e);p.ball(e[0],e[1]+0.7,e[2],big?3.9:3.3,big?2.2:1.9,{down:0.6});});
      if(hollow){const d=p.ri(4),[a,b]=DIR[d];for(let y=0;y<4;y++)p.C.delete(key(0,y,0));for(let q=1;q<6;q++)for(let y=0;y<2;y++)p.C.delete(key(a*q,y,b*q));}}], // a door two high and a place to stand
    fallen:[4,MOLOG,LEAVES,(p,age)=>{ // an old trunk on the ground, mushrooms on it
      const n=[3,5,7][age],s=p.ri(2);for(let i=0;i<n;i++){p.log(i-(n>>1),0,0);p.foot(i-(n>>1),0,MOLOG,2);if(age>1&&i<n-2){p.log(i-(n>>1),0,1);p.foot(i-(n>>1),1,MOLOG,2);}}
      if(age)p.log(-(n>>1)-1,s,0,LOG);for(let i=0;i<=age;i++)p.hang(p.ri(n)-(n>>1),1,0,p.r()<0.5?MUSHB:MUSHR);}],
    redwood:[4,RLOG,SPRUCELEAVES,(p,age)=>{ // a column, its crown only in the upper part
      if(age<1){const h=15+p.ri(5);p.trunk(1,h);cone(p,5,h+1,2.6);return;}
      const big=age>1,h=big?52+p.ri(7):40+p.ri(6),w=big?4:2,o=0.5,at=Math.floor(h*(big?0.62:0.6));p.trunk(w,big?at+4:at+9);p.trunk(big?2:1,h-(big?4:1),{from:big?at+4:at+9});
      if(big)for(let x=-2;x<4;x++)for(let z=-2;z<4;z++){const e=Math.hypot(x-o,z-o);if(e>2.9)continue;const n=e<2.2?0:e<2.6?3+p.ri(3):1+p.ri(3);for(let y=0;y<n;y++)p.log(x,y,z);if(n)p.foot(x,z);} // wider at the foot
      else around(p,4,(a,b)=>{p.log(o+a*1.5,0,o+b*1.5);p.foot(o+a*1.5,o+b*1.5);});
      const m=big?4.7:3.6;for(let y=at;y<=h+1;y++){const f=(h+1-y)/(h+1-at),q=(y-at)%4,r=Math.max(y<h-1?1:0.3,m*Math.min(1,0.3+f*1.15)*[1,0.82,0.55,0.55][q]);for(let x=-5;x<=6;x++)for(let z=-5;z<=6;z++)if(Math.hypot(x-o,z-o)<r+0.35-(q<2?p.bit(x,y,z)*0.9:0))p.soft(x,y,z);}
      if(big)around(p,3,(a,b,i)=>{const y=at-4-i*4;p.limb([o+a*2,y,o+b*2],[o+a*3.4,y+1,o+b*3.4]);p.ball(o+a*4,y+1,o+b*4,1.7,1.2);});}],
    rain:[5,JLOG,JLEAF,(p,age)=>{ // the giants of the rainforest: roots like boards, a bare trunk, a wide flat crown
      if(age<1){const h=10+p.ri(4);p.trunk(1,h);p.ball(0,h,0,3.1,1.7,{down:0.6});return;}
      const big=age>1,w=big?3:2,o=big?0:0.5,h=big?30+p.ri(5):21+p.ri(5),e=(w-1)/2,top=big?6.6:5;p.trunk(w,h);
      for(let d=0;d<4;d++){const [a,b]=DIR[d],s=p.ri(w)-((w-1)>>1),n=big?5:4;for(let i=1;i<=(big?3:2);i++){const x=a?(a>0?e+o+i:o-e-i):s,z=b?(b>0?e+o+i:o-e-i):s;for(let y=0;y<n+1-i*2+p.ri(2);y++)p.log(x,y,z);p.log(x,0,z);p.foot(x,z);}} // buttress roots
      p.ball(o,h+0.6,o,top,1.9,{down:0.5});around(p,big?5:3,(a,b,i)=>{const l=big?5.6:4,y=h-3-(i%2);p.limb([o,y,o],[o+a*l,y+2.4+(i%2),o+b*l]);p.ball(o+a*l,h-0.4,o+b*l,big?4:3.2,1.6,{down:0.5});});
      if(big){p.limb([o,h*0.55,o],[o+4,h*0.55+2,o+1]);p.ball(o+4.4,h*0.55+2.6,o+1,2.4,1.3);}
      for(let d=0;d<4;d++)for(let s=0;s<w;s++)if(p.r()<0.55){const [a,b]=DIR[d],q=s-((w-1)>>1),x=a?(a>0?o-e-1:o+e+1):q,z=b?(b>0?o-e-1:o+e+1):q,n=4+p.ri(h-12);vines(p,x,6+n,z,2+p.ri(n),d);}
      curtain(p,top+(big?3:2),h-2,0.3,8);}],
    jungle:[5,JLOG,JLEAF,(p,age)=>{ // what grows below the giants: a bush, a small tree, one twice as high
      if(age<1){p.log(0,0,0);p.foot(0,0);p.ball(0,0.6,0,2.2,1.5,{down:0.6});return;}
      const h=age>1?12+p.ri(3):6+p.ri(4),w=age>1?3:2.5;p.trunk(1,h);p.ball(0,h-0.2,0,w,1.9,{down:0.7,rough:0.3});if(age>1){p.limb([0,h-5,0],[2,h-3.6,1]);p.ball(2.2,h-3.4,1,1.8,1.2);}
      for(let d=0;d<4;d++){const [a,b]=DIR[d],q=p.r();if(q<0.2)p.hang(-a,1+p.ri(3),-b,COCOA+d*3+p.ri(3));else if(q<0.5)vines(p,-a,h-4,-b,h-5,d);}
      curtain(p,w,h-1,0.24,6);}],
    pine:[5,SPRUCELOG,SPRUCELEAVES,(p,age)=>{ // the full fir of the valley
      const h=[6,13,20][age]+p.ri([2,4,4][age]);p.trunk(1,h);cone(p,age?2+(p.ri(2)):1,h+1,[2,3.6,4.6][age]);}],
    slim:[5,SPRUCELOG,SPRUCELEAVES,(p,age)=>{ // higher up it gets narrow
      const h=[5,10,15][age]+p.ri([2,3,3][age]);p.trunk(1,h);cone(p,1+(age>0?1:0),h+1,[1.1,1.7,2.1][age],{step:3,rough:0.7});}],
    crook:[6,SPRUCELOG,SPRUCELEAVES,(p,age)=>{ // at the tree line: small, bent, all its branches on the side away from the wind
      const h=[1,3,4][age],a=p.r()*0.8-0.4,c=Math.cos(a),s=Math.sin(a);let x=0,z=0;p.log(0,0,0);p.foot(0,0);if(age<1){p.ball(0.4,0.6,0,1.5,1);return;}
      for(let y=1;y<h;y++){if(y>1){x+=c*0.8;z+=s*0.8;p.log(x,y-1,z);}p.log(x,y,z);}p.ball(x+c*1.3,h,z+s*1.3,2.3+(age>1?0.5:0),1.1,{down:0.8});if(age>1)p.ball(x*0.4+c*1.6,1.7,z+s*1.6,1.7,0.9);}],
    cherry:[5,CHLOG,CHLEAF,(p,age)=>{ // low and wide, limbs that spread
      if(age<1){const h=3+p.ri(2);p.trunk(1,h);p.ball(0,h+0.3,0,2.6,1.7,{down:0.6});return;}
      const big=age>1,h=3+p.ri(2),l=big?4.6:3;p.trunk(1,h+2);p.ball(0,h+2.8,0,big?4.4:3.6,1.9,{down:0.6});
      around(p,big?4:3,(a,b,i)=>{const y=h-1+(i%2);p.limb([a*0.6,y,b*0.6],[a*l*0.6,y+1,b*l*0.6]);p.limb([a*l*0.6,y+1,b*l*0.6],[a*l,y+2.4,b*l]);p.ball(a*(l+0.6),y+2.9,b*(l+0.6),big?3.3:2.8,1.7,{down:0.6});});}],
    lone:[4,LOG,LEAVES,(p,age)=>{ // the one wide tree of a grassland, shade for a whole herd
      if(age<1){p.trunk(1,5);p.ball(0,5,0,3.2,2.2,{down:0.6});return;}
      const big=age>1,o=0.5,h=big?6:5,l=big?5.6:3.8;p.trunk(2,h+2);p.ball(o,h+3,o,big?6:4.8,big?3.2:2.8,{down:0.45});around(p,big?6:4,(a,b,i)=>{const y=h-2+(i%2);p.limb([o+a,y,o+b],[o+a*l,y+2.6,o+b*l],{bend:0.5});p.ball(o+a*l,y+3.2,o+b*l,big?3.8:3.2,2.1,{down:0.5});});}],
    bush:[4,LOG,LEAVES,(p,age)=>{p.log(0,0,0);p.foot(0,0);p.ball(0,0.5,0,1.5+age*0.4,1.1+age*0.35,{rough:0.4});if(age>1)p.ball(1.6,0.3,0.6,1.5,1);}],
    willow:[4,LOG,BLEAF,(p,age)=>{ // branches hang down to the water
      p.reach=13;      if(age<1){p.trunk(1,4);p.ball(0,4,0,2.6,1.6,{down:0.6});around(p,6,(a,b)=>{for(let y=0;y<2;y++)p.soft(a*2.4,3-y,b*2.4);});return;}
      const big=age>1,h=big?8:6,w=big?5.4:4.2;p.trunk(1,h);p.log(1,0,0);p.foot(1,0);if(big)for(let y=0;y<4;y++)p.log(0,y,1);if(big)p.foot(0,1);p.ball(0,h+0.2,0,w,big?3.2:2.7,{down:0.4,rough:0.12});around(p,4,(a,b)=>p.limb([0,h-2,0],[a*w*0.66,h+0.6,b*w*0.66]));
      around(p,big?17:13,(a,b)=>{const n=1+p.ri(big?5:4);for(let y=0;y<n;y++)p.soft(a*(w-0.4),h-1-y,b*(w-0.4));});around(p,6,(a,b)=>{for(let y=0;y<1+p.ri(3);y++)p.soft(a*w*0.55,h-1-y,b*w*0.55);});}],
    marsh:[4,LOG,LEAVES,(p,age)=>{ // stands in the water on its roots
      const h=[5,8,11][age]+p.ri(2),w=[2.3,3.4,4.2][age];p.trunk(1,h,{foot:LOG});if(age>1)for(let y=0;y<5;y++)p.log(1,y,0);
      around(p,age?4+(age>1?1:0):3,(a,b,i)=>{const n=age>1?2:1;p.log(a*1.4,n-(i&1),b*1.4);for(let y=n-1-(i&1);y>=0;y--)p.log(a*(age>1?2.4:2),y,b*(age>1?2.4:2));p.foot(a*(age>1?2.4:2),b*(age>1?2.4:2),LOG,7);});p.foot(0,0,LOG,7);
      p.ball(0,h,0,w,age?1.9:1.6,{down:0.5});if(age)around(p,3,(a,b)=>{p.limb([0,h-3,0],[a*w*0.7,h-1.2,b*w*0.7]);p.ball(a*w*0.75,h-1,b*w*0.75,2.2,1.2,{down:0.5});});curtain(p,w+1,h-1,0.42,h-3);}],
    acacia:[5,LOG,LEAVES,(p,age)=>{ // an umbrella on a bent trunk
      if(age<1){const h=3+p.ri(2);p.trunk(1,h);p.ball(0,h,0,2.6,0.9,{down:0.4});return;}
      const h=4+p.ri(2)+(age>1?1:0),l=age>1?4:2.6;p.trunk(1,h);p.limb([0,h-1,0],[l*0.5,h+1.4,0]);p.limb([l*0.5,h+1.4,0],[l*0.7,h+2.6,0]);p.ball(l*0.8,h+3,0,age>1?4.8:3.7,1.2,{down:0.35,rough:0.14});
      around(p,age>1?2:1,(a,b,i)=>{const x=-Math.abs(a)*l*0.75-0.6,z=b*l*0.7*(i?-1:1);p.limb([0,h-2,0],[x,h+0.6,z]);p.ball(x*1.15,h+1.3,z*1.15,age>1?3.6:2.8,1.1,{down:0.35,rough:0.14});});}],
    shrub:[4,LOG,LEAVES,(p,age)=>{p.log(0,0,0);p.foot(0,0,LOG,3);const n=2+age*2;around(p,n,(a,b,i)=>p.soft(a*1.2,i%2,b*1.2));p.soft(0,1,0);if(age>1)p.soft(1,1,0);}],
    date:[4,PLOG,PLEAF,(p,age)=>{ // straight, with a full head
      p.reach=13;const h=[3,7,10][age]+p.ri(age?3:2),n=[3,4,5][age];p.trunk(1,h);p.soft(0,h,0);const a0=p.r();around(p,age?8:6,(a,b,i)=>frond(p,0,h-(i&1&&age?1:0),0,Math.atan2(b,a),n-(i&1),(i&1)?0.5:1.6),a0);}],
    coco:[5,PLOG,PLEAF,(p,age)=>{ // leans out over the beach
      const h=[4,8,11][age]+p.ri(3),l=[1,3,5][age]+p.ri(2),n=[3,4,5][age];let x=0;p.reach=13;p.log(0,0,0);p.foot(0,0);for(let y=1;y<h;y++){const q=R(l*Math.pow(y/h,1.4));p.log(x,y,0);if(q!==x)p.log(q,y,0);x=q;}p.soft(x,h,0);
      around(p,age?7:5,(a,b,i)=>frond(p,x,h,0,Math.atan2(b,a),n-(i%3===0?1:0),(i&1)?0.4:1.3));}],
  };
  const NAMES=Object.keys(KIND),KEPT=[];
  function finish(p,k,age,n){ // no holes, nothing loose, wood within reach of every leaf; then packed: x+32, z+32, y+8, block, how
    const C=p.C,isL=v=>v!==undefined&&v<1024,isW=v=>v!==undefined&&v>=WOOD*1024&&v<HANG*1024,full=v=>v!==undefined&&v<HANG*1024;
    let x0=0,x1=0,z0=0,z1=0,y1=0;for(const q of C.keys()){const [x,y,z]=unkey(q);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);y1=Math.max(y1,y);}
    { // air that does not reach the outside becomes leaves
      const seen=new Set(),q=[];for(let x=x0-1;x<=x1+1;x++)for(let z=z0-1;z<=z1+1;z++){const i=key(x,y1+1,z);seen.add(i);q.push([x,y1+1,z]);}
      while(q.length){const [x,y,z]=q.pop();for(const d of SIX){const a=x+d[0],b=y+d[1],c=z+d[2],i=key(a,b,c);if(a<x0-1||a>x1+1||c<z0-1||c>z1+1||b<0||b>y1+1||seen.has(i)||full(C.get(i)))continue;seen.add(i);q.push([a,b,c]);}}
      for(let y=0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const i=key(x,y,z);if(!full(C.get(i))&&!seen.has(i))C.set(i,p.leaf);}
    }
    for(let g=0;g<60;g++){
      const far=new Map(),from=new Map(),q=[];for(const [i,v] of C)if(isW(v)){far.set(i,0);q.push(i);}
      let worst=null,m=p.reach||REACH;for(let i=0;i<q.length;i++){const a=q[i],d=far.get(a),[x,y,z]=unkey(a);for(const s of SIX){const b=key(x+s[0],y+s[1],z+s[2]);if(!far.has(b)&&isL(C.get(b))){far.set(b,d+1);from.set(b,a);q.push(b);if(d+1>m){m=d+1;worst=b;}}}}
      for(const [i,v] of C)if(isL(v)&&!far.has(i))C.delete(i);
      if(worst===null)break;let b=worst,best=null;for(let i=0;i<m-1;i++){b=from.get(b);if(i===2)best=best||b;const [x,y,z]=unkey(b);if(i&&SIX.every(s=>full(C.get(key(x+s[0],y+s[1],z+s[2]))))){best=b;break;}}C.set(best,p.wood+WOOD*1024); // a branch deep in the crown
    }
    const l=[],late=[];let h=0,r=0,low=99;for(const [i,v] of C){const [x,y,z]=unkey(i),t=v&1023,m=v>>10;(m===HANG?late:l).push((x+32|(z+32)<<6|(y+8)<<12|t<<19|m<<29)>>>0);if(m===LEAF){h=Math.max(h,y+1);low=Math.min(low,y);}if(m!==FOOT)r=Math.max(r,Math.abs(x),Math.abs(z));if(m===WOOD)h=Math.max(h,y+1);}
    return {k:NAMES[k],age,n,a:Uint32Array.from([...l,...late]),late:l.length,h,r,low,leaf:p.leaf,wood:p.wood,even:C.has(key(1,0,1))&&C.has(key(0,0,1))&&C.has(key(1,0,0))&&(C.get(key(1,0,1))>>10)===WOOD&&!C.has(key(-1,1,-1))||false};
  }
  function shape(k,age,n){const i=k*32+age*8+n;return KEPT[i]||(KEPT[i]=(()=>{const [,wood,leaf,fn]=KIND[NAMES[k]],p=pen(dice(k*7919+age*131+n*31+5),wood,leaf);fn(p,age,n);return finish(p,k,age,n);})());}
  function tree(kind,age,seed){ // seed: any number from 0 to 1
    const k=NAMES.indexOf(kind),m=KIND[kind][0],s=Math.floor(seed*m*4)%(m*4),q=shape(k,age,s>>2);return {...q,turn:s&3};}
  const isTurny=t=>t>=VINE&&t<VINE+4?1:t>=COCOA&&t<COCOA+12?2:0;
  function each(t,put,from=0,to=t.a.length){
    const a=t.a,n=t.turn||0,c=t.even?1:0;
    for(let i=from;i<to;i++){const v=a[i],x=(v&63)-32,z=(v>>>6&63)-32;let b=v>>>19&1023;if(n){const q=isTurny(b);if(q===1)b=VINE+(b-VINE+n&3);else if(q===2)b=COCOA+((b-COCOA)/3+n&3)*3+(b-COCOA)%3;}
      put(n===0?x:n===1?c-z:n===2?c-x:z,(v>>>12&127)-8,n===0?z:n===1?x:n===2?c-z:c-x,b,v>>>29);}
  }
  // ---- the great tree: one of a kind, 130 high, and nobody has ever built on it ----
  // It grows like a real one: every bough goes its own way, forks where chance wants it, and is as thick as what it carries. Nothing about it is even: the trunk leans, the crown is
  // higher and fuller on one side, a few boughs are bare. put(x,y,z,block) gets every block once; x and z go from -63 to 63, y from -6 to 130.
  function great(put){
    const M=new Map(),K=(x,y,z)=>x+64+((z+64)<<7)+((y+8)<<14),r=dice(40417),set=(x,y,z,t)=>{if(x>-64&&x<64&&z>-64&&z<64&&y>-7&&y<=130)M.set(K(x,y,z),t);},has=(x,y,z)=>M.get(K(x,y,z)),q=n=>(r()-0.5)*2*n;
    const bit=(x,y,z)=>{let h=(Math.imul(x,374761393)+Math.imul(y,982451653)+Math.imul(z,668265263)+977)|0;h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
    const soft=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),e=v=>v*v*(3-2*v),u=e(x-i),v=e(y-j),w=e(z-k),m=(a,b,t)=>a+(b-a)*t,c=(a,b)=>m(bit(i,j+a,k+b),bit(i+1,j+a,k+b),u);return m(m(c(0,0),c(1,0),v),m(c(0,1),c(1,1),v),w);}; // smooth chance
    const bark=(x,y,z)=>{const f=bit(x>>1,y>>2,z>>1);return f<0.34-y*0.004?MOLOG:f<0.74?JLOG:LOG;};
    const ball=(cx,cy,cz,a,fold=0)=>{const m=Math.ceil(a*1.25);for(let x=R(cx)-m;x<=R(cx)+m;x++)for(let y=R(cy)-m;y<=R(cy)+m;y++)for(let z=R(cz)-m;z<=R(cz)+m;z++){const u=x-cx,v=y-cy,w=z-cz,d=Math.hypot(u,v,w);if(d<=(fold?a*(1+fold*(soft(Math.atan2(w,u)*2.2+20,y*0.045,3)-0.5)):a))set(x,y,z,bark(x,y,z));}};
    const WOODS=[],TIPS=[],ENDS=[];
    // one bough: from p in the direction d, l long and w thick; then it forks
    const grow=(p,d,l,w,deep)=>{
      const n=Math.max(2,R(l/1.5)),x0=[...p];let bx=q(0.05),bz=q(0.05);
      for(let i=0;i<n;i++){
        if(i%4===3){bx=q(0.075);bz=q(0.075);}
        const out=Math.hypot(p[0],p[2]);d[0]+=bx;d[2]+=bz;d[1]+=q(0.05)+(deep>1?0.018:0.006)-(d[1]>0.86&&deep?0.05:0);if(p[1]<44&&deep)d[1]+=0.05;if(out>42){d[0]-=p[0]/out*0.09;d[2]-=p[2]/out*0.09;d[1]+=0.05;}if(p[1]>108)d[1]-=0.09;
        const m=Math.hypot(...d);for(let k=0;k<3;k++){d[k]/=m;p[k]+=d[k]*l/n;}
        WOODS.push([...p,Math.max(0.5,w*(1-0.24*i/n))]);
        if(deep>=2&&i>n*0.45&&r()<0.36)TIPS.push([p[0]+q(3),p[1]+1+r()*2,p[2]+q(3),5+r()*3.4]);
      }
      w*=0.78;if(w<0.75||deep>6){for(let i=0,k=1+r()*3|0;i<=k;i++)TIPS.push([p[0]+(i?q(6.5):0),p[1]+1+(i?q(3.5):0),p[2]+(i?q(6.5):0),i?3.4+r()*3.6:5.6+r()*3.6]);return;}
      if(deep>1&&deep<5&&r()<0.045){ENDS.push([...p]);return;} // a bough that died
      const kids=r()<0.24?3:2,turn=r()*TAU;let share=kids===3?[0.5,0.3,0.2]:r()<0.55?[0.68,0.32]:[0.55,0.45];
      for(let i=0;i<kids;i++){
        const f=w*Math.pow(share[i],0.43),a=turn+i*TAU/kids+q(0.6),bend=(i===0?0.2+r()*0.28:0.5+r()*0.5)*(deep?1:1.05);
        let u=[d[1],-d[0],0];if(Math.abs(d[1])>0.95)u=[1,0,0];const ul=Math.hypot(...u)||1;u=u.map(v=>v/ul);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],c=Math.cos(a)*bend,s=Math.sin(a)*bend;
        grow([...p],[d[0]+u[0]*c+v[0]*s,Math.max(deep<3?0.12:-0.12,d[1]+u[1]*c+v[1]*s),d[2]+u[2]*c+v[2]*s],(8.5+f*3.3)*(0.72+r()*0.62),f,deep+1);
      }
    };
    // the trunk leans a little and winds; at different heights it lets go of boughs of every size
    const T=[];{let x=0,z=0,vx=0.05,vz=-0.03;for(let y=-6;y<=62;y++){vx+=q(0.022)-x*0.0012;vz+=q(0.022)-z*0.0012;if(y>6){x+=vx;z+=vz;}T.push([x,y,z,y<20?9.3+4.6*(1-Math.max(0,y)/20)**2:9.3-(y-20)*0.062]);}}
    const top=T[T.length-1];let side=r()*TAU;for(const h of [31,38,43,47,52,57]){const c=T[h+6],w=2.1+r()*2.2;side+=1.5+r()*1.5;grow([c[0],h,c[2]],[Math.cos(side),0.3+r()*0.45,Math.sin(side)],15+r()*13,w,1);}
    for(const [a,f,w,l] of [[side+2.2,0.3,5.3,17],[side+4.4,0.62,4.6,16],[side+0.3,0.85,3.7,19]])grow([top[0],60,top[2]],[Math.cos(a)*f,1,Math.sin(a)*f],l,w,1);
    // roots: they come out of the foot, crawl over the ground, fork and dive under it
    const ROOTS=[],creep=(x,y,z,a,l,w)=>{const n=R(l);let y1=y;for(let i=0;i<n;i++){a+=q(0.2);x+=Math.cos(a);z+=Math.sin(a);const t=i/n;y1=Math.max(-1.6-t*3,y*(1-t*2.6)**2*(t<0.385?1:0)-t*1.4+Math.sin(i*0.55+a)*0.5);ROOTS.push([x,y1,z,Math.max(0.7,w*(1-t*0.72))]);if(i>5&&w>1.3&&l>9&&r()<0.085)creep(x,Math.max(0,y1),z,a+(r()<0.5?-1:1)*(0.5+r()*0.5),(l-i)*0.75,w*(1-t*0.72)*0.72);}};
    {let a=r()*TAU;const e=a+TAU-0.35;while(a<e){creep(Math.cos(a)*8,5+r()*7,Math.sin(a)*8,a,15+r()*24,2+r()*2);a+=0.42+r()*0.65;}}
    // leaves first, wood goes through them. Every cloud of leaves is torn differently; the wind has left gaps that let the sun through, for light only falls straight down
    const gap=(x,z)=>soft(x*0.19+50,9,z*0.19+50)>0.76&&bit(x>>1,5,z>>1)<0.8;
    for(const [cx,cy,cz,a] of TIPS){const h=a*(0.6+0.25*bit(cx|0,1,cz|0));for(let x=Math.floor(cx-a);x<=cx+a;x++)for(let z=Math.floor(cz-a);z<=cz+a;z++){if(gap(x,z))continue;for(let y=Math.floor(cy-h*0.6);y<=cy+h;y++){const v=(y-cy)/(y<cy?h*0.6:h),d=((x-cx)**2+(z-cz)**2)/a/a+v*v;if(d<1.05-soft(x*0.33,y*0.4,z*0.33)*0.55-bit(x,y,z)*0.16)set(x,y,z,JLEAF);}}}
    for(const [x,y,z,w] of T)ball(x,y,z,w,0.34);for(const [x,y,z,w] of WOODS)ball(x,y,z,Math.max(w,0.95),w>2.4?0.2:0);for(const [x,y,z,w] of ROOTS)ball(x,y,z,w);
    // vines, more of them on the wet side
    for(let i=0;i<900;i++){const x=(r()*124|0)-62,z=(r()*124|0)-62,d=Math.abs(x)>Math.abs(z)?(x>0?3:1):(z>0?0:2);if(soft(x*0.06+9,2,z*0.06+9)<0.42)continue;for(let y=34;y<112;y++)if(has(x+DIR[d][0],y,z+DIR[d][1])===JLEAF&&has(x,y,z)===undefined&&has(x,y+1,z)===undefined){const n=3+r()*r()*17;for(let k=0;k<n&&has(x,y-k,z)===undefined;k++)M.set(K(x,y-k,z),VINE+d);break;}}
    for(const [i,t] of M)put((i&127)-64,(i>>14)-8,(i>>7&127)-64,t);
    return {blocks:M.size,boughs:WOODS.length,tips:TIPS.length,bare:ENDS.length};
  }
  return {great,KIND,NAMES,LEAF,WOOD,FOOT,HANG,REACH,tree,each,shapes:k=>KIND[k][0]};
};

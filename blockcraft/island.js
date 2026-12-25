// The home island as a world of its own: the land of design/island-sim.mjs, packed in island.txt by tools/island-pack.mjs. Loaded only by rooms whose name begins
// with "island" (index.html); every other world does not know this file, and nothing changes there. game.js asks ISLE where it would ask its own land.
// Pure: the same on the page and in the workers. The land arrives with load(). x and z are blocks, heights inside are blocks above the sea.
(globalThis.BLOCKDEFS=globalThis.BLOCKDEFS||[]).push({id:'island',things:[ // numbers 920 to 924, pictures 987 to 991
  ['Red Sand','红沙',[190,103,52],4,[0.5,2]],['Orange Clay','橙陶土',[198,108,62],3,[1.25,0]],['Light Clay','浅陶土',[222,152,98],3,[1.25,0]],['Dark Clay','深陶土',[166,78,48],3,[1.25,0]],['Pale Clay','白陶土',[228,186,138],3,[1.25,0]]
].map(([name,zh,c,like,hard],i)=>({t:920+i,a:987+i,name,zh,bag:'Nature',ver:25,like,hard,draw:(x,y,v)=>{const n=v(i?9:14)+(i&&y%5===4?-9:0);return c.map(q=>q+n);}}))});
globalThis.ISLEKIT=(B,SEA)=>{
  'use strict';
  const {AIR,GRASS,DRYGRASS,DIRT,STONE,SAND,GRAVEL,SNOW,ICE,COBBLE,BEDROCK,WATER,LOG,PLANKS,SPLANK,SPRUCELOG,STONEBRICK,BRICK,DSLA,GLASS,GLOWSTONE,SANDSTONE,FARMW,WHEAT}=B,RED=920,BANDS=[921,922,923,924,921];
  const h2=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
  const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),p=h2(X,Y),q=h2(X,Y+1);return (p+(h2(X+1,Y)-p)*a)*(1-b)+(q+(h2(X+1,Y+1)-q)*a)*b;};
  const DRY=-30000;let fx=NaN,fz=NaN,fv=0,W=0,H=0,X0=0,Z0=0,HT,WL,BI,BK,LOWH,LW,J=null,MEMO=60000;const COL=new Map(),WAY=new Map(),PLAN=new Map(); // WAY: roads and paths, column -> [kind, height]
  const KEY=(x,z)=>(x+32768)*65536+z+32768,cl=(v,a,b)=>v<a?a:v>b?b:v,I={load,col,surf,riverInfo,top,rock,band,floor,tree,plans,at,zone,places:()=>J?J.places:[],get tall(){return J?J.tree:null;},set memo(v){MEMO=v;}};
  // Distance along a level reach to the next lower cell. Walk inland from outlets once,
  // using the decoded height deltas as scratch space. Closed ponds have no outlet.
  const reach=new Map(),currents=new Map(),grade=new Map(),sill=new Set();
  function outlets(queue,up){
    reach.clear();currents.clear();grade.clear();sill.clear();
    const steps=[1,-1,W,-W];let end=0;
    for(let k=W;k<WL.length-W;k++){
      const l=WL[k];if(l===DRY)continue;
      if(l===J.lake*16){
        // Seal the rock behind the falls, including the inside of each bend.
        if(steps.some(s=>WL[k+s]!==DRY&&WL[k+s]<l-16*20)){
          for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)sill.add(k+a+b*W);
        }
        continue;
      }
      for(const s of steps){
        const t=WL[k+s];
        if(t===DRY?l===0&&HT[k+s]<0:t<l){reach.set(k,1);queue[end++]=k;break;}
      }
    }
    for(let i=0;i<end;i++){
      const k=queue[i],next=reach.get(k)+1;
      for(const s of steps)if(WL[k+s]===WL[k]&&!reach.has(k+s)){reach.set(k+s,next);queue[end++]=k+s;}
    }
    // Recover a gentle grade within the packed 1/16-block bands. Walk back
    // from their upper ends too, leaving still water and actual drops alone.
    end=0;
    for(const k of reach.keys()){
      up[k]=0;if(WL[k]===0)continue;
      for(const s of steps)if(WL[k+s]===WL[k]+1){up[k]=1;queue[end++]=k;break;}
    }
    for(let i=0;i<end;i++){
      const k=queue[i],a=up[k],b=reach.get(k);
      if(a!==b)grade.set(k,0.5*(b-a)/(a+b-1));
      for(const s of steps)if(WL[k+s]===WL[k]&&!up[k+s]&&reach.has(k+s)){up[k+s]=a+1;queue[end++]=k+s;}
    }
  }
  function load(buf){
    const b=new Uint8Array(buf),l=new DataView(buf).getUint32(0,true);J=JSON.parse(new TextDecoder().decode(b.subarray(4,4+l)));W=J.W;H=J.H;X0=J.x0;Z0=J.z0;const n=W*H;let o=4+l;
    const two=()=>{const a=new Int32Array(n);for(let i=0;i<n;i++){const v=b[o+i]|b[o+n+i]<<8;a[i]=v>>>1^-(v&1);}o+=2*n;return a;};
    const d=two(),w=two();HT=new Int16Array(n);WL=new Int16Array(n);BI=b.slice(o,o+n);let last=0;
    for(let i=0;i<n;i++){const x=i%W,a=x?HT[i-1]:0,u=i>=W?HT[i-W]:0;HT[i]=d[i]+(x&&i>=W?a+u-HT[i-W-1]:a||u);last+=w[i];WL[i]=last?last-4800:DRY;}
    // Join diagonal water cells. Avoid allocating arrays for every cell on every worker.
    function join(a,b,c,d){
      if(WL[a]>DRY&&WL[b]>DRY&&WL[c]===DRY&&WL[d]===DRY&&HT[a]>0){
        const q=HT[c]<HT[d]?c:d;WL[q]=Math.min(WL[a],WL[b]);BI[q]=BI[a];
      }
    }
    for(let i=0;i<n-W-1;i++){join(i,i+W+1,i+1,i+W);join(i+1,i+W,i,i+W+1);}
    outlets(d,w);
    BK=new Uint8Array(n).fill(60);for(let i=0;i<n;i++)if(WL[i]>DRY&&BI[i]===14)BK[i]=0; // cells to the nearest river or lake
    for(let i=W+1;i<n;i++)BK[i]=Math.min(BK[i],BK[i-1]+1,BK[i-W]+1);for(let i=n-W-2;i>=0;i--)BK[i]=Math.min(BK[i],BK[i+1]+1,BK[i+W]+1);
    LW=Math.ceil(W/16)+1;const R=Math.ceil(H/16)+1;LOWH=new Float32Array(LW*R).fill(1e4);
    // Lowest ground around each corner of a 48-block square.
    for(let z=0,i=0;z<H;z++)for(let x=0;x<W;x++,i++){
      const p=(x>>4)+(z>>4)*LW,h=HT[i]/4;
      LOWH[p]=Math.min(LOWH[p],h);LOWH[p+1]=Math.min(LOWH[p+1],h);
      LOWH[p+LW]=Math.min(LOWH[p+LW],h);LOWH[p+LW+1]=Math.min(LOWH[p+LW+1],h);
    }
    COL.clear();WAY.clear();PLAN.clear();ways();build();COL.clear();
  }
  const ground=(x,z)=>{const u=cl((x+0.5-X0)/3-0.5,0,W-1.001),v=cl((z+0.5-Z0)/3-0.5,0,H-1.001),i=u|0,j=v|0,p=u-i,q=v-j,k=j*W+i;return ((HT[k]*(1-p)+HT[k+1]*p)*(1-q)+(HT[k+W]*(1-p)+HT[k+W+1]*p)*q)/4;};
  // Rivers fall gently: their level is known to a sixteenth of a block, and between the cells it runs smoothly. How high the water stands at a point, for a column of cell k; other cells count only while they belong to the same water
  function level(px,pz,k,graded=false){
    const u=cl((px-X0)/3-0.5,0,W-1.001),v=cl((pz-Z0)/3-0.5,0,H-1.001),i=u|0,j=v|0,p=u-i,q=v-j,a=j*W+i,b=WL[k];let s=0,n=0;
    for(let c=0;c<4;c++){const m=a+(c&1)+(c>>1)*W,l=WL[m];if(l===DRY||l-b>14||b-l>14)continue;const f=((c&1)?p:1-p)*(c>>1?q:1-q);s+=(graded?l+(grade.get(m)||0):l)*f;n+=f;}
    return (n?s/n:b)/16+0.875; // the surface itself, blocks above the sea
  }
  function surf(px,pz,c){return c.k!==undefined&&WL[c.k]>DRY?level(px,pz,c.k,true):null;}
  function bare(x,z){ // the column before roads: h ground, w water or null, b biome, s how steep, k its cell
    const i=cl(Math.floor((x-X0)/3),1,W-2),j=cl(Math.floor((z-Z0)/3),1,H-2),k=j*W+i,a=cl(Math.floor((x-X0)/3+h2(x,z)*1.4-0.7),0,W-1),c=cl(Math.floor((z-Z0)/3+h2(z+7,x)*1.4-0.7),0,H-1);let b=BI[c*W+a];if(BI[k]===14||BI[k]===0||b===14||b===0)b=BI[k];
    let h=ground(x,z),l=WL[k]>DRY?level(x+0.5,z+0.5,k):null,w=l!==null?Math.ceil(l)-1:HT[k]<=0?0:null;const s=Math.max(Math.abs(HT[k+1]-HT[k-1]),Math.abs(HT[k+W]-HT[k-W]))/24;
    if(w!==null){
      // Don't interpolate the deep pool into the shallow sill. Only the
      // outermost block carries the falling sheet all the way to the pool.
      h=WL[k]===J.lake*16&&sill.has(k)?w-1:Math.min(h,w-1);
      if(l!==null)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
        const n=cl(Math.floor((x+a-X0)/3),1,W-2)+cl(Math.floor((z+b-Z0)/3),1,H-2)*W;
        if(n!==k&&WL[n]>DRY){
          const e=Math.ceil(WL[n]/16+0.875)-1;
          // Continue the sheet just below the pool surface to hide the rock seam.
          if(e<h&&h-e<90)h=sill.has(k)?e-1:e;
        }
      }
    }
    else{if(h>1)h+=(vn(x*0.31,z*0.31)-0.5)*0.9;for(const n of [k-1,k+1,k-W,k+W]){if(WL[n]>DRY){const e=Math.ceil(WL[n]/16+0.875)-1;if(h<e&&(e-h<9||WL[n]===J.lake*16))h=e;}else if(HT[n]<=0&&h<0)h=0;}}
     // a bank keeps the water in
    return {h:Math.round(h),w,l,b,s,k,way:0,sill:sill.has(k)};
  }
  function col(x,z){const k=KEY(x,z);let c=COL.get(k);if(c)return c;c=bare(x,z);const y=WAY.get(k);if(y&&c.w===null){c.way=y[0];c.h=y[1];}if(COL.size>MEMO)COL.clear();COL.set(k,c);return c;}
  // ---- roads and footpaths: 1 road, 4 path ----
  const put=(x,y,z,t)=>{const k=(x>>4)+','+(z>>4);let l=PLAN.get(k);if(!l)PLAN.set(k,l={b:new Map([[k,[]]])});l.b.get(k).push((x&15)+(z&15)*16+(y+SEA)*256,t);};
  function ways(){
    const line=(l,wide,kind,rise)=>{
      const P=[];for(let i=1;i<l.length;i++){const [a,b,c]=l[i-1],[d,e,f]=l[i],n=Math.max(1,Math.round(Math.hypot(d-a,e-b)));for(let t=0;t<n;t++)P.push([a+(d-a)*t/n,b+(e-b)*t/n,c===undefined?null:c+(f-c)*t/n]);}
      const at=P.map(q=>bare(Math.round(q[0]),Math.round(q[1]))),Y=P.map((q,i)=>{const c=at[i],g=q[2]===null?c.h:q[2];return c.w!==null?Math.max(c.w+1,q[2]===null?-99:q[2]):g;});
      for(let i=1;i<Y.length;i++)Y[i]=Math.min(Y[i],Y[i-1]+rise);for(let i=Y.length-2;i>=0;i--)Y[i]=Math.min(Y[i],Y[i+1]+rise); // only ever cut into the hill
      const done=new Set();P.forEach((q,i)=>{const X=Math.round(q[0]),Z=Math.round(q[1]);for(let a=-wide;a<=wide;a++)for(let c=-wide;c<=wide;c++){
        if(a*a+c*c>wide*wide+1)continue;const x=X+a,z=Z+c,k=KEY(x,z);if(done.has(k))continue;const u=bare(x,z);let y=Math.round(Y[i]);const old=WAY.get(k);
        if(u.w!==null||y-u.h>5){if(done.has(k)||old&&old[0]<kind)continue;done.add(k);if(u.w!==null)y=Math.max(y,u.w+1);
          put(x,y,z,kind===1?COBBLE:SPLANK);if(wide>1&&Math.abs(a)+Math.abs(c)>=wide&&i%7===0)for(let e=y-1;e>u.h&&e>y-40;e--)put(x,e,z,kind===1?STONEBRICK:SPRUCELOG);continue;} // a bridge
        if(old&&old[0]<kind)continue;done.add(k);WAY.set(k,[kind,y]);}});
    };
    for(const l of J.roads)line(l,2,1,0.5);for(const l of J.paths)line(l,1,4,1);
  }
  // ---- what stands there from the beginning: the town by the river as stand-ins, its dock, the stone gate ----
  function build(){
    for(const [X,Z,size] of J.houses){
      const turn=X+Z&1,w=[6,7,9][size-1],d=[4,5,5][size-1],wall=[4,5,8][size-1],g=bare(X,Z).h,roof=[BRICK,SPLANK,DSLA][size-1],P=(a,y,c,t)=>put(X+(turn?a:c),y,Z+(turn?c:a),t);
      for(let a=-w-1;a<=w+1;a++)for(let c=-d-1;c<=d+1;c++){
        const out=Math.abs(a)>w||Math.abs(c)>d,edge=Math.abs(a)===w||Math.abs(c)===d,post=Math.abs(a)===w&&Math.abs(c)===d||a%4===0&&Math.abs(c)===d&&a!==0,x=X+(turn?a:c),z=Z+(turn?c:a),u=bare(x,z);if(u.w!==null)continue;
        if(!out)for(let y=Math.min(u.h,g-1);y<=g;y++)P(a,y,c,y===g&&!edge?PLANKS:COBBLE);for(let y=g+1;y<=g+wall+d+2;y++)if(y<=u.h||!out)P(a,y,c,AIR);
        if(!out&&edge)for(let y=1;y<=wall+(Math.abs(a)===w?d-Math.abs(c):0);y++){const door=a===0&&c===d&&y<3,win=!post&&y%4===2&&(Math.abs(c)===d?(a&1)===0:Math.abs(c)===2);if(!door)P(a,g+y,c,post?SPRUCELOG:win?GLASS:PLANKS);}
        if(Math.abs(c)<=d+1)P(a,g+wall+1+d-Math.abs(c),c,roof);
      }
      for(let y=1;y<=wall+d+3;y++)P(w-2,g+y,-1,COBBLE);P(0,g+wall,0,GLOWSTONE);P(-w+2,g+1,-d+2,GLOWSTONE);
    }
    {const [X,Z]=J.pier;for(let a=-20;a<=20;a++)for(let c=-20;c<=26;c++){const deck=Math.abs(a)<=2&&c>=-20&&c<=12||Math.abs(a)<=11&&c>=9&&c<=12;if(!deck)continue;const u=bare(X+a,Z+c);if(u.h>1)continue;put(X+a,1,Z+c,SPLANK);if((a===2||a===-2||Math.abs(a)===11)&&c%4===0)for(let y=0;y>u.h;y--)put(X+a,y,Z+c,SPRUCELOG);}}
    for(const [ax,az,bx,bz,w,lo,hi] of J.arch){const L=Math.hypot(bx-ax,bz-az),seen=new Set();for(let t=0;t<=L;t+=0.6)for(let u=-w;u<=w;u+=0.6){const q=t/L,x=Math.floor(ax+(bx-ax)*q-(bz-az)/L*u),z=Math.floor(az+(bz-az)*q+(bx-ax)/L*u),k=KEY(x,z);if(seen.has(k))continue;seen.add(k);
      const l=Math.round(lo-7*Math.pow(Math.abs(q*2-1),2.2)+vn(x*0.2,z*0.2)*2),h=Math.round(hi+vn(x*0.15+9,z*0.15)*3-(Math.abs(u)>w-1.5?2:0));for(let y=l;y<=h;y++)put(x,y,z,y===h&&h2(x,z)<0.7?GRASS:STONE);}}
  }
  // ---- what the game asks ----
  // One downhill vector per 3x3 map cell, shared by the current and the ripples.
  // A flat part still drains to its outlet. Average over nearby cells to follow bends.
  function current(k){
    if(currents.has(k))return currents.get(k);
    const l=WL[k],dist=reach.get(k);let a=0,b=0,u=0,v=0;
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      const n=k+i+j*W,t=WL[n];
      if(t===DRY||t===undefined){
        if(l===0&&dist&&HT[n]<0){u+=i*dist;v+=j*dist;}
        continue;
      }
      const d=cl(l-t,-48,48);a+=i*d;b+=j*d;
      if(!d&&dist){const f=dist-(reach.get(n)||dist);u+=i*f;v+=j*f;}
    }
    const slope=Math.hypot(a,b);
    if(slope<=2&&dist){a=u;b=v;}
    const m=Math.hypot(a,b),r=m>0?{fdx:a/m,fdz:b/m,w:8-Math.min(5,slope/90)}:null;
    currents.set(k,r);return r;
  }
  function riverInfo(x,z){
    const c=col(x,z);if(c.w!==null&&c.w>0||c.b===14&&c.w!==null){
      const lake=WL[c.k]===J.lake*16,r={surf:SEA+c.w,w:8,rel:0.5,ed:-3,lake,dep:c.w-c.h,cap:1e4,low:-1e4,gs:0,gt:0,gk:0,smax:0};
      if(lake||WL[c.k]===DRY)return r;
      if(WL[c.k]===0)r.mouth=reach.get(c.k)||Infinity;
      return Object.assign(r,current(c.k));
    }
    const d=BK[c.k];return d<14?{surf:-1,w:1,rel:1+d*0.5,ed:d*3-1,lake:false,dep:0,cap:1e4,low:-1e4,gs:0,gt:0,gk:0,smax:0}:null;
  }
  const field=(x,z)=>{const a=Math.floor((x+(z>>5)*7)/22),b=Math.floor(z/16);return {edge:((x+(z>>5)*7)%22+22)%22===0||(z%16+16)%16===0,k:h2(a*7,b*13)};};
  function top(x,z){
    const c=col(x,z),{b,s,h}=c,inR=c.w!==null&&(c.w>0||b===14),steep=s>1.15,r=h2(x*5+1,z*3-7);let t=GRASS;
    if(c.way)t=c.way===1?(r<0.55?GRAVEL:r<0.8?DIRT:COBBLE):r<0.7?DIRT:GRAVEL;
    else if(inR)t=s>1?STONE:vn(x*0.09,z*0.09)>0.5?GRAVEL:SAND;
    else if(c.w!==null)t=h<-14?GRAVEL:SAND;
    else if(b===12)t=s<0.35&&vn(x*0.05,z*0.05)>0.35?RED:0;
    else if(b===8||b===22||b===26)t=s>(b===26?1.4:2.4)?STONE:b===22&&r<0.4?ICE:SNOW;
    else if(b===9)t=r<0.12?GRAVEL:STONE;
    else if(b===1||b===11||b===25)t=steep&&b!==1?SANDSTONE:SAND;
    else if(b===19)t=h<5?SAND:GRASS;
    else if(b===24)t=r<0.5?GRAVEL:STONE;
    else if(steep&&vn(x*0.2,z*0.2)+s*0.5>0.95)t=STONE;
    else if(b===10||b===23)t=DRYGRASS;
    else if(b===21&&s<0.5){const f=field(x,z);t=f.edge||f.k<0.25?GRASS:FARMW;}
    if(!t)t=band(x,h,z);
    return {h:h+SEA,w:c.w===null?-1:c.w+SEA,wf:c.l===null?0:c.l+SEA,t,inR,desert:b===11||b===25,swamp:b===13&&!inR,beach:h<=1||inR,b,s,way:c.way,isl:c};
  }
  function band(x,y,z){return BANDS[((Math.floor((y+(vn(x*0.03,z*0.03)*4|0))/3)%5)+5)%5];}
  function rock(c,y,x,z,t){ // what lies in the ground; y as in the game
    const f=floor(x,z);if(f>0&&y<=f+h2(x*3+y,z)*3)return BEDROCK;if(f>0&&y<f+22&&t===STONE)return DSLA;
    const e=c.h+SEA-y;if(c.b===12&&e>0&&e<80&&!c.way&&(c.w===null||c.w<=0||e>2))return band(x,y-SEA,z);return t;
  }
  function floor(x,z){if(x!==fx||z!==fz){fv=floorAt(x,z);fx=x;fz=z;}return fv;} // asked for every stone of a column
  function floorAt(x,z){ // the bedrock follows the giant peak up, about 150 blocks below its ground
    const u=cl((x-X0)/48,0,LW-1.001),v=cl((z-Z0)/48,0,LOWH.length/LW-1.001),i=u|0,j=v|0,p=u-i,q=v-j,k=i+j*LW,l=(LOWH[k]*(1-p)+LOWH[k+1]*p)*(1-q)+(LOWH[k+LW]*(1-p)+LOWH[k+LW+1]*p)*q;return l<=175?0:Math.min((l-175)*1.4,l+SEA-140)|0;
  }
  function zone(x,z,dep){const n=vn(x*0.013+3,z*0.013+7);return dep<30?z>500&&dep>3&&dep<27&&n>0.4?1:z<=500&&dep>6&&n>0.5?2:dep<27?3:4:dep<62?4:n>0.62?6:5;} // the sea floor, see seaZone
  function tree(x,z,q,free,is,R){
    if(x>=1585&&x<=1695&&z>=-24&&z<=45)return null; // [kind, age, seed] or null, see treeAt in game.js. q: the die of this column
    const c=col(x,z),{b,h:e,s}=c;if(c.way||c.w!==null&&b!==13||e<2||s>1.5)return null;for(const [a,d] of [[3,0],[-3,0],[0,3],[0,-3]])if(WAY.has(KEY(x+a,z+d)))return null;
    for(const [X,Z,k] of J.houses)if(Math.abs(x-X)<13+k&&Math.abs(z-Z)<13+k)return null;if(Math.hypot(x-J.tree[0],z-J.tree[1])<34)return null;
    const wet=BK[c.k]*3,pine=()=>{const u=e+(R(4)-0.5)*26;return u<190?'pine':u<320?'slim':'crook';};
    if(wet<10&&(b===2||b===3||b===17||b===20)&&q<0.01)return free(5)?is('willow',0.25,0.35):null;
    switch(b){
      case 2:return q<0.0006?free(9)?is('lone',0.15,0.5):null:q<0.002?is('bush',0.4,0.2):null;
      case 3:{const g=vn(x*0.021,z*0.021)*2-1+(R(6)-0.5)*0.35;return q<0.02&&free(3)?is(g>0.3?'birch':g<-0.35?'maple':'oak',0.25,0.25):q<0.024?is('bush',0.4,0.3):null;}
      case 4:return q<0.0048?free(6)?is('old',0,0.45):null:q<0.0095?free(4)?is('beech',0.2,0.3):null:q<0.0125?is(R(5)<0.5?'bush':'oak',0):q<0.0145&&free(2)?is('fallen',0.2,0.4):null;
      case 5:return q<0.0034?free(6)?is('rain',0.1,0.4):null:q<0.027&&free(1)?is('jungle',0.36,0.22):null;
      case 6:return q<0.0115&&free(4)?is('cherry',0.2,0.3):null;
      case 7:{const k=pine();return q<0.018&&free(k==='pine'?3:2)?is(k,0.3,k==='pine'?0.3:0.25):null;}
      case 26:{const k=pine();return q<0.012&&free(2)?is(k,0.4,0.2):null;}
      case 9:return s<0.9&&e<330&&q<0.0016?is('slim',0.5,0.1):null;
      case 10:return q<0.0032?free(5)?is('acacia',0.2,0.35):null:q<0.006?is('shrub',0.3,0.3):null;
      case 11:case 25:return wet<16&&q<0.012?free(3)?is('date',0.25,0.35):null:q<0.0012?is('shrub',0.3,0.3):null;
      case 12:return s<0.6&&q<0.0022?is('shrub',0.3,0.3):null;
      case 13:return q<0.011&&free(3)?is('marsh',0.25,0.25):null;
      case 15:return q<0.0062?free(4)?is('redwood',0,0.24):null:q<0.0105&&free(2)?is(R(5)<0.7?'redwood':'bush',0):null;
      case 16:return q<0.02&&free(3)?is('maple',0.25,0.25):null;
      case 17:return q<0.022&&free(2)?is('birch',0.25,0.25):null;
      case 19:return q<0.013&&free(3)?is(e<9?'coco':'date',0.25,0.35):null;
      case 20:return q<0.0022?free(6)?is(R(5)<0.5?'oak':'maple',0.3,0.2):null:q<0.004?is('bush',0.4,0.3):null;
      case 23:return q<0.0004?free(7)?is('lone',0.3,0.2):null:q<0.0022?is('shrub',0.3,0.3):null;
    }
    return null;
  }
  // Store the crown once at its original resolution. Expand only the chunks
  // being drawn, using the same plan for the distant view and solid blocks.
  I.plantGreat=(great,vine)=>{
    const [x,z]=J.tree,y=col(x,z).h+1;
    const roots=new Map();
    function foot(i,j){
      const key=KEY(i,j);let r=roots.get(key);if(r)return r;
      const q=col(i,j);let bottom=-Infinity;
      for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
        const w=col(i+a,j+b).w;
        if(w!==null)bottom=Math.max(bottom,w+10-a*a-b*b);
      }
      r={bottom,offset:cl(q.h+1-y,-12,12)};roots.set(key,r);return r;
    }
    great((a,b,c,t)=>{
      const X=(x&~1)+2*a,Z=(z&~1)+2*c,Y=y+2*b;
      if(b<16){
        // Follow the slope at the foot and arch over the water at the roots.
        for(let i=X;i<=X+1;i++)for(let j=Z;j<=Z+1;j++){
          const {bottom,offset}=foot(i,j);
          const first=Y+Math.round(offset*cl(1-b/16,0,1));
          const end=Y+2+Math.round(offset*cl(1-(b+1)/16,0,1));
          for(let h=Math.max(first,bottom);h<end;h++)put(i,h,j,t);
        }
        return;
      }
      const k=(X>>4)+','+(Z>>4);
      let p=PLAN.get(k);if(!p)PLAN.set(k,p={b:new Map([[k,[]]])});
      // Even coordinates keep a doubled cell entirely within one chunk.
      const idx=(X&15)+16*(Z&15)+(Y+SEA)*256;
      if(t>=vine&&t<vine+4){
        const d=t-vine,i=idx+(d===1?1:d===2?16:0);
        p.b.get(k).push(i,t,i+256,t);
      }else (p.crown??=[]).push(idx,t);
    });
  };
  function plans(cx,cz){
    const k=cx+','+cz,p=PLAN.get(k);if(!p)return null;
    if(p.crown){
      const src=p.crown,base=p.b.get(k),out=new Int32Array(base.length+8*src.length);
      out.set(base);let n=base.length;
      for(let i=0;i<src.length;i+=2)for(let j=0;j<8;j++){
        out[n++]=src[i]+(j&1)+((j&2)<<3)+((j&4)<<6);out[n++]=src[i+1];
      }
      p.b.set(k,out);p.crown=null;
    }
    return p;
  }
  I.put=put;
  function at(q){q=q.toLowerCase().replace(/[-\s]+/g,' ').trim();if(!q||!J)return null;const l=J.places,n=p=>p[0].toLowerCase();return l.find(p=>n(p)===q)||l.find(p=>n(p).startsWith(q))||l.find(p=>n(p).includes(q))||null;}
  return I;
};

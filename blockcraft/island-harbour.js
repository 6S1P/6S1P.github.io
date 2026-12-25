// City pier, relative to sea level. Called lazily in both the main thread and terrain workers.
globalThis.harbourPlan=function(){
  const plan={b:new Map()},raw=planPut(plan),post=SPRUCELOG,stone=STONEBRICK,green=COPB+7;
  const put=(x,y,z,t)=>raw(x,SEA+y,z,t);
  function fill(x,X,y,Y,z,Z,t){for(let i=x;i<=X;i++)for(let j=y;j<=Y;j++)for(let k=z;k<=Z;k++)put(i,j,k,t);}
  const pole=(x,y,z,h,t)=>fill(x,x,y,y+h-1,z,z,t);
  const lamp=(x,y,z)=>{put(x,y,z,post);pole(x,y+1,z,2,FENCE);put(x,y+3,z,LANT);};
  function sign(x,y,z,d,...lines){put(x,y,z,SIGN+d);SIGN_AT.set([x,SEA+y,z].join(),['',...lines]);}
  function chest(x,y,z,d){put(x,y,z,CHEST+d);LOOT_AT.set([x,SEA+y,z].join(),['harbour',x*787+z]);}
  // Stepped stone edge. Only the retaining wall and piles descend below the surface.
  function apron(x,X,z,Z,y){
    for(let a=x;a<=X;a++)for(let c=z;c<=Z;c++){
      const edge=a===x||a===X||c===z||c===Z, h=heightAt(a,c)-SEA;
      pole(a,y+1,c,Math.max(2,h-y+2),AIR);
      if(edge)pole(a,Math.max(-14,Math.min(h,y-1)),c,y-Math.max(-14,Math.min(h,y-1)),stone);
      put(a,y,c,edge||a%6===0||c%6===0?stone:hash2(a,c)<.32?COBBLE:STONEBRICK);
    }
  }
  apron(1590,1689,-19,12,4);apron(1590,1637,13,24,4);
  apron(1638,1689,13,19,1);apron(1598,1637,25,58,1);apron(1613,1637,59,71,1);
  for(let i=0;i<3;i++){
    fill(1598,1637,1,3-i,25+i,25+i,stone);fill(1598,1637,4-i,4-i,25+i,25+i,stairId(2,0,0));
    fill(1638,1689,1,3-i,13+i,13+i,stone);fill(1638,1689,4-i,4-i,13+i,13+i,stairId(2,0,0));
    fill(1690+i,1690+i,1,3-i,-4,11,stone);fill(1690+i,1690+i,4-i,4-i,-4,11,stairId(2,3,0));
  }
  // Pier fingers, boarding platforms, painted flags and sea lights. No piles in the fairway.
  function deck(x,X,z,Z){
    for(let a=x;a<=X;a++)for(let c=z;c<=Z;c++){
      const edge=c===z||c===Z;
      put(a,1,c,edge||a%8===0?SPLANK:PLANKS);
      if(edge&&(a%6===0||a===X)){
        pole(a,-12,c,13,3072+post);put(a,0,c,post);put(a,-4,c,SEALAN);
      }
    }
  }
  for(const z of [20,36,52,68]){
    deck(1638,1677,z,z+3);
    for(const x of [1640,1650,1666,1677]){put(x,2,z,post);put(x,3,z,LANT);}
    pole(1677,2,z+2,8,FENCE);put(1677,10,z+2,LANT);
    for(let j=0;j<3;j++){put(1676-j,9,z+2,WOOLB);put(1676-j,8,z+2,WOOLW);}
    if(z!==68){
      fill(1658,1663,1,1,z+4,z+6,PLANKS);
      sign(1639,2,z+1,1,'BAY 0'+(1+(z-20)/16),'SUBMARINES');
      for(let i=0;i<4;i++)put(1635+i,1,z+1,WOOLB);
    }
  }
  deck(1693,1695,-4,21);deck(1690,1692,12,21);
  for(let z=-3;z<=21;z+=6){deck(1696,1707,z,z+1);put(1707,2,z,post);put(1707,3,z,LANT);}
  // Twin brick sheds facing the berths. Open bays have roof trusses and a lit workbench.
  function shed(x,X,c,h,r,wall,roof){
    fill(x,X,h,h,c-r,c+r,SPLANK);
    for(let i=-r;i<=r;i++){
      const top=h+6+Math.floor((r-Math.abs(i))*.68);
      pole(x,h+1,c+i,top-h,wall);
      if(Math.abs(i)>2)pole(X,h+1,c+i,top-h,wall);
      else pole(X,h+5,c+i,top-h-4,wall);
      if(Math.abs(i)===r)for(let a=x;a<=X;a++){
        pole(a,h+1,c+i,6,(a-x)%5===0?post:wall);
        if((a-x)%5&&a<X)pole(a,h+2,c+i,2,GLASS);
      }
      if(Math.abs(i)===3)pole(X,h+1,c+i,5,post);
      fill(x-1,X+1,top,top+1,c+i,c+i,roof);
    }
    fill(x,X,h+5,h+5,c-r,c-r,SPLANK);fill(x,X,h+5,h+5,c+r,c+r,SPLANK);
    for(const a of [x+3,X-3]){fill(a,a,h+5,h+5,c-r,c+r,post);put(a,h+4,c,LANTH);}
    for(const a of [c-3,c+3])put(X+1,h+4,a,LANTH);
    chest(x+1,h+1,c+2,3);put(x+1,h+1,c+1,CRAFT);
    for(let i=0;i<3;i++)pole(x+3+i,h+1,c-r+1,i+1,i===0?HAY:BPLANK);
  }
  for(const z of [34,46]){
    shed(1600,1619,z,1,6,BRICK,green);
    for(let n=0;n<3;n++)put(1601,2,z-n,FURN+3);
    put(1603,2,z+2,ANVIL);
    for(let a=1606;a<1612;a++){if(a%3===0)put(a,2,z+2,BARS);put(a,3,z+2,a===1611?WOOLR:IRONBLK);}
    sign(1620,6,z,3,z===34?'REPAIR SHOP':'TORPEDO WORKS');
    pole(1603,7,z-3,6,BRICK);put(1603,13,z-3,DSBR);
  }
  shed(1670,1683,-5,4,5,CALC,DSBR);sign(1684,9,-5,3,'BOATHOUSE');
  shed(1668,1679,6,4,4,CALC,DSBR);sign(1680,9,6,3,'DIVE STORE');
  for(let i=0;i<4;i++){pole(1670+i*2,5,9,2,WOOLY);put(1670+i*2,7,9,BARS);}
  // Timber framed, two-storey chart house and crew lodge. Walkable balconies, stairs and beds.
  for(const x of [1628,1654]){
    const office=x===1628;
    for(const h of [4,10]){
      fill(x-8,x+8,h,h,-11,4,SPLANK);
      for(let a=-8;a<=8;a++)for(let c=-11;c<=4;c++)if(Math.abs(a)===8||c===-11||c===4){
        const beam=Math.abs(a)===8?(c+11)%5===0:a%4===0;
        pole(x+a,h+1,c,5,beam?post:CALC);
        if(!beam)pole(x+a,h+2,c,h===10&&office?3:2,GLASS);
      }
      fill(x-1,x+1,h+1,h+3,4,4,AIR);
      for(const a of [-4,4])for(const c of [-7,0])put(x+a,h+5,c,LANTH);
      if(office){
        fill(x-6,x-4,h+1,h+3,-10,-10,SHELF);
        fill(x-3,x+3,h+1,h+1,-5,-3,BPLANK);put(x,h+2,-4,LECT);
        for(const a of [-2,2])put(x+a,h+1,-2,stairId(4,0,0));
      }else for(const a of [-6,-3,0,3]){put(x+a,h+1,-9,BEDH);put(x+a,h+1,-8,BEDF);chest(x+a+1,h+1,-9,0);}
    }
    for(let j=0;j<6;j++){
      fill(x+5,x+6,5,5+j,1-j,1-j,SPLANK);
      if(j>=2)fill(x+5,x+6,10,10,1-j,1-j,AIR);
      fill(x+5,x+6,5+j,5+j,1-j,1-j,stairId(4,0,0));
    }
    fill(x-9,x+9,10,10,5,7,SPLANK);fill(x-9,x+9,11,11,7,7,FENCE);
    for(const a of [-9,-5,5,9]){pole(x+a,5,7,5,post);put(x+a,12,7,LANT);}
    if(!office)for(let a=-4;a<=4;a++)fill(x+a,x+a,8,8,6,10,a%2?WOOLB:WOOLW);
    for(let k=0;k<=(office?5:8);k++){
      const y=16+Math.floor(k*.75),m=office?k:0;
      fill(x-9+m,x+9-m,y,y+1,-12+k,-12+k,green);fill(x-9+m,x+9-m,y,y+1,5-k,5-k,green);
      if(office)for(const a of [-9+k,9-k])fill(x+a,x+a,y,y+1,-12+k,5-k,green);
      else for(const a of [-8,8])fill(x+a,x+a,16,y,-11+k,4-k,CALC);
    }
    sign(x,8,5,0,office?'CHART ROOM':'CREW LODGE');
  }
  // Striped beacon rising through the office roof. Ladder runs up the inside of the shaft.
  for(let h=16;h<=32;h++){
    fill(1625,1631,h,h,-7,-1,h>=30?GLASS:h%6>=3?WOOLR:CALC);fill(1626,1630,h,h,-6,-2,AIR);
    if(h===29)fill(1624,1632,h,h,-8,0,DSBR);
  }
  for(let h=11;h<=29;h++){put(1626,h,-4,post);put(1627,h,-4,LADDER+3);}
  pole(1629,30,-4,3,GLOWSTONE);
  for(let r=4;r>=0;r--)fill(1628-r,1628+r,37-r,37-r,-4-r,-4+r,WOOLR);
  // Yellow quay crane, lattice boom, hanging crate.
  for(const x of [1619,1625])for(const z of [53,57]){pole(x,2,z,9,WOOLY);put(x,2,z,DSTI);}
  fill(1618,1626,10,10,52,58,DSTI);fill(1620,1624,11,14,54,56,WOOLY);
  fill(1621,1624,12,13,54,56,GLASS);
  for(let x=1614;x<=1636;x++){
    put(x,15,55,WOOLY);put(x,18,55,WOOLY);pole(x,16,55,2,x%3?BARS:WOOLY);
  }
  fill(1613,1616,14,17,54,56,DSTI);pole(1634,7,55,8,BARS);fill(1633,1635,5,6,54,56,BPLANK);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)pole(1603+i*2,2,54+j,1+(i+j)%3,(i+j)%2?BPLANK:HAY);
  // Beach house from the old harbour, including the roof and furnished rooms.
  // Original (4027,145,913) moves to (1592,SEA+4,-5). Keep the east-facing doors.
  // Layers run bottom up, rows north to south. Letters index the original block IDs.
  {
    const ids=[1,4,6,8,10,68,69,72,75,91,99,105,138,139,147,418,420,516,518,519,572,695,696,697,764,785,786,787,788,789,790,869],layers=[
      '.D.D......... ......D...... ............. .......D..... .....D....... ..........D.. ......D...... ...D......... ....D........ ....DD....... .......D..... ...........B.',
      '.DDDDDDDDDD.. .DDDDDDDDDDD. .DDDDDDDDDDD. DDDDDDDDDDDD. ..DDDDDDDDDD. ..DDDDDDDDDDe ..DDDDDDDDDDe ..DDDDDDDDDD. ..DDDDDDDDDD. ..DDDDDDDDDD. ..DDDDDPPDDD. AA...DDDDDD..',
      '..DDDDDDDDD.. .DDDe..R.LLD. .DDDe..T.LLD. .Dbbb..T...D. .DN....TSSSD. .DN.......OJ. .DN.......OJ. .DY........D. .DY........D. .D.........D. .DfffHHIIMMD. ..DDDDDDDDD..',
      '..DDDDEEEDD.. .DGG.....QQD. .DFF.....QQD. .D.........D. .DN........E. .DN........K. .EW........K. .EV........E. .EX........D. .E.........D. .D.........D. ..DDDDEEEDD..',
      '..DDDDEEEDD.. .D.........D. .D.........D. .DN........D. .DN........E. .DN........E. .E.........E. .E.........E. .E.........D. .E.........D. .D.........D. ..DDDDEEEDD..',
      '..DDDDDDDDD.. .DCC.....CCD. .DC.......CD. .D.........D. .D.........D. .D.........D. .D.........D. .D.........D. .D.........D. .DC.......CD. .DCC.....CCD. ..DDDDDDDDD..',
      '.ZZZZZZZZZZZZ .ZddddddddeZZ .ZcaaaaaaaeZZ .ZcaU...UaeZZ .Zca.....aeZZ .Zca.....aeZZ .Zca.....aeZZ .Zca.....aeZZ .ZcaU...UaeZZ .ZcaaaaaaaeZZ .ZbbbbbbbbeZZ .ZZZZZZZZZZZZ',
      '............. ............. ...dddddde... ...caaaaae... ...ca...ae... ...ca...ae... ...ca...ae... ...ca...ae... ...caaaaae... ...cbbbbbb... ............. .............',
      '............. ............. ............. ....cdddd.... ....caaae.... ....caUae.... ....caUae.... ....caaae.... ....cbbbb.... ............. ............. .............',
      '............. ............. ............. ............. .....dde..... .....cae..... .....cae..... .....bbb..... ............. ............. ............. .............',
      '............. ............. ............. ............. ............. ......d...... ......b...... ............. ............. ............. ............. .............'
    ];
    for(let h=0;h<layers.length;h++)for(let z=0;z<12;z++)for(let x=0;x<13;x++){
      const t=ids['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef'.indexOf(layers[h][z*14+x])];
      if(t)put(1592+x,4+h,z-5,t);
    }
  }
  // Captain's counter. The orange canopy faces players coming from the town path.
  for(const x of [1608,1614])for(const z of [9,13])pole(x,5,z,5,post);
  fill(1609,1613,5,5,10,10,SPLANK);fill(1609,1613,5,7,13,13,SPLANK);
  for(let x=1607;x<=1615;x++){fill(x,x,9,9,8,14,x%2?WOOLW:WOOLO);put(x,8,8,x%2?WOOLW:WOOLO);}
  sign(1611,8,7,2,'SUB BATTLE','CAPTAIN');
  for(const x of [1608,1614])put(x,7,8,LANTH);
  for(const [x,z] of [[1592,-12],[1606,-6],[1616,-6],[1595,22],[1620,19],[1636,12],[1640,9],[1687,-11]])lamp(x,5,z);
  for(const z of [30,46,62])lamp(1636,2,z);
  // Cargo waiting under the crane, striped loading edges and low quayside benches.
  for(let x=1616;x<=1626;x+=3)for(let z=63;z<=66;z+=3){
    const h=1+(x+z)%3;
    fill(x,x+1,2,1+h,z,z+1,h===1?HAY:h===2?BPLANK:SPLANK);
  }
  for(let x=1613;x<=1637;x++)put(x,1,71,x%4<2?DSTI:WOOLY);
  for(const z of [30,46,62]){
    for(let a=-3;a<=3;a++)put(1637,1,z+a,Math.abs(a)<2?WOOLY:DSTI);
    for(const x of [1646,1669])for(let i=0;i<3;i++)put(x+i,1,z-7,WOOLW);
  }
  for(const [x,y,z] of [[1594,4,16],[1621,4,19],[1643,4,10],[1623,1,38]]){
    fill(x,x+7,y+1,y+1,z,z,SPLANK);
    for(let i=1;i<7;i++){
      put(x+i,y+1,z,GRASS);put(x+i,y+2,z,i%3?POPPY:DANDELION);
      put(x+i,y+1,z+1,stairId(4,0,0));
    }
    for(const a of [x,x+7])put(a,y+2,z,LANT);
  }
  return plan;
};

// Island-only. The officer is one static mesh. There is no battle simulation in this room.
window.Harbour=function(G){
  const X=1611.5,Z=11.55,Y=G.SEA+5;
  let person,menu,screen='',choice=null,ready=false,nonce='',summary='',again=0,approved='',pending;
  const names=['Orca','Manta','Nautilus'],sub=()=>G.sub(),local=()=>({id:G.MYID,name:G.name,entry:choice&&[choice,ready,nonce,approved]});
  const crew=()=>[local(),...[...G.REM.values()].filter(r=>r.dim===0&&!r.dead&&performance.now()-r.t<8000)].filter(r=>r.entry).sort((a,b)=>a.id<b.id?-1:1);
  function officer(){
    const positions=[],colours=[];
    function box(x,y,z,w,h,d,col){
      const shape=new THREE.BoxGeometry(w,h,d).toNonIndexed(),p=shape.attributes.position,n=shape.attributes.normal,c=new THREE.Color(col);
      for(let i=0;i<p.count;i++){
        positions.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
        const f=0.87+0.13*n.getY(i)-0.1*n.getX(i);colours.push(c.r*f,c.g*f,c.b*f);
      }
      shape.dispose();
    }
    const navy=0x243658,skin=0xebae76,black=0x2b1e1b,hat=0xfff4d4;
    box(0,.7,0,.78,1.4,.44,navy);box(0,1.8,0,.73,.77,.69,skin);
    for(const i of [-1,1]){
      box(i*.52,.98,0,.26,.82,.42,navy);box(i*.52,.57,0,.26,.22,.39,skin);box(i*.16,1.84,-.35,.085,.1,.035,black);
      box(i*.14,1.62,-.36,.26,.09,.04,black);box(i*.245,1.57,-.36,.06,.08,.04,black);
    }
    box(0,1.7,-.4,.12,.14,.1,skin);box(0,1.39,0,.87,.16,.52,0xf58128);
    box(0,2.16,0,.88,.19,.83,hat);box(0,2.05,-.12,.8,.09,.85,navy);
    box(0,2.16,-.424,.14,.14,.05,0xffc237);box(0,1.16,-.23,.09,.09,.05,0xffc237);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    person=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true}));person.position.set(X,Y,Z);G.scene.add(person);
  }
  function aim(){
    const p=G.P,dx=X-p.x,dz=Z-p.z,dy=Y+1.45-p.y-p.eye,d=Math.hypot(dx,dy,dz);
    if(G.DIM||d>5||p.z>Z||G.dead||G.spec||G.busy||!G.playing||G.seated)return false;
    return (-Math.sin(G.yaw)*dx-Math.cos(G.yaw)*dz)*Math.cos(G.pitch)+Math.sin(G.pitch)*dy>d-.38;
  }
  const tip=document.createElement('div');tip.style.cssText='position:absolute;left:50%;top:57%;transform:translateX(-50%);font: bold 14px monospace;color:#ffda85;background:#061429d9;padding:8px;display:none;pointer-events:none';tip.textContent=G.touch?'Tap the captain for submarines':'Captain  /  Sub Battle & docks';document.getElementById('ui').append(tip);
  const style=document.createElement('style');
  style.textContent=`
  #harbour{position:fixed;inset:0;z-index:180;display:grid;place-items:center;background:#03142789;pointer-events:auto;font:16px/1.32 system-ui;color:#f2f6ef}
  #harbour section{background:#0b2034f7;border:3px solid #507181;border-top:5px solid #f4a434;box-shadow:0 10px 0 #071423a0;padding:16px 22px;box-sizing:border-box;width:min(520px,95vw);max-height:94vh;overflow:auto;touch-action:pan-y}
  #harbour h2{margin:0;font:900 24px/1.2 monospace;color:#ffcf78;letter-spacing:1px}
  #harbour p{margin:9px 0;color:#cbe0eb;font-size:15px}
  #harbour button{display:block;background:#22435c;color:white;border:1px solid #64859a;border-bottom:3px solid #061424;text-align:left;font:700 16px system-ui;padding:10px 13px;margin:5px 0;width:100%;cursor:pointer;touch-action:manipulation}
  #harbour button.close{float:right;width:auto;min-height:44px;margin:0 0 4px 8px}#harbour button.primary{background:#116965}#harbour button.warn{background:#793b34}#harbour button:hover:not(:disabled){outline:2px solid #fbc875}#harbour button:disabled{opacity:.56;cursor:default}
  @media(max-height:480px){#harbour section{padding:9px 16px}#harbour p{margin:4px 0;font-size:13px}#harbour button{min-height:44px;padding:6px 10px;margin:3px 0;font-size:14px}}
  `;document.head.append(style);
  function close(){
    if(!menu||pending)return;
    menu.remove();menu=null;choice=null;ready=false;approved='';screen='';G.sendPos(true);G.resume();
  }
  function show(s){
    if(!menu){
      menu=document.createElement('div');menu.id='harbour';document.body.append(menu);
      for(const e of ['mousedown','mouseup','touchstart','touchend','pointerdown','click','wheel'])menu.addEventListener(e,q=>q.stopPropagation());
      G.pause();tip.style.display='none';
    }
    screen=s;summary='';draw();
  }
  function join(id){choice=id;ready=false;approved='';nonce=crypto.getRandomValues(new Uint32Array(2)).join('');G.sendPos(true);show('battle');}
  function draw(){
    const rows=crew(),caps=rows.filter(q=>q.entry[0]===q.id),active=sub(),boats=active?.harbour();
    const key=JSON.stringify([screen,rows.map(q=>[q.id,q.name,q.entry.slice(0,2)]),boats,!!pending]);
    if(!menu||summary===key)return;
    summary=key;const section=document.createElement('section');
    function el(t,v){const a=document.createElement(t);a.textContent=v;section.append(a);return a;}
    const btn=(t,f,c='',off=false)=>{const a=el('button',t);a.className=c;a.disabled=off||!!pending;a.onclick=f;};
    if(screen==='home')btn('Close',close,'close');
    el('h2',screen==='battle'?'SUB BATTLE':'HARBOUR CAPTAIN');
    if(screen==='battle'){
      el('p','Sink every rival sub or hold the orange zone alone for 60 seconds. Survival only. /give up returns you to the island.');
      if(!caps.some(q=>q.id===G.MYID))btn('Captain my own sub',()=>join(G.MYID),'primary',caps.length>=3||ready);
      caps.forEach((q,i)=>{
        const m=rows.filter(r=>r.entry[0]===q.id),selected=choice===q.id;
        btn((selected?'✓  ':'Join ')+names[i]+'  /  '+q.name+'   ·   '+m.length+'/4',()=>join(q.id),selected?'primary':'',selected||ready||m.length>=4);
        el('p',m.map(r=>r.name+(r.entry[1]?' ✓':'')).join('   ·   '));
      });
      if(choice)btn(ready?'Cancel ready':'Ready',()=>{ready=!ready;approved='';G.sendPos(true);draw();},'primary');
      el('p',pending?'Crew confirmed. Sailing to Crown Basin…':caps.length<2?'Waiting for a second submarine.':'The match starts when all crews are ready.');
      btn('Leave lobby',()=>{join(null);show('home');});
    }else if(screen==='recall'){
      el('p','Remove all '+boats?.count+' submarines in this island world? Anyone aboard will be put off. Stored items in their chests will be lost.');
      btn('Remove all submarines',()=>{active?.recall();close();},'warn');btn('Cancel',()=>show('home'));
    }else{
      el('p','Crown Basin  /  Solo or crew of up to four');
      btn('Sub Battle  ›  Choose your crew',()=>show('battle'),'primary');
      el('p',boats?'Launch a submarine in a free bay.':'The submarine mod is off.');
      boats?.free.forEach((free,i)=>btn('Bay 0'+(i+1)+(free?'    Launch submarine':'    Occupied'),()=>{active.spawnBay(i);close();},'',!free));
      btn('Recall all submarines'+(boats?'  ('+boats.count+')':''),()=>show('recall'),'warn',!boats?.count);
    }
    const scroll=menu.firstChild?.dataset.screen===screen?menu.firstChild.scrollTop:0;section.dataset.screen=screen;menu.replaceChildren(section);section.scrollTop=scroll;
  }
  function travel(){
    const {room,teams}=pending;
    try{
      sessionStorage.setItem('battle.'+room,JSON.stringify({room,teams,id:G.MYID,home:G.room,until:Date.now()+3600000}));
      G.travel(room);
    }catch{pending=null;close();G.toast('Session storage is needed to return to this island.');}
  }
  function lobby(){
    const rows=crew(),caps=rows.filter(r=>r.id===r.entry[0]);
    if(choice&&!caps.some(r=>r.id===choice)){join(null);return;}
    if(caps.length>3&&caps.slice(3).some(r=>r.id===G.MYID)){join(null);return;}
    const teams=caps.map(r=>[r.id,...rows.filter(u=>u.id!==r.id&&u.entry[0]===r.id).map(u=>u.id)]);
    if(teams.some(l=>l.slice(4).includes(G.MYID))){join(null);return;}
    const ok=caps.length>=2&&caps.length<=3&&teams.every(l=>l.length<=4)&&rows.every(r=>r.entry[1]&&teams.some(l=>l.includes(r.id)));
    // All participants echo the same roster before leaving the island. No host clock needed.
    const sig=ok?rows.map(r=>r.id+r.entry[0]+r.entry[2]).join('.'):'';
    if(sig!==approved){approved=sig;G.sendPos(true);return;}
    if(sig&&rows.every(r=>r.entry[3]===sig)){
      pending={room:(G.room.startsWith('t-')?'t-':'')+'battle-'+caps[0].entry[2],teams};
      G.sendPos(true);setTimeout(travel,2400);
    }
  }
  return {
    get open(){return !!menu;},close,
    act(){if(!aim())return false;show('home');return true;},
    send(m){if(choice)m.lobby=local().entry;},
    receive(r,m){const e=m.lobby;r.entry=Array.isArray(e)&&e.length===4&&/^(?:[a-z0-9]{7}|[a-f0-9]{16})$/.test(e[0])&&typeof e[1]==='boolean'&&/^\d{2,20}$/.test(e[2])&&typeof e[3]==='string'&&e[3].length<460?e:null;},
    tick(dt){
      again-=dt;if(again>0)return;again=.14;
      const near=G.DIM===0&&Math.hypot(G.P.x-X,G.P.z-Z)<80;
      if(near&&!person)officer();if(person)person.visible=near;
      tip.style.display=near&&!menu&&aim()?'block':'none';
      if(!menu||pending)return;
      if(!near||G.dead){close();return;}
      if(screen==='battle'&&choice)lobby();
      draw();
    }
  };
};

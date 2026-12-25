// The furniture mod: chairs, sofas, benches, tables, cabinets, lamps and rugs. Switched on and off for the whole world with /mod furniture.
// It only describes its things; what they do lies in game.js: how they join up (thingShape, thingAt), sitting (sitOn and below), lamps and cabinets (useThing).
// Whoever plays without this file does not see the furniture, but keeps it in the records.
//
// Numbers of this mod: blocks 932 to 999, all in use, and the pictures 976 to 986. A block needs a number below 1024 (the tables for light, the pages of older
// versions), so there are few left: 913 to 931 and 1020 to 1023. That is why there are three woods and three colours of cloth, not all ten.
(window.BLOCKDEFS=window.BLOCKDEFS||[]).push((()=>{
  const WOOD=[['Oak','Planks','橡木',8,8],['Birch','Birch Planks','白桦木',417,320],['Spruce','Spruce Planks','云杉木',418,321]], // name, made of, Chinese, sounds like, picture
    CLOTH=[['White',0,'白色',[214,210,200],27],['Red',1,'红色',[158,44,40],28],['Blue',6,'蓝色',[52,72,156],33]],DARK=321,IRON=239;
  const N=1,E=2,S=4,W=8,when=f=>{let b=0;for(let m=0;m<16;m++)if(f(m))b|=1<<m;return b;}, // for which joined sides a box is there, see thingShape
    no=q=>when(m=>!(m&q)),L=m=>!!(m&W),R=m=>!!(m&E);
  const things=[],recipes=[],add=d=>things.push({bag:'Home',ver:24,...d}),make=(out,n,rows,g)=>recipes.push({out,n,w:rows[0].length,h:rows.length,g:rows.join('').split('').map(c=>c===' '?'':g[c])});
  const feet=(h,q,i=1,o=3)=>[[i,0,i,o,h,o,q,no(N|W)],[16-o,0,i,16-i,h,o,q,no(N|E)],[i,0,16-o,o,h,16-i,q,no(S|W)],[16-o,0,16-o,16-i,h,16-i,q,no(S|E)]]; // a leg only where the table ends both ways
  WOOD.forEach(([name,planks,zh,like,p],i)=>{
    const wood={like,hard:[1.5,1,0],a:p},g={P:planks,S:'Stick',C:'Chest'};
    add({...wood,t:932+i*4,n:4,name:name+' Chair',zh:zh+'椅子',turn:4,seat:10,
      box:[[2,0,2,4,16,4,p],[12,0,2,14,16,4,p],[2,0,12,4,8,14,p],[12,0,12,14,8,14,p],[2,8,2,14,10,14,p],[4,11,2.5,12,12.5,3.5,p],[4,14,2.5,12,16,3.5,p]]});
    make(932+i*4,2,['P  ','PPP','S S'],g);
    add({...wood,t:944+i*2,n:2,name:name+' Bench',zh:zh+'长凳',turn:2,join:'row',seat:10,
      box:[[0,8,3,16,10,13,p],[1,0,4,3,8,12,p,when(m=>!L(m))],[13,0,4,15,8,12,p,when(m=>!R(m))],[0,4,7,16,5.5,9,p]]});
    make(944+i*2,2,['PPP','S S'],g);
    add({...wood,t:950+i,name:name+' Table',zh:zh+'餐桌 桌子',join:'all',box:[[0,14,0,16,16,16,p],...feet(14,p)]});
    make(950+i,2,['PPP','S S','S S'],g);
    add({...wood,t:953+i,name:'Small '+name+' Table',zh:zh+'茶几 小桌子',join:'all',box:[[0,8,0,16,10,16,p],...feet(8,p)]});
    make(953+i,2,['PP','SS'],g);
    const d=[[166,132,80],[206,190,138],[112,82,48]][i];
    add({...wood,t:956+i*4,n:4,a:976+i,hard:[2.5,1,0],name:name+' Cabinet',zh:zh+'柜子',turn:4,slots:27,
      box:[[0,1,0,16,14,14.5,p],[1,1,14.5,15,14,15.2,976+i],[0,14,0,16,16,16,p],[1,0,1,15,1,14,DARK]],
      draw(x,y,v){const n=v(8),door=x<8?x:15-x,e=door===1||door===7||y===2||y===14,k=door===6&&(y===7||y===8);return k?[232+n,196+n,96+n]:(door===2||door===6||y===3||y===13?d.map(c=>c*0.86):e?d.map(c=>c*0.62):d).map(c=>c+n);}});
    make(956+i*4,1,['PPP','PCP','PPP'],g);
  });
  CLOTH.forEach(([name,,zh,c,p],i)=>{
    const cloth={like:25,hard:[0.8,-1,0],a:979+i},q=979+i,g={W:name+' Wool',P:'Planks',C:name+' Carpet',S:'String'};
    // a sofa: 1 and 4 mean a second back on its right or left, there it is the corner
    const cu=(l,r)=>[l?0:3,6,4,r?16:13,10,16,q,when(m=>!(m&(N|S))&&L(m)===!!l&&R(m)===!!r)],legs=(a,f)=>[[a,0,1,a+2,2,3,DARK,when(f)],[a,0,13,a+2,2,15,DARK,when(f)]];
    add({...cloth,t:968+i*4,n:4,name:name+' Sofa',zh:zh+'沙发',turn:4,join:'sofa',seat:10,
      box:[[0,2,0,16,6,16,p],[0,6,0,16,16,4,p],cu(0,0),cu(1,0),cu(0,1),cu(1,1),
        [0,6,4,3,12,16,p,when(m=>!L(m)&&!(m&S))],[13,6,4,16,12,16,p,when(m=>!R(m)&&!(m&N))],
        [12,6,4,16,16,16,p,when(m=>m&N)],[0,6,4,4,16,16,p,when(m=>m&S)],[0,6,4,12,10,16,q,when(m=>(m&N)&&L(m))],[3,6,4,12,10,16,q,when(m=>(m&N)&&!L(m))],[4,6,4,16,10,16,q,when(m=>(m&S)&&R(m))],[4,6,4,13,10,16,q,when(m=>(m&S)&&!R(m))],
        ...legs(1,m=>!L(m)),...legs(13,m=>!R(m))],
      draw(x,y,v){const n=v(7),e=x===0||y===0||x===15||y===15;return c.map(k=>k*(e?0.8:1.06)+n);}});
    make(968+i*4,1,['W W','WWW','PPP'],g);
    add({...cloth,t:980+i*4,n:4,name:name+' Armchair',zh:zh+'扶手椅 单人沙发',turn:4,seat:10,
      box:[[2,0,2,4,2,4,DARK],[12,0,2,14,2,4,DARK],[2,0,12,4,2,14,DARK],[12,0,12,14,2,14,DARK],[1,2,1,15,6,15,p],[4,6,4,12,10,15.5,q],[2,6,1,14,16,4,p],[1,6,2,4,15,6,p],[12,6,2,15,15,6,p],[1,6,6,4,11,15,p],[12,6,6,15,11,15,p],[1,11,6,4,12,15.5,DARK],[12,11,6,15,12,15.5,DARK]]});
    make(980+i*4,1,['W ','WW','PP'],g);
    const rim=i===0?33:27; // the border: blue round the white one, white round the others
    add({like:25,hard:[0.1,-1,0],t:997+i,a:982+i,name:name+' Rug',zh:zh+'地毯 大地毯',join:'all',thin:true,
      box:[[0,0,0,16,1,16,982+i],[0,1,0,16,1.2,2,rim,no(N)],[14,1,0,16,1.2,16,rim,no(E)],[0,1,14,16,1.2,16,rim,no(S)],[0,1,0,2,1.2,16,rim,no(W)]],
      draw(x,y,v){const n=v(10),a=Math.min(x,15-x),b=Math.min(y,15-y),r=(7-a)+(7-b),k=r===4||r===5?1.5:r<2?0.62:a+b<2?1.3:1;return i===0&&k>1?[92+n,112+n,176+n]:i&&k>1?[222+n,186+n,112+n]:c.map(q=>q*k+n);}});
    make(997+i,4,['CSC','SCS'],g);
  });
  const shade=(g,y,p)=>[[4-g,y,4-g,12+g,y+5,12+g,p],[5-g,y+5,5-g,11+g,y+8,11+g,p]],pole=(y0,y1)=>[7.4,y0,7.4,8.6,y1,8.6,IRON],base=[5,0,5,11,1,11,IRON];
  const paper=lit=>(x,y,v)=>{const n=v(6),f=x%4===0?0.93:1;return lit?[255*f,(226-y*2)*f+n,(158-y*3)*f+n]:[204*f+n,194*f+n,170*f+n];};
  add({like:25,hard:[0.4,-1,0],t:992,n:3,a:985,name:'Floor Lamp',zh:'落地灯',tall:true,lamp:true,light:[0,0,14],draw:paper(false),
    looks:[[base,pole(1,16)],[pole(0,6),...shade(1,5,985)],[pole(0,6),...shade(1,5,986)]],show:[[5.5,0,5.5,10.5,1,10.5,IRON],pole(1,9),[4.5,9,4.5,11.5,13,11.5,986],[5.5,13,5.5,10.5,16,10.5,986]]});
  add({like:25,hard:[0.4,-1,0],t:995,n:2,a:986,name:'Table Lamp',zh:'台灯',lamp:true,light:[0,13],draw:paper(true),
    looks:[[[6,0,6,10,2,10,DARK],pole(2,6),...shade(0,5,985)],[[6,0,6,10,2,10,DARK],pole(2,6),...shade(0,5,986)]]});
  things[things.length-1].show=things[things.length-1].looks[1];
  make(992,1,['WTW',' I ',' I '],{W:'White Wool',T:'Torch',I:'Iron Ingot'});make(995,1,['WTW',' S '],{W:'White Wool',T:'Torch',S:'Stick'});
  return {id:'furniture',things,recipes};
})());
(window.BLOCKMODS=window.BLOCKMODS||[]).push(()=>({
  id:'furniture',std:true,name:'Furniture',icon:'chair',about:'Chairs and sofas to sit on, tables, cabinets, lamps and rugs. You find them under Home.',
  commands:{},enable(){},disable(){}
}));

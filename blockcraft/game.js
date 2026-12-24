// ============================================================================
// [CORE]  world data, generation, meshing, raycast  (pure JS, no DOM/THREE)
// ============================================================================
const CH=16, WH=400, SEA=144, SNOWLINE=314, ROCKLINE=266, NCEIL=64;
const AIR=0,GRASS=1,DIRT=2,STONE=3,SAND=4,LOG=5,LEAVES=6,WATER=7,PLANKS=8,
      COBBLE=9,GLASS=10,BRICK=11,BEDROCK=12,SNOW=13,
      SANDSTONE=14,STONEBRICK=15,MOSSY=16,GRAVEL=17,OBSIDIAN=18,IRONBLK=19,
      GOLDBLK=20,DIAMONDBLK=21,ICE=22,LAVA=23,PUMPKIN=24,
      WOOLW=25,WOOLR=26,WOOLO=27,WOOLY=28,WOOLG=29,WOOLC=30,WOOLB=31,
      WOOLP=32,WOOLPK=33,WOOLK=34,
      BIRCH=35,GLOWSTONE=36,CACTUS=37,TALLGRASS=38,POPPY=39,DANDELION=40,
      COALORE=41,IRONORE=42,GOLDORE=43,DIAMONDORE=44,
      DRYGRASS=45,SPRUCELOG=46,SPRUCELEAVES=47,TNT=48,
      NETHERRACK=49,ENDSTONE=50,PORTAL=51,ENDFRAME=52,ENDFRAMEEYE=53,TORCH=65,
      BED=66,FLINT=67,BEDF=68,BEDH=69,EYEI=70,KAYAKI=71,
      ENDPORTAL=54,WF1=55,LF1=62; // WF1..WF1+6 water flow, LF1..LF1+2 lava flow

const TILES={};
TILES[GRASS]={t:0,b:2,s:1}; TILES[DIRT]={a:2};  TILES[STONE]={a:3};
TILES[SAND]={a:4};          TILES[LOG]={t:6,b:6,s:5}; TILES[LEAVES]={a:7};
TILES[WATER]={a:14};        TILES[PLANKS]={a:8}; TILES[COBBLE]={a:9};
TILES[GLASS]={a:10};        TILES[BRICK]={a:11}; TILES[BEDROCK]={a:12};
TILES[SNOW]={a:13};
TILES[SANDSTONE]={a:15};    TILES[STONEBRICK]={a:16}; TILES[MOSSY]={a:17};
TILES[GRAVEL]={a:18};       TILES[OBSIDIAN]={a:19};   TILES[IRONBLK]={a:20};
TILES[GOLDBLK]={a:21};      TILES[DIAMONDBLK]={a:22}; TILES[ICE]={a:23};
TILES[LAVA]={a:24};         TILES[PUMPKIN]={t:26,b:26,s:25};
for(let i=0;i<10;i++)TILES[WOOLW+i]={a:27+i};
TILES[BIRCH]={t:6,b:6,s:37}; TILES[GLOWSTONE]={a:38};
TILES[CACTUS]={t:43,b:43,s:42};
TILES[TALLGRASS]={a:39};     TILES[POPPY]={a:40};   TILES[DANDELION]={a:41};
TILES[COALORE]={a:44};       TILES[IRONORE]={a:45};
TILES[GOLDORE]={a:46};       TILES[DIAMONDORE]={a:47};
TILES[DRYGRASS]={t:52,b:2,s:53};
TILES[SPRUCELOG]={t:6,b:6,s:54}; TILES[SPRUCELEAVES]={a:55};
TILES[TNT]={t:57,b:57,s:56};
TILES[NETHERRACK]={a:58};    TILES[ENDSTONE]={a:59};
TILES[PORTAL]={a:60};        TILES[ENDFRAME]={t:62,b:59,s:61};
TILES[ENDFRAMEEYE]={t:62,b:59,s:61}; TILES[ENDPORTAL]={a:63};
TILES[TORCH]={a:64};
TILES[BED]={t:66,b:8,s:67};TILES[BEDF]={t:70,b:8,s:67};TILES[BEDH]={t:66,b:8,s:67};
TILES[FLINT]={a:68};TILES[EYEI]={a:71};TILES[KAYAKI]={a:72};
for(let i=0;i<7;i++)TILES[WF1+i]={a:14};
for(let i=0;i<3;i++)TILES[LF1+i]={a:24};

const NAMES={};
[[GRASS,'Grass'],[DIRT,'Dirt'],[STONE,'Stone'],[SAND,'Sand'],[LOG,'Log'],
 [LEAVES,'Leaves'],[WATER,'Water'],[PLANKS,'Planks'],[COBBLE,'Cobblestone'],
 [GLASS,'Glass'],[BRICK,'Brick'],[BEDROCK,'Bedrock'],[SNOW,'Snow'],
 [SANDSTONE,'Sandstone'],[STONEBRICK,'Stone Bricks'],[MOSSY,'Mossy Cobble'],
 [GRAVEL,'Gravel'],[OBSIDIAN,'Obsidian'],[IRONBLK,'Iron Block'],
 [GOLDBLK,'Gold Block'],[DIAMONDBLK,'Diamond Block'],[ICE,'Ice'],[LAVA,'Lava'],
 [PUMPKIN,'Pumpkin'],[WOOLW,'White Wool'],[WOOLR,'Red Wool'],[WOOLO,'Orange Wool'],
 [WOOLY,'Yellow Wool'],[WOOLG,'Green Wool'],[WOOLC,'Cyan Wool'],[WOOLB,'Blue Wool'],
 [WOOLP,'Purple Wool'],[WOOLPK,'Pink Wool'],[WOOLK,'Black Wool'],
 [BIRCH,'Birch Log'],[GLOWSTONE,'Glowstone'],[CACTUS,'Cactus'],
 [TALLGRASS,'Tall Grass'],[POPPY,'Poppy'],[DANDELION,'Dandelion'],
 [COALORE,'Coal Ore'],[IRONORE,'Iron Ore'],[GOLDORE,'Gold Ore'],
 [DIAMONDORE,'Diamond Ore'],[DRYGRASS,'Dry Grass'],[SPRUCELOG,'Spruce Log'],
 [SPRUCELEAVES,'Spruce Leaves'],[TNT,'TNT'],[NETHERRACK,'Netherrack'],
 [ENDSTONE,'End Stone'],[PORTAL,'Nether Portal'],[ENDFRAME,'End Portal Frame'],
 [ENDFRAMEEYE,'End Portal Frame'],[ENDPORTAL,'End Portal']
].forEach(p=>NAMES[p[0]]=p[1]);
NAMES[TORCH]='Torch';
NAMES[BED]='Bed';NAMES[BEDF]='Bed';NAMES[BEDH]='Bed';
NAMES[FLINT]='Flint & Steel';NAMES[EYEI]='Eye of Ender';NAMES[KAYAKI]='Boat';
for(let i=0;i<7;i++)NAMES[WF1+i]='Water';
for(let i=0;i<3;i++)NAMES[LF1+i]='Lava';

const INV_BLOCKS=[
  GRASS,DIRT,STONE,SAND,GRAVEL,SNOW,ICE,WATER,LAVA,
  LOG,BIRCH,LEAVES,PLANKS,COBBLE,MOSSY,STONEBRICK,SANDSTONE,BRICK,
  GLASS,GLOWSTONE,IRONBLK,GOLDBLK,DIAMONDBLK,OBSIDIAN,BEDROCK,PUMPKIN,CACTUS,
  TALLGRASS,POPPY,DANDELION,COALORE,IRONORE,GOLDORE,DIAMONDORE,
  TORCH,BED,FLINT,EYEI,KAYAKI,DRYGRASS,SPRUCELOG,SPRUCELEAVES,TNT,NETHERRACK,ENDSTONE,
  WOOLW,WOOLR,WOOLO,WOOLY,WOOLG,WOOLC,WOOLB,WOOLP,WOOLPK,WOOLK
];

function texOf(t,f){const m=TILES[t];return m.f?m.f[f]:m.a!==undefined?m.a:(f===4?m.t:f===5?m.b:m.s);}
const CROSS=t=>t===TALLGRASS||t===POPPY||t===DANDELION||t===TORCH||t===SAPLING||t===SAPLING2||t===JSAP||t===CHSAP||(t>=WHEAT&&t<TORCHW+4)||(t>=RTORCH&&t<RTORCH+10)||t===WART||t===WART+1||t===WEB||t===BFLOWER||(t>=CFUNG&&t<=WEEP)||(t>=CANE&&t<MELON);
const isWet=t=>t===SEAG||t>=KELP&&t<CORAL||t>=TUBEW&&t<=WHIP; // plants and small animals that stand in the water
const isSrc=t=>t===WATER||isWet(t);      // a full, still water cell; sea grass stands in one
const isWaterAny=t=>t===WATER||isWet(t)||(t>=WF1&&t<=WF1+6);
const isLavaAny =t=>t===LAVA||(t>=LF1&&t<=LF1+2);
const isFluid   =t=>isWaterAny(t)||isLavaAny(t);
const waterLvl  =t=>isSrc(t)?8:(t>=WF1&&t<=WF1+6)?t-WF1+1:0;
const lavaLvl   =t=>t===LAVA?4:(t>=LF1&&t<=LF1+2)?t-LF1+1:0;
const isOpaque=t=>t!==AIR&&!isWaterAny(t)&&t!==GLASS&&!isSG(t)&&t!==PORTAL&&t!==SPAWNER&&!SHP[t]&&!CROSS(t);
const isSolid =t=>t!==AIR&&!isFluid(t)&&t!==PORTAL&&!CROSS(t)&&!isLadder(t)&&!isFrame(t)&&!(t>=WIRE&&t<RTORCH)&&!(t>=RAIL&&t<PURP)&&!isCarpet(t)&&t!==PETAL&&!isPaint(t)&&!isStand(t)&&t!==SCAF&&!isBann(t);
const isTargetable=t=>t!==AIR&&(!isFluid(t)||isWet(t)&&t!==SEAG);
// ---- blocks and items for survival play ----
// Ids below 256 are blocks (a world cell is one byte); from 256 on they are items that only exist in inventories.
const CRAFT=72,CHEST=73,FURN=77,FURNL=81,DOORB=85,DOORT=93,LADDER=101,FENCE=105,SLAB=106,STAIR=109, // chest, furnace, ladder: +facing
      SAPLING=121,SAPLING2=122,FARM=123,FARMW=124,WHEAT=125,TORCHW=133;  // door: +facing*2+open; stair: +material*4+facing
const STICK=256,COAL=257,IRONI=258,GOLDI=259,GEM=260,FLINTC=261,STRING=262,BONE=263,BONEMEAL=264,FEATHER=265,LEATHER=266,
      GUNPOW=267,ROTTEN=268,APPLE=269,BREAD=270,WHEATI=271,SEEDS=272,BEEF=273,STEAK=274,PORK=275,PORKC=276,CHICK=277,CHICKC=278,
      MUTTON=279,MUTTONC=280,BUCKET=281,BUCKETW=282,BUCKETL=283,BOW=284,ARROW=285,DOORI=286,ROD=287,PEARL=288,TOOL0=290,ARM0=310,
      EMERALD=322,REDST=323,BOOK=324,SHEARS=325,SADDLE=326,IDOORI=327,GAPPLE=328,MAPI=329,
      MCART=330,ELYTRA=331,ROCKET=332,FROD=333,FISH=334,FISHC=335,SALMON=336,SALMONC=337,INK=338,
      WARTI=339,BLAZEP=340,BOTTLE=341,SPEYE=342,MCREAM=343,GTEAR=344,SHIELD=345,POT=346,STAR=356,DYE=357,TRIDENT=366,PSHARD=367,PCRYST=368,NSCRAP=369,NINGOT=370,TOTEM=371,NTOOL=372,NARM=377,SHELL=381,XBOW=382,ITEMEND=383; // DYE+wool colour-1 (white is bone meal). POT+kind: see POTIONS
// second round of blocks. Lever, button, redstone torch: +mount*2+on, mount 0-3 = hangs on the block to the north east south west, 4 = stands.
// Repeater: +facing*4+slow*2+on. Pistons: +face*2+out (face as in FACES). PHEAD+face is the arm of a piston that is out.
const SPAWNER=137,ENCHT=138,SHELF=139,HAY=140,REDORE=141,RBLOCK=142,LAMP=143,WIRE=145,PLATE=147,LEVER=149,BUTTON=159,RTORCH=169,REP=179,
      PISTON=195,SPISTON=207,PHEAD=219,IDOORB=225,IDOORT=233,RSEND=241;
// third round. Rails work out their shape from the rails around them; PRAIL+1 is a powered rail with power. Sign: +facing (the way the writer looked).
const RAIL=241,PRAIL=242,SIGN=244,PURP=248,SEAG=249;
// fourth round: these are the last free block numbers. WART+1 is ripe.
// fifth round: 384 and up. Trapdoor: wall side*4 + upper half 2 + open 1, gate: way*2 + open 1
const TRAP=384,GATE=400,PANE=408,BARS=409,BEACON=410,SKULL=411,WEB=415,CHIS=416;
// sixth round: building blocks. Chests can only hold numbers below 512, so 512 and up are only ways a block stands in the world, never items.
const BPLANK=417,SPLANK=418,SLAB2=419,STAIR2=424,CARPET=429,SGLASS=439,LANT=449,BFLOWER=450,STAIRX=512,STAIRU=532,SLABT=564,LANTH=572;
const MATS=[PLANKS,COBBLE,STONEBRICK,BPLANK,SPLANK,SANDSTONE,BRICK,250]; // what stairs and slabs are made of; 250 is nether brick
// seventh round: machines and the sea. HOPPER points down, HOPS+compass to a side; a dispenser or dropper in the world is DISPF/DROPF+face
const HOPPER=451,SEALAN=452,PRISM=453,PRISMB=454,DPRISM=455,DISP=456,DROPP=457,NOTE=458,SPONGE=459,WSPONGE=460,HOPS=573,DISPF=577,DROPF=583;
const LILY=465,VINEI=466,JUKE=467,FRAME=468,SLIMEB=469,VINE=589,FRAMEW=593,ITEM2=490,SLIMEI=490,DISC=491,GARM=497,ITEM2E=501; // more items from 490
// tenth round: what grows in the Nether. The blue one of each pair is the red one + 1
const CNYL=470,WNYL=471,CSTEM=472,WSTEM=473,CPLANK=474,WPLANK=475,CWART=476,WWART=477,SHROOM=478,CFUNG=479,WFUNG=480,CROOT=481,WROOT=482,WEEP=483,GNORE=484,BASALT=485;
// eleventh round: the garden, the kitchen, bees, and redstone that looks at things. From here on numbers above 511 can be carried too: a chest
// keeps them as thing 511 with the real number (less 512) in the place for wear, so an older page keeps them as a question mark. Tools that wear out need a number below 511.
const CANE=597,CARC=598,POTC=602,MSTEM=606,PSTEM=610,MUSHR=614,MUSHB=615,BUSH=616,MELON=620,CAKE=621,COMP=628,CAMP=637,BNEST=638,BNESTF=642,BHIVE=646,BHIVEF=650,OBSV=654,CMPR=666,DAYS=690,FPOT=694,CANDL=704;
const ITEM3=1024,PAPER=1024,SUGAR=1025,CARROT=1026,POTATO=1027,POTATOB=1028,GCARROT=1029,MSLICE=1030,MSEEDS=1031,PSEEDS=1032,BOWL=1033,STEW=1034,COOKIE=1035,PIE=1036,EGG=1037,HCOMB=1038,HONEY=1039,BERRY=1040,RABBIT=1041,RABBITC=1042,MILK=1043,RCOP=1044,COPI=1045,SHARD=1046,SPYGL=1047,ECHO=1048,COMPS=1049,RCOMP=1050,COBEAN=1051,NTAG=1052,LEADI=1053,TKEY=1054,BRROD=1055,WINDC=1056,MACE=1057,HARN=1058,DGHA=1059,TUNA=1060,TUNAC=1061,GROUPF=1062,GROUPC=1063,SWORDF=1064,SWORDC=1065,SHARKM=1066,SHARKC=1067,STOOTH=1068,ITEM3E=1069;
const SPEARG=506,BAIT=new Set([FISH,SALMON,TUNA,GROUPF,SWORDF,SHARKM]);
const TANK=505,URAN=1000,URANI=1100; // for the submarine: diving tank (its wear is the air that is used, in seconds), uranium ore, uranium
const WIDE=511,isObs=t=>t>=OBSV&&t<OBSV+12,isCmp=t=>t>=CMPR&&t<CMPR+24,isDays=t=>t>=DAYS&&t<DAYS+4,isCake=t=>t>=CAKE&&t<CAKE+7,isComp=t=>t>=COMP&&t<COMP+9,isNest=t=>t>=BNEST&&t<OBSV,isFPot=t=>t>=FPOT&&t<FPOT+10,isCandle=t=>t>=CANDL&&t<CANDL+4;
const isCrop=t=>(t>=WHEAT&&t<WHEAT+8)||(t>=CARC&&t<MUSHR),POTPL=[0,POPPY,DANDELION,BFLOWER,SAPLING,SAPLING2,CACTUS,MUSHR,MUSHB,TALLGRASS]; // what stands in a flower pot
// twelfth round: what lies deep. Copper (COPB + how green, +4 waxed), amethyst (AMCL + the side it hangs on*4 + how big), the ancient city
const COPO=708,COPB=709,LROD=717,AMETH=719,BUDAM=720,AMCL=721,CALC=745,SBAS=746,DSLA=747,DSBR=748,DSTI=749,SCULK=750,SENS=751,SHRI=753,REIN=755,CBULB=756,SLANT=760;
const isCop=t=>t>=COPB&&t<LROD,isClus=t=>t>=AMCL&&t<CALC,isBulb=t=>t>=CBULB&&t<SLANT,isSens=t=>t===SENS||t===SENS+1,isShri=t=>t===SHRI||t===SHRI+1,gives=t=>t===SENS+1||t===LROD+1; // gives: power to every side while it is on
// thirteenth round: jungle and cherry trees, bamboo, cocoa (COCOA + side*3 + how ripe)
const JLOG=761,CHLOG=762,JPLK=763,CHPLK=764,JLEAF=765,CHLEAF=766,JSAP=767,CHSAP=768,BAMB=769,BAPLK=770,COCOA=771,PETAL=783,BAMOS=784;
const isCoco=t=>t>=COCOA&&t<PETAL,isLeafB=t=>t===LEAVES||t===SPRUCELEAVES||t===JLEAF||t===CHLEAF,isTrunk=t=>t===LOG||t===BIRCH||t===SPRUCELOG||t===JLOG||t===CHLOG,isSap=t=>t===SAPLING||t===SAPLING2||t===JSAP||t===CHSAP;
const UNKNOWN=new Set(); // numbers this version does not know yet: kept, shown as a question mark
const isVine=t=>t>=VINE&&t<VINE+4,isFrame=t=>t>=FRAMEW&&t<FRAMEW+4,isDisc=t=>t>=DISC&&t<DISC+6;
const DEBRIS=461,NBLK=462,ECHEST=463,SHBOX=464;
const isHopper=t=>t===HOPPER||(t>=HOPS&&t<HOPS+4),isDisp=t=>t>=DISPF&&t<DROPF+6;
const COLN=['White','Red','Orange','Yellow','Green','Cyan','Blue','Purple','Pink','Black'];
// fourteenth round: stairs and slabs of every wood (ten numbers for each), paintings (+side), armour stands (+way it looks, eight)
const XMAT=785,PAINT=855,ASTAND=859,isPaint=t=>t>=PAINT&&t<PAINT+4,isStand=t=>t>=ASTAND&&t<ASTAND+8;
MATS.push(JPLK,CHPLK,BAPLK,CPLANK,WPLANK,DSBR,DSTI);
// fifteenth round: lecterns (+side), scaffolding, banners (one number for each colour)
const LECT=867,SCAF=871,BANN=872,isLect=t=>t>=LECT&&t<SCAF,isBann=t=>t>=BANN&&t<BANN+10;
// sixteenth round: the trial chambers: spawner (waiting, fighting, resting), vault, heavy core, tuff bricks
const TSPAWN=882,VAULT=885,HCORE=886,TUFB=887,isTsp=t=>t>=TSPAWN&&t<VAULT;
// seventeenth round: under the sea. Fans and blocks of coral in five colours; what is isWet() stands in a full cell of water, like sea grass
const KELP=888,KELPT=889,COFAN=890,CORAL=895,VENT=900,MAGMA=901,TUBEW=902,GLOWC=903,GLOWD=904,ANEM=905,WHIP=906,SULF=907,BONEB=908,OOZE=909,GTIP=910,GTIPP=911,CTRUNK=912,SEA17E=913;
const slabItem=m=>m>7?XMAT+(m-8)*10:m<3?106+m:SLAB2+m-3,slabTop=m=>m>7?XMAT+(m-8)*10+1:SLABT+m,stairItem=m=>m>7?XMAT+(m-8)*10+2:m<3?109+m*4:STAIR2+m-3,stairId=(m,d,up)=>m>7?XMAT+(m-8)*10+2+(up?4:0)+d:up?STAIRU+m*4+d:m<3?109+m*4+d:STAIRX+(m-3)*4+d;
const STI=[],SLI=[]; // id -> [material, facing, upside down], id -> [material, upper half]
MATS.forEach((_,m)=>{SLI[slabItem(m)]=[m,0];SLI[slabTop(m)]=[m,1];STI[stairItem(m)]=[m,0,0];for(let d=0;d<4;d++)for(let u=0;u<2;u++)STI[stairId(m,d,u)]=[m,d,u];});
const isCarpet=t=>t>=CARPET&&t<CARPET+10,isSG=t=>t>=SGLASS&&t<SGLASS+10,isPlank=t=>t===PLANKS||t===BPLANK||t===SPLANK||t===CPLANK||t===WPLANK||t===JPLK||t===CHPLK||t===BAPLK||t===BAMOS,isDye=t=>t>=DYE&&t<DYE+9;
const NBRICK=250,SOUL=251,WART=252,BREW=254,ANVIL=255;
const HD=[[0,-1],[1,0],[0,1],[-1,0]];           // facing 0..3 = north east south west: the way the player looked when placing
const FRONT=[2,1,3,0];                          // which side of the block then shows its front (index into FACES)
const range=(a,n)=>Array.from({length:n},(_,i)=>a+i);
{
  const oriented=(id,front,side,top)=>{for(let d=0;d<4;d++){const f=[side,side,side,side,top,top];f[FRONT[d]]=front;TILES[id+d]={f};}};
  TILES[CRAFT]={f:[74,74,75,75,73,8]};
  oriented(CHEST,78,77,76);oriented(FURN,81,80,79);oriented(FURNL,82,80,79);
  for(let i=0;i<8;i++){TILES[DOORB+i]={a:84};TILES[DOORT+i]={a:83};}
  for(let d=0;d<4;d++){TILES[LADDER+d]={a:85};TILES[TORCHW+d]={a:64};}
  TILES[FENCE]={a:8};
  [8,9,16].forEach((t,m)=>{TILES[SLAB+m]={a:t};for(let d=0;d<4;d++)TILES[STAIR+m*4+d]={a:t};});
  TILES[SAPLING]={a:86};TILES[SAPLING2]={a:87};TILES[FARM]={t:88,b:2,s:2};TILES[FARMW]={t:89,b:2,s:2};
  for(let i=0;i<8;i++)TILES[WHEAT+i]={a:90+(i>>1)};
  TILES[SPAWNER]={a:201};TILES[ENCHT]={t:202,b:19,s:203};TILES[SHELF]={t:8,b:8,s:204};TILES[HAY]={t:205,b:205,s:206};TILES[REDORE]={a:207};TILES[RBLOCK]={a:208};
  for(let i=0;i<2;i++){TILES[LAMP+i]={a:209+i};TILES[WIRE+i]={a:211+i};TILES[PLATE+i]={a:3};}
  for(let i=0;i<10;i++){TILES[LEVER+i]={a:9};TILES[BUTTON+i]={a:3};TILES[RTORCH+i]={a:213+(i&1)};}
  for(let i=0;i<16;i++)TILES[REP+i]={a:215};
  const PSIDE=[[0,0,222,221,222,222],[0,0,221,222,221,221],[221,222,0,0,220,219],[222,221,0,0,219,220],[219,219,219,219,0,0],[220,220,220,220,0,0]]; // which way the wooden end of each side points
  for(let d=0;d<6;d++){
    for(const [b,face] of [[PISTON,216],[SPISTON,217]])for(let o=0;o<2;o++){const s=[...PSIDE[d]];s[d]=o?223:face;s[d^1]=218;TILES[b+d*2+o]={f:s};}
    TILES[PHEAD+d]={a:216};
  }
  for(let i=0;i<8;i++){TILES[IDOORB+i]={a:224};TILES[IDOORT+i]={a:225};}
  TILES[RAIL]={a:226};TILES[PRAIL]={a:228};TILES[PRAIL+1]={a:229};TILES[PURP]={a:230};TILES[SEAG]={a:14};
  for(let d=0;d<4;d++)TILES[SIGN+d]={a:233};
  TILES[NBRICK]={a:234};TILES[SOUL]={a:235};TILES[WART]={a:236};TILES[WART+1]={a:237};TILES[BREW]={a:238};TILES[ANVIL]={a:239};
  for(let i=0;i<16;i++)TILES[TRAP+i]={a:242};for(let i=0;i<8;i++)TILES[GATE+i]={a:8};TILES[PANE]={a:TILES[GLASS].a};TILES[BARS]={a:243};TILES[BEACON]={a:244};
  for(let i=0;i<4;i++)TILES[SKULL+i]={t:246,b:246,s:246};TILES[WEB]={a:247};TILES[CHIS]={t:248,b:248,s:248};
  TILES[BPLANK]={a:320};TILES[SPLANK]={a:321};
  for(let c=0;c<10;c++){TILES[CARPET+c]={a:27+c};TILES[SGLASS+c]={a:322+c};}
  TILES[LANT]=TILES[LANTH]={t:333,b:333,s:332};TILES[BFLOWER]={a:334};
  for(const l of [STI,SLI])l.forEach((q,t)=>{TILES[t]=TILES[MATS[q[0]]];});
  TILES[HOPPER]={t:339,b:338,s:338};for(let d=0;d<4;d++)TILES[HOPS+d]=TILES[HOPPER];
  [[DISP,DISPF,335],[DROPP,DROPF,336]].forEach(([it,b,front])=>{for(let q=0;q<6;q++){const l=q<4?[80,80,80,80,79,79]:[79,79,79,79,79,79];l[q]=front;TILES[b+q]={f:l};}TILES[it]=TILES[b+2];});
  TILES[LILY]={a:354};TILES[VINEI]={a:355};for(let d=0;d<4;d++){TILES[VINE+d]={a:355};TILES[FRAMEW+d]={a:356};}TILES[JUKE]={t:357,b:358,s:358};TILES[FRAME]={a:359};TILES[SLIMEB]={a:360};for(let i=ITEM2;i<ITEM2E;i++)TILES[i]={a:361+i-ITEM2};
  TILES[CNYL]={t:372,b:58,s:373};TILES[WNYL]={t:374,b:58,s:375};TILES[CSTEM]={t:377,b:377,s:376};TILES[WSTEM]={t:379,b:379,s:378};[CPLANK,WPLANK,CWART,WWART,SHROOM,CFUNG,WFUNG,CROOT,WROOT,WEEP,GNORE].forEach((t,i)=>TILES[t]={a:380+i});TILES[BASALT]={t:392,b:392,s:391};
  for(let t=465;t<512;t++)if(!TILES[t]){TILES[t]={a:337};UNKNOWN.add(t);}
  TILES[CANE]={a:393};for(let i=0;i<4;i++){TILES[CARC+i]={a:[394,394,395,396][i]};TILES[POTC+i]={a:[397,397,398,399][i]};TILES[MSTEM+i]=TILES[PSTEM+i]={a:[402,402,403,404][i]};TILES[BUSH+i]={a:434+i};TILES[CANDL+i]={a:433};}
  TILES[MUSHR]={a:405};TILES[MUSHB]={a:406};TILES[MELON]={t:401,b:401,s:400};for(let i=0;i<7;i++)TILES[CAKE+i]={f:[408,i?409:408,408,408,407,408]};for(let i=0;i<9;i++)TILES[COMP+i]={t:i===8?413:i?412:411,b:411,s:410};TILES[CAMP]={a:414};
  for(let k=0;k<2;k++){oriented(BNEST+k*4,417+k,416,419);oriented(BHIVE+k*4,421+k,420,423);}
  for(let d=0;d<6;d++)for(let o=0;o<2;o++){const f=[425,425,425,425,425,425];f[d]=424;f[d^1]=426+o;TILES[OBSV+d*2+o]={f};}
  for(let i=0;i<24;i++)TILES[CMPR+i]={a:428};for(let i=0;i<4;i++)TILES[DAYS+i]={t:429+(i>>1),b:8,s:8};for(let i=0;i<10;i++)TILES[FPOT+i]={t:431,b:431,s:431};
  for(let i=ITEM3;i<ITEM3E;i++)TILES[i]={a:i<RCOP?438+i-ITEM3:i<NTAG?488+i-RCOP:i<TKEY?514+i-NTAG:i<TUNA?540+i-TKEY:588+i-TUNA};TILES[SPEARG]={a:587};
  TILES[KELP]={a:560};TILES[KELPT]={a:561};for(let i=0;i<5;i++){TILES[COFAN+i]={a:562+i};TILES[CORAL+i]={a:567+i};}TILES[VENT]={t:573,b:572,s:572};
  [[MAGMA,574],[TUBEW,575],[GLOWC,576],[GLOWD,577],[ANEM,578],[WHIP,579],[SULF,580],[OOZE,583],[GTIP,584],[GTIPP,586],[CTRUNK,585]].forEach(([t,a])=>TILES[t]={a});TILES[BONEB]={t:582,b:582,s:581};
  TILES[URAN]={a:1000};TILES[TANK]={a:1001};TILES[URANI]={a:1002};
  TILES[JLOG]={t:6,b:6,s:496};TILES[CHLOG]={t:6,b:6,s:498};[[JPLK,500],[CHPLK,501],[JLEAF,502],[CHLEAF,503],[JSAP,504],[CHSAP,505],[BAMB,506],[BAPLK,497],[BAMOS,499],[PETAL,511]].forEach(([t,a])=>TILES[t]={a});for(let i=0;i<12;i++)TILES[COCOA+i]={a:508+i%3};
  for(let d=0;d<4;d++)TILES[PAINT+d]={a:512};for(let d=0;d<8;d++)TILES[ASTAND+d]={a:513};
  for(let d=0;d<4;d++)TILES[LECT+d]={t:516,b:4,s:517};TILES[SCAF]={t:519,b:519,s:518};for(let c=0;c<10;c++)TILES[BANN+c]={a:520+c};
  for(let i=0;i<3;i++)TILES[TSPAWN+i]={t:530,b:537,s:531+i};TILES[VAULT]={t:535,b:535,s:534};TILES[HCORE]={a:536};TILES[TUFB]={a:537};
  TILES[COPO]={a:458};for(let i=0;i<8;i++)TILES[COPB+i]={a:459+(i&3)};TILES[LROD]={a:463};TILES[LROD+1]={a:464};TILES[AMETH]={a:465};TILES[BUDAM]={a:466};for(let i=0;i<24;i++)TILES[AMCL+i]={a:467+(i&3)};
  [[CALC,471],[SBAS,472],[DSLA,474],[DSBR,475],[DSTI,476],[SCULK,477],[REIN,483]].forEach(([t,a])=>TILES[t]={a});for(let i=0;i<2;i++){TILES[SENS+i]={t:478+i,b:477,s:480};TILES[SHRI+i]={t:481+i,b:477,s:480};}
  for(let i=0;i<4;i++)TILES[CBULB+i]={a:486+(i>>1)};TILES[SLANT]={t:485,b:485,s:484};for(const l of [STI,SLI])l.forEach((q,t)=>{if(q[0]>7)TILES[t]=TILES[MATS[q[0]]];});
  TILES[DEBRIS]={t:347,b:347,s:348};TILES[NBLK]={a:349};TILES[ECHEST]={t:350,b:350,s:351};TILES[SHBOX]={t:352,b:352,s:353};
  TILES[NOTE]={a:340};TILES[PRISM]={a:341};TILES[PRISMB]={a:342};TILES[DPRISM]={a:343};TILES[SEALAN]={a:344};TILES[SPONGE]={a:345};TILES[WSPONGE]={a:346};
  for(let i=256;i<ITEMEND;i++)if(i!==289)TILES[i]={a:i<357?96+i-256:256+i-357};
  const nm=(id,n,s)=>{for(let i=0;i<n;i++)NAMES[id+i]=s;};
  nm(CRAFT,1,'Crafting Table');nm(CHEST,4,'Chest');nm(FURN,8,'Furnace');nm(DOORB,16,'Door');nm(LADDER,4,'Ladder');nm(FENCE,1,'Fence');
  ['Plank','Cobblestone','Stone Brick'].forEach((s,m)=>{nm(SLAB+m,1,s+' Slab');nm(STAIR+m*4,4,s+' Stairs');});
  nm(SAPLING,1,'Sapling');nm(SAPLING2,1,'Spruce Sapling');nm(FARM,2,'Farmland');nm(WHEAT,8,'Wheat Crop');nm(TORCHW,4,'Torch');
  ('Stick|Coal|Iron Ingot|Gold Ingot|Diamond|Flint|String|Bone|Bone Meal|Feather|Leather|Gunpowder|Rotten Flesh|Apple|Bread|Wheat|Wheat Seeds|'+
   'Raw Beef|Steak|Raw Porkchop|Cooked Porkchop|Raw Chicken|Cooked Chicken|Raw Mutton|Cooked Mutton|Bucket|Water Bucket|Lava Bucket|Bow|Arrow|'+
   'Door|Blaze Rod|Ender Pearl').split('|').forEach((s,i)=>NAMES[256+i]=s);
  'Emerald|Redstone|Book|Shears|Saddle|Iron Door|Golden Apple|Treasure Map|Minecart|Elytra|Firework Rocket|Fishing Rod|Raw Fish|Cooked Fish|Raw Salmon|Cooked Salmon|Ink Sac|Nether Wart|Blaze Powder|Glass Bottle|Spider Eye|Magma Cream|Ghast Tear|Shield'.split('|').forEach((s,i)=>NAMES[EMERALD+i]=s);
  nm(SPAWNER,1,'Monster Spawner');nm(ENCHT,1,'Enchanting Table');nm(SHELF,1,'Bookshelf');nm(HAY,1,'Hay Bale');nm(REDORE,1,'Redstone Ore');nm(RBLOCK,1,'Redstone Block');
  nm(LAMP,2,'Redstone Lamp');nm(WIRE,2,'Redstone Wire');nm(PLATE,2,'Pressure Plate');nm(LEVER,10,'Lever');nm(BUTTON,10,'Button');nm(RTORCH,10,'Redstone Torch');
  nm(REP,16,'Repeater');nm(PISTON,12,'Piston');nm(SPISTON,12,'Sticky Piston');nm(PHEAD,6,'Piston');nm(IDOORB,16,'Iron Door');
  nm(RAIL,1,'Rail');nm(PRAIL,2,'Powered Rail');nm(SIGN,4,'Sign');nm(PURP,1,'Purpur Block');nm(NBRICK,1,'Nether Brick');nm(SOUL,1,'Soul Sand');nm(WART,2,'Nether Wart');nm(BREW,1,'Brewing Stand');nm(ANVIL,1,'Anvil');nm(TRAP,16,'Trapdoor');nm(GATE,8,'Fence Gate');nm(PANE,1,'Glass Pane');nm(BARS,1,'Iron Bars');nm(BEACON,1,'Beacon');nm(SKULL,4,'Wither Skeleton Skull');nm(WEB,1,'Cobweb');nm(CHIS,1,'Chiseled Sandstone');NAMES[STAR]='Nether Star';
  nm(SEAG,1,'Seagrass');
  for(const t of UNKNOWN)nm(t,1,'Something new (reload the page)');
  ['Crimson Nylium','Warped Nylium','Crimson Stem','Warped Stem','Crimson Planks','Warped Planks','Nether Wart Block','Warped Wart Block','Shroomlight','Crimson Fungus','Warped Fungus','Crimson Roots','Warped Roots','Weeping Vines','Nether Gold Ore','Basalt'].forEach((s,i)=>nm(CNYL+i,1,s));
  nm(CANE,1,'Sugar Cane');nm(CARC,4,'Carrots');nm(POTC,4,'Potatoes');nm(MSTEM,4,'Melon Stem');nm(PSTEM,4,'Pumpkin Stem');nm(MUSHR,1,'Red Mushroom');nm(MUSHB,1,'Brown Mushroom');nm(BUSH,4,'Berry Bush');nm(MELON,1,'Melon');nm(CAKE,7,'Cake');nm(COMP,9,'Composter');nm(CAMP,1,'Campfire');
  nm(BNEST,8,'Bee Nest');nm(BHIVE,8,'Beehive');nm(OBSV,12,'Observer');nm(CMPR,24,'Comparator');nm(DAYS,4,'Daylight Sensor');nm(FPOT,10,'Flower Pot');nm(CANDL,4,'Candle');
  'Paper|Sugar|Carrot|Potato|Baked Potato|Golden Carrot|Melon Slice|Melon Seeds|Pumpkin Seeds|Bowl|Mushroom Stew|Cookie|Pumpkin Pie|Egg|Honeycomb|Honey Bottle|Sweet Berries|Raw Rabbit|Cooked Rabbit|Milk Bucket'.split('|').forEach((s,i)=>NAMES[ITEM3+i]=s);
  nm(COPO,1,'Copper Ore');['Copper Block','Exposed Copper','Weathered Copper','Oxidized Copper'].forEach((s,i)=>{nm(COPB+i,1,s);nm(COPB+4+i,1,'Waxed '+s);});nm(LROD,2,'Lightning Rod');nm(AMETH,1,'Amethyst Block');nm(BUDAM,1,'Budding Amethyst');nm(AMCL,24,'Amethyst Cluster');nm(CALC,1,'Calcite');nm(SBAS,1,'Smooth Basalt');
  nm(DSLA,1,'Cobbled Deepslate');nm(DSBR,1,'Deepslate Bricks');nm(DSTI,1,'Deepslate Tiles');nm(SCULK,1,'Sculk');nm(SENS,2,'Sculk Sensor');nm(SHRI,2,'Sculk Shrieker');nm(REIN,1,'Reinforced Deepslate');nm(CBULB,4,'Copper Bulb');nm(SLANT,1,'Soul Lantern');
  'Raw Copper|Copper Ingot|Amethyst Shard|Spyglass|Echo Shard|Compass|Recovery Compass'.split('|').forEach((s,i)=>NAMES[RCOP+i]=s);
  'Jungle Log|Cherry Log|Jungle Planks|Cherry Planks|Jungle Leaves|Cherry Leaves|Jungle Sapling|Cherry Sapling|Bamboo|Bamboo Planks'.split('|').forEach((s,i)=>nm(JLOG+i,1,s));nm(COCOA,12,'Cocoa');nm(PETAL,1,'Pink Petals');nm(BAMOS,1,'Bamboo Mosaic');NAMES[COBEAN]='Cocoa Beans';
  nm(PAINT,4,'Painting');nm(ASTAND,8,'Armour Stand');NAMES[NTAG]='Name Tag';
  nm(LECT,4,'Lectern');nm(SCAF,1,'Scaffolding');COLN.forEach((c,i)=>nm(BANN+i,1,c+' Banner'));NAMES[LEADI]='Lead';
  nm(TSPAWN,3,'Trial Spawner');nm(VAULT,1,'Vault');nm(HCORE,1,'Heavy Core');nm(TUFB,1,'Tuff Bricks');NAMES[TKEY]='Trial Key';NAMES[BRROD]='Breeze Rod';NAMES[WINDC]='Wind Charge';NAMES[MACE]='Mace';NAMES[HARN]='Harness';NAMES[DGHA]='Dried Ghast';
  nm(LILY,1,'Lily Pad');nm(VINEI,1,'Vines');nm(VINE,4,'Vines');nm(JUKE,1,'Jukebox');nm(FRAME,1,'Item Frame');nm(FRAMEW,4,'Item Frame');nm(SLIMEB,1,'Slime Block');nm(SLIMEI,1,'Slimeball');
  ['Dawn','Deep','Harvest','Storm','Far Away','Blocks'].forEach((s,i)=>nm(DISC+i,1,'Music Disc - '+s));
  nm(KELP,2,'Kelp');['Tube','Brain','Bubble','Fire','Horn'].forEach((c,i)=>{nm(COFAN+i,1,c+' Coral Fan');nm(CORAL+i,1,c+' Coral Block');});nm(VENT,1,'Black Smoker');nm(MAGMA,1,'Magma Block');nm(TUBEW,1,'Tube Worms');nm(GLOWC,1,'Glow Coral');nm(GLOWD,1,'Violet Glow Coral');nm(ANEM,1,'Sea Anemone');nm(WHIP,1,'Sea Whip');nm(SULF,1,'Sulfur Crust');nm(BONEB,1,'Bone Block');nm(OOZE,1,'Deep-Sea Ooze');nm(GTIP,1,'Glowing Polyps');nm(GTIPP,1,'Rose Glowing Polyps');nm(CTRUNK,1,'Deep Coral');
  nm(URAN,1,'Uranium Ore');nm(TANK,1,'Diving Tank');nm(URANI,1,'Uranium');nm(DEBRIS,1,'Ancient Debris');nm(NBLK,1,'Netherite Block');nm(ECHEST,1,'Ender Chest');nm(SHBOX,1,'Shulker Box');nm(NSCRAP,1,'Netherite Scrap');nm(NINGOT,1,'Netherite Ingot');nm(TOTEM,1,'Totem of Undying');nm(SHELL,1,'Shulker Shell');nm(XBOW,1,'Crossbow');
  nm(TRIDENT,1,'Trident');nm(SPEARG,1,'Spear Gun');nm(TUNA,1,'Raw Tuna');nm(TUNAC,1,'Cooked Tuna');nm(GROUPF,1,'Raw Grouper');nm(GROUPC,1,'Cooked Grouper');nm(SWORDF,1,'Raw Swordfish');nm(SWORDC,1,'Swordfish Steak');nm(SHARKM,1,'Raw Shark');nm(SHARKC,1,'Cooked Shark');nm(STOOTH,1,'Shark Tooth');nm(PSHARD,1,'Prismarine Shard');nm(PCRYST,1,'Prismarine Crystals');
  nm(HOPPER,1,'Hopper');nm(HOPS,4,'Hopper');nm(DISP,1,'Dispenser');nm(DISPF,6,'Dispenser');nm(DROPP,1,'Dropper');nm(DROPF,6,'Dropper');nm(NOTE,1,'Note Block');
  nm(SEALAN,1,'Sea Lantern');nm(PRISM,1,'Prismarine');nm(PRISMB,1,'Prismarine Bricks');nm(DPRISM,1,'Dark Prismarine');nm(SPONGE,1,'Sponge');nm(WSPONGE,1,'Wet Sponge');
  nm(BPLANK,1,'Birch Planks');nm(SPLANK,1,'Spruce Planks');nm(LANT,1,'Lantern');nm(LANTH,1,'Lantern');nm(BFLOWER,1,'Cornflower');
  COLN.forEach((s,c)=>{nm(CARPET+c,1,s+' Carpet');nm(SGLASS+c,1,s+' Stained Glass');if(c)nm(DYE+c-1,1,s+' Dye');});
  const M=['Plank','Cobblestone','Stone Brick','Birch','Spruce','Sandstone','Brick','Nether Brick','Jungle','Cherry','Bamboo','Crimson','Warped','Deepslate Brick','Deepslate Tile'];
  STI.forEach((q,t)=>nm(t,1,M[q[0]]+' Stairs'));SLI.forEach((q,t)=>nm(t,1,M[q[0]]+' Slab'));
}
// tools: kind 0 pickaxe 1 axe 2 shovel 3 sword 4 hoe, tier 1 wood 2 stone 3 iron 4 diamond
const TOOL={},ARMR={};
['Pickaxe','Axe','Shovel','Sword','Hoe'].forEach((k,ki)=>['Wooden','Stone','Iron','Diamond'].forEach((m,mi)=>{
  const id=TOOL0+ki*4+mi;NAMES[id]=m+' '+k;
  TOOL[id]={k:ki,tier:mi+1,sp:2+mi*2,max:[59,131,250,1561][mi],dmg:[2,4,2,4,1][ki]+(ki===4?0:mi)};
}));
['Helmet','Chestplate','Leggings','Boots'].forEach((p,pi)=>['Leather','Iron','Diamond'].forEach((m,mi)=>{
  const id=ARM0+pi*3+mi;NAMES[id]=m+' '+p;
  ARMR[id]={p:pi,m:mi+1,pts:[[1,2,3],[3,6,8],[2,5,6],[1,2,3]][pi][mi],max:[55,165,363][mi]};
}));
['Pickaxe','Axe','Shovel','Sword','Hoe'].forEach((k,ki)=>{NAMES[NTOOL+ki]='Netherite '+k;TOOL[NTOOL+ki]={k:ki,tier:5,sp:9,max:2031,dmg:[2,4,2,4,1][ki]+(ki===4?0:4)};});
['Helmet','Chestplate','Leggings','Boots'].forEach((p,pi)=>{NAMES[NARM+pi]='Netherite '+p;ARMR[NARM+pi]={p:pi,m:5,pts:[3,8,6,3][pi],max:407};});
['Helmet','Chestplate','Leggings','Boots'].forEach((p,pi)=>{NAMES[GARM+pi]='Golden '+p;ARMR[GARM+pi]={p:pi,m:6,pts:[2,5,3,1][pi],max:[77,112,105,91][pi]};}); // keeps piglins friendly
ARMR[TOTEM]={p:4,m:0,pts:0,max:0}; // may wait in the other hand
const nethOf=t=>t>=TOOL0&&t<TOOL0+20&&(t-TOOL0)%4===3?NTOOL+((t-TOOL0)>>2):t>=ARM0&&t<ARM0+12&&(t-ARM0)%3===2?NARM+(t-ARM0-2)/3:0; // diamond becomes netherite
const isNeth=t=>(t>=NSCRAP&&t<=NINGOT)||(t>=NTOOL&&t<NARM+4)||t===DEBRIS||t===NBLK;
ARMR[ELYTRA]={p:1,m:4,pts:0,max:432};  // wings are worn like a chestplate
ARMR[TANK]={p:1,m:7,pts:0,max:900};    // on the back, instead of a chestplate
ARMR[SHIELD]={p:4,m:0,pts:0,max:336};  // in the other hand
// ---- potions: item POT+kind, and in its enchantment number 1 = lasts longer, 2 = stronger, 4 = to throw ----
const POTIONS=[['Water Bottle',0],['Awkward Potion',0],['Healing',0,2],['Regeneration',45,2],['Swiftness',180,2],['Strength',180,2],['Fire Resistance',180],['Night Vision',180],['Water Breathing',180],['Poison',45,2]];
const FX_WITHER=10,FX_DARK=15,FX_MAX=15,FXNAME={15:'Darkness',10:'Wither',11:'Haste',12:'Jump Boost',13:'Bad Omen',14:'Hero of the Village'},isPot=t=>t>=POT&&t<POT+POTIONS.length;
POTIONS.forEach((q,i)=>NAMES[POT+i]=i<2?q[0]:'Potion of '+q[0]);
const potSec=(k,e)=>Math.round(POTIONS[k][1]*(e&1?8/3:e&2?0.5:1)*(e&4?0.75:1));
const mmss=s=>(s/60|0)+':'+String(Math.floor(s%60)).padStart(2,'0');
function itemName(s){
  if(!s||!isPot(s.t))return s?NAMES[s.t]||'':'';
  const k=s.t-POT,q=potSec(k,s.e|0);
  return (s.e&4?'Splash ':'')+NAMES[s.t]+(s.e&2?' II':'')+(q?' ('+mmss(q)+')':'');
}
const BREWS={[APPLE]:2,[GTEAR]:3,[FEATHER]:4,[BLAZEP]:5,[MCREAM]:6,[GOLDI]:7,[FISH]:8,[SPEYE]:9}; // what turns an awkward potion into which kind
const isBrewIng=t=>t===WARTI||t===REDST||t===GLOWSTONE||t===GUNPOW||!!BREWS[t];
function brewOne(s,ing){ // what this bottle becomes, or null
  if(!s||!isPot(s.t))return null;
  const k=s.t-POT,e=s.e|0,out=(t,e)=>({...s,t:POT+t,e});
  if(ing===WARTI)return k===0?out(1,e):null;
  if(ing===REDST)return k>2&&!(e&3)?out(k,e|1):null;
  if(ing===GLOWSTONE)return POTIONS[k][2]&&!(e&3)?out(k,e|2):null;
  if(ing===GUNPOW)return !(e&4)?out(k,e|4):null;
  return k===1&&BREWS[ing]?out(BREWS[ing],e):null;
}
const BREWT=20; // seconds; one blaze powder lasts for 20 brews
function brewRun(s,sec){ // moves a brewing stand forward: {b:[3 bottles],ing,fuel,ch charges left,p seconds done}
  for(let i=0;i<200;i++){
    if(!s.ing||!s.b.some(o=>brewOne(o,s.ing.t))){s.p=0;break;}
    if(s.ch<=0){if(!s.fuel){s.p=0;break;}if(--s.fuel.n<=0)s.fuel=null;s.ch=20;}
    if(s.p+sec<BREWT){s.p+=sec;break;}
    sec-=BREWT-s.p;s.p=0;s.ch--;
    s.b=s.b.map(o=>brewOne(o,s.ing.t)||o);
    if(--s.ing.n<=0)s.ing=null;
  }
  return s;
}
const FOOD={[APPLE]:[4,2.4],[BREAD]:[5,6],[BEEF]:[3,1.8],[STEAK]:[8,12.8],[PORK]:[3,1.8],[PORKC]:[8,12.8],[CHICK]:[2,1.2],[CHICKC]:[6,7.2],
  [MUTTON]:[2,1.2],[MUTTONC]:[6,9.6],[ROTTEN]:[4,0.8],[GAPPLE]:[4,9.6],[FISH]:[2,0.4],[FISHC]:[5,6],[TUNA]:[3,1],[TUNAC]:[8,12.8],[GROUPF]:[2,0.6],[GROUPC]:[7,10],[SWORDF]:[3,1.2],[SWORDC]:[9,14],[SHARKM]:[2,0.4],[SHARKC]:[7,9],[SALMON]:[2,0.4],[SALMONC]:[6,9.6],
  [CARROT]:[3,3.6],[POTATO]:[1,0.6],[POTATOB]:[5,6],[GCARROT]:[6,14.4],[MSLICE]:[2,1.2],[STEW]:[6,7.2],[COOKIE]:[2,0.4],[PIE]:[8,4.8],[HONEY]:[6,1.2],[BERRY]:[2,0.4],[RABBIT]:[3,1.8],[RABBITC]:[5,6]};
const LEFTOVER={[STEW]:BOWL,[HONEY]:BOTTLE}; // what is left when it is eaten
const SMELT={[GNORE]:GOLDI,[IRONORE]:IRONI,[GOLDORE]:GOLDI,[COALORE]:COAL,[DIAMONDORE]:GEM,[SAND]:GLASS,[COBBLE]:STONE,[LOG]:COAL,[BIRCH]:COAL,[SPRUCELOG]:COAL,[JLOG]:COAL,[CHLOG]:COAL,[CACTUS]:DYE+3,[REDORE]:REDST,
  [BEEF]:STEAK,[PORK]:PORKC,[CHICK]:CHICKC,[MUTTON]:MUTTONC,[FISH]:FISHC,[SALMON]:SALMONC,[TUNA]:TUNAC,[GROUPF]:GROUPC,[SWORDF]:SWORDC,[SHARKM]:SHARKC,[WSPONGE]:SPONGE,[DEBRIS]:NSCRAP,[POTATO]:POTATOB,[RABBIT]:RABBITC,[COPO]:COPI,[RCOP]:COPI};
const FUEL={[COAL]:80,[COALORE]:80,[ROD]:120,[LOG]:15,[BIRCH]:15,[SPRUCELOG]:15,[JLOG]:15,[CHLOG]:15,[JPLK]:15,[CHPLK]:15,[BAPLK]:15,[BAMOS]:15,[BAMB]:2.5,[JSAP]:5,[CHSAP]:5,[PLANKS]:15,[BPLANK]:15,[SPLANK]:15,[CRAFT]:15,[CHEST]:15,[FENCE]:15,[TRAP]:15,[GATE]:15,[STICK]:5,[SAPLING]:5,
  [SAPLING2]:5,[TOOL0]:10,[TOOL0+4]:10,[TOOL0+8]:10,[TOOL0+12]:10,[TOOL0+16]:10,[BOW]:15,[DOORI]:10,[LADDER]:15,[SHELF]:15,[SIGN]:10,[FROD]:15,[BOWL]:5,[COMP]:15};
for(let i=0;i<10;i++)FUEL[WOOLW+i]=5;
const maxStack=t=>TOOL[t]||ARMR[t]||t===BOW||t===BUCKETW||t===BUCKETL||t===BED||t===FLINT||t===KAYAKI||t===SHEARS||t===SADDLE||t===MAPI||t===MCART||t===FROD||t===TRIDENT||t===SPEARG||t===MACE||t===HARN||t===XBOW||t===SHBOX||t===TOTEM||isDisc(t)||isPot(t)||t===MILK||t===STEW||isCake(t)||t===SPYGL?1:t===BUCKET||t===PEARL||t===SIGN||t===EGG||t===HONEY?16:64;
const wearMax=t=>TOOL[t]?TOOL[t].max:ARMR[t]?ARMR[t].max:t===BOW?384:t===TRIDENT?250:t===SPEARG?220:t===XBOW?465:t===FLINT?64:t===SHEARS?238:t===FROD?64:0;

INV_BLOCKS.splice(INV_BLOCKS.indexOf(PLANKS)+1,0,BPLANK,SPLANK);INV_BLOCKS.splice(INV_BLOCKS.indexOf(DANDELION)+1,0,BFLOWER);
INV_BLOCKS.push(...range(KELP,1),...range(COFAN,SEA17E-COFAN),SPEARG,URAN,TANK,URANI,TUFB,HCORE,LECT,SCAF,...range(BANN,10),PAINT,ASTAND,JLOG,CHLOG,JPLK,CHPLK,BAPLK,BAMOS,JLEAF,CHLEAF,JSAP,CHSAP,BAMB,PETAL,COPO,...range(COPB,4),COPB+4,LROD,CBULB,AMETH,AMCL+23,CALC,SBAS,DSLA,DSBR,DSTI,SCULK,SENS,SHRI,SLANT,MELON,CANE,MUSHR,MUSHB,BNEST,BHIVE,COMP,CAMP,CAKE,FPOT,CANDL,OBSV+4,CMPR,DAYS,...range(ITEM3,ITEM3E-ITEM3),...range(CNYL,16),DEBRIS,NBLK,...range(CARPET,10),...range(SGLASS,10),...MATS.map((_,m)=>slabItem(m)),...MATS.map((_,m)=>stairItem(m)),LANT,SEALAN,PRISM,PRISMB,DPRISM,SPONGE,CRAFT,CHEST,ECHEST,SHBOX,JUKE,FRAME,LILY,VINEI,SLIMEB,...range(ITEM2,ITEM2E-ITEM2),HOPPER,DISP,DROPP,NOTE,FURN,LADDER,FENCE,SAPLING,SAPLING2,SHELF,HAY,ENCHT,REDORE,RBLOCK,LAMP,LEVER+8,BUTTON+8,PLATE,RTORCH+9,REP,PISTON+8,SPISTON+8,RAIL,PRAIL,SIGN,PURP,NBRICK,SOUL,BREW,ANVIL,TRAP,GATE,PANE,BARS,BEACON,SKULL,WEB,CHIS,...range(256,ITEMEND-256).filter(t=>TILES[t]));

// Stairs join up at corners: e = the way a neighbour faces, kind 1 = outer corner (a quarter), 2 = inner corner (three quarters), 0 = straight.
const STSH=[];
function stairShape(d,up,e,kind){
  const k=kind?((d*4+e)*4+kind)*2+up:d*32+up;let s=STSH[k];if(s)return s;
  const half=q=>[q===1?0.5:0,q===2?0.5:0,q===3?0.5:1,q===0?0.5:1],y=up?[0,0.5]:[0.5,1]; // x0 z0 x1 z1 of the half on side q
  const cut=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])],box=a=>[a[0],y[0],a[1],a[2],y[1],a[3]];
  s=[up?[0,0.5,0,1,1,1]:[0,0,0,1,0.5,1],box(kind===1?cut(half(d),half(e)):half(d))];
  if(kind===2)s.push(box(cut(half((d+2)&3),half(e))));
  return STSH[k]=s;
}
function stairAt(t,x,y,z){
  const [,d,up]=STI[t],of=q=>{const n=STI[getBlock(x+HD[q][0],y,z+HD[q][1])];return n&&n[2]===up?n[1]:-1;};
  const a=of(d);if(a>=0&&(a^d)&1&&of((a+2)&3)!==d)return stairShape(d,up,a,1);
  const b=of((d+2)&3);if(b>=0&&(b^d)&1&&of(b)!==d)return stairShape(d,up,b,2);
  return SHP[t];
}
// ---- shapes: blocks that do not fill their cell, as boxes [x0,y0,z0,x1,y1,z1] ----
const FULL=[[0,0,0,1,1,1]],SHP=[],SIGNW=[];
{
  const turn=(b,d)=>{for(;d>0;d--)b=[1-b[5],b[1],b[0],1-b[2],b[4],b[3],b[6]];return b;}; // a 7th number is a picture of its own
  // north -> east -> south -> west
  const u=1/16;
  for(const t of [BED,BEDF,BEDH])SHP[t]=[[0,0,0,1,0.5,1]];
  SHP[FARM]=SHP[FARMW]=[[0,0,0,1,15*u,1]];
  for(let d=0;d<4;d++){
    SHP[CHEST+d]=SHP[ECHEST]=[[u,0,u,15*u,14*u,15*u]];SHP[SHBOX]=[[0.6*u,0,0.6*u,15.4*u,15.6*u,15.4*u]];
    SHP[LADDER+d]=[turn([0,0,0.02,1,1,0.03],d)];SHP[VINE+d]=[turn([0,0,0.03,1,1,0.04],d)];
    SHP[FRAMEW+d]=[turn([2*u,2*u,0,14*u,14*u,u],d)];
    for(const b of [DOORB,DOORT]){SHP[b+d*2]=[turn([0,0,13*u,1,1,1],d)];SHP[b+d*2+1]=[turn([0,0,0,3*u,1,1],d)];}
  }
  SHP[LILY]=[[0,0,0,1,u*0.6,1]];
  SHP[FENCE]=[[6*u,0,6*u,10*u,1,10*u]];
  const px=(...b)=>b.map((v,i)=>i<6?v*u:v);
  SHP[ENCHT]=[px(0,0,0,16,12,16)];
  SHP[BREW]=[px(1,0,1,15,2,15),px(7,2,7,9,14,9,240),px(2,2,7,5,8,10,241),px(10,2,3,13,8,6,241),px(10,2,10,13,8,13,241)];
  SHP[ANVIL]=[px(2,0,2,14,4,14),px(5,4,4,11,10,12),px(3,10,0,13,16,16)];
  for(let i=0;i<16;i++)SHP[TRAP+i]=[i&1?turn(px(0,0,0,16,16,3),i>>2):i&2?px(0,13,0,16,16,16):px(0,0,0,16,3,16)];
  for(let i=0;i<4;i++){ // a gate across the way d
    SHP[GATE+i*2]=[px(0,5,7,2,16,9),px(14,5,7,16,16,9),px(2,6,7,14,9,9),px(2,12,7,14,15,9),px(6,9,7,10,12,9)].map(b=>turn(b,i));
    SHP[GATE+i*2+1]=[px(0,5,7,2,16,9),px(14,5,7,16,16,9),px(0,6,9,2,9,15),px(0,12,9,2,15,15),px(14,6,9,16,9,15),px(14,12,9,16,15,15)].map(b=>turn(b,i));
    SHP[SKULL+i]=[px(4,0,4,12,8,12),px(4,0,3.9,12,8,4,245)].map(b=>turn(b,i));
  }
  SLI.forEach((q,t)=>{SHP[t]=[[0,q[1]/2,0,1,q[1]/2+0.5,1]];});
  STI.forEach((q,t)=>{SHP[t]=stairShape(q[1],q[2],-1,0);});
  for(let c=0;c<10;c++)SHP[CARPET+c]=[px(0,0,0,16,1,16)];
  const bowl=[px(0,10,0,16,11,16),px(0,11,0,2,16,16),px(14,11,0,16,16,16),px(2,11,0,14,16,2),px(2,11,14,14,16,16),px(4,4,4,12,10,12)];
  SHP[HOPPER]=[...bowl,px(6,0,6,10,4,10)];for(let d=0;d<4;d++)SHP[HOPS+d]=[...bowl,turn(px(6,4,0,10,8,4),d)];
  SHP[LANT]=[px(5,0,5,11,7,11),px(6,7,6,10,9,10)];SHP[LANTH]=[px(5,1,5,11,8,11),px(6,8,6,10,10,10),px(7.4,10,7.4,8.6,16,8.6,243)];
  SHP[PANE]=SHP[BARS]=[px(0,0,7,16,16,9)];SHP[BEACON]=[px(0,0,0,16,16,16),px(2,0.2,2,14,3,14,19),px(3,3,3,13,14,13,249)];
  for(let d=0;d<4;d++)SHP[PAINT+d]=[turn(px(0,0,0,16,16,1),d)];for(let d=0;d<8;d++)SHP[ASTAND+d]=[px(2,0,2,14,1,14),px(7,1,7,9,22,9)];
  for(let d=0;d<4;d++)SHP[LECT+d]=[px(0,0,0,16,2,16),px(4,2,4,12,12,12),turn(px(0,13,0,16,16,6),d),turn(px(0,12,6,16,14.5,11),d),turn(px(0,11,11,16,13,16),d)];SHP[SCAF]=[px(0,14,0,16,16,16),px(0,0,0,2,14,2),px(14,0,0,16,14,2),px(0,0,14,2,14,16),px(14,0,14,16,14,16)];for(let c=0;c<10;c++)SHP[BANN+c]=[px(6,0,6,10,28,10)];
  SHP[HCORE]=[px(4,0,4,12,8,12)];
  SHP[BAMB]=[px(6.5,0,6.5,9.5,16,9.5)];SHP[PETAL]=[px(0,0,0,16,0.5,16)];for(let d=0;d<4;d++)[[6,7,1,10,12,5],[5,5,1,11,12,7],[4,3,1,12,12,9]].forEach((b,i)=>SHP[COCOA+d*3+i]=[turn(px(...b),d),turn(px(7.5,b[4],1,8.5,16,b[5]-2),d)]);
  SHP[LROD]=[px(7,0,7,9,12,9),px(6,12,6,10,16,10)];SHP[LROD+1]=SHP[LROD].map(b=>[...b]);SHP[SLANT]=[px(5,0,5,11,7,11),px(6,7,6,10,9,10)];
  for(let i=0;i<2;i++){SHP[SENS+i]=[px(0,0,0,16,8,16)];SHP[SHRI+i]=[px(0,0,0,16,8,16),...[[1,1],[13,1],[1,13],[13,13]].map(([a,b])=>px(a,8,b,a+2,14,b+2,480))];}
  for(let f=0;f<6;f++)for(let s=0;s<4;s++)SHP[AMCL+f*4+s]=[[[7,7,3]],[[6,7,5],[9,8,3]],[[7,7,8],[4,8,5],[9,4,5]],[[7,7,12],[4,8,8],[10,5,9],[8,10,6],[5,4,6]]][s].map(([a,b,l],i)=>{ // crystals growing away from the block they sit on
    const w=i||s<2?2:3,o=[a,b].map(v=>v/16),q=w/16,L=l/16,u=f===0||f===2||f===4?[1-L,1]:[0,L];
    return f<2?[u[0],o[0],o[1],u[1],o[0]+q,o[1]+q]:f<4?[o[0],o[1],u[0],o[0]+q,o[1]+q,u[1]]:[o[0],u[0],o[1],o[0]+q,u[1],o[1]+q];});
  for(let i=0;i<7;i++)SHP[CAKE+i]=[px(1+i*2,0,1,15,8,15)];
  for(let i=0;i<9;i++)SHP[COMP+i]=[px(0,0,0,2,16,16),px(14,0,0,16,16,16),px(2,0,0,14,16,2),px(2,0,14,14,16,16),px(2,0,2,14,Math.max(2,1+i*2-(i===8?2:0)),14)];
  SHP[CAMP]=[px(1,0,0,5,4,16),px(11,0,0,15,4,16),px(0,3,1,16,7,5),px(0,3,11,16,7,15),px(5,0,5,11,1,11,24)];
  TILES[CAMP].a=414;
  for(let i=0;i<10;i++)SHP[FPOT+i]=[px(5,0,5,11,6,11),...(POTPL[i]===CACTUS?[px(6,6,6,10,15,10,42)]:[])];
  [[[7,7]],[[5,8],[9,6]],[[5,9],[9,8],[6,5]],[[5,5],[9,5],[5,9],[9,9]]].forEach((l,i)=>SHP[CANDL+i]=l.flatMap(([a,b],k)=>{const h=[6,5,4,5][k];return [px(a,0,b,a+2,h,b+2),px(a+0.8,h,b+0.8,a+1.2,h+1,b+1.2,391),px(a+0.5,h+1,b+0.5,a+1.5,h+3,b+1.5,240)];}));
  for(let i=0;i<4;i++)SHP[DAYS+i]=[px(0,0,0,16,6,16)];
  for(let d=0;d<4;d++)for(let m=0;m<3;m++)for(let o=0;o<2;o++)SHP[CMPR+d*6+m*2+o]=[px(0,0,0,16,2,16),px(4,2,11,6,6,13,211+o),px(10,2,11,12,6,13,211+o),px(7,2,3,9,m===0?3:m===1?5:7,5,211+o)].map(b=>turn(b,d));
  SHP[WIRE]=SHP[WIRE+1]=[px(5,0,5,11,0.4,11)];
  SHP[PLATE]=[px(1,0,1,15,1,15)];SHP[PLATE+1]=[px(1,0,1,15,0.4,15)];
  for(let on=0;on<2;on++){
    for(let d=0;d<4;d++){
      SHP[LEVER+d*2+on]=[px(5,4,0,11,12,3),...(on?[px(7,3,3,9,6,5,8),px(7,1,5,9,4,7,8)]:[px(7,10,3,9,13,5,8),px(7,12,5,9,15,7,8)])].map(b=>turn(b,d));
      SHP[BUTTON+d*2+on]=[turn(px(5,6,0,11,10,on?1:2),d)];
      for(let s=0;s<2;s++){const z=s?11:6;SHP[REP+d*4+s*2+on]=[px(0,0,0,16,2,16),px(7,2,1,9,2.3,15,211+on),px(7,2,2,9,6,4,211+on),px(7,2,z,9,6,z+2,211+on)].map(b=>turn(b,d));}
    }
    SHP[LEVER+8+on]=[px(5,0,4,11,3,12),...(on?[px(7,3,9,9,6,11,8),px(7,6,11,9,10,13,8)]:[px(7,3,5,9,6,7,8),px(7,6,3,9,10,5,8)])];
    SHP[BUTTON+8+on]=[px(5,0,6,11,on?1:2,10)];
  }
  const aim=(b,f)=>{const [a,c,e,A,C,E,t]=b;return [[c,a,e,C,A,E,t],[1-C,a,e,1-c,A,E,t],[a,e,c,A,E,C,t],[a,e,1-C,A,E,1-c,t],b,[a,1-C,e,A,1-c,E,t]][f];}; // drawn pointing up, turned to face f
  for(let d=0;d<6;d++){
    SHP[PISTON+d*2+1]=SHP[SPISTON+d*2+1]=[aim(px(0,0,0,16,12,16),d),aim(px(6,12,6,10,16,10,8),d)];
    SHP[PHEAD+d]=[aim(px(0,12,0,16,16,16),d),aim(px(6,0,6,10,12,10,8),d)];
  }
  for(let i=0;i<8;i++){SHP[IDOORB+i]=SHP[DOORB+i];SHP[IDOORT+i]=SHP[DOORT+i];}
  for(let i=0;i<3;i++)SHP[RAIL+i]=[px(0,0,0,16,2,16)];
  for(let d=0;d<4;d++){SHP[SIGN+d]=[px(7,0,7,9,9,9,5),px(0,8,7,16,16,9,232)].map(b=>turn(b,d));SIGNW[d]=[turn(px(0,4,0,16,12,1.5,232),d)];}
}
const isRail=t=>t>=RAIL&&t<=PRAIL+1,isSign=t=>t>=SIGN&&t<SIGN+4,RAILUP=[[0,0,0,1,0.55,1]];
const signOnWall=(t,x,y,z)=>isOpaque(getBlock(x+HD[t-SIGN][0],y,z+HD[t-SIGN][1])); // a sign hangs on the block behind it if there is one
const isLadder=t=>(t>=LADDER&&t<LADDER+4)||isVine(t); // what you can climb
const isDoor=t=>(t>=DOORB&&t<DOORT+8)||(t>=IDOORB&&t<IDOORT+8);
// Two doors side by side are a pair: the right one has its hinge on the right, so both open outwards from the middle. Nothing is stored for it, the neighbours tell.
const DOORS=[]; // facing*4 + open*2 + hinge on the right; the 8th number: on which sides the picture is turned round, so that the handle is never at the hinge
for(let d=0;d<4;d++)for(let o=0;o<2;o++)for(let r=0;r<2;r++){
  let b=o?r?[13/16,0,0,1,1,1]:[0,0,0,3/16,1,1]:[0,0,13/16,1,1,1],h=[r,1];for(let i=0;i<d;i++){b=[1-b[5],b[1],b[0],1-b[2],b[4],b[3]];h=[1-h[1],h[0]];}
  const [x,z]=h;DOORS.push([[...b,undefined,(b[3]-b[0]>0.5?0:(1-z>0.5?1:0)|(z>0.5?2:0))|(b[5]-b[2]>0.5?0:(x>0.5?4:0)|(1-x>0.5?8:0))]]);
}
function doorShape(t,x,y,z){
  const b=t>=IDOORT?IDOORT:t>=IDOORB?IDOORB:t>=DOORT?DOORT:DOORB,d=t-b>>1,[a,c]=HD[(d+3)&3];let n=0;while(n<7){const q=getBlock(x+a*(n+1),y,z+c*(n+1))-b;if(q<0||q>7||q>>1!==d)break;n++;}
  return DOORS[d*4+(t-b&1)*2+(n&1)];
}
const doorTop=t=>(t>=DOORT&&t<DOORT+8)||(t>=IDOORT&&t<IDOORT+8);
const isTrap=t=>t>=TRAP&&t<TRAP+16,isGate=t=>t>=GATE&&t<GATE+8,isSkull=t=>t>=SKULL&&t<SKULL+4,tall=t=>t===FENCE||(isGate(t)&&!(t&1)); // tall: nobody jumps over it
const isWire=t=>t===WIRE||t===WIRE+1;
const isChest=t=>t>=CHEST&&t<CHEST+4;
const isFurn=t=>t>=FURN&&t<FURNL+4;
const isBed=t=>t===BED||t===BEDF||t===BEDH;
function boxesAt(t,x,y,z){                       // null for a full cube
  if(isWire(t)){
    const l=wireLinks(x,y,z),n=l.filter(q=>q).length,u=1/16,h=0.4*u,o=n===2&&(l[0]&&l[2]||l[1]&&l[3])?[]:[[6*u,0,6*u,10*u,h,10*u]];
    for(let d=0;d<4;d++)if(l[d]||(n===1&&l[(d+2)%4])){const b=[7*u,0,7*u,9*u,h,9*u];if(d===0)b[2]=0;else if(d===1)b[3]=1;else if(d===2)b[5]=1;else b[0]=0;o.push(b);}
    return o;
  }
  if(isSign(t))return signOnWall(t,x,y,z)?SIGNW[t-SIGN]:SHP[t];
  if(STI[t])return stairAt(t,x,y,z);
  if(isRail(t))return railShape(x,y,z)[2]>=0?RAILUP:SHP[t];
  if(t===PANE||t===BARS){
    const u=1/16,l=HD.map(([a,b])=>{const n=getBlock(x+a,y,z+b);return n===PANE||n===BARS||n===GLASS||isSG(n)||isOpaque(n);});if(!l.some(q=>q))l.fill(true);
    const o=[[7*u,0,7*u,9*u,1,9*u]];for(let d=0;d<4;d++)if(l[d]){const b=[7*u,0,7*u,9*u,1,9*u];if(d===0){b[2]=0;b[5]=7*u;}else if(d===1){b[3]=1;b[0]=9*u;}else if(d===2){b[5]=1;b[2]=9*u;}else{b[0]=0;b[3]=7*u;}o.push(b);}
    return o;
  }
  if(isDoor(t))return doorShape(t,x,y,z);
  if(t!==FENCE)return SHP[t]||null;
  const o=[SHP[FENCE][0]],u=1/16;
  for(let d=0;d<4;d++){
    const n=getBlock(x+HD[d][0],y,z+HD[d][1]);
    if(n!==FENCE&&!(isGate(n)&&((n-GATE>>1)+d)&1)&&!isOpaque(n))continue;
    for(const h of [6,12]){
      const b=[7*u,h*u,7*u,9*u,(h+3)*u,9*u];
      if(d===0)b[2]=0;else if(d===1)b[3]=1;else if(d===2)b[5]=1;else b[0]=0;
      o.push(b);
    }
  }
  return o;
}
const CROSSBOX=[[0.2,0,0.2,0.8,0.8,0.8]];
const TORCHBOX=HD.map(h=>[[0.35+h[0]*0.35,0.2,0.35+h[1]*0.35,0.65+h[0]*0.35,0.9,0.65+h[1]*0.35]]);
const isItem=t=>(t>=256&&t<384)||(t>=ITEM2&&t<512)||t>=ITEM3;
const FLAT=t=>isWet(t)||isItem(t)||isBann(t)||isPaint(t)||isStand(t)||CROSS(t)||isLadder(t)||isRail(t)||isSign(t)||t===LILY||t===VINEI||t===FRAME||t===FLINT||t===EYEI||t===KAYAKI; // shown as a flat picture

function hitBoxes(bs,x,y,z,ox,oy,oz,dx,dy,dz,max){ // nearest box along a ray, with the side that was hit
  let best=null;
  const o=[ox-x,oy-y,oz-z],d=[dx,dy,dz];
  for(const q of bs){
    let t0=0,t1=max,ax=-1,ok=true;
    for(let i=0;i<3&&ok;i++){
      if(Math.abs(d[i])<1e-9){if(o[i]<q[i]||o[i]>q[i+3])ok=false;continue;}
      let a=(q[i]-o[i])/d[i],b=(q[i+3]-o[i])/d[i];
      if(a>b){const s=a;a=b;b=s;}
      if(a>t0){t0=a;ax=i;}
      if(b<t1)t1=b;
      if(t0>t1)ok=false;
    }
    if(ok&&(!best||t0<best.t)){const n=[0,0,0];if(ax>=0)n[ax]=d[ax]>0?-1:1;best={t:t0,n};}
  }
  return best;
}

// Moves something with a body (half width w, height h) along one axis and stops it at solid boxes. mv = how far it just moved.
function collide(e,w,h,axis,mv,step){
  const q=1e-4,g=0.001;
  const x0=Math.floor(e.x-w+q),x1=Math.floor(e.x+w-q),y0=Math.floor(e.y+q),y1=Math.floor(e.y+h-q),z0=Math.floor(e.z-w+q),z1=Math.floor(e.z+w-q);
  for(let by=y0-1;by<=y1;by++)for(let bz=z0;bz<=z1;bz++)for(let bx=x0;bx<=x1;bx++){
    const t=getBlock(bx,by,bz);
    if(t===SCAF&&axis===1&&mv<0&&!e.down&&e.y-mv>=by+1-q&&e.y<by+1&&e.x+w>bx+q&&e.x-w<bx+1-q&&e.z+w>bz+q&&e.z-w<bz+1-q){e.y=by+1+g;e.vy=0;e.onGround=true;continue;}
    if(!isSolid(t)||(by<y0&&!tall(t)))continue;
    for(const b of boxesAt(t,bx,by,bz)||FULL){
      const X0=bx+b[0],X1=bx+b[3],Y0=by+b[1],Y1=by+(tall(t)?1.5:b[4]),Z0=bz+b[2],Z1=bz+b[5];
      if(e.x+w<=X0+q||e.x-w>=X1-q||e.y+h<=Y0+q||e.y>=Y1-q||e.z+w<=Z0+q||e.z-w>=Z1-q)continue;
      // already inside before this move (a door closed on us, sand fell on us): let it out instead of throwing it around
      const px=axis===0?e.x-mv:e.x,py=axis===1?e.y-mv:e.y,pz=axis===2?e.z-mv:e.z;
      if(px+w>X0+q&&px-w<X1-q&&py+h>Y0+q&&py<Y1-q&&pz+w>Z0+q&&pz-w<Z1-q)continue;
      if(axis===1){
        if(mv>0){e.y=Y0-h-g;e.vy=0;}
        else{e.y=Y1+g;e.vy=0;e.onGround=true;}
        continue;
      }
      if(step&&Y1-e.y<=0.6&&!bodyHits(e.x,Y1+g,e.z,w,h)){e.lift=(e.lift||0)+Y1+g-e.y;e.y=Y1+g;continue;} // walk up slabs and stairs
      if(axis===0){e.x=mv>0?X0-w-g:X1+w+g;e.vx=0;}
      else{e.z=mv>0?Z0-w-g:Z1+w+g;e.vz=0;}
      e.hitWall=true;
    }
  }
}
function bodyHits(x,y,z,w,h){
  const q=1e-4;
  for(let by=Math.floor(y+q)-1;by<=Math.floor(y+h-q);by++)for(let bz=Math.floor(z-w+q);bz<=Math.floor(z+w-q);bz++)for(let bx=Math.floor(x-w+q);bx<=Math.floor(x+w-q);bx++){
    const t=getBlock(bx,by,bz);
    if(isSolid(t)&&(by>=Math.floor(y+q)||tall(t))&&boxesHit(boxesAt(t,bx,by,bz)||FULL,bx,by,bz,x,y,z,w,h,tall(t)?1.5:0))return true;
  }
  return false;
}
function boxesHit(bs,bx,by,bz,x,y,z,w,h,top){
  const q=1e-4;
  return bs.some(b=>x+w>bx+b[0]+q&&x-w<bx+b[3]-q&&y+h>by+b[1]+q&&y<by+(top||b[4])-q&&z+w>bz+b[2]+q&&z-w<bz+b[5]-q);
}

// ---- how long a block takes, and what it gives ----
// id -> [hardness, right tool kind, lowest pickaxe tier that gets anything]
const HARD={};
{
  const h=(ids,v,k,tier)=>{for(const t of ids)HARD[t]=[v,k===undefined?-1:k,tier||0];};
  h([STONE,STONEBRICK,NETHERRACK],1.5,0,1);h([COBBLE,MOSSY,BRICK],2,0,1);h([NETHERRACK],0.4,0,1);
  h([SANDSTONE],0.8,0,1);h([ENDSTONE],3,0,1);h([COALORE,URAN],3,0,1);h([IRONORE],3,0,2);h([GOLDORE,DIAMONDORE],3,0,3);
  h([IRONBLK],5,0,2);h([GOLDBLK,DIAMONDBLK],5,0,3);h([OBSIDIAN],50,0,4);h(range(FURN,8),3.5,0,1);h([ICE],0.5,0);h([BEDROCK],50,0,4);
  h([LOG,BIRCH,SPRUCELOG,PLANKS,FENCE],2,1);h([CRAFT,...range(CHEST,4)],2.5,1);h(range(DOORB,16),3,1);h(range(LADDER,4),0.4,1);h([PUMPKIN],1,1);
  h([DIRT,SAND],0.5,2);h([GRASS,DRYGRASS,GRAVEL,FARM,FARMW],0.6,2);h([SNOW],0.2,2);
  h([LEAVES,SPRUCELEAVES,BED,BEDF,BEDH],0.2);h([GLASS,GLOWSTONE],0.3);h(range(WOOLW,10),0.8);h([CACTUS],0.4);h([TNT],0.05);h([PORTAL],0.1);
  h([SPAWNER],5,0,1);h([ENCHT],5,0,1);h([SHELF],1.5,1);h([HAY],0.5,4);h([REDORE],3,0,3);h([RBLOCK],5,0,1);h([LAMP,LAMP+1],0.3);h(range(WIRE,2),0.01);
  h(range(PLATE,2),0.5,0);h([...range(LEVER,20)],0.5,0);h(range(REP,16),0.05);h(range(PISTON,30),1.5,0);h(range(IDOORB,16),5,0,1);
  h(range(RAIL,3),0.7,0);h(range(SIGN,4),1,1);h([PURP],1.5,0,1);h([NBRICK],2,0,1);h([SOUL],0.5,2);h([BREW],0.5,0);h([ANVIL],5,0,1);
  h(range(TRAP,24),3,1);h([PANE],0.3);h([BARS],5,0,1);h([BEACON],3);h(range(SKULL,4),1);h([CHIS],0.8,0,1);
  h([CNYL,WNYL],0.4,0,1);h([CSTEM,WSTEM,CPLANK,WPLANK],2,1);h([CWART,WWART,SHROOM],0.8,4);h(range(CFUNG,5),0);h([GNORE],3,0,1);h([BASALT],1.25,0,1);
  h([BPLANK,SPLANK],2,1);h(range(SGLASS,10),0.3);h(range(CARPET,10),0.1);h([LANT,LANTH],2,0);h([HOPPER,...range(HOPS,4)],3,0,1);h([DISP,DROPP,...range(DISPF,12)],3.5,0,1);h([NOTE],0.8,1);h([LILY,...range(VINE,4)],0.1);h(range(FRAMEW,4),0.2);h([JUKE],2,1);h([SLIMEB],0.1);h([DEBRIS],30,0,4);h([NBLK],50,0,4);h([ECHEST],22.5,0,1);h([SHBOX],2,0);h([PRISM,PRISMB,DPRISM],1.5,0,1);h([SEALAN],0.3);h([SPONGE,WSPONGE],0.6,4);
  h(range(PAINT,4),0);h(range(ASTAND,8),0.4,1);
  h(range(LECT,4),2.5,1);h([SCAF],0);h(range(BANN,10),1,1);
  h(range(TSPAWN,4),50,0,3);h([HCORE],10,0);h([TUFB],1.5,0,1);
  h([JLOG,CHLOG,JPLK,CHPLK,BAPLK,BAMOS],2,1);h([JLEAF,CHLEAF],0.2);h([JSAP,CHSAP,PETAL],0);h([BAMB],1,1);h(range(COCOA,12),0.2,1);
  h([COPO,...range(COPB,10),...range(CBULB,4)],3,0,2);h([AMETH,BUDAM,...range(AMCL,24)],1.5,0);h([CALC],0.75,0,1);h([SBAS],1.25,0,1);h([DSLA,DSBR,DSTI],3.5,0,1);h([SCULK],0.2,4);h(range(SENS,2),1.5,4);h(range(SHRI,2),3,4);h([REIN],55,0,4);h([SLANT],2,0);for(const l of [STI,SLI])l.forEach((q,t)=>{if(q[0]>7)HARD[t]=HARD[MATS[q[0]]];});
  h([...range(CORAL,5),BONEB],1.5,0,1);h([VENT,MAGMA],0.8,0,1);h([SULF,OOZE],0.5,2);h([GTIP,GTIPP],0.3);h([CTRUNK],1.2,0);
  h([MELON],1,1);h(range(CAKE,7),0.5);h([...range(COMP,9),CAMP],0.8,1);h(range(BNEST,16),0.5,1);h([...range(OBSV,12)],3,0,1);h([...range(CMPR,24),...range(FPOT,10),...range(CANDL,4)],0.05);h(range(DAYS,4),0.2,1);
  for(const l of [STI,SLI])l.forEach((q,t)=>{HARD[t]=q[0]===5?[0.8,0,1]:HARD[MATS[q[0]]];});
}
const canHarvest=(t,it)=>{const h=HARD[t],k=TOOL[it];return !h||!h[2]||!!(k&&k.k===0&&k.tier>=h[2]);};
// Enchantments of an item are one number: five levels of 3 bits. What each place means depends on the kind of item.
const elv=(e,i)=>(e||0)>>i*3&7;
function hardness(t,y,it,e){ // seconds
  if((t===BEDROCK&&y===0)||t===REIN||t===ENDFRAME||t===ENDFRAMEEYE||t===ENDPORTAL||(t===PORTAL&&DIM===2))return Infinity;
  if(t===WEB)return it===SHEARS||(TOOL[it]&&TOOL[it].k===3)?0.4:5;
  if(CROSS(t)||isWet(t))return 0.03;
  if(it===SHEARS&&(isLeafB(t)||(t>=WOOLW&&t<=WOOLK)||isCarpet(t)))return 0.08;
  const h=HARD[t]||[1.5,0,1],k=TOOL[it],right=k&&k.k===h[1],ef=right?elv(e,0):0;
  return h[0]*(canHarvest(t,it)?1.5:5)/(right?k.sp+(ef?ef*ef+1:0):1);
}
function dropOf(t){
  if(isBed(t))return BED;
  if(t===GRASS||t===DRYGRASS||t===FARM||t===FARMW)return DIRT;
  if(t===STONE)return COBBLE;if(t===CNYL||t===WNYL)return NETHERRACK;
  if(t===COALORE)return COAL;
  if(t===DIAMONDORE)return GEM;
  if(isChest(t))return CHEST;
  if(isFurn(t))return FURN;
  if(isDoor(t))return t>=IDOORB?IDOORI:DOORI;
  if(isVine(t))return 0;if(isFrame(t))return FRAME;
  if(isLadder(t))return LADDER;
  if(t===REDORE||isWire(t))return REDST;
  if(t===SPAWNER||isTsp(t)||t===VAULT||(t>=PHEAD&&t<PHEAD+6))return 0;
  if(t===LAMP+1)return LAMP;if(t===PLATE+1)return PLATE;if(t===PRAIL+1)return PRAIL;if(isSign(t))return SIGN;if(t===SEAG)return 0;if(t===KELPT)return KELP;if(t===WART)return WARTI;if(isTrap(t))return TRAP;if(isGate(t))return GATE;if(isSkull(t))return SKULL;if(t===PANE)return 0;
  if(t>=LEVER&&t<BUTTON)return LEVER+8;if(t>=BUTTON&&t<RTORCH)return BUTTON+8;if(t>=RTORCH&&t<REP)return RTORCH+9;if(t>=REP&&t<PISTON)return REP;
  if(t>=PISTON&&t<SPISTON)return PISTON+8;if(t>=SPISTON&&t<PHEAD)return SPISTON+8;
  if(isHopper(t))return HOPPER;if(t===SEALAN)return PCRYST;if(isDisp(t))return t<DROPF?DISP:DROPP;
  if(isLect(t))return LECT;
  if(isPaint(t))return PAINT;if(isStand(t))return ASTAND;
  if(isCoco(t))return COBEAN;
  if(t===COPO)return RCOP;if(isClus(t))return AMCL+23;if(isBulb(t))return CBULB;if(t===LROD+1)return LROD;if(isSens(t))return SENS;if(isShri(t))return SHRI;if(t===BUDAM||t===REIN)return 0;
  if(isComp(t))return COMP;if(isObs(t))return OBSV+4;if(isCmp(t))return CMPR;if(isDays(t))return DAYS;if(t>=BHIVE&&t<OBSV)return BHIVE;if(isCake(t)||(t>=BNEST&&t<BHIVE))return 0;if(isFPot(t))return FPOT;
  if(STI[t])return stairItem(STI[t][0]);if(SLI[t])return slabItem(SLI[t][0]);if(t===LANTH)return LANT;if(isSG(t))return 0;
  if(t>=TORCHW&&t<TORCHW+4)return TORCH;
  if(isLeafB(t)||t===TALLGRASS||t===GLASS||t===ICE||t===BEDROCK||(t>=WHEAT&&t<WHEAT+8))return 0;
  return t;
}
function dropsFor(t,it,e){ // [[item,count],...] for breaking t with it
  const r=Math.random,tool=TOOL[it]&&TOOL[it].k!==3,luck=tool?elv(e,2):0,more=n=>luck?n*Math.max(1,(r()*(luck+2)|0)):n;
  if((tool&&elv(e,3)&&(isOpaque(t)||t===GLASS||isSG(t)||t===PANE)&&canHarvest(t,it)&&t!==SPAWNER&&!isFurn(t)&&!(t>=PISTON&&t<PHEAD)&&t!==FARM&&t!==FARMW&&t!==LAMP+1&&!isObs(t)&&!isNest(t)&&t!==BUDAM&&!isBulb(t)&&!isClus(t))||(it===SHEARS&&(t===LEAVES||t===SPRUCELEAVES||t===TALLGRASS||t===WEB)))return [[t,1]];
  if(isCoco(t))return [[COBEAN,(t-COCOA)%3===2?2+(r()*2|0):1]];
  if(t===COPO)return canHarvest(t,it)?[[RCOP,2+(r()*(3+luck)|0)]]:[];
  if(isClus(t))return (t-AMCL&3)<3?[]:tool&&elv(e,3)?[[AMCL+23,1]]:[[SHARD,canHarvest(COPO,it)?4+(r()*(1+luck)|0):2]];
  if(t===SCULK||isSens(t)||isShri(t))return tool&&elv(e,3)?[[t===SCULK?SCULK:isSens(t)?SENS:SHRI,1]]:[];
  if(t===BUDAM||t===REIN)return [];
  if(t>=CARC&&t<MSTEM){const c=t<POTC?CARROT:POTATO;return [[c,(t-CARC&3)===3?2+(r()*(3+luck)|0):1]];}
  if(t>=MSTEM&&t<MUSHR)return [[t<PSTEM?MSEEDS:PSEEDS,(t-MSTEM&3)===3?1+(r()*3|0):1]];
  if(t>=BUSH&&t<BUSH+4)return t<BUSH+2?[]:[[BERRY,1+(r()*(t-BUSH)|0)]];
  if(t===MELON)return tool&&elv(e,3)?[[MELON,1]]:[[MSLICE,Math.min(9,3+(r()*(5+luck)|0))]];
  if(t>=BNEST&&t<BHIVE)return tool&&elv(e,3)?[[BNEST,1]]:[];
  if(t===CAMP)return [[CAMP,1]];
  if(t===COMP+8)return [[COMP,1],[BONEMEAL,1]];
  if(isFPot(t)&&t>FPOT)return [[FPOT,1],[POTPL[t-FPOT],1]];if(isCandle(t))return [[CANDL,t-CANDL+1]];
  if(isVine(t))return it===SHEARS?[[VINEI,1]]:[];
  if(t===SHBOX)return []; // spillBox lets it fall with what is inside
  if(t===ECHEST)return canHarvest(t,it)?[[OBSIDIAN,8]]:[];
  if(t===GNORE&&canHarvest(t,it))return r()<0.6?[[GOLDI,more(1)]]:[];
  if(t===REDORE&&canHarvest(t,it))return [[REDST,4+(r()*(2+luck)|0)]];
  if(t===URAN)return canHarvest(t,it)?[[URANI,1]]:[];
  if((t===COALORE||t===DIAMONDORE)&&canHarvest(t,it))return [[t===COALORE?COAL:GEM,more(1)]];
  if(isLeafB(t)){
    const o=[];
    if(r()<0.07)o.push([t===LEAVES?SAPLING:t===JLEAF?JSAP:t===CHLEAF?CHSAP:SAPLING2,1]);
    if(t===LEAVES&&r()<0.04)o.push([APPLE,1]);
    if(r()<0.03)o.push([STICK,1]);
    return o;
  }
  if(t===TALLGRASS)return r()<0.25?[[SEEDS,1]]:[];
  if(t===WEB)return [[STRING,1]];
  if(t===WART+1)return [[WARTI,2+(r()*(3+luck)|0)]];
  if(t===WHEAT+7)return [[WHEATI,1],[SEEDS,1+(r()*3|0)]];
  if(t>=WHEAT&&t<WHEAT+7)return [[SEEDS,1]];
  if(t===GRAVEL&&r()<0.12)return [[FLINTC,1]];
  if(!canHarvest(t,it))return [];
  const d=dropOf(t);
  return d?[[d,1]]:[];
}

// ---- crafting ----
const RECIPES=[];
{
  const LOGS=[LOG,BIRCH,SPRUCELOG,JLOG,CHLOG],WOOL=range(WOOLW,10),P=[PLANKS,BPLANK,SPLANK,CPLANK,WPLANK,JPLK,CHPLK,BAPLK,BAMOS],S=[STICK],C=[COBBLE],I=[IRONI];
  const r=(out,n,rows,key)=>RECIPES.push({out,n,w:Math.max(...rows.map(s=>s.length)),h:rows.length,
    g:rows.flatMap(s=>[...s.padEnd(Math.max(...rows.map(q=>q.length)))].map(c=>c===' '?null:key[c]))});
  const mix=(out,n,...need)=>RECIPES.push({out,n,any:need});
  mix(PLANKS,4,[LOG]);mix(BPLANK,4,[BIRCH]);mix(SPLANK,4,[SPRUCELOG]);mix(CPLANK,4,[CSTEM]);mix(WPLANK,4,[WSTEM]);mix(JPLK,4,[JLOG]);mix(CHPLK,4,[CHLOG]);r(BAPLK,2,['BB','BB'],{B:[BAMB]});r(BAMOS,4,['BB','BB'],{B:[BAPLK]});r(STICK,4,['P','P'],{P});r(CRAFT,1,['PP','PP'],{P});
  r(TORCH,4,['C','S'],{C:[COAL],S});r(FURN,1,['CCC','C C','CCC'],{C});r(CHEST,1,['PPP','P P','PPP'],{P});
  [P,C,I,[GEM]].forEach((M,m)=>[['MMM',' S ',' S '],['MM','MS',' S'],['M','S','S'],['M','M','S'],['MM',' S',' S']].forEach((p,k)=>r(TOOL0+k*4+m,1,p,{M,S})));
  r(BOW,1,[' SX','S X',' SX'],{S,X:[STRING]});r(ARROW,4,['F','S','E'],{F:[FLINTC],S,E:[FEATHER]});
  [[LEATHER],I,[GEM]].forEach((M,m)=>[['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((p,k)=>r(ARM0+k*3+m,1,p,{M})));
  [['MMM','M M'],['M M','MMM','MMM'],['MMM','M M','M M'],['M M','M M']].forEach((p,k)=>r(GARM+k,1,p,{M:[GOLDI]}));
  mix(BONEMEAL,3,[BONE]);r(BREAD,1,['WWW'],{W:[WHEATI]});r(BED,1,['WWW','PPP'],{W:WOOL,P});
  r(DOORI,3,['PP','PP','PP'],{P});r(LADDER,3,['S S','SSS','S S'],{S});r(FENCE,3,['PSP','PSP'],{P,S});
  MATS.forEach((b,m)=>{r(slabItem(m),6,['MMM'],{M:[b]});r(stairItem(m),4,['M  ','MM ','MMM'],{M:[b]});});
  r(STONEBRICK,4,['SS','SS'],{S:[STONE]});r(SANDSTONE,1,['SS','SS'],{S:[SAND]});mix(MOSSY,1,C,[TALLGRASS,LEAVES]);
  r(BUCKET,1,['I I',' I '],{I});mix(FLINT,1,I,[FLINTC]);r(TNT,1,['GSG','SGS','GSG'],{G:[GUNPOW],S:[SAND]});r(KAYAKI,1,['P P','PPP'],{P});
  mix(EYEI,1,[ROD],[PEARL]);r(WOOLW,1,['SS','SS'],{S:[STRING]});
  r(IDOORI,3,['II','II','II'],{I});r(SHEARS,1,[' I','I '],{I});r(SADDLE,1,['LLL','LIL'],{L:[LEATHER],I});r(GAPPLE,1,['GGG','GAG','GGG'],{G:[GOLDI],A:[APPLE]});
  mix(BOOK,1,[LEATHER],[WHEATI],[WHEATI],[WHEATI]);r(SHELF,1,['PPP','BBB','PPP'],{P,B:[BOOK]});r(ENCHT,1,[' B ','GOG','OOO'],{B:[BOOK],G:[GEM],O:[OBSIDIAN]});
  const Q=[STONE],R=[REDST];
  r(LEVER+8,1,['S','C'],{S,C});mix(BUTTON+8,1,Q);r(PLATE,1,['QQ'],{Q});r(RTORCH+9,1,['R','S'],{R,S});r(REP,1,['TRT','QQQ'],{T:[RTORCH+9],R,Q});
  r(LAMP,1,[' R ','RGR',' R '],{R,G:[GLOWSTONE]});r(PISTON+8,1,['PPP','CIC','CRC'],{P,C,I,R});mix(SPISTON+8,1,[PISTON+8],[SLIMEI,STRING]);r(JUKE,1,['PPP','PGP','PPP'],{P,G:[GEM]});r(FRAME,1,['SSS','SLS','SSS'],{S,L:[LEATHER]});
  r(RAIL,16,['I I','ISI','I I'],{I,S});r(PRAIL,6,['G G','GSG','GRG'],{G:[GOLDI],S,R});r(MCART,1,['I I','III'],{I});r(SIGN,3,['PPP','PPP',' S '],{P,S});
  r(FROD,1,['  S',' SX','S X'],{S,X:[STRING]});mix(ROCKET,3,[GUNPOW],[STRING],[STICK]);mix(ELYTRA,1,[ELYTRA],[LEATHER],[LEATHER]);
  mix(BLAZEP,2,[ROD]);r(BOTTLE,3,['G G',' G '],{G:[GLASS]});r(BREW,1,[' R ','CCC'],{R:[ROD],C});r(ANVIL,1,['BBB',' I ','III'],{B:[IRONBLK],I});r(SHIELD,1,['PIP','PPP',' P '],{P,I});
  r(TRAP,2,['PPP','PPP'],{P});r(GATE,1,['SPS','SPS'],{S,P});r(PANE,16,['GGG','GGG'],{G:[GLASS]});r(BARS,16,['III','III'],{I});r(CHIS,4,['SS','SS'],{S:[SANDSTONE]});r(BEACON,1,['GGG','GSG','OOO'],{G:[GLASS],S:[STAR],O:[OBSIDIAN]});
  for(const [b,i] of [[IRONBLK,IRONI],[GOLDBLK,GOLDI],[DIAMONDBLK,GEM],[HAY,WHEATI],[RBLOCK,REDST],[NBLK,NINGOT],[SLIMEB,SLIMEI]]){r(b,1,['III','III','III'],{I:[i]});mix(i,9,[b]);}
  r(LANT,2,['I','T','I'],{I,T:[TORCH]});
  r(PRISM,1,['XX','XX'],{X:[PSHARD]});r(PRISMB,1,['XXX','XXX','XXX'],{X:[PSHARD]});r(DPRISM,1,['XXX','XIX','XXX'],{X:[PSHARD],I:[INK]});r(SEALAN,1,['XCX','CCC','XCX'],{X:[PSHARD],C:[PCRYST]});
  mix(NINGOT,1,[NSCRAP],[NSCRAP],[NSCRAP],[NSCRAP],[GOLDI],[GOLDI],[GOLDI],[GOLDI]);r(ECHEST,1,['OOO','OEO','OOO'],{O:[OBSIDIAN],E:[EYEI]});r(SHBOX,1,['X','C','X'],{X:[SHELL],C:[CHEST]});r(SPEARG,1,['  I','STT','SS '],{S,I,T:[STRING]});r(SPEARG,1,['  I','STT','SS '],{S,I:[STOOTH],T:[STRING]});r(XBOW,1,['SIS','TTT',' S '],{S,I,T:[STRING]});
  r(HOPPER,1,['I I','ICI',' I '],{I,C:[CHEST]});r(DROPP,1,['CCC','C C','CRC'],{C,R});r(DISP,1,['CCC','CBC','CRC'],{C,B:[BOW],R});r(NOTE,1,['PPP','PRP','PPP'],{P,R});
  const K=[COPI],A=[SHARD];r(COPB,1,['KKK','KKK','KKK'],{K});mix(COPI,9,[COPB,...range(COPB+1,7)]);r(LROD,1,['K','K','K'],{K});r(SPYGL,1,['A','K','K'],{A,K});r(CBULB,4,[' B ','BOB',' R '],{B:range(COPB,8),O:[ROD],R});r(AMETH,1,['AA','AA'],{A});
  for(let i=0;i<4;i++)mix(COPB+4+i,1,[COPB+i],[HCOMB]);r(DSBR,4,['DD','DD'],{D:[DSLA]});r(DSTI,4,['DD','DD'],{D:[DSBR]});mix(SLANT,1,[LANT],[SOUL]);r(COMPS,1,[' I ','IRI',' I '],{I:[IRONI],R});r(RCOMP,1,['EEE','ECE','EEE'],{E:[ECHO],C:[COMPS]});
  const N=[CANE],PS=[slabItem(0),slabItem(3),slabItem(4)];
  r(PAPER,3,['NNN'],{N});mix(SUGAR,1,N);mix(BOOK,1,[PAPER],[PAPER],[PAPER],[LEATHER]);mix(ROCKET,3,[GUNPOW],[PAPER]);r(BOWL,4,['P P',' P '],{P});mix(STEW,1,[BOWL],[MUSHR],[MUSHB]);
  r(CAKE,1,['MMM','SES','WWW'],{M:[MILK],S:[SUGAR],E:[EGG],W:[WHEATI]});r(COOKIE,8,['WSW'],{W:[WHEATI],S:[SUGAR,COBEAN]});mix(PIE,1,[PUMPKIN],[SUGAR],[EGG]);mix(GCARROT,1,[CARROT],[GOLDI]);
  r(MACE,1,['H','R'],{H:[HCORE],R:[BRROD]});mix(WINDC,4,[BRROD]);r(TUFB,4,['TT','TT'],{T:[CALC,SBAS]});
  r(HARN,1,['LLL','GWG'],{L:[LEATHER],G:[GLASS],W:WOOL});r(DGHA,1,[' T ','TOT',' T '],{T:[GTEAR],O:[SOUL]});
  r(LECT,1,['LLL',' B ',' L '],{L:range(0,15).map(slabItem),B:[SHELF]});r(SCAF,6,['BSB','B B','B B'],{B:[BAMB],S:[STRING]});r(LEADI,2,['SS ','SL ','  S'],{S:[STRING],L:[SLIMEI]});for(let c=0;c<10;c++)r(BANN+c,1,['WWW','WWW',' S '],{W:[WOOLW+c],S});
  r(PAINT,1,['SSS','SWS','SSS'],{S,W:WOOL});r(ASTAND,1,['SSS',' S ','SLS'],{S,L:range(0,15).map(slabItem)});mix(NTAG,1,[PAPER],[STRING],[IRONI]);r(STICK,1,['B','B'],{B:[BAMB]});
  mix(MSEEDS,1,[MSLICE]);mix(PSEEDS,4,[PUMPKIN]);r(MELON,1,['MMM','MMM','MMM'],{M:[MSLICE]});r(COMP,1,['S S','S S','SSS'],{S:PS});r(CAMP,1,[' S ','SCS','LLL'],{S,C:[COAL],L:[...LOGS,CSTEM,WSTEM]});
  r(BHIVE,1,['PPP','HHH','PPP'],{P,H:[HCOMB]});r(CANDL,1,['T','H'],{T:[STRING],H:[HCOMB]});r(FPOT,3,['B B',' B '],{B:[BRICK]});
  r(OBSV+4,1,['CCC','RRF','CCC'],{C,R,F:[FLINTC]});r(CMPR,1,[' T ','TFT','QQQ'],{T:[RTORCH+9],F:[FLINTC],Q});r(DAYS,1,['GGG','FFF','SSS'],{G:[GLASS],F:[FLINTC],S:PS});
  const D=c=>[c?DYE+c-1:BONEMEAL],dye=(c,n,...q)=>mix(D(c)[0],n,...q);
  dye(1,2,[POPPY]);dye(3,2,[DANDELION]);dye(6,2,[BFLOWER]);dye(9,2,[INK]);
  dye(2,2,D(1),D(3));dye(5,2,D(4),D(6));dye(7,2,D(1),D(6));dye(8,2,D(1),D(0));
  const fam=(g,fn)=>{for(let c=0;c<10;c++){fn(c);RECIPES[RECIPES.length-1].fam=g;}};
  fam('wool',c=>mix(WOOLW+c,1,WOOL.filter(t=>t!==WOOLW+c),D(c)));
  fam('carpet',c=>r(CARPET+c,3,['WW'],{W:[WOOLW+c]}));
  fam('glass',c=>r(SGLASS+c,8,['GGG','GDG','GGG'],{G:[GLASS],D:D(c)}));
}
function matchRecipe(g,n){ // g: n*n item ids, 0 = empty
  let x0=n,x1=-1,y0=n,y1=-1;const ids=[];
  g.forEach((t,i)=>{if(!t)return;ids.push(t);const x=i%n,y=(i/n)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);});
  if(!ids.length)return null;
  const w=x1-x0+1,h=y1-y0+1;
  return RECIPES.find(r=>{
    if(r.any){
      if(r.any.length!==ids.length)return false;
      const left=[...ids];
      return r.any.every(a=>{const i=left.findIndex(t=>a.includes(t));if(i<0)return false;left.splice(i,1);return true;});
    }
    if(r.w!==w||r.h!==h)return false;
    return [0,1].some(flip=>r.g.every((a,i)=>{
      const cx=i%w,t=g[(y0+((i/w)|0))*n+x0+(flip?w-1-cx:cx)];
      return a?a.includes(t):!t;
    }));
  })||null;
}
// furnace: moves its contents forward by sec seconds
function furnRun(s,sec){
  for(let i=0;i<4000;i++){
    const out=s.in&&SMELT[s.in.t],can=out&&(!s.out||(s.out.t===out&&s.out.n<maxStack(out)));
    if(!can){s.p=0;s.b=Math.max(0,s.b-sec);return s;}
    if(s.b<=1e-6){
      if(!s.fuel||!FUEL[s.fuel.t]){s.p=0;s.b=0;return s;}
      if(sec<=0)return s;
      s.b=s.bt=FUEL[s.fuel.t];
      s.fuel=s.fuel.n>1?{...s.fuel,n:s.fuel.n-1}:null;
    }
    if(sec<=0)return s;
    const d=Math.min(sec,s.b,10-s.p);
    sec-=d;s.b-=d;s.p+=d;
    if(s.p>=10-1e-6){s.p=0;s.out=s.out?{...s.out,n:s.out.n+1}:{t:out,n:1,d:0};s.in=s.in.n>1?{...s.in,n:s.in.n-1}:null;}
  }
  return s;
}
function lightEmit(t){
  if(t===TORCH||(t>=TORCHW&&t<TORCHW+4))return 14;
  if(t>=FURNL&&t<FURNL+4)return 13;
  if(t===GLOWSTONE||t===LAMP+1||t===BEACON||t===LANT||t===LANTH||t===SEALAN||t===SHROOM)return 15;if(t===ECHEST)return 7;if(t===URAN)return 6;if(t>=KELP&&t<SEA17E)return t===GTIP||t===GTIPP?12:t===GLOWC||t===GLOWD?9:t===MAGMA?8:t===TUBEW?4:t===ANEM?3:0;
  if(t>=RTORCH&&t<REP)return (t-RTORCH)&1?7:0;
  if(t===ENCHT||t===VAULT)return 7;if(isTsp(t))return t===TSPAWN+1?11:4;if(t>=COPO&&t<=SLANT)return t===SLANT?11:isBulb(t)?(t-CBULB>1?15:0):isClus(t)?[1,2,4,5][t-AMCL&3]:t===SENS+1?1:0;if(t===CAMP)return 15;if(isCandle(t))return 3*(t-CANDL+1);
  if(isLavaAny(t))return 15;
  if(t===PORTAL)return 11;
  if(t===ENDPORTAL)return 12;
  if(t===ENDFRAMEEYE)return 7;
  return 0;
}
// The shared world. Changing SEED or WORLD starts a new, empty one for everybody.
// ?room=name in the address opens a separate world with the same terrain.
const ROOM=(new URLSearchParams(typeof location==='undefined'?'':location.search).get('room')||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,32);
const SEED=1,WORLD='blockcraft-7f3a91c4/'+(ROOM?'r6-'+ROOM:'w6'); // a new land needs a new name: w1 to w5 were the ones before
const START={x:2077,z:4425};  // a lake below a glacier, where everyone began in the worlds before
const PORT={x:4044,z:944,pier:[4046,4096],boat:[4088,939.3,-Math.PI/2]};  // the beach where everyone begins now: a pier to the east, and beside it lies a submarine
const LIVE=['wss://broker.emqx.io:8084/mqtt'];
const STORES=['wss://nostr.data.haus','wss://nostr.0x7e.xyz','wss://nostr.n7ekb.net','wss://nostr.carroarmato0.be','wss://nostr.rtvslawenia.com'];
const seed=SEED;
let onBlockSet=null; // (x,y,z,type) after a block change that other players must get
let onChunkGen=null; // (chunk) after terrain generation, before use

function hash2(x,z){
  let h=(Math.imul(x,374761393)+Math.imul(z,668265263)+seed)|0;
  h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16;
  return (h>>>0)/4294967296;
}
function hash3(x,y,z){
  let h=(Math.imul(x,374761393)+Math.imul(y,982451653)+Math.imul(z,668265263)+seed)|0;
  h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16;
  return (h>>>0)/4294967296;
}

// --- perlin noise -----------------------------------------------------------
const perm=new Uint8Array(512);
function initNoise(){
  let s=(seed>>>0)||1;
  const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  const p=new Uint8Array(256);
  for(let i=0;i<256;i++)p[i]=i;
  for(let i=255;i>0;i--){const j=(r()*(i+1))|0;const t=p[i];p[i]=p[j];p[j]=t;}
  for(let i=0;i<512;i++)perm[i]=p[i&255];
  hCache.clear();
}
function fade(t){return t*t*t*(t*(t*6-15)+10);}
function grad(h,x,y){switch(h&7){
  case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;
  case 4:return x;case 5:return -x;case 6:return y;default:return -y;}}
function noise2(x,y){
  const X=Math.floor(x),Y=Math.floor(y);
  const xf=x-X,yf=y-Y,xi=X&255,yi=Y&255;
  const u=fade(xf),v=fade(yf);
  const aa=perm[perm[xi]+yi],ab=perm[perm[xi]+yi+1];
  const ba=perm[perm[xi+1]+yi],bb=perm[perm[xi+1]+yi+1];
  const x1=grad(aa,xf,yf)+(grad(ba,xf-1,yf)-grad(aa,xf,yf))*u;
  const x2=grad(ab,xf,yf-1)+(grad(bb,xf-1,yf-1)-grad(ab,xf,yf-1))*u;
  return (x1+(x2-x1)*v)*0.7071;
}
function fbm(x,y,oct,scale){
  let a=1,f=scale,s=0,m=0;
  for(let i=0;i<oct;i++){s+=noise2(x*f,y*f)*a;m+=a;a*=0.5;f*=2;}
  return s/m;
}
function vnoise3(x,y,z){
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);
  const fx=fade(x-X),fy=fade(y-Y),fz=fade(z-Z);
  const c000=hash3(X,Y,Z),c100=hash3(X+1,Y,Z),c010=hash3(X,Y+1,Z),c110=hash3(X+1,Y+1,Z);
  const c001=hash3(X,Y,Z+1),c101=hash3(X+1,Y,Z+1),c011=hash3(X,Y+1,Z+1),c111=hash3(X+1,Y+1,Z+1);
  const a=c000+(c100-c000)*fx, b=c010+(c110-c010)*fx;
  const c=c001+(c101-c001)*fx, d=c011+(c111-c011)*fx;
  const e=a+(b-a)*fy, f=c+(d-c)*fy;
  return e+(f-e)*fz;
}
function cave3(x,y,z){
  return (vnoise3(x*0.11,y*0.16,z*0.11)+vnoise3(x*0.05+99.7,y*0.08,z*0.05-31.3)*0.5)/1.5;
}
const B_MEADOW=0,B_DESERT=1,B_SAVANNA=2,B_TUNDRA=3,B_FOREST=4,B_PLAINS=5;
function biomeAt(wx,wz){
  const t=fbm(wx-3333.7,wz+7777.3,3,0.0017);
  const mo=fbm(wx+9151.2,wz-4807.9,3,0.0019);
  if(t>0.16)return mo<0.02?B_DESERT:B_SAVANNA;
  if(t<-0.17)return B_TUNDRA;
  if(mo>0.15)return B_FOREST;
  if(mo<-0.15)return B_PLAINS;
  return B_MEADOW;
}
const wetland=(x,z,b)=>(b===B_MEADOW||b===B_FOREST||b===B_PLAINS)&&fbm(x+2222.2,z-888.8,2,0.0045)>0.05&&shoreAt(x,z)>0.008&&!nearStart(x,z,170); // marshes lie behind the coast
const swampAt=(x,z)=>{const h=heightAt(x,z);return h<=SEA+7&&h>=SEA-6&&wetland(x,z,biomeAt(x,z));};
const jungle=(x,z,b)=>b===B_FOREST&&fbm(x+5511.3,z-6127.9,2,0.005)>JUNG&&!nearStart(x,z,170);   // about two fifths of the forests
const JUNG=0.02,cherry=(x,z,b)=>b===B_MEADOW&&fbm(x-7171.3,z+313.7,2,0.006)>0.1&&!nearStart(x,z,170);
const lump=(x,y,z)=>hash3(x*7+3,y*5,z*7-3);
function woodTree(kind,x,y,z,put,hang){ // y is the lowest log; put(x,y,z,block,leaf). The same tree grows from a sapling and from the seed of the world
  const q=hash2(x+31,z-77);
  if(kind===CHSAP){ // a crooked trunk with two arms and a wide pink crown
    const t=3+(q*2|0),d=(hash2(x*3,z*7)*4)|0,D=HD[d],top=y+t+2;for(let i=0;i<=t+1;i++)put(x,y+i,z,CHLOG);
    for(const s of [1,-1]){const k=s>0?t-1:t;put(x+D[0]*s,y+k,z+D[1]*s,CHLOG);put(x+D[0]*s*2,y+k+1,z+D[1]*s*2,CHLOG);}
    for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const r=Math.hypot(a,c);if(r>3.7)continue;
      for(let h=r>3.1?-1:-2;h<=2;h++){if(h===2?r>1.6:h===1?r>2.7:h===-2?!(r>2.3&&lump(x+a,top+h,z+c)<0.42):h===-1&&r<1.2)continue;put(x+a,top+h,z+c,CHLEAF,true);}}
    return top+2;
  }
  if(kind==='giant'){ // two by two, high above the rest
    const t=13+(q*8|0),top=y+t;for(let i=-2;i<t;i++)for(const [a,c] of [[0,0],[1,0],[0,1],[1,1]])put(x+a,y+i,z+c,JLOG);
    const disc=(cx,h,cz,r)=>{for(let a=-Math.ceil(r);a<=Math.ceil(r)+1;a++)for(let c=-Math.ceil(r);c<=Math.ceil(r)+1;c++)if(Math.hypot(a-0.5,c-0.5)<r-lump(x+a,h,z+c)*0.7)put(cx+a,h,cz+c,JLEAF,true);};
    disc(x,top-2,z,3.4);disc(x,top-1,z,4.9);disc(x,top,z,4.4);disc(x,top+1,z,2.6);
    const d=(hash2(x*5,z*3)*4)|0,D=HD[d],s=y+(t*0.55|0);for(let i=1;i<4;i++)put(x+(D[0]>0?1:0)+D[0]*i,s+(i>>1),z+(D[1]>0?1:0)+D[1]*i,JLOG);disc(x+D[0]*4,s+2,z+D[1]*4,2.5);disc(x+D[0]*4,s+3,z+D[1]*4,1.7);
    for(let f=0;f<4;f++)for(let w=0;w<2;w++){const vx=x+(HD[f][0]?(HD[f][0]>0?-1:2):w),vz=z+(HD[f][1]?(HD[f][1]>0?-1:2):w);for(let i=1;i<t-3;i++)if(lump(vx,(y+i)>>2,vz)<0.45)hang.push([vx,y+i,vz,VINE+f]);}
    return top+1;
  }
  const t=6+(q*4|0),top=y+t-1;for(let i=0;i<t;i++)put(x,y+i,z,JLOG);
  for(let h=top-2;h<=top+1;h++){const r=h>=top?1:2;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if(!(h===top+1&&Math.abs(a)+Math.abs(c)>1)&&!(r===2&&Math.abs(a)===2&&Math.abs(c)===2&&lump(x+a,h,z+c)<0.5))put(x+a,h,z+c,JLEAF,true);}
  for(let f=0;f<4;f++){const vx=x-HD[f][0],vz=z-HD[f][1],p=hash2(vx*3+f,vz*5);if(p<0.2){const n=1+(p*10|0);hang.push([vx,y+n,vz,COCOA+f*3+(p*31|0)%3]);}else if(p<0.5)for(let i=1;i<t-3;i++)hang.push([vx,y+i,vz,VINE+f]);
    const wx=x-HD[f][0]*3,wz=z-HD[f][1]*3,m=hash2(wx*3+7,wz*5-1);if(m<0.4)for(let i=0;i<=1+(m*8|0);i++)hang.push([wx,top-1-i,wz,VINE+f]);}
  return top+1;
}
function explodeData(cx,cy,cz,r){
  const bx=Math.floor(cx),by=Math.floor(cy),bz=Math.floor(cz);
  const chunksTouched=new Set(),chain=[],removed=[];
  for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)for(let dz=-r;dz<=r;dz++){
    const d2=dx*dx+dy*dy+dz*dz;
    if(d2>r*r)continue;
    if(d2>(r-0.8)*(r-0.8)&&hash3(bx+dx,by+dy+537,bz+dz)<0.45)continue;
    const x=bx+dx,y=by+dy,z=bz+dz;
    if(y<1||y>=WH)continue;
    const b=getBlock(x,y,z);
    if(b===AIR)continue;
    if(b===BEDROCK||b===OBSIDIAN||b===ENDFRAME||b===ENDFRAMEEYE||b===ENDPORTAL||b===DEBRIS||b===NBLK||b===ECHEST||b===REIN||isTsp(b)||b===VAULT||(b===PORTAL&&DIM===2))continue;
    if(b===TNT){chain.push([x,y,z]);continue;}
    setBlockData(x,y,z,AIR);
    chunksTouched.add(ckey(x>>4,z>>4));
    removed.push([x,y,z,b]);
  }
  return {chunks:chunksTouched,chain:chain,removed:removed};
}

// --- terrain ----------------------------------------------------------------
// The land follows the way of the water. Snow on the highest mountains packs into glaciers; they creep down and melt into
// big highland lakes; from the lowest place of the rim a river runs to the sea; the sea is shallow and sandy at the shore
// and falls away to a deep floor with trenches.
const hCache=new Map(),rawHCache=new Map(),lowCache=new Map();let MEMO=60000; // so many columns are remembered; fewer on a phone
const cl01=v=>v<0?0:v>1?1:v,smooth=(a,b,v)=>{v=cl01((v-a)/(b-a));return v*v*(3-2*v);};
const COAST=0.00033; // so much the shore noise changes per block: turns it into a distance
function shoreAt(wx,wz){return fbm(wx+9137.5,wz-4451.2,3,0.00021)+noise2(wx*0.0031+3.3,wz*0.0031-8.1)*0.03+noise2(wx*0.0093-5.1,wz*0.0093+1.7)*0.009+0.015;}
const ridgeAt=(x,z)=>Math.abs(fbm(x+9191.3,z-3737.9,2,0.00042))/0.05; // the great ridge through the deep sea, where the floor is young: 0 in the rift, 1 at its foot
function seaDepth(d,x,z){ // d blocks from the coast (about): beach, shelf, two steps down (here a slope, there a cliff), canyons, deep floor, trenches and a ridge
  if(d<14)return d*0.14;
  const e=d>60?d+fbm(x-404.4,z+909.1,2,0.0045)*150*smooth(60,220,d):d; // the edge of the shelf winds
  let y=2+Math.min(1,(e-14)/200)*13;
  if(e>100){const k=smooth(-0.12,0.12,fbm(x+1234.5,z-777.1,2,0.0021)),a=95-84*k,b=130-112*k;y+=smooth(235-a,235+a,e)*32+smooth(430-b,430+b,e)*54;}
  if(d>30)y+=fbm(x+61.7,z-19.3,3,0.012)*(3+smooth(150,560,e)*13);
  if(e>170&&e<900){const t=1-Math.abs(fbm(x-2020.2,z+606.6,3,0.0024))/0.05;if(t>0)y+=Math.pow(Math.min(1,t*1.7),0.7)*32*smooth(170,300,e)*smooth(900,600,e);} // a canyon
  if(e>420){
    const n=fbm(x-3111.4,z+871.9,2,0.0005),t=1-Math.abs(n)/0.06;
    if(t>0)y+=Math.pow(t,0.8)*36*smooth(420,760,e)*(0.85+0.3*noise2(x*0.004,z*0.004)); // a trench: narrow, long, very deep
  }
  if(e>640){const a=ridgeAt(x,z);if(a<1)y+=smooth(640,860,e)*(smooth(0.26,0.12,a)*27-smooth(1,0.3,a)*(36+fbm(x+31.7,z+88.1,3,0.021)*26));}
  if(e>260){const m=fbm(x+777.7,z-1234.5,3,0.0021);if(m>0.24){const u=y-smooth(0.24,0.5,m)*(y+16)*smooth(260,420,e),q=8+noise2(x*0.03,z*0.03)*4;y=u<q&&noise2(x*0.0011+5.5,z*0.0011-2.2)>-0.1?q-(q-u)*0.06:u;}} // seamounts: most have a flat top just under the light, some are islands
  return Math.min(y,138);
}
function lowHeight(wx,wz){ // the land without its great mountains
  const k=wx*67108864+wz;let h=lowCache.get(k);if(h!==undefined)return h;
  const d=shoreAt(wx,wz)/COAST;
  if(d<0){h=SEA+1-seaDepth(-d,wx,wz);
    const e=Math.hypot(wx-Math.max(PORT.boat[0],Math.min(PORT.boat[0]+190,wx)),wz-PORT.boat[1]);if(e<38)h=Math.min(h,h+(SEA-15+noise2(wx*0.06,wz*0.06)*1.5-h)*smooth(38,20,e));} // the harbour is dug out, deep enough for a submarine, and so is its way to the open sea
  else{
    const e=fbm(wx,wz,4,0.010),roll=0.35+0.65*smooth(-0.2,0.25,fbm(wx-431.1,wz+977.3,2,0.0016)); // plains here, hills there
    h=SEA+1.3+Math.min(1,d/130)*6+Math.max(-4,e*19*roll)*Math.min(1,d/220);
    h+=smooth(-0.05,0.4,fbm(wx+537.3,wz-921.7,3,0.0011))*smooth(220,900,d)*58;   // uplands
    const g=smooth(0.02,0.3,fbm(wx+5150.5,wz-2718.2,2,0.0006))*smooth(300,900,d);
    if(g>0){const r=1-Math.min(1,Math.abs(fbm(wx-888.8,wz+4321.1,4,0.0016))*4.2);h+=r*r*g*120;} // chains of hills
    const lift=SEA+1+Math.min(3,d*0.02);if(h<lift)h=lift; // land never dips below the sea, but for the pools of the marshes
    if(h<SEA+15&&d>30){const m=smooth(0.04,0.13,fbm(wx+2222.2,wz-888.8,2,0.0045))*smooth(30,90,d)*smooth(15,9,h-SEA);if(m>0)h+=(SEA+0.9+noise2(wx*0.055+8.8,wz*0.055)*4.5-h)*m;}
  }
  if(lowCache.size>MEMO)lowCache.clear();lowCache.set(k,h);return h;
}
const MG=1300,massMemo=new Map(); // one great mountain, or none, in every square this wide
function massifAt(gx,gz){
  const k=gx+','+gz;let m=massMemo.get(k);if(m!==undefined)return m;m=null;
  if(hash2(gx*131+7,gz*173-3)<0.82)for(let n=0;n<7&&!m;n++){
    const x=gx*MG+260+hash2(gx*7+n*19,gz*9+2)*(MG-520),z=gz*MG+260+hash2(gx*5-3,gz*11+n*23)*(MG-520);
    if(shoreAt(x,z)/COAST<480)continue;
    const low=lowHeight(Math.round(x),Math.round(z)),R=380+hash2(gx*13+1,gz*17-2)*170;
    m={gx,gz,x,z,R,H:SEA+206+hash2(gx*19-4,gz*23+5)*34-low};
  }
  massMemo.set(k,m);return m;
}
function massifAdd(x,z){
  let v=0;const gx=Math.floor(x/MG),gz=Math.floor(z/MG);let w=null;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const m=massifAt(gx+a,gz+b);if(!m)continue;const D=Math.hypot(x-m.x,z-m.z);if(D>m.R*1.5)continue;
    if(w===null)w=fbm(x+211.3,z-87.9,4,0.0045);
    const q=D/m.R*(1+0.95*w*Math.min(1,D/110));if(q<1){const p=Math.pow(1-q,1.45)*m.H;if(p>v)v=p;}
  }
  return v;
}
function baseHeightAt(wx,wz){ // before water carves it
  const k=wx*67108864+wz;let h=rawHCache.get(k);if(h!==undefined)return h;
  h=lowHeight(wx,wz)+(shoreAt(wx,wz)>0?massifAdd(wx,wz):0);
  if(h>370)h=370+(h-370)*0.4;if(h<3)h=3;if(h>WH-10)h=WH-10;
  if(rawHCache.size>MEMO*1.5)rawHCache.clear();rawHCache.set(k,h);return h;
}

// --- hydrology ----------------------------------------------------------------
const RSTEP=12,RIVR=2,REACH=2450; // a river ends within REACH blocks of its lake, so only lakes RIVR squares around matter: the land never depends on where you walked first
const rivEnsured=new Set(),rivTraced=new Set(),rivSegTiles=new Map(),riCache=new Map();
const LAKES=[],lakeMemo=new Map(),courseMemo=new Map(),riverMemo=new Map(),pondMemo=new Map();
const H0=(x,z)=>baseHeightAt(Math.round(x),Math.round(z));
function nbhMin(x,z,r){let m=H0(x,z);for(let a=0;a<8;a++)m=Math.min(m,H0(x+Math.cos(a*Math.PI/4)*r,z+Math.sin(a*Math.PI/4)*r));return m;}
function lakeRadius(lk,dx,dz){ // the outline: a circle with two and three lobes
  const ang=Math.atan2(dz,dx);
  return lk.r*(1+0.24*Math.sin(ang*2+lk.ph1)+0.15*Math.sin(ang*3-lk.ph2)+0.07*Math.sin(ang*5+lk.ph1*1.7)+0.035*Math.sin(ang*11+lk.ph2));
}
function lakeContains(lk,wx,wz){const dx=wx-lk.px,dz=wz-lk.pz;return Math.hypot(dx,dz)/Math.max(2,lakeRadius(lk,dx,dz));} // 0 in the middle, 1 at the shore
function rimOf(lk,more,n=24,no=9){let lo=1e9,hi=-1e9,at=0;for(let a=0;a<n;a++){const g=a*Math.PI*2/n;if(Math.cos(g-no)>0.3&&no<9)continue;const rr=lakeRadius(lk,Math.cos(g),Math.sin(g))+more,h=H0(lk.px+Math.cos(g)*rr,lk.pz+Math.sin(g)*rr);if(h<lo){lo=h;at=g;}if(h>hi)hi=h;}return {lo,hi,at};}
function lakeAt(gx,gz){ // the big lake below a great mountain
  const m=massifAt(gx,gz);if(!m)return null;let best=null;
  const r=46+hash2(gx*3+5,gz*3-1)*36,ph1=hash2(gx*13+3,gz*17-8)*6.28,ph2=hash2(gx*19-9,gz*23+1)*6.28,t0=hash2(gx,gz*3)*6.28;
  for(let a=0;a<14;a++)for(const f of [0.62,0.78,0.95]){
    const g=t0+a*Math.PI/7,lk={gx,gz,m,px:Math.round(m.x+Math.cos(g)*m.R*f),pz:Math.round(m.z+Math.sin(g)*m.R*f),r,ph1,ph2};
    const q=rimOf(lk,5,12);if(q.lo<SEA+34||q.lo>ROCKLINE+8)continue;
    const s=(q.hi-q.lo)-Math.min(60,q.lo-SEA)*0.35;if(!best||s<best.s)best=Object.assign(lk,{s});
  }
  if(!best)return null;
  const q=rimOf(best,4,32,Math.atan2(m.z-best.pz,m.x-best.px));best.lvl=best.lv0=Math.min(Math.floor(q.lo)+6,ROCKLINE+10);best.out=q.at;best.dep=15+r*0.16;return best; // a moraine holds it back
}
const memo=(M,f)=>(gx,gz)=>{const k=gx+','+gz;let v=M.get(k);if(v===undefined){v=f(gx,gz);M.set(k,v);}return v;};
const lakeOf=memo(lakeMemo,lakeAt);
function glacierOf(lk){ // from below the summit down to the lake: [x,z,half width,height of the ice]
  const m=lk.m,dx=lk.px-m.x,dz=lk.pz-m.z,L=Math.hypot(dx,dz),n=[],ux=dx/L,uz=dz/L;let x=m.x+ux*m.R*0.1,z=m.z+uz*m.R*0.1,e=1e9;
  if(H0(x,z)<SNOWLINE-8)return n;
  for(let i=0;i<90;i++){
    const tx=lk.px-x,tz=lk.pz-z,T=Math.hypot(tx,tz)||1;if(lakeContains(lk,x,z)<1+24/lk.r)break;
    let bs=1e9,bx=tx/T,bz=tz/T;for(let a=-3;a<=3;a++){const g=Math.atan2(tz,tx)+a*0.3,cx=Math.cos(g),cz=Math.sin(g),s=H0(x+cx*10,z+cz*10)+Math.abs(a)*0.9;if(s<bs){bs=s;bx=cx;bz=cz;}}
    const k=i/Math.max(8,L/10),w=9+13*smooth(0,0.45,k)-5*smooth(0.7,1.1,k);e=Math.min(e-0.25,H0(x,z)-2+3*smooth(0.7,0,k));e=Math.min(e,e+(lk.lvl+9-e)*smooth(130,15,(lakeContains(lk,x,z)-1)*lk.r));e=Math.max(e,lk.lvl+4); // ends in a wall of ice above the water
    n.push({x,z,w,e});x+=bx*10;z+=bz*10;
  }
  return n;
}
function addSeg(s){
  const pad=(s.lk?s.lk.r*1.5:s.w)+58,x0=Math.min(s.x1,s.x2)-pad,x1=Math.max(s.x1,s.x2)+pad,z0=Math.min(s.z1,s.z2)-pad,z1=Math.max(s.z1,s.z2)+pad;
  for(let tx=Math.floor(x0/64);tx<=Math.floor(x1/64);tx++)for(let tz=Math.floor(z0/64);tz<=Math.floor(z1/64);tz++){const k=tx+','+tz,a=rivSegTiles.get(k);if(a)a.push(s);else rivSegTiles.set(k,[s]);}
}
// The way of a river, without heights: out of the lake where its rim is lowest, downhill and towards the sea. Where it comes back to itself the loop is left out.
function riverCourse(lk){
  const cx=Math.cos(lk.out),cz=Math.sin(lk.out),R0=lakeRadius(lk,cx,cz),gx=lk.m.x-lk.px,gz=lk.m.z-lk.pz,wph=hash2(lk.px,lk.pz)*6.28;
  let x=lk.px+cx*R0,z=lk.pz+cz*R0,pdx=cx,pdz=cz,reached=false,cut=0,coastK=70,lastX=x,lastZ=z,stall=0;
  const p=[{x:lk.px,z:lk.pz,w:6,dx:cx,dz:cz},{x,z,w:5,dx:cx,dz:cz}];
  for(let i=0;i<620&&cut<170;i++){
    let bs=1e9,bx=pdx,bz=pdz;const s0=shoreAt(x,z);
    for(let a=-6;a<=6;a++){
      const g=Math.atan2(pdz,pdx)+a*0.27,dx=Math.cos(g),dz=Math.sin(g),X=x+dx*RSTEP,Z=z+dz*RSTEP;
      let s=H0(X,Z)+H0(x+dx*30,z+dz*30)*0.5+hash2(X|0,Z|0)*0.9+Math.abs(a)*0.22+(shoreAt(x+dx*60,z+dz*60)-s0)/COAST/60*coastK*0.2;
      if(i<120){const t=cl01(((X-lk.px)*gx+(Z-lk.pz)*gz)/(gx*gx+gz*gz)),D=Math.hypot(X-lk.px-gx*t,Z-lk.pz-gz*t);if(D<62)s+=(62-D)*7;} // not through the glacier
      if(i<12||lakeContains(lk,X,Z)<1.5)s+=Math.max(0,1.7-lakeContains(lk,X,Z))*60;
      if(s<bs){bs=s;bx=dx;bz=dz;}
    }
    const ox=x,oz=z;x+=bx*RSTEP;z+=bz*RSTEP;pdx=bx;pdz=bz;
    if(++stall>=26){if(Math.hypot(x-lastX,z-lastZ)<130)coastK=Math.min(2500,coastK*2.3);else coastK=Math.max(70,coastK*0.7);lastX=x;lastZ=z;stall=0;} // circling in a basin: push on to the sea
    if(Math.hypot(x-lk.px,z-lk.pz)>REACH)break;
    const wv=Math.sin(i*0.13+wph)+0.5*Math.sin(i*0.055-wph*1.3),w=4+Math.min(5,i*0.022)+Math.max(0,wv)*2.2;
    for(let j=0;j<p.length-4;j++)if(Math.hypot(p[j].x-x,p[j].z-z)<w+p[j].w+5){cut+=p.length-1-j;p.length=j+1;break;}
    const q=p[p.length-1],l=Math.hypot(x-q.x,z-q.z)||1;p.push({x,z,w,dx:(x-q.x)/l,dz:(z-q.z)/l});
    if(H0(x,z)<SEA-0.5){reached=true;break;}
  }
  if(!reached){let k=p.length-1,m=1e9;for(let i=Math.min(6,k);i<p.length;i++){const h=H0(p[i].x,p[i].z);if(h<m){m=h;k=i;}}p.length=k+1;} // no way out: it ends in a lake at the lowest place it came to
  // water does not run straight: soften the corners, then let it swing from side to side, the more the flatter the land
  for(let k=0;k<4;k++){let a=p[2];for(let i=3;i<p.length-1;i++){const o=p[i],b=p[i+1],q={...o,x:(a.x+o.x*2+b.x)/4,z:(a.z+o.z*2+b.z)/4};a=o;p[i]=q;}}
  const M=p.map(q=>q);for(let i=4;i<p.length-3;i++){
    const a=M[i-1],b=M[i+1],l=Math.hypot(b.x-a.x,b.z-a.z)||1,flat=1-smooth(1,9,Math.abs(H0(b.x,b.z)-H0(a.x,a.z))),A=Math.min(1,(i-3)/6,(p.length-3-i)/5)*(3+flat*9)*(Math.sin(i*0.72+wph*3)+0.5*Math.sin(i*0.31-wph));
    p[i]={...M[i],x:M[i].x-(b.z-a.z)/l*A,z:M[i].z+(b.x-a.x)/l*A};
  }
  for(let i=2;i<p.length;i++){const l=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z)||1;p[i].dx=(p[i].x-p[i-1].x)/l;p[i].dz=(p[i].z-p[i-1].z)/l;}
  return {p,reached};
}
function courseOf(lk){
  const k=lk.gx+','+lk.gz;let c=courseMemo.get(k);if(c)return c;
  c=riverCourse(lk);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of c.p){x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);}
  c.box=[x0-150,x1+150,z0-150,z1+150];courseMemo.set(k,c);return c;
}
// Where the water at x,z (half width w) touches this river or its lakes: the point on it and how high it is there, or null.
function touchRiver(r,x,z,w){
  const b=r.box;if(x<b[0]||x>b[1]||z<b[2]||z>b[3])return null;let best=null,bd=1e9;
  for(const s of r.segs){
    if(s.gl)continue;let d,px,pz,e;
    if(s.lk){const dx=x-s.lk.px,dz=z-s.lk.pz,D=Math.hypot(dx,dz)||1,R=lakeRadius(s.lk,dx,dz);d=D-R;const k=Math.min(1,R*0.85/D);px=s.lk.px+dx*k;pz=s.lk.pz+dz*k;e=s.e1;}
    else{const ax=s.x2-s.x1,az=s.z2-s.z1,t=cl01(((x-s.x1)*ax+(z-s.z1)*az)/(ax*ax+az*az||1)),cx=s.x1+ax*t,cz=s.z1+az*t,D=Math.hypot(x-cx,z-cz)||1,k=Math.min(1,s.w*0.7/D);d=D-s.w;px=cx+(x-cx)*k;pz=cz+(z-cz)*k;e=Math.floor(s.e1+(s.e2-s.e1)*t);}
    if(d<w+4&&d<bd){bd=d;best={x:px,z:pz,e};}
  }
  return best;
}
// A river with its heights. Higher lakes run into the rivers of lower ones. null: another river passes through this lake's place.
function riverOf(lk){
  const k=lk.gx+','+lk.gz;if(riverMemo.has(k))return riverMemo.get(k);
  const c=courseOf(lk),b=c.box,low=[],lower=m=>m.lv0!==lk.lv0?m.lv0<lk.lv0:m.gx!==lk.gx?m.gx<lk.gx:m.gz<lk.gz;
  for(let gx=Math.floor(b[0]/MG)-RIVR;gx<=Math.floor(b[1]/MG)+RIVR;gx++)for(let gz=Math.floor(b[2]/MG)-RIVR;gz<=Math.floor(b[3]/MG)+RIVR;gz++){
    const m=lakeOf(gx,gz);if(!m||m===lk||!lower(m))continue;const q=courseOf(m).box;if(q[0]>b[1]||q[1]<b[0]||q[2]>b[3]||q[3]<b[2])continue;const r=riverOf(m);if(r)low.push(r);
  }
  const touch=(x,z,w)=>{let t=null;for(const m of low){const q=touchRiver(m,x,z,w);if(q&&(!t||q.e<t.e))t=q;}return t;};
  let r=null,clear=true;const last=c.p[c.p.length-1],shut=!c.reached&&Math.hypot(last.x-lk.px,last.z-lk.pz)<lk.r*1.6+110; // it only came back to where it began: then the lake has no way outfor(let a=0;a<20&&clear;a++){const A=a*Math.PI/10,R=lakeRadius(lk,Math.cos(A),Math.sin(A));if(touch(lk.px+Math.cos(A)*R,lk.pz+Math.sin(A)*R,12))clear=false;}
  if(clear){
    const nodes=[];let e=lk.lvl,end=c.reached?SEA:null,o=c.p[1],slope=0;
    for(let i=2;i<c.p.length;i++){
      const q=c.p[i],t=touch(q.x,q.z,q.w);let ne=Math.max(SEA,Math.min(e,Math.floor(nbhMin(q.x,q.z,q.w+4))-1));
      if(ne===e&&(slope+=0.22)>=1&&e>SEA){ne=e-1;slope=0;} // water always goes down a little
      nodes.push({x1:o.x,z1:o.z,x2:q.x,z2:q.z,e1:e,e2:ne,w:q.w,dx:q.dx,dz:q.dz});e=ne;o=q;
      if(t){const dx=t.x-q.x,dz=t.z-q.z,l=Math.hypot(dx,dz);if(l>1)nodes.push({x1:q.x,z1:q.z,x2:t.x,z2:t.z,e1:e,e2:t.e,w:q.w,dx:dx/l,dz:dz/l});end=t.e;for(const n of nodes){n.e1=Math.max(n.e1,end);n.e2=Math.max(n.e2,end);}break;}
    }
    if(shut&&end===null)nodes.length=0;
    if(nodes.length){if(end!==null)nodes[nodes.length-1].e2=end;for(let i=nodes.length-1;i>=0;i--){const n=nodes[i];if(n.e1>n.e2+5)n.e1=n.e2+5;if(i>0&&nodes[i-1].e2>n.e1)nodes[i-1].e2=n.e1;}} // no fall higher than five blocks: a gorge instead
    if(nodes.length&&nodes[0].e1<lk.lvl)lk.lvl=nodes[0].e1;
    const pool=l=>({x1:l.px,z1:l.pz,x2:l.px,z2:l.pz,e1:l.lvl,e2:l.lvl,w:l.r,lake:true,lk:l}),segs=[pool(lk),...(nodes.length?[{x1:lk.px+Math.cos(lk.out)*lk.r*0.5,z1:lk.pz+Math.sin(lk.out)*lk.r*0.5,x2:c.p[1].x,z2:c.p[1].z,e1:lk.lvl,e2:lk.lvl,w:5,dx:Math.cos(lk.out),dz:Math.sin(lk.out)}]:[]),...nodes];
    if(end===null&&nodes.length){const n=nodes[nodes.length-1];segs.push(pool({px:Math.round(n.x2),pz:Math.round(n.z2),lvl:n.e2,r:26+hash2(lk.gx*23+5,lk.gz*29-7)*16,ph1:lk.ph2,ph2:lk.ph1,dep:8,end:true}));}
    const G=glacierOf(lk);for(let i=1;i<G.length;i++){const a=G[i-1],q=G[i];segs.push({x1:a.x,z1:a.z,x2:q.x,z2:q.z,e1:a.e,e2:q.e,w:a.w,w2:q.w,gl:true,k:i/G.length});}
    if(G.length){const q=G[G.length-1],dx=lk.px-q.x,dz=lk.pz-q.z,D=Math.hypot(dx,dz),R=lakeRadius(lk,-dx,-dz)*0.9;let px=q.x,pz=q.z,E=Math.min(Math.floor(q.e)-3,lk.lvl+3); // melt water runs from the foot of the ice into the lake
      const S=3,tx=lk.px-dx/D*R,tz=lk.pz-dz/D*R,ax=q.x,az=q.z;for(let i=1;i<=S;i++){const f=i/S,bend=Math.sin(f*3.14)*7,x=ax+(tx-ax)*f-dz/D*bend,z=az+(tz-az)*f+dx/D*bend,e2=Math.max(lk.lvl,Math.min(E,Math.round(E+(lk.lvl-E)*f)));segs.push({x1:px,z1:pz,x2:x,z2:z,e1:E,e2,w:2.6,dx:dx/D,dz:dz/D,melt:true});px=x;pz=z;E=e2;}}
    lk.ice=G.length;if(G.length)lk.toe=G[G.length-1];r={lk,segs,box:b,end};
  }
  riverMemo.set(k,r);return r;
}
function resetHydrology(){for(const m of [rivEnsured,rivTraced,rivSegTiles,lakeMemo,courseMemo,riverMemo,pondMemo,massMemo,riCache,hCache,rawHCache,lowCache])m.clear();LAKES.length=0;}
function ensureRivers(wx,wz){
  const gx=Math.floor(wx/MG),gz=Math.floor(wz/MG),k=gx+','+gz;if(rivEnsured.has(k))return;rivEnsured.add(k);
  for(let a=gx-RIVR;a<=gx+RIVR;a++)for(let b=gz-RIVR;b<=gz+RIVR;b++){
    const t=a+','+b;if(rivTraced.has(t))continue;rivTraced.add(t);
    const lk=lakeOf(a,b),r=lk&&riverOf(lk);if(r){for(const s of r.segs)addSeg(s);LAKES.push(lk);}
  }
}
const PG=560; // small lakes without a way out: rain and snow fill them, the sun dries them
const pondOf=memo(pondMemo,(gx,gz)=>{
  if(hash2(gx*37+11,gz*41-5)>0.42)return null;
  for(let n=0;n<4;n++){
    const p={px:Math.round(gx*PG+100+hash2(gx*3+n*7,gz*5)*(PG-200)),pz:Math.round(gz*PG+100+hash2(gx*7,gz*3+n*11)*(PG-200)),r:8+hash2(gx*5,gz*7)*13,ph1:hash2(gx,gz+3)*6.28,ph2:hash2(gx+5,gz)*6.28,dep:4+hash2(gx+1,gz)*5,pond:true};
    if(H0(p.px,p.pz)<SEA+7)continue;const q=rimOf(p,4,16);if(q.lo<SEA+6||q.hi-q.lo>11)continue;
    let ok=true;for(let a=0;a<9&&ok;a++){const w=waterAt(Math.round(p.px+(a%3-1)*(p.r+16)),Math.round(p.pz+((a/3|0)-1)*(p.r+16)),true);if(w&&(w.ed<34||w.gt))ok=false;}
    if(ok){p.lvl=Math.floor(q.lo)-1;return p;}
  }
  return null;
});
const wall=x=>x*0.42+x*x*0.026; // how far the sides of a valley rise, x blocks from the water
function waterAt(wx,wz,big){ // rivers, lakes and glaciers near a column; big: without the small lakes
  ensureRivers(wx,wz);
  const segs=rivSegTiles.get(Math.floor(wx/64)+','+Math.floor(wz/64)),P=big?null:pondOf(Math.floor(wx/PG),Math.floor(wz/PG));
  if(!segs&&!P)return null;
  let o=null,ed=1e9,cap=1e9,low=-1,gs=-1,gt=0,smax=-1,gk=0;
  const pool=(lk,s)=>{
    const dx=wx-lk.px,dz=wz-lk.pz,D=Math.hypot(dx,dz);if(D>lk.r*1.5+58)return;const R=Math.max(2,lakeRadius(lk,dx,dz)),e=D-R,surf=lk.lvl;
    if(e>0){cap=Math.min(cap,surf+1.4+wall(e));if(e<26&&!lk.pond)low=Math.max(low,surf+1.6-Math.max(0,e-8)*0.75);}
    if(e<2&&surf>smax)smax=surf;
    if(e<ed){ed=e;o={surf,w:lk.r,rel:D/R,ed:e,lake:true,pond:!!lk.pond,dep:lk.dep,toe:lk.toe};}
  };
  if(P)pool(P);
  if(segs)for(const s of segs){
    if(s.lk){pool(s.lk,s);continue;}
    const ax=s.x2-s.x1,az=s.z2-s.z1,t=cl01(((wx-s.x1)*ax+(wz-s.z1)*az)/(ax*ax+az*az||1)),D=Math.hypot(wx-s.x1-ax*t,wz-s.z1-az*t);
    if(s.gl){
      const w=s.w+(s.w2-s.w)*t,e=D-w,su=s.e1+(s.e2-s.e1)*t;if(e>56)continue;
      if(e<0){const q=D/w,T=(1-q*q)*(5+w*0.5)+1;if(T>gt){gt=T;gs=su+(1-q*q)*1.6;gk=s.k;}}else cap=Math.min(cap,su+1+wall(e)*1.5);
      continue;
    }
    const e=D-s.w,surf=Math.floor(s.e1+(s.e2-s.e1)*t);if(e>56)continue;
    if(e>0)cap=Math.min(cap,surf+1.2+wall(e));if(e<2)smax=Math.max(smax,Math.floor(s.e1+(s.e2-s.e1)*t+Math.abs(s.e1-s.e2)/Math.sqrt(ax*ax+az*az||1)*1.3));
    if(e<ed){ed=e;o={surf,w:s.w,rel:D/s.w,ed:e,lake:false,fdx:s.dx,fdz:s.dz,melt:!!s.melt};}
  }
  if(!o&&!gt&&cap>1e8)return null;
  if(gt>5&&gk>0.3&&Math.abs(noise2(wx*0.075+31.7,wz*0.075-12.9))<0.05){const c=Math.min(4,gt*0.4);gs-=c;gt-=c;} // crevasses
  if(!o)o={surf:-1,w:1,rel:9,ed:99,lake:false};if(gt&&o.ed>=0)o.rel=Math.max(o.rel,9);
  o.cap=cap;o.low=low;o.gs=gs;o.gt=o.ed>=0?gt:0;o.gk=gk;o.smax=smax;return o;
}
function riverInfo(wx,wz){
  const k=wx*67108864+wz;let c=riCache.get(k);if(c!==undefined)return c;
  c=waterAt(wx,wz,false);if(riCache.size>MEMO)riCache.clear();riCache.set(k,c);return c;
}
function heightAt(wx,wz){ // where one stands: the ground, the bed under water, or the ice of a glacier
  const k=wx*67108864+wz;let h=hCache.get(k);if(h!==undefined)return h;
  h=baseHeightAt(wx,wz);const r=riverInfo(wx,wz);
  if(r){
    if(r.ed>=0&&r.low>h)h=r.low;
    if(h>r.cap)h=r.cap;
    if(r.ed<0){const t=r.rel,bed=r.surf-1.1-(1-t*t)*(r.lake?r.dep:r.melt?0.6:0.8+r.w*0.28);if(h>bed)h=bed;}
    else if(r.gt)h=r.gs;
    else if(r.ed<3&&r.smax>SEA&&r.smax>=h&&r.smax-h<9)h=r.smax+1; // a low bank keeps the water in
  }
  h=Math.floor(h);if(h<2)h=2;if(h>WH-6)h=WH-6;
  if(hCache.size>MEMO)hCache.clear();hCache.set(k,h);return h;
}
// Ice caps: whole islands of ice in the coldest seas, with cliffs, ridges and cracks, reaching far down, and icebergs that broke off around them.
function iceCapAt(x,z,h){ // [top, bottom] of the ice, or null; h: the sea floor
  if(h>SEA-6)return null;const c=fbm(x-6161.6,z+2727.2,2,0.00055)-0.1;if(c<-0.06)return null;
  const cold=-0.19-fbm(x-3333.7,z+7777.3,3,0.0017);if(cold<-0.04)return null;
  const k=Math.min(c/0.085,cold/0.05,(SEA-6-h)/10)+noise2(x*0.018+5.1,z*0.018-8.8)*0.22+noise2(x*0.07-3.3,z*0.07+6.1)*0.07;let up;
  if(k>0){ // the cap: a cliff at the edge, higher towards the middle
    up=4+16*smooth(0,1.3,k)+fbm(x+91.1,z-47.7,3,0.013)*(6+10*smooth(0.1,0.9,k))+3*Math.max(0,1-Math.abs(noise2(x*0.021-9.1,z*0.021+3.7))/0.12);
    const e=Math.abs(noise2(x*0.026+77.7,z*0.026-33.3));if(e<0.035)up-=(1-e/0.035)*(5+up*0.45); // a crack
    if(up<2)up=2;
  }else{ // bergs, the fewer the farther out
    const g=noise2(x*0.034-21.7,z*0.034+44.4)+k*0.42-0.36;if(k<-0.75||g<=0)return null;up=2+Math.min(12,g*46)+noise2(x*0.11,z*0.11)*2;if(up<1)up=1;
  }
  return [SEA+Math.floor(up),Math.max(h+1,SEA-Math.floor(3+up*1.35))];
}
// What a column looks like from above: h ground, w surface of the water (or -1), t block on the ground, ice: frozen on top, gl blocks of glacier, cap: top and bottom of an ice cap that swims there
function topAt(x,z){
  const h=heightAt(x,z),r=riverInfo(x,z),inR=!!(r&&r.rel<1),bio=biomeAt(x,z),tun=bio===B_TUNDRA,gl=r&&r.gt&&!inR?Math.max(1,Math.floor(r.gt)):0;
  let w=inR?Math.max(SEA,r.surf):SEA;if(inR&&w>SEA&&baseHeightAt(x,z)<SEA-2)w=SEA;if(h>=w)w=-1;
  const swamp=h<=SEA+7&&h>=SEA-6&&!inR&&wetland(x,z,bio),beach=h<=SEA+1||inR,desert=bio===B_DESERT&&h>SEA+1&&h<ROCKLINE-6;
  const n=noise2(x*0.03+17.1,z*0.03-4.4)*11+(hash2(x*3-5,z*7+1)-0.5)*5;let t;
  if(gl)t=r.gk<0.5&&n>-4||n>6?SNOW:ICE;
  else if(!beach&&h+n>=SNOWLINE)t=SNOW;else if(!beach&&h+n*0.6>=ROCKLINE)t=STONE;
  else if(inR)t=r.lake&&r.dep>9&&r.rel<0.7?GRAVEL:r.surf>ROCKLINE-40&&n>0?GRAVEL:SAND;
  else if(h<SEA-14)t=h<SEA-68?(n>3?GRAVEL:DSLA):h<SEA-34?(n>5?STONE:n>-7?GRAVEL:SAND):n>4?GRAVEL:SAND; // the light sand ends where it gets deep
  else if(tun&&h>SEA)t=SNOW;else if(swamp&&h<=SEA+1)t=h<SEA?DIRT:GRASS;
  else if(beach||desert)t=SAND;else t=bio===B_SAVANNA?DRYGRASS:GRASS;
  let ice=false,cap=null;if(w>0){const cold=tun||w>ROCKLINE-14||!!r&&!!r.toe&&Math.hypot(x-r.toe.x,z-r.toe.z)<84+n*2; // water that moves stays open, ice only holds on to the banks
    if(!inR&&tun)cap=iceCapAt(x,z,h);
    ice=cold&&(!inR?false:r.pond?true:!r.melt&&(r.toe&&r.lake&&Math.hypot(x-r.toe.x,z-r.toe.z)<62&&noise2(x*0.13+4.4,z*0.13)>0.27||r.ed>(r.lake?-3.2:-1.7)+n*0.16));}
  return {h,w,t,ice,gl,bio,r,inR,swamp,beach,desert,tun,cap};
}

// --- chunk storage & generation ---------------------------------------------
let DIM=0; // 0 overworld, 1 nether, 2 end
const DIMCHUNKS=[new Map(),new Map(),new Map()];
let chunks=DIMCHUNKS[0];
const ckey=(cx,cz)=>cx+','+cz;
function getChunk(cx,cz){
  const k=ckey(cx,cz);
  let c=chunks.get(k);
  if(!c){
    const gen=DIM===0?genChunk:DIM===1?genNether:genEnd;
    c={cx,cz,b:gen(cx,cz),mesh:null,wmesh:null,built:false,modified:false};
    chunks.set(k,c);
    if(onChunkGen)onChunkGen(c);
  }
  return c;
}

// what grows wild since round eleven: sugar cane at the water, patches of pumpkins, melons and berries, mushrooms
function wildAt(x,z,h,bio,st,swamp){ // [block, how high] or null; only from the seed, never near the first houses
  if(h>=ROCKLINE-12)return null;
  if(h===SEA&&bio!==B_TUNDRA&&(st===SAND||st===GRASS||st===DIRT||st===DRYGRASS)&&noise2(x*0.06+91.3,z*0.06-17.9)>0.12&&hash2(x*11+5,z*11-9)<0.5)
    return HD.some(([a,b])=>heightAt(x+a,z+b)<SEA)?[CANE,1+(hash2(x*13-1,z*13+7)*3|0)]:null;
  if(h<=SEA+1&&!swamp)return null;
  if(st!==GRASS&&st!==DRYGRASS&&st!==SNOW)return null;
  const q=hash2(x*17+3,z*17-11);
  if(q<0.004&&(swamp||bio===B_FOREST))return [hash2(x*3-7,z*3+1)<0.5?MUSHR:MUSHB,1];
  if(bio===B_FOREST&&q<0.4&&!swamp&&noise2(x*0.045-51.7,z*0.045+23.1)>0.16&&jungle(x,z,bio))return [BAMB,4+(q*20|0)];
  if(bio===B_MEADOW&&q<0.3&&!swamp&&cherry(x,z,bio)&&noise2(x*0.09+7,z*0.09-31)>-0.05)return [PETAL,1];
  const X=Math.floor(x/48),Z=Math.floor(z/48);if(hash2(X*31+9,Z*37-5)>(st===SNOW||st===DRYGRASS||swamp?0.34:0.16))return null;
  const cx=X*48+8+hash2(X*7+1,Z*3)*32,cz=Z*48+8+hash2(X*5,Z*11+2)*32,d=Math.hypot(x-cx,z-cz);if(d>5.5||q>0.3-d*0.03)return null;
  return st===SNOW?[BUSH+(q*40&1)+2,1]:st===DRYGRASS||swamp?[MELON,1]:hash2(X*13,Z*17)<0.3?[BUSH+3,1]:[PUMPKIN,1];
}
// --- under the sea -------------------------------------------------------------
// What the sea floor is made of and what lives on it. Zones: 1 coral reef (warm, in the light), 2 kelp forest (cool), 3 sand and sea grass,
// 4 the slope where the light ends, 5 the deep floor, 6 gardens of glowing coral, 7 the young rock of the ridge.
const warmAt=(x,z)=>fbm(x-3333.7,z+7777.3,3,0.0017);
function seaZone(x,z,h){
  const dep=SEA-h;
  if(dep<36){
    const t=warmAt(x,z);
    if(t>0.02&&dep>3&&dep<27&&noise2(x*0.013+3.1,z*0.013-7.7)+t>-0.1)return 1;
    if(t<=0.02&&t>-0.17&&dep>6&&noise2(x*0.016-13.3,z*0.016+4.9)>-0.12)return 2;
    return dep<27?3:4;
  }
  if(dep<70)return 4;
  if(ridgeAt(x,z)<0.95&&shoreAt(x,z)/COAST<-700)return 7;
  return fbm(x+505.5,z+303.3,2,0.0065)>0.13?6:5;
}
function seaFloor(x,z,h){ // [top, what lies under it, zone]
  const q=seaZone(x,z,h),n=noise2(x*0.05+7.7,z*0.05-3.3)+(hash2(x*5+3,z*5-7)-0.5)*0.5,steep=Math.max(Math.abs(heightAt(x+1,z)-h),Math.abs(heightAt(x,z+1)-h),Math.abs(heightAt(x-1,z)-h),Math.abs(heightAt(x,z-1)-h));
  if(q===7){const a=ridgeAt(x,z);return a<0.09&&n>0.02?[MAGMA,MAGMA,7]:steep>2||n>0.25?[BASALT,BASALT,7]:n<-0.42&&a<0.2?[SULF,SBAS,7]:[SBAS,SBAS,7];}
  if(steep>2)return SEA-h>66?[DSLA,DSLA,q]:[STONE,STONE,q];
  if(q===1)return n>0.45?[STONE,STONE,1]:[SAND,SAND,1];
  if(q===2)return n>0.3?[STONE,STONE,2]:n>-0.05?[GRAVEL,GRAVEL,2]:[SAND,SAND,2];
  if(q===3)return SEA-h>12&&n>0.4?[GRAVEL,GRAVEL,3]:[SAND,SAND,3];
  if(q===4)return n>0.4?[STONE,STONE,4]:n>0?[GRAVEL,GRAVEL,4]:[SAND,SAND,4];
  return n>0.55?[DSLA,DSLA,q]:n>0.42?[GRAVEL,DSLA,q]:[OOZE,OOZE,q];
}
// Big rocks: arches a submarine fits through, stacks, tables, hollow domes and heaps of boulders. One place in every square this wide, or none.
const SQ=104,SROCKS=new Map();
function seaRockAt(rx,rz){
  const k=rx+','+rz;let d=SROCKS.get(k);if(d!==undefined)return d;d=null;
  const X=rx*SQ+30+((hash2(rx*43+5,rz*61-9)*(SQ-60))|0),Z=rz*SQ+30+((hash2(rx*67-3,rz*47+11)*(SQ-60))|0),H=heightAt(X,Z),dep=SEA-H,R=n=>hash2(X*3+n*17,Z*5-n*29),r=riverInfo(X,Z);
  if(dep>24&&R(1)<0.8&&!(r&&r.rel<1.5)&&!seaPlaces(X,Z,56).length){
    d={x:X,z:Z,y:H,b:new Map(),k:0};const put=planPut(d),q=R(2),ridge=seaZone(X,Z,H)===7,M=ridge?BASALT:dep>66?DSLA:STONE,M2=ridge?SBAS:dep>66?SBAS:M,seen=new Set();
    const set=(x,y,z)=>{if(y>SEA-5)return;const i=(x-X+99)+(z-Z+99)*200+y*40000;if(seen.has(i))return;seen.add(i);put(x,y,z,hash3(x>>1,y>>1,z>>1)<0.3?M2:M);};
    const ball=(x,y,z,r)=>{for(let a=-Math.ceil(r);a<=r+1;a++)for(let c=-Math.ceil(r);c<=r+1;c++)for(let h=-Math.ceil(r);h<=r+1;h++){const X1=Math.round(x)+a,Y1=Math.round(y)+h,Z1=Math.round(z)+c;if(Math.hypot(X1-x,Y1-y,Z1-z)<r+(hash3(X1>>1,Y1>>1,Z1>>1)-0.5)*1.4)set(X1,Y1,Z1);}};
    const pillar=(x,z,r,h,cap)=>{const y0=heightAt(Math.round(x),Math.round(z))-2;for(let i=0;i<=h;i++){const f=i/h,w=r*(1.25-0.55*Math.sqrt(f))+noise2(i*0.23+x,z*0.7)*0.9+(cap?Math.max(0,i-h+3)*cap*0.4:0);for(let a=-Math.ceil(w);a<=w+1;a++)for(let c=-Math.ceil(w);c<=w+1;c++){const X1=Math.round(x)+a,Z1=Math.round(z)+c;if(Math.hypot(X1-x,Z1-z)<w+(hash3(X1>>1,i>>1,Z1>>1)-0.5)*0.9)set(X1,y0+i,Z1);}}};
    const room=Math.min(dep-8,62);
    if(q<0.3){ // an arch
      d.k=1;const g=R(3)*3.14,S=12+R(4)*7,h=Math.min(room,15+R(5)*13),w=3+R(6)*1.8,cx=Math.cos(g),cz=Math.sin(g),y0=Math.min(heightAt(Math.round(X+cx*S),Math.round(Z+cz*S)),heightAt(Math.round(X-cx*S),Math.round(Z-cz*S)),H)-1;
      for(let i=0;i<=36;i++){const t=i/36*Math.PI,bend=Math.sin(t)*3*(R(7)-0.5);ball(X+cx*Math.cos(t)*S-cz*bend,y0+Math.sin(t)*h,Z+cz*Math.cos(t)*S+cx*bend,w*(1.15-0.35*Math.sin(t)));}
    }else if(q<0.58){d.k=2;const n=3+(R(3)*5|0);for(let i=0;i<n;i++){const g=i*2.4+R(8),e=i?7+i*2.6:0;pillar(X+Math.cos(g)*e,Z+Math.sin(g)*e,2+R(10+i)*2.6,Math.max(5,Math.min(room,(i?7:16)+R(20+i)*(i?20:28))),0);}} // stacks
    else if(q<0.72){d.k=3;pillar(X,Z,3.2+R(3)*1.5,Math.max(7,Math.min(room,9+R(4)*13)),5+R(5)*4);} // a table
    else if(q<0.86){ // a hollow dome with holes, something glows in it
      d.k=4;const w=9+R(3)*4;for(let a=-14;a<=14;a++)for(let c=-14;c<=14;c++)for(let h=-3;h<=14;h++){const e=Math.hypot(a,h*1.25,c);if(e<w&&e>w-2.6&&!(noise2((X+a)*0.16+h*0.21,(Z+c)*0.16-h*0.17)>0.2&&h>-1))set(X+a,H+h,Z+c);}
    }else{d.k=5;const n=8+(R(3)*9|0);for(let i=0;i<n;i++){const g=R(30+i)*6.28,e=R(50+i)*19,x=X+Math.cos(g)*e,z=Z+Math.sin(g)*e;ball(x,heightAt(Math.round(x),Math.round(z))+0.6,z,1.2+R(70+i)*2.6);}}
  }
  SROCKS.set(k,d);return d;
}
function seaLife(b,bx,bz,SZ){ // rocks first, then coral, kelp and what glows. Everything only takes the place of water
  const soft=(x,y,z,t)=>{const a=x-bx,c=z-bz;if(a<0||a>15||c<0||c>15||y<2||y>SEA-1)return;const i=a+c*16+y*256;if(b[i]===WATER||isWet(b[i]))b[i]=t;};
  const plant=(x,y,z,t)=>{const a=x-bx,c=z-bz;if(a<0||a>15||c<0||c>15||y<2||y>SEA-1)return;const i=a+c*16+y*256;if(b[i]===WATER&&b[i-256]!==WATER&&!isWet(b[i-256]))b[i]=t;};
  const cx=bx>>4,cz=bz>>4,d=seaRockAt(Math.floor(bx/SQ),Math.floor(bz/SQ)),l=d&&d.b.get(ckey(cx,cz));
  if(l)for(let i=0;i<l.length;i+=2)if(b[l[i]]===WATER||isWet(b[l[i]]))b[l[i]]=l[i+1];
  // ---- coral ----
  const reef=(x,z,need)=>{const h=heightAt(x,z),r=riverInfo(x,z);return SEA-h<need||SEA-h>26||(r&&r.rel<1)||seaZone(x,z,h)!==1?0:h;};
  for(let gx=Math.floor((bx-9)/27);gx<=Math.floor((bx+25)/27);gx++)for(let gz=Math.floor((bz-9)/27);gz<=Math.floor((bz+25)/27);gz++){ // great heads of old coral with a way through
    if(hash2(gx*37+1,gz*53-5)>0.62)continue;const x=gx*27+9+(hash2(gx*7+3,gz*3)*9|0),z=gz*27+9+(hash2(gx*5,gz*11-1)*9|0),h=reef(x,z,9);if(!h)continue;
    const w=4.5+hash2(x,z*3)*3.5,H=Math.min(SEA-3-h,5+hash2(x*3,z)*12),g=hash2(x*5,z*7)*3.14,c0=Math.cos(g),s0=Math.sin(g),hole=1.5+hash2(x+9,z)*0.8;
    for(let a=-9;a<=9;a++)for(let c=-9;c<=9;c++){const X=x+a,Z=z+c;if(X<bx||X>bx+15||Z<bz||Z>bz+15)continue;
      for(let y=-2;y<=H;y++){const e=Math.hypot(a/w,c/w,Math.max(0,y)/H)+noise2(X*0.21+y*0.13,Z*0.21-y*0.17)*0.28;if(e>1||Math.hypot(a*c0+c*s0,y-2.2)<hole)continue;
        const k=noise2(X*0.11+5,Z*0.11+y*0.13);soft(X,h+y,Z,e>0.72?CORAL+((k*4+hash3(X>>1,y>>1,Z>>1)*2.2+7|0)%5):STONE);}}
  }
  for(let gx=Math.floor((bx-4)/5);gx<=Math.floor((bx+19)/5);gx++)for(let gz=Math.floor((bz-4)/5);gz<=Math.floor((bz+19)/5);gz++){ // small ones: heads, tables, antlers, pillars
    const o=hash2(gx*31+7,gz*29-11);if(o>0.66)continue;const x=gx*5+(hash2(gx*3+1,gz*7)*5|0),z=gz*5+(hash2(gx*11,gz*5+2)*5|0),h=reef(x,z,4);if(!h)continue;
    const Q=n=>hash2(x*7+n*13,z*3-n*5),t=CORAL+((noise2(x*0.03+9,z*0.03)*3+Q(1)*3.4+8|0)%5),fan=COFAN+(t-CORAL),top=SEA-2-h,tip=(X,y,Z)=>{if(hash2(X*3+y,Z*7)<0.55)plant(X,h+y,Z,fan);};
    if(o<0.2){const r=1+Q(2)*1.4;for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let y=3;y>=0;y--)if(Math.hypot(a,y-0.3,c)<r+0.2){soft(x+a,h+y,z+c,t);}for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let y=1;y<4;y++)tip(x+a,y,z+c);}
    else if(o<0.36){const n=Math.min(top,2+(Q(2)*3|0)),r=1.6+Q(3)*1.7;for(let y=1;y<n;y++)soft(x,h+y,z,t);for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++)if(Math.hypot(a,c)<r){soft(x+a,h+n,z+c,t);tip(x+a,n+1,z+c);}}
    else if(o<0.54){for(let y=1;y<=Math.min(top,2);y++)soft(x,h+y,z,t);for(let i=0;i<5;i++){const D=HD[i&3],n=1+(Q(5+i)*3|0),e=i>3?0:1;for(let y=0;y<n;y++)soft(x+D[0]*(e+(y>1?1:0)),h+Math.min(top,1+e+y),z+D[1]*(e+(y>1?1:0)),t);tip(x+D[0]*(e+(n>2?1:0)),1+e+n,z+D[1]*(e+(n>2?1:0)));}}
    else{const n=Math.min(top,2+(Q(2)*5|0));for(let y=1;y<=n;y++){soft(x,h+y,z,t);if(y>1&&Q(y+9)<0.4){const D=HD[Q(y+20)*4|0];soft(x+D[0],h+y,z+D[1],t);}}tip(x,n+1,z);}
  }
  // ---- trees of deep coral with glowing tips ----
  for(let gx=Math.floor((bx-6)/9);gx<=Math.floor((bx+21)/9);gx++)for(let gz=Math.floor((bz-6)/9);gz<=Math.floor((bz+21)/9);gz++){
    if(hash2(gx*41+3,gz*23-7)>0.5)continue;const x=gx*9+(hash2(gx*3+5,gz*7)*9|0),z=gz*9+(hash2(gx*13,gz*5+1)*9|0),h=heightAt(x,z);if(SEA-h<70||seaZone(x,z,h)!==6)continue;
    const Q=n=>hash2(x*7+n*13,z*3-n*5),n=3+(Q(1)*6|0),tip=noise2(x*0.02+3,z*0.02)+Q(2)*0.4>0.2?GTIPP:GTIP;for(let y=1;y<=n;y++)soft(x,h+y,z,CTRUNK);soft(x,h+n+1,z,tip);
    for(let i=0;i<3+(n>>1);i++){const g=i*2.4+Q(3)*6,y0=2+(Q(6+i)*(n-1)|0),L=1+(Q(12+i)*3|0);let X=x,Z=z,y=y0;for(let j=1;j<=L;j++){X=x+Math.round(Math.cos(g)*j);Z=z+Math.round(Math.sin(g)*j);y=y0+(j>>1);soft(X,h+y,Z,CTRUNK);}soft(X,h+y+1,Z,tip);}
  }
  // ---- what covers the ground, column by column ----
  for(let c=0;c<16;c++)for(let a=0;a<16;a++){
    const q=SZ[a+c*16];if(!q)continue;const x=bx+a,z=bz+c,h=heightAt(x,z),r=hash2(x*7-3,z*7+13),v=hash2(x*3+11,z*13-5),n=noise2(x*0.08+1.3,z*0.08-9.1);let y=h+1,i=a+c*16+y*256;
    while(y<SEA-3&&b[i]!==WATER&&y<h+66){y++;i+=256;} // on top of a rock
    if(b[i]!==WATER||b[i-256]===WATER||isWet(b[i-256]))y=0;
    if(y){let t=0;
      if(q===1)t=r<0.09?COFAN+((noise2(x*0.05,z*0.05)*3+v*2+8|0)%5):r<0.1?ANEM:r<0.17&&n>0.1?SEAG:0;
      else if(q===2){
        if(n>-0.15&&r<0.11&&y<h+3){const top=Math.min(SEA-1,Math.max(y+3,SEA-1-(v*v*9|0)),y+30);for(let k=y;k<=top;k++){const j=a+c*16+k*256;if(b[j]!==WATER)break;b[j]=k===top||b[j+256]!==WATER?KELPT:KELP;}continue;}
        t=r<0.2?SEAG:r<0.206?ANEM:0;
      }else if(q===4)t=r<0.022?WHIP:r<0.034?COFAN+(v*5|0):r<0.04?ANEM:r<0.04+(SEA-h-36)*0.0003?GLOWC:0;
      else if(q===5)t=r<0.004?WHIP:r<0.008?GLOWC:r<0.0095?GLOWD:r<0.011?ANEM:0;
      else if(q===6)t=r<0.075+n*0.05?(n+v*0.5>0.25?GLOWD:GLOWC):r<0.1?WHIP:r<0.108?ANEM:0;
      else if(q===7)t=n>0.12&&r<0.13&&b[i-256]!==MAGMA?TUBEW:r<0.006?GLOWC:0;
      if(t)b[a+c*16+y*256]=t;
    }
    for(let k=3;k<h-3;k++){const j=a+c*16+k*256;if(b[j]===WATER&&b[j-256]!==WATER&&!isWet(b[j-256])&&hash3(x*3,k,z*5)<0.05)b[j]=hash2(x>>4,z>>4)<0.5?GLOWC:GLOWD;} // the floors of caves
  }
}
function roomsNear(cx,cz){ // something was built here or right beside: then the caves of the sea keep away, or its rooms would stand open to the water
  for(const [a,c] of [[0,0],...HD]){const X=cx+a,Z=cz+c,x=X*CH,z=Z*CH,k=ckey(X,Z);
    for(const pl of [geodeAt(Math.floor(x/GR),Math.floor(z/GR)),ancAt(Math.floor(x/CITR),Math.floor(z/CITR)),trialAt(Math.floor(x/TLR),Math.floor(z/TLR)),dungeonAt(Math.floor(x/DR),Math.floor(z/DR)),shipAt(Math.floor(x/SR),Math.floor(z/SR)),mineAt(Math.floor(x/MR),Math.floor(z/MR)),uranAt(Math.floor(x/UR),Math.floor(z/UR)),seaPlaceAt(Math.floor(x/PLR),Math.floor(z/PLR))])if(pl&&pl.b.has(k))return true;}
  for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const s=strongholdCenter(Math.floor(cx/24)+a,Math.floor(cz/24)+c);if(Math.max(Math.abs(s.x-cx*CH-8),Math.abs(s.z-cz*CH-8))<18)return true;}
  return false;
}
function genChunk(cx,cz){
  const b=new Uint16Array(CH*CH*WH);
  const bx=cx*CH,bz=cz*CH;
  // cave noise on a stride-4 lattice, trilinearly interpolated per block
  let rooms=null,hMax=0,hMin=WH;const SZ=new Uint8Array(256); // SZ: what kind of sea floor, see seaFloor
  for(let x=0;x<CH;x+=3)for(let z=0;z<CH;z+=3){const h=heightAt(bx+x,bz+z);hMax=Math.max(hMax,h);hMin=Math.min(hMin,h);}
  const LYN=Math.min(WH/4+1,(hMax>>2)+3);
  const lat=new Float32Array(5*LYN*5);
  for(let iy=0;iy<LYN;iy++)for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++)
    lat[ix+iz*5+iy*25]=cave3(bx+ix*4,iy*4,bz+iz*4);
  function latAt(lx,y,lz){
    const ix=lx>>2,iz=lz>>2,iy=y>>2;
    const fx=(lx&3)/4,fz=(lz&3)/4,fy=(y&3)/4;
    const i0=ix+iz*5+iy*25;
    const c000=lat[i0],c100=lat[i0+1],c010=lat[i0+5],c110=lat[i0+6];
    const c001=lat[i0+25],c101=lat[i0+26],c011=lat[i0+30],c111=lat[i0+31];
    const a=c000+(c100-c000)*fx, b2=c010+(c110-c010)*fx;
    const c2=c001+(c101-c001)*fx, d2=c011+(c111-c011)*fx;
    const e=a+(b2-a)*fz, f=c2+(d2-c2)*fz;
    return e+(f-e)*fy;
  }
  for(let x=0;x<CH;x++)for(let z=0;z<CH;z++){
    const wx=bx+x,wz=bz+z;
    const {h,w:wtop,t:top0,ice,gl,bio,inR:inRiv,swamp,desert,tun:tundra,cap}=topAt(wx,wz),rock=h-gl; // gl: so much of it is glacier
    const sea=wtop>0&&!inRiv&&!swamp&&h<SEA-2?seaFloor(wx,wz,h):null,top=sea?sea[0]:top0;if(sea)SZ[x+z*CH]=sea[2];
    const deep=sea&&h<SEA-9;if(deep&&rooms===null)rooms=roomsNear(cx,cz);
    const wet=deep&&!rooms,dry=!deep&&(h>SEA+3||(h>=SEA-5&&!HD.some(([a,c])=>heightAt(wx+a,wz+c)<SEA-8))); // caves under the sea are full of water; a strip of rock keeps them from those of the land
    const under=sea?sea[1]:top===SAND||top===GRAVEL?top:gl||top===STONE||top===DSLA||(top===SNOW&&!tundra)||h>=ROCKLINE?STONE:DIRT;
    for(let y=0;y<=h;y++){
      let t;
      if(y===0)t=BEDROCK;
      else if(y===h)t=top;
      else if(y>rock)t=top===SNOW&&y>h-3?SNOW:ICE;
      else if(y<rock-3)t=(desert&&y>=h-8)?SANDSTONE:STONE;
      else t=top===SNOW&&!gl&&under===STONE&&y>h-2?SNOW:under;
      if(wet&&y>2&&(y>>2)+1<LYN&&latAt(x,y,z)>(y>h-3?0.72:0.66))t=WATER;
      else if(t===STONE||t===SANDSTONE){
        if(dry&&y>1&&y<rock-3&&(y>>2)+1<LYN&&latAt(x,y,z)>0.74)t=AIR; // caves
        else if(t===STONE){                                // ore veins
          if(hash3(wx>>1,(y>>1)+7777,wz>>1)<0.045&&hash3(wx,y+911,wz)<0.55){
            const s2=hash3(wx+13,y-77,wz+29);
            if(y<36&&s2<0.12)t=DIAMONDORE;
            else if(y<80&&s2<0.2)t=GOLDORE;
            else if(y<SEA+8&&s2<0.52)t=IRONORE;
            else t=COALORE;
          }else if(y<50&&hash3(wx>>1,(y>>1)+3333,wz>>1)<0.022&&hash3(wx,y+411,wz)<0.6)t=REDORE;
          else if(y>16&&y<SEA+44&&hash3(wx>>1,(y>>1)+5555,wz>>1)<0.02&&hash3(wx,y+633,wz)<0.6)t=COPO;
        }
      }
      b[x+z*CH+y*256]=t;
    }
    for(let y=h+1;y<=wtop;y++)b[x+z*CH+y*256]=ice&&y===wtop?ICE:WATER;
    if(cap)for(let y=cap[1];y<=cap[0];y++)b[x+z*CH+y*256]=y>cap[0]-2&&y>SEA+2?SNOW:ICE;
    if(h<SEA-1&&!inRiv&&!tundra&&h>SEA-22&&(!sea||sea[2]===3)){
      const w=noise2(wx*0.045+40.7,wz*0.045-11.3),q=hash2(wx*7-3,wz*7+13);
      if(swamp&&hash2(wx*9+1,wz*9-4)<0.09&&SEA+1<WH)b[x+z*CH+(SEA+1)*256]=LILY;
      if(w>0.05&&q<w*1.1){const upTo=q<w*0.3&&h>SEA-12?SEA-1-((hash2(wx-5,wz+9)*3)|0):h+1;for(let y=h+1;y<=Math.min(upTo,SEA-1);y++)b[x+z*CH+y*256]=SEAG;}
    }
    let wild=null;if(!inRiv&&h>=SEA&&!nearStart(wx,wz,170)){const t=wild=wildAt(wx,wz,h,bio,b[x+z*CH+h*256],swamp);if(t)for(let k=1;k<=t[1];k++)b[x+z*CH+(h+k)*256]=t[0];}
    // surface decorations, tuned per biome
    if(h+1<WH&&!inRiv&&!wild){
      const st=b[x+z*CH+h*256];
      if(st===GRASS||st===DRYGRASS){
        let tg=0.07,fl=0.024;
        if(swamp){tg=0.2;fl=0.014;}
        else if(bio===B_FOREST){tg=0.04;fl=0.012;}
        else if(bio===B_PLAINS){tg=0.12;fl=0.05;}
        else if(bio===B_SAVANNA){tg=0.10;fl=0.006;}
        const r=hash2(wx*3+7,wz*3-5);
        if(r<tg)b[x+z*CH+(h+1)*256]=TALLGRASS;
        else if(r<tg+fl/2)b[x+z*CH+(h+1)*256]=POPPY;
        else if(r<tg+fl)b[x+z*CH+(h+1)*256]=DANDELION;
        else if(r<tg+fl*1.35)b[x+z*CH+(h+1)*256]=BFLOWER;
      }else if(st===SAND&&desert){
        const r=hash2(wx*5-11,wz*5+3);
        if(r<0.006){
          const chh=2+(((r*10000)|0)%2);
          for(let cy=1;cy<=chh&&h+cy<WH;cy++)b[x+z*CH+(h+cy)*256]=CACTUS;
        }
      }
    }
  }
  let anySea=false;for(let i=0;i<256;i++)if(SZ[i]){anySea=true;break;}
  if(anySea||SEA-hMin>2)seaLife(b,bx,bz,SZ);
  // trees (deterministic; scans a margin so canopies cross chunk borders)
  const vil=villageNear(bx,bz),post=outpostAt(Math.floor(bx/PR),Math.floor(bz/PR));
  const hut=hutAt(Math.floor(bx/HR),Math.floor(bz/HR)),hang=[];
  const put=(wx,wy,wz,t,onlyAir)=>{
    const lx=wx-bx,lz=wz-bz;
    if(lx<0||lx>=CH||lz<0||lz>=CH||wy<1||wy>=WH)return;
    const i=lx+lz*CH+wy*256;
    if(onlyAir&&b[i]!==AIR)return;
    b[i]=t;
  };
  const jun=jtempAt(Math.floor(bx/JR),Math.floor(bz/JR));
  for(let tx=bx-3;tx<bx+CH+3;tx++)for(let tz=bz-3;tz<bz+CH+3;tz++){
    const bio=biomeAt(tx,tz);
    if(bio===B_DESERT)continue;
    let rate=0.012;
    if(bio===B_FOREST)rate=0.035;
    else if(bio===B_PLAINS)rate=0.002;
    else if(bio===B_SAVANNA)rate=0.004;
    const rnd=hash2(tx,tz);if(rnd>=rate&&rnd>=(bio===B_FOREST?0.05:0.03))continue;
    const swamp=swampAt(tx,tz),wood=swamp?0:jungle(tx,tz,bio)?JSAP:cherry(tx,tz,bio)?CHSAP:0;if(rnd>=(swamp?0.03:wood===JSAP?0.05:wood?0.014:rate))continue;
    if(jun&&jun.b.size&&Math.hypot(tx-jun.x,tz-jun.z)<11)continue;
    if(hut&&Math.hypot(tx-hut.x,tz-hut.z)<8)continue;
    if(vil&&vil.used.has(tx+','+tz))continue;
    if(post&&Math.hypot(tx-post.x,tz-post.z)<16)continue;
    const h=heightAt(tx,tz);
    if((h<=SEA+1&&!(swamp&&h>=SEA))||h>=ROCKLINE-9)continue;
    const riT=riverInfo(tx,tz);
    if(riT&&(riT.ed<2||riT.gt))continue;
    put(tx,h,tz,DIRT,false);
    if(swamp){ // a wide oak with vines hanging from it
      const top=h+4+((hash2(tx+31,tz-77)*2)|0);
      for(let y=h+1;y<=top;y++)put(tx,y,tz,LOG,false);
      for(let yy=top-1;yy<=top+1;yy++){const r=yy>top?1:2;for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)if(!(yy>top&&Math.abs(dx)+Math.abs(dz)>1)&&!(Math.abs(dx)===2&&Math.abs(dz)===2&&yy===top))put(tx+dx,yy,tz+dz,LEAVES,true);}
      for(let d=0;d<4;d++)for(let w=-2;w<=2;w++){ // outside the leaves, d is the side they hang on
        const vx=tx-HD[d][0]*3+HD[(d+1)%4][0]*w,vz=tz-HD[d][1]*3+HD[(d+1)%4][1]*w,q=hash2(vx*3+7,vz*5-1);
        if(q<0.42)for(let i=0,n=1+(q*9|0);i<=n;i++){const y=top-1-i;if(y<=Math.max(SEA,heightAt(vx,vz))+1)break;hang.push([vx,y,vz,VINE+d]);}
      }
    }else if(wood===JSAP&&rnd<0.017){                      // jungle: a bush
      put(tx,h+1,tz,JLOG,false);for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++)for(let k=1;k<=2;k++)if(Math.abs(a)+Math.abs(c)<(k===1?4:3)&&(a||c||k>1))put(tx+a,h+k,tz+c,JLEAF,true);
    }else if(wood){woodTree(wood,tx,h+1,tz,put,hang);
    }else if(bio===B_TUNDRA||h>SEA+78){                     // spruce: tall cones, also high in the mountains
      const trunk=6+((hash2(tx+31,tz-77)*3)|0);
      const top=h+trunk;
      for(let y=h+1;y<=top;y++)put(tx,y,tz,SPRUCELOG,false);
      put(tx,top+1,tz,SPRUCELEAVES,true);
      put(tx+1,top,tz,SPRUCELEAVES,true);put(tx-1,top,tz,SPRUCELEAVES,true);
      put(tx,top,tz+1,SPRUCELEAVES,true);put(tx,top,tz-1,SPRUCELEAVES,true);
      for(let yy=top-1;yy>=h+3;yy--){
        const r=((top-1-yy)%2===0)?2:1;
        for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
          if(dx===0&&dz===0)continue;
          if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2)continue;
          put(tx+dx,yy,tz+dz,SPRUCELEAVES,true);
        }
      }
    }else if(bio===B_SAVANNA){                             // acacia: flat canopy
      const trunk=4+((hash2(tx+31,tz-77)*2)|0);
      const top=h+trunk;
      for(let y=h+1;y<=top;y++)put(tx,y,tz,LOG,false);
      for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
        if(Math.abs(dx)===2&&Math.abs(dz)===2)continue;
        if(dx===0&&dz===0)continue;
        put(tx+dx,top,tz+dz,LEAVES,true);
      }
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
        put(tx+dx,top+1,tz+dz,LEAVES,true);
    }else{                                                 // oak / birch
      const bch=hash2(tx*5+1,tz*5-9)<(bio===B_FOREST?0.45:0.2);
      const trunkT=bch?BIRCH:LOG;
      const trunk=4+((hash2(tx+31,tz-77)*3)|0);
      const top=h+trunk;
      for(let y=h+1;y<=top;y++)put(tx,y,tz,trunkT,false);
      if(trunk>4&&bio!==B_TUNDRA&&hash2(tx*19+7,tz*23-1)<0.07&&!nearStart(tx,tz,170)){const q=(hash2(tx*3,tz*29)*4)|0;put(tx+HD[q][0],top-3,tz+HD[q][1],BNEST+((q+2)&3),true);}
      for(let yy=top-2;yy<=top+1;yy++){
        const r=yy>=top?1:2;
        for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
          if(yy===top+1&&Math.abs(dx)+Math.abs(dz)>1)continue;
          if(dx===0&&dz===0&&yy<=top)continue;
          if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&
             hash2(tx*7+dx*131+yy*17,tz*7+dz*137-yy*13)<0.5)continue;
          put(tx+dx,yy,tz+dz,LEAVES,true);
        }
      }
    }
  }
  for(let gx=Math.floor((bx-8)/11);gx<=Math.floor((bx+CH+8)/11);gx++)for(let gz=Math.floor((bz-8)/11);gz<=Math.floor((bz+CH+8)/11);gz++){ // the giants of the jungle, one in every other plot
    const o=hash2(gx*13+5,gz*17-3);if(o>0.5)continue;const tx=gx*11+1+(o*16|0),tz=gz*11+1+(hash2(gx*7,gz*5+9)*8|0);
    if(!jungle(tx,tz,biomeAt(tx,tz))||swampAt(tx,tz)||(post&&Math.hypot(tx-post.x,tz-post.z)<18))continue;
    const jt=jtempAt(Math.floor(tx/JR),Math.floor(tz/JR));if(jt&&Math.hypot(tx-jt.x,tz-jt.z)<17)continue;
    if(vil){let hit=false;for(let a=-3;a<5&&!hit;a++)for(let c=-3;c<5;c++)if(vil.used.has((tx+a)+','+(tz+c))){hit=true;break;}if(hit)continue;}
    const h=Math.min(heightAt(tx,tz),heightAt(tx+1,tz),heightAt(tx,tz+1),heightAt(tx+1,tz+1)),r=riverInfo(tx,tz);if(h<=SEA+1||h>=ROCKLINE-8||(r&&r.rel<1.3))continue;
    woodTree('giant',tx,h+1,tz,put,hang);
  }
  for(const q of hang)put(...q,true); // vines last, so that no leaf misses its place
  placeStrongholdSlice(b,bx,bz);
  for(const pl of [pierAt(bx,bz),jun,geodeAt(Math.floor(bx/GR),Math.floor(bz/GR)),ancAt(Math.floor(bx/CITR),Math.floor(bz/CITR)),trialAt(Math.floor(bx/TLR),Math.floor(bz/TLR)),vil,dungeonAt(Math.floor(bx/DR),Math.floor(bz/DR)),shipAt(Math.floor(bx/SR),Math.floor(bz/SR)),mineAt(Math.floor(bx/MR),Math.floor(bz/MR)),templeAt(Math.floor(bx/TR),Math.floor(bz/TR)),uranAt(Math.floor(bx/UR),Math.floor(bz/UR)),seaPlaceAt(Math.floor(bx/PLR),Math.floor(bz/PLR)),post,hut]){
    const l=pl&&pl.b.get(ckey(cx,cz));
    if(l)for(let i=0;i<l.length;i+=2){const t=l[i+1];if(t<1024)b[l[i]]=t;else if(t>=3072){if(b[l[i]]===AIR||isWaterAny(b[l[i]]))b[l[i]]=t&1023;}else if((b[l[i]]===AIR)===t>=2048)b[l[i]]=t&1023;}
  }
  return b;
}

// --- block access (with a tiny last-chunk cache) -----------------------------
let _lcx=1e9,_lcz=1e9,_lcd=-1,_lc=null;
function getBlock(wx,wy,wz){
  if(wy<0)return DIM===2?AIR:BEDROCK; // the End has no bottom
  if(wy>=WH)return AIR;
  const cx=wx>>4,cz=wz>>4;
  if(cx!==_lcx||cz!==_lcz||_lcd!==DIM||_lc===null){
    _lc=getChunk(cx,cz);_lcx=cx;_lcz=cz;_lcd=DIM;
  }
  return _lc.b[(wx&15)+(wz&15)*CH+wy*256];
}
function setBlockData(wx,wy,wz,t){
  if(wy<1||wy>=WH)return null;
  const cx=wx>>4,cz=wz>>4;
  const c=getChunk(cx,cz);
  const i2=(wx&15)+(wz&15)*CH+wy*256;
  const old=c.b[i2];
  c.b[i2]=t;
  c.modified=true;c.bv=(c.bv||0)+1;
  if(onBlockSet&&old!==t)onBlockSet(wx,wy,wz,t);
  const oe=EMI[old],ne=EMI[t];
  if(c.srcs&&oe!==ne){if(oe>0)c.srcs.delete(i2);if(ne>0)c.srcs.add(i2);}
  relight(cx,cz,wx,wy,wz,old,t);
  return c;
}

// --- meshing -----------------------------------------------------------------
// faces: +X -X +Z -Z +Y -Y ; corners ordered BL,BR,TR,TL from outside (CCW)
const FACES=[
  {n:[ 1,0,0],u:1,v:2,sh:0.80,c:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]},
  {n:[-1,0,0],u:1,v:2,sh:0.80,c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},
  {n:[0,0, 1],u:0,v:1,sh:0.68,c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},
  {n:[0,0,-1],u:0,v:1,sh:0.68,c:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]},
  {n:[0, 1,0],u:0,v:2,sh:1.00,c:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},
  {n:[0,-1,0],u:0,v:2,sh:0.55,c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
];
const UVC=[[0,0],[1,0],[1,1],[0,1]];
const AOL=[0.45,0.65,0.82,1.0];
const UVPAD=1/256;  // half a texel horizontally (atlas 128px wide)
const UVPADV=1/4096; // half a texel vertically (atlas 2048px tall)
const ROWV=1/128;     // one atlas row

// one side of a box inside a cell; the picture is cut to the part the box covers
function boxFace(S,q,f,ti,ox,oy,oz,sh){
  const tc=ti&7,tr=ti>>3,base=S.p.length/3;
  for(let i=0;i<4;i++){
    const c=FACES[f].c[i],x=c[0]?q[3]:q[0],y=c[1]?q[4]:q[1],z=c[2]?q[5]:q[2];
    const w=f===0?1-z:f===1?z:f===3?1-x:x,u=q[7]>>f&1?1-w:w,v=f<4?y:f===4?1-z:z;
    S.p.push(ox+x,oy+y,oz+z);
    S.u.push(tc*0.125+UVPAD+u*(0.125-2*UVPAD),1-(tr+1)*ROWV+UVPADV+v*(ROWV-2*UVPADV));
    S.c.push(sh,sh,sh);
  }
  S.i.push(base,base+1,base+2,base,base+2,base+3);
}
const AOO=FACES.map(F=>F.c.map(cr=>{ // per corner: the two blocks beside it and the one across
  const a=[0,0,0],b=[0,0,0];a[F.u]=cr[F.u]?1:-1;b[F.v]=cr[F.v]?1:-1;
  return [a,b,[a[0]+b[0],a[1]+b[1],a[2]+b[2]]].map(o=>o.map((v,i)=>v+F.n[i])).map(o=>[...o,o[0]+o[2]*16+o[1]*256]);
}));
function crossQuads(S,ti,x,y,z,w,h,lb,ls){ // two crossed pictures, for a flame or a flower in a pot
  const tc=ti&7,tr=ti>>3,u0=tc*0.125+UVPAD,u1=(tc+1)*0.125-UVPAD,v1=1-tr*ROWV-UVPADV,v0=1-(tr+1)*ROWV+UVPADV,a=0.5-w*0.35,b=0.5+w*0.35;
  for(const q of [[a,a,b,b],[b,a,a,b]])for(let k=0;k<2;k++){const base=S.p.length/3;
    for(let i=0;i<4;i++){const uv=UVC[k?3-i:i],e=uv[0]?2:0;S.p.push(x+q[e],y+(uv[1]?h:0),z+q[e+1]);S.u.push(uv[0]?u1:u0,uv[1]?v1:v0);S.c.push(0.95,0.95,0.95);S.l.push(lb,ls);}
    S.i.push(base,base+1,base+2,base,base+2,base+3);}
}
function bedBoxes(t,x,y,z){ // legs, a wooden frame, a sheet, a red blanket and the pillow at the far end
  const o=t===BEDF?BEDH:BEDF,d=HD.findIndex(([a,b])=>getBlock(x+a,y,z+b)===o),[a,b]=HD[d<0?0:d],s=t===BEDH?-1:1,ux=a*s,uz=b*s,wood=texOf(PLANKS,0),red=texOf(WOOLR,0),white=texOf(WOOLW,0); // u points from the foot to the head
  const B=(l0,l1,w0,w1,y0,y1,ti)=>{const f=l=>ux>0||uz>0?l:1-l,p=[f(l0),f(l1)].sort(),q=[w0,w1];return ux?[p[0],y0/16,q[0],p[1],y1/16,q[1],ti]:[q[0],y0/16,p[0],q[1],y1/16,p[1],ti];};
  const end=t===BEDH?[13/16,1]:[0,3/16],o1=[B(...end,0,3/16,0,3,wood),B(...end,13/16,1,0,3,wood),B(0,1,0,1,3,5,wood)];
  return t===BEDF?[...o1,B(0,1,0,1,5,9,red)]:[...o1,B(0,0.45,0,1,5,9,red),B(0.45,1,0,1,5,8,white),B(0.55,0.94,0.12,0.88,8,10.5,white)];
}
function buildChunkArrays(cx,cz){
  const c=getChunk(cx,cz);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)ensureLight(cx+dx,cz+dz);
  const S={p:[],c:[],u:[],i:[],l:[],signs:null}, W={p:[],c:[],u:[],i:[],l:[]};
  const bx=cx*CH,bz=cz*CH;
  for(let y=0;y<WH;y++)for(let z=0;z<CH;z++)for(let x=0;x<CH;x++){
    const t=c.b[x+z*CH+y*256];
    if(t===AIR)continue;
    const i0=x+z*CH+y*256,B=c.b,inn=x>0&&x<15&&z>0&&z<15&&y>0&&y<WH-1;
    if(inn&&OPQ[t]&&OPQ[B[i0-1]]&&OPQ[B[i0+1]]&&OPQ[B[i0-16]]&&OPQ[B[i0+16]]&&OPQ[B[i0-256]]&&OPQ[B[i0+256]])continue; // buried
    const wx=bx+x,wz=bz+z;
    if(CROSS(t)){
      const ti=texOf(t,0),tc=ti&7,tr=ti>>3;
      const u0=tc*0.125+UVPAD,u1=(tc+1)*0.125-UVPAD;
      const v1=1-tr*ROWV-UVPADV,v0=1-(tr+1)*ROWV+UVPADV;
      const pk0=getLight(wx,y,wz);
      const clB=lightEmit(t)>0?1:(pk0&15)/15,clS=(pk0>>4)/15;
      const qd=[[0.15,0.15,0.85,0.85],[0.85,0.15,0.15,0.85]];
      let ox=wx,oy=y,oz=wz;
      const wall=t>=TORCHW&&t<TORCHW+4?t-TORCHW:t>=RTORCH&&t<RTORCH+8?(t-RTORCH)>>1:-1;
      if(wall>=0){ox+=HD[wall][0]*0.37;oz+=HD[wall][1]*0.37;oy+=0.2;}
      else if(t>=RTORCH);
      else if(t>=WHEAT&&(t<CANE||isCrop(t)))oy-=1/16;
      for(let d=0;d<2;d++){
        const q=qd[d];
        const P4=[[ox+q[0],oy,oz+q[1]],[ox+q[2],oy,oz+q[3]],
                  [ox+q[2],oy+1,oz+q[3]],[ox+q[0],oy+1,oz+q[1]]];
        for(let w2=0;w2<2;w2++){
          const base=S.p.length/3;
          for(let i=0;i<4;i++){
            const j=w2?3-i:i;
            const cr=P4[j],uv=UVC[j];
            S.p.push(cr[0],cr[1],cr[2]);
            S.u.push(uv[0]?u1:u0,uv[1]?v1:v0);
            S.c.push(0.95,0.95,0.95);
            S.l.push(clB,clS);
          }
          S.i.push(base,base+1,base+2,base,base+2,base+3);
        }
      }
      continue;
    }
    if(isRail(t)){
      const s=railShape(wx,y,wz),bend=(s[0]+2)%4!==s[1],k=bend?s[0]===0&&s[1]===3?3:s[0]:s[0]&1,ti=bend?227:texOf(t,0),tc=ti&7,tr=ti>>3,pk0=getLight(wx,y,wz);
      const up=(x,z)=>s[2]===0?z===0:s[2]===1?x===1:s[2]===2?z===1:s[2]===3&&x===0;
      for(let w2=0;w2<2;w2++){
        const base=S.p.length/3;
        for(let i=0;i<4;i++){
          const [X,,Z]=FACES[4].c[w2?3-i:i];let u=X,v=Z;for(let n=0;n<k;n++){const o=u;u=v;v=1-o;} // the picture is turned with the track
          S.p.push(wx+X,y+0.07+(up(X,Z)?1:0),wz+Z);S.u.push(tc*0.125+UVPAD+u*(0.125-2*UVPAD),1-tr*ROWV-UVPADV-v*(ROWV-2*UVPADV));
          S.c.push(0.95,0.95,0.95);S.l.push(Math.max((pk0&15)/15,t===PRAIL+1?0.5:0),(pk0>>4)/15);
        }
        S.i.push(base,base+1,base+2,base,base+2,base+3);
      }
      continue;
    }
    if(isWet(t)){
      const pk0=getLight(wx,y,wz),ti=t===SEAG?231:texOf(t,0),tc=ti&7,tr=ti>>3,up=isSrc(getBlock(wx,y+1,wz))||t!==SEAG?1:0.8,dn=getBlock(wx,y-1,wz),lo=dn===t||dn===KELP?4:2,em=Math.max(EMI[t]?0.95:0,(pk0&15)/15); // the light also says what sways: 2 the foot, 4 the rest
      for(const q of [[0.12,0.12,0.88,0.88],[0.88,0.12,0.12,0.88]])for(let w2=0;w2<2;w2++){
        const base=S.p.length/3;
        for(let i=0;i<4;i++){const uv=UVC[w2?3-i:i],e=uv[0]?2:0;S.p.push(wx+q[e],y+uv[1]*up,wz+q[e+1]);S.u.push(tc*0.125+UVPAD+uv[0]*(0.125-2*UVPAD),1-(tr+1)*ROWV+UVPADV+uv[1]*(ROWV-2*UVPADV));S.c.push(0.9,0.9,0.9);S.l.push(em+(uv[1]?4:lo),(pk0>>4)/15);}
        S.i.push(base,base+1,base+2,base,base+2,base+3);
      }
    }
    if(isPaint(t)||isStand(t)||isBann(t)){(S.signs=S.signs||[]).push([wx,y,wz]);continue;}
    if(isSign(t)||isFrame(t)||isLect(t))(S.signs=S.signs||[]).push([wx,y,wz]);
    else if(isHopper(t))(S.hoppers=S.hoppers||[]).push([wx,y,wz]);
    else if(t===JUKE)(S.jukes=S.jukes||[]).push([wx,y,wz]);
    else if(t===BEACON)(S.beacons=S.beacons||[]).push([wx,y,wz]);
    else if(t===CAMP){(S.fires=S.fires||[]).push([wx,y,wz]);crossQuads(S,415,wx,y+1/16,wz,0.75,0.85,1,1);}
    else if(t===BUDAM)(S.buds=S.buds||[]).push([wx,y,wz]);
    else if(t===BAMB){const h=hash3(wx*3,y,wz*5);if(h<0.45||getBlock(wx,y+1,wz)!==BAMB)crossQuads(S,507,wx,y+0.1,wz,0.95,0.9,0.92,1);}
    else if(isSens(t)){(S.sens=S.sens||[]).push([wx,y,wz]);crossQuads(S,473,wx,y+0.5,wz,0.9,0.5,0.9,1);}
    else if(t===LROD||t===LROD+1)(S.rods=S.rods||[]).push([wx,y,wz]);
    else if(isCmp(t)||isDays(t))(S.cmps=S.cmps||[]).push([wx,y,wz]);
    else if(isNest(t))(S.nests=S.nests||[]).push([wx,y,wz]);
    else if(isFPot(t)&&t>FPOT&&POTPL[t-FPOT]!==CACTUS){const q=getLight(wx,y,wz);crossQuads(S,texOf(POTPL[t-FPOT],0),wx,y+5/16,wz,0.62,0.62,(q&15)/15,(q>>4)/15);}
    const bs=t===BEDF||t===BEDH?bedBoxes(t,wx,y,wz):boxesAt(t,wx,y,wz);
    if(bs){
      const pk0=getLight(wx,y,wz),bB=(pk0&15)/15,bS=(pk0>>4)/15,lad=isLadder(t);
      for(const q of bs)for(let f=0;f<6;f++){
        const F=FACES[f],ax=f>>1===0?0:f>>1===1?2:1,far=!(f&1);
        if(lad&&(ax===1||(ax===0)!==((t-LADDER)%2===1)))continue;
        if((far?q[ax+3]===1:q[ax]===0)&&isOpaque(getBlock(wx+F.n[0],y+F.n[1],wz+F.n[2])))continue;
        boxFace(S,q,f,q[6]||texOf(t,f),wx,y,wz,F.sh);
        for(let i=0;i<4;i++)S.l.push(t===LANT||t===LANTH?1:isWire(t)&&t>WIRE?Math.max(bB,0.75):bB,bS);
      }
      continue;
    }
    const water=isWaterAny(t)||t===PORTAL||isSG(t), glow=(isLavaAny(t)||t===GLOWSTONE||t===ENDPORTAL||t===ENDFRAMEEYE||t===LAMP+1||t===SEALAN||t===GTIP||t===GTIPP||t===MAGMA), noAO=water||glow||t===GLASS||t===SPAWNER;
    let hgt=1;
    if(isWaterAny(t)){
      if(!isWaterAny(getBlock(wx,y+1,wz)))hgt=waterLvl(t)/8*0.875;
    }else if(isLavaAny(t)){
      if(!isLavaAny(getBlock(wx,y+1,wz)))hgt=(t===LAVA?4:lavaLvl(t))/4*0.875;
    }
    for(let f=0;f<6;f++){
      const F=FACES[f];
      const nb=getBlock(wx+F.n[0],y+F.n[1],wz+F.n[2]);
      let ybot=0;
      if(isWaterAny(t)&&isWaterAny(nb)){
        if(f>=4)continue; // stacked water stays continuous
        const nbh=isWaterAny(getBlock(wx+F.n[0],y+1,wz+F.n[2]))?1:waterLvl(nb)/8*0.875;
        if(nbh>=hgt-0.002)continue; // neighbour is as tall or taller: hidden
        ybot=nbh; // draw only the exposed band between the two surfaces
      }else if(isLavaAny(t)&&isLavaAny(nb)){
        if(f>=4)continue;
        const nbh=isLavaAny(getBlock(wx+F.n[0],y+1,wz+F.n[2]))?1:lavaLvl(nb)/4*0.875;
        if(nbh>=hgt-0.002)continue;
        ybot=nbh;
      }else if(nb===t||isOpaque(nb))continue;
      const ti=isWet(t)?14:texOf(t,f),tc=ti&7,tr=ti>>3;
      const u0=tc*0.125+UVPAD,u1=(tc+1)*0.125-UVPAD;
      const v1=1-tr*ROWV-UVPADV,v0=1-(tr+1)*ROWV+UVPADV;
      const T=water?W:S;
      const base=T.p.length/3;
      const pk=getLight(wx+F.n[0],y+F.n[1],wz+F.n[2]);
      let flB=glow?1:(pk&15)/15;const flS=(pk>>4)/15;if(water&&f===4&&isWaterAny(t)){let d=1;while(d<48&&isWaterAny(getBlock(wx,y-d,wz)))d++;flB+=2*d;}
      const ao=[3,3,3,3];
      for(let i=0;i<4;i++){
        const cr=F.c[i];
        T.p.push(wx+cr[0],y+(cr[1]?hgt:ybot),wz+cr[2]);
        const uv=UVC[i];
        T.u.push(uv[0]?u1:u0, uv[1]?v1:v0);
        let a=3,lb=flB,ls=flS;
        if(!noAO){
          const q=AOO[f][i],q0=q[0],q1=q[1],q2=q[2];
          const s1=inn?OPQ[B[i0+q0[3]]]:OPQ[getBlock(wx+q0[0],y+q0[1],wz+q0[2])];
          const s2=inn?OPQ[B[i0+q1[3]]]:OPQ[getBlock(wx+q1[0],y+q1[1],wz+q1[2])];
          const co=inn?OPQ[B[i0+q2[3]]]:OPQ[getBlock(wx+q2[0],y+q2[1],wz+q2[2])];
          a=(s1&&s2)?0:3-(s1+s2+co);
          let k=1,l,sb=pk&15,sk=pk>>4; // soft light: the mean of the open cells around this corner
          if(!s1){l=inn?c.light[i0+q0[3]]:getLight(wx+q0[0],y+q0[1],wz+q0[2]);sb+=l&15;sk+=l>>4;k++;}
          if(!s2){l=inn?c.light[i0+q1[3]]:getLight(wx+q1[0],y+q1[1],wz+q1[2]);sb+=l&15;sk+=l>>4;k++;}
          if(!co&&!(s1&&s2)){l=inn?c.light[i0+q2[3]]:getLight(wx+q2[0],y+q2[1],wz+q2[2]);sb+=l&15;sk+=l>>4;k++;}
          lb=sb/k/15;ls=sk/k/15;
        }
        ao[i]=a;
        const sh=glow?1:F.sh*AOL[a];
        T.c.push(sh,sh,sh);
        T.l.push(lb,ls);
      }
      if(ao[0]+ao[2]>ao[1]+ao[3])
        T.i.push(base,base+1,base+3, base+1,base+2,base+3);
      else
        T.i.push(base,base+1,base+2, base,base+2,base+3);
    }
  }
  if(DIM===0)swampTint(S,W,bx,bz);
  return {S,W};
}
const SWT=new Set([0,1,354,355,...[LEAVES,TALLGRASS,GRASS].flatMap(t=>[0,2,4].map(f=>texOf(t,f)))]);
function swampTint(S,W,bx,bz){ // darker, browner green and murky water, fading in from the edge
  const n=(x,z)=>fbm(x+2222.2,z-888.8,2,0.0045);
  if(n(bx+8,bz+8)<-0.06)return;
  const Q=new Float32Array(289);let any=false;
  for(let x=0;x<=16;x++)for(let z=0;z<=16;z++){
    const X=bx+x,Z=bz+z,b=biomeAt(X,Z);if(b!==B_MEADOW&&b!==B_FOREST&&b!==B_PLAINS)continue;
    const c=v=>Math.max(0,Math.min(1,v)),w=c((n(X,Z)-0.02)/0.08)*c((SEA+11-heightAt(X,Z))/4)*c((heightAt(X,Z)-SEA+12)/5)*c(shoreAt(X,Z)*60)*c((Math.min(Math.hypot(X-START.x,Z-START.z),Math.hypot(X-PORT.x,Z-PORT.z))-170)/30);
    if(w>0){Q[x+z*17]=w;any=true;}
  }
  if(!any)return;
  const go=(T,water,r,g,b)=>{for(let i=0,m=T.p.length/3;i<m;i+=4){
    {const u=(T.u[i*2]+T.u[i*2+4])/2,v=(T.u[i*2+1]+T.u[i*2+5])/2;const t=Math.floor(u*8)+Math.floor((1-v)*128)*8;if(water?t!==14:!SWT.has(t))continue;}
    for(let k=i;k<i+4;k++){const x=Math.max(0,Math.min(16,Math.round(T.p[k*3])-bx)),z=Math.max(0,Math.min(16,Math.round(T.p[k*3+2])-bz)),w=Q[x+z*17];if(w){T.c[k*3]*=1-w*(1-r);T.c[k*3+1]*=1-w*(1-g);T.c[k*3+2]*=1-w*(1-b);}}
  }};
  go(S,false,0.86,0.76,0.62);go(W,true,0.86,0.98,0.5);
}

// --- voxel raycast (Amanatides & Woo) ----------------------------------------
const BANNBOX=[[0.12,0,0.12,0.88,1,0.88]];
function raycastVox(ox,oy,oz,dx,dy,dz,max){
  let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);
  const sx=dx>0?1:-1, sy=dy>0?1:-1, sz=dz>0?1:-1;
  const tdx=dx!==0?Math.abs(1/dx):Infinity;
  const tdy=dy!==0?Math.abs(1/dy):Infinity;
  const tdz=dz!==0?Math.abs(1/dz):Infinity;
  let tmx=dx>0?(x+1-ox)/dx:(dx<0?(x-ox)/dx:Infinity);
  let tmy=dy>0?(y+1-oy)/dy:(dy<0?(y-oy)/dy:Infinity);
  let tmz=dz>0?(z+1-oz)/dz:(dz<0?(z-oz)/dz:Infinity);
  let nx=0,ny=0,nz=0,t=0;
  for(let i=0;i<256;i++){
    const b=getBlock(x,y,z);
    if(isTargetable(b)&&!(b===SCAF&&i===0)){ // from inside, scaffolding does not block the view
      const bs=b===SCAF?null:isBann(b)?BANNBOX:b>=TORCHW&&b<TORCHW+4?TORCHBOX[b-TORCHW]:b>=RTORCH&&b<RTORCH+8?TORCHBOX[(b-RTORCH)>>1]:CROSS(b)?CROSSBOX:boxesAt(b,x,y,z);
      if(!bs)return {x,y,z,nx,ny,nz,b,t};
      const q=hitBoxes(bs,x,y,z,ox,oy,oz,dx,dy,dz,max);
      if(q)return {x,y,z,nx:q.n[0],ny:q.n[1],nz:q.n[2],b,t:q.t};
    }
    if(tmx<tmy){
      if(tmx<tmz){t=tmx;x+=sx;tmx+=tdx;nx=-sx;ny=0;nz=0;}
      else       {t=tmz;z+=sz;tmz+=tdz;nx=0;ny=0;nz=-sz;}
    }else{
      if(tmy<tmz){t=tmy;y+=sy;tmy+=tdy;nx=0;ny=-sy;nz=0;}
      else       {t=tmz;z+=sz;tmz+=tdz;nx=0;ny=0;nz=-sz;}
    }
    if(t>max)return null;
  }
  return null;
}
// --- flowing fluids (cellular, levelled, budgeted) ------------------------------
const FLUIDQ=new Map(); // key -> [x,y,z]
let fluidTickN=0;
const fkey=(x,y,z)=>x+','+y+','+z;
function queueFluid(x,y,z){
  if(y<0||y>=WH)return;
  FLUIDQ.set(fkey(x,y,z),[x,y,z]);
}
function queueFluidAround(x,y,z){
  queueFluid(x,y,z);
  queueFluid(x+1,y,z);queueFluid(x-1,y,z);
  queueFluid(x,y+1,z);queueFluid(x,y-1,z);
  queueFluid(x,y,z+1);queueFluid(x,y,z-1);
}
function waterReplaceable(t){return t===AIR||CROSS(t);}
function flowAt(x,y,z){
  const t=getBlock(x,y,z);
  if(!isWaterAny(t))return null;
  const L=waterLvl(t);
  let fx=0,fz=0;
  const nb4=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const d of nb4){
    const n=getBlock(x+d[0],y,z+d[1]);
    if(isWaterAny(n)){
      const nl=waterLvl(n);
      const dl=L-nl;
      fx+=d[0]*dl;fz+=d[1]*dl;
    }else if((n===AIR||CROSS(n))&&isWaterAny(getBlock(x+d[0],y-1,z+d[1]))){
      fx+=d[0]*8;fz+=d[1]*8; // waterfall edge: strong pull toward the drop
    }
  }
  const m=Math.hypot(fx,fz);
  if(m<0.01)return null;
  return [fx/m,fz/m];
}
function currentAt(x,y,z){
  const fv=flowAt(x,y,z);                         // real mechanics (waterfalls) always win
  if(fv)return fv;
  if(DIM!==0)return null;
  const t=getBlock(x,y,z);
  if(!isWaterAny(t))return null;
  const ri=riverInfo(x,z);                        // width-driven rapids on flat runs
  if(!ri||ri.rel>=1||ri.lake||ri.fdx===undefined)return null;
  if(Math.abs(y-ri.surf)>1)return null;
  const narrow=Math.max(0,Math.min(1,(8.5-ri.w)/6)); // 0 wide/calm .. 1 pinched/rapid
  if(narrow<0.1)return null;
  const m=Math.hypot(ri.fdx,ri.fdz)||1;
  return [ri.fdx/m*narrow,ri.fdz/m*narrow];
}
const WASHED=[]; // redstone torches that water carried off
function fluidTick(){
  fluidTickN++;
  const cells=[...FLUIDQ.values()];
  FLUIDQ.clear();
  const touched=new Set();
  let budget=600;
  const setF=(x,y,z,t)=>{
    if(isRTorch(getBlock(x,y,z)))WASHED.push([x,y,z]);
    const c=setBlockData(x,y,z,t);
    if(!c)return;
    touched.add(ckey(x>>4,z>>4));
    const lx=x&15,lz=z&15;
    if(lx===0)touched.add(ckey((x>>4)-1,z>>4));
    if(lx===15)touched.add(ckey((x>>4)+1,z>>4));
    if(lz===0)touched.add(ckey(x>>4,(z>>4)-1));
    if(lz===15)touched.add(ckey(x>>4,(z>>4)+1));
    queueFluidAround(x,y,z);
  };
  for(const cell of cells){
    if(--budget<0){FLUIDQ.set(fkey(cell[0],cell[1],cell[2]),cell);continue;}
    const x=cell[0],y=cell[1],z=cell[2];
    const t=getBlock(x,y,z);
    if(isWaterAny(t)){
      let L=waterLvl(t);
      if(!isSrc(t)){
        // recompute this flow cell's supported level
        let exp=0;
        if(isWaterAny(getBlock(x,y+1,z)))exp=7;
        let srcN=0;
        const nb4=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const d of nb4){
          const n=getBlock(x+d[0],y,z+d[1]);
          if(isSrc(n))srcN++;
          exp=Math.max(exp,waterLvl(n)-1);
        }
        if(srcN>=2&&isSolid(getBlock(x,y-1,z))){setF(x,y,z,WATER);L=8;}
        else if(exp<=0){setF(x,y,z,AIR);continue;}
        else if(exp!==L){setF(x,y,z,WF1+exp-1);L=exp;}
      }
      const bt=getBlock(x,y-1,z);
      if(waterReplaceable(bt)&&y-1>=0)setF(x,y-1,z,WF1+6);
      else if(isLavaAny(bt))setF(x,y-1,z,bt===LAVA?OBSIDIAN:COBBLE);
      else if(L>1&&(isSrc(bt)||!isFluid(bt))){
        const nb4=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const d of nb4){
          const n=getBlock(x+d[0],y,z+d[1]);
          if(waterReplaceable(n)||(isWaterAny(n)&&waterLvl(n)<L-1))
            setF(x+d[0],y,z+d[1],WF1+L-2);
          else if(isLavaAny(n))setF(x+d[0],y,z+d[1],n===LAVA?OBSIDIAN:COBBLE);
        }
      }
    }else if(isLavaAny(t)){
      if(fluidTickN%2){FLUIDQ.set(fkey(x,y,z),cell);continue;} // lava flows slower
      // lava touched by water turns to stone-family
      let doused=false;
      const nb6=[[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]];
      for(const d of nb6){
        if(isWaterAny(getBlock(x+d[0],y+d[1],z+d[2]))){doused=true;break;}
      }
      if(doused){setF(x,y,z,t===LAVA?OBSIDIAN:COBBLE);continue;}
      let L=lavaLvl(t);
      if(t!==LAVA){
        let exp=0;
        if(isLavaAny(getBlock(x,y+1,z)))exp=3;
        const nb4=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const d of nb4)exp=Math.max(exp,lavaLvl(getBlock(x+d[0],y,z+d[1]))-1);
        if(exp<=0){setF(x,y,z,AIR);continue;}
        if(exp!==L){setF(x,y,z,LF1+exp-1);L=exp;}
      }
      const bt=getBlock(x,y-1,z);
      if(waterReplaceable(bt)&&y-1>=0)setF(x,y-1,z,LF1+2);
      else if(isWaterAny(bt))setF(x,y-1,z,COBBLE);
      else if(L>1&&(bt===LAVA||!isFluid(bt))){
        const nb4=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const d of nb4){
          const n=getBlock(x+d[0],y,z+d[1]);
          if(waterReplaceable(n)||(isLavaAny(n)&&n!==LAVA&&lavaLvl(n)<L-1))
            setF(x+d[0],y,z+d[1],LF1+L-2);
        }
      }
    }
  }
  return touched;
}

// --- nether portal frame detection ------------------------------------------------
function findPortalFrame(ox,oy,oz){
  for(const axis of [0,2]){
    const gu=(u,y)=>axis===0?getBlock(u,y,oz):getBlock(ox,y,u);
    const u0=axis===0?ox:oz;
    const inner=(iu,iy)=>{
      for(let w=0;w<2;w++)for(let h2=0;h2<3;h2++){
        const b=gu(iu+w,iy+h2);
        if(!(b===AIR||CROSS(b)))return false;
      }
      for(let w=0;w<2;w++){
        if(gu(iu+w,iy-1)!==OBSIDIAN)return false;
        if(gu(iu+w,iy+3)!==OBSIDIAN)return false;
      }
      for(let h2=0;h2<3;h2++){
        if(gu(iu-1,iy+h2)!==OBSIDIAN)return false;
        if(gu(iu+2,iy+h2)!==OBSIDIAN)return false;
      }
      return true;
    };
    const cands=[];
    for(let k=0;k<2;k++){cands.push([u0-k,oy+1]);cands.push([u0-k,oy-3]);}
    for(let j=0;j<3;j++){cands.push([u0+1,oy-j]);cands.push([u0-2,oy-j]);}
    for(const c2 of cands){
      if(c2[1]<1||c2[1]+3>=WH)continue;
      if(inner(c2[0],c2[1])){
        const cells=[];
        for(let w=0;w<2;w++)for(let h2=0;h2<3;h2++)
          cells.push(axis===0?[c2[0]+w,c2[1]+h2,oz]:[ox,c2[1]+h2,c2[0]+w]);
        return cells;
      }
    }
  }
  return null;
}

// --- stronghold + end portal -------------------------------------------------------
const FRAME_OFF=[[-2,-1],[-2,0],[-2,1],[2,-1],[2,0],[2,1],[-1,-2],[0,-2],[1,-2],[-1,2],[0,2],[1,2]];
const HOLDS=new Map();
function strongholdCenter(rx,rz){ // under land where there is some, and always below the ground, also below the deep sea
  const k=rx+','+rz;let c=HOLDS.get(k);if(c)return c;
  for(let n=0;n<6;n++){
    const x=rx*384+96+((hash2(rx*7+3+n*31,rz*7-9)*192)|0),z=rz*384+96+((hash2(rx*11-5,rz*13+1-n*29)*192)|0);let lo=heightAt(x,z);
    for(const [a,b] of [[-9,-9],[9,-9],[-9,9],[9,9]])lo=Math.min(lo,heightAt(x+a,z+b));
    if(!c||lo>c.lo)c={x,z,lo,y:Math.max(3,Math.min(42,lo-14))};if(lo>SEA)break;
  }
  HOLDS.set(k,c);return c;
}
function nearestStronghold(px,pz){
  const rx0=Math.floor(px/384),rz0=Math.floor(pz/384);
  let best=null,bd=1e18;
  for(let rx=rx0-1;rx<=rx0+1;rx++)for(let rz=rz0-1;rz<=rz0+1;rz++){
    const c=strongholdCenter(rx,rz);
    const d=(c.x-px)*(c.x-px)+(c.z-pz)*(c.z-pz);
    if(d<bd){bd=d;best=c;}
  }
  return best;
}
function placeStrongholdSlice(b,bx,bz){
  const rx0=Math.floor(bx/384),rz0=Math.floor(bz/384);
  for(let rx=rx0-1;rx<=rx0+1;rx++)for(let rz=rz0-1;rz<=rz0+1;rz++){
    const c=strongholdCenter(rx,rz);
    if(c.x+7<bx||c.x-7>bx+CH||c.z+7<bz||c.z-7>bz+CH)continue;
    const y0=c.y;
    for(let wx=c.x-6;wx<=c.x+6;wx++)for(let wz=c.z-6;wz<=c.z+6;wz++){
      const lx=wx-bx,lz=wz-bz;
      if(lx<0||lx>=CH||lz<0||lz>=CH)continue;
      const edge=Math.max(Math.abs(wx-c.x),Math.abs(wz-c.z))===6;
      for(let y=y0-1;y<=y0+5;y++){
        const shell=edge||y===y0-1||y===y0+5;
        b[lx+lz*CH+y*256]=shell?
          (hash3(wx,y,wz)<0.18?MOSSY:STONEBRICK):AIR;
      }
      // portal frames + prefilled eyes
      const dx=wx-c.x,dz=wz-c.z;
      for(let i=0;i<12;i++){
        if(FRAME_OFF[i][0]===dx&&FRAME_OFF[i][1]===dz){
          b[lx+lz*CH+y0*256]=hash2(c.x*31+i,c.z*37-i)<0.58?ENDFRAMEEYE:ENDFRAME;
        }
      }
    }
  }
}
// --- villages and dungeons: planned per region from the seed, so every player gets the same ones ------
// A plan holds, per chunk, a list of (cell, block). +1024 means: only where there is no cave, +2048: only where there is one.
const VR=320,DR=64,VILL=new Map(),DUNG=new Map(),LOOT_AT=new Map(),SPAWN_AT=new Map(); // chest place -> [kind, seed]; spawner place -> monster
const PROF=['Farmer','Smith','Librarian','Butcher','Fletcher','Mason'];
function planPut(pl){return (x,y,z,t)=>{
  if(y<1||y>=WH)return;
  const k=ckey(x>>4,z>>4);let l=pl.b.get(k);
  if(!l)pl.b.set(k,l=[]);
  l.push((x&15)+(z&15)*16+y*256,t);
};}
function villageNear(x,z){return villageAt(Math.floor(x/VR),Math.floor(z/VR));}
let PIER=null;const SIGN_AT=new Map(); // place -> what is written on a sign that came with the land
function pierAt(bx,bz){ // the harbour where everyone begins: a stone quay, a pier with a crane, a boathouse, a workshop, a fishing boat, a breakwater with a lighthouse
  if(bx<PORT.x-46||bx>PORT.x+190||Math.abs(bz-PORT.z)>64)return null;return PIER||(PIER=makePier(heightAt));
}
function makePier(ground){ // the page itself only wants to know what is written and what lies in the chests: it gives a flat ground, which is quick
  const plan={b:new Map()},HM=new Map(),raw=planPut(plan),Y=SEA+1,put=(x,h,z,t)=>raw(x,Y+h,z,t),H=(x,z)=>{const k=x*4096+z;let h=HM.get(k);if(h===undefined)HM.set(k,h=ground(x,z)-Y);return h;},R=(x,h,z)=>hash2(x*13+h*7,z*17-h*5); // h=0 is the floor of the quay, one above the water
  const box=(a,b,c,d,e,f,t)=>{for(let x=a;x<=b;x++)for(let h=c;h<=d;h++)for(let z=e;z<=f;z++){const q=typeof t==='function'?t(x,h,z):t;if(q!==undefined)put(x,h,z,q);}};
  const foot=(x,z,t,from=-1,to=-18)=>{for(let h=from;h>=to;h--)put(x,h,z,3072+(typeof t==='function'?t(x,h,z):t));}; // down to the ground: 3072 and up only takes the place of air and water
  const lamp=(x,z,t=FENCE)=>{put(x,1,z,t);put(x,2,z,FENCE);put(x,3,z,LANT);},sign=(x,h,z,d,...l)=>{put(x,h,z,SIGN+d);SIGN_AT.set(x+','+(Y+h)+','+z,l);};
  const chest=(x,h,z,d)=>{put(x,h,z,CHEST+d);LOOT_AT.set(x+','+(Y+h)+','+z,['harbour',(hash2(x*7+1,z*13-5)*1e9)|0]);};
  const stone=(x,h,z)=>{const r=R(x,h,z);return r<0.5?STONEBRICK:r<0.8?COBBLE:MOSSY;},rock=(x,h,z)=>{const r=R(x,h,z);return r<0.45?STONE:r<0.8?COBBLE:MOSSY;};
  const crate=(x,h,z)=>put(x,h,z,[BPLANK,SPLANK,JPLK,HAY][R(x,h+3,z)*4|0]);
  // the quay
  const X0=4037,X1=4053,Z0=926,Z1=963;
  for(let x=X0-1;x<=X1;x++)for(let z=Z0;z<=Z1;z++){
    const e=x===X1||z===Z0||z===Z1||x===X0-1,way=Math.abs(z-945)<3||Math.abs(x-4050)<2;
    put(x,0,z,e?STONEBRICK:way?STONEBRICK:R(x,0,z)<0.3?GRAVEL:COBBLE);foot(x,z,stone,-1,-6);for(let h=1;h<=12;h++)put(x,h,z,AIR);
  }
  for(let z=Z0;z<=Z1;z+=1)if((z<940||z>951))put(X1,1,z,(z-Z0)%6===0?STONEBRICK:(z-Z0)%6===3?SPRUCELOG:AIR); // bollards at the edge
  for(const z of [932,938,956])put(X1,2,z,LANT);
  for(const [x,z] of [[4040,942],[4040,949],[4047,938],[4048,952]])lamp(x,z,STONEBRICK);
  for(let x=4035;x>=4016;x--){for(let w=-1;w<=1;w++){const h=H(x,945+w);put(x,h,945+w,R(x,1,w)<0.7?GRAVEL:COBBLE);for(let k=1;k<4;k++)put(x,h+k,945+w,AIR);}if(x%8===0){const h=H(x,943);put(x,h+1,943,FENCE);put(x,h+2,943,FENCE);put(x,h+3,943,LANT);}} // the way inland
  // houses: walls, a roof along x, open to the east if they say so
  const house=(a,b,c,d,w,wall,post,roof,{floor=SPLANK,open=false}={})=>{
    for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){
      const ex=x===a||x===b,ez=z===c||z===d;if(floor)put(x,0,z,ex||ez?STONEBRICK:floor);
      for(let h=1;h<=w;h++)if(ex&&ez||open&&x===b&&ez)put(x,h,z,post);else if(open&&x===b)put(x,h,z,AIR);else put(x,h,z,ex||ez?h===w?post===LOG?PLANKS:SPLANK:wall:AIR);
    }
    const n=d-c+3;for(let i=0;i<n;i++){
      const z=c-1+i,up=Math.min(i,n-1-i),mid=n%2&&i===(n>>1);
      for(let x=a-1;x<=b+1;x++){put(x,w+up,z,mid?MATS[roof]:stairId(roof,i<n/2?2:0,0));if(x>=a&&x<=b)for(let h=w+(i?1:0);h<w+up;h++)if(i&&i<n-1)put(x,h,z,x===a||x===b?wall:AIR);}
    }
  };
  // the harbour office
  house(4039,4047,928,934,3,CALC,SPRUCELOG,14);
  for(const x of [4041,4042,4045])put(x,2,934,GLASS);for(const z of [930,931,932]){put(4047,2,z,GLASS);put(4039,2,z,GLASS);}for(const x of [4041,4043,4045])put(x,2,928,GLASS);
  put(4043,1,934,DOORB+0);put(4043,2,934,DOORT+0);put(4044,3,935,LANTH);sign(4042,3,935,0,'','HARBOUR OFFICE');put(4043,4,931,SPLANK);
  chest(4040,1,929,2);put(4041,1,929,SHELF);put(4041,2,929,SHELF);put(4042,1,929,SHELF);put(4044,1,929,LECT+0);put(4046,1,929,SPLANK);put(4046,2,929,CANDL+2);put(4046,1,930,SPLANK);put(4046,2,930,FPOT+1);put(4045,1,930,stairId(4,3,0));put(4040,1,932,BEDH);put(4040,1,933,BEDF);put(4043,3,930,LANTH);
  put(4041,7,931,FENCE);for(let h=8;h<=11;h++)put(4041,h,931,BARS);put(4040,10,931,BARS);put(4042,10,931,BARS);put(4041,12,931,LANT); // the aerial
  for(const x of [4040,4041,4045,4046])put(x,1,935,x%2?FPOT+2:LEAVES);
  // the workshop, where torpedoes are looked after
  house(4038,4048,955,962,4,BRICK,LOG,4,{floor:STONE});
  for(let x=4042;x<=4044;x++)for(let h=1;h<=3;h++)put(x,h,955,AIR);for(const x of [4040,4046]){put(x,2,955,GLASS);put(x,3,955,GLASS);}for(const z of [957,958,959,960])for(const x of [4038,4048])put(x,2,z,GLASS);
  sign(4043,4,954,2,'','WORKSHOP');put(4041,4,954,LANTH);put(4045,4,954,LANTH);
  for(let x=4041;x<=4044;x++)put(x,2,959,x===4044?WOOLR:IRONBLK);for(const x of [4041,4043])put(x,1,959,BARS);put(4040,2,959,BARS);
  put(4039,1,961,CRAFT);put(4040,1,961,FURN+2);put(4041,1,961,FURN+2);put(4043,1,961,ANVIL);chest(4045,1,961,2);chest(4047,1,961,2);put(4047,1,956,COPO);put(4047,1,957,IRONBLK);put(4047,2,956,COMP);put(4043,5,958,LANTH);put(4043,6,958,FENCE);put(4039,1,956,COMP);
  // a stall with fish, seen from the pier
  for(const x of [4040,4043])for(const z of [937,940])for(let h=1;h<=2;h++)put(x,h,z,FENCE);
  for(let x=4039;x<=4044;x++)for(let z=937;z<=940;z++)put(x,3,z,x%2?WOOLR:WOOLW);
  for(let x=4041;x<=4042;x++){put(x,1,940,slabTop(4));put(x,1,937,COMP);}put(4040,1,938,slabTop(4));put(4043,1,938,slabTop(4));put(4041,2,940,FPOT+1);put(4042,2,940,CAKE);chest(4040,1,939,3);
  // benches, crates, plants
  for(const z of [933,934])put(4051,1,z,stairId(4,3,0));for(const z of [932,935])put(4051,1,z,FPOT+3);for(const z of [952,953])put(4050,1,z,stairId(4,3,0));
  for(const [x,z,n] of [[4051,960,2],[4051,961,3],[4050,961,1],[4052,960,1],[4049,929,2],[4049,928,1],[4050,928,1]])for(let h=1;h<=n;h++)crate(x,h,z);
  // the gate of the pier
  for(const z of [940,950])for(let h=1;h<=5;h++)put(4053,h,z,h===1?STONEBRICK:SPRUCELOG);for(let z=939;z<=951;z++){put(4053,6,z,SPLANK);put(4053,7,z,slabItem(14));}for(let z=941;z<=949;z++)put(4053,5,z,z===941||z===949?LANTH:AIR);
  sign(4052,6,944,1,'','BLOCKCRAFT','HARBOUR');sign(4052,6,946,1,'','SUBMARINES');sign(4052,6,947,1,'','AND BOATS');
  // the pier
  const [,PE]=PORT.pier,PZ=948,END=4108,pile=(x,z,top=-1)=>foot(x,z,(a,h,c)=>h<-3&&R(a,h,c)<0.35?MOSSY:SPRUCELOG,top);
  for(let x=X1+1;x<=END;x++)for(let z=943;z<=PZ;z++){
    put(x,0,z,z===943||z===PZ?SPLANK:x%8===4?SPLANK:PLANKS);if(z===943||z===PZ)put(x,-1,z,SPRUCELOG);else if(x%6===0)put(x,-1,z,SPRUCELOG);
    if(x%6===0&&(z===943||z===PZ)){pile(x,z,-2);if(z===PZ||x%12===0)put(x,1,z,SPRUCELOG);if(z===PZ&&x%12===0)put(x,2,z,LANT);if(z===943&&x%12===0&&H(x,z)<-7)put(x,-5,z,SEALAN);}
    else if(z===PZ&&(x<4068||x>4094&&x<4100))put(x,1,z,FENCE);
  }
  // deck beside it for the crane, and the head of the pier
  const deck=(a,b,c,d)=>{for(let x=a;x<=b;x++)for(let z=c;z<=d;z++){const e=x===a||x===b||z===d;put(x,0,z,e?SPLANK:PLANKS);if(e)put(x,-1,z,SPRUCELOG);if((x===a||x===b||(x-a)%6===0)&&(z===d||(z-c)%5===2))pile(x,z,-2);}};
  deck(4079,4094,949,957);deck(4100,END,949,957);
  for(let x=4079;x<=4094;x++)if(x!==4080&&x!==4081)put(x,1,957,x===4079||x===4094?SPRUCELOG:FENCE);for(const x of [4079,4094])put(x,2,957,LANT);
  for(let x=4100;x<=END;x++)put(x,1,957,x===4100||x===END?SPRUCELOG:FENCE);for(let z=943;z<957;z++)if(z<944||z>948)put(END,1,z,z===943?SPRUCELOG:FENCE);for(let z=944;z<=948;z++)put(END,1,z,FENCE);for(const z of [943,957])put(END,2,z,LANT);
  for(const z of [951,952,954,955])put(4106,1,z,stairId(4,3,0));put(4106,1,953,FPOT+1);
  for(let h=1;h<=11;h++)put(4104,h,953,h<3?SPRUCELOG:FENCE);for(let x=4101;x<=4103;x++)for(let h=9;h<=10;h++)put(x,h,953,h===9?WOOLW:WOOLB);put(4104,12,953,LANT); // the flag
  // the crane
  const cy=(x,h,z)=>put(x,h,z,WOOLY);
  for(const x of [4085,4089])for(const z of [950,954]){for(let h=1;h<=6;h++)cy(x,h,z);put(x,1,z,DSTI);}
  for(let h=2;h<=6;h+=2)for(let i=1;i<=3;i++){put(4085+i,h,954,BARS);put(4085,h,950+i,BARS);put(4089,h,950+i,BARS);}
  box(4084,4090,7,7,949,955,DSTI);for(let x=4084;x<=4090;x++)for(let z=949;z<=955;z++)if((x===4084||x===4090||z===955)&&(x!==4090||z!==950))put(x,8,z,BARS);
  for(let h=1;h<=8;h++)put(4090,h,950,h>6?LADDER+3:LADDER+3);put(4090,7,950,LADDER+3);put(4089,7,950,DSTI);
  box(4085,4086,8,10,950,952,(x,h,z)=>h===10?WOOLY:h===9?GLASS:WOOLY);put(4086,8,951,AIR);put(4086,9,951,AIR);box(4087,4087,8,12,951,952,WOOLY);
  for(let z=933;z<=958;z++){cy(4087,12,z);if(z>=942&&z<=955)cy(4087,15,z);if(z>=938&&z<942)cy(4087,14,z);if(z<938&&z>=935)cy(4087,13,z);if(z>=942&&z<=955)for(const h of [13,14])put(4087,h,z,(z+h)%3===0?WOOLY:BARS);else if(z>=938&&z<942)put(4087,13,z,BARS);}
  box(4086,4088,10,12,956,958,DSTI);put(4087,16,951,FENCE);put(4087,17,951,LANT);put(4087,11,933,LANTH);
  for(let h=6;h<=11;h++)put(4087,h,946,BARS);put(4087,5,946,IRONBLK);box(4086,4088,3,4,946,947,(x,h)=>x===4087?JPLK:BPLANK); // a crate on the hook
  // what goes aboard
  for(const z of [951,952]){put(4080,1,z,WOOLY);put(4080,2,z,slabItem(14));}sign(4081,1,951,3,'URANIUM','','KEEP AWAY');
  for(let x=4091;x<=4093;x++)put(x,2,953,x===4091?WOOLR:IRONBLK);put(4091,1,953,FENCE);put(4093,1,953,FENCE);put(4094,2,953,BARS);
  for(const [x,z,n] of [[4081,955,2],[4082,955,1],[4082,954,1],[4080,955,1],[4070,947,1],[4096,947,1],[4097,947,2],[4076,947,1]])for(let h=1;h<=n;h++)crate(x,h,z);
  chest(4092,1,956,0);chest(4093,1,956,0);put(4071,1,947,COMP);put(4077,1,947,COMP);
  for(const x of [4098,4068])for(let h=0;h>-5;h--)put(x,h,949,LADDER); // out of the water
  // the boathouse stands on piles, open to the sea
  const b0=4056,b1=4066,c0=953,c1=963;
  for(let x=X1+1;x<b0;x++)for(let z=949;z<=c1;z++){put(x,0,z,z%7===3?SPLANK:PLANKS);if(z===c1||x===X1+1&&z%5===0)foot(x,z,SPRUCELOG);}
  for(let x=b0;x<=b1;x++)for(let z=c0;z<=c1;z++){const wet=x>b0+2&&z>c0+1&&z<c1-1;if(!wet){put(x,0,z,SPLANK);if((x-b0)%5===0&&(z===c0||z===c1)||x===b0&&z%5===0)pile(x,z);}for(let h=1;h<=9;h++)put(x,h,z,AIR);}
  house(b0,b1,c0,c1,3,CPLANK,SPRUCELOG,14,{floor:null,open:true});
  for(let h=1;h<=2;h++)for(const z of [957,958])put(b0,h,z,AIR);for(const x of [4059,4063])for(const z of [c0,c1])put(x,2,z,GLASS);for(let z=c0+1;z<c1;z++)for(let h=4;h<=4+Math.min(z-c0,c1-z)-1;h++)put(b1,h,z,h===4?SPLANK:AIR);
  sign(b0-1,3,958,1,'','BOATHOUSE');put(b0-1,3,956,LANTH);put(4061,4,958,FENCE);put(4061,3,958,LANTH);for(let h=5;h<=8;h++)put(4061,h,958,FENCE);chest(4057,1,962,0);put(4057,1,961,COMP);put(4058,1,954,CRAFT);put(4057,1,954,SPLANK);put(4057,2,954,slabItem(3));for(let z=954;z<=962;z++)put(4058,4,z,z%3===0?SPRUCELOG:AIR);
  // a landing for small boats, and the fishing boat that lies at it
  for(let z=949;z<=952;z++)for(const x of [4069,4070]){put(x,0,z,PLANKS);if(z===952)pile(x,z);}put(4069,1,952,SPRUCELOG);
  const bx0=4074,half=z=>z>962?0:z>960?1:2;
  for(let z=950;z<=963;z++){const w=half(z);for(let x=bx0-w;x<=bx0+w;x++){const e=Math.abs(x-bx0)===w||z===950;put(x,-1,z,SPLANK);if(Math.abs(x-bx0)<w)put(x,-2,z,SPRUCELOG);put(x,0,z,e?WPLANK:AIR);if(e&&z>959)put(x,1,z,z===963?SPRUCELOG:slabItem(4));else if(e)put(x,1,z,AIR);}}
  box(bx0-1,bx0+1,0,2,953,956,(x,h,z)=>x===bx0&&z<956&&z>953?AIR:x===bx0&&z===956?h<2?AIR:CALC:h===1?GLASS:CALC);box(bx0-2,bx0+2,3,3,952,957,slabItem(12));
  for(let h=0;h<=8;h++)put(bx0,h,959,h<4?SPRUCELOG:FENCE);put(bx0,9,959,LANT);for(const x of [bx0-1,bx0+1])put(x,6,959,FENCE);for(let h=3;h<=5;h++)put(bx0,h,958,AIR);
  put(bx0+1,0,951,HAY);put(bx0-1,0,951,COMP);chest(bx0-1,0,958,0);put(bx0,4,954,FENCE);put(bx0,5,954,BARS);
  // over the beach to the breakwater, and the breakwater itself
  for(let z=904;z<Z0;z++)for(let x=4042;x<=4044;x++){put(x,0,z,z%4===0?SPLANK:PLANKS);foot(x,z,x===4043?SAND:SPRUCELOG,-1,-6);for(let h=1;h<4;h++)put(x,h,z,AIR);if(z%8===0&&x===4042){put(x,1,z,FENCE);put(x,2,z,LANT);}}
  sign(4041,1,926,0,'','LIGHTHOUSE','straight on');
  const L=[4102,906];
  for(let x=4042;x<=4116;x++)for(let z=892;z<=920;z++){
    const q=Math.hypot(Math.max(0,4046-x,x-L[0]),z-L[1]),out=x>L[0]-8?5.5:2.5,top=Math.round(-(q-out)*1.35+(R(x,3,z)-0.5)*1.6);if(q>out+13)continue;
    if(q<=out){put(x,0,z,Math.abs(z-L[1])<2||out>3?(R(x,2,z)<0.6?STONEBRICK:COBBLE):rock(x,0,z));foot(x,z,rock);if(q>out-1.2&&R(x,5,z)<0.25&&x>4048)put(x,1,z,rock(x,1,z));}
    else foot(x,z,rock,Math.min(top,0));
  }
  for(let x=4056;x<4094;x+=12){put(x,1,904,STONEBRICK);put(x,2,904,LANT);}
  // the lighthouse
  for(let h=1;h<=22;h++)for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
    const r=Math.hypot(a,b),x=L[0]+a,z=L[1]+b,wall=r<3.5&&r>=2.5,rail=r<5.3&&r>=4.3;
    if(h===19){if(r<5.3)put(x,h,z,a===0&&b===-2?LADDER:CALC);continue;}
    if(h>19){if(wall)put(x,h,z,a>1&&!b&&h<22?AIR:GLASS);else if(rail&&h===20)put(x,h,z,FENCE);else if(r<2.5)put(x,h,z,!a&&!b?h===20?STONEBRICK:SEALAN:AIR);continue;}
    if(wall)put(x,h,z,h===1?STONEBRICK:(h-2)%6<3?CALC:WOOLR);else if(r<2.5)put(x,h,z,a===0&&b===-2?LADDER:h===7||h===13?SPLANK:AIR);
  }
  put(L[0],19,L[1]-2,LADDER);for(let k=0;k<4;k++)for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(Math.hypot(a,b)<4.4-k*1.1)put(L[0]+a,23+k,L[1]+b,WOOLR);put(L[0],27,L[1],FENCE);
  for(const h of [4,10,16]){put(L[0]+3,h,L[1],GLASS);put(L[0],h,L[1]+3,GLASS);if(h>4)put(L[0]-3,h,L[1],GLASS);}
  put(L[0]-3,1,L[1],DOORB+2);put(L[0]-3,2,L[1],DOORT+2);put(L[0]-4,3,L[1]-1,LANTH);put(L[0]-3,3,L[1]-1,STONEBRICK);put(L[0]-4,4,L[1]-1,slabItem(2));sign(L[0]-4,2,L[1]+1,1,'','LIGHTHOUSE');
  put(L[0]+1,1,L[1]+1,CRAFT);chest(L[0]-1,1,L[1]+1,0);put(L[0]+1,8,L[1]+1,SHELF);put(L[0]-1,8,L[1]+1,BEDH);put(L[0]-1,8,L[1],BEDF);for(const h of [6,12,18])put(L[0],h,L[1],LANTH);
  for(const h of [7,13])put(L[0],h,L[1],SPLANK);
  // buoys: red ones to the north, green ones to the south of the way out
  for(let x=4128;x<=4224;x+=32)for(const [z,t] of [[922,WOOLR],[957,WOOLG]]){put(x,-1,z,t);put(x,0,z,t);put(x,1,z,LANT);}
  // BROUGHT: a house that players had begun on the beach of the world before, block for block
  box(4026,4040,0,10,912,925,(x,h,z)=>h>H(x,z)?AIR:undefined);
  {const l=[4028,0,913,8,4030,0,913,8,4033,0,914,8,4032,0,917,8,4037,0,918,8,4033,0,919,8,4030,0,920,8,4031,0,921,8,4031,0,922,8,4032,0,922,8,4034,0,923,8,4028,1,913,8,4029,1,913,8,4030,1,913,8,4031,1,913,8,4032,1,913,8,4033,1,913,8,4034,1,913,8,4035,1,913,8,4036,1,913,8,4037,1,913,8,4038,1,913,8,4028,1,914,8,4029,1,914,8,4030,1,914,8,4031,1,914,8,4032,1,914,8,4033,1,914,8,4034,1,914,8,4035,1,914,8,4036,1,914,8,4037,1,914,8,4038,1,914,8,4028,1,915,8,4029,1,915,8,4030,1,915,8,4031,1,915,8,4032,1,915,8,4033,1,915,8,4034,1,915,8,4035,1,915,8,4036,1,915,8,4037,1,915,8,4038,1,915,8,4027,1,916,8,4028,1,916,8,4029,1,916,8,4030,1,916,8,4031,1,916,8,4032,1,916,8,4033,1,916,8,4034,1,916,8,4035,1,916,8,4036,1,916,8,4037,1,916,8,4038,1,916,8,4029,1,917,8,4030,1,917,8,4031,1,917,8,4032,1,917,8,4033,1,917,8,4034,1,917,8,4035,1,917,8,4036,1,917,8,4037,1,917,8,4038,1,917,8,4029,1,918,8,4030,1,918,8,4031,1,918,8,4032,1,918,8,4033,1,918,8,4034,1,918,8,4035,1,918,8,4036,1,918,8,4037,1,918,8,4038,1,918,8,4039,1,918,790,4029,1,919,8,4030,1,919,8,4031,1,919,8,4032,1,919,8,4033,1,919,8,4034,1,919,8,4035,1,919,8,4036,1,919,8,4037,1,919,8,4038,1,919,8,4039,1,919,790,4029,1,920,8,4030,1,920,8,4031,1,920,8,4032,1,920,8,4033,1,920,8,4034,1,920,8,4035,1,920,8,4036,1,920,8,4037,1,920,8,4038,1,920,8,4029,1,921,8,4030,1,921,8,4031,1,921,8,4032,1,921,8,4033,1,921,8,4034,1,921,8,4035,1,921,8,4036,1,921,8,4037,1,921,8,4038,1,921,8,4029,1,922,8,4030,1,922,8,4031,1,922,8,4032,1,922,8,4033,1,922,8,4034,1,922,8,4035,1,922,8,4036,1,922,8,4037,1,922,8,4038,1,922,8,4029,1,923,8,4030,1,923,8,4031,1,923,8,4032,1,923,8,4033,1,923,8,4034,1,923,8,4035,1,923,8,4036,1,923,8,4037,1,923,8,4038,1,923,8,4032,1,924,8,4033,1,924,8,4034,1,924,8,4035,1,924,8,4036,1,924,8,4037,1,924,8,4038,1,924,8,4028,2,913,8,4029,2,913,8,4030,2,913,8,4031,2,913,8,4032,2,913,8,4033,2,913,8,4034,2,913,8,4035,2,913,8,4036,2,913,8,4037,2,913,8,4038,2,913,8,4028,2,914,8,4038,2,914,8,4028,2,915,8,4038,2,915,8,4028,2,916,8,4038,2,916,8,4028,2,917,8,4038,2,917,8,4028,2,918,8,4038,2,918,91,4028,2,919,8,4038,2,919,92,4028,2,920,8,4038,2,920,8,4028,2,921,8,4038,2,921,8,4028,2,922,8,4038,2,922,8,4028,2,923,8,4038,2,923,8,4028,2,924,8,4029,2,924,8,4030,2,924,8,4031,2,924,8,4032,2,924,8,4033,2,924,8,4034,2,924,8,4035,2,924,8,4036,2,924,8,4037,2,924,8,4038,2,924,8,4028,3,913,8,4029,3,913,8,4030,3,913,8,4031,3,913,8,4032,3,913,8,4033,3,913,10,4034,3,913,10,4035,3,913,10,4036,3,913,8,4037,3,913,8,4038,3,913,8,4028,3,914,8,4038,3,914,8,4028,3,915,8,4038,3,915,8,4028,3,916,8,4038,3,916,8,4028,3,917,8,4038,3,917,10,4028,3,918,8,4038,3,918,99,4028,3,919,10,4038,3,919,100,4028,3,920,10,4038,3,920,10,4028,3,921,10,4038,3,921,8,4028,3,922,10,4038,3,922,8,4028,3,923,8,4038,3,923,8,4028,3,924,8,4029,3,924,8,4030,3,924,8,4031,3,924,8,4032,3,924,8,4033,3,924,10,4034,3,924,10,4035,3,924,10,4036,3,924,8,4037,3,924,8,4038,3,924,8,4028,4,913,8,4029,4,913,8,4030,4,913,8,4031,4,913,8,4032,4,913,8,4033,4,913,10,4034,4,913,10,4035,4,913,10,4036,4,913,8,4037,4,913,8,4038,4,913,8,4028,4,914,8,4038,4,914,8,4028,4,915,8,4038,4,915,8,4028,4,916,8,4038,4,916,8,4028,4,917,8,4038,4,917,10,4028,4,918,8,4038,4,918,10,4028,4,919,10,4038,4,919,10,4028,4,920,10,4038,4,920,10,4028,4,921,10,4038,4,921,8,4028,4,922,10,4038,4,922,8,4028,4,923,8,4038,4,923,8,4028,4,924,8,4029,4,924,8,4030,4,924,8,4031,4,924,8,4032,4,924,8,4033,4,924,10,4034,4,924,10,4035,4,924,10,4036,4,924,8,4037,4,924,8,4038,4,924,8,4028,5,913,8,4029,5,913,8,4030,5,913,8,4031,5,913,8,4032,5,913,8,4033,5,913,8,4034,5,913,8,4035,5,913,8,4036,5,913,8,4037,5,913,8,4038,5,913,8,4028,5,914,8,4038,5,914,8,4028,5,915,8,4038,5,915,8,4028,5,916,8,4038,5,916,8,4028,5,917,8,4038,5,917,8,4028,5,918,8,4038,5,918,8,4028,5,919,8,4038,5,919,8,4028,5,920,8,4038,5,920,8,4028,5,921,8,4038,5,921,8,4028,5,922,8,4038,5,922,8,4028,5,923,8,4038,5,923,8,4028,5,924,8,4029,5,924,8,4030,5,924,8,4031,5,924,8,4032,5,924,8,4033,5,924,8,4034,5,924,8,4035,5,924,8,4036,5,924,8,4037,5,924,8,4038,5,924,8,4029,6,914,789,4030,6,914,789,4031,6,914,789,4032,6,914,789,4033,6,914,789,4035,6,914,788,4036,6,914,789,4037,6,914,790,4029,6,915,788,4037,6,915,790,4029,6,916,788,4037,6,916,790,4029,6,917,788,4037,6,917,790,4029,6,918,788,4037,6,918,790,4038,6,918,789,4029,6,919,788,4037,6,919,790,4029,6,920,788,4037,6,920,790,4029,6,921,788,4037,6,921,790,4029,6,922,788,4037,6,922,790,4029,6,923,787,4030,6,923,787,4031,6,923,787,4032,6,923,787,4033,6,923,787,4034,6,923,787,4035,6,923,787,4036,6,923,787,4037,6,923,790];for(let i=0;i<l.length;i+=4)put(l[i],l[i+1],l[i+2],l[i+3]);}
  // END BROUGHT
  return plan;
}
const VTRY=new Map(),VSPOT=new Map();
function villageAt(rx,rz){
  const k=rx+','+rz;let v=VILL.get(k);
  if(v!==undefined)return v;
  const s=villageSpot(rx,rz);v=s?makeVillage(s.x,s.z):null;
  VILL.set(k,v);
  return v;
}
function villageSpot(rx,rz,few=0){ // only where it is, not its houses. few: look at so many places and come back later (undefined for now)
  const k=rx+','+rz;let v=VSPOT.get(k);
  if(v!==undefined)return v;
  v=null;
  for(let i=few?VTRY.get(k)|0:0,m=0;i<24&&!v;i++,m++){
    if(few&&m>=few){VTRY.set(k,i);return undefined;}
    const x=rx*VR+56+((hash2(rx*131+i*7,rz*57-i*3)*(VR-112))|0),z=rz*VR+56+((hash2(rx*37-i*5,rz*211+i*11)*(VR-112))|0);
    let lo=999,hi=0,ok=true;
    for(let r=0;r<=32&&ok;r+=8)for(let a=-r;a<=r&&ok;a+=8)for(let b=-r;b<=r;b+=Math.abs(a)===r?8:Math.max(8,2*r)){
      const h=heightAt(x+a,z+b);lo=Math.min(lo,h);hi=Math.max(hi,h);
      if(hi-lo>(r<17?8:15)||lo<=SEA+1||hi>ROCKLINE-12){ok=false;break;}
      const q=riverInfo(x+a,z+b);if(q&&q.rel<1.6){ok=false;break;}
    }
    if(ok)v={x,z};
  }
  VTRY.delete(k);VSPOT.set(k,v);
  return v;
}
function makeVillage(X,Z){
  const v={x:X,z:Z,y:heightAt(X,Z),b:new Map(),used:new Set(),homes:[]},put=planPut(v),bio=biomeAt(X,Z),H=heightAt,R=(a,b)=>hash2(X*3+a*71,Z*5+b*53);
  const sandy=bio===B_DESERT,cold=bio===B_TUNDRA,post=sandy?SANDSTONE:cold?SPRUCELOG:LOG,wall=sandy?SANDSTONE:PLANKS,low=sandy?SANDSTONE:COBBLE,roof=sandy||cold?STAIR+4:STAIR,ridge=sandy||cold?COBBLE:PLANKS;
  const use=(x,z,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++)v.used.add((x+a)+','+(z+b));};
  const wet=(x,z)=>{const q=riverInfo(x,z);return H(x,z)<=SEA||!!(q&&q.rel<1.05);};
  const road=(x,z)=>{const h=H(x,z);if(wet(x,z))return;put(x,h,z,GRAVEL);put(x,h+1,z,AIR);put(x,h+2,z,AIR);put(x,h+3,z,AIR);use(x,z,2);};
  for(let i=-31;i<=31;i++)for(let w=-1;w<=1;w++){road(X+i,Z+w);road(X+w,Z+i);}
  // the plan of a building is drawn with its door to the south and then turned k quarter turns
  const lot=(cx,cz,k)=>({w:(x,z)=>{for(let i=0;i<k;i++)[x,z]=[-z,x];return [cx+x,cz+z];},d:d=>(d+k)&3});
  const fits=(L,hx,hz)=>{
    let lo=999,hi=0;
    for(let x=-hx-1;x<=hx+1;x++)for(let z=-hz-1;z<=hz+2;z++){const [a,b]=L.w(x,z);if(wet(a,b)||v.used.has('#'+a+','+b))return false;const h=H(a,b);lo=Math.min(lo,h);hi=Math.max(hi,h);}
    if(hi-lo>5)return false;
    for(let x=-hx-1;x<=hx+1;x++)for(let z=-hz-1;z<=hz+2;z++){const [a,b]=L.w(x,z);v.used.add('#'+a+','+b);use(a,b,1);}
    return true;
  };
  const ground=(a,b,y,t)=>{for(let q=Math.min(y,H(a,b)-1);q<y;q++)put(a,q,b,low);put(a,y,b,t);};
  const house=(L,hx,hz,prof)=>{
    if(!fits(L,hx,hz))return false;
    const [fx,fz]=L.w(0,hz+1),y=H(fx,fz),at=(x,h,z,t)=>{const [a,b]=L.w(x,z);put(a,y+h,b,t);};
    for(let x=-hx-1;x<=hx+1;x++)for(let z=-hz-1;z<=hz+1;z++)for(let h=1;h<=hz+6;h++)at(x,h,z,AIR);
    for(let x=-hx;x<=hx;x++)for(let z=-hz;z<=hz;z++){
      const [a,b]=L.w(x,z),ex=Math.abs(x)===hx,ez=Math.abs(z)===hz;
      ground(a,b,y,ex||ez?low:prof===1?COBBLE:PLANKS);
      if(ex&&ez)for(let h=1;h<=3;h++)at(x,h,z,post);
      else if(ex||ez){at(x,1,z,low);at(x,2,z,(ex?z===0||(hz>2&&Math.abs(z)===1):Math.abs(x)===(hx>2?2:9)||(z<0&&x===0&&prof!==2))?GLASS:wall);at(x,3,z,wall);}
    }
    for(let z=-hz-1;z<=hz+1;z++){
      const up=hz+1-Math.abs(z);
      for(let x=-hx-1;x<=hx+1;x++){
        at(x,3+up,z,z===0?ridge:roof+L.d(z<0?2:0));
        if(Math.abs(x)===hx)for(let h=4;h<3+up;h++)at(x,h,z,wall);
      }
    }
    ground(fx,fz,y,GRAVEL);
    { // a way from the door to the road
      let [a,b]=L.w(0,hz+2);road(a,b);
    }
    at(0,1,hz,DOORB+L.d(0)*2);at(0,2,hz,DOORT+L.d(0)*2);
    at(1,2,hz+1,TORCHW+L.d(0));at(hx-1,3,-hz+1,TORCHW+L.d(0));
    const chest=(x,z,kind)=>{const [a,b]=L.w(x,z);put(a,y+1,b,CHEST+L.d(0));LOOT_AT.set(a+','+(y+1)+','+b,[kind,(hash2(a*7+1,b*13-5)*1e9)|0]);};
    if(prof===1){at(-hx+1,1,-hz+1,FURN+L.d(0));at(-hx+2,1,-hz+1,FURN+L.d(0));at(-hx+1,1,0,CRAFT);chest(hx-1,-hz+1,'smith');}
    else if(prof===2){for(let x=-hx+1;x<hx-1;x++)for(let h=1;h<=2;h++)at(x,h,-hz+1,SHELF);at(hx-1,1,0,CRAFT);chest(hx-1,-hz+1,'books');}
    else{at(-hx+1,1,-hz+1,BEDH);at(-hx+1,1,-hz+2,BEDF);if(prof===5)at(hx-1,1,-hz+1,STONEBRICK);else if(prof===4)at(hx-1,1,-hz+1,CRAFT);else if(prof===3)at(hx-1,1,-hz+1,FURN+L.d(0));else chest(hx-1,-hz+1,'home');}
    const c=L.w(0,0),o=L.w(0,hz+2),dr=L.w(0,hz);
    v.homes.push({x:c[0],y:y+1,z:c[1],fx:o[0],fz:o[1],dx:dr[0],dz:dr[1],prof});
    return true;
  };
  const farm=(L,n)=>{
    if(!fits(L,3,3))return false;
    const [fx,fz]=L.w(0,4),y=H(fx,fz);
    for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
      const [a,b]=L.w(x,z),e=Math.abs(x)===3||Math.abs(z)===3;
      for(let h=1;h<=5;h++)put(a,y+h,b,AIR);
      ground(a,b,y,e?post:x===0?WATER:FARMW);
      if(x===0&&!e)put(a,y-1,b,low);
      if(!e&&x){const s=Math.min(7,3+((R(x+n*9,z)*8)|0));put(a,y+1,b,n===1||(n===2&&x>0)?WHEAT+s:(n===2?CARC:POTC)+(s>>1));}
    }
    const [a,b]=L.w(-3,3);put(a,y+1,b,HAY);
    return true;
  };
  // plots along the four roads, two rows deep
  const lots=[];
  for(const s of [-1,1])for(const [q,o] of [[10,7],[21,7]])for(const t of [-1,1])lots.push([s*q,t*o,t<0?0:2],[t*o,s*(q+9),t<0?3:1]);
  lots.forEach((l,i)=>l.push(R(i,4)));lots.sort((a,b)=>a[3]-b[3]);
  const want=[1,2,-1,0,3,-2,4,5,-3,0,4];
  for(const p of want){
    while(lots.length){const [a,b,k]=lots.shift(),L=lot(X+a,Z+b,k);if(p<0?farm(L,-p):p===1||p===2?house(L,3,2,p):house(L,2,2,p))break;}
  }
  // the well in the middle, lamps around it
  const y=v.y;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
    const r=Math.max(Math.abs(a),Math.abs(b));
    for(let h=1;h<=6;h++)put(X+a,y+h,Z+b,AIR);
    if(r>1)ground(X+a,Z+b,y,GRAVEL);
    else{for(let h=-3;h<=0;h++)put(X+a,y+h,Z+b,r?low:h===-3?low:WATER);if(r){put(X+a,y+1,Z+b,low);if(a&&b){put(X+a,y+2,Z+b,FENCE);put(X+a,y+3,Z+b,FENCE);}}else put(X,y+1,Z,WATER);put(X+a,y+4,Z+b,sandy?SANDSTONE:r?COBBLE:GLOWSTONE);}
  }
  for(const [a,b] of [[4,4],[-4,4],[4,-4],[-4,-4],[16,3],[-16,-3],[3,-16],[-3,16],[28,3],[-28,-3],[3,28],[-3,-28]]){
    if(v.used.has('#'+(X+a)+','+(Z+b))||wet(X+a,Z+b))continue;
    const h=H(X+a,Z+b);use(X+a,Z+b,2);
    put(X+a,h+1,Z+b,FENCE);put(X+a,h+2,Z+b,FENCE);put(X+a,h+3,Z+b,TORCH);
  }
  return v.homes.length>=4?v:null;
}
function dungeonAt(rx,rz){
  const k=rx+','+rz;let d=DUNG.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let i=0;i<24&&!d;i++){
    const x=rx*DR+8+((hash2(rx*71+i*13,rz*19+i)*(DR-16))|0),z=rz*DR+8+((hash2(rx*23-i,rz*91+i*17)*(DR-16))|0),y=10+((hash2(rx*5+i*31,rz*7-i*29)*(SEA-14))|0);
    if(y>heightAt(x,z)-14)continue;
    const s=nearestStronghold(x,z);if(Math.hypot(s.x-x,s.z-z)<16)continue;
    let open=0;
    for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2)if(Math.max(Math.abs(a),Math.abs(b))===4&&cave3(x+a,y+1,z+b)>0.75)open++;
    if(open<2||open>7)continue; // it has to touch a cave, or nobody would ever find it
    d={x,y,z,b:new Map(),mob:['zombie','skeleton','spider','zombie'][(hash2(x*3,z*7)*4)|0]};
    const put=planPut(d);
    for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)for(let h=-1;h<=4;h++){
      const e=Math.max(Math.abs(a),Math.abs(b))===4,t=hash3(x+a,y+h,z+b)<(h<0?0.7:0.35)?MOSSY:COBBLE;
      put(x+a,y+h,z+b,h<0?t:e||h===4?t|1024:AIR);
    }
    put(x,y,z,SPAWNER);SPAWN_AT.set(x+','+y+','+z,d.mob);
    for(let n=0,q=(hash2(x,z*3)*4)|0;n<2;n++,q=(q+1+((hash2(z,x*3)*3)|0))&3){
      const o=((hash2(x+n*9,z-n*5)*5)|0)-2,a=HD[q][0]*3+(HD[q][0]?0:o),b=HD[q][1]*3+(HD[q][1]?0:o);
      put(x+a,y,z+b,CHEST+q);LOOT_AT.set((x+a)+','+y+','+(z+b),['dungeon',(hash2(x*11+n,z*17-n)*1e9)|0]);
    }
  }
  DUNG.set(k,d);
  return d;
}
// ---- shipwrecks: in the sea, the hull under water, the cabin and what is left of the mast above it ----
const SR=1536,SHIPS=new Map();
const MR=192,MINES=new Map(),TR=288,TEMPLES=new Map();
const nearStart=(x,z,r)=>Math.hypot(x-START.x,z-START.z)<r||Math.hypot(x-PORT.x,z-PORT.z)<r; // the land round the start stays calm and open
// ---- mineshafts: a ladder shaft with a little roof, and under it timbered tunnels with rails, webs and chests ----
function mineAt(rx,rz){
  const k=rx+','+rz;let d=MINES.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<16&&!d&&hash2(rx*61+7,rz*43-3)<0.7;n++){
    const X=rx*MR+46+((hash2(rx*37+n*5,rz*53-n)*(MR-92))|0),Z=rz*MR+46+((hash2(rx*19-n*7,rz*67+n)*(MR-92))|0),H=heightAt(X,Z),y=SEA-38+((hash2(X,Z*3)*14)|0),r=riverInfo(X,Z),s=nearestStronghold(X,Z),v=villageNear(X,Z);
    if(H<SEA+4||H>SEA+60||y>H-16||(r&&r.rel<2)||nearStart(X,Z,150)||Math.hypot(s.x-X,s.z-Z)<70||(v&&Math.hypot(v.x-X,v.z-Z)<75))continue;
    if(HD.some(([a,b])=>Math.abs(heightAt(X+a*3,Z+b*3)-H)>2))continue;
    const put=planPut(d={x:X,y,z:Z,h:H,b:new Map(),spawn:[]}),A=2048;
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){put(X+a,y-1,Z+b,PLANKS|A);for(let h=0;h<4;h++)put(X+a,y+h,Z+b,AIR);}
    for(const [a,b] of [[-3,-2],[3,-2],[-3,3],[3,3]]){for(let h=0;h<3;h++)put(X+a,y+h,Z+b,FENCE);put(X+a,y+3,Z+b,PLANKS);}
    const last=[];
    for(let h=y;h<=H;h++){ // the way down, lined with planks
      put(X,h,Z-3,LADDER);put(X,h,Z-4,PLANKS);
      if(h>y+3){put(X-1,h,Z-3,PLANKS);put(X+1,h,Z-3,PLANKS);put(X,h,Z-2,PLANKS);}
    }
    for(let a=-1;a<=1;a++)for(let b=-4;b<=-2;b++){for(let h=1;h<=3;h++)put(X+a,H+h,Z+b,AIR);put(X+a,H+4,Z+b,SLAB);if(a||b!==-3)put(X+a,H,Z+b,PLANKS);}
    for(const a of [-1,1])for(const b of [-4,-2])for(let h=1;h<=3;h++)put(X+a,H+h,Z+b,FENCE);
    put(X,H+1,Z-4,TORCH);put(X-2,y,Z+2,TORCH);
    const chest=(x,h,z,q)=>last.push(()=>{put(x,h-1,z,PLANKS);put(x,h,z,CHEST+q);put(x,h+1,z,AIR);LOOT_AT.set(x+','+h+','+z,['mine',(hash2(x*17+5,z*13-h)*1e9)|0]);});
    chest(X+2,y,Z+3,2);
    const x0=rx*MR+4,x1=x0+MR-8,z0=rz*MR+4,z1=z0+MR-8,todo=HD.map((q,i)=>[X+q[0]*3,Z+q[1]*3,y,i,0]);let made=0;
    while(todo.length&&made<26){
      let [x,z,h,q,dep]=todo.shift();made++;
      const D=HD[q],S=HD[(q+1)%4],R=i=>hash3(x*3+i,h+dep*7,z*3-i),L=16+((R(1)*20)|0),slope=R(2)<0.35&&dep?(R(3)<0.5?-1:1):0,far=5+((R(4)*6)|0),box=R(5)<0.34?6+((R(6)*(L-8))|0):-1;let i=1,ok=true;
      for(;i<=L;i++){
        const a=x+D[0]*i,b=z+D[1]*i;
        if(a<x0||a>x1||b<z0||b>z1||(dep&&Math.abs(a-X)<5&&Math.abs(b-Z+1)<6)||(i%4===1&&heightAt(a+D[0]*4,b+D[1]*4)<h+11)){ok=false;break;}
        const st=slope&&i>far&&i<=far+4&&h+slope>SEA-50&&h+slope<SEA-14;
        if(st)h+=slope;
        for(let w=-1;w<=1;w++){
          put(a+S[0]*w,h-1,b+S[1]*w,PLANKS|A);
          for(let e=0;e<(st?4:3);e++)put(a+S[0]*w,h+e,b+S[1]*w,AIR);
        }
        if(st&&slope<0)for(let w=-1;w<=1;w++)put(a+S[0]*w,h+3,b+S[1]*w,AIR);
        const near=slope&&i>=far&&i<=far+5;
        if(i%5===0&&!near){for(const w of [-1,1]){put(a+S[0]*w,h,b+S[1]*w,FENCE);put(a+S[0]*w,h+1,b+S[1]*w,FENCE);}for(let w=-1;w<=1;w++)put(a+S[0]*w,h+2,b+S[1]*w,PLANKS);}
        else{
          if(!near&&R(20+(i>>2))<0.6)put(a,h,b,RAIL);
          for(const w of [-1,1])if(R(50+i*2+w)<0.05+dep*0.02)put(a+S[0]*w,h+2,b+S[1]*w,WEB);
          if(i%10===3&&R(9)<0.4){put(a+S[0]*2,h+1,b+S[1]*2,PLANKS);put(a+S[0],h+1,b+S[1],TORCHW+(q+1)%4);}
        }
        if(i===box&&!near&&i%5)chest(a+S[0],h,b+S[1],(q+1)%4);
      }
      x+=D[0]*(i-1);z+=D[1]*(i-1);
      if(ok&&dep===1&&!d.spawn.length){ // the nest
        const nx=x,nh=h,nz=z;d.spawn.push({x,y:h,z,mob:'cspider'});
        last.push(()=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){put(nx+a,nh-1,nz+b,PLANKS);for(let e=0;e<3;e++)put(nx+a,nh+e,nz+b,hash3(nx+a,nh+e,nz+b)<0.4&&(a||b)?WEB:AIR);}put(nx,nh,nz,SPAWNER);});
      }else if(ok&&dep<4)for(const t of [0,1,3])if(R(10+t)<(t?0.55:0.75))todo.push([x,z,h,(q+t)%4,dep+1]);
    }
    for(const f of last.reverse())f(); // the nest first, then the chests
    for(let h=0;h<3;h++)put(X,y+h,Z-4,PLANKS); // holds the ladder
  }
  MINES.set(k,d);
  return d;
}
const GR=96,GEODES=new Map(),CITR=448,ANCS=new Map(),TLR=352,TRIALS=new Map();
function geodeAt(rx,rz){ // a hollow ball of crystal in the rock
  const k=rx+','+rz;let d=GEODES.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<4&&!d&&hash2(rx*41+3,rz*59-7)<0.8;n++){
    const X=rx*GR+10+((hash2(rx*29+n*7,rz*61-n*3)*(GR-20))|0),Z=rz*GR+10+((hash2(rx*67-n*5,rz*31+n*11)*(GR-20))|0),y=12+((hash2(X*3,Z*5)*(SEA-34))|0),s=nearestStronghold(X,Z);
    if(heightAt(X,Z)<y+12||nearStart(X,Z,120)||Math.hypot(s.x-X,s.z-Z)<75)continue;
    const put=planPut(d={x:X,y,z:Z,b:new Map()}),R=(a,h,b)=>Math.hypot(a,h,b)+(hash3(X+a,y+h,Z+b)-0.5)*0.5,q=hash2(X,Z)*6.283,cx=Math.cos(q)*0.75,cz=Math.sin(q)*0.75;
    const crack=(a,h,b)=>{const t=a*cx+h*0.66+b*cz;return t>2&&t<9.5&&Math.hypot(a-cx*t,h-0.66*t,b-cz*t)<1.5;}; // a way in
    const kind=(a,h,b)=>{const r=R(a,h,b);return r>6.6?0:crack(a,h,b)?AIR:r>5.6?SBAS:r>4.7?CALC:r>3.7?(hash3(X+a*3,y+h*5,Z+b*7)<0.16?BUDAM:AMETH):AIR;};
    for(let a=-9;a<=9;a++)for(let h=-8;h<=9;h++)for(let b=-9;b<=9;b++){
      if(crack(a,h,b)&&R(a,h,b)>=6.6){put(X+a,y+h,Z+b,AIR);continue;}
      const r=Math.hypot(a,h,b);if(r>7)continue;
      let t=kind(a,h,b);if(t===0&&r>6.6)continue;
      if(t===AIR&&r<5)for(let f=0;f<6;f++){const o=F6[f];if(kind(a+o[0],h+o[1],b+o[2])===BUDAM&&hash3(X+a*5,y+h,Z+b*3+f)<0.7){t=AMCL+f*4+((hash3(X+a,y+h*7,Z+b*11)*4)|0);break;}}
      put(X+a,y+h,Z+b,t);
    }
  }
  GEODES.set(k,d);
  return d;
}
function ancAt(rx,rz){ // the ancient city: a wide cave deep under the hills; a ladder shaft in a ring of dark bricks leads down
  const k=rx+','+rz;let d=ANCS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<14&&!d;n++){
    const X=rx*CITR+44+((hash2(rx*73+n*13,rz*41-n*7)*(CITR-88))|0),Z=rz*CITR+44+((hash2(rx*17-n*19,rz*83+n*5)*(CITR-88))|0),y=SEA-56,q=(hash2(X*5,Z*7)*4)|0,D=HD[q],S=HD[(q+1)%4],at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w];
    if(nearStart(X,Z,230))continue;
    let ok=true;for(let l=-28;l<=28&&ok;l+=14)for(const w of [-17,0,17]){const [a,b]=at(l,w),r=riverInfo(a,b);if(heightAt(a,b)<SEA+7||(r&&r.rel<1.5)){ok=false;break;}}
    if(!ok)continue;
    const [ex,ez]=at(-21,0),H=heightAt(ex,ez);if(H>=ROCKLINE-3||HD.some(([a,b])=>Math.abs(heightAt(ex+a*2,ez+b*2)-H)>2))continue; // the quick questions first
    const s=nearestStronghold(X,Z),v=villageNear(X,Z);
    if(Math.hypot(s.x-X,s.z-Z)<100||(v&&Math.hypot(v.x-X,v.z-Z)<80)||[[-32,-32],[32,-32],[-32,32],[32,32]].some(([a,b])=>{const d=dungeonAt(Math.floor((X+a)/DR),Math.floor((Z+b)/DR));return d&&Math.max(Math.abs(d.x-X),Math.abs(d.z-Z))<34;})||[[-30,-30],[30,-30],[-30,30],[30,30]].some(([a,b])=>mineAt(Math.floor((X+a)/MR),Math.floor((Z+b)/MR))))continue;
    const put=planPut(d={x:X,y,z:Z,ex,ez,h:H,b:new Map(),shr:new Set()}),P=(l,h,w,t)=>{const [a,b]=at(l,w);put(a,y+h,b,t);},R=(a,b,c)=>hash3(X+a*3,b*7+n,Z+c*5);
    for(let l=-27;l<=27;l++)for(let w=-17;w<=17;w++){ // the cave
      const e=(l/26)**2+(w/16)**2+(R(l,0,w)-0.5)*0.1;if(e>1)continue;
      const top=3+Math.round(Math.sqrt(1-Math.max(0,e))*8+R(l,1,w)*1.4),dark=noise2((X+l)*0.17+3,(Z+w)*0.17-9)>0.02;
      for(let h=0;h<=top;h++)P(l,h,w,AIR);
      P(l,-1,w,Math.abs(w)<2&&l<17?(R(l,2,w)<0.2?DSLA:DSTI):dark?SCULK:DSLA);P(l,-2,w,DSLA);P(l,top+1,w,DSLA);
    }
    for(let l=9;l<=15;l++)for(let w=-4;w<=4;w++)if(Math.abs(w)<4||l<15)P(l,0,w,l===9||Math.abs(w)===4?DSTI:DSBR); // the platform and the great frame
    for(let w=-6;w<=6;w++)for(let h=0;h<=9;h++){const e=Math.abs(w)>4||h>7;P(17,h,w,e?REIN:AIR);}
    for(const w of [-3,3]){P(11,1,w,CANDL+3);P(14,1,w,SLANT);}
    for(let l=-18;l<=6;l+=6)for(const w of [-3,3]){P(l,0,w,DSBR);P(l,1,w,DSBR);P(l,2,w,SLANT);}
    [[-15,-8],[-6,-10],[4,-10],[-15,8],[-6,10],[4,10]].forEach(([L,W],i)=>{ // what is left of the houses
      const s=Math.sign(W);
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
        const e=Math.max(Math.abs(a),Math.abs(b))===2,c=Math.abs(a)===2&&Math.abs(b)===2;P(L+a,-1,W+b,DSTI);
        for(let h=0;h<=3;h++)P(L+a,h,W+b,h===3?(R(L+a,9,W+b)<0.45?AIR:DSTI):e&&!(a===0&&b===-2*s&&h<2)&&(c||R(L+a,h+3,W+b)>0.22)?(c?DSTI:DSBR):AIR);
        if(!e&&R(L+a,8,W+b)<0.6)P(L+a,0,W+b,CARPET+7);
      }
      const l=L+(i%2?1:-1),w=W+s,[a,b]=at(l,w);put(a,y,b,CHEST+(q+(s>0?3:1)+2)%4);LOOT_AT.set(a+','+y+','+b,['deep',(hash2(a*31+7,b*17-5)*1e9)|0]);P(l+(i%2?-2:2),0,w,CANDL+(i&3));
    });
    for(const [l,w] of [[-18,5],[-11,-4],[-10,5],[-1,-5],[0,4],[8,-6],[8,7],[13,0],[20,3]]){P(l,-1,w,SCULK);P(l,l===13?1:0,w,SENS);}
    for(const [l,w] of [[-13,3],[-8,-4],[1,5],[6,-4],[11,0],[20,-2]]){P(l,-1,w,l===11?DSBR:SCULK);const [a,b]=at(l,w),h=l===11?1:0;put(a,y+h,b,SHRI);d.shr.add(a+','+(y+h)+','+b);}
    for(let h=y;h<=H+1;h++){ // the way down
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((a||b)&&(h>y+9||(a===-1&&!b))&&h<=H){const [c,e]=at(-21+a,b);put(c,h,e,hash3(c,h,e)<0.3?DSLA:DSBR);}
      put(ex,h,ez,h>H?AIR:LADDER+((q+2)&3));
    }
    for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){ // the ruin that gives it away
      const [c,e]=at(-21+a,b),g=heightAt(c,e),m=Math.max(Math.abs(a),Math.abs(b));for(let h=1;h<=5;h++)put(c,g+h,e,AIR);
      if(m===3){const t=(R(a,20,b)*3.4)|0;for(let h=0;h<t;h++)put(c,g+h,e,R(a,21+h,b)<0.4?DSLA:DSBR);if(Math.abs(a)===3&&Math.abs(b)===3){for(let h=0;h<=2;h++)put(c,g+h,e,DSBR);put(c,g+3,e,SLANT);}}
      else if(a||b)put(c,g,e,R(a,25,b)<0.5?DSTI:DSLA);
    }
  }
  ANCS.set(k,d);
  return d;
}
function trialAt(rx,rz){ // the trial chambers: a hall of tuff and copper with four rooms, each with a spawner that wants a fight; a ladder shaft leads down
  const k=rx+','+rz;let d=TRIALS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<14&&!d;n++){
    const X=rx*TLR+36+((hash2(rx*61+n*17,rz*47-n*5)*(TLR-72))|0),Z=rz*TLR+36+((hash2(rx*29-n*11,rz*67+n*7)*(TLR-72))|0),y=SEA-42+((hash2(X*3,Z*5)*7)|0),q=(hash2(X*7,Z*11)*4)|0,D=HD[q],S=HD[(q+1)%4],at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w];
    if(nearStart(X,Z,200))continue;
    const [ex,ez]=at(-6,-6),H=heightAt(ex,ez);if(H<SEA+3||H>=ROCKLINE-3||HD.some(([a,b])=>Math.abs(heightAt(ex+a*2,ez+b*2)-H)>2))continue;
    let ok=true;for(let l=-24;l<=24&&ok;l+=12)for(let w=-24;w<=24;w+=12){const [a,b]=at(l,w),r=riverInfo(a,b);if(heightAt(a,b)<y+14||(r&&r.rel<1.5)){ok=false;break;}}
    if(!ok)continue;
    const s=nearestStronghold(X,Z),v=villageNear(X,Z),near4=(R,f)=>[[-R,-R],[R,-R],[-R,R],[R,R]].some(([a,b])=>f(X+a,Z+b));
    if(Math.hypot(s.x-X,s.z-Z)<100||(v&&Math.hypot(v.x-X,v.z-Z)<70)||near4(28,(a,b)=>{const c=ancAt(Math.floor(a/CITR),Math.floor(b/CITR));return c&&Math.max(Math.abs(c.x-X),Math.abs(c.z-Z))<64;})||near4(28,(a,b)=>{const c=dungeonAt(Math.floor(a/DR),Math.floor(b/DR));return c&&Math.max(Math.abs(c.x-X),Math.abs(c.z-Z))<30;})||near4(28,(a,b)=>mineAt(Math.floor(a/MR),Math.floor(b/MR)))||near4(28,(a,b)=>[[templeAt,TR],[outpostAt,PR],[hutAt,HR]].some(([f,q])=>{const c=f(Math.floor(a/q),Math.floor(b/q));return c&&Math.max(Math.abs(c.x-X),Math.abs(c.z-Z))<45;})))continue;
    const put=planPut(d={x:X,y,z:Z,ex,ez,h:H,b:new Map(),sp:[],vaults:new Map()}),P=(l,h,w,t)=>{const [a,b]=at(l,w);put(a,y+h,b,t);},R=(a,b,c)=>hash3(X+a*3,b*7+n,Z+c*5);
    const wall=(l,h,w)=>{const r=R(l,h,w);return h===3?COPB+4+(r*4|0):r<0.12?CALC:r<0.2?DSBR:TUFB;};
    const room=(l0,l1,w0,w1,top)=>{for(let l=l0-1;l<=l1+1;l++)for(let w=w0-1;w<=w1+1;w++)for(let h=-1;h<=top+1;h++){const e=l<l0||l>l1||w<w0||w>w1||h<0||h>top;P(l,h,w,!e?AIR:h<0?((l+w)&3?TUFB:COPB+4+(R(l,0,w)*3|0)):wall(l,h,w));}};
    room(-8,8,-8,8,6);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ // out of the hall, along a passage, into the rooms
      const L=(l,w)=>[a*l-b*w,b*l+a*w],box=(l0,l1,w,top)=>{const p=L(l0,-w),q=L(l1,w);room(Math.min(p[0],q[0]),Math.max(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[1],q[1]),top);};
      box(14,24,5,5);box(10,12,1,2);
      for(const l of [9,13])for(let w=-1;w<=1;w++)for(let h=0;h<3;h++)P(...[L(l,w)].map(q=>[q[0],h,q[1]])[0],AIR);
      const i=d.sp.length,[c,e]=L(20,0),[f,o]=at(c,e);put(f,y,o,TSPAWN);d.sp.push({x:f,y,z:o,mob:['zombie','skeleton','spider','breeze'][i]});
      for(const [l,w] of [[15,-4],[15,4],[23,-4],[23,4]])for(let h=0;h<5;h++){const p=L(l,w);P(p[0],h,p[1],h===2?CBULB+2:DSTI);}
      for(const w of [-3,3]){const p=L(19,w);P(p[0],6,p[1],CBULB+2);}
      if(i===3){const p=L(24,0),[m,z]=at(...p);put(m,y,z,VAULT);d.vaults.set(m+','+y+','+z,1);}
      else{const p=L(24,3),[m,z]=at(...p),dir=HD.findIndex(h=>{const t=at(...L(23,3));return h[0]===m-t[0]&&h[1]===z-t[1];});put(m,y,z,CHEST+Math.max(0,dir));LOOT_AT.set(m+','+y+','+z,['trial',(hash2(m*13+7,z*37-5)*1e9)|0]);}
    }
    for(const [l,w] of [[-4,4],[4,4],[4,-4]])for(let h=0;h<=6;h++)P(l,h,w,h===0||h===6?DSTI:h===3?CBULB+2:COPB+4+(R(l,h,w)*4|0));
    for(const [l,w] of [[0,0],[-5,0],[5,0],[0,5],[0,-5]])P(l,7,w,CBULB+2);
    for(const [l,w] of [[7,6],[7,-6]]){P(l,-1,w,DSTI);const [a,b]=at(l,w);put(a,y,b,VAULT);d.vaults.set(a+','+y+','+b,0);}
    for(let h=y;h<=H+1;h++){ // the way down, and the ruin that gives it away
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((a||b)&&(h>y+6||(a===-1&&!b))&&h<=H){const [c,e]=at(-6+a,-6+b);put(c,h,e,hash3(c,h,e)<0.2?COPB+6:TUFB);}
      put(ex,h,ez,h>H?AIR:LADDER+((q+2)&3));
    }
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      const [c,e]=at(-6+a,-6+b),g=heightAt(c,e),m=Math.max(Math.abs(a),Math.abs(b));for(let h=1;h<=5;h++)put(c,g+h,e,AIR);
      if(Math.abs(a)===2&&Math.abs(b)===2){for(let h=0;h<=3;h++)put(c,g+h,e,h===3?COPB+7:TUFB);}else if(a||b)put(c,g,e,m===2&&R(a,25,b)<0.4?COPB+6:TUFB);
    }
  }
  TRIALS.set(k,d);
  return d;
}
const inTrial=(x,y,z)=>{if(DIM!==0||y>SEA-22)return null;const d=trialAt(Math.floor(x/TLR),Math.floor(z/TLR));return d&&Math.max(Math.abs(d.x-x),Math.abs(d.z-z))<27&&Math.abs(y-d.y)<9?d:null;};
const inCity=(x,y,z)=>{if(DIM!==0||y>SEA-41||y<SEA-58)return null;const d=ancAt(Math.floor(x/CITR),Math.floor(z/CITR));return d&&Math.max(Math.abs(d.x-x),Math.abs(d.z-z))<28?d:null;};
// ---- desert temples: a stepped pyramid with two towers; deep under the red block four chests, and a trap ----
const HR=128,HUTS=new Map();
function hutAt(rx,rz){
  const k=rx+','+rz;let d=HUTS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<8&&!d;n++){
    const X=rx*HR+14+((hash2(rx*53+n*19,rz*37-n*7)*(HR-28))|0),Z=rz*HR+14+((hash2(rx*23-n*13,rz*79+n*5)*(HR-28))|0),h=heightAt(X,Z);
    if(h<SEA-4||h>SEA+2||!swampAt(X,Z)||[[4,4],[-4,4],[4,-4],[-4,-4]].some(([a,b])=>{const g=heightAt(X+a,Z+b),r=riverInfo(X+a,Z+b);return g<SEA-6||g>SEA+3||(r&&r.rel<1.3);}))continue;
    const v=villageNear(X,Z),y=SEA+4;if(v&&Math.hypot(v.x-X,v.z-Z)<60)continue;
    const q=(hash2(X*7,Z*11)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,b:new Map()}),at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w],P=(l,h,w,t)=>{const [a,b]=at(l,w);put(a,y+h,b,t);};
    for(let l=-4;l<=5;l++)for(let w=-3;w<=3;w++)for(let h=0;h<=6;h++)P(l,h,w,AIR);
    for(const [l,w] of [[-3,-2],[-3,2],[2,-2],[2,2],[4,-2],[4,2]]){const [a,b]=at(l,w);for(let g=heightAt(a,b)-2;g<y;g++)put(a,g,b,SPRUCELOG);if(l<4)for(let h=0;h<=3;h++)P(l,h,w,SPRUCELOG);}
    for(let l=-3;l<=4;l++)for(let w=-2;w<=2;w++){
      P(l,0,w,l<3&&(l===-3||l===2)&&Math.abs(w)===2?SPRUCELOG:SPLANK);
      if(l<3&&(l===-3||l===2||Math.abs(w)===2)&&!((l===-3||l===2)&&Math.abs(w)===2))for(let h=1;h<=3;h++)P(l,h,w,(l===2&&w===0&&h<3)||(h===2&&(l===-1||l===0)&&Math.abs(w)===2)?AIR:SPLANK);
      if(l===4||(l===3&&Math.abs(w)===2))P(l,1,w,l===4&&w===0?AIR:FENCE);
    }
    for(let l=-4;l<=3;l++)for(let w=-3;w<=3;w++)P(l,4,w,SLAB); // the roof
    for(let l=-3;l<=2;l++)for(let w=-1;w<=1;w++)P(l,5,w,SLAB);
    const [la,lb]=at(5,0);for(let g=heightAt(la,lb)+1;g<=y;g++)put(la,g,lb,LADDER+((q+2)&3)); // down from the porch
    for(let g=heightAt(...at(4,0))-1;g<y;g++)put(...(([a,b])=>[a,g,b])(at(4,0)),SPRUCELOG);
    P(-2,1,-1,CRAFT);P(-2,1,1,BREW);P(1,1,1,TORCH);
    {const [a,b]=at(-2,0);put(a,y+1,b,CHEST+q);LOOT_AT.set(a+','+(y+1)+','+b,['hut',(hash2(a*31+1,b*17-3)*1e9)|0]);}
    d.spot=[...at(0,0),y+1];
  }
  HUTS.set(k,d);
  return d;
}
const PR=416,POSTS=new Map();
function outpostAt(rx,rz){ // a watchtower of the pillagers
  const k=rx+','+rz;let d=POSTS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<10&&!d;n++){
    const X=rx*PR+30+((hash2(rx*61+n*17,rz*43-n*5)*(PR-60))|0),Z=rz*PR+30+((hash2(rx*19-n*11,rz*67+n*3)*(PR-60))|0);
    if(nearStart(X,Z,170))continue;
    const hs=[];for(let a=-14;a<=14;a+=7)for(let b=-14;b<=14;b+=7)hs.push(heightAt(X+a,Z+b));
    const y=heightAt(X,Z),lo=Math.min(...hs);
    if(Math.max(...hs)-lo>6||lo<SEA+2||y>ROCKLINE-12||[[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([a,b])=>{const r=riverInfo(X+a,Z+b);return r&&r.rel<1.6;}))continue;
    if([[-95,-95],[95,-95],[-95,95],[95,95]].some(([a,b])=>{const v=villageNear(X+a,Z+b);return v&&Math.hypot(v.x-X,v.z-Z)<110;}))continue;
    const q=(hash2(X*5,Z*3)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,b:new Map(),spots:[]}),at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w],P=(l,h,w,t)=>{const [a,b]=at(l,w);put(a,y+h,b,t);};
    for(let l=-4;l<=4;l++)for(let w=-4;w<=4;w++){
      const e=Math.max(Math.abs(l),Math.abs(w)),post=Math.abs(l)===3&&Math.abs(w)===3,[a,b]=at(l,w),mossy=hash2(a*3,b*7)<0.4;
      for(let h=1;h<=17;h++)P(l,h,w,AIR);
      if(e<4)for(let h=-6;h<=0;h++)P(l,h,w,mossy?MOSSY:COBBLE);
      if(e===3)for(let h=1;h<=9;h++){const hole=(h===2||h===3||h===7)&&(l===0||w===0)&&l>-3;P(l,h,w,post?SPRUCELOG:hole?AIR:h<5?(hash2(a*5+h,b*3-h)<0.4?MOSSY:COBBLE):SPLANK);}
      if(e<3)P(l,5,w,SPLANK);
      P(l,10,w,e===4?SPRUCELOG:SPLANK);
      if(e===4)P(l,11,w,FENCE);
      if(post)for(let h=11;h<=14;h++)P(l,h,w,SPRUCELOG);
      P(l,15,w,SPLANK);if(e<3)P(l,16,w,SPLANK);
    }
    for(const w of [-1,0,1])for(let h=1;h<=3;h++)P(3,h,w,w===0&&h<3?AIR:SPRUCELOG);
    for(let h=1;h<=10;h++)P(-2,h,0,LADDER+((q+2)&3));
    for(let h=6;h<=9;h++)for(const w of [-1,0,1])P(4,h,w,w===0&&(h===7||h===8)?WOOLW:WOOLK); // their banner
    for(const [l,w] of [[2,2],[-2,-2]]){P(l,1,w,TORCH);P(l,6,w,TORCH);P(l,11,w,TORCH);}
    P(2,11,-2,HAY);P(1,6,2,CRAFT);
    [[2,11,0,2],[-2,6,2,1]].forEach(([l,h,w,g],i)=>{const [a,b]=at(l,w);put(a,y+h,b,CHEST+((q+g)&3));LOOT_AT.set(a+','+(y+h)+','+b,['outpost',(hash2(a*29+i,b*13-i)*1e9)|0]);});
    for(const s of [-1,1])for(let l=-2;l<=2;l++)for(let w=-2;w<=2;w++){ // tents
      const [a,b]=at(l+(s<0?5:-2),w+s*10),g=heightAt(a,b);for(let h=1;h<=4;h++)put(a,g+h,b,AIR);
      put(a,g+3-Math.abs(w),b,s<0?WOOLW:WOOLK);if(w===0&&l===(s<0?-2:2))put(a,g+1,b,HAY);
    }
    d.spots.push([...at(0,0),y+1],[...at(0,1),y+6],[...at(0,1),y+11],...[[8,0],[7,6],[-8,3],[0,-7],[1,8]].map(([l,w])=>{const [a,b]=at(l,w);return [a,b,heightAt(a,b)+1];}));
  }
  POSTS.set(k,d);
  return d;
}
function nearestOutpost(x,z,R=2){
  const X=Math.floor(x/PR),Z=Math.floor(z/PR);let b=null,bd=1e9;
  for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const d=outpostAt(X+a,Z+c),q=d?Math.hypot(d.x-x,d.z-z):1e9;if(q<bd){bd=q;b=d;}}
  return b;
}
function templeAt(rx,rz){
  const k=rx+','+rz;let d=TEMPLES.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<14&&!d;n++){
    const X=rx*TR+20+((hash2(rx*47+n*13,rz*31-n*3)*(TR-40))|0),Z=rz*TR+20+((hash2(rx*11-n*17,rz*73+n*7)*(TR-40))|0);
    if(biomeAt(X,Z)!==B_DESERT||nearStart(X,Z,150))continue;
    const hs=[[0,0],[-11,-11],[11,-11],[-11,11],[11,11]].map(([a,b])=>heightAt(X+a,Z+b)),y=hs[0],v=villageNear(X,Z);
    if(Math.max(...hs)-Math.min(...hs)>5||Math.min(...hs)<SEA+2||y>SEA+60||(v&&Math.hypot(v.x-X,v.z-Z)<70)||[[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([a,b])=>{const r=riverInfo(X+a,Z+b);return r&&r.rel<1.6;}))continue;
    const q=(hash2(X*7,Z)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,b:new Map()}),P=(l,h,w,t)=>put(X+D[0]*l+S[0]*w,y+h,Z+D[1]*l+S[1]*w,t),R=10;
    for(let l=-R;l<=R;l++)for(let w=-R;w<=R;w++){
      const m=Math.max(Math.abs(l),Math.abs(w));
      for(let h=-6;h<=0;h++)P(l,h,w,SANDSTONE);
      for(let h=1;h<=R;h++){const e=R-h+1;if(m<=e)P(l,h,w,m===e||h===R?SANDSTONE:AIR);else P(l,h,w,AIR);}
    }
    for(let h=5;h<=9;h++)for(const w of [0])P(R-h+1,h,w,h%2?WOOLO:CHIS);
    for(const s of [-1,1]){ // towers at the front
      for(let l=8;l<=12;l++)for(let w=-2;w<=2;w++)for(let h=-6;h<=11;h++){const e=Math.max(Math.abs(l-10),Math.abs(w))===2;P(l,h,s*9+w,h<1||h===9?SANDSTONE:h===11?((l+w)%2?SANDSTONE:AIR):e?h===10?SANDSTONE:SANDSTONE:AIR);}
      for(let h=4;h<=7;h++)for(const w of [-1,0,1])P(12,h,s*9+w,(h+w)%2?WOOLO:CHIS);
    }
    for(let l=9;l<=12;l++)for(let w=-1;w<=1;w++){for(let h=1;h<=3;h++)P(l,h,w,Math.abs(w)===1&&l===12?(h===3?CHIS:SANDSTONE):AIR);P(l,4,w,l===12?CHIS:SANDSTONE);P(l,0,w,SANDSTONE);}
    for(let l=8;l<=10;l++)for(let h=1;h<=3;h++)P(l,h,0,AIR);
    for(const [a,b] of [[-5,-5],[-5,5],[5,-5],[5,5]]){for(let h=1;h<=4;h++)P(a,h,b,h===2?CHIS:SANDSTONE);P(a,5,b,GLOWSTONE);}
    for(let l=-4;l<=4;l++)for(let w=-4;w<=4;w++){const m=Math.abs(l)+Math.abs(w);if(m===4||(m===2&&l&&w))P(l,0,w,WOOLO);}
    P(0,0,0,WOOLR);
    for(let l=-3;l<=3;l++)for(let w=-3;w<=3;w++)for(let h=-15;h<=-1;h++){ // the secret room
      const m=Math.max(Math.abs(l),Math.abs(w));
      if(h>=-10&&m>1){if(m===2)P(l,h,w,SANDSTONE);continue;}
      P(l,h,w,m===3||h<-13||(h===-10&&m>1)?SANDSTONE:AIR);
    }
    for(let l=-2;l<=2;l++)for(let w=-2;w<=2;w++){P(l,-10,w,Math.max(Math.abs(l),Math.abs(w))===2?CHIS:AIR);P(l,-14,w,Math.max(Math.abs(l),Math.abs(w))<2?TNT:SANDSTONE);P(l,-15,w,SANDSTONE);}
    P(0,-13,0,PLATE);
    [[-2,0,2],[2,0,0],[0,-2,3],[0,2,1]].forEach(([l,w,f],i)=>{const a=X+D[0]*l+S[0]*w,b=Z+D[1]*l+S[1]*w;put(a,y-13,b,CHEST+(q+f)%4);LOOT_AT.set(a+','+(y-13)+','+b,['temple',(hash2(a*23+i,b*7-i)*1e9)|0]);});
  }
  TEMPLES.set(k,d);
  return d;
}
const JR=288,JTEMPS=new Map();
function jtempAt(rx,rz){ // a mossy temple in the jungle: two floors, and a cellar where arrows fly
  const k=rx+','+rz;let d=JTEMPS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let n=0;n<48&&!d;n++){
    const X=rx*JR+20+((hash2(rx*43+n*17,rz*37-n*5)*(JR-40))|0),Z=rz*JR+20+((hash2(rx*19-n*11,rz*71+n*13)*(JR-40))|0);
    if(!jungle(X,Z,biomeAt(X,Z))||swampAt(X,Z))continue;
    const hs=[[0,0],[-8,-8],[8,-8],[-8,8],[8,8]].map(([a,b])=>heightAt(X+a,Z+b)),y=Math.min(...hs)+1,v=villageNear(X,Z);
    if(Math.max(...hs)-Math.min(...hs)>6||y<SEA+3||y>SEA+60||(v&&Math.hypot(v.x-X,v.z-Z)<70)||[[0,0],[10,0],[-10,0],[0,10],[0,-10]].some(([a,b])=>{const r=riverInfo(X+a,Z+b);return r&&r.rel<1.5;}))continue;
    const q=(hash2(X*7,Z*3)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,b:new Map()}),at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w],W=(l,h,w)=>hash3(X+l*3,y+h*5,Z+w*7)<0.55?MOSSY:COBBLE,P=(l,h,w,t)=>{const [a,b]=at(l,w);put(a,y+h,b,t);};
    const chest=(l,h,w,f,tab)=>{const [a,b]=at(l,w);put(a,y+h,b,tab==='jtrap'?DISPF+H2F[(q+2)%4]:CHEST+(q+f)%4);LOOT_AT.set(a+','+(y+h)+','+b,[tab,(hash2(a*29+h,b*13-l)*1e9)|0]);};
    for(let l=-7;l<=7;l++)for(let w=-6;w<=6;w++){for(let h=0;h<=13;h++)P(l,h,w,AIR);for(let h=-1;h>=-4;h--)P(l,h,w,W(l,h,w));}
    for(let l=-6;l<=6;l++)for(let w=-5;w<=5;w++)for(let h=0;h<=9;h++){ // two floors, the upper one smaller, steps at the edge of the roof
      const up=h>4,L=up?4:6,V=up?4:5,al=Math.abs(l),aw=Math.abs(w);if(al>L||aw>V)continue;
      const e=al===L||aw===V;if(h===4||h===9)P(l,h,w,W(l,h,w));else P(l,h,w,!e||(l===L&&aw<2&&h%5<3)||(h%5===2&&!(al===L&&aw===V)&&(l+w&3)===0)?AIR:W(l,h,w));
    }
    for(const [l,h,w] of [[6,5,5],[6,5,-5],[-6,5,5],[-6,5,-5],[4,10,4],[4,10,-4],[-4,10,4],[-4,10,-4],[0,10,0]]){P(l,h,w,W(l,h,w));if(h>9)P(l,h+1,w,h===10&&!l?GLOWSTONE:SLAB+1);}
    for(let i=0;i<5;i++){P(-3,i,-3+i,W(i,i,1));for(let h=i+1;h<i+4;h++)P(-3,h,-3+i,AIR);} // up
    chest(-3,5,-3,1,'jtemple');P(3,0,-4,TORCH);P(3,0,4,TORCH);P(-3,5,3,TORCH);
    for(let i=0;i<4;i++){for(let h=-i;h<=2;h++)P(1-i,h,3,AIR);P(1-i,-1-i,3,W(i,-i,3));} // down to the cellar
    for(let l=-6;l<=5;l++)for(let w=-5;w<=5;w++)for(let h=-8;h<=-5;h++)P(l,h,w,W(l,h,w));
    for(let i=0;i<3;i++)for(let h=-4-i;h<=-2;h++)P(-3,h,2-i,AIR);
    for(let w=-3;w<=3;w++)for(let h=-6;h<=-4;h++)P(-3,h,w,AIR);for(let l=-3;l<=4;l++)for(let h=-6;h<=-4;h++)P(l,h,-3,AIR);
    P(-3,-5,3,AIR);P(-3,-6,3,TORCH);P(0,-6,-3,PLATE);chest(5,-6,-3,3,'jtrap');P(5,-5,-3,W(5,-5,3));P(1,-7,-3,WIRE);for(let l=1;l<=4;l++)P(l,-7,-3,l<5?WIRE:COBBLE);P(0,-7,-3,COBBLE);
    P(3,-6,-4,AIR);P(3,-5,-4,AIR);chest(3,-6,-5,2,'jtemple');P(3,-5,-5,AIR);
    d.top=y+9;
  }
  JTEMPS.set(k,d);
  return d;
}
function shipAt(rx,rz){
  const k=rx+','+rz;let d=SHIPS.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let i=0;i<24&&!d&&hash2(rx*43-7,rz*61+5)<0.5;i++){ // very rare: one in every second square of a kilometre and a half, where that is sea
    const X=rx*SR+20+((hash2(rx*83+i*11,rz*29+i*3)*(SR-40))|0),Z=rz*SR+20+((hash2(rx*17-i*5,rz*97+i*23)*(SR-40))|0),q=(hash2(X,Z*5)*4)|0,D=HD[q],S=HD[(q+1)%4];
    const at=(l,w)=>[X+D[0]*l+S[0]*w,Z+D[1]*l+S[1]*w];
    let ok=true,lo=999,hi=0;
    for(let l=-10;l<=10&&ok;l+=5)for(const w of [-3,0,3]){const [a,b]=at(l,w),h=heightAt(a,b),r=riverInfo(a,b);lo=Math.min(lo,h);hi=Math.max(hi,h);if(h>SEA-5||h<SEA-104||hi-lo>7||(r&&r.rel<1.2)||biomeAt(a,b)===B_TUNDRA){ok=false;break;}}
    if(!ok)continue;
    const y=lo+1,put=planPut(d={x:X,y,z:Z,b:new Map()}),wide=l=>l>8?0:l>6?1:l>4?2:l<-8?2:3; // the bow is at l = 9
    const gone=(x,y,z,p)=>hash3(x*3+1,y*5,z*3-1)<p,P=(l,h,w,t,p=0.12)=>{const [a,b]=at(l,w);if(!gone(a,y+h,b,p))put(a,y+h,b,t);};
    for(let l=-9;l<=9;l++){
      const W=wide(l);
      for(let w=-W;w<=W;w++){
        P(l,0,w,PLANKS,0.06);
        if(Math.abs(w)===W||l===-9||l===9)for(let h=1;h<=3;h++)P(l,h,w,h===2?SPRUCELOG:PLANKS,h===3?0.3:0.14);
        else P(l,3,w,PLANKS,0.45);
      }
    }
    for(let l=-9;l<=-5;l++)for(let w=-2;w<=2;w++){ // the cabin
      const e=l===-9||l===-5||Math.abs(w)===2;
      if(e&&!(l===-5&&w===0))for(let h=4;h<=5;h++)P(l,h,w,h===5&&w===0?GLASS:PLANKS,0.16);
      P(l,6,w,SPRUCELOG,0.3);
    }
    for(let h=1;h<=11;h++)P(1,h,0,SPRUCELOG,0);
    for(let w=-3;w<=3;w++)P(1,9,w,FENCE,0.1);
    for(let w=-2;w<=2;w++)for(let h=6;h<=8;h++)P(1.0,h,w,WOOLW,w===0?1:0.35);
    for(const [l,h,w,kind] of [[-7,1,1,'wreck'],[5,1,0,'supply']]){const [a,b]=at(l,w);put(a,y+h,b,CHEST+(q+(l<0?2:0))%4);LOOT_AT.set(a+','+(y+h)+','+b,[kind,(hash2(a*13+l,b*19-l)*1e9)|0]);}
  }
  SHIPS.set(k,d);
  return d;
}
// Places in the deep sea: hot vents, a sunken city, a big wreck, the bones of a whale. No map shows them by itself, the scanner of the submarine does.
// k: 1 vents, 2 city, 3 wreck, 4 bones. One in about two of three squares this wide, where that is deep sea.
const PLR=560,SPLACES=new Map();
function seaPlaceAt(rx,rz){
  const key=rx+','+rz;let d=SPLACES.get(key);if(d!==undefined)return d;d=null;
  if(hash2(rx*61+17,rz*43-29)<0.72)for(let i=0;i<10&&!d;i++){
    const X=rx*PLR+44+((hash2(rx*59+i*23,rz*31-i*7)*(PLR-88))|0),Z=rz*PLR+44+((hash2(rx*13-i*17,rz*83+i*11)*(PLR-88))|0),H=heightAt(X,Z),dep=SEA-H,r=riverInfo(X,Z);
    if(dep<44||H<12||(r&&r.rel<1.5))continue;
    const R=n=>hash2(X*3+n*19,Z*5-n*23),q=R(1),ridge=ridgeAt(X,Z)<0.95;let lo=999,hi=0;for(let a=-24;a<=24;a+=8)for(let c=-24;c<=24;c+=8){const h=heightAt(X+a,Z+c);lo=Math.min(lo,h);hi=Math.max(hi,h);}
    const k=ridge?q<0.7?1:4:q<0.22?1:q<0.5?2:q<0.76?3:4;if(hi-lo>(k===1?20:k===2?13:9))continue;
    d={x:X,z:Z,y:H,k,b:new Map(),smoke:[]};const put=planPut(d),g=hash2(X,Z*7)*4|0,F=HD[g],S=HD[(g+1)%4],at=(l,w)=>[X+F[0]*l+S[0]*w,Z+F[1]*l+S[1]*w],P=(l,y,w,t)=>{const [a,c]=at(l,w);put(a,y,c,t);},gr=(l,w)=>heightAt(...at(l,w));
    const chest=(l,y,w,kind)=>{const [a,c]=at(l,w);put(a,y,c,CHEST+(g+2)%4);put(a,y+1,c,WATER);LOOT_AT.set(a+','+y+','+c,[kind,(hash2(a*13+l,c*19-l)*1e9)|0]);};
    const wild=(l,y,w)=>hash3(l*3+X,y*5,w*3-Z);
    if(k===1){
      for(let l=-19;l<=19;l++)for(let w=-19;w<=19;w++){const e=Math.hypot(l,w)/19+noise2((X+l)*0.13,(Z+w)*0.13)*0.35;if(e>1)continue;const h=gr(l,w),v=hash2(l*7+X,w*5+Z);P(l,h,w,e<0.75&&v<0.3?MAGMA:v<0.62?SULF:BASALT);P(l,h-1,w,BASALT);if(v>0.62&&v<0.62+0.3*(1.1-e)&&e>0.15)P(l,h+1,w,v<0.64?GLOWC:TUBEW);}
      const n=5+(R(2)*5|0);for(let j=0;j<n;j++){const a=j*2.4+R(3)*6,e=j?4+Math.sqrt(j)*4.2:0,l0=Math.round(Math.cos(a)*e),w0=Math.round(Math.sin(a)*e),h=gr(l0,w0),T=(j?5:10)+(R(10+j)*8|0);
        for(let y=-2;y<=T;y++){const w=(j?1.6:2.4)*(1-y/T*0.75)+noise2(y*0.5+j*9,1.7)*0.5;for(let l=-3;l<=3;l++)for(let c=-3;c<=3;c++)if(Math.hypot(l,c)<=Math.max(0.4,w))P(l0+l,h+y,w0+c,wild(l0+l,y,w0+c)<0.16&&Math.hypot(l,c)>0.5?SULF:VENT);}
        const [a1,c1]=at(l0,w0);d.smoke.push([a1,h+T+1,c1]);}
      chest(9,gr(9,9)+1,9,'vents');
    }else if(k===2){
      const gone=(l,y,w,p)=>noise2((X+l)*0.21+y*0.17,(Z+w)*0.21-y*0.13)*0.5+0.5<p||wild(l,y,w)<p*0.35,B=(l,y,w,t,p=0.24)=>{if(!gone(l,y,w,p))P(l,y,w,t);};
      const found=(l0,l1,w0,w1,y,t)=>{for(let l=l0;l<=l1;l++)for(let w=w0;w<=w1;w++){const h=Math.min(y,gr(l,w));for(let q=h-1;q<=y;q++)P(l,q,w,t);for(let q=y+1;q<=Math.max(y+6,gr(l,w));q++)P(l,q,w,WATER);}};
      for(let l=-32;l<=32;l++)for(const w of [-1,0,1]){if(wild(l,0,w)<0.72)P(l,gr(l,w),w,wild(l,1,w)<0.3?DPRISM:PRISMB);if(wild(w,0,l)<0.72)P(w,gr(w,l),l,wild(w,1,l)<0.3?DPRISM:PRISMB);} // two streets
      for(let l=-28;l<=28;l+=7)for(const w of [-3,3])for(const [a,c] of [[l,w],[w,l]])if(Math.abs(l)>12&&wild(a,3,c)<0.8){const h=gr(a,c);for(let q=0;q<=3;q++)P(a,h+q,c,DPRISM);P(a,h+4,c,wild(a,9,c)<0.7?SEALAN:DPRISM);} // their lamps, most of them still burn
      { // the temple in the middle: three steps, columns, a roof that has mostly come down
        const y=H;for(let s=0;s<3;s++)found(-9+s,9-s,-7+s,7-s,y+s,s===1?PRISMB:CALC);const f=y+2;
        for(let l=-6;l<=6;l+=3)for(const w of [-4,4]){const T=wild(l,40,w)<0.25?3+(wild(l,41,w)*4|0):8;for(let q=1;q<=T;q++)P(l,f+q,w,CALC);}for(const w of [-1,1])for(const l of [-6,6])for(let q=1;q<=8;q++)P(l,f+q,w*2,CALC);
        for(let l=-7;l<=7;l++)for(let w=-5;w<=5;w++){B(l,f+9,w,Math.abs(w)===5||Math.abs(l)===7?PRISMB:CALC,0.42);if(Math.abs(w)<4)B(l,f+10,w,CALC,0.5);if(Math.abs(w)<2)B(l,f+11,w,DPRISM,0.5);}
        for(let l=-1;l<=1;l++)for(let w=-1;w<=1;w++)P(l,f+1,w,DPRISM);P(0,f+2,0,SEALAN);chest(-4,f+1,0,'sunken');for(const w of [-3,3]){P(4,f+1,w,PRISM);P(4,f+2,w,GTIP);}
      }
      let boxes=0;for(let j=0;j<16;j++){ // houses in the four quarters
        const qx=j&1?1:-1,qz=j&2?1:-1,m=j>>2,l0=qx*(13+(m&1)*11+(R(20+j)*3|0)),w0=qz*(9+(m>>1)*12+(R(40+j)*3|0)),a=2+(R(60+j)*2|0),c=2+(R(80+j)*2|0),T=3+(R(100+j)*4|0),M=[STONEBRICK,SANDSTONE,PRISM,PRISMB][R(120+j)*4|0],y=gr(l0,w0);
        if(Math.abs(l0)<13&&Math.abs(w0)<11)continue;found(l0-a,l0+a,w0-c,w0+c,y,M===PRISM?DPRISM:M);
        for(let l=-a;l<=a;l++)for(let w=-c;w<=c;w++){const e=Math.abs(l)===a||Math.abs(w)===c;if(e)for(let q=1;q<=T;q++){if(l===-a*qx&&w===0&&q<3)continue;if(q===2&&T>3&&(l===0||w===0))continue;B(l0+l,y+q,w0+w,M,0.2+q*0.05);}else B(l0+l,y+T,w0+w,M===SANDSTONE?PRISM:STONEBRICK,0.5);}
        if(R(140+j)<0.4)P(l0,y+1,w0,SEALAN);else if(boxes<3&&R(160+j)<0.6){boxes++;chest(l0,y+1,w0,'supply');}
      }
      {const l=-22,w=0,y=gr(l,-5);for(const s of [-1,1])for(let a=-1;a<=1;a++)for(let c=4;c<=6;c++)for(let q=-2;q<=11;q++)B(l+a,y+q,w+s*c,q%5===4?DPRISM:CALC,0.1);for(let c=-6;c<=6;c++)for(let a=-1;a<=1;a++)for(let q=12;q<=14;q++)B(l+a,y+q,c,q===13?PRISMB:CALC,0.16);} // the gate, high enough for a submarine to look through
      {const l0=20,w0=-1,y=gr(l0,w0);for(let l=-8;l<=8;l++)for(let w=-8;w<=8;w++)for(let q=-1;q<=9;q++){const e=Math.hypot(l,q,w);if(e<8.4&&e>7.2&&!(q<4&&(Math.abs(w)<2||Math.abs(l)<2)))B(l0+l,y+q,w0+w,q>5?DPRISM:PRISMB,0.3);}P(l0,y+1,w0,DPRISM);P(l0,y+2,w0,SEALAN);chest(l0+2,y+1,w0+1,'sunken');} // a dome
    }else if(k===3){ // a big ship that broke in two; every half lies in its own way
      const steel=R(5)<0.45,HULL=steel?COPB+3:SPRUCELOG,H2=steel?DSBR:SPLANK,DECK=steel?SPLANK:PLANKS,L=23;
      const cell=(l,h,w)=>{ // what is at this spot of the ship: 0 nothing, -1 water inside
        if(l<-L||l>L)return 0;const f=l>12?(l-12)/11:l<-17?(-17-l)/9:0,W=5.2*Math.sqrt(Math.max(0,1-f*f))*(h<2?0.62+h*0.19:1),aw=Math.abs(w),top=8+(l>16?2:l<-13?3:0);
        if(h<0||aw>W+0.5)return 0;if(h<top){if(aw>W-0.8||h<1)return h===3||h===6?H2:HULL;if(h===4&&l>-19&&l<18&&!(Math.abs(l%9)<2&&aw<2))return DECK;if((l===-7||l===8)&&!(aw<1&&h%4!==0))return H2;return -1;}
        if(h<top+1&&aw<=W-0.2)return Math.abs(l+2)<3&&aw<2?-1:DECK;if(h<top+2&&aw>W-0.8)return steel?BARS:FENCE;
        if(steel){if(l>=-5&&l<=3&&aw<3.4&&h<13)return h>=12||aw>2.4||l<=-5||l>=3?(h===10&&l%2===0?GLASS:CALC):-1;for(const c of [-9,7])if(Math.hypot(l-c,w)<1.9&&h<17)return Math.hypot(l-c,w)>1?(h>14?BASALT:COPB+1):-1;}
        else for(const [m,T] of [[-14,20],[-1,27],[13,22]]){if(l===m&&w===0&&h<T)return SPRUCELOG;if(l===m&&h===T-5&&aw<6)return FENCE;if(l===m&&h<T-5&&h>T-10&&aw<5&&hash3(l,h+X,w+Z)<0.4)return WOOLW;}
        return 0;};
      for(const s of [-1,1]){const yaw=(R(7+s)-0.5)*0.5,roll=(R(9+s)-0.5)*0.9,pit=s*(0.05+R(12+s)*0.12),c0=s*15,off=s*(3+R(15)*2),lift=gr(c0,0)-1.6,ca=Math.cos(yaw),sa=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pit),sp=Math.sin(pit);
        for(let l=-20;l<=20;l++)for(let w=-17;w<=17;w++)for(let h=-4;h<=27;h++){let a=l*ca+w*sa,c=-l*sa+w*ca,y=h;[a,y]=[a*cp+y*sp,-a*sp+y*cp];[c,y]=[c*cr+y*sr,-c*sr+y*cr];const la=Math.round(a)+c0-0,t=(la*s>1+hash2(Math.round(y)+X,Math.round(c)+s)*4)?cell(la,Math.round(y+1),Math.round(c)):0;if(!t)continue;
          const wl=l+c0+off,ww=w,Y=Math.round(lift)+h;if(Y>SEA-6)continue;if(t===-1)P(wl,Y,ww,WATER);else if(hash3(wl*3+X,Y*5,ww*3-Z)>0.1&&noise2((X+wl)*0.17+Y*0.11,(Z+ww)*0.17)<0.5)P(wl,Y,ww,t);}}
      for(let j=0;j<4;j++){const l=[-19,-9,9,19][j],w=(R(30+j)*5|0)-2;let y=gr(l,w)+1;chest(l,y+1,w,j===0||j===3?'galleon':'supply');P(l,y,w,H2);}
      for(let j=0;j<26;j++){const l=(R(200+j)*56|0)-28,w=(R(240+j)*30|0)-15,h=gr(l,w);P(l,h+1,w,R(280+j)<0.5?H2:HULL);}
    }else{ // a whale came down here long ago
      const bow=(l)=>Math.round(Math.sin(l*0.11+R(4)*6)*2.2),Y=l=>gr(l,bow(l));
      for(let l=-19;l<=12;l++){const y=Math.round((Y(l-1)+Y(l)+Y(l+1))/3)+(l<-10?1:l<8?3:2);P(l,y,bow(l),BONEB);if(l%2===0&&l>-13)P(l,y+1,bow(l),BONEB);
        if(l>=-9&&l<=7&&l%2!==0){const w=2.5+2.6*Math.sin((l+10)/18*3.1);for(const s of [-1,1])for(let a=0;a<=9;a++){const t=a/9*2.2,x=Math.round(Math.sin(t)*w),h=Math.round(3-(1-Math.cos(t))*2.6)+1;if(hash3(l,s,a>>2)<0.12)break;P(l,y-3+h+1,bow(l)+s*Math.max(1,x),BONEB);}
          if(hash2(l+X,3)<0.75)P(l+(l&1),y-2,bow(l),hash2(l,Z)<0.5?ANEM:TUBEW);}}
      const y=Y(15),b=bow(13);for(let l=12;l<=20;l++)for(let w=-3;w<=3;w++)for(let h=0;h<=4;h++){const W=l<16?3:3-(l-15)*0.45;if(Math.abs(w)>W||h>(l<16?4:3))continue;const hull=Math.abs(w)>W-1||h===(l<16?4:3)||l===12;if(!hull||(h===2&&Math.abs(w)>=W-0.5&&l===15)||(h===1&&l>14))continue;P(l,y+h,b+w,BONEB);}
      for(const s of [-1,1]){for(let i=0;i<4;i++)P(-19-i,Y(-19)+1,bow(-19)+s*(1+i),BONEB);for(let i=0;i<6;i++)P(6-(i>>1),gr(6,bow(6)+s*(4+i))+1,bow(6)+s*(4+i),BONEB);}
      for(let j=0;j<46;j++){const a=R(300+j)*6.28,e=3+R(350+j)*14,l=Math.round(Math.cos(a)*e),w=Math.round(Math.sin(a)*e*0.6);if(Math.abs(w-bow(l))>4||l<-19)P(l,gr(l,w)+1,w,R(400+j)<0.3?GLOWC:R(400+j)<0.5?GLOWD:R(400+j)<0.8?TUBEW:ANEM);}
    }
  }
  SPLACES.set(key,d);return d;
}
function seaPlaces(x,z,q){ // everything of this kind around, the small wrecks too: [kind, x, z]
  const l=[];for(let a=Math.floor((x-q)/PLR);a<=Math.floor((x+q)/PLR);a++)for(let b=Math.floor((z-q)/PLR);b<=Math.floor((z+q)/PLR);b++){const d=seaPlaceAt(a,b);if(d&&Math.hypot(d.x-x,d.z-z)<q)l.push([d.k,d.x,d.z]);}
  for(let a=Math.floor((x-q)/SR);a<=Math.floor((x+q)/SR);a++)for(let b=Math.floor((z-q)/SR);b<=Math.floor((z+q)/SR);b++){const d=shipAt(a,b);if(d&&Math.hypot(d.x-x,d.z-z)<q)l.push([3,d.x,d.z]);}
  return l;
}
// Uranium: 2 to 4 ores together, 4 to 8 blocks under the floor of the deep sea, in a bit more than every second square of 1200 blocks that is sea
const UR=1200,URANS=new Map();
function uranAt(rx,rz){
  const k=rx+','+rz;let d=URANS.get(k);if(d!==undefined)return d;d=null;
  if(hash2(rx*71+9,rz*37-4)<0.6)for(let i=0;i<8&&!d;i++){
    const x=rx*UR+20+((hash2(rx*53+i*7,rz*19+i*13)*(UR-40))|0),z=rz*UR+20+((hash2(rx*31-i*11,rz*73+i*5)*(UR-40))|0),h=heightAt(x,z),r=riverInfo(x,z);
    if(h>SEA-28||h<24||(r&&r.rel<1.2))continue;
    d={x,y:h-4-((hash2(x*3,z*5)*5)|0),z,b:new Map(),cells:[]};const put=planPut(d),n=2+((hash2(x*7+1,z*3-2)*3)|0);
    for(const [a,b,c] of [[0,0,0],[1,0,0],[0,0,1],[0,-1,0]].slice(0,n)){put(x+a,d.y+b,z+c,URAN);d.cells.push([x+a,d.y+b,z+c]);}
  }
  URANS.set(k,d);return d;
}
function uranNear(x,z,q){const l=[];for(let a=Math.floor((x-q)/UR);a<=Math.floor((x+q)/UR);a++)for(let b=Math.floor((z-q)/UR);b<=Math.floor((z+q)/UR);b++){const d=uranAt(a,b);if(d&&Math.hypot(d.x-x,d.z-z)<q)l.push(d);}return l;}
// what lies in a chest nobody opened yet: [item, least, most, weight]
const LOOT_TAB={
  dungeon:[[IRONI,2,6,10],[GOLDI,1,4,7],[BREAD,1,3,9],[WHEATI,1,5,7],[GUNPOW,1,6,8],[STRING,1,6,8],[BONE,2,7,8],[REDST,2,8,9],[COAL,3,9,8],[EMERALD,1,4,7],[SADDLE,1,1,6],[BOOK,1,3,5],[GEM,1,2,3],[GAPPLE,1,1,2],[BUCKET,1,1,4]],
  smith:[[IRONI,1,5,10],[GOLDI,1,3,6],[COAL,2,8,8],[BREAD,1,3,10],[APPLE,1,3,8],[OBSIDIAN,2,4,4],[GEM,1,1,2],[SADDLE,1,1,4],[TOOL0+2,1,1,5],[TOOL0+14,1,1,4],[ARM0+1,1,1,3],[ARM0+4,1,1,3],[ARM0+10,1,1,3],[EMERALD,1,3,6]],
  books:[[BOOK,1,4,10],[LEATHER,1,4,6],[FEATHER,1,4,6],[EMERALD,1,3,5],[TORCH,2,8,6],[APPLE,1,3,6]],
  wreck:[[IRONI,2,6,10],[GOLDI,1,5,8],[EMERALD,1,5,8],[GEM,1,2,4],[MAPI,1,1,4],[ROCKET,2,6,6],[BOOK,1,3,4],[TOOL0+14,1,1,4],[ARM0+1,1,1,3],[ARM0+7,1,1,3],[GAPPLE,1,1,2],[TRIDENT,1,1,5],[PSHARD,4,12,5],[PCRYST,3,9,5],[WSPONGE,1,3,4]],
  galleon:[[GOLDI,4,14,10],[GEM,1,5,8],[EMERALD,3,9,8],[IRONI,3,9,7],[TOOL0+15,1,1,4],[TRIDENT,1,1,4],[GAPPLE,1,2,5],[ARM0+4,1,1,4],[ARM0+7,1,1,4],[MAPI,1,1,3],[COMPS,1,1,3],[SPYGL,1,1,4]],
  sunken:[[GEM,2,6,9],[GOLDI,4,12,9],[EMERALD,3,8,8],[PCRYST,4,12,7],[PSHARD,6,16,6],[TRIDENT,1,1,6],[GAPPLE,1,3,6],[ECHO,1,2,3],[ARM0+5,1,1,4],[ARM0+8,1,1,3],[TOOL0+3,1,1,3],[BOOK,2,5,5]],
  vents:[[GOLDI,3,10,9],[COPI,4,14,8],[IRONI,3,9,8],[GEM,2,5,7],[OBSIDIAN,2,6,5],[URANI,1,2,4],[REDST,4,12,6]],
  supply:[[FISHC,2,6,10],[BREAD,2,5,9],[COAL,2,8,8],[STRING,2,7,7],[ARROW,3,12,6],[FROD,1,1,6],[ROTTEN,2,8,6],[TORCH,3,9,6],[WHEATI,4,12,6],[INK,1,4,4],[ARM0+3,1,1,4],[RAIL,4,12,5]],
  deep:[[ECHO,1,3,10],[SHARD,3,12,8],[SCULK,4,10,6],[SENS,1,3,6],[CANDL,1,4,7],[BOOK,2,6,6],[COAL,6,15,6],[GEM,1,3,5],[GAPPLE,1,2,5],[ARM0+8,1,1,5],[TOOL0+3,1,1,3],[COMPS,1,1,5],[HONEY,1,2,4],[SLANT,1,3,5],[EMERALD,2,6,5]],
  jtemple:[[GOLDI,2,7,8],[IRONI,2,6,8],[GEM,1,3,4],[EMERALD,1,3,5],[BONE,2,6,8],[BAMB,2,8,9],[COBEAN,2,6,7],[SADDLE,1,1,3],[BOOK,1,3,4],[ARM0+4,1,1,3],[GAPPLE,1,1,2]],
  jtrap:[[ARROW,3,7,10],[ARROW,2,5,10]],
  mine:[[RAIL,4,12,10],[COPI,2,8,8],[TORCH,4,16,9],[IRONI,1,5,9],[GOLDI,1,3,5],[REDST,4,9,6],[COAL,3,8,9],[GEM,1,2,4],[BREAD,1,3,8],[MAPI,1,1,4],[PRAIL,1,4,5],[EMERALD,1,3,4],[GAPPLE,1,1,2],[BUCKET,1,1,3]],
  temple:[[GOLDI,2,7,10],[GEM,1,3,6],[EMERALD,1,4,7],[IRONI,1,5,9],[BONE,3,8,8],[ROTTEN,3,8,8],[GUNPOW,2,8,7],[SADDLE,1,1,5],[GAPPLE,1,1,4],[BOOK,1,3,5],[TOOL0+15,1,1,2],[ARM0+5,1,1,2]],
  hut:[[REDST,3,8,9],[GLOWSTONE,1,4,8],[BOTTLE,1,4,9],[SPEYE,1,3,7],[GUNPOW,1,5,8],[SLIMEI,2,6,8],[STICK,2,6,5],[WARTI,1,4,6],[BLAZEP,1,2,3],[STRING,2,5,6]],
  outpost:[[ARROW,6,18,10],[XBOW,1,1,4],[IRONI,2,6,9],[EMERALD,1,4,7],[WHEATI,3,8,7],[GOLDI,1,4,6],[SPRUCELOG,3,6,6],[BOOK,1,2,4],[GEM,1,2,3],[ARM0+4,1,1,3],[TOOL0+14,1,1,3]],
  fort:[[GOLDI,2,6,10],[IRONI,2,6,9],[WARTI,3,8,9],[GEM,1,4,6],[OBSIDIAN,2,5,5],[SADDLE,1,1,4],[BLAZEP,1,3,5],[BOTTLE,2,5,5],[EMERALD,2,6,5],[TOOL0+14,1,1,4],[ARM0+4,1,1,4],[ARM0+7,1,1,3],[GAPPLE,1,1,2]],
  city:[[GEM,2,7,8],[IRONI,4,8,10],[GOLDI,2,7,9],[EMERALD,2,6,6],[TOOL0+3,1,1,4],[TOOL0+15,1,1,4],[TOOL0+7,1,1,3],[ARM0+2,1,1,4],[ARM0+5,1,1,3],[ARM0+8,1,1,3],[ARM0+11,1,1,4],[ROCKET,4,12,9],[SADDLE,1,1,3]],
  ship:[[GEM,3,8,8],[ROCKET,8,20,10],[PEARL,2,5,8],[OBSIDIAN,3,8,6],[GAPPLE,1,2,4],[TOOL0+15,1,1,5]],
  trial:[[TKEY,1,1,9],[ARROW,4,12,9],[BREAD,2,5,8],[IRONI,2,6,8],[WINDC,2,6,8],[EMERALD,1,4,6],[COPI,3,9,7],[GAPPLE,1,1,3],[BOOK,1,3,4],[HONEY,1,2,5]],
  vault:[[EMERALD,3,8,10],[GEM,1,4,8],[IRONI,4,9,8],[WINDC,6,14,9],[GAPPLE,1,2,6],[BOOK,2,5,6],[TOOL0+15,1,1,3],[ARM0+5,1,1,3],[TOOL0+3,1,1,3],[BRROD,1,2,4],[SHIELD,1,1,4],[TRIDENT,1,1,1]],
  harbour:[[FISH,2,6,10],[SALMON,1,4,7],[BREAD,2,5,9],[COAL,3,10,8],[IRONI,2,6,7],[FROD,1,1,6],[MAPI,1,1,4],[SPYGL,1,1,4],[STRING,2,6,6],[LANT,1,4,6],[KAYAKI,1,1,4],[SPEARG,1,1,3]],
  home:[[BREAD,1,4,10],[APPLE,1,4,8],[WHEATI,2,8,8],[SEEDS,2,8,8],[STICK,2,8,6],[SAPLING,1,3,5],[EMERALD,1,2,4],[COAL,1,5,5]]};
function lootOf(key){
  const q=LOOT_AT.get(key);
  if(!q)return null;
  if(q[2])return q[2];
  const tab=LOOT_TAB[q[0]],sum=tab.reduce((a,l)=>a+l[3],0),out=Array(27).fill(null);
  let i=0;const r=()=>hash2(q[1]%100003+i*17,(q[1]>>8)%100019-i++*31);
  for(let n=4+(r()*(q[0]==='dungeon'?6:4)|0);n>0;n--){
    let w=r()*sum,k=0;while((w-=tab[k][3])>0)k++;
    const l=tab[k],o={t:l[0],n:l[1]+(r()*(l[2]-l[1]+1)|0),d:0};
    if(enchSet(o.t)&&(q[0]==='city'||q[0]==='ship'||q[0]==='deep'||r()<0.4))o.e=rollEnch(o.t,q[0]==='city'||q[0]==='ship'||q[0]==='deep'?28:10,r);
    out[(r()*27)|0]=o;
  }
  if(q[0]==='fort'&&r()<0.25){const k=out.indexOf(null);if(k>=0)out[k]={t:r()<0.2?NINGOT:NSCRAP,n:1,d:0};}
  if(['dungeon','mine','temple','fort','wreck','outpost','hut','deep','jtemple','trial'].includes(q[0])&&r()<0.3){const k=out.indexOf(null);if(k>=0)out[k]={t:DISC+(r()*6|0),n:1,d:0};}
  if(q[0]==='home'&&r()<0.6){const k=out.indexOf(null);if(k>=0){const c=r()*4|0;out[k]={t:[CARROT,POTATO,MSEEDS,PSEEDS][c],n:2+(r()*3|0),d:0};}}
  if(q[0]==='ship')out[13]={t:ELYTRA,n:1,d:0};
  return q[2]=out;
}
// ---- enchantments: names, highest levels, and rolling a set ----
const ENCH={tool:[['Efficiency',5],['Unbreaking',3],['Fortune',3],['Silk Touch',1]],sword:[['Sharpness',5],['Unbreaking',3],['Looting',3],['Fire Aspect',2],['Knockback',2]],
  xbow:[['Quick Charge',3],['Unbreaking',3],['Multishot',1]],
  trident:[['Impaling',5],['Unbreaking',3],['Riptide',3],['Channeling',1]],
  bow:[['Power',5],['Unbreaking',3],['Infinity',1],['Flame',1],['Punch',2]],head:[['Protection',4],['Unbreaking',3],['Respiration',3]],body:[['Protection',4],['Unbreaking',3],['Thorns',3]],feet:[['Protection',4],['Unbreaking',3],['Feather Falling',4]]};
const enchSet=t=>TOOL[t]?(TOOL[t].k===3?ENCH.sword:ENCH.tool):ARMR[t]&&t!==ELYTRA&&t!==TANK&&t!==SHIELD&&t!==TOTEM?[ENCH.head,ENCH.body,ENCH.body,ENCH.feet][ARMR[t].p]:t===BOW?ENCH.bow:t===TRIDENT?ENCH.trident:t===XBOW?ENCH.xbow:null;
const enchList=(t,e)=>(enchSet(t)||[]).map((q,i)=>elv(e,i)?q[0]+(q[1]>1?' '+['','I','II','III','IV','V'][Math.min(5,elv(e,i))]:''):'').filter(s=>s);
// ---- the anvil: mends with material or a second piece, and brings two enchantments together ----
const mendsWith=t=>TOOL[t]?[PLANKS,COBBLE,IRONI,GEM,NINGOT][TOOL[t].tier-1]:t===ELYTRA?LEATHER:t===TANK?0:t===SHIELD?PLANKS:ARMR[t]?[LEATHER,IRONI,GEM,0,NINGOT,GOLDI][ARMR[t].m-1]:t===TRIDENT?PSHARD:t===BOW||t===FROD||t===XBOW||t===SPEARG?STRING:t===SHEARS||t===FLINT?IRONI:0;
function anvilOut(a,b){ // {s: result, use: how many of b, cost: levels}
  if(!a||!b||!wearMax(a.t))return null;
  if(b.t===NINGOT&&nethOf(a.t))return {s:{...a,t:nethOf(a.t)},use:1,cost:0};
  const max=wearMax(a.t);
  if(b.t===mendsWith(a.t)||(isPlank(b.t)&&mendsWith(a.t)===PLANKS)){
    if(!a.d)return null;
    const q=Math.ceil(max/4),use=Math.min(b.n,Math.ceil(a.d/q));
    return {s:{...a,d:Math.max(0,a.d-q*use)},use,cost:use+(a.e?1:0)};
  }
  if(b.t!==a.t)return null;
  const set=enchSet(a.t)||[];let e=0,cost=a.d?2:0,better=a.d>0;
  set.forEach((q,i)=>{
    const x=elv(a.e,i),y=elv(b.e,i);let l=x===y&&x?Math.min(q[1],x+1):Math.max(x,y);
    if(set===ENCH.tool&&i===3&&(elv(a.e,2)||(!x&&elv(b.e,2))))l=0;else if(set===ENCH.tool&&i===2&&elv(a.e,3))l=0; // fortune and silk touch exclude each other
    if(l>x){better=true;cost+=l*(q[1]===1?3:1);}
    e|=l<<i*3;
  });
  return better?{s:{...a,d:Math.max(0,a.d-(max-b.d)-Math.floor(max*0.12)),e},use:1,cost:Math.max(1,cost)}:null;
}
function rollEnch(t,lvl,r){ // lvl 1-30
  const set=enchSet(t);
  if(!set)return 0;
  let e=0,left=set.map((q,i)=>i),n=1+(r()<lvl/40?1:0)+(r()<lvl/75?1:0);
  while(n-->0&&left.length){
    const w=left.map(i=>i===0?5:i===1?3:set[i][1]===1?1:2),k=w.reduce((a,b)=>a+b,0);let q=r()*k,j=0;while((q-=w[j])>0)j++;
    const i=left[j],m=set[i][1];
    e|=Math.max(1,Math.min(m,Math.round(m*(lvl*(0.75+r()*0.5))/30)))<<i*3;
    left=left.filter(a=>a!==i&&!(set===ENCH.tool&&i>1&&a>1)); // fortune and silk touch exclude each other
  }
  return e;
}
function tryActivateEndPortal(fx,fy,fz){
  for(const off of FRAME_OFF){
    const cx2=fx-off[0],cz2=fz-off[1];
    let ok=true;
    for(const o2 of FRAME_OFF){
      if(getBlock(cx2+o2[0],fy,cz2+o2[1])!==ENDFRAMEEYE){ok=false;break;}
    }
    if(ok){
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
        setBlockData(cx2+dx,fy,cz2+dz,ENDPORTAL);
      return {x:cx2,y:fy,z:cz2};
    }
  }
  return null;
}

// --- nether generator ----------------------------------------------------------------
const NLAVA=26;
// ---- Nether fortresses: two long bridges that cross, with a hall, blaze spawners, a wart garden and treasure ----
const FR=240,FORTS=new Map();
function fortAt(rx,rz){
  const k=rx+','+rz;let d=FORTS.get(k);
  if(d!==undefined)return d;
  d=null;
  if(hash2(rx*83+5,rz*47-9)<0.62){
    const X=rx*FR+72+((hash2(rx*31+2,rz*59)*(FR-144))|0),Z=rz*FR+72+((hash2(rx*67,rz*29-4)*(FR-144))|0),y=36,q=(hash2(X*3,Z*7)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,b:new Map(),spawn:[],spots:[]});
    const P=(l,h,w,t)=>put(X+D[0]*l+S[0]*w,y+h,Z+D[1]*l+S[1]*w,t),at=(l,h,w)=>[X+D[0]*l+S[0]*w,y+h,Z+D[1]*l+S[1]*w];
    const bridge=(R)=>{ // R(l,h,w,t) puts along its own direction
      for(let l=-60;l<=60;l++){
        const post=l%12===0;
        for(let w=-2;w<=2;w++){
          R(l,-1,w,NBRICK);R(l,0,w,NBRICK);
          const e=Math.abs(w)===2;
          for(let h=1;h<=4;h++)R(l,h,w,e&&(h===1||post)?NBRICK:AIR);
          R(l,5,w,post?(w===0&&l%24===0?GLOWSTONE:NBRICK):AIR);
          if(e&&Math.abs(l%12)<=2)R(l,-2,w,NBRICK);
          if(e&&Math.abs(l%12)<=1)R(l,-3,w,NBRICK);
          if(post)for(let h=-4;h>=-32;h--)R(l,h,w,NBRICK);
        }
      }
    };
    bridge(P);bridge((l,h,w,t)=>{if(Math.abs(l)<=46&&(Math.abs(l)>2||h<=0&&h>-2))P(w,h,l,t);});
    const room=(L,W,R,H,roof=true)=>{ // a square room; doors are cut afterwards
      for(let l=-R;l<=R;l++)for(let w=-R;w<=R;w++){
        const e=Math.max(Math.abs(l),Math.abs(w))===R;
        P(L+l,-1,W+w,NBRICK);P(L+l,0,W+w,NBRICK);
        for(let h=1;h<H;h++)P(L+l,h,W+w,e?(h>1&&h<4&&(Math.abs(l)===R?w:l)%3===0&&Math.max(Math.abs(l),Math.abs(w))!==Math.min(Math.abs(l),Math.abs(w))?AIR:NBRICK):AIR);
        P(L+l,H,W+w,roof||e?NBRICK:AIR);
      }
    };
    const door=(l,w)=>{for(let h=1;h<4;h++)for(let a=-1;a<=1;a++)P(w===undefined?l:a,h,w===undefined?a:w,AIR);};
    room(0,0,6,6);for(const s of [-6,6]){door(s);door(0,s);}
    P(0,6,0,GLOWSTONE);
    const chest=(l,w,f)=>{const [a,b,c]=at(l,1,w);put(a,b,c,CHEST+(q+f)%4);LOOT_AT.set('n'+a+','+b+','+c,['fort',(hash2(a*17+3,c*11-b)*1e9)|0]);};
    const spawner=(l,w)=>{ // a platform with steps, open to the sky
      for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){for(let h=-1;h<=0;h++)P(l+a,h,w+b,NBRICK);for(let h=1;h<=7;h++)P(l+a,h,w+b,h<=2&&Math.max(Math.abs(a),Math.abs(b))<=3-h?NBRICK:h===1&&Math.max(Math.abs(a),Math.abs(b))===4?NBRICK:AIR);}
      const [x,h,z]=at(l,3,w);put(x,h,z,SPAWNER);d.spawn.push({x,y:h,z,mob:'blaze'});
    };
    spawner(62,0);for(let h=1;h<5;h++)for(let a=-1;a<=1;a++)P(58,h,a,AIR);
    room(-61,0,5,6);door(-56);
    for(let l=-65;l<=-57;l++)for(let w=-4;w<=4;w++)if(Math.abs(w)>1){P(l,0,w,l===-65||l===-57?NBRICK:SOUL);if(l!==-65&&l!==-57&&hash2(l*7+X,w*5-Z)<0.75)P(l,1,w,hash2(l+X,w*3+Z)<0.7?WART+1:WART);}
    P(-61,0,0,GLOWSTONE);chest(-65,0,2);
    spawner(0,49);for(let h=1;h<5;h++)for(let a=-1;a<=1;a++)P(a,h,45,AIR);
    room(0,-49,5,6);door(0,-44);P(0,0,-49,GLOWSTONE);chest(-4,-52,2);chest(4,-50,0);
    chest(5,5,0);
    for(let l=-54;l<=54;l+=6)if(Math.abs(l)>7){d.spots.push(at(l,1,0));if(Math.abs(l)<44)d.spots.push(at(0,1,l));}
    d.spots.push(at(3,1,3),at(-3,1,3),at(3,1,-3),at(-3,1,-3));
  }
  FORTS.set(k,d);
  return d;
}
function nearestFort(x,z){
  let best=null,bd=1e9;const rx=Math.floor(x/FR),rz=Math.floor(z/FR);
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const d=fortAt(rx+a,rz+b);if(d){const q=Math.hypot(d.x-x,d.z-z);if(q<bd){bd=q;best=d;}}}
  return best;
}
const NBIO=['','the crimson forest','the warped forest','a soul valley'],nFl=(x,z,up=netherUp(x,z))=>Math.floor(21+fbm(x+77.7,z-13.1,3,0.02)*22+up*11),nCe=(x,z,up=netherUp(x,z))=>Math.max(nFl(x,z,up)+8,Math.floor(48+fbm(x-555.5,z+444.4,3,0.02)*8+up*4));
function netherUp(x,z){ // 0-1: the forests and valleys are land, not lava; rises gently from the edge, and not at a fortress
  const c=v=>Math.max(0,Math.min(1,v)),s=c((Math.min(Math.hypot(x-START.x,z-START.z),Math.hypot(x-PORT.x,z-PORT.z))-85)/30);if(!s)return 0;
  const a=Math.abs(fbm(x+911.3,z-377.7,2,0.0085)),w=c(Math.max((a-0.1)/0.07,(fbm(x-1400.5,z+260.2,2,0.0085)-0.07)/0.07))*s;if(!w)return 0;
  let k=w;for(let a=Math.floor((x-100)/FR);a<=Math.floor((x+100)/FR);a++)for(let b=Math.floor((z-100)/FR);b<=Math.floor((z+100)/FR);b++){const l=fortAt(a,b);if(l)k=Math.min(k,w*c((Math.hypot(l.x-x,l.z-z)-75)/25));}
  return k;
}
function netherBiome(x,z){ // 0 the open waste, 1 red forest, 2 blue forest, 3 soul valley
  if(nearStart(x,z,80))return 0;
  const a=fbm(x+911.3,z-377.7,2,0.0085);
  return a>0.13?1:a<-0.13?2:fbm(x-1400.5,z+260.2,2,0.0085)>0.1?3:0;
}
function hugeFungus(put,x,y,z,k,h){ // k: 0 red, 1 blue; y is the first block of the stem, h how tall
  const top=y+h,R=h>6?3:2,H=(a,b)=>hash2(a*5+x,b*7-z);
  for(let i=y;i<top;i++)put(x,i,z,CSTEM+k,false);
  for(let q=0;q<=R;q++){ // a hat of layers, the lowest hangs down at the rim
    const r=q===0?R:R-q+1,yy=top-1+q;
    for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      if(q===0?Math.max(Math.abs(a),Math.abs(b))<R||(Math.abs(a)===R&&Math.abs(b)===R)||H(a,b)<0.35:Math.abs(a)===r&&Math.abs(b)===r&&r>1&&H(a+q,b)<0.6)continue;
      put(x+a,yy,z+b,q>0&&H(a+q*3,b-q)<0.09?SHROOM:CWART+k,true);
      if(q===0&&!k&&H(a-3,b+9)<0.3)put(x+a,yy-1,z+b,CWART,true);
    }
  }
}
function genNether(cx,cz){
  const b=new Uint16Array(CH*CH*WH);
  const bx=cx*CH,bz=cz*CH;
  for(let x=0;x<CH;x++)for(let z=0;z<CH;z++){
    const wx=bx+x,wz=bz+z;
    const lift=netherUp(wx,wz),fl=nFl(wx,wz,lift),ce=Math.min(NCEIL-1,nCe(wx,wz,lift));
    for(let y=0;y<=NCEIL;y++){
      let t=AIR;
      if(y===0||y===NCEIL)t=BEDROCK;
      else if(y<=fl||y>=ce)t=NETHERRACK;
      else if(vnoise3((wx+31.7)*0.09,y*0.11,(wz-90.2)*0.09)>0.72)t=NETHERRACK;
      else if(y<=NLAVA)t=LAVA;
      if(t===NETHERRACK&&y>5&&y<21&&hash3(wx*3+11,y*7,wz*3-5)<0.0008)t=DEBRIS;
      if(t===NETHERRACK&&y>9&&hash3(wx*5-7,y*3,wz*5+13)<0.0024)t=GNORE;
      b[x+z*CH+y*256]=t;
    }
    const nb=netherBiome(wx,wz);
    if(nb)for(let y=NLAVA+1,i=x+z*CH+y*256;y<ce;y++,i+=256){ // whatever ground there is
      if(b[i]!==NETHERRACK||b[i+256]!==AIR)continue;
      const q=hash3(wx*3,y,wz*3+7);
      if(nb===3){for(let d=0;d<3;d++)if(b[i-d*256]===NETHERRACK)b[i-d*256]=SOUL;}
      else{b[i]=CNYL+nb-1;if(q<0.13)b[i+256]=CROOT+nb-1;else if(q<0.15)b[i+256]=CFUNG+nb-1;}
    }
    if(nb===1&&b[x+z*CH+ce*256]===NETHERRACK&&hash2(wx*7-3,wz*11+5)<0.06)for(let y=ce-1,n=1+(hash2(wx+9,wz)*6|0);n>0&&b[x+z*CH+y*256]===AIR&&y>nFl(wx,wz)+3;y--,n--)b[x+z*CH+y*256]=WEEP;
    // glowstone clusters on the ceiling
    if(hash2(wx*13+5,wz*17-3)<0.02){
      const gy=ce-1;
      if(gy>2&&gy<WH-2&&b[x+z*CH+gy*256]===AIR){
        b[x+z*CH+gy*256]=GLOWSTONE;
        if(hash2(wx,wz+99)<0.5&&b[x+z*CH+(gy-1)*256]===AIR)
          b[x+z*CH+(gy-1)*256]=GLOWSTONE;
      }
    }
  }
  const put=(x,y,z,t,soft)=>{x-=bx;z-=bz;if(x<0||z<0||x>=CH||z>=CH||y<1||y>=NCEIL)return;const i=x+z*CH+y*256,o=b[i];if(o===BEDROCK||(soft&&o!==AIR&&!CROSS(o)))return;b[i]=t;};
  for(let x=bx-3;x<bx+CH+3;x++)for(let z=bz-3;z<bz+CH+3;z++){ // giant fungi in the forests, basalt pillars in the valleys
    const r=hash2(x*3+17,z*3-29);if(r>=0.024)continue;
    const nb=netherBiome(x,z);if(!nb||(nb===3&&r>=0.004))continue;
    const up=netherUp(x,z),fl=nFl(x,z,up),ce=Math.min(NCEIL-1,nCe(x,z,up)),room=ce-fl;if(nb===3){for(let y=Math.min(fl,NLAVA)-2;y<=ce;y++){put(x,y,z,BASALT,false);if(r<0.002)for(const [a,c] of HD)put(x+a,y,z+c,y<fl+3||y>ce-3?BASALT:AIR,true);}continue;}
    if(fl<=NLAVA||room<9)continue;
    hugeFungus(put,x,fl+1,z,nb-1,Math.min(room-5,4+(hash2(x-5,z+3)*6|0)));
  }
  const l=fortAt(Math.floor(bx/FR),Math.floor(bz/FR)),q=l&&l.b.get(ckey(cx,cz));
  if(q)for(let i=0;i<q.length;i+=2)b[q[i]]=q[i+1];
  return b;
}

// --- end generator ---------------------------------------------------------------------
const ENDPILLARS=[];
for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  ENDPILLARS.push({
    x:Math.round(Math.cos(a)*30),
    z:Math.round(Math.sin(a)*30),
    top:42+(i%3)*4
  });
}
// Outer islands beyond the void around the dragon's island, with cities on them. A gateway on each side joins the two.
const ER=256,CITIES=new Map(),EGATE=[-42,28,0];let egateOut;
function endIsle(x,z){ // how much land: 0 is the void
  const r=Math.hypot(x,z);if(r<150)return 0;
  return Math.max(0,fbm(x+913.7,z-417.3,3,0.0105)-0.06)*Math.min(1,(r-150)/40);
}
const endTop=e=>28+Math.min(6,(e*26)|0);
function endCityAt(rx,rz){
  const k=rx+','+rz;let d=CITIES.get(k);
  if(d!==undefined)return d;
  d=null;
  for(let i=0;i<30&&!d;i++){
    const X=rx*ER+58+((hash2(rx*61+i*7,rz*43-i*9)*(ER-116))|0),Z=rz*ER+58+((hash2(rx*19-i*3,rz*71+i*13)*(ER-116))|0);
    if([[0,0],[6,0],[-6,0],[0,6],[0,-6]].some(([a,b])=>endIsle(X+a,Z+b)<0.05))continue;
    const y=endTop(endIsle(X,Z)),q=(hash2(X*3,Z*7)*4)|0,D=HD[q],S=HD[(q+1)%4],put=planPut(d={x:X,y,z:Z,q,b:new Map(),guard:[],ship:null});
    const P=(l,h,w,t)=>put(X+D[0]*l+S[0]*w,y+h,Z+D[1]*l+S[1]*w,t),at=(l,h,w)=>[X+D[0]*l+S[0]*w+0.5,y+h,Z+D[1]*l+S[1]*w+0.5];
    const chest=(l,h,w,f,kind)=>{const [a,b,c]=at(l,h,w).map(Math.floor);put(a,b,c,CHEST+(q+f)%4);LOOT_AT.set('e'+a+','+b+','+c,[kind,(hash2(a*17+3,c*11-b)*1e9)|0]);};
    const tower=(L,H,R,floors,open)=>{ // storeys of five, a ladder in one corner, windows on all sides
      for(let f=0;f<floors;f++)for(let l=-R;l<=R;l++)for(let w=-R;w<=R;w++){
        const e=Math.max(Math.abs(l),Math.abs(w))===R,c=Math.abs(l)===R&&Math.abs(w)===R,hole=l===-R+1&&w===-R+1;
        P(L+l,H+f*5,w,hole&&f?AIR:c?WOOLP:PURP);
        for(let h=1;h<5;h++)P(L+l,H+f*5+h,w,c?WOOLP:e?(h>1&&h<4&&(l===0||w===0)?GLASS:PURP):AIR);
        if(!e&&l===0&&w===0)P(L,H+f*5,0,GLOWSTONE);
      }
      const T=H+floors*5;
      for(let l=-R-1;l<=R+1;l++)for(let w=-R-1;w<=R+1;w++){
        const m=Math.max(Math.abs(l),Math.abs(w)),hole=l===-R+1&&w===-R+1;
        P(L+l,T,w,hole?AIR:m===R+1?WOOLP:PURP);if(m===R+1&&(l+w)%2===0)P(L+l,T+1,w,PURP);else P(L+l,T+1,w,AIR);
      }
      for(let h=1;h<=floors*5+(open?0:-5);h++)P(L-R+1,H+h,-R+1,LADDER+(q+3)%4); // hangs on the wall at w = -R
      return T;
    };
    for(let l=-4;l<=4;l++)for(let w=-4;w<=4;w++)for(let h=-5;h<0;h++)P(l,h,w,ENDSTONE);
    const n=3+((hash2(X,Z*3)*2)|0),top=tower(0,0,4,n,true);
    for(let h=1;h<4;h++)for(let w=-1;w<=1;w++)P(-4,h,w,h===3||w?PURP:AIR); // the way in
    P(-5,1,0,AIR);P(-5,2,0,AIR);
    chest(3,(n-1)*5+1,2,2,'city');d.guard.push(at(0,6,2),at(2,(n-1)*5+1,0),at(3,top+1,3));
    // a bridge to a tower that hangs over the void
    const B=(n-1)*5,L2=17;
    for(let l=4;l<=L2-3;l++)for(let w=-1;w<=1;w++){P(l,B,w,PURP);for(let h=1;h<4;h++)if(l>4||h<3)P(l,B+h,w,l>4&&w&&h===1&&l%3===0?PURP:l===4&&w?PURP:AIR);}
    tower(L2,B,3,2,false);
    for(const l of [L2-3])for(let h=1;h<3;h++)P(l,B+h,0,AIR);
    for(let r=2,h=-1;r>=0;r--,h--)for(let l=-r;l<=r;l++)for(let w=-r;w<=r;w++)P(L2+l,B+h,w,PURP);
    for(let h=1;h<3;h++)P(L2+3,B+5+h,0,AIR); // a door into nothing: the ship lies beyond it
    chest(L2,B+6,2,3,'city');d.guard.push(at(L2,B+1,1),at(L2+1,B+6,-1));
    // the ship
    const L3=L2+16,H3=B+5;
    for(let l=-7;l<=8;l++){
      const W=l>7?0:l>5?1:2;
      for(let w=-W;w<=W;w++){
        P(L3+l,H3-2,w,Math.abs(w)===W&&W>1?AIR:PURP);P(L3+l,H3-1,w,Math.abs(w)===W||l===-7?PURP:AIR);P(L3+l,H3,w,Math.abs(w)===W||l===-7||l===8?WOOLP:PURP);
        if((Math.abs(w)===W||l===-7)&&l>-7)P(L3+l,H3+1,w,l%2?AIR:PURP);
      }
    }
    for(let l=-7;l<=-3;l++)for(let w=-2;w<=2;w++){const e=l===-7||l===-3||Math.abs(w)===2;if(e)for(let h=1;h<4;h++)P(L3+l,H3+h,w,l===-3&&w===0&&h<3?AIR:h===2&&w===0?GLASS:PURP);P(L3+l,H3+4,w,WOOLP);}
    P(L3-5,H3+4,0,GLOWSTONE);
    for(let h=1;h<9;h++)P(L3+2,H3+h,0,OBSIDIAN);
    for(let w=-2;w<=2;w++)for(let h=5;h<8;h++)if(w)P(L3+2,H3+h,w,WOOLP);
    P(L3+2,H3+9,0,GLOWSTONE);
    chest(L3-6,H3+1,0,2,'ship');d.ship=at(L3,H3+1,0);d.guard.push(at(L3-4,H3+1,1),at(L3+4,H3+1,0));
  }
  CITIES.set(k,d);
  return d;
}
function endGate(){ // where the outer gateway stands: on land, a short walk from the nearest city
  if(egateOut)return egateOut;
  let best=null,bd=1e9;
  for(let a=-3;a<=2;a++)for(let b=-3;b<=2;b++){const c=endCityAt(a,b);if(c&&Math.hypot(c.x,c.z)<bd){bd=Math.hypot(c.x,c.z);best=c;}}
  const c=best||{x:300,z:0,q:0},B=HD[(c.q+2)%4]; // on the side where its door is
  for(let r=34;r>=9;r--)for(const s of [0,6,-6,12,-12]){
    const x=c.x+B[0]*r+B[1]*s,z=c.z+B[1]*r+B[0]*s;
    if([[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([a,b])=>endIsle(x+a,z+b)>0.02))return egateOut=[x,endTop(endIsle(x,z)),z];
  }
  return egateOut=[c.x+B[0]*9,28,c.z+B[1]*9];
}
function genEnd(cx,cz){
  const b=new Uint16Array(CH*CH*WH);
  const bx=cx*CH,bz=cz*CH;
  for(let x=0;x<CH;x++)for(let z=0;z<CH;z++){
    const wx=bx+x,wz=bz+z;
    const r=Math.hypot(wx,wz);
    const R=52+fbm(wx+321.3,wz-321.3,2,0.03)*10;
    if(r<R){
      const th=5+Math.floor(fbm(wx-77.1,wz+77.1,2,0.05)*3);
      const y0=28;
      for(let y=Math.max(1,y0-th);y<=y0;y++)b[x+z*CH+y*256]=ENDSTONE;
    }
    // obsidian pillars
    for(const p of ENDPILLARS){
      if(Math.hypot(wx-p.x,wz-p.z)<2.6){
        for(let y=20;y<=p.top&&y<WH;y++)b[x+z*CH+y*256]=OBSIDIAN;
      }
    }
    // entry platform at (46,30,0)
    if(Math.abs(wx-46)<=2&&Math.abs(wz)<=2){
      b[x+z*CH+30*256]=OBSIDIAN;
      for(let y=31;y<=33;y++)b[x+z*CH+y*256]=AIR;
    }
    if(r>150){
      const e=endIsle(wx,wz);
      if(e>0){const top=endTop(e);for(let y=Math.max(2,28-Math.min(22,2+((e*95)|0)));y<=top;y++)b[x+z*CH+y*256]=ENDSTONE;}
    }
  }
  if(Math.hypot(bx+8,bz+8)>150){
    const l=endCityAt(Math.floor(bx/ER),Math.floor(bz/ER)),q=l&&l.b.get(ckey(cx,cz));
    if(q)for(let i=0;i<q.length;i+=2)b[q[i]]=q[i+1];
  }
  for(const g of [EGATE,...(Math.hypot(bx+8,bz+8)>150?[endGate()]:[])])for(let a=-1;a<=1;a++)for(let c=-2;c<=2;c++)for(let h=0;h<=4;h++){ // the gateways
    const x=g[0]+a-bx,z=g[2]+c-bz;
    if(x<0||x>15||z<0||z>15)continue;
    b[x+z*CH+(g[1]+h)*256]=h===0?(Math.abs(c)<2?OBSIDIAN:ENDSTONE):a?AIR:Math.abs(c)===1||h===3?(Math.abs(c)<2?OBSIDIAN:AIR):c===0&&h<3?PORTAL:AIR;
  }
  return b;
}

// --- block light engine (torches, glowstone, lava, portals) -----------------------
// A cell holds block light | sky light << 4. A new chunk is calculated whole; after that relight() only touches the cells a changed block affects.
const OPQ=Uint8Array.from({length:1024},(_,t)=>TILES[t]&&isOpaque(t)?1:0),EMI=Uint8Array.from({length:1024},(_,t)=>lightEmit(t));
const LIT=new Set(); // chunks whose light changed, so their picture is out of date
const LC=48*48,LN=LC*WH,LCH=new Uint8Array(LC),LIDX=new Uint8Array(LC),LMASK=new Uint16Array(LC); // 3x3 chunks: column -> chunk, place in it, chunks that see it
for(let z=0;z<48;z++)for(let x=0;x<48;x++){
  const c=x+z*48,at=(a,b)=>1<<((Math.max(0,Math.min(47,a))>>4)+(Math.max(0,Math.min(47,b))>>4)*3);
  LCH[c]=(x>>4)+(z>>4)*3;LIDX[c]=(x&15)+(z&15)*16;LMASK[c]=at(x,z)|at(x-1,z)|at(x+1,z)|at(x,z-1)|at(x,z+1);
}
let _LB=null,_LS=null,_LQ=null,_TOP=null,_DEEP=null;
function ensureSrcs(c){
  if(c.srcs)return;
  c.srcs=new Set();
  for(let i=0;i<c.b.length;i++)if(EMI[c.b[i]])c.srcs.add(i);
}
const LSTEP=[1,-1,48,-48,LC,-LC];
function bfsSpread(buf,qt){ // solid cells hold 255, so nothing enters them
  const Q=_LQ,cap=Q.length;
  for(let qh=0;qh<qt;qh++){
    const ri=Q[qh],nl=buf[ri]-1;
    if(nl<=0)continue;
    for(let d=0;d<6;d++){
      const ni=ri+LSTEP[d];
      if(ni<0||ni>=LN||buf[ni]>=nl)continue;
      buf[ni]=nl;
      if(qt<cap)Q[qt++]=ni;
    }
  }
}
function computeLight(c){
  if(!_LB){_LB=new Uint8Array(LN);_LS=new Uint8Array(LN);_LQ=new Int32Array(LN*2);_TOP=new Int32Array(LC);_DEEP=new Uint8Array(LC);}
  const B9=[];let any=false;
  for(let dz=0;dz<3;dz++)for(let dx=0;dx<3;dx++){const n=getChunk(c.cx-1+dx,c.cz-1+dz);ensureSrcs(n);if(n.srcs.size)any=true;B9.push(n);}
  // ---- sky: open columns are fully lit, from there it spreads into overhangs and caves ----
  _TOP.fill(-1);_DEEP.fill(0);
  let hi=0;
  for(const n of B9){let i=n.b.length-1;while(i>0&&n.b[i]===AIR)i--;hi=Math.max(hi,i>>8);}
  hi=Math.min(WH-1,hi+16); // light of the top blocks reaches this far
  _LS.fill(15,(hi+1)*LC);
  for(let y=hi;y>=0;y--)for(let k=0;k<9;k++){
    const b=B9[k].b,o=(k%3)*16+((k/3)|0)*768+y*LC,t0=(k%3)*16+((k/3)|0)*768;
    for(let z=0;z<16;z++){
      let i=y*256+z*16,r=o+z*48,q=t0+z*48;
      for(let x=0;x<16;x++,i++,r++,q++){
        if(OPQ[b[i]]){_LS[r]=255;if(_TOP[q]<0)_TOP[q]=y;}
        else if(_TOP[q]>=0)_LS[r]=0;else if(isWaterAny(b[i])){const d=_DEEP[q]=Math.min(65,_DEEP[q]+1);_LS[r]=15-(d/5|0);}else _LS[r]=15-(_DEEP[q]/5|0); // under water it gets darker with every few blocks
      }
    }
  }
  for(let y=0;y<=hi;y++)for(let i=0;i<48;i++){const o=y*LC;_LS[o+i]=_LS[o+47*48+i]=_LS[o+i*48]=_LS[o+i*48+47]=255;} // the rim is too far away to matter
  if(any){_LB.fill(0,(hi+1)*LC);for(let i=0,n=(hi+1)*LC;i<n;i++)_LB[i]=_LS[i]===255?255:0;}
  let qt=0;
  for(let rz=1;rz<47;rz++)for(let rx=1;rx<47;rx++){
    const q=rx+rz*48,t0=_TOP[q],tn=Math.min(WH-1,Math.max(_TOP[q-1],_TOP[q+1],_TOP[q-48],_TOP[q+48]));
    for(let y=t0+1;y<=tn;y++)if(qt<_LQ.length)_LQ[qt++]=q+y*LC;
  }
  bfsSpread(_LS,qt);
  // ---- blocks that shine ----
  if(any){
    qt=0;
    B9.forEach((n,k)=>n.srcs.forEach(i=>{
      const x=(k%3)*16+(i&15),z=((k/3)|0)*16+(i>>4&15),r=x+z*48+(i>>8)*LC,l=EMI[n.b[i]];
      if(x<1||x>46||z<1||z>46)return;
      if(_LB[r]!==255){if(_LB[r]<l){_LB[r]=l;_LQ[qt++]=r;}}
      else for(const s of LSTEP){const m=r+s;if(m>=0&&m<LN&&_LB[m]<l-1){_LB[m]=l-1;_LQ[qt++]=m;}} // a solid one lights its neighbours
    }));
    bfsSpread(_LB,qt);
  }
  if(!c.light)c.light=new Uint8Array(CH*CH*WH);
  c.light.fill(240,(hi+1)*256);
  for(let y=0,i=0;y<=hi;y++)for(let z=16;z<32;z++)for(let x=16;x<32;x++,i++){
    const r=x+z*48+y*LC,s=_LS[r];
    c.light[i]=s===255?EMI[c.b[i]]:(any?_LB[r]:0)|s<<4;
  }
  c.lightOk=true;
}
function relight(cx,cz,wx,wy,wz,old,t){
  const wasOp=OPQ[old],isOp=OPQ[t],oe=EMI[old],ne=EMI[t];
  const wet=isWaterAny(old)!==isWaterAny(t);if(wasOp===isOp&&oe===ne&&!wet)return;
  const N9=[];let ok=true;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const n=chunks.get(ckey(cx+dx,cz+dz));N9.push(n);if(!n||!n.lightOk)ok=false;}
  if(!ok){for(const n of N9)if(n){n.lightOk=false;n.lv=(n.lv||0)+1;LIT.add(n);}return;} // next to land that is not lit yet: calculate it all later
  let mask=0;
  const col0=(wx&15)+16+((wz&15)+16)*48,c0=col0+wy*LC;
  for(const sh of [4,0]){
    const keep=sh?15:240,rem=[],add=[],lift=[];
    const get=r=>{const c=r%LC;return N9[LCH[c]].light[LIDX[c]+((r/LC)|0)*256]>>sh&15;};
    const blk=r=>{const c=r%LC;return N9[LCH[c]].b[LIDX[c]+((r/LC)|0)*256];};
    const set=(r,v)=>{const c=r%LC,L=N9[LCH[c]].light,i=LIDX[c]+((r/LC)|0)*256;L[i]=L[i]&keep|v<<sh;mask|=LMASK[c];};
    const around=(r,f)=>{const c=r%LC,x=c%48;if(x<47)f(r+1);if(x>0)f(r-1);if(c<LC-48)f(r+48);if(c>=48)f(r-48);if(r+LC<LN)f(r+LC);if(r>=LC)f(r-LC);};
    const cols=new Map(),sky=r=>{ // light that comes straight down to this cell; weaker under water, 0 below a roof
      const c=r%LC;let q=cols.get(c);if(!q){cols.set(c,q=new Uint8Array(WH));let d=0;for(let y=WH-1,s=c+y*LC;y>=0;y--,s-=LC){const b=blk(s);if(OPQ[b])break;if(isWaterAny(b))d++;q[y]=15-(Math.min(65,d)/5|0);}}
      return q[(r/LC)|0];
    };
    const l=get(c0);
    if(sh){
      if(wasOp===isOp&&!wet)continue;
      if(isOp&&l){set(c0,0);rem.push(c0,l);}
      if(wy===WH-1||sky(c0+LC))for(let r=isOp?c0-LC:c0;r>=0;r-=LC){
        if(OPQ[blk(r)])break;
        const v=get(r),n=sky(r);if(n<v){set(r,0);rem.push(r,v);}if(n!==v)lift.push(r,n);
      }
      if(!isOp&&wasOp)around(c0,r=>add.push(r));
    }else{
      if(l&&(oe>ne||(isOp&&!wasOp))){set(c0,0);rem.push(c0,l);}
      if(ne>get(c0)){set(c0,ne);add.push(c0);}
      if(!isOp)around(c0,r=>add.push(r));
    }
    for(let i=0;i<rem.length;i+=2){
      const ol=rem[i+1];
      around(rem[i],r=>{
        const v=get(r);
        if(!v)return;
        if(v<ol){const e=sh?sky(r):EMI[blk(r)];if(sh&&e>=v){add.push(r);return;}set(r,e);rem.push(r,v);if(e)add.push(r);}
        else add.push(r);
      });
    }
    for(let i=0;i<lift.length;i+=2){if(get(lift[i])<lift[i+1])set(lift[i],lift[i+1]);add.push(lift[i]);}
    for(let i=0;i<add.length;i++){
      const nl=get(add[i])-1;
      if(nl>0)around(add[i],r=>{if(get(r)<nl&&!OPQ[blk(r)]){set(r,nl);add.push(r);}});
    }
  }
  for(let k=0;k<9;k++)if(mask>>k&1){LIT.add(N9[k]);N9[k].lv=(N9[k].lv||0)+1;}
}
function ensureLight(cx,cz){
  const c=getChunk(cx,cz);
  if(!c.lightOk)computeLight(c);
}
function getLight(wx,wy,wz){ // packed: block | sky<<4
  if(wy<0)return 0;
  if(wy>=WH)return 240;
  const c=chunks.get(ckey(wx>>4,wz>>4));
  if(!c||!c.light)return 0;
  return c.light[(wx&15)+(wz&15)*CH+wy*256];
}

// --- redstone ----------------------------------------------------------------------
// Whoever changes something works out the whole circuit and sends the results as ordinary block changes, so all players see the same.
const F6=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]],H2F=[3,0,2,1],F2H=[1,3,2,0]; // face <-> compass direction
const isLever=t=>t>=LEVER&&t<BUTTON,isButton=t=>t>=BUTTON&&t<RTORCH,isRTorch=t=>t>=RTORCH&&t<REP,isRep=t=>t>=REP&&t<PISTON,isPiston=t=>t>=PISTON&&t<PHEAD;
const mountFace=t=>{const m=((t-(isLever(t)?LEVER:isButton(t)?BUTTON:RTORCH))>>1);return m<4?H2F[m]:5;};
const isOn=t=>isObs(t)||isCmp(t)||isDays(t)?!!((t-OBSV)&1):isLever(t)||isButton(t)||isRTorch(t)||isRep(t)?!!((t-LEVER)&1):t===PLATE+1||gives(t);
const repDir=t=>(t-REP)>>2,cmpDir=t=>(t-CMPR)/6|0;
const outF=t=>isRep(t)?H2F[repDir(t)]:isCmp(t)?H2F[cmpDir(t)]:isObs(t)?((t-OBSV)>>1)^1:-1; // the one side it gives power out of
const leads=t=>isOpaque(t)&&!isObs(t); // a block that passes power on
const rests=t=>t===WEEP?6:isWet(t)?4:isBann(t)||t===SCAF||t===BAMB||t===PETAL?4:isCoco(t)?((t-COCOA)/3)|0:isClus(t)?((t-AMCL)>>2<4?F2H[(t-AMCL)>>2]:(t-AMCL)>>2===5?4:6):t>=LADDER&&t<LADDER+4?t-LADDER:isVine(t)?t-VINE:isFrame(t)?t-FRAMEW:isPaint(t)?t-PAINT:isStand(t)?4:t>=TORCHW&&t<TORCHW+4?t-TORCHW:isLever(t)?(t-LEVER)>>1:isButton(t)?(t-BUTTON)>>1:isRTorch(t)?(t-RTORCH)>>1:isSign(t)?5:isRail(t)||(CROSS(t)&&t!==WEB)||isWire(t)||t===PLATE||t===PLATE+1||isRep(t)||isCmp(t)||isCandle(t)||isFPot(t)||isCake(t)||isCarpet(t)||t===LANT?4:t===LANTH?6:-1; // side that holds it: 0-3 compass, 4 below, 6 above
function wireLinks(x,y,z){ // to which of the four sides a wire runs
  return HD.map(([a,b],d)=>{
    const t=getBlock(x+a,y,z+b);
    if(isWire(t)||t===RBLOCK||t===PLATE||t===PLATE+1||isLever(t)||isButton(t)||isRTorch(t))return true;
    if(isRep(t))return repDir(t)%2===d%2;
    if(isCmp(t)||isDays(t)||isSens(t)||t===LROD||t===LROD+1)return true;if(isObs(t))return outF(t)===H2F[(d+2)%4];
    if(isOpaque(t))return isWire(getBlock(x+a,y+1,z+b))&&!isOpaque(getBlock(x,y+1,z));
    return isWire(getBlock(x+a,y-1,z+b));
  });
}
function wireAims(x,y,z,d){const l=wireLinks(x,y,z),n=l.filter(q=>q).length;return n===0||l[d]||(n===1&&l[(d+2)%4]);}
const emits=(t,f)=>t===RBLOCK||(isOn(t)&&(isRTorch(t)?f!==mountFace(t):outF(t)>=0?f===outF(t):true)); // gives power out of its side f
function strongIn(x,y,z){ // a solid block that passes power on, also into wire
  for(let f=0;f<6;f++){
    const t=getBlock(x+F6[f][0],y+F6[f][1],z+F6[f][2]);
    if(!isOn(t))continue;
    if(gives(t))continue;if(isLever(t)||isButton(t)?mountFace(t)===(f^1):t===PLATE+1?f===4:isRTorch(t)?f===5:outF(t)===(f^1))return true;
  }
  return false;
}
function weakIn(x,y,z){
  if(getBlock(x,y+1,z)===WIRE+1)return true;
  for(let f=0;f<4;f++){const a=x+F6[f][0],b=z+F6[f][2];if(getBlock(a,y,b)===WIRE+1&&wireAims(a,y,b,F2H[f^1]))return true;}
  return false;
}
const blockLive=(x,y,z)=>{const t=getBlock(x,y,z);return t===RBLOCK||(leads(t)&&(strongIn(x,y,z)||weakIn(x,y,z)));};
function feeds(x,y,z,f){ // does power come in through side f?
  const a=x+F6[f][0],b=y+F6[f][1],c=z+F6[f][2],t=getBlock(a,b,c);
  if(emits(t,f^1))return true;
  if(t===WIRE+1)return f===4||(f<4&&wireAims(a,b,c,F2H[f^1]));
  return leads(t)&&(strongIn(a,b,c)||weakIn(a,b,c));
}
const powered=(x,y,z,not=-1)=>{for(let f=0;f<6;f++)if(f!==not&&feeds(x,y,z,f))return true;return false;};
const wireFed=(x,y,z)=>F6.some((o,f)=>{const a=x+o[0],b=y+o[1],c=z+o[2],t=getBlock(a,b,c);return emits(t,f^1)||(leads(t)&&strongIn(a,b,c));});
function wireNext(x,y,z){
  const o=[];
  for(const [a,b] of HD){
    const t=getBlock(x+a,y,z+b);
    if(isWire(t))o.push([x+a,y,z+b]);
    else if(isOpaque(t)){if(isWire(getBlock(x+a,y+1,z+b))&&!isOpaque(getBlock(x,y+1,z)))o.push([x+a,y+1,z+b]);}
    else if(isWire(getBlock(x+a,y-1,z+b)))o.push([x+a,y-1,z+b]);
  }
  return o;
}
let fullness=()=>null; // what a comparator sees in the box behind it; the game fills this in, where the boxes are
function cmpWant(x,y,z,t){
  const d=cmpDir(t),o=HD[d],m=((t-CMPR)%6)>>1;
  for(const s of [1,3]){const e=(d+s)%4,f=H2F[e],a=x+HD[e][0],b=z+HD[e][1],q=getBlock(a,y,b);if(emits(q,f^1)||(q===WIRE+1&&wireAims(a,y,b,F2H[f^1])))return false;} // power from the side switches it off
  let v=fullness(x-o[0],y,z-o[1]);if(v===null&&isOpaque(getBlock(x-o[0],y,z-o[1])))v=fullness(x-2*o[0],y,z-2*o[1]);
  return v===null?feeds(x,y,z,H2F[d]^1):m===0?v>0:v>=(m===1?0.5:0.999);
}
const RSQ=[],RSBURN=new Map(),RSDOOR=new Map(),rsKey=(x,y,z)=>x+','+y+','+z;
let RSNOW=0;
const rsReacts=t=>(t>=RBLOCK&&t<RSEND)||t===TNT||isDoor(t)||isTrap(t)||isGate(t)||t===PRAIL||t===PRAIL+1||isDisp(t)||t===NOTE||isObs(t)||isCmp(t)||isDays(t)||isBulb(t)||isSens(t)||t===LROD||t===LROD+1;
function rsNear(x,y,z){for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)if(Math.abs(a)+Math.abs(b)+Math.abs(c)<=2&&rsReacts(getBlock(x+a,y+b,z+c)))return true;return false;}
function rsLater(x,y,z,s){if(!RSQ.some(q=>q.x===x&&q.y===y&&q.z===z))RSQ.push({x,y,z,at:RSNOW+s});}
// E: set(x,y,z,t), tnt(x,y,z), pop(x,y,z,t) = break it, shove(cells,face) = carry who stands there, sound(what,x,y,z)
function rsUpdate(list,E){ // something changed at these places
  for(let round=0;list.length&&round<60;round++){
    const seen=new Set(),wires=[],rest=[],next=[],set=(x,y,z,t)=>{E.set(x,y,z,t);next.push([x,y,z]);};
    for(const [x,y,z] of list)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){
      if(Math.abs(a)+Math.abs(b)+Math.abs(c)>2&&!(Math.abs(b)===1&&Math.abs(a)+Math.abs(c)===1))continue;
      const t=getBlock(x+a,y+b,z+c);
      if(!rsReacts(t))continue;
      const k=rsKey(x+a,y+b,z+c);
      if(seen.has(k))continue;
      seen.add(k);(isWire(t)?wires:rest).push([x+a,y+b,z+c]);
    }
    for(const [x,y,z] of list)for(let f=0;f<6;f++){const a=x+F6[f][0],b=y+F6[f][1],c=z+F6[f][2],t=getBlock(a,b,c);if(isObs(t)&&(t-OBSV)>>1===(f^1))rsLater(a,b,c,0.1);} // an observer sees the change in front of its face
    const done=new Set();
    for(const w of wires){
      if(done.has(rsKey(...w)))continue;
      const net=[w];done.add(rsKey(...w));
      for(let i=0;i<net.length&&net.length<3000;i++)for(const n of wireNext(...net[i])){const k=rsKey(...n);if(!done.has(k)){done.add(k);net.push(n);}}
      const lit=new Map(),q=[];
      for(const n of net)if(wireFed(...n)){lit.set(rsKey(...n),15);q.push(n);}
      for(let i=0;i<q.length;i++){const p=lit.get(rsKey(...q[i]))-1;if(p>0)for(const n of wireNext(...q[i])){const k=rsKey(...n);if(!lit.has(k)){lit.set(k,p);q.push(n);}}} // all sources give 15, so the first to arrive is the strongest
      for(const n of net){const t=lit.has(rsKey(...n))?WIRE+1:WIRE;if(getBlock(...n)!==t)set(...n,t);}
    }
    const pr=new Set(rest.map(q=>rsKey(...q)));
    for(let i=0,far=new Map();i<rest.length;i++){ // a change at one powered rail can matter to those nine further on
      const [x,y,z]=rest[i];if(![PRAIL,PRAIL+1].includes(getBlock(x,y,z)))continue;
      const n=far.get(rsKey(x,y,z))||0;if(n>8)continue;
      const s=railShape(x,y,z);
      for(const d of [s[0],s[1]]){const e=s[3][d];if(e===null)continue;const p=[x+HD[d][0],y+e,z+HD[d][1]],t=getBlock(...p),q=rsKey(...p);if((t===PRAIL||t===PRAIL+1)&&!pr.has(q)){pr.add(q);far.set(q,n+1);rest.push(p);}}
    }
    for(const [x,y,z] of rest){
      const t=getBlock(x,y,z);
      if(t===LAMP||t===LAMP+1){const w=LAMP+(powered(x,y,z)?1:0);if(w!==t)set(x,y,z,w);}
      else if(isBulb(t)){const p=powered(x,y,z)?1:0,w=t-CBULB;if(p!==(w&1))set(x,y,z,CBULB+(p?(w^2)|1:w&2));} // every pulse switches it over
      else if(t===PRAIL||t===PRAIL+1){const w=PRAIL+(railPower(x,y,z)?1:0);if(w!==t)set(x,y,z,w);}
      else if(t===TNT){if(powered(x,y,z)){E.tnt(x,y,z);next.push([x,y,z]);}}
      else if(isDisp(t)||t===NOTE){const k=rsKey(x,y,z),p=powered(x,y,z);if(p!==!!RSDOOR.get(k)){RSDOOR.set(k,p);if(p&&E.fire)E.fire(x,y,z,t);}}
      else if(isTrap(t)||isGate(t)){
        const k=rsKey(x,y,z),p=powered(x,y,z),q=isTrap(t)?TRAP:GATE;
        if(p!==!!RSDOOR.get(k)){RSDOOR.set(k,p);if(!!((t-q)&1)!==p){E.set(x,y,z,q+((t-q)^1));E.sound('door',x,y,z);}}
      }
      else if(isDoor(t)&&!doorTop(t)){
        const k=rsKey(x,y,z),p=powered(x,y,z)||powered(x,y+1,z),base=t>=IDOORB?IDOORB:DOORB,was=base===IDOORB?!!((t-base)&1):!!RSDOOR.get(k); // nothing else moves an iron door; a wooden one is also opened by hand
        if(p!==was){RSDOOR.set(k,p);if(!!((t-base)&1)!==p){E.set(x,y,z,base+((t-base)^1));const u=getBlock(x,y+1,z);if(doorTop(u))E.set(x,y+1,z,(base===IDOORB?IDOORT:DOORT)+((t-base)^1));E.sound('door',x,y,z);}}
      }
      else if(isRTorch(t)){const o=F6[mountFace(t)];if(isOn(t)===blockLive(x+o[0],y+o[1],z+o[2]))rsLater(x,y,z,0.1);}
      else if(isRep(t)){if(isOn(t)!==feeds(x,y,z,H2F[repDir(t)]^1))rsLater(x,y,z,(t-REP)&2?0.4:0.1);}
      else if(isObs(t)){if(isOn(t))rsLater(x,y,z,0.15);}
      else if(isCmp(t)){if(isOn(t)!==cmpWant(x,y,z,t))rsLater(x,y,z,0.1);}
      else if(isPiston(t)){const b=t-(t>=SPISTON?SPISTON:PISTON);if(!!(b&1)!==powered(x,y,z,b>>1))rsLater(x,y,z,0.05);}
    }
    list=next;
  }
}
function rsDoors(cells){ // somebody else changed something here: remember which wooden doors have power now
  for(const [x,y,z] of cells)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){
    const t=getBlock(x+a,y+b,z+c);
    if(t>=DOORB&&t<DOORB+8)RSDOOR.set(rsKey(x+a,y+b,z+c),powered(x+a,y+b,z+c)||powered(x+a,y+b+1,z+c));
    else if(isTrap(t)||isGate(t)||isDisp(t)||t===NOTE)RSDOOR.set(rsKey(x+a,y+b,z+c),powered(x+a,y+b,z+c));
  }
}
function rsRun(dt,E){ // things that react with a delay
  RSNOW+=dt;
  for(let i=RSQ.length-1;i>=0;i--){
    const q=RSQ[i];
    if(q.at>RSNOW)continue;
    if(E.far&&E.far(q.x,q.z)){q.at=RSNOW+2;continue;} // nobody there to see it: wait
    RSQ.splice(i,1);
    const {x,y,z}=q,t=getBlock(x,y,z);
    if(isButton(t)){if(isOn(t)){E.set(x,y,z,t-1);E.sound('click',x,y,z);rsUpdate([[x,y,z]],E);}}
    else if(isRTorch(t)){
      const o=F6[mountFace(t)];
      if(isOn(t)!==blockLive(x+o[0],y+o[1],z+o[2]))continue;
      const k=rsKey(x,y,z),b=(RSBURN.get(k)||[]).filter(s=>RSNOW-s<3);b.push(RSNOW);RSBURN.set(k,b);
      if(b.length>10&&!isOn(t)){RSBURN.set(k,[]);rsLater(x,y,z,5);continue;} // a loop that runs too fast burns out for a while
      E.set(x,y,z,isOn(t)?t-1:t+1);rsUpdate([[x,y,z]],E);
    }else if(isRep(t)){
      const f=feeds(x,y,z,H2F[repDir(t)]^1);
      if(f===isOn(t))continue;
      E.set(x,y,z,f?t+1:t-1);rsUpdate([[x,y,z]],E);
    }else if(isObs(t)){ // on for a moment, then off again
      if(!isOn(t)){const k=rsKey(x,y,z),b=(RSBURN.get(k)||[]).filter(s=>RSNOW-s<3);b.push(RSNOW);RSBURN.set(k,b);if(b.length>8){RSBURN.set(k,[]);rsLater(x,y,z,5);continue;}}
      const was=isOn(t);E.set(x,y,z,was?t-1:t+1);if(!was&&E.seen)E.seen();rsUpdate([[x,y,z]],E);if(!was)rsLater(x,y,z,0.15);
    }else if(isCmp(t)){
      if(cmpWant(x,y,z,t)===isOn(t))continue;
      if(!isOn(t)){const k=rsKey(x,y,z),b=(RSBURN.get(k)||[]).filter(s=>RSNOW-s<3);b.push(RSNOW);RSBURN.set(k,b);if(b.length>8){RSBURN.set(k,[]);rsLater(x,y,z,5);continue;}} // a loop through itself has to rest
      E.set(x,y,z,isOn(t)?t-1:t+1);rsUpdate([[x,y,z]],E);
    }else if(isPiston(t))movePiston(x,y,z,t,E);
  }
}
const FIXED=t=>isTsp(t)||t===VAULT||isLect(t)||isBann(t)||isPaint(t)||isStand(t)||isSens(t)||isShri(t)||t===LROD||t===LROD+1||isFrame(t)||t===REIN||t===BUDAM||t===CAMP||isNest(t)||[JUKE,BEDROCK,OBSIDIAN,ENDFRAME,ENDFRAMEEYE,ENDPORTAL,PORTAL,SPAWNER,ENCHT,BREW,ANVIL,BEACON,NOTE,ECHEST,SHBOX].includes(t)||isHopper(t)||isDisp(t)||isChest(t)||isFurn(t)||isDoor(t)||isBed(t)||(t>=PHEAD&&t<PHEAD+6)||(isPiston(t)&&(t-PISTON)%2===1);
const GIVES=t=>t===AIR||isFluid(t)||rests(t)>=0||isLeafB(t)||t===PUMPKIN;  // makes way for a piston
function movePiston(x,y,z,t,E){
  const base=t>=SPISTON?SPISTON:PISTON,f=(t-base)>>1,o=F6[f],out=!!((t-base)&1),want=powered(x,y,z,f),at=i=>[x+o[0]*i,y+o[1]*i,z+o[2]*i];
  if(out===want)return;
  const touched=[[x,y,z]],put=(p,b)=>{E.set(...p,b);touched.push(p);};
  if(want){
    let n=1;
    while(n<=13&&!GIVES(getBlock(...at(n)))){const p=at(n);if(FIXED(getBlock(...p))||p[1]<1||p[1]>=WH-1)return;n++;}
    if(n>13)return;
    const e=getBlock(...at(n));
    if(e!==AIR&&!isFluid(e))E.pop(...at(n),e);
    const line=[];for(let i=n-1;i>=1;i--)line.push([at(i),getBlock(...at(i))]);
    E.shove(range(1,n).map(at),f);
    for(let i=n-1;i>=1;i--)put(at(i+1),line[n-1-i][1]);
    put(at(1),PHEAD+f);E.set(x,y,z,t+1);
    E.sound('out',x,y,z);
  }else{
    E.set(x,y,z,t-1);
    if(getBlock(...at(1))===PHEAD+f){
      const b=getBlock(...at(2));
      if(base===SPISTON&&!GIVES(b)&&!FIXED(b)){put(at(1),b);put(at(2),AIR);}else put(at(1),AIR);
    }
    E.sound('in',x,y,z);
  }
  E.moved(touched);
  rsUpdate(touched,E);
}

// ---- rails and minecarts ----
// To which of the four sides a rail continues: 0 level, 1 up, -1 down, null not at all.
const railLinks=(x,y,z)=>HD.map(([a,b])=>isRail(getBlock(x+a,y,z+b))?0:isRail(getBlock(x+a,y+1,z+b))?1:isRail(getBlock(x+a,y-1,z+b))?-1:null);
function railShape(x,y,z){ // [one end, other end, the side that climbs or -1, links]
  const l=railLinks(x,y,z),on=l.map(v=>v!==null),up=(a,b)=>l[a]===1?a:l[b]===1?b:-1;
  if(!(on[0]&&on[2])&&!(on[1]&&on[3])&&getBlock(x,y,z)===RAIL)for(let a=0;a<4;a++){const b=(a+1)%4;if(on[a]&&on[b])return b?[a,b,-1,l]:[0,3,-1,l];}
  const ew=(on[1]&&on[3]&&!(on[0]&&on[2]))||(!on[0]&&!on[2]&&(on[1]||on[3]));
  return ew?[1,3,up(1,3),l]:[0,2,up(0,2),l];
}
function railPower(x,y,z){ // power reaches eight powered rails along the track
  const seen=new Set([rsKey(x,y,z)]);let q=[[x,y,z]];
  for(let n=0;n<=8&&q.length;n++){
    const next=[];
    for(const [a,b,c] of q){
      if(powered(a,b,c))return true;
      const s=railShape(a,b,c);
      for(const d of [s[0],s[1]]){const e=s[3][d];if(e===null)continue;const p=[a+HD[d][0],b+e,c+HD[d][1]],t=getBlock(...p),k=rsKey(...p);if((t===PRAIL||t===PRAIL+1)&&!seen.has(k)){seen.add(k);next.push(p);}}
    }
    q=next;
  }
  return false;
}
function railExit(s,from,sw){ // where a cart that came in at side from goes out; sw: a lever switches a junction
  if(from===s[0])return s[1];if(from===s[1])return s[0];
  const o=(from+2)%4;return s[3][o]!==null?o:s[3][s[0]]===null?s[1]:s[3][s[1]]===null?s[0]:s[sw?1:0];
}
// A cart on rails: cell x,y,z, on its way from side a to side b, s = how far (0..1), v = speed.
function cartAt(c){ // -> [x,y,z, heading x,z, climb]
  const A=HD[c.a],B=HD[c.b],s=c.s;
  if((c.a+2)%4!==c.b){const t=s*Math.PI/2,C=Math.cos(t),S=Math.sin(t);return [c.x+0.5+(A[0]+B[0]-B[0]*C-A[0]*S)/2,c.y,c.z+0.5+(A[1]+B[1]-B[1]*C-A[1]*S)/2,B[0]*S-A[0]*C,B[1]*S-A[1]*C,0];}
  const u=isRail(getBlock(c.x,c.y,c.z))?railShape(c.x,c.y,c.z)[2]:-1,g=u===c.b?1:u===c.a?-1:0;
  return [c.x+0.5+A[0]*(0.5-s),c.y+(g>0?s:g<0?1-s:0),c.z+0.5+A[1]*(0.5-s),-A[0],-A[1],g];
}
const cartTurn=c=>{const a=c.a;c.a=c.b;c.b=a;c.s=1-c.s;c.v=-c.v;};
function cartOn(x,y,z,hx,hz){ // puts a cart on the rail here, facing roughly the way hx,hz
  const s=railShape(x,y,z),d=q=>HD[q][0]*hx+HD[q][1]*hz,f=d(s[1])>=d(s[0]);
  return {x,y,z,a:f?s[0]:s[1],b:f?s[1]:s[0],s:0.5,v:0};
}
function cartStep(c,dt,push,load){ // push: how hard the rider leans forward (-1..1) along the way it faces; false when it left the track
  let t=getBlock(c.x,c.y,c.z);
  if(!isRail(t))return false;
  const sh=railShape(c.x,c.y,c.z);
  if(c.b!==sh[0]&&c.b!==sh[1]&&!(sh[3][c.b]!==null&&(c.a+2)%4===c.b)){c.a=sh[0];c.b=sh[1];} // the track changed under it
  const g=(c.a+2)%4===c.b?(sh[2]===c.b?1:sh[2]===c.a?-1:0):0;
  c.v-=g*7*dt;
  if(push&&(push>0?c.v<4:c.v>-4))c.v+=push*6*dt;
  if(t===PRAIL)c.v-=Math.sign(c.v)*Math.min(Math.abs(c.v),28*dt);
  else if(t===PRAIL+1){
    if(Math.abs(c.v)>0.05)c.v+=Math.sign(c.v)*15*dt;
    else{const block=d=>isOpaque(getBlock(c.x+HD[d][0],c.y,c.z+HD[d][1]));if(block(c.a))c.v=1;else if(block(c.b))c.v=-1;} // starts away from a wall
  }
  c.v*=Math.exp(-(load?0.05:0.3)*dt);
  if(Math.abs(c.v)<0.02&&!g)c.v=0;
  c.v=Math.max(-12,Math.min(12,c.v));
  if(c.v<0)cartTurn(c);
  let d=c.v*dt;
  for(let n=0;n<8&&d>0;n++){
    const q=railShape(c.x,c.y,c.z),st=(c.a+2)%4===c.b,L=!st?0.785:q[2]===c.a||q[2]===c.b?1.414:1,left=(1-c.s)*L;
    if(d<left){c.s+=d/L;return true;}
    d-=left;
    const x=c.x+HD[c.b][0],z=c.z+HD[c.b][1],h=c.y+(st&&q[2]===c.b?1:0),from=(c.b+2)%4;
    let y=null;
    if(isRail(getBlock(x,h,z)))y=h;else if(isRail(getBlock(x,h-1,z))&&railShape(x,h-1,z)[2]===from)y=h-1;
    if(y===null){
      c.s=1;
      if(isSolid(getBlock(x,h,z))){const v=c.v;c.v=0;c.s=0.98;c.bump=v>2;return true;}
      return false;
    }
    const n2=railShape(x,y,z);
    c.x=x;c.y=y;c.z=z;c.a=from;c.b=railExit(n2,from,!((n2[0]+2)%4===n2[1])?false:powered(x,y,z));c.s=0;
  }
  return true;
}
// ---- gliding: one step of a twentieth of a second, speeds in blocks per step, the way Minecraft does it ----
function glideTick(v,yw,pt,boost){
  const cp=Math.cos(pt),lx=-Math.sin(yw)*cp,ly=Math.sin(pt),lz=-Math.cos(yw)*cp,h=Math.hypot(v.x,v.z),c2=cp*cp;
  v.y+=0.08*(-1+c2*0.75);
  if(cp>1e-3){
    if(v.y<0){const d=v.y*-0.1*c2;v.x+=lx*d/cp;v.z+=lz*d/cp;v.y+=d;}
    if(pt>0){const d=h*ly*0.04;v.x-=lx*d/cp;v.z-=lz*d/cp;v.y+=d*3.2;}
    v.x+=(lx/cp*h-v.x)*0.1;v.z+=(lz/cp*h-v.z)*0.1;
  }
  if(boost){v.x+=lx*0.1+(lx*1.5-v.x)*0.5;v.y+=ly*0.1+(ly*1.5-v.y)*0.5;v.z+=lz*0.1+(lz*1.5-v.z)*0.5;}
  v.x*=0.99;v.y*=0.98;v.z*=0.99;
  return v;
}

// --- small entity utilities ---------------------------------------------------
function angDiff(a,b){
  let d=(a-b)%(Math.PI*2);
  if(d>Math.PI)d-=Math.PI*2;
  if(d<-Math.PI)d+=Math.PI*2;
  return d;
}
function rayBox(ox,oy,oz,dx,dy,dz,x0,y0,z0,x1,y1,z1){
  let t0=0,t1=Infinity;
  const ax=[[ox,dx,x0,x1],[oy,dy,y0,y1],[oz,dz,z0,z1]];
  for(let i=0;i<3;i++){
    const o=ax[i][0],d=ax[i][1],lo=ax[i][2],hi=ax[i][3];
    if(Math.abs(d)<1e-9){if(o<lo||o>hi)return null;}
    else{
      let ta=(lo-o)/d,tb=(hi-o)/d;
      if(ta>tb){const q=ta;ta=tb;tb=q;}
      if(ta>t0)t0=ta;
      if(tb<t1)t1=tb;
      if(t0>t1)return null;
    }
  }
  return t0;
}
function groundY(wx,wz){
  for(let y=WH-1;y>=0;y--){
    const b=getBlock(wx,y,wz);
    if(b===WATER||b===LAVA)return null;
    if(isSolid(b))return {y,b};
  }
  return null;
}
// ============================================================================
// [WORKER]  the same land, worked out beside the game so that it never stutters. Pure JS: game.js hands everything
// above the page part to its workers as text (POOL). Two kinds of work: whole chunks ready to draw, and far land.
// ============================================================================
const shown=t=>t===AIR||TILES[t]?t:AIR; // a block from a newer version: kept in the records, not drawn
const GREW2=1798004304000,WOODS=t=>(t>=JLOG&&t<=CHLOG)||t===JLEAF||t===CHLEAF||t===BAMB||isCoco(t)||t===PETAL||isVine(t); // jungles and cherry groves are younger still
const WILD=t=>WOODS(t)||t===CANE||(t>=MUSHR&&t<CAKE)||t===PUMPKIN||(t>=BNEST&&t<BHIVE);
const GREW=1797998006789; // when wild plants came into the world
function noWild(c,e){ // what grows wild since round eleven must not appear in houses that are older, or hang in the air
  let any=false;const hard=[],late=[];for(const [i,v] of e)if(v[1]<GREW2&&isSolid(v[0])&&!SOIL(v[0])&&!WILD(v[0])){late.push(i);if(v[1]<GREW)hard.push(i);}
  for(let i=SEA*256;i<c.b.length;i++){
    const t=c.b[i];if((t<PUMPKIN&&!isVine(t))||!WILD(t)||e.has(i))continue;const x=i&15,z=i>>4&15,y=i>>8,wd=WOODS(t),old=wd?late:hard;if(wd&&old.length<8&&t!==BAMB&&t!==PETAL)continue;let gone=false;
    if(t>=BNEST){const o=HD[t-BNEST&3],a=x+o[0],b=z+o[1];gone=a>=0&&a<16&&b>=0&&b<16&&!isOpaque(c.b[a+b*16+y*256]);}
    else gone=(!wd||t===BAMB||t===PETAL)&&e.has(i-256)&&e.get(i-256)[1]<(wd?GREW2:GREW)&&(t===BAMB?c.b[i-256]!==BAMB&&!SOIL(c.b[i-256]):t===CANE?c.b[i-256]!==CANE&&!SOIL(c.b[i-256])&&c.b[i-256]!==SAND:!isOpaque(c.b[i-256]));
    if(!gone&&old.length>7){let n=0;for(const j of old)if(Math.abs((j&15)-x)<4&&Math.abs((j>>4&15)-z)<4&&Math.abs((j>>8)-y)<4&&++n>7)break;gone=n>7;}
    if(gone){c.b[i]=AIR;any=true;}
  }
  return any;
}
function applyEdits(c,e,dim){ // everyone's changes go into a freshly generated chunk before it is used
  c.edited=[...e.keys()];
  for(const [i,v] of e)c.b[i]=shown(v[0]);
  for(const i of e.keys())if(c.b[i+256]===BFLOWER&&!e.has(i+256)&&![GRASS,DIRT,DRYGRASS].includes(c.b[i]))c.b[i+256]=AIR; // these flowers are younger than many houses
  if(dim===0)noWild(c,e);
  if(dim===1)for(const [i,v] of e)if(v[0]===PORTAL)for(const [a,b] of HD)for(let k=1;k<4;k++){
    const x=(i&15)+a*k,z=(i>>4&15)+b*k,j=x+z*16+(i>>8)*256;
    if(x>=0&&x<16&&z>=0&&z<16&&!e.has(j)&&c.b[j]===NBRICK)c.b[j]=AIR;
  }
}
const FARN=128; // far land comes in squares this wide
let TAVG=null;  // mean colour of every picture of the atlas, four numbers each
const avgOf=(t,f)=>{const i=texOf(t,f)*4;return [TAVG[i],TAVG[i+1],TAVG[i+2]];};
function farTop(x,z,s){ // the land at x,z as far eyes see it: [height in eighths, block, height of the ground]
  const {h,w,t,ice,gl,bio,r,swamp,cap}=topAt(x,z);if(cap)return [(cap[0]+1)*8,cap[0]>SEA+3?SNOW:ICE,h];if(w>0)return ice?[(w+1)*8,ICE,h]:[w*8+7,WATER,h];
  const tun=bio===B_TUNDRA||h>SEA+78;if(h>SEA+1&&h<ROCKLINE-9&&bio!==B_DESERT&&!gl&&!(r&&r.ed<2)){ // the trees stand where they really are
    const wood=swamp?0:jungle(x,z,bio)?JSAP:cherry(x,z,bio)?CHSAP:0,p=swamp?0.03:wood===JSAP?0.05:wood?0.014:bio===B_FOREST?0.035:bio===B_PLAINS?0.002:bio===B_SAVANNA?0.004:0.012;
    const X=x-(s>>1),Z=z-(s>>1);let n=0,first=false;for(let a=0;a<s;a++)for(let b=0;b<s;b++)if(hash2(X+a,Z+b)<p){n++;if(a<4&&b<4)first=true;}
    if(n&&(s<8||first||n*24>s*s)){const g=hash2(X*3+1,Z*5-2);return [(h+(wood===JSAP?7+(g*8|0):tun?8:5+(g*3|0)))*8,wood===JSAP?JLEAF:wood?CHLEAF:tun?SPRUCELEAVES:LEAVES,h];}
  }
  return [(h+1)*8,t,h];
}
function farTile(j){ // one square of far land, in steps of s blocks. j.tops: what players built there, [x+z*128, height, block]...
  const {tx,tz,s}=j,n=FARN/s,m=n+2,X0=tx*FARN,Z0=tz*FARN,H=new Int16Array(m*m),T=new Uint16Array(m*m),D=new Uint8Array(m*m);
  const tall=new Map(),put=(i,y,t)=>{const q=tall.get(i);if(!q||q[0]<y)tall.set(i,[y,t]);};
  if(s<16)for(let a=0;a<8;a++)for(let b=0;b<8;b++){ // houses, towers and temples that came with the land
    const cx=tx*8+a,cz=tz*8+b,bx=cx*16,bz=cz*16;
    for(const pl of [pierAt(bx,bz),villageNear(bx,bz),outpostAt(Math.floor(bx/PR),Math.floor(bz/PR)),templeAt(Math.floor(bx/TR),Math.floor(bz/TR)),jtempAt(Math.floor(bx/JR),Math.floor(bz/JR))]){
      const l=pl&&pl.b.get(ckey(cx,cz));if(l)for(let i=0;i<l.length;i+=2){const t=l[i+1]&1023;if(l[i+1]<1024&&OPQ[t]&&t!==AIR)put(a*16+(l[i]&15)+(b*16+(l[i]>>4&15))*FARN,l[i]>>8,t);}
    }
  }
  for(let i=0;i<j.tops.length;i+=3)put(j.tops[i],j.tops[i+1],j.tops[i+2]);
  for(let b=0;b<m;b++)for(let a=0;a<m;a++){
    const x=X0+(a-1)*s+(s>>1),z=Z0+(b-1)*s+(s>>1),i=a+b*m;let q=farTop(x,z,s);
    if(s>4&&q[1]!==WATER&&q[1]!==ICE){ // a river is narrower than a step: look a little around for it
      let k=0,w=null;const o=s>>2;for(const [c,d] of [[-o,-o],[o,-o],[-o,o],[o,o]]){const r=riverInfo(x+c,z+d);if(r&&r.rel<1&&heightAt(x+c,z+d)<r.surf){k++;w=[x+c,z+d];}}if(k>1)q=farTop(w[0],w[1],s);
    }
    if(tall.size&&a>0&&b>0&&a<=n&&b<=n){ // built things show when they fill a good part of the step or stand out
      const l=[];for(let c=0;c<s;c++)for(let d=0;d<s;d++){const k=tall.get((a-1)*s+c+((b-1)*s+d)*FARN);if(k&&(k[0]+1)*8>q[0])l.push(k);}
      if(l.length){l.sort((c,d)=>c[0]-d[0]);const k=l[l.length>>1];if(l.length>=s*s/5||(l.length>1&&k[0]*8-q[0]>64))q=[(k[0]+1)*8,k[1],q[2]];}
    }
    H[i]=q[0];T[i]=q[1];D[i]=Math.max(0,Math.min(255,(q[0]>>3)-q[2]));
  }
  let cap=4096,nv=0,ni=0,V=new Int16Array(cap*4),C=new Uint8Array(cap*4),I=new Uint32Array(cap*1.5|0),lo=1e9,hi=0;
  const quad=(p,c,k,sh)=>{
    if(nv+4>cap){cap*=2;const v=new Int16Array(cap*4),d=new Uint8Array(cap*4),e=new Uint32Array(cap*1.5|0);v.set(V);d.set(C);e.set(I);V=v;C=d;I=e;}
    for(let i=0;i<4;i++){const o=(nv+i)*4;V[o]=p[i*3];V[o+1]=p[i*3+1];V[o+2]=p[i*3+2];V[o+3]=k;C[o]=c[0]*sh;C[o+1]=c[1]*sh;C[o+2]=c[2]*sh;C[o+3]=255;}
    I[ni++]=nv;I[ni++]=nv+1;I[ni++]=nv+2;I[ni++]=nv;I[ni++]=nv+2;I[ni++]=nv+3;nv+=4;
  };
  const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],earth=avgOf(DIRT,0),rock=avgOf(STONE,0),sand=avgOf(SAND,4),blue=avgOf(WATER,4),S8=s*8;
  for(let b=1;b<=n;b++)for(let a=1;a<=n;a++){
    const i=a+b*m,y=H[i],t=T[i],x0=(a-1)*S8,x1=x0+S8,z0=(b-1)*S8,z1=z0+S8,ck=((a-1)*s>>4)+((b-1)*s>>4)*8,wet=t===WATER,g=0.93+hash2(X0+a*s,Z0+b*s)*0.1;
    const top=wet?mix(sand,blue.map(v=>v*(0.57+0.43*Math.exp(-D[i]/17))),1-0.28*Math.exp(-D[i]/8)):avgOf(t,4);if(y<lo)lo=y;if(y>hi)hi=y;
    quad([x0,y,z1,x1,y,z1,x1,y,z0,x0,y,z0],top,ck,wet?0.97:Math.min(1,g*0.97));
    for(let f=0;f<4;f++){
      const e=f===0?a===n:f===1?a===1:f===2?b===n:b===1,q=f===0?a*s:f===1?(a-1)*s:f===2?b*s:(b-1)*s;let ny=H[f===0?i+1:f===1?i-1:f===2?i+m:i-m];
      if(e)ny=Math.min(ny,y-S8*2);else if(s===4&&q%16===0)ny=Math.min(ny,y-48); // no gaps where it meets finer land
      if(ny>=y)continue;if(ny<0)ny=0;
      const slope=Math.max(0,y-H[f===0?i+1:f===1?i-1:f===2?i+m:i-m])/S8,berg=t===SNOW&&D[i]>8,side=wet?top:avgOf(berg?ICE:t,0);
      const c=wet||berg||isLeafB(t)||t===STONE||!(t===GRASS||t===DRYGRASS||t===SNOW||t===SAND)?side:slope<=1?side:slope<3?mix(side,t===SAND?side:earth,(slope-1)/2):mix(earth,rock,Math.min(0.9,(slope-3)/slope+0.2));
      if(ny<lo)lo=ny;
      quad(f===0?[x1,ny,z1,x1,ny,z0,x1,y,z0,x1,y,z1]:f===1?[x0,ny,z0,x0,ny,z1,x0,y,z1,x0,y,z0]:f===2?[x0,ny,z1,x1,ny,z1,x1,y,z1,x0,y,z1]:[x1,ny,z0,x0,ny,z0,x0,y,z0,x1,y,z0],c,ck,(f<2?0.8:0.68)*g);
    }
  }
  return {pos:V.slice(0,nv*4),col:C.slice(0,nv*4),idx:nv<65536?new Uint16Array(I.subarray(0,ni)):I.slice(0,ni),lo:lo/8,hi:hi/8};
}
function fluidSeeds(c){ // water and lava of a chunk that has somewhere to flow
  const o=[],bx=c.cx*CH,bz=c.cz*CH,b=c.b;
  for(let i=256;i<b.length;i++){
    const t=b[i];if(t!==WATER&&t!==LAVA)continue;
    const x=i&15,z=i>>4&15,y=i>>8,open=n=>n===AIR||CROSS(n);
    if(open(b[i-256])||HD.some(([p,q])=>open(getBlock(bx+x+p,y,bz+z+q))))o.push(i);
  }
  return o;
}
function workerMain(){
  const EDS=new Map(); // changes per chunk, as the page sent them
  onChunkGen=c=>{const e=EDS.get(DIM+'/'+c.cx+'/'+c.cz);if(e)applyEdits(c,e,DIM);};
  const drop=(d,k)=>{_lc=null;DIMCHUNKS[d].delete(k);};
  const dark=(d,cx,cz,all)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const n=DIMCHUNKS[d].get(ckey(cx+a,cz+b));if(n&&(all||!n.given))n.lightOk=false;}};
  const pack=s=>s.p.length?{p:new Float32Array(s.p),c:new Float32Array(s.c),u:new Float32Array(s.u),l:new Float32Array(s.l),i:s.p.length/3<65536?new Uint16Array(s.i):new Uint32Array(s.i)}:null;
  const chunkJob=(j,send)=>{
    DIM=j.d;chunks=DIMCHUNKS[DIM];_lc=null;
    for(const q of j.know){
      const k=ckey(q.cx,q.cz),id=DIM+'/'+q.cx+'/'+q.cz;
      if(q.b){ // as it is on the page right now
        const old=chunks.get(k);let same=!!old;if(old)for(let i=0;i<q.b.length;i++){const x=old.b[i],y=q.b[i];if(x!==y&&(OPQ[x]!==OPQ[y]||EMI[x]!==EMI[y])){same=false;break;}}
        const c={cx:q.cx,cz:q.cz,b:q.b,light:q.light||(old&&old.light)||null,given:!!q.light,lightOk:!!q.light||(same&&old.lightOk&&!old.given),built:false,modified:false};
        chunks.set(k,c);if(!same)dark(DIM,q.cx,q.cz);if(q.light)c.lightOk=true;
      }else{ // as it grows, with these changes
        if(q.i){const e=new Map();for(let i=0;i<q.i.length;i++)e.set(q.i[i],[q.t[i],q.at[i]]);EDS.set(id,e);}else EDS.delete(id);
        if(chunks.has(k)){dark(DIM,q.cx,q.cz);drop(DIM,k);}
      }
    }
    _lc=null;const c=getChunk(j.cx,j.cz),A=buildChunkArrays(j.cx,j.cz),S=pack(A.S),W=pack(A.W),L={};
    for(const k of ['signs','hoppers','beacons','jukes','fires','cmps','sens','buds','rods','nests'])if(A.S[k])L[k]=A.S[k];
    const r={k:'c',id:j.id,S,W,L,light:c.light.slice()};if(j.need){r.b=c.b.slice();r.seeds=fluidSeeds(c);}
    const tr=[r.light.buffer];if(r.b)tr.push(r.b.buffer);for(const s of [S,W])if(s)for(const k in s)tr.push(s[k].buffer);send(r,tr);
  };
  self.onmessage=ev=>{
    const j=ev.data;
    if(j.k==='hi'){TAVG=j.tavg;if(j.small)MEMO=20000;initNoise();return;}
    if(j.k==='keep'){for(let d=0;d<3;d++)for(const [k,c] of DIMCHUNKS[d])if(d!==j.d||Math.max(Math.abs(c.cx-j.x),Math.abs(c.cz-j.z))>j.r)drop(d,k);
      for(const k of EDS.keys()){const q=k.split('/').map(Number);if(q[0]!==j.d||Math.max(Math.abs(q[1]-j.x),Math.abs(q[2]-j.z))>j.r)EDS.delete(k);}return;}
    try{
      if(j.k==='c')chunkJob(j,(r,t)=>self.postMessage(r,t));
      else{DIM=0;chunks=DIMCHUNKS[0];const r=farTile(j);self.postMessage({k:'f',id:j.id,...r},[r.pos.buffer,r.col.buffer,r.idx.buffer]);}
    }catch(e){self.postMessage({k:'bad',id:j.id,why:String(e&&e.stack||e).slice(0,400)});}
  };
}
if(typeof IN_WORKER!=='undefined')workerMain();

// [/CORE]
// ============================================================================

(function(){
'use strict';
const CORESRC=(()=>{const t=document.currentScript&&document.currentScript.textContent||'',i=t.search(/\n\(function\(\)\{\r?\n'use strict';/);return i>0?t.slice(0,i):'';})();
const $=id=>document.getElementById(id);
// Settings stay on this device, also in the next world.
const kept=k=>{try{return localStorage.getItem('blockcraft.'+k);}catch(e){return null;}},keep=(k,v)=>{try{localStorage.setItem('blockcraft.'+k,v);}catch(e){}};
const isTouch='ontouchstart' in window&&matchMedia('(pointer:coarse)').matches; // a laptop with a touchscreen is not a phone
const TOUCHSAY=[[/W flies where you look, Space goes up, /,'The stick flies where you look, '+PX.c.fly+' goes up, '],[/W A S D ride, Space jumps, C gets off/,'The stick rides, '+PX.c.up+' jumps, '+PX.c.out+' gets off'],[/W \/ S (row|push)(, A \/ D turn)?, SPACE gets out/,'The stick: $1. '+PX.c.out+' gets out'],
  [/SPACE gets out/,PX.c.out+' gets out'],[/^press E, /,'open your bag, '],[/(Space: up, C: down)/,PX.c.fly+' '+PX.c.dive+' up, down'],[/by clicking/,'by tapping'],[/[Rr]ight-click/g,m=>m[0]==='R'?'Tap':'tap'],[/\bclick\b/g,'tap'],[/L or a tap closes/,'A tap closes']];
const touchSay=s=>{if(isTouch)for(const [a,b] of TOUCHSAY)s=s.replace(a,b);return s;}; // the same words for somebody without keys
window.addEventListener('error',e=>{$('err').textContent=e.message;});

// --- three.js setup ----------------------------------------------------------
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:isTouch?'default':'high-performance'});
let saver=isTouch&&kept('saver')==='1';
// A page that ends while somebody looks at it was closed by the phone, mostly for want of memory: from then on this phone keeps less land.
const CRASHED=isTouch&&+kept('alive')>0;if(CRASHED)keep('lean','1');const LEAN=isTouch&&kept('lean')==='1';
if(isTouch){MEMO=20000;keep('alive','0');}
const sharp=()=>Math.min(window.devicePixelRatio||1,isTouch?saver?1.2:1.5:1.75);
renderer.setPixelRatio(sharp());
renderer.setSize(window.innerWidth,window.innerHeight);
renderer.autoClear=false;
document.body.insertBefore(renderer.domElement,document.getElementById('ui'));
const canvas=renderer.domElement;

const scene=new THREE.Scene();
const atm=new THREE.Color(0.53,0.8,0.92);
scene.background=atm;
scene.fog=new THREE.Fog(atm.getHex(),34,80);
const camera=new THREE.PerspectiveCamera(72,window.innerWidth/window.innerHeight,0.08,2300);
camera.rotation.order='YXZ';

window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  handCam.aspect=camera.aspect;
  handCam.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});

// --- procedural 16px texture atlas (8x8 tiles, 128x128 canvas) ---------------
function makeAtlas(){
  const cv=document.createElement('canvas');cv.width=128;cv.height=2048;
  const ctx=cv.getContext('2d');
  const R=Math.random;
  const v=n=>(R()*2-1)*n;
  function px(i,x,y,r,g,b,a){
    ctx.fillStyle='rgba('+(r|0)+','+(g|0)+','+(b|0)+','+(a===undefined?1:a)+')';
    ctx.fillRect((i&7)*16+x,(i>>3)*16+y,1,1);
  }
  function fill(i,fn){
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const c=fn(x,y);
      if(c)px(i,x,y,c[0],c[1],c[2],c[3]);
    }
  }
  fill(0,()=>{const n=v(14);return[96+n,158+n*1.2,66+n];});                       // grass top
  fill(1,(x,y)=>{if(y<3||(y===3&&R()<0.5)){const n=v(12);return[98+n,156+n,64+n];}
                 const n=v(12);return[134+n,96+n,66+n];});                        // grass side
  fill(2,()=>{const n=v(13);return[134+n,96+n,66+n];});                           // dirt
  fill(3,()=>{const n=v(9);const d=R()<0.08?-22:0;return[127+n+d,127+n+d,129+n+d];});// stone
  fill(4,()=>{const n=v(9);return[219+n,206+n,158+n];});                          // sand
  fill(5,x=>{const s=(x%4<2)?0:-16;const n=v(7);
             return[106+s+n,78+s*0.8+n,46+s*0.5+n];});                            // log side
  fill(6,(x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;
                 const n=v(6);
                 return (d%2===0)?[168+n,132+n,88+n]:[116+n,84+n,52+n];});        // log top
  fill(7,()=>{const r=R(),n=v(16);
              if(r<0.14)return[34+n,74+n,26+n];
              if(r<0.20)return[80+n,148+n,58+n];
              return[54+n,112+n,40+n];});                                          // leaves
  fill(8,(x,y)=>{const seam=(y%4===3)||(y<4&&x===11)||(y>=4&&y<8&&x===3)||
                 (y>=8&&y<12&&x===13)||(y>=12&&x===6);
                 const n=v(7);
                 return seam?[110+n,84+n,54+n]:[176+n,138+n,88+n];});             // planks
  fill(9,(x,y)=>{const xo=((y>>2)&1)*2;
                 const border=((x+xo)&3)===0||(y&3)===0;
                 const cx2=(x+xo)>>2,cy2=y>>2;
                 const base=108+(((cx2*7+cy2*13)%4)*12);
                 const n=v(8);const c=border?base-40:base+n;
                 return[c,c,c+4];});                                               // cobble
  fill(10,(x,y)=>{if(x===0||y===0||x===15||y===15)return[210,235,242,1];
                  if((x===12&&y>2&&y<7)||(x+y===9&&x<7))return[235,248,252,0.85];
                  return null;});                                                  // glass
  fill(11,(x,y)=>{const row=y>>2;
                  const mortar=(y&3)===3||(((x+((row&1)*4))&7)===7);
                  const n=v(8);
                  return mortar?[188+n,178+n,168+n]:[168+n,72+n,58+n];});         // brick
  fill(12,()=>{const s=[28,44,62,84][(R()*4)|0];const n=v(5);return[s+n,s+n,s+n];});// bedrock
  fill(13,()=>{const n=v(6);return[240+n,246+n,250+n];});                         // snow
  fill(14,()=>{const n=v(8);const l=R()<0.1?18:0;return[46+n+l,98+n+l,196+n+l];});// water
  fill(15,(x,y)=>{const band=(y%5===0)?-24:0;const n=v(7);
                  return[216+band+n,202+band+n,150+band*0.8+n];});                // sandstone
  fill(16,(x,y)=>{const row=y>>2;
                  const mortar=(y&3)===3||(((x+((row&1)*4))&7)===7);
                  const n=v(7);
                  return mortar?[86+n,86+n,90+n]:[124+n,124+n,128+n];});          // stone bricks
  fill(17,(x,y)=>{const xo=((y>>2)&1)*2;
                  const border=((x+xo)&3)===0||(y&3)===0;
                  const cx2=(x+xo)>>2,cy2=y>>2;
                  const base=108+(((cx2*7+cy2*13)%4)*12);
                  const n=v(8);
                  if(R()<0.28)return[62+n,104+n,54+n];
                  const c=border?base-40:base+n;
                  return[c,c,c+4];});                                              // mossy cobble
  fill(18,()=>{const p=[[120,110,100],[142,132,118],[96,88,80],[160,150,136]][(R()*4)|0];
               const n=v(6);return[p[0]+n,p[1]+n,p[2]+n];});                      // gravel
  fill(19,()=>{const n=v(5);
               if(R()<0.06)return[70+n,44+n,120+n];
               return[19+n,14+n,30+n];});                                          // obsidian
  fill(20,(x,y)=>{const edge=x===0||y===0||x===15||y===15;const n=v(4);
                  return edge?[150+n,152+n,156+n]:[198+n,200+n,204+n];});         // iron
  fill(21,(x,y)=>{const edge=x===0||y===0||x===15||y===15;const n=v(6);
                  if(edge)return[186+n,146+n,32+n];
                  if(R()<0.06)return[252,234,150];
                  return[238+n,198+n,64+n];});                                     // gold
  fill(22,(x,y)=>{const edge=x===0||y===0||x===15||y===15;const n=v(6);
                  if(edge)return[64+n,164+n,158+n];
                  if(R()<0.06)return[214,255,250];
                  return[112+n,222+n,214+n];});                                    // diamond
  fill(23,(x,y)=>{const n=v(8);
                  if((x+y)%7===0)return[204+n,230+n,252+n];
                  return[158+n,198+n,240+n];});                                    // ice
  fill(24,()=>{const r=R(),n=v(10);
               if(r<0.08)return[255,232+n,96];
               if(r<0.30)return[250,168+n,36];
               if(r<0.36)return[150+n,44+n,10];
               return[218+n,92+n,18];});                                            // lava
  fill(25,x=>{const rib=(x%4===0)?-46:0;const n=v(8);
              return[222+rib+n,122+rib*0.7+n,26+n];});                             // pumpkin side
  fill(26,(x,y)=>{if(x>=7&&x<=8&&y>=7&&y<=8)return[96,110,44];
                  const rib=(x%4===0)?-30:0;const n=v(8);
                  return[228+rib+n,134+rib*0.7+n,32+n];});                         // pumpkin top
  const wool=[[232,232,232],[178,46,38],[224,118,28],[226,196,44],[94,168,48],
              [38,158,166],[56,92,182],[130,60,172],[232,134,166],[32,32,36]];
  wool.forEach((c,i)=>fill(27+i,(x,y)=>{
    const w=((x+y)&1)?-8:0;const n=v(9);
    return[c[0]+w+n,c[1]+w+n,c[2]+w+n];
  }));
  fill(37,(x,y)=>{const n=v(6);                                                   // birch bark
    if(((x+y*3)%9===0)&&(y%4<2))return[52+n,48+n,44+n];
    const s2=(x%4<2)?0:-10;
    return[216+s2+n,212+s2+n,198+s2+n];});
  fill(38,()=>{const r=R(),n=v(10);                                               // glowstone
    if(r<0.30)return[252,224,120+n];
    if(r<0.45)return[208,158+n,70];
    return[236+n,196+n,96+n];});
  fill(39,(x,y)=>{                                                                 // tall grass
    if(x%5===2)return null;
    const bh=5+((x*13)%9);
    if(15-y>bh||((x+y)%4===0))return null;
    const n=v(14);return[70+n,140+n,52+n,1];});
  fill(40,(x,y)=>{                                                                 // poppy
    const dx=x-7.5,dy=y-4;const d2=dx*dx+dy*dy;
    if(d2<1.2)return[46,18,14];
    if(d2<6){const n=v(15);return[200+n,42+n,36+n];}
    if(Math.abs(dx)<0.9&&y>=6&&y<=14){const n=v(10);return[52+n,120+n,44+n];}
    if((x===5&&y===9)||(x===10&&y===10))return[52,120,44];
    return null;});
  fill(41,(x,y)=>{                                                                 // dandelion
    const dx=x-7.5,dy=y-4;const d2=dx*dx+dy*dy;
    if(d2<1.2)return[186,142,22];
    if(d2<5){const n=v(12);return[232+n,198+n,46+n];}
    if(Math.abs(dx)<0.9&&y>=6&&y<=14){const n=v(10);return[52+n,120+n,44+n];}
    if((x===10&&y===8))return[52,120,44];
    return null;});
  fill(42,(x,y)=>{const rib=(x%4===0)?-30:0;const n=v(8);                          // cactus side
    if((x%4===2)&&(y%5===1))return[22,58,18];
    return[58+rib+n,126+rib+n,44+(rib*0.6)+n];});
  fill(43,(x,y)=>{const edge=x===0||y===0||x===15||y===15;const n=v(8);            // cactus top
    return edge?[40+n,96+n,32+n]:[74+n,148+n,56+n];});
  function oreTile(i,oc){
    const spots=[];
    for(let k=0;k<5;k++)spots.push([2+((Math.random()*12)|0),2+((Math.random()*12)|0)]);
    fill(i,(x,y)=>{
      for(const sp of spots){
        const d=Math.max(Math.abs(x-sp[0]),Math.abs(y-sp[1]));
        if(d===0||(d===1&&((x*3+y*5+sp[0])%3)!==0)){
          const n=v(12);return[oc[0]+n,oc[1]+n,oc[2]+n];
        }
      }
      const n=v(9);const dd=Math.random()<0.08?-22:0;
      return[127+n+dd,127+n+dd,129+n+dd];
    });
  }
  oreTile(44,[42,42,46]);      // coal
  oreTile(45,[216,168,120]);   // iron
  oreTile(46,[246,206,60]);    // gold
  oreTile(47,[92,220,214]);    // diamond
  function crackTile(i,walks){                                                     // crack stages
    const ox=(i&7)*16,oy=(i>>3)*16;
    ctx.clearRect(ox,oy,16,16);
    ctx.fillStyle='rgba(12,12,12,0.8)';
    for(let k=0;k<walks;k++){
      let x=6+((Math.random()*4)|0),y=6+((Math.random()*4)|0);
      const steps=6+walks*2;
      for(let s2=0;s2<steps;s2++){
        ctx.fillRect(ox+x,oy+y,1,1);
        x=Math.max(0,Math.min(15,x+((Math.random()*3)|0)-1));
        y=Math.max(0,Math.min(15,y+((Math.random()*3)|0)-1));
      }
    }
  }
  crackTile(48,2);crackTile(49,4);crackTile(50,7);crackTile(51,11);
  fill(52,()=>{const n=v(12);return[172+n,158+n,76+n];});                          // dry grass top
  fill(53,(x,y)=>{if(y<3||(y===3&&R()<0.5)){const n=v(10);return[172+n,156+n,74+n];}
                  const n=v(12);return[134+n,96+n,66+n];});                        // dry grass side
  fill(54,x=>{const s2=(x%4<2)?0:-14;const n=v(6);
              return[74+s2+n,54+s2*0.8+n,34+s2*0.5+n];});                          // spruce bark
  fill(55,()=>{const r=R(),n=v(12);
               if(r<0.15)return[20+n,48+n,22+n];
               if(r<0.22)return[52+n,96+n,50+n];
               return[34+n,74+n,36+n];});                                           // spruce leaves
  const LT=[7,2,2,2,2],LN=[5,7,7,7,5];
  fill(56,(x,y)=>{const n=v(10);                                                    // tnt side
    if(y>=6&&y<=10){
      const ly=y-6;
      for(let L=0;L<3;L++){
        const x0=2+L*4;
        if(x>=x0&&x<x0+3){
          const bits=(L===1?LN:LT)[ly];
          if(bits&(4>>(x-x0)))return[46,32,26];
        }
      }
      return[226+n,220+n,208+n];
    }
    if(y===5||y===11)return[150,34,26];
    return[196+n,44+n,34+n];});
  fill(57,(x,y)=>{const n=v(8);                                                     // tnt top
    if(x<2||y<2||x>13||y>13)return[196+n,44+n,34+n];
    if(Math.abs(x-7.5)<1.5&&Math.abs(y-7.5)<1.5)return[54,40,30];
    return[222+n,206+n,178+n];});
  fill(58,()=>{const r=R(),n=v(10);                                                  // netherrack
    if(r<0.18)return[64+n,18+n,20+n];
    if(r<0.28)return[142+n,52+n,54+n];
    return[104+n,34+n,36+n];});
  fill(59,()=>{const r=R(),n=v(8);                                                   // end stone
    if(r<0.12)return[188+n,192+n,140+n];
    return[220+n,222+n,170+n];});
  fill(60,(x,y)=>{const w=Math.sin(x*0.8)+Math.sin(y*0.9);const n=v(14);             // nether portal
    if(w>0.9)return[210+n,120+n,240+n];
    return[110+n,26+n,168+n];});
  fill(61,(x,y)=>{const n=v(7);                                                      // end frame side
    if(y<5)return[168+n,186+n,138+n];
    return[210+n,214+n,164+n];});
  fill(62,(x,y)=>{const n=v(7);                                                      // end frame top
    const dx=Math.abs(x-7.5),dy=Math.abs(y-7.5);
    if(dx<3.2&&dy<3.2)return[36+n,80+n,70+n];
    return[168+n,186+n,138+n];});
  fill(63,(x,y)=>{                                                                    // end portal
    if(((x*7+y*13)%23)===0)return[190,230,190];
    if(((x*11+y*5)%31)===0)return[120,160,220];
    const n=v(5);return[8+n,8+n,16+n];});
  fill(64,(x,y)=>{                                                                    // torch
    if(x>=7&&x<=8&&y>=6&&y<=15){const n=v(8);return[112+n,84+n,48+n];}
    if(x>=6&&x<=9&&y>=3&&y<=5){
      if((x===6||x===9)&&y===3)return null;
      return (x>=7&&x<=8&&y===4)?[255,235,130]:[244,158,38];
    }
    if(x>=7&&x<=8&&y===2)return[255,220,90];
    return null;});
  fill(66,(x,y)=>{const n=v(8);                                                     // bed top
    if(y<5)return[236+n,238+n,240+n];
    if(y===5)return[150,30,30];
    return[196+n,44+n,40+n];});
  fill(67,(x,y)=>{const n=v(7);                                                     // bed side
    if(y<11)return[196+n,44+n,40+n];
    if(y===11)return[110,84,54];
    return[176+n,138+n,88+n];});
  fill(68,(x,y)=>{                                                                    // flint & steel
    const dx=x-6,dy=y-8,r2=dx*dx+dy*dy;
    if(r2>12&&r2<26&&x<9){const n=v(10);return[188+n,192+n,200+n];}
    if(x>=9&&x<=12&&y>=9&&y<=12){const n=v(10);return[70+n,66+n,60+n];}
    return null;});
  fill(70,(x,y)=>{const n=v(8);                                                    // bed foot (blanket)
    if(y>=13)return[110,84,54];
    if(y===12)return[150,30,30];
    return[196+n,44+n,40+n];});
  fill(71,(x,y)=>{                                                                   // eye of ender
    const dx=x-7.5,dy=y-7.5,r2=dx*dx+dy*dy;
    if(r2>42)return null;
    if(r2<3)return[190,255,200];
    if(r2<13){const n=v(12);return[70+n,178+n,110+n];}
    const n=v(8);return[26+n,48+n,44+n];});
  fill(72,(x,y)=>{                                                                   // a boat
    const n=v(9),top=y-(5+Math.abs(x-7.5)*-0.28),w=6.8-Math.max(0,y-8)*0.75,a=Math.abs(x-7.5);
    if(y>=6&&y<=12&&a<=w){if(y<8&&a<w-1.4)return y===6?null:[92+n,66+n,36+n];if(a>w-1||y===12)return[104+n,74+n,40+n];return y%3===2?[128+n,94+n,54+n]:[178+n,138+n,86+n];}
    if(Math.abs((15-y)-x*0.8-3)<0.7&&x>8&&y<8)return[134+n,102+n,60+n];
    return null;});
  // ---- survival blocks ----
  const pk=(x,y)=>{const seam=y%4===3||(y<4&&x===11)||(y>=4&&y<8&&x===3)||(y>=8&&y<12&&x===13)||(y>=12&&x===6),n=v(7);
    return seam?[110+n,84+n,54+n]:[176+n,138+n,88+n];};
  const stoneC=(x,y)=>{const n=v(9);return[122+n,122+n,124+n];};
  fill(73,(x,y)=>{if(x===0||y===0||x===15||y===15)return[92,62,36];                 // crafting table top
    if(x===1||y===1||x===14||y===14)return[150,112,68];
    if(x===5||x===10||y===5||y===10)return[104,74,44];const n=v(7);return[186+n,146+n,94+n];});
  const side=(x,y)=>y<3?(y===2?[92,62,36]:[150+v(6),112+v(6),68]):x<2||x>13?[116+v(6),84+v(6),50]:null;
  fill(74,(x,y)=>{const s=side(x,y);if(s)return s;                                    // side with saw and hammer
    if(y>=5&&y<=8&&x>=4&&x<=8)return y===8&&x%2?pk(x,y):[190,192,198];
    if(x===6&&y>8&&y<13)return[90,60,32];
    if(x>=10&&x<=12&&y>=5&&y<=6)return[150,152,158];if(x===11&&y>6&&y<13)return[90,60,32];return pk(x,y);});
  fill(75,(x,y)=>{const s=side(x,y);if(s)return s;
    if(y>=5&&y<=6&&x>=4&&x<=7)return[150,152,158];if(x===5&&y>6&&y<12)return[90,60,32];
    if(x>=9&&x<=11&&y>=5&&y<=11)return x===11?[150,152,158]:[196,198,204];return pk(x,y);});
  const ch=(x,y)=>{const n=v(6);return y%4===3?[122+n,82+n,36+n]:[160+n,110+n,50+n];};
  const edge=(x,y)=>x<2||x>13||y<3||y>14;
  fill(76,(x,y)=>x<2||x>13||y<2||y>13?[66,44,20]:ch(x,y));                             // chest
  fill(77,(x,y)=>edge(x,y)||y===7?[66,44,20]:ch(x,y));
  fill(78,(x,y)=>x>=7&&x<=8&&y>=6&&y<=9?(y===9?[120,122,128]:[206,208,214]):edge(x,y)||y===7?[66,44,20]:ch(x,y));
  fill(79,(x,y)=>x===0||y===0||x===15||y===15?[84,84,86]:stoneC(x,y));                 // furnace
  fill(80,(x,y)=>x===0||y===0||x===15||y===15?[84,84,86]:y===7?[98,98,100]:stoneC(x,y));
  const fr=lit=>(x,y)=>{
    if(x===0||y===0||x===15||y===15)return[84,84,86];
    if(y>=3&&y<=5&&x>=4&&x<=11)return y===3?[70,70,72]:[28,28,30];
    if(y>=8&&y<=14&&x>=3&&x<=12&&!(y===8&&(x<5||x>10))){
      if(y===8||x===3||x===12)return[70,70,72];
      if(lit){const h=14-y+Math.abs(x-7.5)*0.8+R()*2;return h<2.4?[255,236,130]:h<4.4?[250,166,44]:h<6?[206,84,20]:[50,24,16];}
      return y===14?[60,58,56]:[24,24,26];
    }
    return stoneC(x,y);};
  fill(81,fr(false));fill(82,fr(true));
  const door=(x,y,top)=>{
    if(x<1||x>14)return[104,74,42];
    if(top&&y<1||!top&&y>14)return[104,74,42];
    if(top&&y>=3&&y<=10&&x>=3&&x<=12){
      if(x===3||x===12||y===3||y===10||x===7||x===8||y===6||y===7)return[128,92,54];
      return null;
    }
    if(!top&&y>=3&&y<=12&&x>=3&&x<=12&&(x===3||y===3))return[112,80,46];
    if(!top&&y>=3&&y<=12&&x>=3&&x<=12&&(x===12||y===12))return[204,164,108];
    if(!top&&x>=12&&x<=13&&y<=1)return[60,60,64];
    const n=v(6);return[172+n,134+n,84+n];};
  fill(83,(x,y)=>door(x,y,true));fill(84,(x,y)=>door(x,y,false));
  fill(85,(x,y)=>{const n=v(8);if(x===2||x===3||x===12||x===13)return x%2?[132+n,98+n,58+n]:[168+n,128+n,80+n]; // ladder
    if(y%4===1&&x>0&&x<15)return[176+n,136+n,86+n];if(y%4===2&&x>0&&x<15)return[110+n,80+n,46+n];return null;});
  const sap=(c,w)=>(x,y)=>{if(x>=7&&x<=8&&y>9)return[104,76,44];
    const d=Math.abs(x-7.5)+Math.abs(y-6)*w;return d<5.4&&R()<0.86?[c[0]+v(16),c[1]+v(18),c[2]+v(10)]:null;};
  fill(86,sap([70,140,48],0.9));fill(87,sap([48,92,62],0.62));
  const farm=c=>(x,y)=>{const n=v(7),g=y%4===0?-26:y%4===3?-12:0;return[c[0]+n+g,c[1]+n+g*0.8,c[2]+n+g*0.7];};
  fill(88,farm([140,100,68]));fill(89,farm([88,58,36]));
  for(let s=0;s<4;s++){                                                                 // wheat, four looks
    const hgt=[4,8,12,14][s],c=[[86,164,52],[104,172,54],[168,170,64],[222,188,84]][s],hs=[];
    for(let x=0;x<16;x++)hs.push(x%3===1||x%4===2?hgt-(R()*3|0):0);
    fill(90+s,(x,y)=>{const h=hs[x];if(15-y>=h)return null;const n=v(14);
      return s===3&&15-y>h-6?[232+n,200+n,96+n*0.5]:[c[0]+n-(y>12?20:0),c[1]+n-(y>12?10:0),c[2]+n*0.6];});
  }
  // ---- items: letters are colours, a dot is empty ----
  const HX=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
  const art=(id,rows,pal)=>{const r=rows.split('/'),p={};for(const k in pal)p[k]=HX(pal[k]);
    fill(texOf(id,0),(x,y)=>{const c=r[y]&&r[y][x];return c&&c!=='.'&&c!==' '?p[c]:null;});};
  const TP={h:'8a6434',H:'5a3d1c'};
  const TIER=[{l:'c09a5e',m:'9c7443',M:'5e4120'},{l:'b4b4b4',m:'8c8c8c',M:'505050'},{l:'ffffff',m:'d4d4d8',M:'74747a'},{l:'b6fff4',m:'48dccd',M:'14746c'}];
  const TOOLART=[
    '/.....MMMMM/....MlmmmmMhH/.....MMMMmmhH/.........HmmM/........hHMmM/.......hH.MmM/......hH..MmM/.....hH...MlM/....hH....MmM/...hH......M/..hH/.hH/.H',
    '/.......MMM/......MllmMhH/.....MllmmmhH/.....MlmmmhHM/.....MmmmhHmM/.....MmMhHmmM/......MhHMMM/.......hH/......hH/.....hH/....hH/...hH/..hH/..H',
    '/..........MMM/.........MlmmM/........MlmmmM/........MmmmmM/.........HmmM/........hHMM/.......hH/......hH/.....hH/....hH/...hH/..hH/..H',
    '............MMM/...........MllM/..........MlmmM/.........MlmmM/........MlmmM/.......MlmmM/......MlmmM/..M..MlmmM/..MMMlmmM/...MmMmM/....MmM/...hHMmM/..hH..MM/.hH/hH/H',
    '/.......MMMMM/......MlmmmhH/.......MMMhHM/.........hH/........hH/.......hH/......hH/.....hH/....hH/...hH/..hH/..H'];
  const NT={l:'7a6c70',m:'4c4448',M:'1c181a'};TOOLART.forEach((a,k)=>art(NTOOL+k,a,{...TP,...NT}));
  TOOLART.forEach((a,k)=>TIER.forEach((c,m)=>art(TOOL0+k*4+m,a,{...TP,...c})));
  const ARMC=[{l:'d08a56',m:'a8643a',M:'5c3018'},TIER[2],TIER[3]];
  const GARMT=[];
  ['///..MMMMMMMMMM/..MllmmmmmmM/..MlmmmmmmmM/..MmmmmmmmmM/..MmmMMMMmmM/..MmM....MmM/..MmM....MmM/..MMM....MMM',
   '/.MMMM....MMMM/.MlmmM..MmmmM/.MlmmmMMmmmmM/.MmmmmmmmmmmM/.MMMlmmmmmMMM/...MlmmmmmM/...MlmmmmmM/...MmmmmmmM/...MmmmmmmM/...MmmmmmmM/...MmmmmmmM/...MMMMMMMM',
   '/..MMMMMMMMMM/..MllmmmmmmM/..MlmmmmmmmM/..MlmmMMmmmM/..MlmM..MmmM/..MlmM..MmmM/..MlmM..MmmM/..MlmM..MmmM/..MmmM..MmmM/..MmmM..MmmM/..MmmM..MmmM/..MMMM..MMMM',
   '/////..MMMM..MMMM/..MlmM..MlmM/..MlmM..MlmM/..MlmM..MlmM/.MMlmM..MlmMM/.MlmmM..MlmmM/.MmmmM..MmmmM/.MMMMM..MMMMM'
  ].forEach((a,p)=>{GARMT.push(a);art(NARM+p,a,NT);ARMC.forEach((c,m)=>art(ARM0+p*3+m,a,c));});
  art(STICK,'//............hH/...........hH/..........hH/.........hH/........hH/.......hH/......hH/.....hH/....hH/...hH/..hH/..H',TP);
  const LUMP='///.....MMMM/....MllmmMM/...MllmmmmmM/..MmmmmMmmmmM/..MmMmmmmmMmM/..MmmmmmMmmmM/...MmmmmmmmM/...MMmmmMMM/.....MMM';
  art(COAL,LUMP,{l:'5c5c62',m:'34343a',M:'141418'});
  const ING='/////.......MMMMMM/.....MMllllmM/...MMllllmmMM/..MllllmmMMmM/..MmmmmMMmmmM/..MmmmmMmmMM/..MmmmmMMM/...MMMMM';
  art(IRONI,ING,{l:'ffffff',m:'c8c8cc',M:'6a6a70'});art(GOLDI,ING,{l:'fff6a0',m:'f2c832',M:'8a5a10'});
  art(GEM,'///....MMMMMMM/...MllmlmmmM/..MlllmmlmmmM/..MmmmmmmmmmM/...MmlmmmmmM/....MmlmmmM/.....MmmmM/......MmM/.......M',TIER[3]);
  art(FLINTC,'///......MM/.....MmmM/....MmlmmM/...MmlmmmM/...MlmmmmmM/..MmlmmmmmM/..MmmmmmmM/..MMmmmmM/....MMMM',{l:'707078',m:'44444a',M:'1c1c20'});
  art(STRING,'//............l/..........ll/.........l/........ll/......ll/.....l..l/.....l.l/......l/....ll/...l/..l/..ll',{l:'e8e8ea'});
  art(BONE,'//..........MM/.........MllM/.........MlllM/........MlllM/.......MllMM/......MllM/.....MllM/....MllM/.MMMllM/.MlllM/.MllM/..MllM/...MM',{l:'f2efe2',M:'8c8870'});
  art(BONEMEAL,'//////......ll/.....lmll/....llllml/...lmlllll/...llllmlll/..lllmlllllm/..mllllmlll/....mm.mm',{l:'f6f4ec',m:'c4c0b0'});
  art(FEATHER,'/...........MM/.........MMlM/........MlllM/.......MlllM/......MlhlM/.....MlhllM/.....MhllM/....MhlMM/....hMM/...h/..h/..h',{l:'fafafa',M:'9a9aa0',h:'c8c8cc'});
  art(LEATHER,'///...MM...MM/..MmmMMMmmM/..MmlmmmmmM/...MmlmmmM/...MmmmmmM/...MmmmmmM/..MmmmmmmmM/..MmmMMMmmM/...MM...MM',{l:'c87c46',m:'a05c30',M:'5a3014'});
  art(GUNPOW,'//////......mm/.....mlmM/....MmmmlM/...mlMmmmMm/..MmmmlmMmmM/..mMlmmmmlmM/...MMmMmMM',{l:'96969c',m:'6a6a70',M:'3a3a40'});
  const MEAT='//......MMMMM/....MMlllmmM/...MllmmmmmmM/...MlmmmmmmmM/..MmmmwwmmmmM/..MmmmwwmmmM/..MmmmmmmmM/..MmmmmmMM/...MMMMM';
  art(BEEF,MEAT,{l:'f07870',m:'d03c38',M:'7a1a18',w:'f6d8d0'});art(STEAK,MEAT,{l:'b4744a',m:'8a5030',M:'4a2614',w:'c89a70'});
  art(PORK,MEAT,{l:'ffc4c0',m:'f29a98',M:'a4504e',w:'ffe6e2'});art(PORKC,MEAT,{l:'e8b478',m:'c88a4e',M:'76481e',w:'f0d2a0'});
  art(MUTTON,MEAT,{l:'e88a7a',m:'c04a40',M:'6c1e18',w:'f2e2d2'});art(MUTTONC,MEAT,{l:'c08858',m:'98603a',M:'542e16',w:'d8b48c'});
  art(ROTTEN,MEAT,{l:'b07a4a',m:'8a4a34',M:'4a2418',w:'6a8a3a'});
  const DRUM='//.......MMMM/.....MMllmmM/....MllmmmmmM/....MlmmmmmmM/....MmmmmmmmM/....MmmmmmmM/.....MmmmMM/....wMMMM/...ww/.www/.ww';
  art(CHICK,DRUM,{l:'ffe0d0',m:'f2bca8',M:'a87060',w:'f4f0e4'});art(CHICKC,DRUM,{l:'e0a060',m:'b87038',M:'683814',w:'f4f0e4'});
  art(APPLE,'/........h/.......hg/.......hgg/...MMMMhMMM/..MllmmmmmmM/..MlmmmmmmmM/..MlmmmmmmmM/..MmmmmmmmmM/..MmmmmmmmmM/..MmmmmmmmM/...MmmmmmmM/....MMMMMM',{l:'ff9a90',m:'e02a24',M:'86100e',h:'6a4420',g:'5ab03a'});
  art(BREAD,'////.........MMM/.......MMllmM/.....MMlmlmmM/...MMlmmmlmmM/..MllmlmmmmmM/..MlmmmmmmMM/..MmmmmmMM/...MMMMM',{l:'eebc6a',m:'c08838',M:'6e4412'});
  art(WHEATI,'/.........l.l/........lmll/.....l..mlml/.....ll.lmm/..l..mllmg/..ll.lmmg/...mllmgg/...lmmgg/....mgg/....gg/...g/..g',{l:'f2d468',m:'cfa03a',g:'9a8a34'});
  art(SEEDS,'////.....g/....gG..g/.....G.gG/..g.....G/.gG..g/..G.gG..g/.....G.gG/...g....G/..gG/...G',{g:'6cb83c',G:'2e6a1c'});
  const BUCK=(f,g)=>'///..MMMMMMMMMM/..M'+f+'M/..MM'+g+'MM/..MlMMMMMMmM/...MlmmmmmM/...MlmmmmmM/...MlmmmmmM/....MlmmmM/....MMMMMM';
  const BP={l:'f4f4f8',m:'b8b8c0',M:'585860',d:'303036',w:'3a72e0',W:'78a8ff',a:'f08a1c',A:'ffd84a'};
  art(BUCKET,BUCK('dddddddd','dddddd'),BP);art(BUCKETW,BUCK('wWWwwwww','wwwwww'),BP);art(BUCKETL,BUCK('aAAaaaAa','aaAaaa'),BP);
  fill(96+BOW-256,(x,y)=>{const r=Math.hypot(x-2,y-13);if(x>=2&&y<=13&&r>9.6&&r<11.6)return r>10.6?[90,60,28]:[150,108,58];
    return x===y&&x>=2&&x<=13?[222,222,226]:null;});
  art(ARROW,'/...........MMM/...........lmM/..........hHM/.........hH/........hH/.......hH/......hH/.....hH/....hH/.wwhH/.wwH/..www/...w',{...TP,l:'c8c8cc',m:'8c8c92',M:'505056',w:'f0f0f2'});
  art(DOORI,'/....MMMMMMM/....MllMllM/....MllMllM/....MMMMMMM/....MllMllM/....MMMMMMM/....MmmmmmM/....MmmmmkM/....MmmmmmM/....MmMMMmM/....MmMmMmM/....MmMMMmM/....MmmmmmM/....MMMMMMM',{l:'dceef4',m:'b48a56',M:'6e4c28',k:'3a3a3e'});
  art(ROD,'//............lM/...........lmM/..........lmM/.........lmM/........lmM/.......lmM/......lmM/.....lmM/....lmM/...lmM/..lmM/..MM',{l:'fff0a0',m:'f2b430',M:'a45c10'});
  art(PEARL,'///.....MMMMM/....MmmllmM/...MmmmmllmM/...MmmmmmlmM/...MmMmmmmmM/...MmMmmmmmM/...MmmMmmmmM/....MmmmmmM/.....MMMMM',{l:'a8fff0',m:'2a9a8a',M:'0c4a44'});
  // ---- second round: items ----
  art(EMERALD,'//.....MMMM/....MlmmmM/...MllmmmmM/...MlmmMmmM/...MlmmMmmM/...MlmmMmmM/...MmmmMmmM/...MmmmmmmM/....MmmmmM/.....MMMM',{l:'a8ffc4',m:'22c45a',M:'0a6a2c'});
  art(REDST,'//////.......m/.....mlM.m/....mmMmmM/...lmmmlmmM/..mmMmmmmMm/...MmmlmMM/.....MMM',{l:'ff7060',m:'d01c14',M:'7a0c08'});
  art(BOOK,'//....MMMMMMM/...MmlmmmmmM/...MmlmmmmmM/...MmlmmmmmM/...MmlmmmmmM/...MmlmmmmmM/...MmlmmmmmM/...MmlmmmmmM/...MwwwwwwwM/...MWWWWWWWM/....MMMMMMM',{l:'c88a50',m:'8a4a22',M:'42200c',w:'f4efe0',W:'c8c0a8'});
  art(SHEARS,'//..........MM/.........MlM/.MM.....MlmM/.MlMM..MlmM/..MllMMlmM/...MMllmM/....MllMM/...MlmMhhM/..MmMM.MhhM/..MM...MhhM/........MMM',{l:'f4f4f8',m:'b8b8c0',M:'505058',h:'7a4a2a'});
  art(SADDLE,'////..MMMMMMMMM/.MllmmmmmmmM/.MlmmmmmmmmM/.MmmMMMMMmmM/.MmM.....MmM/.MmM.....MmM/..M.......M/..w.......w/..ww.....ww',{l:'d88a50',m:'a85c2c',M:'5a2c10',w:'c8c8d0'});
  art(IDOORI,'/....MMMMMMM/....MllMllM/....MllMllM/....MMMMMMM/....MllMllM/....MMMMMMM/....MmmmmmM/....MmmmmkM/....MmmmmmM/....MmMMMmM/....MmMmMmM/....MmMMMmM/....MmmmmmM/....MMMMMMM',{l:'6a727c',m:'dcdce0',M:'84848c',k:'3a3a3e'});
  art(GAPPLE,'/........h/.......hg/.......hgg/...MMMMhMMM/..MllmmmmmmM/..MlmmmmmmmM/..MlmmmmmmmM/..MmmmmmmmmM/..MmmmmmmmmM/..MmmmmmmmM/...MmmmmmmM/....MMMMMM',{l:'fffbc0',m:'f6d02c',M:'a87408',h:'6a4420',g:'5ab03a'});
  art(MAPI,'//.MMMMMMMMMMMM/.MllllllllgglM/.MlggllllllglM/.MlgggllbllllM/.MllggllbbbllM/.MlllllllbbblM/.MlrlrllllbblM/.MllrlllllllgM/.MlrlrlllgglgM/.MlllllllggglM/.MllllllllllM/.MMMMMMMMMMMM',{l:'ecdcae',M:'a88a54',g:'8aa04c',b:'5a86b4',r:'d02a20'});
  // ---- second round: blocks ----
  fill(201,(x,y)=>{const b=x===0||x===15||y===0||y===15||x%5===0||y%5===0;if(!b)return null;const n=v(10);return x%5===0&&y%5===0?[70+n,86+n,96+n]:[34+n,44+n,54+n];});
  fill(202,(x,y)=>{const n=v(8),e=Math.min(x,y,15-x,15-y);if(e<1)return[24+n,20+n,34+n];if((x<3||x>12)&&(y<3||y>12))return[90+n,226+n,214+n];if(e<3)return[52+n,16+n,26+n];
    return (x+y)%7===0?[230,120,110]:[168+n,30+n,38+n];});
  fill(203,(x,y)=>{const n=v(7);if(y<4)return[24+n,20+n,34+n];if(y<8)return x%4===1&&y>4?[90+n,226+n,214+n]:[168+n,30+n,38+n];return R()<0.12?[64+n,46+n,92+n]:[24+n,20+n,34+n];});
  fill(204,(x,y)=>{if(y<1||y>14||y===7||y===8)return pk(x,y);if(x<1||x>14)return[150,116,72];
    const c=[[164,44,38],[44,84,150],[60,122,60],[178,140,60],[112,62,130],[70,60,56]],s=y<8?0:3,i=(x*5+s*7)%11<5?((x>>1)+s)%6:((x+1>>1)+s*2)%6,h=(x*3+s)%5===0?2:1;
    if((y<8?y:y-8)<h)return[42,30,20];const n=v(8),q=c[i],d=x%2?0:-18;return[q[0]+n+d,q[1]+n+d,q[2]+n+d];});
  fill(205,(x,y)=>{const n=v(12),r=Math.hypot(x-7.5,y-7.5);return (r|0)%2?[214+n,178+n,52+n*0.4]:[176+n,138+n,30+n*0.4];});
  fill(206,(x,y)=>{const n=v(12);if(x===3||x===12)return[164+n,52+n*0.4,30];return x%3===0?[176+n,138+n,30+n*0.4]:[218+n,182+n,56+n*0.4];});
  const CRUMB=[[3,3],[4,3],[4,4],[10,2],[11,3],[7,7],[8,7],[8,8],[2,10],[3,11],[12,9],[13,10],[12,10],[7,12],[8,13],[14,5],[1,6]];
  fill(207,(x,y)=>{const n=v(9);if(CRUMB.some(q=>q[0]===x&&q[1]===y)){const m=v(24);return[214+m,24,18];}return[127+n,127+n,129+n];});
  fill(208,(x,y)=>{const e=x===0||y===0||x===15||y===15,n=v(14),g=(x+y)%6===0;return e?[112+n,10,6]:g?[236,52,40]:[184+n,24,16];});
  const lamp=on=>(x,y)=>{const e=x===0||y===0||x===15||y===15,n=v(8),g=(x%5===0||y%5===0);
    return e?(on?[150,104,54]:[70,44,28]):g?(on?[246,196,110]:[96,58,34]):(on?[255,240+n,176+n]:[132+n,84+n*0.7,46]);};
  fill(209,lamp(false));fill(210,lamp(true));
  fill(211,()=>{const n=v(12);return[92+n,8,6];});fill(212,()=>{const n=v(16);return[250+n*0.3,46+n,30+n];});
  const rt=on=>(x,y)=>{if(x>=7&&x<=8&&y>=7)return[112+v(8),84+v(8),48];if(x>=6&&x<=9&&y>=3&&y<=6){if((x===6||x===9)&&(y===3||y===6))return on?[255,90,60,1]:null;return on?((x+y)%2?[255,60,40]:[255,150,120]):[82,14,10];}return null;};
  fill(213,rt(false));fill(214,rt(true));
  fill(215,(x,y)=>{const n=v(6),e=x===0||y===0||x===15||y===15;return e?[128+n,128+n,130+n]:[172+n,172+n,174+n];});
  fill(216,(x,y)=>{const e=x===0||y===0||x===15||y===15;return e?[118,88,54]:(x<3||x>12)&&(y<3||y>12)?[130,132,138]:pk(x,y);});
  fill(217,(x,y)=>{const e=x===0||y===0||x===15||y===15,d=Math.hypot(x-7.5,y-7.5);return e?[118,88,54]:d<5.6+v(0.8)?[112+v(16),182+v(14),88]:(x<3||x>12)&&(y<3||y>12)?[130,132,138]:pk(x,y);});
  fill(218,(x,y)=>{const n=v(12),e=x===0||y===0||x===15||y===15;return e?[78,78,80]:[112+n,112+n,114+n];});
  const ps=(a,b)=>a<4?(a===3?[84,64,40]:pk(b,a)):b===0||b===15||a===15?[78,78,80]:a===4?[62,62,64]:[112+v(12),112+v(12),114+v(12)]; // a: distance from the wooden end
  fill(219,(x,y)=>ps(y,x));fill(220,(x,y)=>ps(15-y,x));fill(221,(x,y)=>ps(x,y));fill(222,(x,y)=>ps(15-x,y));
  fill(223,(x,y)=>x>5&&x<10&&y>5&&y<10?[150,112,68]:[92+v(8),92+v(8),94+v(8)]);
  const idoor=(x,y,top)=>{const n=v(6);if(x<1||x>14||(top?y<1:y>14))return[132,132,138];
    if(top&&y>=3&&y<=9&&x>=3&&x<=12&&x!==7&&x!==8)return y===3||y===9?[150,150,156]:null;
    if((x===3||x===12)&&(y+(top?1:0))%5===2)return[120,120,126];if(!top&&x>=12&&x<=13&&y>=1&&y<=2)return[58,58,62];return[206+n,206+n,210+n];};
  fill(224,(x,y)=>idoor(x,y,false));fill(225,(x,y)=>idoor(x,y,true));
  // ---- third round ----
  const track=(m,mid)=>(x,y)=>{const n=v(10);if(x===2||x===3||x===12||x===13)return x%2===0?[m[0]+n,m[1]+n,m[2]+n]:[m[0]*0.62+n,m[1]*0.62+n,m[2]*0.62+n];
    if(mid&&(x===7||x===8))return[mid[0]+n,mid[1],mid[2]];if(y%4===1&&x>0&&x<15)return[138+n,100+n,60+n];if(y%4===2&&x>0&&x<15)return[96+n,68+n,38+n];return null;};
  fill(226,track([186,186,192]));fill(228,track([224,178,52],[96,18,12]));fill(229,track([250,206,70],[255,52,30]));
  fill(227,(x,y)=>{const r=Math.hypot(16-x-0.5,y+0.5),a=Math.atan2(y+0.5,16-x-0.5),n=v(10);if(Math.abs(r-3)<0.8||Math.abs(r-13)<0.8)return[180+n,180+n,186+n]; // joins north and east
    return r>1.4&&r<14.8&&Math.abs((a/(Math.PI/2)*4)%1-0.5)<0.2?[128+n,92+n,54+n]:null;});
  fill(230,(x,y)=>{const n=v(7),e=x%8===0||y%8===0;return e?[136+n,96+n,136+n]:(x%8===1||y%8===1)?[188+n,146+n,188+n]:[168+n,124+n,168+n];});
  fill(231,(x,y)=>{const s=Math.sin(y*0.42)*1.3;for(const [c,w,g] of [[3.5,1.1,0],[8,1.3,14],[12.5,1.1,-10]])if(Math.abs(x-c-s*(c===8?-1:1))<w){const n=v(12);return[44+n+g,132+n+g,62+n*0.6];}return null;});
  fill(232,(x,y)=>{const e=y===0||y===15,n=v(6),seam=y%5===4;return e||seam?[128+n,98+n,58+n]:[184+n,146+n,94+n];});
  // ---- fourth round ----
  fill(234,(x,y)=>{const n=v(6),o=(y>>2)%2?4:0;return y%4===3||(x+o)%8===7?[42+n*0.4,18,22]:y%4===0?[112+n,52+n*0.6,60+n*0.6]:[88+n,40+n*0.6,47+n*0.6];});
  fill(235,(x,y)=>{const n=v(14),d=[[4,4],[11,5],[7,10],[13,12],[2,12]].some(([a,b])=>(Math.abs(x-a)===1&&y===b)||(x===a&&y===b+2));return d?[44,30,22]:[92+n,70+n,54+n];});
  const wart=(h,big)=>(x,y)=>{for(const c of [3,8,12]){const t=15-h+(c===8?0:2);if(y<=t)continue;const q=Math.abs(x-c),n=v(12);if(y<=t+(big?4:2)&&q<=(big?1.5:0.6))return y===t+1?[214+n,44,40]:[158+n,18+n*0.3,24];if(q<0.6)return[94+n,18,20];}return null;};
  fill(236,wart(6,false));fill(237,wart(12,true));
  fill(238,(x,y)=>{const n=v(14),e=(x+y*3)%7===0;return e?[88+n,88+n,90+n]:[122+n,122+n,124+n];});
  fill(239,(x,y)=>{const n=v(6),e=x===0||y===0||x===15||y===15;return e?[92+n,92+n,98+n]:[64+n,64+n,70+n];});
  fill(240,(x,y)=>{const n=v(14);return y%5===0?[255,236+n,130]:x%16<8?[250,190+n,60]:[206,130+n,28];});
  fill(241,(x,y)=>{const n=v(8);return x===0||x===15||y===0||y===15?[206+n,222+n,230]:y>6?[70+n,110+n,214]:[176+n,200+n,214];});
  fill(233,(x,y)=>{if(y>=2&&y<=9&&x>=1&&x<=14){if(y===2||y===9||x===1||x===14)return[112,82,46];return(y===4||y===6)&&x>2&&x<13&&x%4!==3?[70,48,26]:[190+v(5),152+v(5),98];}return(x===7||x===8)&&y>9&&y<15?[118,86,50]:null;});
  art(MCART,'////.MM........MM/.MlM......MlM/.MlmMMMMMMMlM/.MlmmmmmmmmmM/.MlmmmmmmmmmM/.MlmmmmmmmmmM/.MmmmmmmmmmmM/..MMMMMMMMMMM/..MdM.....MdM/...M.......M',{l:'d8d8de',m:'96969e',M:'3c3c44',d:'70707a'});
  art(ELYTRA,'//...MM....MM/..MlmM..MmlM/..MlmmMMmmlM/.MllmmMMmmllM/.MlmmmMMmmmlM/.MlmmMMMMmmlM/.MlmmM..MmmlM/.MlmM....MmlM/.MlmM....MmlM/.MmM......MmM/.MM........MM/.M..........M',{l:'c8c4dc',m:'8a86a8',M:'46425e'});
  art(ROCKET,'//..........MM/.........MwM/........MrwM/.......MrwrM/......MwrwM/.....MrwrM/....MwrwM/....MrwM/...sMMM/..s.y/.s.yo/..y',{w:'f2f2f2',r:'d8342c',M:'6a1c18',s:'8a6434',y:'ffd84a',o:'f08a1c'});
  art(FROD,'//............hH/...........hHs/..........hH.s/.........hH..s/........hH...s/.......hH....s/......hH.....s/.....hH......s/....hH.......r/...hH........w/..hH/..H',{h:'8a6434',H:'5a3d1c',s:'d8d8dc',r:'e0342c',w:'f4f4f4'});
  const FSH='////.......MMM/.....MMlllMM..M/....MllllllmMMmM/...MeMlllmmmmmmM/...MllmmmmmmMMmM/....MmmmmmMM..M/.....MMMMM';
  art(FISH,FSH,{l:'c8b490',m:'9a8258',M:'4c3c24',e:'181818'});art(FISHC,FSH,{l:'e8d8b0',m:'c89c5c',M:'6a4420',e:'382410'});
  art(SALMON,FSH,{l:'d86a5c',m:'a83c3c',M:'4a2424',e:'181818'});art(SALMONC,FSH,{l:'f0a070',m:'d07038',M:'783414',e:'402010'});
  art(WARTI,'/////.....MMM.MMM/....MlmMMlmM/....MmmMMmmM/.....MM.MMM/...MMMMMMM/..MlmMMlmM/..MmmmMmmmM/..MmmM.MmmM/...MM...MM',{l:'f05a4c',m:'b01c1c',M:'5a0a10'});
  art(BLAZEP,'//////.......l/.....l.ml/....mlmlm.m/...lmlmlmlM/..mlmlmlmlmM/...MmlmmmMM/....MMMMM',{l:'fff07a',m:'f8b028',M:'a85a10'});
  const FLASK=l=>'//......MMMM/......McCM/.......MM/......MwwM/......MwwM/.....MwLLwM/....M'+l+'M/...MLLLLLLLLM/...MLhLLLLLLM/...MLhLLLLLLM/...MLLLLLLLLM/....MLLLLLLM/.....MMMMMM',FP={M:'5a6670',c:'b88a58',C:'8a5e34',w:'d6e6ee',h:'ffffff'};
  art(BOTTLE,FLASK('LLLLLL'),{...FP,L:'b4ccd8'});
  ['3a5ad8','8a7ab0','f02a3a','d868b8','8ad4ee','9c2a30','f0963a','2a2ac0','3aa0d0','5a9a34'].forEach((c,i)=>art(POT+i,FLASK('LLLLLL'),{...FP,L:c}));
  art(SPEYE,'/////.....MMMMM/....MmmmllM/...MmmkkmmlM/...MmkkkkmmM/...MmkkkkmmM/...MmmkkmmmM/....MmmmmmM/.....MMMMM/......m.m/.....m...m',{l:'ff9a90',m:'c02a2a',M:'5a1014',k:'1a0608'});
  art(MCREAM,'////.....MMMMM/....MllmmmM/...MllmoommM/...MlmoyyomM/...MmmoyyomM/...MmmmoommM/...MmmmmmmmM/....MmmmmmM/.....MMMMM',{l:'e0a868',m:'9a5a28',M:'4a240c',o:'f0701c',y:'ffd84a'});
  fill(242,(x,y)=>{const n=v(10),e=x<2||x>13||y<2||y>13||(y>6&&y<9),h=!e&&(x>3&&x<7||x>8&&x<12)&&(y>2&&y<6||y>9&&y<13);return h?null:x===0||y===0||x===15||y===15?[92+n,66+n,36+n*0.6]:e?[132+n,98+n,56+n*0.6]:[116+n,84+n,46+n*0.6];});
  fill(243,(x,y)=>{const n=v(12);return x%5===2||x%5===3?(x%5===2?[150+n,152+n,156+n]:[92+n,94+n,98+n]):y===1||y===14?[112+n,114+n,118+n]:null;});
  fill(244,(x,y)=>x===0||y===0||x===15||y===15?[196,232,238]:(x+y===6||x+y===7)&&x<6?[232,250,252]:null);
  const skull=face=>(x,y)=>{const n=v(8);if(face&&y>=9&&y<=11&&(x>=5&&x<=6||x>=9&&x<=10))return[8,8,10];if(face&&y===12&&(x===7||x===8))return[14,14,16];if(face&&y===14&&x>4&&x<11)return x%2?[10,10,12]:[74,74,80];return[46+n,46+n,52+n];};
  fill(245,skull(true));fill(246,skull(false));
  fill(247,(x,y)=>{const a=x-7.5,b=y-7.5,r=Math.max(Math.abs(a),Math.abs(b)),s=Math.abs(Math.abs(a)-Math.abs(b))<0.6||Math.abs(a)<0.6||Math.abs(b)<0.6;return s||(r|0)===3||(r|0)===6&&(x+y)%5?[226,230,234]:null;});
  fill(248,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15||y===3||y===12,g=y>4&&y<11&&(x>1&&x<14)&&((x+(y>>1)*3)%5===0||(Math.abs(x-7.5)<2&&(y===5||y===10))||(Math.abs(x-7.5)===2.5&&y>5&&y<10));return e?[188+n,172+n,122+n]:g?[164+n,146+n,98+n]:[220+n,206+n,158+n];});
  fill(249,(x,y)=>{const n=v(20),r=Math.hypot(x-7.5,y-7.5);return r<4?[236,255,255]:[110+n,226+n*0.6,232+n*0.5];});
  const wood=(c,s,j)=>(x,y)=>{const n=v(7),seam=y%4===3||x===[11,3,13,6][y>>2]+j;return(seam?s:c).map(q=>q+n-(y%4===0&&!seam?-5:0));};
  fill(320,wood([214,196,150],[158,138,98],0));fill(321,wood([124,90,54],[76,52,28],-1));
  wool.forEach((c,i)=>fill(322+i,(x,y)=>{const e=x===0||y===0||x===15||y===15,g=(x===12&&y>2&&y<7)||(x+y===9&&x<7);return[...c.map(q=>Math.min(255,e?q*0.86+20:g?q*0.6+110:q+14)),e?1:0.62];}));
  fill(332,(x,y)=>{const a=Math.abs(x-7.5),n=v(8);return y===8||y===15||y===7||y===14||a>2&&y>6?[66+n,70+n,84+n]:y<7?[88+n,92+n,106+n]:a<1&&y>9&&y<13?[255,250,214]:[250+n,190+n,84+n];});
  fill(333,(x,y)=>{const n=v(8),a=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return a<2?[96+n,100+n,114+n]:[62+n,66+n,80+n];});
  fill(334,(x,y)=>{const dx=x-7.5,dy=y-4.5,d=Math.hypot(dx,dy),n=v(14);if(d<1.1)return[36,40,110];if(d<3.4&&(x+y)%2===0||d<2.2)return[74+n,112+n,226+n];if(Math.abs(dx)<0.9&&y>6)return[56+n,124+n,48+n];if(y>9&&y<13&&Math.abs(Math.abs(dx)-(13-y))<0.8)return[64+n,134+n,52+n];return null;});
  const mach=hole=>(x,y)=>{if(x===0||y===0||x===15||y===15)return[84,84,86];const h=hole(x,y);return h||stoneC(x,y);};
  fill(335,mach((x,y)=>{const r=Math.hypot(x-7.5,y-7.5);return r<2.6?[18,18,20]:r<4.2?[62,62,66]:null;}));
  fill(336,mach((x,y)=>{if(y>=9&&y<=11&&x>=4&&x<=11&&!(y===9&&x>5&&x<10))return[20,20,22];if(y>=4&&y<=6&&(x===4||x===5||x===10||x===11))return[20,20,22];return null;}));
  fill(338,(x,y)=>{const n=v(8),e=y===0||y===5||x===0||x===15;return e?[88+n,90+n,96+n]:[62+n,64+n,70+n];});
  fill(339,(x,y)=>{const n=v(6),m=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return m>6?[92+n,94+n,100+n]:m>3?[44+n,45+n,50+n]:[20,20,24];});
  { // the Nether forests, red and blue
    const RB=[[[142,24,26],[126,64,84],[104,34,54],[126,8,10],[190,40,30]],[[36,120,112],[48,98,94],[42,104,102],[24,120,116],[40,170,150]]];
    RB.forEach(([ny,st,pl,wa,fu],k)=>{
      fill(372+k*2,()=>{const n=v(22),q=R()<0.12?26:0;return [ny[0]+n+q,ny[1]+n*0.6+q*0.6,ny[2]+n*0.6+q*0.6];});
      fill(373+k*2,(x,y)=>{const n=v(14);return y<3+((x*7+k*3)%5>2?1:0)?[ny[0]+n,ny[1]+n*0.6,ny[2]+n*0.6]:[104+n,46+n*0.7,46+n*0.7];});
      fill(376+k*2,(x,y)=>{const n=v(10),g=(x+((y>>3)*3))%5===0?-26:0,hot=(x*5+(y>>1)*3)%23===0?50:0;return [st[0]+n+g+hot*(k?0:1),st[1]+n+g+hot*(k?1:0),st[2]+n+g+hot*(k?1:0)];});
      fill(377+k*2,(x,y)=>{const n=v(8),d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0,q=d>6?-30:d%2?14:-6;return [st[0]+n+q,st[1]+n+q,st[2]+n+q];});
      fill(380+k,(x,y)=>{const n=v(10),row=y>>2,e=y%4===3||(x===(row%2?4:12)),q=e?-28:0;return [pl[0]+n+q,pl[1]+n+q*0.6,pl[2]+n+q*0.6];});
      fill(382+k,(x,y)=>{const n=v(20),q=(x*3+y*5)%7===0||(x*5-y*3+64)%9===0?-34:0;return [wa[0]+n+q,wa[1]+n*0.5+q*0.4,wa[2]+n*0.5+q*0.4];});
      fill(385+k,(x,y)=>{const n=v(16),a=Math.abs(x-7.5);if(y>=9)return a<1.4?[224+n,208+n,176+n]:null;const w=y<3?-1:y<5?2.6:y<7?4.6:5.6;return a<w?((x*3+y*5)%8===0?[250,190+n,90]:[fu[0]+n,fu[1]+n*0.6,fu[2]+n*0.6]):null;});
      fill(387+k,(x,y)=>{const n=v(30),t=[6,2,8,4,1,9,3,7][(x*3)%8];return x%2===0&&y>=t+((x>>1)%2?0:3)&&(y>8||x%4===0)?[fu[0]+n-20,fu[1]+n*0.5,fu[2]+n*0.5]:null;});
    });
    fill(384,(x,y)=>{const n=v(14),q=Math.hypot((x%8)-3.5,(y%8)-3.5);return q<2.6?[255,214+n,132+n]:[236+n,138+n,56+n];});
    fill(389,(x,y)=>{const n=v(24),c=[4,8,12][(y>>2)%3];return x===7+((y>>2)%2)||x===8-((y>>3)%2)||(Math.abs(x-c)<2&&y%4<2)?[178+n,26+n*0.4,22+n*0.4]:null;});
    fill(390,(x,y)=>{const n=v(12),q=(x*7+y*11+(x>>2)*(y>>2)*5)%17;return q<3&&x>1&&y>1&&x<14&&y<14?[250,206+n,70+n]:[104+n,46+n*0.7,46+n*0.7];});
    fill(391,(x)=>{const n=v(10),q=[0,-14,8,16,-8,-20,4,12][x%8];return [80+n+q,82+n+q,92+n+q];});
    fill(392,(x,y)=>{const n=v(10),e=Math.min(x,y,15-x,15-y);return e<2?[62+n,62+n,72+n]:[96+n,98+n,108+n];});
  }
  fill(337,(x,y)=>{const q=['.####.','##..##','....##','..###.','..##..','......','..##..'][Math.floor(y/2)-0];return q&&x>1&&x<14&&q[(x-2)>>1]==='#'?[250,240,120]:[90,60,120];});
  fill(354,(x,y)=>{const a=x-7.5,b=y-7.5,r=Math.hypot(a,b),n=v(16);if(r>7.4||(b<0&&Math.abs(a)<-b*0.28))return null;return r>6.4?[30+n,84+n,30+n]:Math.abs(a)<0.8||Math.abs(b)<0.8||Math.abs(Math.abs(a)-Math.abs(b))<0.7?[70+n,142+n,58+n]:[44+n,112+n,42+n];});
  fill(355,(x,y)=>{const n=v(26),q=(x*7+((y>>2)*5))%11;return q<3||(x*5+y*3)%9===0||(x*3+y*7)%10===0?[44+n,102+n,36+n]:null;});
  fill(356,(x,y)=>{const n=v(10),e=Math.min(x,y,15-x,15-y);return e<4?[150+n,110+n,64+n]:[122+n,82+n,48+n];});
  fill(357,(x,y)=>{const n=v(10),e=x===0||y===0||x===15||y===15;return x>4&&x<11&&y===8?[16,12,10]:e?[66+n,42+n,26+n]:Math.min(x,y,15-x,15-y)===1?[128+n,86+n,56+n]:[104+n,68+n,44+n];});
  fill(358,(x,y)=>{const n=v(10),e=x===0||y===0||x===15||y===15;return e?[66+n,42+n,26+n]:(x+y)%4===0||(x-y+16)%4===0?[122+n,82+n,54+n]:[92+n,60+n,38+n];});
  fill(360,(x,y)=>{const n=v(8),r=Math.min(x,y,15-x,15-y);return r===0?[84+n,150+n,72+n]:r<3?[122+n,196+n,104+n]:r===3?[98+n,172+n,84+n]:[140+n,214+n,120+n];});
  fill(347,(x,y)=>{const n=v(12),r=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return r%3===1?[112+n,78+n,66+n]:r%3===0?[76+n,54+n,48+n]:[92+n,68+n,60+n];});
  fill(348,(x,y)=>{const n=v(12),s=(x+((y>>2)%2)*3)%6;return y%4===0?[60+n,42+n,38+n]:s===0?[70+n,50+n,44+n]:s===3&&y%4===2?[140+n,104+n,88+n]:[96+n,70+n,62+n];});
  fill(349,(x,y)=>{const n=v(6),e=x===0||y===0||x===15||y===15,q=(x===3||x===12)&&(y===3||y===12);return e?[40+n,34+n,38+n]:q?[110+n,98+n,104+n]:(x+y)%7===0?[84+n,74+n,80+n]:[68+n,60+n,64+n];});
  fill(350,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15;return e?[10+n,18+n,20+n]:Math.abs(x-7.5)+Math.abs(y-7.5)<3?[40+n,120+n,96+n]:[26+n,42+n,44+n];});
  fill(351,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15;if(y===5||e)return[10+n,18+n,20+n];if(x>5&&x<10&&y>3&&y<9)return x===6||x===9||y===4||y===8?[24,70,56]:[120,240,190];return (x*3+y)%8===0?[38+n,62+n,62+n]:[26+n,42+n,44+n];});
  fill(352,(x,y)=>{const n=v(8),r=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return r>7?[96+n,62+n,96+n]:r>5&&r<6?[120+n,82+n,120+n]:[156+n,110+n,156+n];});
  fill(353,(x,y)=>{const n=v(8),e=x===0||x===15;return y===8||y===9&&(x<4||x>11)?[70+n,44+n,70+n]:e||y===0||y===15?[96+n,62+n,96+n]:y<8?[156+n,110+n,156+n]:[134+n,92+n,134+n];});
  fill(340,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15;if(e)return[74+n,48+n,32+n];if((x===6||x===7)&&y>3&&y<11||(y===3||y===4)&&x>6&&x<11||y>=9&&y<=11&&x>=4&&x<=7)return[24,16,12];return[126+n,84+n,56+n];});
  const sea=(x,y)=>Math.sin(x*0.9+y*0.5)+Math.sin(y*1.1-x*0.4);
  fill(341,(x,y)=>{const n=v(12),s=sea(x,y)*13;return[92+n+s*0.6,158+n+s,146+n+s];});
  fill(342,(x,y)=>{const n=v(9),e=(x&7)===7||(y&7)===7;return e?[66+n,118+n,112+n]:(x&7)===0||(y&7)===0?[128+n,196+n,182+n]:[98+n,168+n,154+n];});
  fill(343,(x,y)=>{const n=v(7),e=(x&7)===7||(y&7)===7;return e?[24+n,52+n,46+n]:(x&7)===0||(y&7)===0?[62+n,106+n,92+n]:[44+n,84+n,72+n];});
  fill(344,(x,y)=>{const n=v(8),a=x&7,b=y&7,m=Math.max(Math.abs(a-3.5),Math.abs(b-3.5));return x===0||y===0||x===15||y===15?[120+n,168+n,166+n]:m<2?[250,255,250]:m<3?[216+n,238+n,230+n]:[164+n,204+n,198+n];});
  const spo=w=>(x,y)=>{const n=v(12),h=((x*7+y*13+(x*y%5)*3)%11)<2;return w?h?[70+n,88+n,40]:[136+n,150+n,62+n]:h?[132+n,120+n,36]:[204+n,198+n,82+n];};
  fill(345,spo(false));fill(346,spo(true));
  wool.forEach((c,i)=>{if(!i)return;const h=k=>c.map(q=>Math.max(0,Math.min(255,q*k+(k>1?26:0)))|0).map(q=>q.toString(16).padStart(2,'0')).join('');
    art(DYE+i-1,'////......M/.....MlM.M/....MlmmMlM/...MlmmmmmmM/...MmmmdmmmM/..MmmdmmmmmmM/..MmmmmmmdmmM/...MMmmmmmMM/.....MMMMM',{l:h(1.25),m:h(1),d:h(0.72),M:h(0.42)});});
  art(STAR,'//.......w/......www/......wlw/..w..wwlww..w/..wwwllllwwww/...wllhhhhllw/....wlhhhhlw/...wwlhhhhlww/..wwllllllllww/..w..wwlww..w/......wlw/......www/.......w',{w:'8fb8c8',l:'d8eef4',h:'ffffff'});
  GARMT.forEach((a,p)=>art(GARM+p,a,{l:'fff6a0',m:'f0c83c',M:'7a5410'}));
  art(SLIMEI,'////......MMMM/....MMllmmMM/...MllmmmmmmM/...MlmmmmmmmM/..MmmmmmmbmmM/..MmmmmmmmmmM/..MmmbmmmmmmM/...MmmmmmbmM/....MMmmmmMM/......MMMM',{l:'c8f0b0',m:'86cc70',b:'62a84e',M:'3e7432'});
  ['e8c040','4a6ad8','d87830','8a48b8','48b8a0','d04848'].forEach((c,i)=>art(DISC+i,'////.....MMMMMM/...MMmmmmmMM/..MmmllmmmmmM/.MmmlmMMMMmmmM/.MmmmMccccMmmM/.MmmmMcWWcMmmM/.MmmmMccccMmlM/.MmmmmMMMMmlmM/..MmmmmmmllmM/...MMmmmmmMM/.....MMMMMM',{M:'141416',m:'2c2c30',l:'56565c',c,W:'101010'}));
  art(FRAME,'/.MMMMMMMMMMMM/.MhhhhhhhhhhM/.MhLLLLLLLLhM/.MhLlLLLLLLhM/.MhLLLLLLLLhM/.MhLLLLLLLLhM/.MhLLLLLLLLhM/.MhLLLLLLLLhM/.MhLLLLLLlLhM/.MhLLLLLLLLhM/.MhLLLLLLLLhM/.MhhhhhhhhhhM/.MMMMMMMMMMMM',{M:'4a3216',h:'a87c46',L:'8a5a34',l:'a0704a'});
  art(NSCRAP,'///.....MM......./....MmmM....../...MmlmmMM..../...MmmbmmmM.../....MmmmblmM../..MMmbmmmmmM../.MmlmmmmMMM.../.MmmMMmmM....../..MM..MMM......',{m:'5a4640',l:'8a6c60',b:'7a4a34',M:'241a18'});
  art(NINGOT,'/////.......MMMMM/.....MMlllmM/...MMlllmmmM/..MllmmmmmmM/..MmmmmmmbM/..MmmmmbbM/..MmbbbM/...MMM',{l:'8a7a80',m:'5a4e54',b:'3c3238',M:'1a1618'});
  art(TOTEM,'/....MMMMMM/...MllllllM/...MlglglmM/...MllmmlmM/.MMMlmMMmmMMM/.MlmllllllmmM/.MMMMlmmlMMMM/....MlmmmM/....MlmmmM/....MmllmM/....MlmmmM/.....MmmM/.....MmmM/......MM',{l:'ffe88a',m:'e0b040',g:'2ea84a',M:'6a4a10'});
  art(SHELL,'////....MMMMMMM/...MllllmmmM/..MllmmmmmmmM/..MlmmmmmmmmM/..MmmMMMMMmmM/..MmM.....MmM/..MMM.....MMM',{l:'c8a0c8',m:'9a6a9a',M:'4a2c4a'});
  art(XBOW,'/......MM....MM/....MMhhMMMMhM/..MMhhMM.whhM/..MhMM..whhM/..MhM..whHhM/..MMh.whH.MhM/...Mhwhh...MM/...MwhHs/...whHhMs/..whh.MhMs/.shH...MhMs/.sH.....MhMM/..s......MMhM/...........MMM',{h:'9a6c3a',H:'6a4622',M:'3a2814',w:'c8c8d0',s:'e8e8e8'});
  art(SPEARG,'..............ss/.............sSs/............sS/...........sS/..........sS/.....r...sSk/......rrsSkk/......sSrkk/.....sSkrk/....mSkkr/...mmkk/..mmkkk/.gmm.kg/.gg..gg/gg..gg/gg',{s:'eef2f6',S:'8d99a6',k:'2b333c',m:'48545f',g:'1a1f25',r:'e08a2c'});
  const STK='/////......ddddd/....ddlllmddd/...dllmllllmdd/..dlmllllmllld/..dllllmlllmmd/..dmllmllllldd/...ddllllmddd/.....dddddd',BFI='/////....tttttt...t/..tttTTTTtt.tt/.teTTTTTTTTttt/.tTTbbbbbTTTt/..bbbbbbbbbTtt/....bbbbbb..tt/......b......t';
  art(TUNA,BFI,{t:'1f3d66',T:'3a6090',b:'c4ced6',e:'0c0c10'});art(TUNAC,STK,{d:'7a3f22',l:'d08a5a',m:'a8643c'});art(GROUPF,BFI,{t:'573a25',T:'7a573a',b:'b89a74',e:'0c0c10'});art(GROUPC,STK,{d:'8a5a26',l:'ecd0a0',m:'c89c60'});art(SWORDC,STK,{d:'6a3a20',l:'e8c8b0',m:'8a4a2c'});
  art(SWORDF,'//////....t.......t/....tt.....tt/...tttTTTtttt/ssssTTTTTTTtt/...bebbbbbbtt/.....bbbb...tt/......t......t',{t:'1a2b47',T:'34507c',b:'b4bcc6',e:'0c0c10',s:'7c8a9c'});
  art(SHARKM,'/////.....dddd/...ddppppdd/..dppwppppdd/..dppppwwppd/..dpwpppppwd/...dppwppdd/....dddddd',{d:'5b6670',p:'e0a8a0',w:'f4dcd6'});art(SHARKC,STK,{d:'4a3a30',l:'c8a888',m:'94705a'});art(STOOTH,'////.......w/......www/......wwl/.....wwwl/.....wwwll/....wwwwll/....ccwccl/...cccccccc/....cc..cc',{w:'fbfbf4',l:'d4d4c4',c:'a89c84'});
  art(TRIDENT,'...........c..c/..........cC.cC/.........cC.cC./........cCccC..c/.........CcC..cC/.........cCcccC./........bB.CCC../.......bB......./......bB......../.....bB........./....bB........../...bB.........../..bB............/.bB............./.B...............',{c:'5ec4b4',C:'2f7f78',b:'8fd8cc',B:'3a8f88'});
  art(PSHARD,'///......c......./.....ccC......./....clcC..c..../....cclC.ccC.../...cclcC.clC.../...clcC.cclC.../..cclcC.clcC.../..ccCC..ccC..../...CC....CC.....',{c:'74c0ae',l:'b4ecdc',C:'34746a'});
  art(PCRYST,'////....l......./...lhl...l...../..lhhhl.lhl..../...lhl.lhhhl.../....l...lhl..../.........l..l../.....l......... /....lhl......../...lhhhl......./....lhl......../.....l..........'.replace(' ',''),{l:'a8dcd0',h:'f0fffa'});
  art(GTEAR,'///.......M/......MlM/......MlM/.....MllmM/.....MlmmM/....MllmmmM/....MlhmmmM/....MlmmmmM/....MmmmmmM/.....MmmmM/......MMM',{h:'ffffff',l:'f0fbff',m:'c4dfe8',M:'7a9aa8'});
  art(SHIELD,'/..MMMMMMMMMMMM/..MmmPmmmmPmmM/..MmmPmmmmPmmM/..MmmPmMMmPmmM/..MmmPMggMPmmM/..MmmPMggMPmmM/..MmmPmMMmPmmM/..MmmPmmmmPmmM/..MmmPmmmmPmmM/...MmPmmmmPmM/...MmPmmmmPmM/....MPmmmmPM/.....MmmmmM/......MMMM',{M:'8a8a92',m:'9a6c3c',P:'6a4824',g:'e0e0e6'});
  art(INK,'////......MM/.....MmmM/....MmlmmM/...MmlmmmmM/...MmmmmmmM/...MmmmmmmM/....MmmmmM/.....MMMM/....m....m/.......m',{l:'5a5a74',m:'26263a',M:'0c0c16'});
  // ---- eleventh round: the garden, the kitchen, bees, redstone that looks ----
  fill(393,(x,y)=>{const n=v(14),k=[2,3,7,8,12,13].indexOf(x);if(k<0)return (x===4&&(y===3||y===4))||(x===9&&(y===8||y===9))||(x===11&&y===5)?[120+n,176+n,84+n]:null;return (y+x)%5===0?[104+n,150+n,70+n]:k%2?[126+n,182+n,92+n]:[158+n,212+n,120+n];});
  const crop=(id,h,c,roots)=>{const hs=[];for(let x=0;x<16;x++)hs.push(x%4===1||x%5===2?h-(R()*3|0):x%2?h-4-(R()*2|0):0);
    fill(id,(x,y)=>{const n=v(18),q=15-y;if(roots&&q<3&&(x%5===1||x%5===2))return[roots[0]+n*0.5,roots[1]+n*0.5,roots[2]+n*0.5];return q<hs[x]?[c[0]+n,c[1]+n,c[2]+n*0.6]:null;});};
  crop(394,5,[70,150,48]);crop(395,8,[62,146,44]);crop(396,11,[58,140,40],[238,130,30]);crop(397,5,[96,160,60]);crop(398,8,[86,150,54]);crop(399,10,[78,140,50],[206,170,90]);
  fill(400,(x,y)=>{const n=v(10),s=(x+((y>>2)&1))%5;return s===0?[62+n,104+n,30+n]:s===2&&(y*3+x)%5<3?[146+n,176+n,58+n]:[104+n,146+n,40+n];});
  fill(401,(x,y)=>{const n=v(10);return Math.abs(x-7.5)<1&&Math.abs(y-7.5)<1?[150,140,70]:(Math.abs(x-7.5)+Math.abs(y-7.5)|0)%4===0?[80+n,122+n,34+n]:[114+n,154+n,46+n];});
  const stem=(id,h)=>fill(id,(x,y)=>{const n=v(12),q=15-y,c=8+Math.round(Math.sin(q*0.7)*1.4);if(q>=h)return null;return x===c?[104+n,150+n,48+n]:h>5&&(q%4===2)&&Math.abs(x-c)<3?[92+n,162+n,52+n]:null;});stem(402,4);stem(403,8);stem(404,12);
  function homeArt(){
    art(HARN,'//..RRRRRRRRRR/..RyyyyyyyyR/..RRRRRRRRRR/..R........R/..R........R/..MMMM..MMMM/..MccMMMMccM/..MccM..MccM/..MMMM..MMMM/..R........R/..RR......RR',{R:'b03a34',y:'e8c060',M:'7a5430',c:'9fd4ea'});
    art(DGHA,'///....gggggggg/...gwwwwwwwwg/...gwwwwwwwwg/...gwkkwwkkwg/...gwwwwwwwwg/...gwwwkkwwwg/...gwwwwwwwwg/....gggggggg/....g.gg.g.g/....g.g..g.g',{g:'8a8a90',w:'c4c2bc',k:'4a4a50'});
    const tuff=(x,y)=>{const n=v(9),j=y%8===7||(x+(y>>3)*8)%16===15;return j?[70+n,76+n,70+n]:[104+n,110+n,102+n];},bars=(c,e)=>(x,y)=>{const n=v(8),o=x<2||x>13||y<2||y>13;return o?[176+n,98+n,66+n]:(x%4===1||y%4===1)?[60+n,72+n,76+n]:x>4&&x<11&&y>4&&y<11?e.map(k=>k+n):c.map(k=>k+n);};
    fill(530,(x,y)=>{const n=v(8);return x<2||x>13||y<2||y>13?[176+n,98+n,66+n]:(x+y)%4===0?[60+n,72+n,76+n]:[34+n,44+n,50+n];});
    fill(531,bars([26,34,40],[60,90,110]));fill(532,bars([70,34,14],[255,150,40]));fill(533,bars([22,26,30],[34,40,44]));
    fill(534,(x,y)=>{const n=v(7);return x<2||x>13||y<2||y>13?[84+n,96+n,104+n]:x>5&&x<10&&y>4&&y<11?(x>6&&x<9&&y>5&&y<10?[20,20,24]:[214+n,150+n,70+n]):(x+y)%5===0?[74+n,130+n,150+n]:[52+n,62+n,72+n];});
    fill(535,(x,y)=>{const n=v(7);return x<2||x>13||y<2||y>13?[84+n,96+n,104+n]:[60+n,70+n,80+n];});
    fill(536,(x,y)=>{const n=v(8);return x%8===0||y%8===0?[48+n,52+n,62+n]:(x+y)%6===0?[122+n,130+n,146+n]:[78+n,84+n,98+n];});fill(537,tuff);
    art(TKEY,'///.....MMMM/....MccccM/....McMMcM/....McMMcM/....MccccM/.....MccM/......cc/......cc/......ccc/......cc/......cccc/......cc',{c:'d88a58',M:'8a4c2c'});
    art(BRROD,'//............bB/...........bcB/..........bcB/.........bcB/........bcB/.......bcB/......bcB/.....bcB/....bcB/...bcB/..bcB/..BB',{c:'d8e8ff',b:'9ab4ec',B:'5c68b0'});
    art(WINDC,'////......wwww/.....wccccw/....wcwwwwcw/...wcwccccwcw/...wcwcwwcwcw/...wcwcwcwwcw/....wcwwwwcw/.....wccccw/......wwww',{w:'eef6ff',c:'9ab8e8'});
    art(MACE,'//.......MMMMMM/......MggggggM/......MgllglgM/......MggggggM/......MglgllgM/......MggggggM/.......MMMMMM/......bB/.....bB/....bB/...bB/..bB',{g:'6a7284',l:'a4aec2',M:'363c4a',b:'9ab4ec',B:'5c68b0'});
    fill(516,(x,y)=>{const n=v(6);return x<1||x>14||y<1||y>14?[116+n,84+n,46+n]:[168+n,130+n,78+n];});
    fill(517,(x,y)=>{const n=v(7);return y%4===3?[104+n,76+n,42+n]:x>3&&x<12&&y>4&&y<12?[[150,40,34],[52,84,140],[60,110,58],[170,140,60]][x>>1&3].map(c=>c+n):[158+n,122+n,72+n];});
    fill(518,(x,y)=>{const n=v(7);return y<2||y>13?[196+n,166+n,84+n]:x<2||x>13?[178+n,150+n,70+n]:null;});
    fill(519,(x,y)=>{const n=v(7);return x<2||x>13||y<2||y>13||(x+y)%5===0||(x-y+20)%5===0?[200+n,172+n,92+n]:null;});
    [[240,240,240],[192,48,48],[232,128,32],[240,208,48],[80,160,48],[40,152,168],[48,72,176],[128,56,176],[232,144,176],[34,34,38]].forEach((c,i)=>fill(520+i,(x,y)=>{const n=v(6);return y===0&&x>1&&x<14?[122+n,84+n,48+n]:x>2&&x<13&&y>0&&y<14&&!(y===13&&x%3===0)?c.map(k=>k+n-(y&1)*8):(x===7||x===8)?[122+n,84+n,48+n]:null;}));
    art(LEADI,'//.........bbbb/........b....b/........b....b/........b....b/.........bbbb/........bB/.......bB/......bB/.....bB/...bbB/..b..b/..b..b/...bb',{b:'9a6a38',B:'6a4420'});
    art(PAINT,'/.MMMMMMMMMMMMM/.MssssssssssM/.MsssswwsssssM/.MssswwwwsssyM/.MssssssssyyyM/.MsssgsssssysM/.MssgggssggssM/.MsgggggggggsM/.MgggggggggggM/.MgbbgggggbggM/.MgbbggggggggM/.MMMMMMMMMMMMM',{M:'6a4420',s:'8accec',w:'f8f8f8',y:'f8e070',g:'4a9a40',b:'8a5a34'});
    art(ASTAND,'/.......mm/.......mm/.......mm/...mmmmmmmmmm/...m..m..m..m/...m..m..m..m/...m..m..m..m/......mmmm/......m..m/......m..m/......m..m/......m..m/....gggggggg/....GGGGGGGG',{m:'a07848',g:'a8a8ac',G:'78787c'});
    art(NTAG,'////..........MM/.........MttM/........MttttM/.......MtthhtM/......MttthhtM/.....MtttttttM/....MttttttttM/...MtttnttttM/...MttnttttM/....MttnttM/.....MtttM/......MMM',{t:'e8d8b0',h:'5a4428',n:'8a7450',M:'5a4428'});
  }
  function woodArt(){
    fill(496,(x,y)=>{const n=v(9),c=(x*3+(y>>2)*5)%7;return y%5===0&&x%3?[74+n,60+n,28+n]:c<2?[98+n,80+n,38+n]:[116+n,94+n,50+n];});
    fill(498,(x,y)=>{const n=v(8);return (x+(y>>1)*5)%9<2&&y%3===0?[104+n,58+n,70+n]:x%4===0?[44+n,26+n,34+n]:[62+n,38+n,48+n];});
    const plank=(a,b)=>(x,y)=>{const n=v(7),e=y%4===3||(x===(y>>2&1?4:11)&&y%4<3);return(e?b:a).map(c=>c+n);};fill(500,plank([170,120,84],[122,82,56]));fill(501,plank([232,184,178],[190,136,132]));fill(497,plank([206,178,88],[160,132,56]));
    fill(499,(x,y)=>{const n=v(6),q=(x>>2)+(y>>2)&1,e=q?x%4===3:y%4===3;return e?[156+n,128+n,54+n]:q?[212+n,184+n,96+n]:[196+n,166+n,78+n];});
    fill(502,()=>{const n=v(26);return R()<0.12?[24+n*0.4,64+n*0.4,16]:[46+n*0.7,122+n,30+n*0.5];});
    fill(503,()=>{const n=v(16);return R()<0.12?[196+n,112+n,146+n]:R()<0.2?[255,226+n,236+n]:[240+n*0.6,176+n,202+n];});
    const sap=(l,s)=>(x,y)=>{const h=15-y,r=Math.hypot(x-7.5,h-9.5);if((x===7||x===8)&&h<7)return s;return r<4.6&&R()<0.85?l.map(c=>c+v(22)):null;};fill(504,sap([52,132,36],[96,76,40]));fill(505,sap([240,170,200],[74,44,54]));
    fill(506,(x,y)=>{const n=v(7),j=y%8===0;return j?[92+n,120+n,40+n]:x%4===0?[142+n,176+n,72+n]:[116+n,156+n,54+n];});
    fill(507,(x,y)=>{const n=v(16);for(const [a,b,s] of [[8,4,1],[8,8,-1],[8,12,1],[8,1,-1]]){const t=(x-a)*s;if(t>=0&&t<7&&Math.abs(y-b+t*0.45)<1.5-t*0.16)return[88+n,150+n,48+n];}return null;});
    [[118,146,58],[176,136,56],[172,92,40]].forEach((c,i)=>fill(508+i,(x,y)=>{const n=v(9);return x%4===1?c.map(k=>k*0.8+n):c.map(k=>k+n);}));
    fill(511,(x,y)=>{const k=(x*7+y*11+((x*y)>>2))%9,n=v(12);return k<4?[246+n*0.4,178+n,206+n]:k===5?[90+n,146+n,64+n]:k===6?[255,220+n,232]:null;});
    art(COBEAN,'/////.......MMM/.....MMllmM/....MlmmmmM/...MlmmMMmM/...MmmMllMM/....MMlmmmM/.....MmmmdM/......MmddM/.......MMM',{l:'c07848',m:'8c4a22',d:'5e2e12',M:'341606'});
  }
  function deepArt(){
    fill(1000,(x,y)=>{const n=v(9),q=[[3,3,2.3],[11,4,1.9],[7,9,2.6],[13,11,1.7],[3,13,1.8]].reduce((a,[p,o,w])=>Math.min(a,Math.hypot(x-p,y-o)-w),9);return q<-1?[190+n,255,150+n]:q<0?[74+n,214+n,84+n]:q<0.8?[52+n,84+n,58+n]:[86+n,88+n,94+n];});
    art(TANK,'//......dddd/.....dMMMMd/......yyyy/.....oooooo/....oloooood/....oloooood/....yyyyyyyy/....oloooood/....oloooood/....oloooood/....oloooood/....oooooodd/.....dddddd',{d:'46484e',M:'9aa0aa',y:'e2b446',o:'e09628',l:'fad66e'});
    art(URANI,'///......GGGG/....GGmllmGG/...GmmllmmmG/...GmlmmmdmG/..GmmmmmddmG/..GmllmmdmmG/...GmlmmmmGG/....GGmmmGG/......GGG',{G:'1c5c2a',m:'4cc85c',l:'c8ffb0',d:'2e8c3e'});
    const spots=(base,sp,d)=>(x,y)=>{const n=v(9),q=((x*7+y*13+((x*y)>>1))%11)<d;return q?[sp[0]+n,sp[1]+n,sp[2]+n]:[base[0]+n,base[1]+n,base[2]+n];};
    fill(458,(x,y)=>{const n=v(9),o=[[3,3],[10,2],[6,7],[12,9],[3,11],[9,13]].some(([a,b])=>Math.abs(x-a)+Math.abs(y-b)<2.2);return o?(R()<0.35?[92+n,176+n,140+n]:[224+n,124+n,82+n]):[127+n,127+n,129+n];});
    [[204,112,84],[168,128,100],[108,158,116],[80,170,140]].forEach((c,i)=>fill(459+i,(x,y)=>{const n=v(7),e=x===0||y===0?16:x===15||y===15?-26:(x===7||y===7)?-12:0,o=i&&i<3&&R()<0.22?[-30,34,24]:[0,0,0];return[c[0]+n+e+o[0],c[1]+n+e+o[1],c[2]+n+e+o[2]];}));
    fill(463,(x,y)=>{const n=v(8);return y%4===0?[164+n,88+n,64+n]:[212+n,122+n,92+n];});fill(464,()=>{const n=v(10);return[250,236+n,214+n];});
    fill(465,(x,y)=>{const n=v(10),k=(x*3+y*5)%16;return k<3?[186+n,142+n,232+n]:k<7?[156+n,108+n,206+n]:[132+n,88+n,184+n];});
    fill(466,(x,y)=>{const n=v(10),d=Math.min(Math.abs(x-7.5)+Math.abs(y-7.5),9),k=(x*3+y*5)%16;return d<4.5&&(x+y)%3===0?[238,206,252]:d<5?[96+n,58+n,146+n]:k<4?[176+n,132+n,224+n]:[138+n,94+n,190+n];});
    for(let i=0;i<4;i++)fill(467+i,(x,y)=>{const n=v(12);return(x+y*2)%5===0?[240,214,255]:x%4<2?[190+n,146+n,238+n]:[158+n,110+n,212+n];});
    fill(471,(x,y)=>{const n=v(6);return R()<0.12?[206+n,206+n,202+n]:[226+n,227+n,221+n];});fill(472,()=>{const n=v(7);return[74+n,72+n,80+n];});
    fill(473,(x,y)=>{const h=15-y,k=[1,2,13,14].includes(x)||([5,10].includes(x)&&h<5);return k&&h<12-(x%2)*3?(h>8?[90,240,232]:[20,118,128]):null;});
    fill(474,(x,y)=>{const n=v(8),e=((x+(y>>2)*3)%6===0)||y%4===0;return e?[46+n,46+n,52+n]:[84+n,84+n,90+n];});
    fill(475,(x,y)=>{const n=v(6),r=y>>2,e=y%4===3||(x+(r&1)*4)%8===7;return e?[44+n,44+n,48+n]:y%4===0?[92+n,92+n,98+n]:[74+n,74+n,80+n];});
    fill(476,(x,y)=>{const n=v(5),e=y%4===3||(x+((y>>2)&1)*2)%4===3;return e?[34+n,34+n,38+n]:[62+n,62+n,68+n];});
    fill(477,(x,y)=>{const n=v(6),k=(x*11+y*7+((x*y)%5)*3)%23;return k===0?[60,214,214]:k<3?[16+n,86+n,96+n]:[10+n*0.6,28+n,36+n];});
    const top=(c,b)=>(x,y)=>{const n=v(6),m=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return m>7?[8+n,46+n,56+n]:m<3?c:m<4?b:[12+n,62+n,74+n];};
    fill(478,top([10,40,50],[30,140,150]));fill(479,top([120,250,240],[60,220,220]));fill(480,(x,y)=>{const n=v(6);return(x*5+y*3)%13===0?[40,180,184]:y<10?[14+n,66+n,78+n]:[208+n,204+n,170+n];});
    fill(481,(x,y)=>{const n=v(6),r=Math.hypot(x-7.5,y-7.5);return r<3?[4,14,20]:r<4.4?[222+n,216+n,180+n]:[12+n,54+n,66+n];});fill(482,(x,y)=>{const n=v(6),r=Math.hypot(x-7.5,y-7.5);return r<3?[120,250,244]:r<4.4?[240,236,204]:[12+n,54+n,66+n];});
    fill(483,(x,y)=>{const n=v(7),e=x<2||y<2||x>13||y>13;return e?[92+n,96+n,96+n]:Math.abs(x-y)<1.5||Math.abs(x+y-15)<1.5?[116+n,122+n,118+n]:[58+n,62+n,64+n];});
    fill(484,(x,y)=>{const n=v(8);return x<6||x>9||y<8?[70+n,76+n,88+n]:[110+n,232+n,240];});fill(485,(x,y)=>{const n=v(8);return[74+n,80+n,92+n];});
    const bulb=on=>(x,y)=>{const n=v(6),e=x<2||y<2||x>13||y>13,g=x%6===2||y%6===2;return e?[196+n,108+n,80+n]:g?(on?[236+n,160+n,96+n]:[150+n,82+n,60+n]):on?[255,226+n,150+n]:[96+n,56+n,44+n];};fill(486,bulb(false));fill(487,bulb(true));
    art(RCOP,'////.....MMMM/....MlllmMM/...MllmmmgmM/..MlmmgmmmmmM/..MmmmmmdmmgM/..MgmmdmmmmmM/...MmmmmgmmM/....MMmmmMM/......MMM',{l:'ffb48a',m:'d8794f',d:'a04e30',g:'5cb890',M:'6a2c16'});
    art(COPI,'//////.......MMMMM/.....MMlllmM/...MMlllmmmM/..MlllmmmmdM/..MmmmmmddM/..MmmmddMM/...MMMMM',{l:'ffc09a',m:'dc7c54',d:'a8502f',M:'5e2614'});
    art(SHARD,'///..........MM/.........MlM/........MllM/.......MlmM/......MllmM/.....MllmM/....MllmdM/....MlmmM/...MlmdM/...MmdM/...MMM',{l:'f0d0ff',m:'b07ae0',d:'7a48b0',M:'3c1c60'});
    art(SPYGL,'//...........MMM/..........MlwM/.........MgmMM/........MgmM/.......MgmM/......McmM/.....MclM/....MclM/...MclM/..MclM/..MmM/...M',{l:'f0a070',w:'d8b0ff',g:'f8d060',m:'b05c38',c:'d8804c',M:'48200f'});
    art(ECHO,'///......M...M/.....MlM.MlM/.....MlmMlmM/......MlmlmM/....MMMlmmM/...MllmlmmM/....MmmlmM/.....MmmmM/......MmM/.......M',{l:'5ce8e0',m:'0e6a78',M:'04222c'});
    const cmp=(a,b)=>['////.....MMMMMM/....MssssssM/...MsffffffsM/..MsfffrfffsM/..MsffrrfffsM/..MsfffwwffsM/..MsfffwfffsM/...MsffffffsM/....MssssssM/.....MMMMMM',{M:'2c2c30',s:'a8a8b0',f:a,r:b,w:'e8e8e8'}];art(COMPS,...cmp('4a4a52','e02c24'));art(RCOMP,...cmp('0c3440','4cf0e8'));
  }
  const mush=(c,s)=>(x,y)=>{const n=v(10),a=x-7.5,b=y-8;if(y>9&&y<15&&Math.abs(a)<1.2)return[224+n,214+n,196+n];if(y>5&&y<11&&Math.abs(a)<4.6-(y===6?1.5:0)&&(y<10||Math.abs(a)>2))return s&&((x===5&&y===7)||(x===9&&y===8)||(x===7&&y===6))?[250,244,236]:[c[0]+n,c[1]+n,c[2]+n];return null;};
  fill(405,mush([206,34,30],true));fill(406,mush([150,112,84],false));
  fill(407,(x,y)=>{const n=v(6),e=x<1||x>14||y<1||y>14;return !e&&((x*5+y*3)%17===0||(x*7+y*11)%23===0)?[214,34,34]:[246+n*0.6,242+n*0.6,234+n*0.6];});
  fill(408,(x,y)=>{const n=v(8);if(y<8)return[244,240,232];return y<11||(y===11&&x%3)||(y===12&&x%4===1)?[246+n*0.5,242+n*0.5,234+n*0.5]:[164+n,98+n,50+n];});
  fill(409,(x,y)=>{const n=v(12);return y<10?[246,242,234]:y===12?[232+n*0.5,226+n*0.5,210+n*0.5]:[196+n,142+n,76+n];});
  fill(410,(x,y)=>{const n=v(8);return x%5===4?[82+n,54+n,28+n]:y===1||y===14?[104+n,70+n,38+n]:[146+n,102+n,56+n];});
  fill(411,(x,y)=>{const n=v(8),e=x<2||y<2||x>13||y>13;return e?[158+n,114+n,64+n]:[70+n,46+n,26+n];});
  const heap=w=>(x,y)=>{const n=v(16),e=x<2||y<2||x>13||y>13;return e?[158+n*0.5,114+n*0.5,64+n*0.5]:w&&R()<0.3?[232+n*0.5,230+n*0.5,216+n*0.5]:R()<0.2?[96+n,122+n,50+n]:[92+n,66+n,36+n];};fill(412,heap(false));fill(413,heap(true));
  fill(414,(x,y)=>{const n=v(12);return y%5===0?[62+n,42+n,24+n]:R()<0.08?[240,130,40]:[106+n,74+n,42+n];});
  fill(415,(x,y)=>{const h=15-y,q=6-Math.abs(x-7.5)*0.9+Math.sin(x*2.3)*3+4;if(h>q)return null;return h>q-2?[250,130,30]:h>q-5?[254,190,50]:[255,240,150];});
  fill(416,(x,y)=>{const n=v(12),b=(y+(x>7?1:0))%4;return b===0?[176+n,128+n,52+n]:b===3?[230+n*0.5,190+n,98+n]:[212+n,166+n,76+n];});
  const nest=f=>(x,y)=>{const n=v(12),b=(y+(x>7?1:0))%4;if(y>=7&&y<=11&&x>=4&&x<=11&&!((y===7||y===11)&&(x<6||x>9)))return f&&y>9?[250,170+n,30]:[44,26,14];if(f&&y>11&&(x===5||x===6||(x===9&&y<15)))return[250,176+n,40];return b===0?[176+n,128+n,52+n]:b===3?[230+n*0.5,190+n,98+n]:[212+n,166+n,76+n];};fill(417,nest(false));fill(418,nest(true));
  fill(419,(x,y)=>{const n=v(12),r=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return r%3===1?[186+n,138+n,58+n]:[218+n,174+n,84+n];});
  fill(420,(x,y)=>{const n=v(8);return y%5===4?[104+n,72+n,38+n]:x===0||x===15?[120+n,86+n,48+n]:[196+n,156+n,96+n];});
  const hive=f=>(x,y)=>{const n=v(8);if(y>=6&&y<=8&&x>=3&&x<=12)return f?[250,176+n,36]:[34,22,14];if(f&&y>8&&y<13&&(x===4||x===8||(x===10&&y<11)))return[250,186+n,46];return y%5===4?[104+n,72+n,38+n]:x===0||x===15?[120+n,86+n,48+n]:[196+n,156+n,96+n];};fill(421,hive(false));fill(422,hive(true));
  fill(423,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15;return e||x%5===4?[116+n,82+n,46+n]:[202+n,162+n,102+n];});
  fill(424,(x,y)=>{const n=v(8),e=x===0||y===0||x===15||y===15;if(e)return[70+n,70+n,72+n];if(y>=4&&y<=6&&(x>=3&&x<=5||x>=10&&x<=12))return y===5&&(x===4||x===11)?[200,30,24]:[34,34,36];if(y>9&&y<13&&x>3&&x<12)return y===11?[34,34,36]:[104+n,104+n,106+n];return[136+n,136+n,138+n];});
  fill(425,(x,y)=>{const n=v(9),e=x===0||y===0||x===15||y===15;return e?[70+n,70+n,72+n]:Math.abs(x-7.5)+Math.abs(y-7.5)<4?[108+n,108+n,110+n]:[90+n,90+n,92+n];});
  const obk=on=>(x,y)=>{const n=v(9),e=x===0||y===0||x===15||y===15;if(e)return[70+n,70+n,72+n];return Math.max(Math.abs(x-7.5),Math.abs(y-7.5))<2?(on?[255,60,40]:[90,10,8]):[90+n,90+n,92+n];};fill(426,obk(false));fill(427,obk(true));
  fill(428,(x,y)=>{const n=v(6),e=x===0||y===0||x===15||y===15;return e?[128+n,128+n,130+n]:x===7&&y>5&&y<11||y===8&&x>4&&x<11?[124,20,16]:[176+n,176+n,178+n];});
  const day=c=>(x,y)=>{const n=v(6),e=x===0||y===0||x===15||y===15;return e?[118+n,88+n,54+n]:x%5===0||y%5===0?[92+n,74+n,50+n]:[c[0]+n,c[1]+n,c[2]+n];};fill(429,day([222,214,188]));fill(430,day([104,124,176]));
  fill(431,(x,y)=>{const n=v(8);return y===10?[178+n,98+n,72+n]:[150+n,76+n,54+n];});fill(433,(x,y)=>{const n=v(8);return x===0||(x+y)%6===0?[214+n,190+n,140+n]:[236+n*0.6,216+n*0.6,170+n*0.6];});
  for(let s=0;s<4;s++)fill(434+s,(x,y)=>{const n=v(20),a=x-7.5,b=y-(12-s),r=Math.hypot(a,b*(s?1:1.4)),m=[3.2,5.5,6.8,7.2][s];if(r>m||R()<0.16)return y>12&&Math.abs(a)<1?[92,64,38]:null;if(s>1&&(x*5+y*7)%(s===3?9:14)===0)return s===3?[214,28,40]:[220,130,120];return[46+n,98+n,50+n];});
  deepArt();woodArt();homeArt();
  { // under the sea
    fill(560,(x,y)=>{const n=v(14),w=Math.round(Math.sin(y*0.785)*1.5),c=x-7-w;if(c===0||c===1)return[92+n,112+n,34+n*0.5];const side=(y>>2)&1?1:-1,l=c*side,k=y&3;return l>0&&l<6-Math.abs(k-1.5)*1.6&&k<3?(l===1?[104+n,128+n,38]:[72+n,104+n,30]):null;});
    fill(561,(x,y)=>{const n=v(14),w=Math.round(Math.sin(y*0.785)*1.5),c=x-7-w;if(y<3)return Math.abs(x-8)<y+1&&R()<0.8?[116+n,140+n,44]:null;if(y<6&&Math.abs(c-0.5)<2)return[168+n,158+n,60];if(c===0||c===1)return[104+n,126+n,38];const side=(y>>2)&1?1:-1,l=c*side,k=y&3;return l>0&&l<7-Math.abs(k-1.5)*1.6&&k<3?[88+n,122+n,36]:null;});
    const CO=[[52,92,214],[222,98,158],[172,46,176],[206,46,54],[226,204,66]];
    CO.forEach((c,i)=>{const L=k=>[Math.min(255,c[0]+k),Math.min(255,c[1]+k),Math.min(255,c[2]+k)];
      fill(562+i,(x,y)=>{const n=v(12),h=15-y,a=x-7.5,g=Math.atan2(a,h+1.5),r=Math.hypot(a,h+1.5);if(h<3&&Math.abs(a)<1)return L(n-26);if(r>14-((x*7)%3)||Math.abs(g)>1.15)return null;const q=Math.abs(Math.sin(g*(i===4?5:7)+r*(i&1?0.25:-0.2)));return q>0.62||(((r|0)%5)===0&&q>0.3)?L(n+(r>10?34:0)):null;});
      fill(567+i,i===1?(x,y)=>{const n=v(9),q=Math.sin(x*0.9+Math.sin(y*0.8)*2.1)+Math.sin(y*0.55+x*0.2);return L(n+(q>0.35?22:q<-0.7?-44:-6));}
        :i===0?(x,y)=>{const n=v(9),d=Math.hypot((x%5)-2,((y+(x/5|0)*2)%5)-2);return L(n+(d<1?-52:d<2?30:-10));}
        :i===2?(x,y)=>{const n=v(10),d=Math.hypot((x%4)-1.5,(y%4)-1.5);return L(n+(d<0.9?62:d<1.7?8:-34));}
        :i===3?(x,y)=>{const n=v(12);return L(n+((x*3+y*5+(x*y>>2))%7<2?-46:(x+y*3)%11===0?48:0));}
        :(x,y)=>{const n=v(9),q=(x+(y>>1))%4;return L(n+(q===0?-46:q===2?18:-4));});
    });
    fill(572,(x,y)=>{const n=v(9),q=noise2(x*0.35+3,y*0.22);return q>0.28?[168+n,120+n,48]:q<-0.3?[34+n,30+n,32+n]:[62+n,56+n,56+n];});
    fill(573,(x,y)=>{const n=v(8),d=Math.hypot(x-7.5,y-7.5);return d<3.4?[18+n,14,16]:d<4.8?[236+n,110+n,30]:[66+n,58+n,56+n];});
    fill(574,(x,y)=>{const n=v(10),q=Math.abs(noise2(x*0.28+1.7,y*0.28-4.1))+Math.abs(noise2(x*0.5+9,y*0.5))*0.35;return q<0.05?[255,196+n,74]:q<0.12?[236,98+n,22]:q<0.19?[126+n,44+n*0.6,24]:[64+n,34+n*0.6,30+n*0.5];});
    fill(575,(x,y)=>{const n=v(10),h=15-y;for(const [p,t] of [[2,9],[5,14],[8,11],[11,15],[14,8]]){const a=x-p;if(h>t||Math.abs(a)>1)continue;if(h>t-4)return Math.abs(a)===1&&h>t-1?null:[214+n,34+n,38+n];if(a===0||a===1)return[232+n,228+n,214+n];}return null;});
    const glow=(a,b)=>(x,y)=>{const n=v(8),h=15-y;const s=[[3,8],[7,13],[8,13],[12,10]].find(([p,t])=>Math.abs(x-p-Math.round(Math.sin(h*0.7+p)))<1&&h<t);if(s&&h<s[1]-2)return[a[0]*0.5+n,a[1]*0.5+n,a[2]*0.5+n];for(const [p,t] of [[3,8],[7,13],[12,10],[1,4],[14,5]])if(Math.hypot(x-p-Math.round(Math.sin(t*0.7+p)),h-t)<1.9)return Math.hypot(x-p-Math.round(Math.sin(t*0.7+p)),h-t)<0.9?b:[a[0]+n,a[1]+n,a[2]+n];return null;};
    fill(576,glow([60,214,226],[214,255,255]));fill(577,glow([178,92,240],[246,214,255]));
    fill(578,(x,y)=>{const n=v(12),h=15-y,a=x-7.5;if(h<4&&Math.abs(a)<4.4-h*0.3)return[176+n,70+n,56+n];if(h>=4&&h<10){const k=(x+(Math.sin(h*0.9+x)*0.8|0))%3;return Math.abs(a)<6-(h>7?h-7:0)&&k!==0?(h>7?[255,214+n,170]:[240+n,142+n,96+n]):null;}return null;});
    fill(579,(x,y)=>{const n=v(10),h=15-y;for(const [p,t,b] of [[7,15,1],[4,11,-1],[11,12,1.6]]){const q=p+Math.round(Math.sin(h*0.3)*b);if(x===q&&h<=t)return h%3===0?[250,226+n,196]:[204+n,92+n,64+n];}return null;});
    fill(580,(x,y)=>{const n=v(14),q=noise2(x*0.3,y*0.3);return q>0.2?[240+n*0.4,226+n,120+n]:q<-0.25?[150+n,120+n,52+n]:[214+n,186+n,64+n];});
    fill(581,(x,y)=>{const n=v(6);return x%5===0?[196+n,190+n,166+n]:y===0||y===15?[206+n,200+n,178+n]:[228+n,224+n,204+n];});
    fill(582,(x,y)=>{const n=v(6),d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return d>6?[204+n,198+n,176+n]:d<3?[166+n,158+n,132+n]:[230+n,226+n,206+n];});
    fill(583,()=>{const n=v(7),r=R();return r<0.05?[92+n,84+n,78+n]:r<0.1?[176+n,166+n,150+n]:[138+n,130+n,120+n];});
    const pol=(a,b)=>(x,y)=>{const n=v(8),d=Math.hypot((x%4)-1.5,((y+(x>>2&1)*2)%4)-1.5);return d<0.9?b:d<1.8?[a[0]+n,a[1]+n,a[2]+n]:[a[0]*0.45+n,a[1]*0.45+n,a[2]*0.5+n];};
    fill(584,pol([54,208,220],[220,255,255]));fill(586,pol([250,96,170],[255,226,240]));
    fill(585,(x,y)=>{const n=v(10),q=(x*3+y+(Math.sin(y*0.6)*2|0))%7;return q<2?[118+n,26+n*0.5,44+n*0.5]:q===4?[206+n,84+n,96+n]:[166+n,46+n,62+n];});
  }
  art(PAPER,'//...MMMMMMMMM/...MwwwwwwwM/...MwlllwlwM/...MwwwwwwwM/...MwllwllwM/...MwwwwwwwM/...MwlllllwM/...MwwwwwwwM/...MwlwlllwM/...MwwwwwwwM/...MwwwwwwwM/...MMMMMMMMM',{M:'a8a89c',w:'f8f8f0',l:'d4d4c8'});
  art(SUGAR,'//////......ww/.....wwlw/....wlwwww/...wwwwlwww/..wwlwwwwwlw/..lwwwlwwwww/...llwwwwll',{w:'ffffff',l:'d4dce4'});
  art(CARROT,'//..........g.g/.........g.gg/..........gGg/........MMMg/.......MmmMG/......MmlmM/.....MmlmmM/.....MlmmM/....MmmmM/...MmlmM/...MmmM/..MmMM/..MM',{g:'5cc03c',G:'2e7a1c',l:'ffb45a',m:'f08a20',M:'9c4c0a'});
  art(GCARROT,'//..........g.g/.........g.gg/..........gGg/........MMMg/.......MmmMG/......MmlmM/.....MmlmmM/.....MlmmM/....MmmmM/...MmlmM/...MmmM/..MmMM/..MM',{g:'5cc03c',G:'2e7a1c',l:'fffbc0',m:'f6d02c',M:'9a6a08'});
  const POTA='////......MMMM/....MMlllmMM/...MllmmmmdmM/..MllmdmmmmmM/..MlmmmmmdmmM/..MmmdmmmmmmM/...MmmmmmdmM/....MMmmmmMM/......MMMM';art(POTATO,POTA,{l:'ecc878',m:'d0a450',d:'a87c34',M:'765418'});art(POTATOB,POTA,{l:'f4d890',m:'d89c40',d:'9a5c1c',M:'6a3c10'});
  art(MSLICE,'////..gg......gg/..gwrrrrrrwg/..gwrrkrrrwg/...gwrrrkwg/...gwwrrwwg/....ggwwgg/......gg',{g:'4c8a24',w:'e4e8a8',r:'e84038',k:'2a1410'});
  const SEED='/////.....m...m/....mlM.mlM/....mMM.mMM/..m...m/.mlM.mlM..m/.mMM.mMM.mlM/......m..mMM/.....mlM/.....mMM';art(MSEEDS,SEED,{l:'5a4a30',m:'362a18',M:'1c140a'});art(PSEEDS,SEED,{l:'fff4d0',m:'e8d8a0',M:'a89860'});
  const BWL='//////..MMMMMMMMMMMM/..MsssssssssSM/..MhMMMMMMMMhM/...MhhhhhhmM/....MhhhhmM/.....MMMMMM';art(BOWL,BWL,{M:'4a2e14',h:'a07040',m:'805428',s:'6a4420',S:'6a4420'});art(STEW,BWL,{M:'4a2e14',h:'a07040',m:'805428',s:'d08a5a',S:'c03428'});
  art(COOKIE,'////.....MMMMM/....MllmmmM/...MllmmkmmM/...MlmkmmmmM/..MmmmmmmkmmM/..MmkmmkmmmmM/...MmmmmmmkM/....MmmkmmM/.....MMMMM',{l:'e8b06a',m:'cc8c44',k:'5a3014',M:'7a4a1c'});
  art(PIE,'/////.....MMMMMM/....MllllllM/...MlooooooolM/..MlooolloooolM/..MmloooooolmM/...MmmllllmmM/....MMMMMMMM',{l:'f0cc80',m:'c8943c',o:'e07a1c',M:'7a4a14'});
  art(EGG,'////......MMM/.....MwwmM/....MwwmmmM/....MwmmmmM/...MwmmmmmmM/...MmmmmmmmM/...MmmmmmmdM/....MmmmmdM/.....MMMMM',{w:'ffffff',m:'eadcc0',d:'c8b490',M:'8a7650'});
  art(HCOMB,'///.....MMM.MMM/....MlhM.lhM/....MhhMMhhM/..MMMMMMMMM/.MlhM.MlhM/.MhhMMMhhM/..MMMMMMMMM/....MlhM.lhM/....MhhMMhhM/.....MMM.MMM',{l:'ffe08a',h:'f2a424',M:'9a5a0c'});
  art(HONEY,'///......cc/......cc/.....MMMM/......Mh/.....MhhM/....MlhhhM/...MlhhhhhM/...MlhhhhhM/...MhhhhhhM/...MhhhhhhM/....MMMMMM',{c:'a0683a',M:'c8d8e0',l:'ffd870',h:'f4a020'});
  art(BERRY,'///.......g/......gGg/.....g.g.g/..MMM..MMMg/.MllmM.MlmMM/.MlmmMMMmmmM/.MmmmMlmMmMM/..MMMMmmmM/.....MmmM/......MMM',{g:'4ca03c',G:'2a6a1c',l:'ff8a8a',m:'d42430',M:'6c0c18'});
  const RAB='////....MM....MM/...MlmM..MlmM/...MmmmMMmmmM/....MmlmmmmM/....MmmmmmM/...MmmlmmmmM/..MmmMMMMmmM/..MmM....MmM/..MM......MM';art(RABBIT,RAB,{l:'ffd4c8',m:'eca898',M:'9a5c50'});art(RABBITC,RAB,{l:'dca468',m:'b47038',M:'643414'});
  art(MILK,BUCK('wwwwwwww','wwwwww'),{...BP,w:'ffffff',W:'ffffff'});
  return cv;
}
const atlasCv=makeAtlas();
const tex=new THREE.CanvasTexture(atlasCv);
tex.magFilter=THREE.NearestFilter;
tex.minFilter=renderer.capabilities.isWebGL2?THREE.NearestMipmapLinearFilter:THREE.NearestFilter; // old graphics: only square sizes may have smaller copies
tex.generateMipmaps=false;
// Smaller copies of every picture for blocks far away, or they would flicker. Made picture by picture, so that neighbours in the atlas do not mix.
const TILEAVG=new Float32Array((atlasCv.height>>4)*8*4);
tex.mipmaps=(()=>{
  const l=[atlasCv];let W=atlasCv.width,H=atlasCv.height,src=atlasCv.getContext('2d').getImageData(0,0,W,H).data;
  for(let n=16;W>1||H>1;n>>=1){
    const w=Math.max(1,W>>1),h=Math.max(1,H>>1),d=new Uint8ClampedArray(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      let r=0,g=0,b=0,k=0,m=0;for(let j=0;j<(H>1?2:1);j++)for(let i=0;i<(W>1?2:1);i++){const o=((y*(H>1?2:1)+j)*W+x*(W>1?2:1)+i)*4;m++;if(src[o+3]>100){r+=src[o];g+=src[o+1];b+=src[o+2];k++;}}
      const o=(y*w+x)*4;if(k){d[o]=r/k;d[o+1]=g/k;d[o+2]=b/k;}d[o+3]=k*2>=m?255:0; // leaves stay as dense as they were
      if(n===2){const t=(y*w+x)*4;TILEAVG[t]=k?r/k:120;TILEAVG[t+1]=k?g/k:120;TILEAVG[t+2]=k?b/k:120;}
    }
    l.push(new ImageData(d,w,h));W=w;H=h;src=d;
  }
  return l;
})();
if(renderer.capabilities.isWebGL2)try{ // the smallest copy has one dot for every picture; smaller ones would mix them all, and the far sea got a brown stripe
  const gl=renderer.getContext();renderer.initTexture(tex);renderer.state.bindTexture(gl.TEXTURE_2D,renderer.properties.get(tex).__webglTexture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,4);
}catch(e){console.warn(e);}

const matSolid=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:0.5});
const matWater=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,transparent:true,
                                            opacity:0.72,depthWrite:false,side:THREE.DoubleSide});
const AMB={value:1},MINL={value:0.05};
// What stands in the water moves with it: alight.x says 2 for the foot of a plant and 4 for the rest, on top of its light.
// uHull: up to four boats (x, y of the keel, z, 1 if there), uHullT: which way they point (cos, sin). Plants bend round them.
const WHITE1=new THREE.Vector3(1,1,1),CAUS={value:0};
const LIDU={value:[0,1,2,3].map(()=>new THREE.Vector4())}; // chests that are open: their place (middle, foot), 1 if there
const SWAYT={value:0},DEEPC={value:new THREE.Vector3(1,1,1)},HULLS={value:[0,1,2,3].map(()=>new THREE.Vector4())},HULLT={value:[0,1,2,3].map(()=>new THREE.Vector2(1,0))};
const SWAY=`
 if(alight.x>1.5){
  float fl=floor(alight.x*0.5+0.001);vLght.x=alight.x-fl*2.0;
  vec2 cc=floor(position.xz)+0.5,cm=mod(cc,197.0);float ph=uSway*0.8+cm.x*0.31+cm.y*0.23+position.y*0.21;
  if(fl>1.5){transformed.x+=sin(ph)*0.15;transformed.z+=cos(ph*0.83+1.7)*0.12;}
  for(int i=0;i<4;i++){vec4 b=uHull[i];if(b.w<0.5)continue;vec2 d=cc-b.xz;if(dot(d,d)>700.0)continue;vec2 t=uHullT[i];
   vec2 l=vec2(d.x*t.x-d.y*t.y,d.x*t.y+d.y*t.x);float y=position.y-b.y;
   float w=(y<5.6?3.9:2.1)*(1.0-smoothstep(12.0,17.5,abs(l.y-1.0)*0.92))*smoothstep(-3.6,-0.4,y)*(1.0-smoothstep(5.6,9.5,y));
   if(abs(l.x)<w){float s=(l.x<0.0?-1.0:1.0)*w-l.x*0.8;transformed.xz+=vec2(s*t.x,-s*t.y);}}
 }
 for(int i=0;i<4;i++){vec4 b=uLid[i];if(b.w>0.5){vec3 d=position-b.xyz;if(abs(d.x)<0.47&&abs(d.z)<0.47&&d.y>-0.002&&d.y<0.99)transformed=vec3(0.0,-9999.0,0.0);}}`;
function lightShader(sh){
  sh.uniforms.uSway=SWAYT;sh.uniforms.uCaus=CAUS;sh.uniforms.uDeep=DEEPC;sh.uniforms.uHull=HULLS;sh.uniforms.uHullT=HULLT;sh.uniforms.uLid=LIDU;
  sh.uniforms.uAmb=AMB;
  sh.uniforms.uMin=MINL;
  sh.vertexShader='attribute vec2 alight;\nuniform float uSway;\nuniform vec4 uHull[4];\nuniform vec2 uHullT[4];\nuniform vec4 uLid[4];\nvarying vec2 vLght;\nvarying vec3 vWp;\n'+
    sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vLght=alight;vWp=vec3(mod(position.x,512.0),position.y,mod(position.z,512.0));'+SWAY);
  sh.fragmentShader='uniform float uAmb;\nuniform float uSway;\nuniform float uCaus;\nvarying vec3 vWp;\nuniform vec3 uDeep;\nuniform float uMin;\nvarying vec2 vLght;\n'+
    sh.fragmentShader.replace('#include <map_fragment>','vec4 texelColor=texture2D(map,vUv,-0.8);diffuseColor*=texelColor;').replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb*=max(max(vec3(vLght.x),vLght.y*uAmb*uDeep),vec3(uMin));\n if(uCaus>0.0&&vWp.y<'+SEA+'.0){vec2 q=floor((vWp.xz+vWp.y*0.4)*8.0)/8.0;float a=sin(q.x*1.7+sin(q.y*1.3+uSway*0.9)*1.6),b=sin(q.y*1.9+sin(q.x*1.1-uSway*0.7)*1.7);diffuseColor.rgb*=1.0+uCaus*vLght.y*(pow(1.0-min(1.0,abs(a+b)*0.9),3.0)*2.2-0.25)*exp((vWp.y-'+SEA+'.0)/13.0);}');
}
const entMat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:0.5});
matSolid.onBeforeCompile=lightShader;
// Looking through water: the longer the way to the ground, the less of it shows. alight.x carries the depth too: 2*depth+light.
matWater.onBeforeCompile=sh=>{
  lightShader(sh);
  sh.vertexShader='varying float vWay;\nvarying vec3 vHat;\n'+sh.vertexShader.replace(SWAY,'').replace('vLght=alight;','float dep=floor(alight.x*0.5+0.001);vLght=vec2(alight.x-dep*2.0,alight.y);vWay=0.0;{vec2 d=position.xz-uHull[0].xz;vec2 t=uHullT[0];vHat=vec3(d.x*t.x-d.y*t.y,d.x*t.y+d.y*t.x-1.5,uHull[0].w*step(abs(position.y-uHull[0].y-4.5),0.6));}').replace('#include <project_vertex>','#include <project_vertex>\n if(dep>0.0){float up=dot(mvPosition.xyz,(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz);vWay=up<0.0?dep*min(4.0,length(mvPosition.xyz)/max(0.01,-up)):0.0;}');
  sh.fragmentShader='varying float vWay;\nvarying vec3 vHat;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a=1.0-(1.0-diffuseColor.a)*exp(-vWay/14.0);diffuseColor.rgb*=0.55+0.45*exp(-vWay/45.0);if(vHat.z>0.5&&abs(vHat.x)<0.53&&abs(vHat.y)<0.53)diffuseColor.a=0.0;');
};

// --- chunk meshes ------------------------------------------------------------
function dropMesh(c){
  if(c.mesh){scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}
  if(c.wmesh){scene.remove(c.wmesh);c.wmesh.geometry.dispose();c.wmesh=null;}
}
function disposeChunkMesh(c){dropMesh(c);if(c.built)farHole(c,false);c.built=false;}
function seedChunkFluids(c,known){
  if(c.fseed)return;
  c.fseed=true;
  const bx=c.cx*CH,bz=c.cz*CH;
  if(known)for(const i of known)queueFluid(bx+(i&15),i>>8,bz+(i>>4&15));
  else for(let x=0;x<CH;x++)for(let z=0;z<CH;z++)for(let y=1;y<WH;y++){
    const t=c.b[x+z*CH+y*256];
    if(t===WATER||t===LAVA){
      // only seed sources whose neighbourhood could actually flow
      const bl=getBlock(bx+x,y-1,bz+z);
      if(bl===AIR||CROSS(bl)){queueFluid(bx+x,y,bz+z);continue;}
      for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){
        const n=getBlock(bx+x+d[0],y,bz+z+d[1]);
        if(n===AIR||CROSS(n)){queueFluid(bx+x,y,bz+z);break;}
      }
    }
  }
  if(c.edited){for(const i of c.edited){const t=c.b[i];if(t===PLATE+1||t===SHRI+1||gives(t)||(isButton(t)&&isOn(t)))watch(bx+(i&15),i>>8,bz+(i>>4&15),2+Math.random()*2);
      if(isRep(t)||isRTorch(t)||isPiston(t)||(isObs(t)&&isOn(t)))RSWAKE.push([bx+(i&15),i>>8,bz+(i>>4&15),DIM]);
      if((t>=DOORB&&t<DOORB+8)||isTrap(t)||isGate(t)||isDisp(t)||t===NOTE)rsDoors([[bx+(i&15),i>>8,bz+(i>>4&15)]]);}
    for(const i of c.edited)queueFluidAround(bx+(i&15),i>>8,bz+(i>>4&15));c.edited=null;}
}
const sentOff=function(){this.array=null;},sent=g=>{if(!g.boundingSphere)g.computeBoundingSphere();for(const k in g.attributes)g.attributes[k].onUpload(sentOff);g.index.onUpload(sentOff);return g;}; // once it lies on the graphics card, the copy here can go
const partGeo=(A,typed)=>{
  const g=new THREE.BufferGeometry(),F=(v,n)=>typed?new THREE.BufferAttribute(v,n):new THREE.Float32BufferAttribute(v,n);
  g.setAttribute('position',F(A.p,3));g.setAttribute('color',F(A.c,3));g.setAttribute('uv',F(A.u,2));g.setAttribute('alight',F(A.l,2));
  g.setIndex(typed?new THREE.BufferAttribute(A.i,1):A.i);return sent(g);};
function showChunk(c,S,W,L,typed){
  dropMesh(c);
  for(const k of ['signs','hoppers','beacons','jukes','fires','cmps','sens','buds','rods','nests'])c[k]=L[k];
  if(S&&S.p.length){c.mesh=new THREE.Mesh(partGeo(S,typed),matSolid);c.mesh.matrixAutoUpdate=false;scene.add(c.mesh);}
  if(W&&W.p.length){c.wmesh=new THREE.Mesh(partGeo(W,typed),matWater);c.wmesh.renderOrder=2;c.wmesh.matrixAutoUpdate=false;scene.add(c.wmesh);}
  c.made=(c.made||0)+1;if(!c.built)farHole(c,true);c.built=true;
}
function buildChunkMesh(cx,cz){ // right now, on the page itself
  const c=getChunk(cx,cz);
  seedChunkFluids(c);
  const A=buildChunkArrays(cx,cz);
  showChunk(c,A.S,A.W,A.S);
}
function rebuildIfBuilt(cx,cz){
  const c=chunks.get(ckey(cx,cz));
  if(c&&c.built)buildChunkMesh(cx,cz);
}
function setBlockLive(wx,wy,wz,t){
  const c=setBlockData(wx,wy,wz,t);
  if(!c)return;
  queueFluidAround(wx,wy,wz);
  rsTouch(wx,wy,wz);
  buildChunkMesh(c.cx,c.cz);
  const lx=wx&15,lz=wz&15;
  if(lx===0)rebuildIfBuilt(c.cx-1,c.cz);
  if(lx===15)rebuildIfBuilt(c.cx+1,c.cz);
  if(lz===0)rebuildIfBuilt(c.cx,c.cz-1);
  if(lz===15)rebuildIfBuilt(c.cx,c.cz+1);
  if(lx===0&&lz===0)rebuildIfBuilt(c.cx-1,c.cz-1);
  if(lx===0&&lz===15)rebuildIfBuilt(c.cx-1,c.cz+1);
  if(lx===15&&lz===0)rebuildIfBuilt(c.cx+1,c.cz-1);
  if(lx===15&&lz===15)rebuildIfBuilt(c.cx+1,c.cz+1);
  LIT.delete(c); // the others follow within a few frames
}

// --- chunk streaming ---------------------------------------------------------
// Workers (see [WORKER]) make the chunks; the page only hands them to the graphics card. What a worker needs to know
// about a chunk is told once: its changes, or the blocks as they are here if anything moved since. tokOf() names that state.
let RD=8,FAR=1024;const FARS=[0,256,384,512,768,1024,1536]; // chunks built block by block; blocks to which simple land reaches
let queue=[];const queued=new Set();
const POOL=[],JOBS=new Map(),EVN=new Map(),again=new Map();let jobN=0,uidN=0,arrived=[],lag=0,quiet=0; // lag: how long a chunk takes there and back, ms; quiet: seconds without any answer
const evTok=(d,cx,cz)=>{const e=NET&&NET.chunk(d,cx,cz);return e&&e.size?'e'+(EVN.get(d+'/'+cx+'/'+cz)||0)+'.'+e.size:'e';};
const evNew=(d,cx,cz)=>{const k=d+'/'+cx+'/'+cz;EVN.set(k,(EVN.get(k)||0)+1);if(d===0)farStale(cx,cz);};
const rdNow=()=>DIM===1?Math.min(RD,5):RD; // the Nether's air is thick
function tokOf(cx,cz){
  const c=chunks.get(ckey(cx,cz));if(!c)return evTok(DIM,cx,cz);
  if(!c.bv&&!c.lv)return c.ev||'e';
  return 'm'+(c.uid||(c.uid=++uidN))+'.'+(c.bv||0)+'.'+(c.lightOk?c.lv||0:'-');
}
function startPool(){
  if(!CORESRC||typeof Worker==='undefined')return;
  const cores=navigator.hardwareConcurrency||4,n=isTouch?(cores>5&&(navigator.deviceMemory||4)>4&&!LEAN?2:1):Math.max(1,Math.min(3,cores>>1));
  try{
    const url=URL.createObjectURL(new Blob(['const IN_WORKER=1;'+CORESRC],{type:'text/javascript'}));
    for(let i=0;i<n;i++){
      const w=new Worker(url),o={w,i,know:new Map(),near:0,far:0,at:null};
      w.onmessage=e=>{const r=e.data,j=JOBS.get(r.id);if(!j)return;JOBS.delete(r.id);quiet=0;j.o[j.far?'far':'near']--;if(r.k==='bad'){console.warn('worker',r.why);o.know.clear();w.postMessage({k:'keep',r:-1}); // it starts afresh
        if(j.far){j.far.job=0;j.far.bad=performance.now()+20000;}else{jobEnd(j);if(chunks===DIMCHUNKS[j.d])buildChunkMesh(j.cx,j.cz);}return;}arrived.push([j,r]);};
      w.onerror=e=>{e.preventDefault();poolGone();};
      w.postMessage({k:'hi',tavg:TILEAVG,small:isTouch});POOL.push(o);
    }
  }catch(e){poolGone();}
}
function poolGone(){ // no workers here: the page does it all itself, as before, and sees less far
  for(const o of POOL)o.w.terminate();POOL.length=0;for(const [k,c] of again)dirty.set(k,c);for(const j of [...JOBS.values(),...arrived.map(a=>a[0])]){const c=!j.far&&j.d===DIM&&chunks.get(j.key);if(c&&c.built)dirty.set(j.key,c);}again.clear();JOBS.clear();arrived=[];BUSY.clear();queued.clear();queue=[];
  if(RD>5)RD=5;FAR=0;
}
const BUSY=new Map(); // chunk -> its job
const jobEnd=j=>{if(BUSY.get(j.key)===j)BUSY.delete(j.key);};
function askChunk(o,cx,cz){
  const c=chunks.get(ckey(cx,cz)),know=[],tr=[],toks=[];
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
    const x=cx+a,z=cz+b,k=ckey(x,z),t=tokOf(x,z);if(Math.abs(a)<2&&Math.abs(b)<2)toks.push(t);
    if((o.know.get(k)||'e')===t)continue;
    o.know.set(k,t);const q={cx:x,cz:z};
    if(t[0]==='m'){const m=chunks.get(k);q.b=m.b.slice();tr.push(q.b.buffer);if(m.lightOk&&m.light){q.light=m.light.slice();tr.push(q.light.buffer);}}
    else if(t!=='e'){const e=NET.chunk(DIM,x,z),n=e.size;q.i=new Int32Array(n);q.t=new Int32Array(n);q.at=new Float64Array(n);let i=0;for(const [p,v] of e){q.i[i]=p;q.t[i]=v[0];q.at[i++]=v[1];}}
    know.push(q);
  }
  const j={o,cx,cz,t:performance.now(),d:DIM,key:ckey(cx,cz),toks:toks.join(),made:c?c.made||0:0,need:!c||!c.fseed};
  JOBS.set(++jobN,j);BUSY.set(j.key,j);o.near++;
  o.w.postMessage({k:'c',id:jobN,d:DIM,cx,cz,need:j.need,know},tr);
}
const toks9=(cx,cz)=>{const l=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)l.push(tokOf(cx+a,cz+b));return l.join();};
function takeChunk(j,r){
  lag+=(performance.now()-j.t-lag)*0.15;
  jobEnd(j);if(j.d!==DIM)return;
  const k=j.key,fresh=toks9(j.cx,j.cz)===j.toks;let c=chunks.get(k);
  if(Math.max(Math.abs(j.cx-(Math.floor(P.x)>>4)),Math.abs(j.cz-(Math.floor(P.z)>>4)))>rdNow()+1)return;
  if(c&&(c.made||0)!==j.made)return; // built here in the meantime: that one is newer
  if(!c){
    if(!fresh||!r.b){queueT=9;return;} // somebody built there just now: ask again
    c={cx:j.cx,cz:j.cz,b:r.b,mesh:null,wmesh:null,built:false,modified:false,ev:evTok(DIM,j.cx,j.cz)};
    const e=NET&&NET.chunk(DIM,j.cx,j.cz);if(e)c.edited=[...e.keys()];
    chunks.set(k,c);_lc=null;
  }
  if(fresh){c.light=r.light;c.lightOk=true;}
  seedChunkFluids(c,fresh?r.seeds:undefined);
  showChunk(c,r.S,r.W,r.L,true);
  if(!fresh)again.set(k,c);
}
function updateChunkQueue(){
  const pcx=Math.floor(P.x)>>4, pcz=Math.floor(P.z)>>4,R=rdNow();
  for(let dx=-R;dx<=R;dx++)for(let dz=-R;dz<=R;dz++){
    if(dx*dx+dz*dz>(R+0.5)*(R+0.5))continue;
    const cx=pcx+dx,cz=pcz+dz,k=ckey(cx,cz);
    const c=chunks.get(k);
    if((!c||!c.built)&&!queued.has(k)&&!BUSY.has(k)){queued.add(k);queue.push({cx,cz});}
  }
  queue.sort((a,b)=>((a.cx-pcx)*(a.cx-pcx)+(a.cz-pcz)*(a.cz-pcz))-
                    ((b.cx-pcx)*(b.cx-pcx)+(b.cz-pcz)*(b.cz-pcz)));
  const keep=isTouch?R+3:Math.max(12,R+4);
  chunks.forEach((c,k)=>{
    const d=Math.max(Math.abs(c.cx-pcx),Math.abs(c.cz-pcz));
    if(c.built&&d>R+1)disposeChunkMesh(c);
    if(!c.built&&!c.modified&&d>keep&&!queued.has(k)){
      if(_lc===c)_lc=null;
      chunks.delete(k);
    }
  });
  for(const o of POOL)if(!o.at||o.at[0]!==DIM||Math.max(Math.abs(o.at[1]-pcx),Math.abs(o.at[2]-pcz))>(isTouch?1:4)){ // the worker forgets what we left behind
    o.at=[DIM,pcx,pcz];const r=R+(isTouch?3:6);o.w.postMessage({k:'keep',d:DIM,x:pcx,z:pcz,r});
    if(o.kd!==DIM){o.know.clear();o.kd=DIM;}else for(const k of o.know.keys()){const q=k.split(',');if(Math.max(Math.abs(q[0]-pcx),Math.abs(q[1]-pcz))>r)o.know.delete(k);}
  }
}
const landReady=()=>!queue.length&&!BUSY.size&&!again.size&&!arrived.length; // everything asked for is on the screen
const homeOf=(cx,cz)=>POOL[(((cx>>2)+(cz>>2)*2)%POOL.length+POOL.length)%POOL.length]; // neighbours go to the same worker, it knows the land there
function processQueue(){
  const pcx=Math.floor(P.x)>>4, pcz=Math.floor(P.z)>>4;
  const t0=performance.now();
  if(!POOL.length){
    while(queue.length&&performance.now()-t0<12){
      const j=queue.shift();
      queued.delete(ckey(j.cx,j.cz));
      if(Math.max(Math.abs(j.cx-pcx),Math.abs(j.cz-pcz))>rdNow()+1)continue;
      buildChunkMesh(j.cx,j.cz);
    }
    return;
  }
  while(arrived.length&&performance.now()-t0<4){const [j,r]=arrived.shift();if(j.far)takeFar(j,r);else takeChunk(j,r);}
  if(POOL.some(o=>o.kd!==DIM))updateChunkQueue();
  for(const [k,c] of again){ // changed chunks first
    if(chunks.get(k)!==c||!c.built){again.delete(k);continue;}
    if(BUSY.has(k))continue;
    const o=homeOf(c.cx,c.cz);if(o.near>3)continue;
    again.delete(k);askChunk(o,c.cx,c.cz);
  }
  for(let i=0;i<queue.length&&i<60;i++){
    const j=queue[i],k=ckey(j.cx,j.cz),d=Math.max(Math.abs(j.cx-pcx),Math.abs(j.cz-pcz)),c=chunks.get(k);
    const gone=d>rdNow()+1||(c&&c.built)||BUSY.has(k);let o=gone?null:homeOf(j.cx,j.cz);
    if(!gone&&d>1&&o.near>1)continue;
    queue.splice(i--,1);queued.delete(k);if(!gone)askChunk(o,j.cx,j.cz);
  }
  helpOut(pcx,pcz,t0);
}
function helpOut(pcx,pcz,t0){ // a busy computer gives workers little time: then the page builds as well, nearest first
  let old=null,wait=0;for(const j of BUSY.values()){const w=t0-j.t;if(w>wait){wait=w;old=j;}}
  if(!old){quiet=0;return;}
  if((quiet+=1/Math.max(5,fps))>40){console.warn('workers do not answer');poolGone();return;}
  if((lag>350||wait>900)&&performance.now()-t0<8){
    let best=null,bd=4.5; // only what is near: the rest can wait for the workers, a smooth picture cannot
for(const j of BUSY.values()){const c=chunks.get(j.key),d=Math.hypot(j.cx-pcx,j.cz-pcz);if(j.d===DIM&&(!c||!c.built)&&t0-j.t>200&&d<bd){bd=d;best=j;}}
    const q=queue.length&&queue[0];if(q&&Math.hypot(q.cx-pcx,q.cz-pcz)<bd){queue.shift();queued.delete(ckey(q.cx,q.cz));best=q;}
    if(!best)return;
    const c=chunks.get(ckey(best.cx,best.cz));if(!c||!c.built)buildChunkMesh(best.cx,best.cz);
  }
}

// --- far land -----------------------------------------------------------------
// Beyond the chunks the hills go on as simple steps of 4, 8 and 16 blocks. FARMASK says which chunks are drawn for real; far land leaves those out.
const FARMASK=new Uint8Array(128*128),farMaskTex=new THREE.DataTexture(FARMASK,128,128,THREE.LuminanceFormat,THREE.UnsignedByteType);
farMaskTex.magFilter=farMaskTex.minFilter=THREE.NearestFilter;farMaskTex.wrapS=farMaskTex.wrapT=THREE.RepeatWrapping;farMaskTex.generateMipmaps=false;farMaskTex.unpackAlignment=1;farMaskTex.needsUpdate=true;
const farHole=(c,on)=>{if(DIMCHUNKS[0].get(ckey(c.cx,c.cz))!==c)return;FARMASK[(c.cx&127)+(c.cz&127)*128]=on?255:0;farMaskTex.needsUpdate=true;};
const FARU={uAmb:AMB,uMin:MINL,uMask:{value:farMaskTex},uFog:{value:new THREE.Color()},uNear:{value:1},uFar:{value:2}};
const matFar=new THREE.RawShaderMaterial({uniforms:FARU,vertexShader:`precision highp float;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D uMask;attribute vec4 position;attribute vec4 color;varying vec3 vC;varying float vD;
void main(){
  vec2 c=modelMatrix[3].xz/16.0+vec2(mod(position.w,8.0),floor(position.w/8.0));
  if(texture2D(uMask,(mod(c,128.0)+0.5)/128.0).r>0.5){gl_Position=vec4(2.0,2.0,2.0,1.0);vC=vec3(0.0);vD=0.0;return;}
  vec4 m=viewMatrix*modelMatrix*vec4(position.xyz*0.125,1.0);vC=color.rgb;vD=-m.z;gl_Position=projectionMatrix*m;
}`,fragmentShader:`precision highp float;
uniform float uAmb,uMin,uNear,uFar;uniform vec3 uFog;varying vec3 vC;varying float vD;
void main(){gl_FragColor=vec4(mix(vC*max(uAmb,uMin),uFog,smoothstep(uNear,uFar,vD)),1.0);}`});
const farG=new THREE.Group();scene.add(farG);
const FT=new Map();let farT=0,viewR=64,farWant=[]; // squares of far land; how far everything is complete
const farStale=(cx,cz)=>{const q=FT.get((cx>>3)+','+(cz>>3));if(q)q.old=true;};
const farDist=(tx,tz)=>Math.hypot(Math.max(0,tx*FARN-P.x,P.x-(tx+1)*FARN),Math.max(0,tz*FARN-P.z,P.z-(tz+1)*FARN));
const farDrop=(k,q)=>{if(q.mesh){farG.remove(q.mesh);q.mesh.geometry.dispose();}q.dead=true;FT.delete(k);};
function askFar(o,q){
  const tops=[];for(let a=0;a<8;a++)for(let b=0;b<8;b++){const l=NET&&mapTops(q.tx*8+a,q.tz*8+b);if(l)for(const [i,[y,t]] of l)tops.push(a*16+(i&15)+(b*16+(i>>4))*FARN,y,t);}
  JOBS.set(++jobN,{o,far:q,s:q.want});o.far++;q.job=jobN;q.old=false;q.at=performance.now();o.w.postMessage({k:'f',id:jobN,tx:q.tx,tz:q.tz,s:q.want,tops});
}
function takeFar(j,r){
  const q=j.far;q.job=0;if(q.dead)return;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(r.pos,4));g.setAttribute('color',new THREE.BufferAttribute(r.col,4,true));g.setIndex(new THREE.BufferAttribute(r.idx,1));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(FARN/2,(r.lo+r.hi)/2,FARN/2),Math.hypot(FARN*0.71,(r.hi-r.lo)/2));
  sent(g);if(q.mesh){farG.remove(q.mesh);q.mesh.geometry.dispose();}
  q.mesh=new THREE.Mesh(g,matFar);q.mesh.position.set(q.tx*FARN,0,q.tz*FARN);q.mesh.matrixAutoUpdate=false;q.mesh.updateMatrix();farG.add(q.mesh);q.s=j.s;
}
function updateFar(dt){
  farT-=dt;
  if(farT<=0){
    farT=0.35;farWant=[];const on=FAR&&DIM===0&&POOL.length,R=Math.ceil(FAR/FARN)+1,X=Math.floor(P.x/FARN),Z=Math.floor(P.z/FARN);
    let cover=RD*16;for(let a=-rdNow();a<=rdNow();a++)for(let b=-rdNow();b<=rdNow();b++){if(a*a+b*b>(RD+0.5)*(RD+0.5))continue;const c=chunks.get(ckey((Math.floor(P.x)>>4)+a,(Math.floor(P.z)>>4)+b));if(!c||!c.built)cover=Math.min(cover,Math.hypot(a,b)*16-12);}
    if(on){
      let all=FAR;
      for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){
        const tx=X+a,tz=Z+b,d=farDist(tx,tz);if(d>FAR)continue;
        const k=tx+','+tz;let q=FT.get(k);if(!q)FT.set(k,q={tx,tz,s:0,job:0});
        const e=isTouch?0.6:1,h=q.s&&q.s<=4?40:0,h2=q.s&&q.s<=8?60:0;q.want=d<(280+h)*e?4:d<(700+h2)*e?8:16;q.d=d;
        if(!q.mesh&&!q.bad)all=Math.min(all,d);
        if(!q.job&&!(q.bad>performance.now())&&(q.s!==q.want||(q.old&&performance.now()-q.at>8000)))farWant.push(q);
      }
      farWant.sort((a,b)=>(a.mesh?1:0)-(b.mesh?1:0)||a.d-b.d);cover=Math.max(cover,all);
    }
    if(DIM===0)for(const [k,q] of FT)if(!FAR||farDist(q.tx,q.tz)>FAR+FARN)farDrop(k,q);
    updateFar.to=Math.max(40,cover);
  }
  const to=updateFar.to||64;viewR+=(to-viewR)*Math.min(1,dt*(to<viewR?4:1.6)); // the mist opens as the land arrives
  for(const o of POOL)while(farWant.length&&o.far<1&&(o.i===0||POOL.length>1&&!queue.length||o.near<1)){const q=farWant.shift();if(!q.dead&&!q.job)askFar(o,q);}
}
function farSky(ef){
  farG.visible=DIM===0&&FAR>0&&!ef&&scene.fog.far>RD*12;
  FARU.uFog.value.copy(scene.fog.color);FARU.uNear.value=scene.fog.near;FARU.uFar.value=scene.fog.far;
}

// --- sky: sun, moon, clouds --------------------------------------------------
const sun=new THREE.Mesh(new THREE.SphereGeometry(16,12,12),
  new THREE.MeshBasicMaterial({color:0xffe08a,fog:false}));
const moon=new THREE.Mesh(new THREE.SphereGeometry(11,10,10),
  new THREE.MeshBasicMaterial({color:0xd8dee8,fog:false}));
for(const m of [sun,moon]){m.material.depthTest=m.material.depthWrite=false;m.renderOrder=-9;scene.add(m);} // behind the farthest hills
const cloudMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.7});
const cloudGeo=new THREE.BoxGeometry(1,1,1);
const clouds=new THREE.Group();
const CLR=900; // clouds reach this far
for(let i=0;i<90;i++){
  const m=new THREE.Mesh(cloudGeo,cloudMat),k=1+Math.random()*1.6;
  m.scale.set((14+Math.random()*22)*k,2.4,(10+Math.random()*14)*k);
  m.position.set((Math.random()-0.5)*2*CLR,WH+8+Math.random()*14,(Math.random()-0.5)*2*CLR);
  clouds.add(m);
}
scene.add(clouds);

// --- block highlight ---------------------------------------------------------
const hl=new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002,1.002,1.002)),
  new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:0.55}));
hl.visible=false;scene.add(hl);

// --- average tile colors (for particles) --------------------------------------
const atlasCtx=atlasCv.getContext('2d');
const TILECOL=[];
for(let i=0;i<1024;i++){
  const d=atlasCtx.getImageData((i&7)*16,(i>>3)*16,16,16).data;
  let r=0,g=0,b=0,c=0;
  for(let p=0;p<d.length;p+=4){
    if(d[p+3]>60){r+=d[p];g+=d[p+1];b+=d[p+2];c++;}
  }
  c=c||1;TILECOL.push([r/c/255,g/c/255,b/c/255]);
}

// --- break particles ------------------------------------------------------------
const PMAX=240;
const pPos=new Float32Array(PMAX*3),pCol=new Float32Array(PMAX*3);
const pDat=[];
for(let i=0;i<PMAX;i++){pDat.push({life:0,vx:0,vy:0,vz:0});pPos[i*3+1]=-999;}
const pGeo=new THREE.BufferGeometry();
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const pPoints=new THREE.Points(pGeo,
  new THREE.PointsMaterial({size:0.13,vertexColors:true}));
pPoints.frustumCulled=false;
scene.add(pPoints);
let pNext=0;
function blockParticles(x,y,z,t){
  const col=TILECOL[texOf(t,0)];
  const li=Math.max(AMB.value,0.35);
  for(let k=0;k<14;k++){
    const i=pNext;pNext=(pNext+1)%PMAX;
    const d=pDat[i];
    d.life=0.45+Math.random()*0.4;d.slow=0;
    d.vx=(Math.random()-0.5)*4.5;
    d.vy=Math.random()*4+1.5;
    d.vz=(Math.random()-0.5)*4.5;
    pPos[i*3]=x+0.2+Math.random()*0.6;
    pPos[i*3+1]=y+0.2+Math.random()*0.6;
    pPos[i*3+2]=z+0.2+Math.random()*0.6;
    const j=0.85+Math.random()*0.3;
    pCol[i*3]=col[0]*j*li;pCol[i*3+1]=col[1]*j*li;pCol[i*3+2]=col[2]*j*li;
  }
  pGeo.attributes.color.needsUpdate=true;
}
function updateParticles(dt){
  let any=false;
  for(let i=0;i<PMAX;i++){
    const d=pDat[i];
    if(d.life<=0)continue;
    any=true;
    d.life-=dt;
    if(d.life<=0){pPos[i*3+1]=-999;continue;}
    if(!d.slow)d.vy-=18*dt;
    const nx=pPos[i*3]+d.vx*dt,ny=pPos[i*3+1]+d.vy*dt,nz=pPos[i*3+2]+d.vz*dt;
    if(isSolid(getBlock(Math.floor(nx),Math.floor(ny),Math.floor(nz)))){
      d.life=Math.min(d.life,0.12);
    }else{
      pPos[i*3]=nx;pPos[i*3+1]=ny;pPos[i*3+2]=nz;
    }
  }
  if(any)pGeo.attributes.position.needsUpdate=true;
}

// --- stars ------------------------------------------------------------------------
const starGeo=new THREE.BufferGeometry();
{
  const sp=new Float32Array(420*3);
  for(let i=0;i<420;i++){
    const u2=Math.random()*2-1,th2=Math.random()*Math.PI*2;
    const r2=Math.sqrt(Math.max(0,1-u2*u2));
    sp[i*3]=r2*Math.cos(th2)*600;
    sp[i*3+1]=u2*600;
    sp[i*3+2]=r2*Math.sin(th2)*600;
  }
  starGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));
}
const starMat=new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false});
starMat.depthTest=false;starMat.transparent=false;starMat.blending=THREE.CustomBlending;starMat.blendSrc=THREE.SrcAlphaFactor;starMat.blendDst=THREE.OneMinusSrcAlphaFactor;starMat.depthWrite=false; // drawn before the land, so hills hide them
const stars=new THREE.Points(starGeo,starMat);stars.renderOrder=-10;
stars.frustumCulled=false;
scene.add(stars);

// --- block geometry builder (hand item, crack overlay) -----------------------------
function buildBlockGeo(t,forceTile){
  const p=[],col=[],u=[],idx=[];
  function uvRect(ti){
    const tc=ti&7,tr=ti>>3;
    return [tc*0.125+UVPAD,(tc+1)*0.125-UVPAD,1-(tr+1)*ROWV+UVPADV,1-tr*ROWV-UVPADV];
  }
  function quad(C,r,shade,ord){
    const base=p.length/3;
    for(let i=0;i<4;i++){
      const j=ord?ord[i]:i;
      const cr=C[j],uv=UVC[j];
      p.push(cr[0],cr[1],cr[2]);
      u.push(uv[0]?r[1]:r[0],uv[1]?r[3]:r[2]);
      col.push(shade,shade,shade);
    }
    idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  if(forceTile===undefined&&FLAT(t)){ // a flat picture, one pixel thick
    const ti=texOf(t,0),r=uvRect(ti),px=atlasCtx.getImageData((ti&7)*16,(ti>>3)*16,16,16).data,h=1/32;
    const on=(x,y)=>x>=0&&y>=0&&x<16&&y<16&&px[(x+y*16)*4+3]>127;
    quad([[-0.5,-0.5,h],[0.5,-0.5,h],[0.5,0.5,h],[-0.5,0.5,h]],r,0.95);
    quad([[-0.5,-0.5,-h],[0.5,-0.5,-h],[0.5,0.5,-h],[-0.5,0.5,-h]],r,0.8,[1,0,3,2]);
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      if(!on(x,y))continue;
      const x0=x/16-0.5,x1=x0+1/16,y1=0.5-y/16,y0=y1-1/16,u0=((ti&7)*16+x+0.5)/128,v0=1-((ti>>3)*16+y+0.5)/2048,c=[u0,u0,v0,v0];
      if(!on(x+1,y))quad([[x1,y0,h],[x1,y0,-h],[x1,y1,-h],[x1,y1,h]],c,0.7);
      if(!on(x-1,y))quad([[x0,y0,-h],[x0,y0,h],[x0,y1,h],[x0,y1,-h]],c,0.7);
      if(!on(x,y-1))quad([[x0,y1,h],[x1,y1,h],[x1,y1,-h],[x0,y1,-h]],c,1);
      if(!on(x,y+1))quad([[x0,y0,-h],[x1,y0,-h],[x1,y0,h],[x0,y0,h]],c,0.55);
    }
  }else if(forceTile===undefined&&(SHP[t]||t===FENCE)){
    const S={p:[],c:[],u:[],i:[]},bs=t===FENCE?[[0,0,0.38,0.24,1,0.62],[0.76,0,0.38,1,1,0.62],[0,0.75,0.44,1,0.93,0.56],[0,0.37,0.44,1,0.55,0.56]]:SHP[t];
    for(const b of bs)for(let f=0;f<6;f++)boxFace(S,b,f,b[6]||texOf(t,f),-0.5,-0.5,-0.5,FACES[f].sh);
    p.push(...S.p);col.push(...S.c);u.push(...S.u);idx.push(...S.i);
  }else{
    for(let f=0;f<6;f++){
      const F=FACES[f];
      const r=uvRect(forceTile!==undefined?forceTile:texOf(t,f));
      const C=F.c.map(cr=>[cr[0]-0.5,cr[1]-0.5,cr[2]-0.5]);
      quad(C,r,F.sh);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  g.setIndex(idx);
  return g;
}

// --- first-person hand ---------------------------------------------------------------
const handScene=new THREE.Scene();
const handCam=new THREE.PerspectiveCamera(58,window.innerWidth/window.innerHeight,0.01,10);
const handMat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,alphaTest:0.5});
const handGroup=new THREE.Group();
handGroup.position.set(0.66,-0.62,-1.1);
handGroup.rotation.set(0.10,-0.5,0);
handScene.add(handGroup);
let handMesh=null,swingT=0,shieldHit=0,shieldPos=0;
const shieldMesh=(()=>{const g=new THREE.Group();for(let i=0;i<4;i++)g.add(new THREE.Mesh(new THREE.BoxGeometry(0.156,i%3?0.98:0.86,0.05),new THREE.MeshBasicMaterial({color:i%2?0x8a5f34:0x9c6e3e})));
  g.children.forEach((m,i)=>m.position.set((i-1.5)*0.155,i%3?0:0.04,0));const b=(w,h,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.07),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);};
  b(0.68,0.05,0,0.48,0,0x9a9aa2);b(0.05,0.9,-0.32,0.03,0,0x9a9aa2);b(0.05,0.9,0.32,0.03,0,0x9a9aa2);b(0.4,0.05,0,-0.49,0,0x9a9aa2);b(0.17,0.17,0,0.02,-0.03,0x8e8e98);b(0.17,0.17,0,0.02,0.03,0x8e8e98);
  g.traverse(o=>{if(o.isMesh)o.userData.c=o.material.color.clone();});g.visible=false;handScene.add(g);return g;})();
function updateShield(dt){ // in the left hand
  const on=hasShield();touchUi();
  shieldMesh.visible=on;if(!on)return;
  shieldPos+=((shieldUp()?1:0)-shieldPos)*Math.min(1,dt*14);shieldHit=Math.max(0,shieldHit-dt*5);const q=shieldPos;
  shieldMesh.position.set(-0.9+q*0.42+Math.sin(bobPhase)*0.02,-0.86+q*0.34+Math.sin(bobPhase*2)*0.015,-1.15+q*0.1+shieldHit*0.14);
  shieldMesh.rotation.set(0.1-q*0.05,0.75-q*0.6,0.12-q*0.12);
}
let gunSpear=null;
function gunMesh(){ // a spear gun: a tube, rubber bands, a grip, and the spear while it is loaded
  const g=new THREE.Group(),b=(...a)=>{const m=mbox(...a);g.add(m);return m;};
  b(0.1,0.1,1.15,0x2b333c,0,0,-0.1);b(0.13,0.05,0.9,0x48545f,0,0.05,-0.16);b(0.17,0.13,0.1,0x1a1f25,0,0.01,-0.66);b(0.1,0.3,0.12,0x1a1f25,0,-0.17,0.3);b(0.04,0.1,0.14,0x8d99a6,0,-0.09,0.18);b(0.12,0.16,0.26,0x1a1f25,0,-0.01,0.52);
  for(const s of [-1,1]){const r=b(0.035,0.035,0.62,0xe08a2c,s*0.07,0.07,-0.36);r.rotation.y=s*-0.05;}b(0.1,0.1,0.14,0xd8dde2,0.09,-0.02,-0.1);
  gunSpear=new THREE.Group();gunSpear.add(mbox(0.035,0.035,1.3,0xc4ced6,0,0.1,-0.4),mbox(0.08,0.04,0.12,0x8d99a6,0,0.1,-1.0),mbox(0.04,0.04,0.1,0xffffff,0,0.1,-1.1));g.add(gunSpear);return g;
}
function updateHandMesh(){
  if(handMesh){handGroup.remove(handMesh);handMesh.traverse(o=>o.geometry&&o.geometry.dispose());}
  const t=handShown=heldT();
  if(!t){ // bare arm
    handMesh=mbox(0.24,0.24,0.95,lookVal(myLook,0),0,0,0);handMesh.add(mbox(0.27,0.27,0.42,lookVal(myLook,3),0,0,0.3));handMesh.position.set(0.08,-0.08,0.25);handMesh.rotation.set(0.35,0.28,0);
  }else if(t===SPEARG){handMesh=gunMesh();handMesh.position.set(-0.12,0.2,-0.1);handMesh.rotation.set(-0.06,0.44,0);
  }else{
    handMesh=new THREE.Mesh(buildBlockGeo(t),handMat);
    if(FLAT(t)){handMesh.scale.setScalar(0.82);handMesh.position.set(-0.05,0.13,0.05);handMesh.rotation.set(0.1,TOOL[t]||t===BOW||t===XBOW||t===SPEARG||t===STICK||t===BONE||t===ROD||t===TRIDENT?-1.05:-0.35,TOOL[t]||t===STICK||t===BONE||t===ROD||t===TRIDENT?0.32:0);}
    else handMesh.scale.setScalar(0.55);
  }
  handGroup.add(handMesh);
}
function swing(){swingT=1;swingN++;}
function updateHand(dt){
  updateShield(dt);
  swingT=Math.max(0,swingT-dt*4.5);
  const arc=swingT>0?Math.sin((1-swingT)*Math.PI):0;
  handGroup.position.set(
    0.66+Math.sin(bobPhase)*0.028,
    -0.62+Math.sin(bobPhase*2)*0.02-arc*0.28,
    -1.1-arc*0.12);
  handGroup.rotation.set(0.10-arc*1.0,-0.5,-arc*0.2);
  if(eatT>0){handGroup.position.x-=0.42;handGroup.position.y+=0.16+Math.sin(eatT*28)*0.045;handGroup.position.z+=0.12;}
  if(handMesh)handMesh.visible=!(PROJ.length&&heldT()===TRIDENT&&triOut());
  if(handShown===SPEARG&&gunSpear)gunSpear.visible=gunT<=0&&!triOut();
  if(bowT<=0&&xbUp()){handGroup.position.x-=0.16;handGroup.position.y+=0.08;}
  if(bowT>0){handGroup.position.x-=0.3;handGroup.position.y+=0.14;handGroup.position.z+=bowT*0.22;handGroup.rotation.y+=0.35;}
}

// --- mining crack overlay ---------------------------------------------------------------
const crackMat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
const crackGeos=[48,49,50,51].map(ti=>buildBlockGeo(STONE,ti));
const crackMesh=new THREE.Mesh(crackGeos[0],crackMat);
crackMesh.scale.setScalar(1.004);
crackMesh.visible=false;
crackMesh.renderOrder=1;
scene.add(crackMesh);

// --- animated water & lava tiles ---------------------------------------------------------
let fluidT=0,fluidAcc=0,fluidT2=0;
// Only the four small moving pictures go to the graphics card, not the whole sheet with every block: that was a hitch five times a second.
const fluidPx=[14,24,60,63].map(i=>({i,d:new Uint8Array(1024)}));
function redrawFluids(){
  fluidT++;
  const [water,lava,portal,end]=fluidPx.map(p=>p.d);
  const put=(d,x,y,r,g,b,n)=>{const o=(y*16+x)*4;d[o]=Math.max(0,Math.min(255,r+n));d[o+1]=Math.max(0,Math.min(255,g+n));d[o+2]=Math.max(0,Math.min(255,b+n));d[o+3]=255;};
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    let w=Math.sin((y+fluidT*0.9)*0.8+x*0.5)*10+Math.sin((x-fluidT*0.6)*0.7)*6;
    put(water,x,y,46+w*0.4,98+w,196+w,(Math.random()*2-1)*5);
    w=Math.sin(x*0.7+fluidT*0.55)+Math.sin(y*0.9-fluidT*0.4)+Math.sin((x+y)*0.5+fluidT*0.3);
    const n=(Math.random()*2-1)*8;
    if(w>1.6)put(lava,x,y,255,232,96,n);else if(w>0.4)put(lava,x,y,250,168,36,n);else if(w<-1.7)put(lava,x,y,150,44,10,n);else put(lava,x,y,218,92,18,n);
    w=Math.sin(x*0.8+fluidT*0.4)+Math.sin(y*0.9-fluidT*0.3)+Math.sin((x+y)*0.4+fluidT*0.5);
    if(w>0.9)put(portal,x,y,210,120,240,(Math.random()*2-1)*12);else put(portal,x,y,110,26,168,(Math.random()*2-1)*12);
    if(((x*7+y*13+fluidT)%23)===0||((x*11+y*5-fluidT)%31)===0)put(end,x,y,190,230,200,0);else put(end,x,y,8,8,16,(Math.random()*2-1)*5);
  }
  const gt=renderer.properties.get(tex).__webglTexture;if(!gt)return; // not on the card yet
  const gl=renderer.getContext();renderer.state.activeTexture(gl.TEXTURE0);renderer.state.bindTexture(gl.TEXTURE_2D,gt);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
  for(const p of fluidPx)gl.texSubImage2D(gl.TEXTURE_2D,0,(p.i&7)*16,atlasCv.height-(p.i>>3)*16-16,16,16,gl.RGBA,gl.UNSIGNED_BYTE,p.d);
}

// --- player ------------------------------------------------------------------
const PW=0.3,PH=1.8,EYE=1.62,SWH=0.6,SWE=0.42; // standing and swimming: how high the body is, and the eyes

const P={x:0,y:40,z:0,vx:0,vy:0,vz:0,onGround:false,fly:false,h:PH,eye:EYE,swim:false};
let yaw=0,pitch=-0.12,spawnPt={x:0.5,y:40,z:0.5};
let inWater=false,stepDist=0,wasInWater=false;
let bobPhase=0,fovTarget=72,curFov=72;
function setFov(){
  if(Math.abs(curFov-camera.fov)>0.05){camera.fov=curFov;camera.updateProjectionMatrix();}
}

function riverSegCount(){
  let n=0; for(const a of rivSegTiles.values())n+=a.length; return n;
}
function findLakeSpawn(){ // on the shore of the lake where everyone starts, looking across it at the glacier
  ensureRivers(START.x,START.z);let lk=null,bd=1e9;for(const l of LAKES){const d=Math.hypot(l.px-START.x,l.pz-START.z);if(d<bd){bd=d;lk=l;}}
  if(!lk)return null;
  const g=lk.toe||{x:lk.m.x,z:lk.m.z},A=Math.atan2(lk.pz-g.z,lk.px-g.x);
  for(let i=0;i<48;i++){
    const ang=A+(i&1?1:-1)*(i>>1)*0.13,rr=lakeRadius(lk,Math.cos(ang),Math.sin(ang))+4,x=Math.round(lk.px+Math.cos(ang)*rr),z=Math.round(lk.pz+Math.sin(ang)*rr),h=heightAt(x,z),r=riverInfo(x,z);
    if(h>lk.lvl&&h<lk.lvl+6&&r&&r.ed>2&&!r.gt)return {x:x+0.5,y:h+1.02,z:z+0.5,look:Math.atan2(-(g.x-x),-(g.z-z))};
  }
  return {x:lk.px+0.5,y:lk.lvl+1.4,z:lk.pz+0.5,look:0};
}
function findSpawn(){
  {const h=heightAt(PORT.x,PORT.z);if(h>=SEA&&h<SEA+12)return {x:PORT.x+0.5,y:h+1.02,z:PORT.z+0.5,look:-Math.PI/2+0.12};} // on the beach, looking along the pier at the submarine
  const ls=findLakeSpawn();
  if(ls)return ls;
  for(let r=0;r<40;r++){
    const steps=Math.max(1,r*8);
    for(let i=0;i<steps;i++){
      const a=(i/steps)*Math.PI*2;
      const x=Math.round(Math.cos(a)*r*2),z=Math.round(Math.sin(a)*r*2);
      const h=heightAt(x,z);
      if(h>SEA+1&&h<ROCKLINE-6)return{x:x+0.5,y:h+1.02,z:z+0.5};
    }
  }
  return{x:0.5,y:heightAt(0,0)+1.02,z:0.5};
}
function respawn(){
  P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;
  P.vx=P.vy=P.vz=0;
  if(spawnPt.look!==undefined){yaw=spawnPt.look;pitch=-0.08;}
}

function standUp(){ // from lying in the water to standing, wherever there is room; false: there is none
  if(!P.swim)return true;
  for(let k=1.2;k>-0.01;k-=0.1)if(!bodyHits(P.x,P.y-k,P.z,PW,PH)){P.y-=k;P.lift=(P.lift||0)+1.2-k;P.swim=false;P.h=PH;P.eye=EYE;return true;}
  return false;
}
function lieDown(){if(P.swim)return;P.y+=EYE-SWE;P.swim=true;P.h=SWH;P.eye=SWE;P.swimT=0.3;}
const standNow=()=>{if(P.swim){P.swim=false;P.h=PH;P.eye=EYE;}}; // seated, dead or somewhere else: no need for room
function updatePlayer(dt){
  if(P.swim&&(mount||pass||riding||dead||modHook('aboard')))standNow();
  if(modHook('walk',dt))return;
  if(mount&&rideHorse(dt))return;if(pass&&ridePass(dt))return;
  if(riding)return; // seated in the kayak: it drives us; camera set in updateKayaks
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const rx=Math.cos(yaw),rz=-Math.sin(yaw);
  let mx=0,mz=0;
  if(!invOpen){
    if(keys.KeyW)mz+=1; if(keys.KeyS)mz-=1;
    if(keys.KeyD)mx+=1; if(keys.KeyA)mx-=1;
    mx+=joyX;mz-=joyY;
  }
  const ml=Math.hypot(mx,mz);
  if(ml>1){mx/=ml;mz/=ml;}

  if(spec){P.fly=true;P.y=Math.max(-8,Math.min(WH+80,P.y));}
  const wx=Math.floor(P.x),wzz=Math.floor(P.z);
  const fb1=getBlock(wx,Math.floor(P.y+(P.swim?0.25:0.4)),wzz);
  const fb2=getBlock(wx,Math.floor(P.y+(P.swim?0.5:1.2)),wzz);
  inWater=!spec&&(isFluid(fb1)||isFluid(fb2));

  if(!keys.KeyW&&!joyRun)sprintLatch=false;
  const shift=keys.ShiftLeft||keys.ShiftRight,sneak=sneaking();
  const sprint=(shift||sprintLatch)&&!P.fly&&!inWater&&!sneak&&(food>6||!survival)&&(mx||mz);
  P.down=sneak;const fb0=getBlock(wx,Math.floor(P.y+0.05),wzz),inScaf=fb1===SCAF||fb0===SCAF,onLad=!P.fly&&(isLadder(fb1)||isLadder(fb0)||inScaf);
  let sp=spec?specV:P.fly?14:(sprint?6.8:4.3);
  if(inWater&&!P.fly)sp*=0.55;
  if(sneak||eatT>0||bowT>0)sp*=sneak?0.3:0.4;
  const web=!P.fly&&(fb1===WEB||fb2===WEB||getBlock(wx,Math.floor(P.y+0.05),wzz)===WEB);
  // under water one swims lying flat, where one looks; Shift or W twice: faster. Between low rocks one stays down
  if(P.swim){if(mz>0.3&&inWater)P.swimT=0.3;else P.swimT-=dt;if(P.fly||web||P.swimT<=0)standUp();}
  else if(mz>0.3&&!P.fly&&!web&&!onLad&&!dead&&!P.rip&&isWaterAny(getBlock(wx,Math.floor(P.y+P.eye),wzz))&&getBlock(wx,Math.floor(P.y+P.eye+0.25),wzz)!==AIR)lieDown();
  const swimming=P.swim&&inWater,fast=swimming&&(shift||sprintLatch)&&(food>6||!survival);
  if(P.swim)sp=swimming?(fast?5.8:3.9)*(besideDolphin(dt)?1.45:1)*(1+0.2*fxL(4))*(eatT>0||bowT>0?0.5:1):1.3;
  if(web)sp*=0.2;else if(!P.fly&&fb1>=BUSH+1&&fb1<BUSH+4)sp*=0.45;
  if(!P.fly){sp*=1+0.2*fxL(4);if(P.onGround&&getBlock(wx,Math.floor(P.y-0.1),wzz)===SOUL)sp*=0.5;}
  const tx=(fx*mz+rx*mx)*sp, tz=(fz*mz+rz*mx)*sp;
  const k=P.fly?8:(P.onGround?16:5);
  const bl=1-Math.exp(-k*dt);
  P.vx0=P.vx;P.vz0=P.vz; // gliding steers by looking, not by walking
  if(swimming){const c=Math.cos(pitch);P.vx+=((fx*mz*c+rx*mx*0.6)*sp-P.vx)*bl;P.vz+=((fz*mz*c+rz*mx*0.6)*sp-P.vz)*bl;}
  else{P.vx+=(tx-P.vx)*bl;P.vz+=(tz-P.vz)*bl;}
  if(inWater&&!P.fly){
    const fv=currentAt(wx,Math.floor(P.y+0.4),wzz)||currentAt(wx,Math.floor(P.y+1.2),wzz);
    if(fv){const fpk=P.onGround?26:16;P.vx+=fv[0]*fpk*dt;P.vz+=fv[1]*fpk*dt;}
  }

  const jump=tapSpace||(keys.Space&&!P.jumpWas);P.jumpWas=!!keys.Space;tapSpace=false;
  if(P.glide){
    if(P.onGround||inWater||P.fly||onLad||P.lev>0||!wingsOk())P.glide=false;
  }else if(jump&&!P.onGround&&!inWater&&!P.fly&&!onLad&&!(P.lev>0)&&P.vy<6&&wingsOk()){P.glide=true;P.gt=0;SND.noise({f:500,q:0.6,dur:0.35,vol:0.22,sweep:2});goalDone('wings');}
  let half=0;
  if(P.glide){
    P.gt+=dt;P.boost=Math.max(0,(P.boost||0)-dt);
    const v={x:P.vx0/20,y:P.vy/20,z:P.vz0/20};
    for(;P.gt>=0.05;P.gt-=0.05)glideTick(v,yaw,pitch,P.boost>0);
    P.vx=v.x*20;P.vy=v.y*20;P.vz=v.z*20;
    P.wingT=(P.wingT||0)+dt;if(P.wingT>1){P.wingT=0;const s=ARMOR[1];if(survival&&s.d<ARMR[ELYTRA].max-1&&++s.d===ARMR[ELYTRA].max-1)toast('Your wings are worn out. Mend them with 2 leather');}
    P.windT=(P.windT||0)-dt;const sp=Math.hypot(P.vx,P.vy,P.vz);if(P.windT<=0){P.windT=0.22;SND.noise({f:300+sp*22,q:0.5,dur:0.4,vol:Math.min(0.3,sp*0.008)});}
    if(P.boost>0&&Math.random()<0.5)blockParticles(P.x-0.5,P.y,P.z-0.5,GLOWSTONE);
  }else if(P.lev>0&&!P.fly){
    P.lev-=dt;P.vy+=(1.8-P.vy)*(1-Math.exp(-6*dt));
  }else if(P.fly){
    const up=spec?specV*0.86:12,ty=(keys.Space?up:0)+(shift?-up:0);
    P.vy+=(ty-P.vy)*(1-Math.exp(-10*dt));
  }else if(swimming){
    const y=P.y+0.5,top=!isWaterAny(getBlock(wx,Math.floor(y+0.12),wzz)); // at the surface: a little leap, if one is fast enough
    if(top)P.vy-=15*dt;else P.vy+=(Math.sin(pitch)*mz*sp+(keys.Space?2.6:0)-(keys.KeyC?2.6:0)-P.vy)*(1-Math.exp(-5*dt));
    P.strokeT=(P.strokeT||0)-dt*(fast?1.5:1);if(P.strokeT<=0){P.strokeT=1.1;SND.noise({dry:true,f:420+Math.random()*120,q:0.6,dur:0.7,vol:fast?0.13:0.08,type:'lowpass',atk:0.14,sweep:0.5});if(top)splashSound(0.08);}
  }else if(inWater){
    const ty=keys.Space?3.4:-1.8;
    P.vy+=(ty-P.vy)*(1-Math.exp(-4*dt));
  }else{
    if(keys.Space&&P.onGround){P.vy=8.2+1.8*fxL(12);P.onGround=false;tire(sprint?0.2:0.05);}
    P.vy-=24*dt;half=12*dt; // moving with the mean speed of this frame: jumps are equally high at every frame rate
    if(P.vy<-50){P.vy=-50;half=0;}
  }
  if(P.rip){const r=P.rip;r.t-=dt;P.vx=r.x*r.v;P.vy=r.y*r.v;P.vz=r.z*r.v;half=0;if(r.t<=0||dead||(P.hitWall&&r.t<0.3))P.rip=null;}
  if(web||onLad)half=0;
  if(web){P.glide=false;P.vy=Math.max(-1.3,Math.min(3,P.vy));}
  if(onLad&&!inWater){ // climb by walking against it or with Space, C holds on
    if(P.vy<-2.6)P.vy=-2.6;
    if(keys.Space||(P.hitWall&&mz>0))P.vy=2.6;
    else if(sneak&&P.vy<0)P.vy=inScaf?-2.6:0;
  }

  const wasGround=P.onGround;
  P.onGround=false;P.hitWall=false;
  const edge=sneak&&wasGround,px=P.x,pz=P.z,stepUp=wasGround||inWater;
  P.x+=P.vx*dt;if(!spec)collide(P,PW,P.h,0,P.vx*dt,stepUp);
  if(edge&&!bodyHits(P.x,P.y-0.6,P.z,PW,P.h)){P.x=px;P.vx=0;} // sneaking never walks off an edge
  const hv=P.glide?Math.hypot(P.vx,P.vz):0;
  P.z+=P.vz*dt;if(!spec)collide(P,PW,P.h,2,P.vz*dt,stepUp);
  if(P.glide){ // flying into a wall hurts
    const lost=Math.max(P.gv||0,hv)-Math.hypot(P.vx,P.vz);P.gv=Math.hypot(P.vx,P.vz);
    if(P.hitWall&&lost>8){const d=Math.floor(lost/2-3);if(d>0){iframe=0;damagePlayer(d,undefined,undefined,true);SND.noise({f:300,q:0.8,dur:0.2,vol:0.4});}}
  }else P.gv=0;
  if(edge&&!bodyHits(P.x,P.y-0.6,P.z,PW,P.h)){P.z=pz;P.vz=0;}
  if(sprint||inWater)tire(Math.hypot(P.x-px,P.z-pz)*(sprint?0.1:0.01));
  if(inWater&&keys.Space&&P.hitWall&&!(swimming&&isWaterAny(getBlock(wx,Math.floor(P.y+1.4),wzz))))P.vy=Math.max(P.vy,6.4); // hop out of water
  const vyBefore=P.vy;
  const my=(P.vy+half)*dt;P.y+=my;if(!spec)collide(P,PW,P.h,1,my);
  if(!P.onGround&&P.vy<=0&&P.vy>-1.5&&!P.fly&&(bodyHits(P.x,P.y-0.012,P.z,PW,P.h)||(!P.down&&Math.abs(P.y-Math.round(P.y))<0.012&&getBlock(Math.floor(P.x),Math.round(P.y)-1,Math.floor(P.z))===SCAF)))P.onGround=true; // standing, even if this frame was too short to touch down
  if(P.y<-16&&!dead){
    if(survival&&!P.fly){iframe=0;damagePlayer(1000,undefined,undefined,true);}
    else if(DIM===2){P.x=46.5;P.y=31.02;P.z=0.5;P.vx=P.vy=P.vz=0;P.glide=false;initialBuild();}
    else respawn();
  }
  if(P.onGround&&!wasGround&&vyBefore<-9&&!inWater){
    const gb=getBlock(Math.floor(P.x),Math.floor(P.y-0.5),Math.floor(P.z));
    if(isSolid(gb)){blockSound(gb,'hit');blockSound(gb,'step');SND.tone({f:75,dur:0.12,vol:Math.min(0.4,0.1-vyBefore*0.014),slide:0.5});if(!isWool(gb))vibe(P.x,P.y,P.z);}
  }
  if(P.onGround&&!inWater&&!P.fly){
    stepDist+=Math.hypot(P.vx,P.vz)*dt;
    if(stepDist>2.3){
      stepDist=0;
      const gb=getBlock(Math.floor(P.x),Math.floor(P.y-0.5),Math.floor(P.z));
      if(isSolid(gb)&&(!sneaking()||Math.random()<0.3))blockSound(gb,'step');if(!sneaking()&&!isWool(gb))vibe(P.x,P.y,P.z);
    }
  }else stepDist=0;
  if(inWater&&!wasInWater&&vyBefore<-2)splashSound(Math.min(1,(-vyBefore-2)/16));else if(!inWater&&wasInWater)splashSound(0.05);
  if(inWater&&!swimming&&!P.fly&&P.onGround){wadeD+=Math.hypot(P.vx,P.vz)*dt;if(wadeD>1.7){wadeD=0;SND.noise({f:900,q:0.5,dur:0.32,vol:0.12,type:'lowpass',atk:0.05,sweep:0.5});SND.tone({f:RND(400,700),dur:0.06,vol:0.04,slide:1.5,at:0.08});}}
  wasInWater=inWater;

  // ---- survival hazards ----
  const landed=P.onGround&&!wasGround;if(P.glide||onLad||inWater||P.fly)P.wind=undefined;
  iframe-=dt;lastDmgT+=dt;
  const feetB=getBlock(Math.floor(P.x),Math.floor(P.y+0.2),Math.floor(P.z));
  const headB=getBlock(Math.floor(P.x),Math.floor(P.y+P.eye),Math.floor(P.z));
  const springy=P.onGround&&!wasGround&&vyBefore<-4&&!sneaking()&&getBlock(Math.floor(P.x),Math.floor(P.y-0.2),Math.floor(P.z))===SLIMEB;
  if(springy&&!P.fly){P.vy=-vyBefore*0.82;P.onGround=false;mobVoice('slime',0.3,false,1);}
  if(survival&&!dead&&!P.fly){
    // fall damage
    if(!springy&&P.onGround&&!wasGround&&vyBefore<-13&&!isFluid(feetB)&&!onLad){
      let d=Math.floor(vyBefore*vyBefore/48-3-fxL(12)); // one point per block beyond three
      if(P.wind!==undefined)d=Math.min(d,Math.floor(P.wind-P.y-3)); // thrown up by the wind: only what lies below the start counts
      const ff=ARMOR[3]?elv(ARMOR[3].e,2):0,dd=Math.round(d*(1-ff*0.12));
      if(dd>0)damagePlayer(dd,undefined,undefined,true);
    }
    if(landed)P.wind=undefined;
    // lava & fire
    if(isLavaAny(feetB)||isLavaAny(headB)){
      lavaT-=dt;
      if(lavaT<=0){lavaT=0.5;if(!fxL(6)){iframe=0;damagePlayer(4);}}
    }else lavaT=0;
    if(getBlock(Math.floor(P.x),Math.floor(P.y+0.02),Math.floor(P.z))===CAMP&&!fxL(6)){campT-=dt;if(campT<=0){campT=0.5;iframe=0;damagePlayer(1);}}else campT=0;
    {const b=getBlock(Math.floor(P.x),Math.floor(P.y+0.3),Math.floor(P.z));if(b>BUSH&&b<BUSH+4&&Math.hypot(P.vx,P.vz)>0.3){bushT-=dt;if(bushT<=0){bushT=0.7;iframe=0;damagePlayer(1);}}}
    // cactus
    for(const o of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(getBlock(Math.floor(P.x+o[0]*0.35),Math.floor(P.y+0.8),Math.floor(P.z+o[1]*0.35))===CACTUS){
        cactusT-=dt;
        if(cactusT<=0){cactusT=0.7;iframe=0;damagePlayer(1);}
        break;
      }
    }
    // drowning
    if(isWaterAny(headB)&&!fxL(8)&&!modHook('breathe',dt)){
      drownT-=dt;
      if(drownT<=0){
        drownT=1+(ARMOR[0]?elv(ARMOR[0].e,2):0);air--;
        if(air<0){air=0;iframe=0;damagePlayer(2,undefined,undefined,true);SND.noise({f:600,q:0.7,dur:0.3,vol:0.25,type:'lowpass'});bubbleSound(9,0.09);}
      }
    }else{
      if(air<12&&(drownT-=dt)<=0){drownT=0.4;air=Math.min(12,air+1);}
    }
    // the void
    if(P.y<-3){
      voidT-=dt;
      if(voidT<=0){voidT=0.5;iframe=0;damagePlayer(4,undefined,undefined,true);}
    }else voidT=0;
    // a full stomach heals, an empty one hurts
    regenT+=dt;
    if(food>=18&&hp<20&&hp>0){
      if(regenT>=(food>=20&&sat>0?0.7:4)){regenT=0;hp=Math.min(20,hp+1);tire(6);updateHearts();}
    }else if(food<=0){if(regenT>=4){regenT=0;if(hp>1){iframe=0;damagePlayer(1,undefined,undefined,true);}}}
    else if(regenT>4)regenT=4;
    airRow();
  }else{
    airEl.style.display='none';
  }

  // ---- portals ----
  portalCd-=dt;
  const inPortal=feetB===PORTAL||headB===PORTAL;
  const inEndPortal=feetB===ENDPORTAL||headB===ENDPORTAL;
  if(inPortal&&portalCd<=0){
    portalT+=dt;
    if(portalT>0.6){
      if(DIM===2)gateJump();
      else setDim(DIM===1?0:1,'portal');
    }
  }else if(inEndPortal&&portalCd<=0){
    portalT+=dt;
    if(portalT>0.5){
      if(DIM===2)setDim(0,'fromEnd');
      else setDim(2,'end');
    }
  }else portalT=0;
  if(inPortal||inEndPortal)wtint.style.background='rgba(120,30,190,.35)';

  const spd=Math.hypot(P.vx,P.vz);
  const vb=(P.onGround&&!P.fly)?Math.min(1,spd/4.3):0;
  if(vb>0.05)bobPhase+=dt*spd*1.7;
  let shx=0,shy=0;
  if(shakeT>0){
    shakeT=Math.max(0,shakeT-dt*1.4);
    shx=(Math.random()-0.5)*0.14*shakeT;
    shy=(Math.random()-0.5)*0.14*shakeT;
  }
  P.lift=(P.lift||0)*Math.exp(-14*dt);                       // glide up steps instead of jumping
  P.low=(P.low||0)+((sneak?0.22:0)-(P.low||0))*Math.min(1,dt*12);
  camera.position.set(P.x+shx,P.y+P.eye-P.lift-P.low+Math.sin(bobPhase*2)*0.05*vb+shy,P.z);
  P.roll=(P.roll||0)+((P.glide?Math.max(-0.5,Math.min(0.5,angDiff(yaw,P.yawWas===undefined?yaw:P.yawWas)/Math.max(dt,1e-3)*0.22)):0)-(P.roll||0))*Math.min(1,dt*4);P.yawWas=yaw;
  camera.rotation.set(pitch,yaw,Math.sin(bobPhase)*0.01*vb+P.roll);
  lookBack();
  fovTarget=((sprint&&spd>4.5)||(fast&&spd>4)?80:(P.fly?76:P.glide?72+Math.min(22,spd*0.5):72))-bowT*14;
  if(spyT>0){spyT=Math.max(0,spyT-dt);fovTarget=9;spyGoal();}spyEl.style.opacity=spyT>0?1:0;
  curFov+=(fovTarget-curFov)*Math.min(1,dt*(spyT>0?16:8));
  setFov();
}

const wingsOk=()=>!!ARMOR[1]&&ARMOR[1].t===ELYTRA&&(!survival||ARMOR[1].d<ARMR[ELYTRA].max-1)&&!dead&&!riding&&!mount;
// --- third person view (V) ----------------------------------------------------
let third=[0,1,2][kept('view')]||0,ME=null;const nextView=()=>{third=(third+1)%3;keep('view',third);}; // 0 own eyes, 1 from behind, 2 from the front
function lookBack(){
  if(!third)return;
  const s=third===1?1:-1,cp=Math.cos(pitch),d=[Math.sin(yaw)*cp*s,-Math.sin(pitch)*s,Math.cos(yaw)*cp*s],c=camera.position;
  const h=raycastVox(c.x,c.y,c.z,d[0],d[1],d[2],4),l=Math.max(0.4,(h&&isSolid(h.b)?h.t:4)-0.25);
  c.x+=d[0]*l;c.y+=d[1]*l;c.z+=d[2]*l;
  if(third===2)camera.rotation.set(-pitch,yaw+Math.PI,0);
}
function updateMe(dt){
  const on=third>0&&!dead;
  if(!on){if(ME)ME.group.visible=false;return;}
  if(!ME){ME={phase:0,swing:0,held:-1,...buildAvatar(myLook)};scene.add(ME.group);}
  ME.group.visible=true;
  dressAvatar(ME,heldT(),armorLook());
  if(swingT>0.98)ME.swing=1;
  ME.sit=!!mount||!!riding||!!pass;ME.swim=P.swim;ME.glide=!!P.glide;ME.guard=shieldUp();ME.pitch=pitch;ME.x=P.x;ME.y=P.y;ME.z=P.z;ME.yaw=yaw;
  ME.group.visible=true;modHook('self',ME);poseAvatar(ME,Math.min(8,Math.hypot(P.vx,P.vz)),dt);
}

// --- passive mobs --------------------------------------------------------------
const MOBS=[];
// One material for all of them, the colours lie in the corners: a box is drawn in one go, not in six.
const SIDES=[0.8,0.8,1.0,0.55,0.7,0.7]; // +x -x +y -y +z -z, matches world shading
const mobMat=new THREE.MeshBasicMaterial({vertexColors:true}),slimeMat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.6});
function shaded(g,hex){ // g: a box
  const c=new THREE.Color(hex),a=new Float32Array(72);
  for(let i=0;i<24;i++){const f=SIDES[i>>2];a[i*3]=c.r*f;a[i*3+1]=c.g*f;a[i*3+2]=c.b*f;}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');g.deleteAttribute('normal');g.clearGroups();return g;
}
function pack(b){ // boxes that never move against each other become one. Not where a model changes its own boxes (it has functions)
  const vals=Object.values(b),keep=new Set(),see=v=>{if(Array.isArray(v))v.forEach(see);else if(v&&v.isObject3D)keep.add(v);};
  if(vals.some(v=>typeof v==='function'))return b;
  vals.forEach(see);const all=[];b.group.traverse(o=>all.push(o));
  for(const p of all){
    const l=p.children.filter(m=>m.isMesh&&m.material===mobMat&&m.visible&&!m.children.length&&!keep.has(m));if(l.length<2)continue;
    const pos=[],col=[],idx=[];
    for(const m of l){const n=pos.length/3,g=m.geometry;m.updateMatrix();g.applyMatrix4(m.matrix);pos.push(...g.attributes.position.array);col.push(...g.attributes.color.array);for(const i of g.index.array)idx.push(n+i);p.remove(m);g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);p.add(new THREE.Mesh(g,mobMat));
  }
  return b;
}
function mbox(sx,sy,sz,hex,tx,ty,tz){
  const g=new THREE.BoxGeometry(sx,sy,sz);
  g.translate(tx||0,ty||0,tz||0);
  return new THREE.Mesh(shaded(g,hex),mobMat);
}
function makeLegs(group,pts,w,h,pivotY,hex){
  const legs=[];
  pts.forEach(p=>{
    const l=new THREE.Group();
    l.position.set(p[0],pivotY,p[1]);
    l.add(mbox(w,h,w,hex,0,-h/2,0));
    legs.push(l);group.add(l);
  });
  return legs;
}
function buildPig(){
  const g=new THREE.Group();
  g.add(mbox(0.8,0.62,1.15,0xeba6a6,0,0.62,0));
  const legs=makeLegs(g,[[-0.24,0.38],[0.24,0.38],[-0.24,-0.38],[0.24,-0.38]],0.2,0.36,0.36,0xdf9d9d);
  const hp=new THREE.Group();
  hp.position.set(0,0.72,-0.6);
  hp.add(mbox(0.52,0.5,0.5,0xeba6a6,0,0,-0.2));
  hp.add(mbox(0.26,0.18,0.1,0xd98b8b,0,-0.06,-0.48));
  g.add(hp);
  return {group:g,legs:legs,head:hp,w:0.42,h:1.0,speed:1.0};
}
function buildChicken(){
  const g=new THREE.Group();
  g.add(mbox(0.42,0.44,0.6,0xf2f0ea,0,0.55,0));
  const legs=makeLegs(g,[[-0.1,0.02],[0.1,0.02]],0.07,0.32,0.32,0xd8a03c);
  const hp=new THREE.Group();
  hp.position.set(0,0.8,-0.24);
  hp.add(mbox(0.28,0.36,0.26,0xf2f0ea,0,0.1,-0.02));
  hp.add(mbox(0.12,0.08,0.16,0xe08a28,0,0.06,-0.22));
  hp.add(mbox(0.08,0.11,0.06,0xc03028,0,-0.05,-0.16));
  g.add(hp);
  return {group:g,legs:legs,head:hp,w:0.25,h:1.05,speed:1.35};
}
const glowMatCache=new Map();
function glowMat(hex){
  let m2=glowMatCache.get(hex);
  if(!m2){m2=new THREE.MeshBasicMaterial({color:hex});glowMatCache.set(hex,m2);}
  return m2;
}
function gbox(sx,sy,sz,hex,tx,ty,tz){
  const g=new THREE.BoxGeometry(sx,sy,sz);
  g.translate(tx||0,ty||0,tz||0);
  return new THREE.Mesh(g,glowMat(hex));
}
function buildEnderman(){
  const g=new THREE.Group();
  const legs=makeLegs(g,[[-0.12,0],[0.12,0]],0.16,1.3,1.3,0x0e0e12);
  g.add(mbox(0.5,1.05,0.32,0x101016,0,1.82,0));
  [[-0.32],[0.32]].forEach(p=>{
    const a=new THREE.Group();
    a.position.set(p[0],2.3,0);
    a.add(mbox(0.13,1.15,0.13,0x0e0e12,0,-0.575,0));
    legs.push(a);g.add(a);
  });
  const hp2=new THREE.Group();
  hp2.position.set(0,2.42,0);
  hp2.add(mbox(0.44,0.42,0.42,0x101016,0,0.21,0));
  hp2.add(gbox(0.34,0.07,0.06,0xd964e8,0,0.2,-0.21));
  g.add(hp2);
  return {group:g,legs:legs,head:hp2,w:0.35,h:2.9,speed:1.2};
}
function buildBreeze(){ // a head on a whirl of wind
  const g=new THREE.Group(),head=new THREE.Group(),rods=[];head.position.set(0,1.3,0);head.add(mbox(0.5,0.42,0.5,0x5a5a9a,0,0,0));head.add(mbox(0.56,0.12,0.56,0x7c86d0,0,0.2,0));for(const x of [-0.12,0.12])head.add(gbox(0.12,0.09,0.03,0xe8f6ff,x,0.02,-0.26));g.add(head);
  for(let i=0;i<2;i++){const r=new THREE.Group();r.position.y=0.2+i*0.42;for(let k=0;k<4;k++){const a=k*Math.PI/2+i*0.8,w=0.24+i*0.16,o=gbox(0.12+i*0.05,0.2,0.3+i*0.1,k&1?0xbcd4f4:0x8fa8e0,Math.cos(a)*w,0,Math.sin(a)*w);o.rotation.y=-a;r.add(o);}g.add(r);rods.push(r);}
  return {group:g,legs:[],head,rods,w:0.32,h:1.7,speed:5};
}
function buildBlaze(){
  const g=new THREE.Group();
  const hp2=new THREE.Group();
  hp2.position.set(0,1.15,0);
  hp2.add(gbox(0.44,0.44,0.44,0xe8b03a,0,0,0));
  hp2.add(gbox(0.34,0.08,0.05,0x6a3808,0,0.05,-0.22));
  g.add(hp2);
  const rods=[];
  for(let ring=0;ring<2;ring++){
    const rg=new THREE.Group();
    rg.position.y=0.35+ring*0.5;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+ring*0.7;
      rg.add(gbox(0.13,0.55,0.13,0x5a3a14,Math.cos(a)*0.42,0,Math.sin(a)*0.42));
    }
    rods.push(rg);g.add(rg);
  }
  return {group:g,legs:[],head:hp2,rods:rods,w:0.4,h:1.6,speed:1.6};
}
function buildZombie(){
  const g=new THREE.Group();
  const legs=makeLegs(g,[[-0.14,0],[0.14,0]],0.22,0.72,0.72,0x35528f);
  g.add(mbox(0.55,0.72,0.3,0x3d9970,0,1.08,0));
  [[-0.36],[0.36]].forEach(p=>{
    const a=new THREE.Group();
    a.position.set(p[0],1.38,0);
    a.rotation.x=1.35;
    a.add(mbox(0.16,0.7,0.16,0x54a054,0,-0.35,0));
    g.add(a);
  });
  const hp2=new THREE.Group();
  hp2.position.set(0,1.44,0);
  hp2.add(mbox(0.46,0.46,0.46,0x54a054,0,0.23,0));
  hp2.add(mbox(0.3,0.06,0.05,0x1c331c,0,0.26,-0.235));
  g.add(hp2);
  return {group:g,legs:legs,head:hp2,w:0.32,h:1.95,speed:0.85};
}
function buildCreeper(){
  const g=new THREE.Group();
  const legs=makeLegs(g,[[-0.15,0.22],[0.15,0.22],[-0.15,-0.22],[0.15,-0.22]],0.22,0.42,0.42,0x3f8f3f);
  g.add(mbox(0.5,0.82,0.32,0x4fae4f,0,0.86,0));
  const hp=new THREE.Group();
  hp.position.set(0,1.3,0);
  hp.add(mbox(0.46,0.46,0.46,0x58b858,0,0.23,0));
  hp.add(mbox(0.09,0.11,0.05,0x14251a,-0.11,0.3,-0.235));
  hp.add(mbox(0.09,0.11,0.05,0x14251a,0.11,0.3,-0.235));
  hp.add(mbox(0.12,0.15,0.05,0x14251a,0,0.12,-0.235));
  hp.add(mbox(0.05,0.1,0.05,0x14251a,-0.085,0.08,-0.235));
  hp.add(mbox(0.05,0.1,0.05,0x14251a,0.085,0.08,-0.235));
  g.add(hp);
  const shell=new THREE.Mesh(new THREE.BoxGeometry(0.74,1.86,0.74),shellMat);shell.position.y=0.92;shell.visible=false;g.add(shell); // struck by lightning
  return {group:g,legs:legs,head:hp,w:0.3,h:1.76,speed:1.05,look(ex){shell.visible=!!(ex&1);}};
}
function buildCow(){
  const g=new THREE.Group();
  g.add(mbox(0.95,0.75,1.4,0x6b4a33,0,0.95,0));
  const legs=makeLegs(g,[[-0.3,0.5],[0.3,0.5],[-0.3,-0.5],[0.3,-0.5]],0.22,0.62,0.62,0x584031);
  const hp=new THREE.Group();
  hp.position.set(0,1.18,-0.72);
  hp.add(mbox(0.5,0.5,0.45,0x7a5a42,0,0,-0.16));
  hp.add(mbox(0.3,0.2,0.1,0xcfc0b0,0,-0.12,-0.42));
  hp.add(mbox(0.09,0.18,0.09,0xd8d2c4,0.24,0.28,-0.02));
  hp.add(mbox(0.09,0.18,0.09,0xd8d2c4,-0.24,0.28,-0.02));
  g.add(hp);
  return {group:g,legs:legs,head:hp,w:0.5,h:1.55,speed:0.95};
}
function buildSkeleton(dark){ // dark: the taller kind that guards Nether fortresses
  const g=new THREE.Group(),b=dark?0x34343a:0xd6d6d0;
  const legs=makeLegs(g,[[-0.12,0],[0.12,0]],0.11,0.74,0.74,b);
  g.add(mbox(0.09,0.66,0.09,b,0,1.08,0.05));g.add(mbox(0.42,0.07,0.2,b,0,1.36,0));
  for(let i=0;i<3;i++)g.add(mbox(0.36,0.05,0.2,dark?0x26262a:0xc2c2bc,0,1.0+i*0.12,0));
  g.add(mbox(0.3,0.1,0.16,b,0,0.77,0));
  const arms=[];
  [-0.27,0.27].forEach(x=>{const a=new THREE.Group();a.position.set(x,1.38,0);a.rotation.x=1.45;a.rotation.y=x>0?0.25:-0.25;a.add(mbox(0.1,0.68,0.1,b,0,-0.34,0));arms.push(a);g.add(a);});
  const bow=new THREE.Mesh(buildBlockGeo(dark?TOOL0+13:BOW),entMat);bow.scale.setScalar(0.62);bow.position.set(0,-0.7,0);bow.rotation.set(Math.PI/2,0,-Math.PI/4);bow.rotation.order='ZYX';
  const hold=new THREE.Group();hold.rotation.y=Math.PI/2;hold.position.copy(bow.position);bow.position.set(0,0,0);bow.rotation.set(0,0,Math.PI*0.25);hold.add(bow);arms[1].add(hold);
  const hp=new THREE.Group();hp.position.set(0,1.42,0);
  hp.add(mbox(0.44,0.44,0.44,dark?0x3c3c42:0xdcdcd6,0,0.22,0));
  hp.add(mbox(0.1,0.08,0.04,0x2a2a2a,-0.11,0.24,-0.21));hp.add(mbox(0.1,0.08,0.04,0x2a2a2a,0.11,0.24,-0.21));
  hp.add(mbox(0.06,0.05,0.04,0x4a4a4a,0,0.16,-0.21));hp.add(mbox(0.26,0.04,0.04,0x3a3a3a,0,0.08,-0.21));
  g.add(hp);
  if(dark){arms[0].rotation.x=0.1;arms[1].rotation.x=0.7;for(const s of [-1,1])hp.add(mbox(0.1,0.08,0.05,0xf0e8d8,s*0.11,0.24,-0.21));}
  return dark?{group:g,legs,head:hp,arms,w:0.36,h:2.28,speed:1.05,base:1.2}:{group:g,legs,head:hp,w:0.3,h:1.9,speed:0.95};
}
const isBlob=k=>k==='magma'||k==='slime';
function buildSlime(){ // three sizes, like magma cubes
  const g=new THREE.Group(),q=new THREE.Group(),hp=new THREE.Group(),skin=mbox(0.94,0.94,0.94,0x7fd064,0,0.47,0);skin.material=slimeMat;skin.renderOrder=2;
  q.add(mbox(0.56,0.56,0.56,0x5aa848,0,0.45,0));for(const s of [-1,1])q.add(mbox(0.17,0.17,0.06,0x22381c,s*0.2,0.6,-0.3));q.add(mbox(0.1,0.1,0.06,0x22381c,0.07,0.36,-0.3));q.add(skin);
  g.add(q);g.add(hp);
  return {group:g,legs:[],head:hp,body:q,w:0.5,h:0.95,speed:1,look:ex=>q.scale.setScalar(MAGSIZE[ex&3]||1)};
}
function buildPiglin(z){ // ex: 1 crossbow, 4 weapon up, 8 looks at gold; z: the undead one
  const g=new THREE.Group(),skin=z?0xd89a8a:0xe8a878,rot=0x6a9a58,cloth=z?0x6a4a34:0x5a3a22,own=[],legs=makeLegs(g,[[-0.13,0],[0.13,0]],0.22,0.7,0.7,cloth);
  g.add(mbox(0.52,0.72,0.3,cloth,0,1.06,0));g.add(mbox(0.54,0.1,0.32,0xe8b838,0,0.86,0));g.add(mbox(0.24,0.3,0.02,z?rot:0x7a5230,0.08,1.2,-0.16));
  const hp=new THREE.Group();hp.position.set(0,1.43,0);
  hp.add(mbox(0.56,0.46,0.46,skin,0,0.24,0));if(z)hp.add(mbox(0.24,0.3,0.47,rot,-0.17,0.32,-0.002));hp.add(mbox(0.24,0.2,0.1,z?0xc88878:0xd8906a,0,0.14,-0.27));
  for(const s of [-1,1]){hp.add(mbox(0.05,0.1,0.05,0xf4f0e0,s*0.15,0.12,-0.27));hp.add(mbox(0.09,0.07,0.02,0xffffff,s*0.17,0.31,-0.235));hp.add(mbox(0.05,0.07,0.025,z?0x201010:0x3a2010,s*0.15,0.31,-0.237));const e=mbox(0.06,0.3,0.24,z&&s>0?0xc88878:skin,0,-0.13,0);e.position.set(s*0.3,0.36,0);e.rotation.z=s*0.5;hp.add(e);}
  g.add(hp);
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*0.35,1.36,0);a.add(mbox(0.17,0.7,0.2,z&&s<0?rot:skin,0,-0.29,0));g.add(a);return a;});
  return {group:g,legs,head:hp,arms,w:0.3,h:1.9,speed:z?1:1.15,look(ex){
    for(const m of own){m.parent.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();});}own.length=0;
    const bow=ex&1&&!z,up=ex&4,gold=ex&8,put=(a,m)=>{a.add(m);own.push(m);};
    arms[1].rotation.x=bow&&up?1.5:up?2.2:0.35;arms[0].rotation.x=gold?1.2:bow&&up?1.35:z?0.9:0.1;hp.rotation.z=gold?0.18:0;
    if(gold){const q=new THREE.Mesh(buildBlockGeo(GOLDI),entMat);q.scale.setScalar(0.4);q.position.set(0.1,-0.68,-0.08);put(arms[0],q);}
    if(bow){const w=new THREE.Mesh(buildBlockGeo(XBOW),entMat),h=new THREE.Group();w.scale.setScalar(0.66);w.rotation.z=-Math.PI/4;h.rotation.y=Math.PI/2;h.position.set(0,-0.72,-0.12);h.add(w);put(arms[1],h);}
    else{const h=new THREE.Group();h.position.set(0,-0.64,0);h.add(mbox(0.05,0.06,0.2,0x6a4a2c,0,0,-0.06));h.add(mbox(0.06,0.22,0.05,0xc89a28,0,0,-0.18));h.add(mbox(0.04,0.13,0.62,0xf4d048,0,0,-0.5));put(arms[1],h);}
  }};
}
function buildHoglin(){
  const g=new THREE.Group(),c=0xb8705a,legs=makeLegs(g,[[-0.34,-0.4],[0.34,-0.4],[-0.34,0.55],[0.34,0.55]],0.28,0.62,0.62,0xa05e4a);
  g.add(mbox(1.0,0.86,1.5,c,0,1.02,0.05));g.add(mbox(0.14,0.3,1.2,0x7a4030,0,1.55,0.05));
  const hp=new THREE.Group();hp.position.set(0,1.18,-0.7);
  hp.add(mbox(0.74,0.34,1.0,c,0,-0.08,-0.42));hp.add(mbox(0.5,0.2,0.1,0xd08a74,0,-0.06,-0.96));
  for(const s of [-1,1]){hp.add(mbox(0.12,0.52,0.12,0xf0e8d0,s*0.42,0.1,-0.62));hp.add(mbox(0.3,0.06,0.24,0xa05e4a,s*0.5,0.1,-0.06));hp.add(mbox(0.02,0.08,0.1,0xffffff,s*0.375,0.0,-0.4));}
  hp.rotation.x=-0.35;g.add(hp);return {group:g,legs,head:hp,w:0.6,h:1.5,speed:1.2};
}
function buildStrider(){ // walks on lava; ex: 8 lets you steer, 16 saddle
  const g=new THREE.Group(),c=0x9c3a3a,own=[],legs=makeLegs(g,[[-0.22,0],[0.22,0]],0.2,0.86,0.86,0x7a2c30),hp=new THREE.Group();
  g.add(mbox(0.94,0.84,0.94,c,0,1.26,0));hp.position.set(0,1.26,0);
  for(const s of [-1,1]){hp.add(mbox(0.14,0.14,0.03,0xf4f0e8,s*0.3,0.08,-0.475));hp.add(mbox(0.06,0.07,0.035,0x1a1010,s*0.29,0.06,-0.478));for(const z of [-0.25,0.05,0.35]){const q=mbox(0.34,0.03,0.05,0xd8b0a0,s*0.17,0,0);q.position.set(s*0.47,0.26,z);q.rotation.z=-s*0.6;hp.add(q);}}
  hp.add(mbox(0.4,0.04,0.03,0x4a1418,0,-0.12,-0.475));g.add(hp);
  return {group:g,legs,head:hp,w:0.45,h:1.68,speed:1,look(ex){for(const m of own){g.remove(m);m.geometry.dispose();}own.length=0;if(ex&16)for(const a of [[0.7,0.1,0.6,0x7a4a24,0,1.72,0],[0.98,0.5,0.12,0x7a4a24,0,1.44,0]]){const m=mbox(...a);own.push(m);g.add(m);}}};
}
function buildWitch(){
  const g=new THREE.Group(),skin=0xc4a07c,robe=0x43305a,legs=makeLegs(g,[[-0.12,0],[0.12,0]],0.2,0.42,0.42,0x2a2030);
  g.add(mbox(0.5,1.06,0.34,robe,0,0.88,0));g.add(mbox(0.52,0.12,0.36,0x7a5a2c,0,0.78,0));g.add(mbox(0.66,0.24,0.24,robe,0,1.12,-0.24));g.add(mbox(0.2,0.2,0.2,skin,0,1.12,-0.26));
  const hp=new THREE.Group();hp.position.set(0,1.42,0);
  hp.add(mbox(0.46,0.56,0.46,skin,0,0.28,0));hp.add(mbox(0.12,0.24,0.14,0xb48e6c,0,0.12,-0.28));hp.add(mbox(0.05,0.05,0.04,0x4a6a3a,0.05,0.06,-0.36));hp.add(mbox(0.34,0.05,0.03,0x2a2018,0,0.38,-0.235));
  for(const s of [-1,1]){hp.add(mbox(0.09,0.06,0.02,0xf4f4f4,s*0.11,0.31,-0.235));hp.add(mbox(0.05,0.06,0.025,0x7a3ab0,s*0.09,0.31,-0.237));}
  hp.add(mbox(0.86,0.06,0.86,0x241c30,0,0.56,0));hp.add(mbox(0.48,0.26,0.48,0x241c30,0,0.7,0.02));hp.add(mbox(0.5,0.07,0.5,0x3a7a3a,0,0.62,0.02));hp.add(mbox(0.32,0.24,0.32,0x241c30,0.03,0.92,0.06));hp.add(mbox(0.16,0.2,0.16,0x241c30,0.08,1.1,0.12));
  g.add(hp);return {group:g,legs,head:hp,w:0.3,h:1.95,speed:0.9};
}
function buildMagma(){ // three sizes: ex 2, 1 and 0
  const g=new THREE.Group(),q=new THREE.Group(),hp=new THREE.Group();
  q.add(mbox(0.94,0.2,0.94,0x3a1010,0,0.1,0));q.add(gbox(0.86,0.06,0.86,0xf07020,0,0.23,0));q.add(mbox(0.94,0.2,0.94,0x4a1414,0,0.36,0));q.add(gbox(0.86,0.06,0.86,0xf89030,0,0.49,0));q.add(mbox(0.94,0.42,0.94,0x501818,0,0.73,0));
  for(const s of [-1,1])q.add(gbox(0.2,0.12,0.04,0xffd040,s*0.23,0.76,-0.47));
  g.add(q);g.add(hp);
  return {group:g,legs:[],head:hp,body:q,w:0.5,h:0.95,speed:1,look:ex=>q.scale.setScalar(MAGSIZE[ex&3]||1)};
}
const MAGSIZE=[0.55,1,1.9];
function sizeMob(m){ // the hit box follows the size
  if(m.kind==='guardian'){const s=m.ex&1?2.3:1;m.w=0.42*s;m.h=0.85*s;return;}
  if(!isBlob(m.kind))return;
  const s=MAGSIZE[m.ex&3]||1;m.w=0.47*s;m.h=0.94*s;
}
function buildGhast(){
  const g=new THREE.Group(),hp=new THREE.Group(),c=0xf0f0f0,k=0x6a6a72;
  hp.position.y=2.0;hp.add(mbox(2.6,2.6,2.6,c,0,0,0));
  for(const s of [-1,1]){hp.add(mbox(0.6,0.12,0.04,k,s*0.6,0.35,-1.31));hp.add(mbox(0.14,0.6,0.04,0xb8b8c0,s*0.6,0,-1.31));}
  hp.add(mbox(0.8,0.1,0.04,k,0,-0.55,-1.31));
  const open=new THREE.Group();open.add(gbox(0.7,0.55,0.05,0x7a1414,0,-0.6,-1.32));for(const s of [-1,1])open.add(gbox(0.5,0.22,0.05,0xe02a2a,s*0.6,0.35,-1.32));open.visible=false;hp.add(open);
  const tent=[];
  for(let i=0;i<9;i++){const t=new THREE.Group(),l=0.8+((i*37)%5)*0.17;t.position.set((i%3-1)*0.8,-1.3,((i/3|0)-1)*0.8);t.add(mbox(0.28,l,0.28,i%2?0xdcdce0:0xe6e6ea,0,-l/2,0));tent.push(t);hp.add(t);}
  g.add(hp);
  return {group:g,legs:[],head:hp,sway:tent,open,w:1.3,h:3.3,speed:2.4};
}
const SPIDERS=new Set(['spider','cspider']);
function buildSpider(cave){
  const g=new THREE.Group(),c=cave?0x12303a:0x2e2622;
  g.add(mbox(0.82,0.56,0.86,cave?0x16404c:0x3a302a,0,0.5,0.62));g.add(mbox(0.42,0.36,0.44,c,0,0.46,0));
  const legs=[];
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const o=new THREE.Group();o.position.set(s*0.2,0.48,(i-1.5)*0.13);o.rotation.y=s*(i-1.5)*-0.42;
    const l=new THREE.Group();l.add(mbox(0.62,0.09,0.09,c,s*0.3,0.12,0));
    const k=new THREE.Group();k.position.set(s*0.58,0.14,0);k.rotation.z=-s*1.05;k.add(mbox(0.66,0.08,0.08,0x241d1a,s*0.3,0,0));l.add(k);
    o.add(l);g.add(o);legs.push(l);
  }
  const hp=new THREE.Group();hp.position.set(0,0.5,-0.2);
  hp.add(mbox(0.5,0.42,0.42,cave?0x16404c:0x3a302a,0,0,-0.2));
  for(const [x,y,s] of [[-0.13,0.06,0.1],[0.13,0.06,0.1],[-0.2,0.14,0.05],[0.2,0.14,0.05]])hp.add(gbox(s,s,0.03,0xd8181c,x,y,-0.42));
  g.add(hp);
  return cave?{group:g,legs,head:hp,w:0.42,h:0.6,speed:1.2,base:0.68}:{group:g,legs,head:hp,w:0.6,h:0.85,speed:1.15};
}
const FISHCOL=[[0xb8a070,0x8a744a],[0xc04840,0x6e8a6a],[0xf08a1c,0xf4f4f4],[0x3a78e0,0xf6d43c],[0xe05ab0,0x6a3ad0],[0x38c8b0,0xf07030]];
function buildFish(){
  const g=new THREE.Group(),body=new THREE.Group(),tail=new THREE.Group();g.add(body);tail.position.set(0,0.14,0.2);body.add(tail);
  return {group:g,legs:[],head:new THREE.Group(),tail,w:0.2,h:0.32,speed:1.4,look(ex){
    while(body.children.length>1){const m=body.children[1];body.remove(m);m.geometry.dispose();}
    while(tail.children.length){const m=tail.children[0];tail.remove(m);m.geometry.dispose();}
    const c=FISHCOL[(ex|0)%6],big=ex===1?1.35:1;
    body.add(mbox(0.12,0.2,0.42,c[0],0,0.14,0));body.add(mbox(0.13,0.21,0.1,c[1],0,0.14,-0.02));body.add(mbox(0.1,0.13,0.1,c[0],0,0.13,-0.25));body.add(mbox(0.03,0.09,0.18,c[1],0,0.28,0.02));body.add(mbox(0.13,0.04,0.04,0x101010,0,0.17,-0.24));
    tail.add(mbox(0.04,0.2,0.14,c[1],0,0,0.08));body.scale.setScalar(big);}};
}
function buildSquid(){
  const g=new THREE.Group(),c=0x33506a,tent=[];
  g.add(mbox(0.6,0.75,0.6,c,0,0.85,0));g.add(mbox(0.5,0.12,0.5,0x2a4258,0,1.26,0));
  for(const s of [-1,1]){g.add(mbox(0.04,0.14,0.14,0xe8e8f0,s*0.31,0.68,-0.12));g.add(mbox(0.045,0.07,0.07,0x101014,s*0.312,0.68,-0.14));}
  for(let i=0;i<8;i++){const a=i/8*6.283,t=new THREE.Group();t.position.set(Math.cos(a)*0.22,0.48,Math.sin(a)*0.22);t.rotation.order='YXZ';t.rotation.y=-a-Math.PI/2;t.add(mbox(0.09,0.75,0.09,0x2a4258,0,-0.36,0));g.add(t);tent.push(t);}
  return {group:g,legs:[],head:new THREE.Group(),tail:g,tent,w:0.4,h:1.3,speed:0.9};
}
function seaLook(m,t){ // how they move their tails and arms
  if(m.sp){const o=0.42+0.1*Math.sin(t*2.2);for(const s of m.sp)s.position.set(s.userData.v.x*o,0.42+s.userData.v.y*o,s.userData.v.z*o);m.tail.rotation.y=Math.sin(t*5)*0.45;return;}
  if(m.kind==='dolphin'){const [b,p,q,f]=m.bend;b.rotation.x=Math.sin(t*f+1.1)*0.05;p.rotation.x=Math.sin(t*f)*0.2;q.rotation.x=Math.sin(t*f-0.9)*0.42;return;} // up and down, not from side to side
  if(m.kind==='turtle'){const wet=wetAt(m.x,m.y+0.25,m.z);m.bend.forEach((f,i)=>{const s=i%2?1:-1,a=i<2?1:0.4;if(wet){f.rotation.z=s*(0.05+Math.sin(t*2.1)*0.6*a);f.rotation.y=-s*(0.1+Math.cos(t*2.1)*0.3*a);f.rotation.x=Math.cos(t*2.1)*0.25*a;}else{f.rotation.x=0;f.rotation.z=-s*0.16;f.rotation.y=s*Math.sin(t*3.2+(i===1||i===2?Math.PI:0))*0.45;}});return;} // in the water it flies, on the beach it crawls
  if(m.bend){const [b,p,q,f,jaw]=m.bend,a=m.kind==='grouper'?0.16:0.2;b.rotation.y=Math.sin(t*f+1.1)*a*0.3;p.rotation.y=Math.sin(t*f)*a;q.rotation.y=Math.sin(t*f-0.9)*a*2;if(jaw)jaw.rotation.x+=((m.ex&1?-0.55:0)-jaw.rotation.x)*0.2;return;}
  if(m.tent)m.tent.forEach(o=>{o.rotation.x=0.35+0.35*Math.sin(t*2.6);});
  else m.tail.rotation.y=Math.sin(t*11)*0.5;
}
function buildShulker(){
  const g=new THREE.Group(),lid=new THREE.Group(),C=0x9a6a9a,D=0x7c4f7c;
  g.add(mbox(0.98,0.42,0.98,C,0,0.21,0));g.add(mbox(1.0,0.1,1.0,D,0,0.05,0));
  const hd=mbox(0.4,0.4,0.4,0xe8dc9a,0,0.5,0);g.add(hd);g.add(mbox(0.09,0.08,0.03,0x201820,-0.1,0.56,-0.2));g.add(mbox(0.09,0.08,0.03,0x201820,0.1,0.56,-0.2));
  lid.add(mbox(1.0,0.56,1.0,C,0,0.7,0));lid.add(mbox(1.02,0.1,1.02,D,0,0.95,0));lid.add(mbox(0.5,0.04,0.5,D,0,1.0,0));g.add(lid);
  return {group:g,legs:[],head:new THREE.Group(),lid,w:0.49,h:1.0,speed:0,look(ex){lid.position.y=ex&1?0.42:0;}};
}
function buildGuardian(){
  const g=new THREE.Group(),body=new THREE.Group(),tail=new THREE.Group(),sp=[];g.add(body);
  return {group:g,legs:[],head:new THREE.Group(),tail,body,sp,w:0.42,h:0.85,speed:1.5,look(ex){
    if(body.was===(ex&1))return;body.was=ex&1;sp.length=0;
    for(const p of [tail,body])for(const m of [...p.children])if(m!==tail){p.remove(m);if(m.geometry)m.geometry.dispose();}
    const e=ex&1,c=e?0xb8b4a0:0x5f9c8a,d=e?0x8a8474:0xb8683a,z=e?2.3:1;
    body.add(mbox(0.72,0.72,0.72,c,0,0.42,0));body.add(mbox(0.8,0.5,0.5,c,0,0.42,0));body.add(mbox(0.5,0.8,0.5,c,0,0.42,0));body.add(mbox(0.5,0.5,0.82,c,0,0.42,0));
    body.add(mbox(0.3,0.3,0.04,0xf4f0e4,0,0.46,-0.42));body.add(mbox(0.13,0.13,0.05,e?0x5a2a6a:0xa02828,0,0.46,-0.435));
    for(const [x,y,q] of [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1],[1,0,-1],[-1,0,-1]]){
      const s=mbox(0.09,0.42,0.09,d,0,0,0),v=new THREE.Vector3(x,y,q).normalize();s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v);s.userData.v=v;body.add(s);sp.push(s);
    }
    tail.position.set(0,0.42,0.36);tail.add(mbox(0.24,0.24,0.34,c,0,0,0.14));tail.add(mbox(0.16,0.16,0.34,c,0,0,0.44));tail.add(mbox(0.05,0.42,0.24,d,0,0,0.68));body.add(tail);
    body.scale.setScalar(z);}};
}
const SEAKIND=new Set(['fish','squid','guardian','tuna','grouper','swordf','shark','dolphin','turtle']);
// ---- big fish: tuna, grouper, swordfish and sharks ----
// A body of cut blocks: rings of [z, width, top, middle, bottom], dark above and pale below, on two joints that bend when it swims.
const BIGF=new Set(['tuna','grouper','swordf','shark']);
function taper(a,b,lo,hi,kl,kh,hex){ // between two rings; lo, hi: which heights; kl, kh: how wide there
  const g=new THREE.BoxGeometry(1,1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const r=p.getZ(i)<0?a:b,up=p.getY(i)>0,x=Math.sign(p.getX(i));p.setXYZ(i,x*r[1]/2*(up?kh:kl),r[up?hi:lo],r[0]);}
  return new THREE.Mesh(shaded(g,hex),mobMat);
}
function plate(c,x,y,z,len,h,sweep,k,rz=0,rx=0){ // a thin plate that gets shorter outwards
  const g=new THREE.BoxGeometry(0.05,h,len),p=g.attributes.position;g.translate(0,h/2,0);
  for(let i=0;i<p.count;i++)if(p.getY(i)>h/2)p.setXYZ(i,p.getX(i)*0.4,p.getY(i),p.getZ(i)*k+sweep);
  const m=new THREE.Mesh(shaded(g,c),mobMat);m.position.set(x,y,z);m.rotation.z=rz;m.rotation.x=rx;return m;
}
const BFISH={
  tuna:{top:0x1f3d66,bot:0xc4ced6,fin:0xd8b13a,w:0.42,h:0.62,cy:0.34,speed:3,flee:8.6,shy:7,hp:10,beat:9,j:[0.3,0.72],
    r:[[-0.86,0.08,0.05,0,-0.05],[-0.6,0.3,0.2,0,-0.17],[-0.15,0.44,0.31,0,-0.3],[0.3,0.32,0.22,0,-0.22],[0.72,0.09,0.07,0,-0.07],[0.86,0.06,0.05,0,-0.05]],
    add(b,t1,t2,f,c){b.add(plate(c,0,0.27,-0.12,0.3,0.24,0.14,0.3),plate(c,0.2,-0.05,-0.36,0.2,0.4,0.22,0.3,-1.9),plate(c,-0.2,-0.05,-0.36,0.2,0.4,0.22,0.3,1.9));t1.add(f(0,0.18,0.12,0.14,0.34,0.24,0.2),f(0,-0.18,0.12,0.14,0.34,0.24,0.2,Math.PI));for(const s of [0,1])t2.add(plate(0x1f3d66,0,0,0.12,0.2,0.46,0.26,0.35,s*Math.PI));}},
  grouper:{top:0x6b4a30,bot:0xb89a74,fin:0x573a25,w:0.55,h:0.95,cy:0.5,speed:0.9,flee:4.4,shy:2.2,hp:16,beat:4.5,j:[0.34,0.78],
    r:[[-0.95,0.34,0.1,-0.06,-0.26],[-0.62,0.56,0.36,0,-0.42],[-0.1,0.62,0.5,0,-0.46],[0.34,0.46,0.38,0,-0.34],[0.78,0.18,0.17,0,-0.17],[0.9,0.16,0.16,0,-0.16]],
    add(b,t1,t2,f,c){for(let i=0;i<4;i++)b.add(plate(c,0,0.42-Math.abs(i-1.2)*0.05,-0.42+i*0.22,0.2,0.22,0.06,0.5));b.add(plate(c,0.28,-0.08,-0.3,0.28,0.36,0.14,0.8,-1.8),plate(c,-0.28,-0.08,-0.3,0.28,0.36,0.14,0.8,1.8));t1.add(f(0,0.28,0.1,0.34,0.2,0.1,0.7),f(0,-0.26,0.1,0.3,0.18,0.1,0.7,Math.PI));t2.add(mbox(0.06,0.52,0.34,c,0,0,0.26));
      for(const [x,y,z] of [[1,0.2,-0.3],[1,-0.1,0.05],[1,0.24,0.16],[-1,0.12,-0.12],[-1,-0.12,-0.34],[-1,0.22,0.2]])b.add(mbox(0.03,0.12,0.15,0x4a3020,x*0.28,y,z));b.add(mbox(0.36,0.04,0.06,0x2a1a10,0,-0.1,-0.95));}},
  swordf:{top:0x243a5c,bot:0xb4bcc6,fin:0x1a2b47,w:0.42,h:0.66,cy:0.36,speed:3.4,flee:10,shy:8,hp:20,beat:8,j:[0.4,0.95],
    r:[[-1.05,0.1,0.06,0,-0.06],[-0.7,0.3,0.19,0,-0.19],[-0.2,0.38,0.28,0,-0.28],[0.4,0.27,0.19,0,-0.19],[0.95,0.08,0.06,0,-0.06],[1.1,0.06,0.05,0,-0.05]],
    add(b,t1,t2,f,c){b.add(taper([-2.0,0.02,0.02,0,-0.01],[-1.05,0.1,0.04,0,-0.02],4,2,1,1,0x3a4a60),plate(c,0,0.22,-0.42,0.34,0.55,0.32,0.22),plate(c,0.16,-0.1,-0.5,0.18,0.42,0.24,0.3,-2.2),plate(c,-0.16,-0.1,-0.5,0.18,0.42,0.24,0.3,2.2));t1.add(f(0,-0.15,0.1,0.18,0.24,0.18,0.3,Math.PI));for(const s of [0,1])t2.add(plate(c,0,0,0.14,0.22,0.62,0.36,0.3,s*Math.PI));}},
  shark:{top:0x5b6670,bot:0xd6dadb,fin:0x4d5861,w:0.75,h:0.95,cy:0.5,speed:2.1,flee:6.6,shy:0,hp:36,beat:4,j:[0.55,1.25],
    r:[[-1.6,0.2,0.1,0.02,-0.04],[-1.15,0.56,0.3,0,-0.24],[-0.5,0.76,0.44,0,-0.38],[0.55,0.5,0.32,0,-0.28],[1.25,0.18,0.15,0.02,-0.1],[1.45,0.13,0.12,0.02,-0.08]],
    add(b,t1,t2,f,c){b.add(plate(c,0,0.38,-0.1,0.56,0.6,0.36,0.24),plate(c,0.32,-0.16,-0.45,0.44,0.86,0.46,0.3,-1.95),plate(c,-0.32,-0.16,-0.45,0.44,0.86,0.46,0.3,1.95));t1.add(f(0,0.22,0.35,0.18,0.16,0.12,0.4),f(0,-0.18,0.3,0.18,0.16,0.12,0.4,Math.PI),f(0.1,-0.24,0.02,0.24,0.24,0.14,0.4,-2.5),f(-0.1,-0.24,0.02,0.24,0.24,0.14,0.4,2.5));
      t2.add(plate(c,0,0,0.16,0.34,0.86,0.5,0.3),plate(c,0,0,0.14,0.3,0.5,0.22,0.35,Math.PI));for(const s of [-1,1])for(let i=0;i<4;i++)b.add(mbox(0.02,0.2,0.03,0x39424a,s*(0.32+i*0.014),0.02,-0.95+i*0.1));
      const jaw=new THREE.Group();jaw.position.set(0,-0.12,-1.0);jaw.add(mbox(0.4,0.07,0.42,0xc4c8c9,0,-0.08,-0.14),mbox(0.34,0.03,0.38,0x7a2a2a,0,-0.03,-0.13));for(let i=0;i<5;i++)jaw.add(mbox(0.04,0.07,0.03,0xffffff,-0.14+i*0.07,-0.01,-0.33));b.add(jaw);b.jaw=jaw;}}
};
BFISH.dolphin={top:0x5d7488,bot:0xdbe2e6,fin:0x485b6c,w:0.5,h:0.78,cy:0.4,speed:3.2,beat:5.5,j:[0.35,0.9],
    r:[[-1.02,0.26,0.13,0.01,-0.13],[-0.72,0.46,0.28,0.02,-0.22],[-0.2,0.56,0.35,0.02,-0.3],[0.35,0.42,0.28,0.02,-0.22],[0.9,0.17,0.13,0.01,-0.1],[1.1,0.1,0.07,0,-0.06]],
    add(b,t1,t2,f,c){b.add(taper([-1.32,0.12,0.02,-0.03,-0.08],[-0.98,0.2,0.07,-0.03,-0.12],3,2,1,0.8,0x5d7488),taper([-1.3,0.11,0.02,-0.03,-0.08],[-0.98,0.19,0.07,-0.03,-0.12],4,3,0.8,1,0xdbe2e6),plate(c,0,0.3,-0.02,0.42,0.4,0.3,0.25),plate(c,0.22,-0.14,-0.42,0.26,0.5,0.26,0.4,-2.15),plate(c,-0.22,-0.14,-0.42,0.26,0.5,0.26,0.4,2.15));
      for(const s of [-1,1])t2.add(plate(c,s*0.02,0,0.16,0.3,0.46,0.2,0.3,-s*Math.PI/2));}};
function buildBig(kind){
  const S=BFISH[kind],g=new THREE.Group(),b=new THREE.Group(),t1=new THREE.Group(),t2=new THREE.Group(),up=S.top,lo=S.bot;
  g.rotation.order='YXZ';b.position.y=S.cy;t1.position.z=S.j[0];t2.position.z=S.j[1]-S.j[0];g.add(b);b.add(t1);t1.add(t2);
  for(let i=0;i+1<S.r.length;i++){const p=S.r[i][0]>=S.j[1]?t2:S.r[i][0]>=S.j[0]?t1:b,o=p===t2?S.j[1]:p===t1?S.j[0]:0,q=n=>[S.r[n][0]-o,...S.r[n].slice(1)];p.add(taper(q(i),q(i+1),3,2,1,0.42,up),taper(q(i),q(i+1),4,3,0.5,1,lo));}
  const e=S.r[1],nose=S.r[0];for(const s of [-1,1])b.add(mbox(0.03,0.08,0.08,0x0c0c10,s*(e[1]*0.5*0.86),e[2]*0.34,(e[0]*2+nose[0])/3));
  S.add(b,t1,t2,(x,y,z,l,h,sw,k,rz)=>plate(S.fin,x,y,z,l,h,sw,k,rz),S.fin);
  return {group:g,legs:[],head:new THREE.Group(),tail:t2,bend:[b,t1,t2,S.beat,b.jaw],w:S.w,h:S.h,speed:S.speed};
}
const FRESH=()=>SL.some(s=>s&&BAIT.has(s.t));
const inBoat=(x,y,z)=>{ // inside the hull of a submarine
  for(let i=0;i<4;i++){const b=HULLS.value[i];if(!b.w)continue;const a=x-b.x,c=z-b.z,h=y-b.y;if(h<-1.7||h>9.6||a*a+c*c>420)continue;const t=HULLT.value[i],u=a*t.x-c*t.y,v=a*t.y+c*t.x;if(v>-15.6&&v<18.8&&Math.abs(u)<(h>5?1.8:4))return true;}
  return false;
};
function updateBig(m,dt){
  const S=BFISH[m.kind],P=target(m),me=P===SELF,sh=m.kind==='shark',cy=m.y+m.h*0.5,wat=(a,b,c)=>isWaterAny(getBlock(Math.floor(a),Math.floor(b),Math.floor(c)))&&!inBoat(a,b,c);
  if(!isWaterAny(getBlock(Math.floor(m.x),Math.floor(cy),Math.floor(m.z)))){ // stranded
    m.age=(m.age||0)+dt*1.5;seaLook(m,m.age);m.vy-=20*dt;if(m.onGround){m.vx*=0.8;m.vz*=0.8;if(Math.random()<dt*2){m.vy=3.4;m.vx=(Math.random()-0.5)*3;m.vz=(Math.random()-0.5)*3;m.yaw+=(Math.random()-0.5);}}
    m.dry=(m.dry||0)+dt;moveEnt(m,dt);if(m.dry>12){killMob(m,false);return;}
    m.group.position.set(m.x,m.y,m.z);m.group.rotation.set(0,m.yaw,1.2);return;
  }
  m.dry=0;m.t-=dt;m.flee=Math.max(0,m.flee-dt);m.bite=(m.bite||0)-dt;m.mad=Math.max(0,(m.mad||0)-dt);
  const dx=P.x-m.x,dy=P.y+0.4-cy,dz=P.z-m.z,d=Math.hypot(dx,dy,dz)||1,swims=P.ok&&d<34&&(me?inWater&&!modHook('aboard'):!r_aboard(P)&&isWaterAny(getBlock(Math.floor(P.x),Math.floor(P.y+0.3),Math.floor(P.z))));
  let want=S.speed,turn=2.2;
  if(m.t<=0){ // where to now
    m.t=3+Math.random()*5;m.tyaw=m.lead&&!m.lead.dead&&Math.random()<0.85?Math.atan2(m.x-m.lead.x,m.z-m.lead.z):m.yaw+(Math.random()-0.5)*1.8;
    let up=0,dn=0;while(up<9&&wat(m.x,cy+up+1,m.z))up++;while(dn<12&&wat(m.x,cy-dn-1,m.z))dn++;
    m.vyT=m.kind==='grouper'?(dn>4?-0.6:dn<2?0.3:(Math.random()-0.5)*0.3):up<3?-0.7:dn<3?0.7:(Math.random()-0.5)*1.1;
  }
  if(sh&&swims&&m.hp>9&&(m.mad>0||d<5||(d<20&&(me?FRESH():P.bait)))){ // it has noticed you: first it circles, then it comes
    if(!m.hunt){m.hunt=1;m.ht=2.6+Math.random()*2;m.side=Math.random()<0.5?1:-1;if(me){SND.tone({f:62,dur:0.5,vol:0.26,type:'triangle'});SND.tone({f:66,dur:0.7,vol:0.26,type:'triangle',at:0.55});}else NET.event({t:'shark',to:P.id});}
    if(d<5)m.mad=Math.max(m.mad,7);m.ht-=dt;turn=5;const to=Math.atan2(-dx,-dz);
    if(m.hunt===1){want=4;m.tyaw=to+m.side*(d>8?0.6:d<5?1.9:1.45);m.vyT=Math.max(-1.6,Math.min(1.6,dy*0.6));if(m.ht<=0){m.hunt=2;m.ht=5;}}
    else if(m.hunt===2){
      want=6.4;m.tyaw=to;m.vyT=Math.max(-3.2,Math.min(3.2,dy*2));setEx(m,1);
      const ax=m.x-Math.sin(m.yaw)*1.3-P.x,az=m.z-Math.cos(m.yaw)*1.3-P.z;
      if(m.bite<=0&&(Math.hypot(ax,az)<1.05||d<1.5)&&Math.abs(dy)<1.5){m.bite=1.5;P.hurt(5,m.x,m.z);mobVoice('shark',0.5/(1+d*0.05),false,1,m);m.hunt=3;m.ht=2.4;m.side=-m.side;}
      else if(m.ht<=0){m.hunt=1;m.ht=2;}
    }else{want=5;m.tyaw=to+Math.PI+m.side*0.5;m.vyT=0.4;setEx(m,0);if(m.ht<=0){m.hunt=1;m.ht=1.4+Math.random()*1.6;}}
  }else{
    if(m.hunt){m.hunt=0;setEx(m,0);m.t=0;}
    if(sh&&m.hp<=9&&swims&&d<24)m.flee=Math.max(m.flee,1);
    if(S.shy&&swims&&d<S.shy*(me&&!(Math.hypot(SELFV.vx,SELFV.vz)>4.5)?0.62:1)&&m.flee<0.5){m.flee=1.6;m.tyaw=Math.atan2(dx,dz)+(Math.random()-0.5)*0.8;m.vyT=dy>0?-1.2:1.2;} // who swims slowly gets nearer
    if(m.flee>0){want=S.flee;turn=6;if(sh)m.tyaw=Math.atan2(dx,dz);}
  }
  // not into rock: look ahead, turn to the freer side
  const L=1.6+want*0.35,ray=a=>wat(m.x-Math.sin(a)*L,cy,m.z-Math.cos(a)*L)&&wat(m.x-Math.sin(a)*L*0.55,cy,m.z-Math.cos(a)*L*0.55);
  if(!ray(m.yaw)){const l=ray(m.yaw+0.9),r=ray(m.yaw-0.9);m.dodge=m.dodge||(l&&!r?1:r&&!l?-1:Math.random()<0.5?1:-1);m.tyaw=m.yaw+m.dodge*1.4;turn=6;if(!l&&!r){want*=0.4;m.vyT=wat(m.x,cy+2,m.z)?1.6:-1.2;}}else m.dodge=0;
  if(!wat(m.x,m.y-0.5,m.z))m.vyT=Math.max(m.vyT||0,0.6);else if(!wat(m.x,m.y+m.h+0.5,m.z))m.vyT=Math.min(m.vyT||0,-0.6);
  const k=1-Math.exp(-3.5*dt),da=angDiff(m.tyaw,m.yaw),st=Math.max(-turn,Math.min(turn,da*3))*dt;m.yaw+=st;m.bank=(m.bank||0)+((dt>0?st/dt:0)*-0.12-(m.bank||0))*k;
  m.vx+=(-Math.sin(m.yaw)*want-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*want-m.vz)*k;m.vy+=((m.vyT||0)*(m.flee>0?1.6:1)-m.vy)*k;moveEnt(m,dt);
  m.age=(m.age||0)+dt*(0.5+0.5*want/S.speed);seaLook(m,m.age);m.tilt=(m.tilt||0)+(Math.atan2(m.vy,Math.max(1,want))-(m.tilt||0))*k;
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.set(m.tilt,m.yaw,m.bank);
}
const r_aboard=r=>!!r.j,SELFV=P; // somebody who is in a submarine is out of reach
// ---- dolphins ----
// They live in small schools near the top of the deep sea, leap, and like company: they circle a swimmer, who gets faster beside them,
// and race ahead of boats and submarines. Raw fish makes one lead the way to the nearest wreck or ruin.
const SMALLSEA=k=>SEAKIND.has(k)&&!BIGF.has(k)&&k!=='dolphin'&&k!=='turtle',isDol=m=>m.kind==='dolphin',RAWFISH=t=>t===FISH||t===SALMON||t===TUNA;
const wetAt=(x,y,z)=>isWaterAny(getBlock(Math.floor(x),Math.floor(y),Math.floor(z)));
function spawnDolphins(){
  if(Math.random()>0.15||Math.abs(P.y-SEA)>40||[...MOBS,...ghostMobs()].some(m=>isDol(m)&&near(m.x,m.z,100)))return;
  for(let i=0;i<5;i++)if(dolphinsAt(Math.random()*6.283,26+Math.random()*22))return;
}
function dolphinsAt(a,d){
  const x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d,y=SEA-3;
  for(const [p,q] of [[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const c=chunks.get(ckey(Math.floor(x+p)>>4,Math.floor(z+q)>>4));if(!c||!c.built||!wetAt(x+p,y,z+q)||!wetAt(x+p,y-5,z+q)||inBoat(x+p,y,z+q))return false;}
  let lead=null;const n=2+(Math.random()*3|0),yw=Math.random()*6.283;
  for(let k=0;k<n;k++){const f=spawnMob('dolphin',x+(k%2)*1.8,y-(k>>1)*0.8,z+(k>>1)*2,0,k===2&&Math.random()<0.6);f.lead=lead;f.side=k&1?1:-1;f.rank=k;f.yaw=f.tyaw=yw;lead=lead||f;}
  return true;
}
function dolSplash(m,dt){ // what one hears and sees of it, on every computer
  const wet=wetAt(m.x,m.y+0.4,m.z);
  if(m.wasWet!==undefined&&wet!==m.wasWet&&Math.hypot(m.x-P.x,m.z-P.z)<60&&!(m.splT>0)){
    m.splT=0.25;for(let i=0;i<(wet?3:1);i++)blockParticles(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),WATER);
    SND.from(m.x,m.y,m.z,()=>{splashSound(wet?0.4:0.16);if(!wet)SND.noise({f:1500,q:0.7,dur:0.28,vol:0.16,atk:0.02,sweep:0.5});}); // out: it breathes
  }
  m.wasWet=wet;m.splT=(m.splT||0)-dt;m.snd=(m.snd===undefined?Math.random()*6:m.snd)-dt;
  if(m.snd<=0){m.snd=4+Math.random()*9;if(Math.hypot(m.x-P.x,m.y-P.y,m.z-P.z)<36)mobVoice('dolphin',0.16,false,m.baby?1.3:1,m);}
}
function dolFriend(m){ // the nearest one it likes to be with: who swims, rows, or sails in a submarine; [x, y, z, kind, id]
  let best=null,bd=m.pal?70:38;
  const see=(o,sub,boat,id)=>{const d=Math.hypot(o.x-m.x,o.y-m.y,o.z-m.z)-(m.pal===id?100:0);if(d<bd&&(sub||boat||wetAt(o.x,o.y+0.3,o.z))){bd=d;best=[o.x,o.y,o.z,sub?2:boat?1:0,id];}};
  if((playing||invOpen)&&!dead&&!spec)see(P,!!modHook('aboard'),!!riding,MYID);
  for(const r of REM.values())if(r.dim===DIM&&r.active&&!r.dead)see(r,r_aboard(r),!r_aboard(r)&&!wetAt(r.x,r.y+0.6,r.z)&&wetAt(r.x,r.y-0.6,r.z),r.id);
  return best;
}
function feedDolphin(m,id){ // it knows where something lies
  const l=seaPlaces(m.x,m.z,900).map(q=>[q[1],q[2],Math.hypot(q[1]-m.x,q[2]-m.z)]).filter(q=>q[2]>30).sort((a,b)=>a[2]-b[2]);
  m.pal=id;m.fun=300;m.goal=l[0]||null;m.flee=0;m.jumpT=0.3;
}
function clearOfHull(m,dt){ // a submarine that comes by shoves it aside
  for(let i=0;i<4;i++){const b=HULLS.value[i];if(!b.w)continue;const a=m.x-b.x,c=m.z-b.z,h=m.y-b.y;if(h<-2.5||h>9.6||a*a+c*c>440)continue;const t=HULLT.value[i],u=a*t.x-c*t.y,v=a*t.y+c*t.x,W=h>5?2.6:5.2;
    if(v>-17&&v<20&&Math.abs(u)<W){const s=(u<0?-1:1)*Math.min(W-Math.abs(u),14*dt);m.x+=s*t.x;m.z-=s*t.y;}}
}
function updateDolphin(m,dt){
  const S=BFISH.dolphin,cy=m.y+m.h*0.5,wet=wetAt(m.x,cy,m.z),wat=(a,b,c)=>wetAt(a,b,c)&&!inBoat(a,b,c);
  dolSplash(m,dt);m.age=(m.age||0)+dt;clearOfHull(m,dt);
  if(m.leap||!wet){ // through the air, or on land by mistake
    m.vy-=17*dt;moveEnt(m,dt);m.leapT=(m.leapT||0)+dt;
    if(wet&&m.vy<0||m.leapT>3){m.leap=false;m.leapT=0;}
    if(!wet&&m.onGround){m.vx*=0.8;m.vz*=0.8;if(Math.random()<dt*2.5){let to=Math.random()*6.283;for(let k=0;k<16;k++){const a=k*0.3927;if(wetAt(m.x-Math.sin(a)*4,m.y-0.5,m.z-Math.cos(a)*4)){to=a;break;}}m.yaw=to;m.vy=4.6;m.vx=-Math.sin(to)*3.4;m.vz=-Math.cos(to)*3.4;}}
    m.tilt=Math.atan2(m.vy,Math.max(1.5,Math.hypot(m.vx,m.vz)));seaLook(m,m.age*0.5);m.group.position.set(m.x,m.y,m.z);m.group.rotation.set(m.tilt,m.yaw,0);return;
  }
  m.t-=dt;m.flee=Math.max(0,m.flee-dt);m.fun=(m.fun===undefined?25+Math.random()*30:m.fun)-dt;m.jumpT=(m.jumpT===undefined?2+Math.random()*6:m.jumpT)-dt;
  if(m.fun<-18){m.fun=25+Math.random()*35;m.pal=null;m.goal=null;} // for a while it has its own things to do
  if((m.lookT=(m.lookT||0)-dt)<=0){ // how far up to the air, how far down to the floor
    m.lookT=0.2;let u=0;while(u<14&&wetAt(m.x,cy+u+1,m.z))u++;m.top=getBlock(Math.floor(m.x),Math.floor(cy)+u+1,Math.floor(m.z))===AIR?Math.floor(cy)+u+0.88:null;
    const f=m.flee>0||m.fun<0?null:dolFriend(m);if(f&&m.pal&&f[4]!==m.pal)m.goal=null;
    if(f&&m.fr&&m.fr[4]===f[4]){m.fvx=(m.fvx||0)*0.5+(f[0]-m.fr[0])/0.2*0.5;m.fvz=(m.fvz||0)*0.5+(f[2]-m.fr[2])/0.2*0.5;}else m.fvx=m.fvz=0;m.fr=f;
  }
  const F=m.fr,top=m.top===null||m.top===undefined?cy+3:m.top;let want=S.speed,turn=2.6,ty=top-1.3-(m.rank||0)*0.35+Math.sin(m.age*0.7+(m.rank||0))*0.7,race=false;
  const to=(x,z)=>{m.tyaw=Math.atan2(m.x-x,m.z-z);return Math.hypot(x-m.x,z-m.z);};
  if(m.flee>0){want=9;turn=6;ty=cy-2;}
  else if(F){
    const fs=Math.hypot(m.fvx,m.fvz),R=F[3]===2?7.5:F[3]?3:3.4,dx=F[0]-m.x,dz=F[2]-m.z,d=Math.hypot(dx,dz)||1;turn=4.5;
    if(m.goal&&Math.hypot(m.goal[0]-m.x,m.goal[1]-m.z)<16){m.goal=null;m.fun=20;m.jumpT=0.2;mobVoice('dolphin',0.4,false,1.1,m);hearts(m,3);if(F[4]===MYID)goalDone('dolphin');else NET.event({t:'dolph',to:F[4],s:1});}
    if(m.goal){ // it leads, and waits for who is slow
      const a=Math.atan2(m.goal[0]-F[0],m.goal[1]-F[2]);if(d>20){want=1.4;to(F[0],F[2]);}else{to(F[0]+Math.sin(a)*14,F[2]+Math.cos(a)*14);want=Math.max(3.4,Math.min(12,fs+(14-d)*0.7));}
      ty=Math.min(top-1.2,F[1]+0.8);race=d<14;
    }else if(fs>2.2){ // ahead of the bow and beside it
      const s=(m.side||1)*(R+(m.rank>>1||0)*1.6),q=to(F[0]+m.fvx/fs*(R+3)-m.fvz/fs*s,F[2]+m.fvz/fs*(R+3)+m.fvx/fs*s);want=Math.max(2.5,Math.min(13,fs+(((F[0]-m.x)*m.fvx+(F[2]-m.z)*m.fvz)/fs+R+3)*0.8));if(q<1.5)m.tyaw=Math.atan2(-m.fvx,-m.fvz);
      if(top-F[1]>5)ty=F[1]+1+(m.rank||0)*0.6;race=true;
    }else if(d>R+6){to(F[0],F[2]);want=6;if(top-F[1]>5)ty=F[1]+1;}
    else{const a=Math.atan2(-dx,-dz)+(m.side||1)*0.7;to(F[0]+Math.sin(a)*(R+0.6),F[2]+Math.cos(a)*(R+0.6));want=3.6;ty=Math.min(top-0.9,F[1]+0.9+Math.sin(m.age*0.9+(m.rank||0)*2)*1.3);}
  }else if(m.t<=0){m.t=2+Math.random()*4;m.tyaw=m.lead&&!m.lead.dead?Math.atan2(m.x-m.lead.x-(m.side||1)*2,m.z-m.lead.z):m.yaw+(Math.random()-0.5)*1.4;}
  if(!F&&m.lead&&!m.lead.dead&&Math.hypot(m.lead.x-m.x,m.lead.z-m.z)>9)want=5.5;
  // not into rock and not into a hull: look ahead, turn to the freer side
  const L=1.7+want*0.3,ray=a=>wat(m.x-Math.sin(a)*L,cy,m.z-Math.cos(a)*L)&&wat(m.x-Math.sin(a)*L*0.55,cy,m.z-Math.cos(a)*L*0.55);
  if(!ray(m.yaw)){const l=ray(m.yaw+0.9),r=ray(m.yaw-0.9);m.dodge=m.dodge||(l&&!r?1:r&&!l?-1:Math.random()<0.5?1:-1);m.tyaw=m.yaw+m.dodge*1.4;turn=6;if(!l&&!r){want*=0.4;ty=cy+2;}}else m.dodge=0;
  if(!wat(m.x,m.y-0.6,m.z))ty=Math.max(ty,cy+1);ty=Math.min(ty,top-0.5);
  const k=1-Math.exp(-3.5*dt),st=Math.max(-turn,Math.min(turn,angDiff(m.tyaw,m.yaw)*3))*dt;m.yaw+=st;m.bank=(m.bank||0)+((dt>0?st/dt:0)*0.14-(m.bank||0))*k;
  m.vx+=(-Math.sin(m.yaw)*want-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*want-m.vz)*k;m.vy+=(Math.max(-4,Math.min(4,(ty-cy)*1.6))-m.vy)*k;moveEnt(m,dt);
  if(m.jumpT<=0&&m.top!==null&&top-cy<2.1&&!m.dodge){ // a leap, where it lands in water again and under nobody's keel
    const v=Math.max(6.4,Math.min(11,want)),fx=-Math.sin(m.yaw),fz=-Math.cos(m.yaw);let ok=true;
    for(let q=1;q<=Math.ceil(v*1.25)&&ok;q++){const X=m.x+fx*q,Z=m.z+fz*q;ok=wat(X,top-1,Z)&&wat(X,top-3,Z)&&getBlock(Math.floor(X),Math.floor(top+0.6),Math.floor(Z))===AIR&&getBlock(Math.floor(X),Math.floor(top+2.6),Math.floor(Z))===AIR&&!KAYAKS.some(o=>Math.hypot(o.x-X,o.z-Z)<1.6);}
    m.jumpT=ok?(race?2.5:F?5:7)+Math.random()*(race?3:7):0.5;
    if(ok){m.leap=true;m.leapT=0;m.vx=fx*v;m.vz=fz*v;m.vy=7.6+(top-cy)*0.9+Math.random()*1.4;}
  }
  seaLook(m,m.age*(0.55+0.45*want/S.speed));m.tilt=(m.tilt||0)+(Math.atan2(m.vy,Math.max(1.5,want))-(m.tilt||0))*k;
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.set(m.tilt,m.yaw,m.bank);
}
let graceT=0,grace=false;
const besideDolphin=dt=>{if((graceT-=dt)<=0){graceT=0.25;grace=[...MOBS,...ghostMobs()].some(m=>isDol(m)&&Math.hypot(m.x-P.x,m.y-P.y,m.z-P.z)<9);}return grace;};
// ---- sea turtles ----
// They fly slowly through the shallow sea, come up for air, and now and then crawl up a beach to rest in the sun. Sea grass or kelp: they come, and two get a young one.
function buildTurtle(){
  const g=new THREE.Group(),hd=new THREE.Group(),S=0x55703c,T=0x6a8a48,D=0x3c5230,K=0x8d9c68,B=0xdccf98;g.rotation.order='YXZ';
  g.add(mbox(0.8,0.1,1.0,B,0,0.13,0.02),mbox(0.98,0.12,1.04,D,0,0.22,0),mbox(0.8,0.12,1.24,D,0,0.22,0.02),mbox(0.88,0.1,1.06,S,0,0.32,0),mbox(0.68,0.08,0.86,T,0,0.4,0),mbox(0.42,0.06,0.58,S,0,0.46,0));
  for(const [x,z] of [[0,-0.3],[0,0],[0,0.3]])g.add(mbox(0.24,0.02,0.22,D,x,z?0.445:0.495,z));for(const s of [-1,1])for(const z of [-0.3,0,0.3])g.add(mbox(0.12,0.02,0.2,D,s*0.38,0.372,z));
  g.add(mbox(0.12,0.08,0.16,K,0,0.2,0.68));
  hd.position.set(0,0.27,-0.58);hd.add(mbox(0.2,0.17,0.18,K,0,0,-0.02),mbox(0.27,0.23,0.3,K,0,0.03,-0.22),mbox(0.2,0.05,0.2,D,0,0.155,-0.2),mbox(0.17,0.1,0.07,B,0,-0.02,-0.39),mbox(0.03,0.07,0.07,0x101010,-0.14,0.06,-0.27),mbox(0.03,0.07,0.07,0x101010,0.14,0.06,-0.27));g.add(hd);
  const flip=[[-1,-0.4,1],[1,-0.4,1],[-1,0.46,0],[1,0.46,0]].map(([s,z,f])=>{const o=new THREE.Group();o.position.set(s*(f?0.4:0.34),0.2,z);
    if(f)o.add(mbox(0.34,0.07,0.28,K,s*0.15,0,0),mbox(0.3,0.06,0.24,K,s*0.4,0,0.09),mbox(0.24,0.05,0.18,D,s*0.6,0,0.2));else o.add(mbox(0.2,0.06,0.24,K,s*0.07,0,0.06),mbox(0.16,0.05,0.2,D,s*0.17,0,0.2));g.add(o);return o;});
  return {group:g,legs:[],head:hd,bend:flip,w:0.48,h:0.52,speed:1.3};
}
const isTurt=m=>m.kind==='turtle';
function sandNear(x,z,r){ // a place on a beach to rest: sand under the sky, not far above the water
  for(let i=0;i<14;i++){const a=Math.random()*6.283,d=5+Math.random()*r,X=Math.floor(x+Math.cos(a)*d),Z=Math.floor(z+Math.sin(a)*d);for(let y=SEA+3;y>=SEA;y--){const b=getBlock(X,y,Z);if(b===AIR)continue;if(b===SAND&&getBlock(X,y+1,Z)===AIR)return [X+0.5,y+1.02,Z+0.5];break;}}
  return null;
}
function spawnTurtles(){
  if(Math.random()>0.12||Math.abs(P.y-SEA)>30||[...MOBS,...ghostMobs()].some(m=>isTurt(m)&&near(m.x,m.z,72)))return;
  const land=Math.random()<0.4;
  for(let i=0;i<6;i++){
    const a=Math.random()*6.283,d=18+Math.random()*22,x=Math.floor(P.x+Math.cos(a)*d)+0.5,z=Math.floor(P.z+Math.sin(a)*d)+0.5,c=chunks.get(ckey(Math.floor(x)>>4,Math.floor(z)>>4));if(!c||!c.built)continue;
    if(land){const s=sandNear(x,z,8);if(!s)continue;let w=false;for(let k=0;k<12&&!w;k++)w=wetAt(s[0]+Math.cos(k*0.524)*9,SEA-1,s[2]+Math.sin(k*0.524)*9);if(!w)continue;const m=spawnMob('turtle',...s,0,false);m.mode=2;m.rest=20+Math.random()*50;return;}
    if(!wetAt(x,SEA-2,z)||wetAt(x,SEA-20,z)||inBoat(x,SEA-2,z))continue;
    for(let k=0,n=1+(Math.random()*2.4|0);k<n;k++)spawnMob('turtle',x+k*1.6,SEA-2-Math.random()*0.6,z+k,0,k===2);return;
  }
}
function updateTurtle(m,dt){ // m.mode 0: in the sea, 1: on its way to a beach (m.to), 2: resting there, 3: back to the water
  const T=target(m),cy=m.y+0.25,wet=wetAt(m.x,cy,m.z),wat=(a,b,c)=>wetAt(a,b,c)&&!inBoat(a,b,c);
  m.age=(m.age||0)+dt;m.t-=dt;m.flee=Math.max(0,m.flee-dt);m.air=(m.air===undefined?Math.random()*30:m.air)-dt;clearOfHull(m,dt);
  const busy=m.flee<=0&&animalThink(m,T,dt);let want=m.speed,turn=1.6;
  if((m.snd-=dt)<=0){m.snd=9+Math.random()*14;const q=Math.hypot(SELF.x-m.x,SELF.y-m.y,SELF.z-m.z);if(q<14&&!wetAt(m.x,m.y+1,m.z))mobVoice('turtle',0.22/(1+q*0.2),false,m.pitch,m);}
  if(wet){
    if(wetAt(m.x,cy-2,m.z))m.sea=[m.x,m.z];if(m.mode===3||m.mode===2){m.mode=0;m.t=5+Math.random()*4;m.stay=m.age+80;}
    if((m.lookT=(m.lookT||0)-dt)<=0){m.lookT=0.3;let u=0;while(u<16&&wetAt(m.x,cy+u+1,m.z))u++;m.top=Math.floor(cy)+u+0.88;let l=0;while(l<12&&wetAt(m.x,cy-l-1,m.z))l++;m.low=Math.floor(cy)-l;}
    let ty=m.air<0?m.top-0.15:Math.max(m.low+0.7,Math.min(m.top-1,(m.low+m.top)/2+Math.sin(m.age*0.13+m.phase)*2.5));if(m.air<-5)m.air=25+Math.random()*30; // up for air, then down again
    if(m.flee>0){want=3.6;turn=4;m.mode=0;}
    else if(busy){want=m.state==='walk'?2:0.3;ty=m.love>0?ty:Math.min(m.top-0.2,T.y+0.6);const q=m.love>0&&MOBS.find(o=>o!==m&&isTurt(o)&&o.love>0&&!o.dead&&Math.hypot(o.x-m.x,o.z-m.z)<9);if(q)ty=(m.y+q.y)/2+0.25;}
    else if(m.mode===1){if(m.age>m.till)m.mode=0;m.tyaw=Math.atan2(m.x-m.to[0],m.z-m.to[2]);ty=m.top-0.2;}
    else if(m.t<=0){m.t=4+Math.random()*6;m.tyaw=m.yaw+(Math.random()-0.5)*1.8;if(!m.baby&&!(m.age<m.stay)&&Math.random()<0.12){const s=sandNear(m.x,m.z,26);if(s){m.mode=1;m.to=s;m.till=m.age+60;}}}
    const L=1.4,ray=a=>wat(m.x-Math.sin(a)*L,cy,m.z-Math.cos(a)*L);
    if(!busy&&m.mode!==1&&!ray(m.yaw)){const l=ray(m.yaw+0.9),r=ray(m.yaw-0.9);m.dodge=m.dodge||(l&&!r?1:r&&!l?-1:Math.random()<0.5?1:-1);m.tyaw=m.yaw+m.dodge*1.4;turn=3;want*=0.6;}else m.dodge=0;
    const k=1-Math.exp(-2.2*dt);m.yaw+=Math.max(-turn,Math.min(turn,angDiff(m.tyaw,m.yaw)*2))*dt;want*=0.8+0.35*Math.sin(m.age*2.1); // each stroke pushes
    m.vx+=(-Math.sin(m.yaw)*want-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*want-m.vz)*k;m.vy+=(Math.max(-1.2,Math.min(1.2,(ty-cy)*1.1))-m.vy)*k;moveEnt(m,dt);
    if(m.hitWall&&(m.mode===1||busy)&&m.top-cy<0.9)m.vy=5.4; // over the edge of the beach
    m.tilt=(m.tilt||0)+(Math.atan2(m.vy,1.4)*0.8-(m.tilt||0))*k;
  }else{
    m.vy-=20*dt;want=0;
    if(m.mode===undefined||m.mode===0)m.mode=m.vy<-1&&!m.onGround?0:3;
    if(busy)want=m.state==='walk'?0.8:0;
    else if(m.mode===1){const d=Math.hypot(m.to[0]-m.x,m.to[2]-m.z);m.tyaw=Math.atan2(m.x-m.to[0],m.z-m.to[2]);want=0.7;if(d<0.7||m.age>m.till){m.mode=2;m.rest=25+Math.random()*45;for(let i=0;i<3;i++)blockParticles(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),SAND);}}
    else if(m.mode===2){if((m.rest-=dt)<=0||m.flee>0)m.mode=3;}
    if(m.mode===3&&!busy){ // it knows where it came from, or looks for the nearest water
      if(!m.sea||m.lost>14){m.lost=0;let b=null,bd=1e9;for(let i=0;i<40;i++){const a=Math.random()*6.283,d=2+Math.random()*24,x=m.x+Math.cos(a)*d,z=m.z+Math.sin(a)*d;if(d<bd&&wetAt(x,SEA-1,z)&&getBlock(Math.floor(x),SEA+1,Math.floor(z))===AIR){bd=d;b=[x,z];}}m.sea=b;}
      if(m.sea){m.tyaw=Math.atan2(m.x-m.sea[0],m.z-m.sea[1]);want=m.flee>0?1.3:0.7;}m.lost=(m.lost||0)+dt;
    }
    const k=1-Math.exp(-6*dt);if(want)m.yaw+=Math.max(-1.6,Math.min(1.6,angDiff(m.tyaw,m.yaw)*3))*dt;
    m.vx+=(-Math.sin(m.yaw)*want-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*want-m.vz)*k;moveEnt(m,dt);if(m.hitWall&&m.onGround&&want)m.vy=6.6;m.tilt=(m.tilt||0)*(1-k);
  }
  if(wet||want){m.stroke=(m.stroke||0)+dt*(m.flee>0?2:1);seaLook(m,wet?m.age:m.stroke);}
  m.head.rotation.x=!wet&&!want?-0.12+Math.sin(m.age*0.5)*0.1:0;
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.set(m.tilt,m.yaw,0);
}
function spawnBig(){ // out of sight, where the water is deep enough; which ones depends on the place
  const all=[...MOBS,...ghostMobs()].filter(m=>BIGF.has(m.kind)&&near(m.x,m.z,80));if(all.length>=8)return;
  for(let i=0;i<4;i++){
    const a=Math.random()*6.283,d=26+Math.random()*24,x=Math.floor(P.x+Math.cos(a)*d),z=Math.floor(P.z+Math.sin(a)*d),c=chunks.get(ckey(x>>4,z>>4));if(!c||!c.built)continue;
    const top=heightAt(x,z);if(SEA-top<9)continue;
    const y=Math.min(SEA-3,Math.max(top+2,Math.min(SEA,P.y)+(Math.random()-0.5)*22)),ok=(x,y,z)=>isWaterAny(getBlock(Math.floor(x),Math.floor(y),Math.floor(z)))&&!inBoat(x,y,z);
    const q=seaZone(x,z),r=Math.random(),n=k=>all.filter(m=>m.kind===k).length;
    const kind=q===1||q===2?(r<0.5?'grouper':r<0.8?'tuna':'shark'):q===3?(r<0.65?'tuna':r<0.85?'grouper':'shark'):r<0.42?'tuna':r<0.72?'swordf':'shark';
    if(n(kind)>={tuna:5,grouper:3,swordf:2,shark:2}[kind])continue;
    const yy=kind==='grouper'?top+1.6:y;if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([a,b])=>ok(x+a+0.5,yy+0.4,z+b+0.5)))continue;
    let lead=null;for(let k=0,m=kind==='tuna'?2+(Math.random()*3|0):1;k<m;k++){const f=spawnMob(kind,x+0.5+(k%2)*1.3,yy+(k>>1)*0.9,z+0.5+(k>>1)*1.2,0,false);f.lead=lead;f.yaw=f.tyaw=lead?lead.yaw:f.yaw;lead=lead||f;}
    return;
  }
}
function updateSea(m,dt){
  const P=target(m),wet=isWaterAny(getBlock(Math.floor(m.x),Math.floor(m.y+m.h*0.5),Math.floor(m.z)));
  m.age=(m.age||0)+dt*(m.flee>0?1.8:1);seaLook(m,m.age);
  if(!wet){ // on land it flaps about and suffocates
    m.vy-=20*dt;if(m.onGround){m.vx*=0.8;m.vz*=0.8;if(Math.random()<dt*2.5){m.vy=4;m.vx=(Math.random()-0.5)*3;m.vz=(Math.random()-0.5)*3;m.tyaw=Math.random()*6.283;}}
    m.dry=(m.dry||0)+dt;moveEnt(m,dt);
    if(m.dry>6){killMob(m,false);return;}
  }else{
    m.dry=0;m.t-=dt;if(m.flee>0)m.flee-=dt;
    if(m.t<=0){m.t=1.5+Math.random()*4;m.tyaw=m.lead&&!m.lead.dead&&Math.random()<0.8?Math.atan2(m.x-m.lead.x,m.z-m.lead.z):m.yaw+(Math.random()-0.5)*2.4;m.vyT=(Math.random()-0.5)*0.9;}
    if(P.ok&&m.kind==='fish'&&Math.hypot(P.x-m.x,P.y+0.8-m.y,P.z-m.z)<2.6){m.flee=1.2;m.tyaw=Math.atan2(P.x-m.x,P.z-m.z);}
    const at=(a,b,c)=>isWaterAny(getBlock(Math.floor(a),Math.floor(b),Math.floor(c))),fx=-Math.sin(m.tyaw),fz=-Math.cos(m.tyaw);
    if(!at(m.x+fx*1.1,m.y+0.2,m.z+fz*1.1)){m.tyaw+=1.6*(m.kind==='fish'?1:-1)*Math.min(1,dt*9)+(Math.random()-0.5)*0.4;}
    if(!at(m.x,m.y-0.4,m.z))m.vyT=0.6;else if(!at(m.x,m.y+m.h+0.35,m.z))m.vyT=-0.6;
    m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*(m.flee>0?9:3));
    const puls=m.kind==='squid'?0.45+0.55*Math.max(0,Math.sin(m.age*2.6)):1,sp=m.speed*puls*(m.flee>0?3:1),k=1-Math.exp(-4*dt);
    m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*k;m.vy+=((m.vyT||0)*(m.flee>0?2:1)-m.vy)*k;
    moveEnt(m,dt);
  }
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
  if(m.kind==='fish')m.group.rotation.z=wet?0:1.4;
}
const ELDK=200; // the cell at the elder's place says that it was beaten
function updateGuardian(m,dt){
  const P=target(m,1),e=m.ex&1,cy=m.y+m.h*0.5,wet=isWaterAny(getBlock(Math.floor(m.x),Math.floor(cy),Math.floor(m.z)));
  m.age=(m.age||0)+dt;seaLook(m,m.age);m.atk-=dt;m.t-=dt;
  if(m.mon&&(m.monT=(m.monT||0)-dt)<=0){m.monT=2;if(cget(...m.mon,ELDK)){m.dead=true;return;}}
  const dx=P.x-m.x,dy=P.y+1-cy,dz=P.z-m.z,d=Math.hypot(dx,dy,dz)||1,h=P.ok&&d<(e?20:15)?raycastVox(m.x,cy,m.z,dx/d,dy/d,dz/d,d):null,see=P.ok&&d<(e?20:15)&&!(h&&isSolid(h.b)&&h.t<d-0.3);
  if(see&&m.atk<=0){
    if(!(m.ex&2))setEx(m,m.ex|2);
    m.ch=(m.ch||0)+dt;
    if(m.ch>(e?2.8:2.2)){m.ch=0;m.atk=e?2:1.6+Math.random();setEx(m,m.ex&~2);P.hurt(e?8:5,m.x,m.z);mobVoice('guardian',0.5/(1+d*0.05),true,e?0.6:1,m);}
  }else if(m.ex&2&&!see){m.ch=0;setEx(m,m.ex&~2);m.atk=0.6;}
  const k=1-Math.exp(-4*dt);
  if(!wet){m.vy-=20*dt;if(m.onGround){m.vx*=0.8;m.vz*=0.8;if(Math.random()<dt*2){m.vy=4.5;m.vx=(Math.random()-0.5)*3;m.vz=(Math.random()-0.5)*3;}}}
  else{
    if(m.t<=0){m.t=2+Math.random()*3;m.tyaw=m.yaw+(Math.random()-0.5)*2.6;m.vyT=(Math.random()-0.5)*0.9;}
    let sp=m.speed*(e?0.7:1);
    if(see){m.tyaw=Math.atan2(-dx,-dz);m.vyT=Math.max(-1,Math.min(1,dy*0.5));sp*=d<4.5?-1:m.ex&2?0.15:d>9?1.2:0.2;}
    const at=(a,b,c)=>isWaterAny(getBlock(Math.floor(a),Math.floor(b),Math.floor(c))),q=(m.w+0.5)*Math.sign(sp),fx=-Math.sin(m.yaw)*q,fz=-Math.cos(m.yaw)*q;
    if(!at(m.x+fx,cy,m.z+fz)){if(see)sp=0;else m.tyaw+=2*Math.min(1,dt*9);}
    if(!at(m.x,m.y-0.3,m.z))m.vyT=0.5;else if(!at(m.x,m.y+m.h+0.3,m.z))m.vyT=-0.5;
    m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*(see?7:3));
    m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*k;m.vy+=((m.vyT||0)-m.vy)*k;
  }
  moveEnt(m,dt);m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
// the ray of a guardian: thin and violet at first, thick and yellow when it is about to burn you
const RAYS=new Map(),rayGeo=new THREE.BoxGeometry(1,1,1);rayGeo.translate(0,0,0.5);let tiredT=0,tired=false;
function updateRays(dt){
  for(const m of [...MOBS,...ghostMobs()])if(m.kind==='guardian'&&m.ex&2&&!m.dead){
    let r=RAYS.get(m);if(!r){const o=new THREE.Mesh(rayGeo,new THREE.MeshBasicMaterial({transparent:true,opacity:0.75,depthWrite:false,fog:false}));scene.add(o);RAYS.set(m,r={o,t:0,s:0});}
    const e=target(m,1),b=m.y+m.h*0.55,q=Math.min(1,(r.t+=dt)/(m.ex&1?2.8:2.2)),fx=-Math.sin(m.yaw)*m.w,fz=-Math.cos(m.yaw)*m.w;r.on=true;
    r.o.visible=e.ok;r.o.position.set(m.x+fx,b,m.z+fz);r.o.lookAt(e.x,e.y+(e===SELF?0.9:1.1),e.z);
    r.o.scale.set(0.04+q*0.09,0.04+q*0.09,Math.hypot(e.x-m.x-fx,e.y+1-b,e.z-m.z-fz));r.o.material.color.setHSL(0.78-q*0.62,0.9,0.6+0.12*Math.sin(r.t*30));
    if((r.s-=dt)<=0){r.s=0.3;const v=0.16/(1+Math.hypot(m.x-P.x,m.z-P.z)*0.07);SND.tone({p:[m.x,undefined,m.z],f:180+q*420,dur:0.34,vol:v,type:'sawtooth',filter:900+q*900,vibF:14,vibD:14});}
  }
  for(const [m,r] of RAYS)if(r.on)r.on=false;else{scene.remove(r.o);r.o.material.dispose();RAYS.delete(m);}
  if((tiredT-=dt)<=0){tiredT=0.5;const was=tired;tired=survival&&!dead&&[...MOBS,...ghostMobs()].some(m=>m.kind==='guardian'&&m.ex&1&&!m.dead&&Math.hypot(m.x-P.x,m.y-P.y,m.z-P.z)<45);if(tired&&!was)toast('An elder guardian makes your arms heavy');}
}
function spawnSea(){ // schools of fish and lone squid, where the water is deep enough
  if(DIM!==0)return;
  spawnPillagers();spawnWitch();spawnBig();spawnDolphins();spawnTurtles();
  const n=MOBS.filter(m=>SMALLSEA(m.kind)).length+ghostMobs().filter(g=>SMALLSEA(g.kind)&&near(g.x,g.z,60)).length;
  if(n>=12)return;
  for(let i=0;i<5;i++){
    const a=Math.random()*6.283,d=10+Math.random()*26,x=Math.floor(P.x+Math.cos(a)*d),z=Math.floor(P.z+Math.sin(a)*d),c=chunks.get(ckey(x>>4,z>>4));
    if(!c||!c.built)continue;
    const rv=riverInfo(x,z),s=waterSurfY(x,rv&&rv.rel<1?Math.max(SEA,rv.surf):SEA,z);if(s===null||Math.abs(s-P.y)>48)continue;
    let y=Math.floor(s),deep=0;while(isWaterAny(getBlock(x,y-deep,z)))deep++;
    if(deep<3)continue;
    if(Math.random()<0.2){if(deep>3)spawnMob('squid',x+0.5,y-2.5,z+0.5,0,false);return;}
    const ex=Math.random()<0.45?0:Math.random()<0.4?1:2+(Math.random()*4|0);let lead=null;
    for(let k=0,m=2+(Math.random()*4|0);k<m;k++){const f=spawnMob('fish',x+0.3+Math.random()*0.4,y-1-Math.random()*(deep-2),z+0.3+Math.random()*0.4,ex,false);f.lead=lead;lead=lead||f;}
    return;
  }
}
// ---- shulkers guard the End cities ----
const SHDEAD=new Set();
function updateShulker(m,dt){
  const P=target(m),d=Math.hypot(P.x-m.x,P.y-m.y,P.z-m.z);
  m.atk-=dt;let open=0;
  if(P.ok&&d<17){
    m.tyaw=Math.atan2(m.x-P.x,m.z-P.z);m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*4);
    open=m.atk<1.4?1:0;
    if(m.atk<=0){m.atk=2.6+Math.random()*2;if(PROJ.filter(p=>p.orb).length<6)shootOrb(m);}
  }else m.atk=Math.max(m.atk,1);
  if((m.ex&1)!==open){setEx(m,open);if(d<20)SND.noise({f:open?700:400,q:1,dur:0.12,vol:0.12});}
  m.x=m.x0=m.x0===undefined?m.x:m.x0;m.z=m.z0=m.z0===undefined?m.z:m.z0;m.vx=m.vz=0;m.vy=Math.max(-20,m.vy-24*dt);moveEnt(m,dt);
  if(m.y<-12)m.dead=true;
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function spawnGuards(){
  const c=Math.hypot(P.x,P.z)>150&&endCityAt(Math.floor(P.x/ER),Math.floor(P.z/ER));
  if(!c)return;
  for(const g of c.guard){
    const k=g.join();
    if(SHDEAD.has(k)||!near(g[0],g[2],48))continue;
    const q=chunks.get(ckey(Math.floor(g[0])>>4,Math.floor(g[2])>>4));if(!q||!q.built)continue;
    if([...MOBS,...ghostMobs()].some(m=>m.kind==='shulker'&&Math.hypot(m.x-g[0],m.y-g[1],m.z-g[2])<3))continue;
    if([...REM.values()].some(r=>r.dim===2&&r.active&&r.id<MYID&&Math.hypot(r.x-g[0],r.z-g[2])<48))continue; // the other player's computer looks after it
    if(isSolid(getBlock(Math.floor(g[0]),Math.floor(g[1]),Math.floor(g[2]))))continue;
    spawnMob('shulker',g[0],g[1]+0.02,g[2],0,false).post=k;
  }
}
const RAIDERS=new Set(['pillager','vindic','evoker','ravager']);
function buildIllager(kind){ // ex: 1 captain, 2 on a raid, 4 weapon up
  const g=new THREE.Group(),skin=0x949c9c,robe=kind==='pillager'?0x4a3a3e:kind==='vindic'?0x3a4448:0x26262c,own=[];
  const legs=makeLegs(g,[[-0.12,0],[0.12,0]],0.2,0.6,0.6,kind==='evoker'?0x26262c:0x2e3a44);
  g.add(mbox(0.5,0.84,0.32,robe,0,1.0,0));
  if(kind==='evoker'){g.add(mbox(0.52,0.5,0.34,robe,0,0.4,0));g.add(mbox(0.1,1.1,0.02,0xd0b040,0,0.8,-0.175));}else g.add(mbox(0.52,0.12,0.34,0x6a4a2c,0,0.72,0));
  const hp=new THREE.Group();hp.position.set(0,1.42,0);
  hp.add(mbox(0.46,0.56,0.46,skin,0,0.28,0));hp.add(mbox(0.12,0.24,0.14,0x848c8c,0,0.12,-0.28));hp.add(mbox(0.36,0.06,0.03,0x22262a,0,0.38,-0.235));
  for(const s of [-1,1]){hp.add(mbox(0.09,0.05,0.02,0xf0f0f0,s*0.11,0.31,-0.235));hp.add(mbox(0.05,0.05,0.025,kind==='evoker'?0x7a3ab0:0x1e4a3a,s*0.09,0.31,-0.237));}
  if(kind==='pillager')hp.add(mbox(0.48,0.12,0.48,0x33282c,0,0.52,0));
  g.add(hp);
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*0.34,1.36,0);a.add(mbox(0.17,0.68,0.2,robe,0,-0.28,0));a.add(mbox(0.15,0.12,0.17,skin,0,-0.66,0));g.add(a);return a;});
  if(kind!=='evoker'){const w=new THREE.Mesh(buildBlockGeo(kind==='pillager'?XBOW:TOOL0+6),entMat),h=new THREE.Group();w.scale.setScalar(0.66);w.rotation.z=kind==='pillager'?-Math.PI/4:Math.PI*0.25;h.rotation.y=Math.PI/2;h.position.set(0,-0.72,-0.12);h.add(w);arms[1].add(h);}
  return {group:g,legs,head:hp,arms,w:0.3,h:1.95,speed:kind==='vindic'?1.25:kind==='evoker'?0.8:1.05,look(ex){
    for(const m of own){m.parent.remove(m);m.geometry.dispose();}own.length=0;
    const up=ex&4;arms[0].rotation.x=kind==='pillager'?(up?1.35:0.25):kind==='evoker'?(up?2.6:0.1):0.15;arms[1].rotation.x=kind==='pillager'?(up?1.5:0.35):kind==='evoker'?(up?2.6:0.1):up?2.3:0.5;
    if(ex&1)for(const [w,h,d,c,x,y,z] of [[0.06,1.9,0.06,0x6a4a2c,0,1.7,0.24],[0.8,0.06,0.06,0x6a4a2c,0,2.62,0.24],[0.74,1.1,0.03,0xe8e8e8,0,2.06,0.24],[0.4,0.4,0.05,0x8a9292,0,2.2,0.24],[0.1,0.06,0.06,0x22262a,-0.09,2.26,0.24],[0.1,0.06,0.06,0x22262a,0.09,2.26,0.24],[0.74,0.12,0.05,0x33282c,0,1.6,0.24]]){const m=mbox(w,h,d,c,x,y,z);g.add(m);own.push(m);}
  }};
}
function buildRavager(){
  const g=new THREE.Group(),c=0x6a6660,legs=makeLegs(g,[[-0.48,-0.6],[0.48,-0.6],[-0.48,0.75],[0.48,0.75]],0.36,1.0,1.0,0x5a5650);
  g.add(mbox(1.2,1.05,1.0,c,0,1.5,-0.45));g.add(mbox(1.05,0.9,1.1,0x7a766e,0,1.42,0.55));g.add(mbox(1.24,0.12,0.7,0x3a2a24,0,2.06,-0.2));g.add(mbox(0.8,0.2,0.6,0x5a3a2c,0,2.16,-0.2));
  const hp=new THREE.Group();hp.position.set(0,1.75,-0.95);
  hp.add(mbox(0.84,0.95,0.8,c,0,0,-0.4));hp.add(mbox(0.24,0.4,0.2,0x8a867c,0,-0.12,-0.88));hp.add(mbox(0.7,0.16,0.5,0x4a4642,0,-0.52,-0.5));
  for(const s of [-1,1]){hp.add(mbox(0.14,0.5,0.16,0xd8d0b8,s*0.42,0.55,-0.5));hp.add(mbox(0.14,0.16,0.3,0xd8d0b8,s*0.42,0.74,-0.66));hp.add(gbox(0.14,0.09,0.03,0xb03028,s*0.22,0.16,-0.815));}
  g.add(hp);return {group:g,legs,head:hp,w:0.75,h:2.2,speed:0.95};
}
function buildWarden(){
  const g=new THREE.Group(),b=new THREE.Group(),c=0x0e3440,legs=makeLegs(b,[[-0.28,0],[0.28,0]],0.36,0.82,0.36,0x0a2832),arms=[];g.add(b);
  b.add(mbox(1.12,1.3,0.66,c,0,1.47,0));b.add(mbox(0.62,0.62,0.05,0x061a22,0,1.62,-0.34));
  const ribs=[];for(const s of [-1,1])for(let i=0;i<3;i++)b.add(gbox(0.26,0.07,0.06,0xcfc6a0,s*0.3,1.42+i*0.2,-0.37));
  const heart=gbox(0.24,0.24,0.05,0x39e6e0,0,1.6,-0.375);b.add(heart);
  for(const s of [-1,1]){const a=new THREE.Group();a.position.set(s*0.76,2.0,0);a.add(mbox(0.4,1.72,0.42,0x123e4a,0,-0.76,0));a.add(gbox(0.42,0.2,0.44,0x1a6a74,0,-1.5,0));b.add(a);arms.push(a);}
  const hp=new THREE.Group();hp.position.set(0,2.12,0);hp.add(mbox(0.98,0.92,0.62,c,0,0.42,0));hp.add(gbox(0.62,0.16,0.04,0x04121a,0,0.2,-0.325));
  for(const s of [-1,1]){hp.add(gbox(0.42,0.5,0.06,0x1f8f96,s*0.66,0.84,0));hp.add(gbox(0.14,0.3,0.05,0x5cf0e6,s*0.82,1.1,0));}
  b.add(hp);
  const glow=()=>{heart.scale.setScalar(1.5);setTimeout(()=>heart.scale.setScalar(1),180);};
  const flap=(t,sp)=>{arms[0].rotation.x=Math.sin(t*3)*0.12;arms[1].rotation.x=-Math.sin(t*3)*0.12;};
  return {group:g,legs,arms,head:hp,glow,flap,w:0.55,h:2.85,speed:0.85};
}
const isPet=m=>(m.kind==='wolf'||m.kind==='cat'||m.kind==='parrot')&&!!(m.ex&1);
const MOBHP={hghast:20,breeze:30,parrot:6,panda:20,warden:250,bee:10,cat:10,fox:10,rabbit:3,piglin:16,zpig:20,hoglin:40,strider:20,slime:4,witch:26,pillager:24,vindic:24,evoker:24,ravager:90,wskel:20,magma:4,ghast:10,fish:3,tuna:10,grouper:16,swordf:20,shark:36,dolphin:10,turtle:20,squid:10,guardian:30,shulker:30,sheep:8,pig:10,cow:10,chicken:4,enderman:40,blaze:20,zombie:20,creeper:20,skeleton:20,spider:16,cspider:12,wither:150,wolf:8,horse:22,villager:20,golem:100};
const MODEL={hghast:buildHappy,breeze:buildBreeze,parrot:buildParrot,panda:buildPanda,warden:buildWarden,bee:buildBee,cat:buildCat,fox:buildFox,rabbit:buildRabbit,piglin:()=>buildPiglin(false),zpig:()=>buildPiglin(true),hoglin:buildHoglin,strider:buildStrider,slime:buildSlime,witch:buildWitch,pillager:()=>buildIllager('pillager'),vindic:()=>buildIllager('vindic'),evoker:()=>buildIllager('evoker'),ravager:buildRavager,wskel:()=>buildSkeleton(true),magma:buildMagma,ghast:buildGhast,fish:buildFish,tuna:()=>buildBig('tuna'),grouper:()=>buildBig('grouper'),swordf:()=>buildBig('swordf'),shark:()=>buildBig('shark'),dolphin:()=>buildBig('dolphin'),turtle:buildTurtle,squid:buildSquid,guardian:buildGuardian,shulker:buildShulker,wolf:buildWolf,horse:buildHorse,villager:buildVillager,golem:buildGolem,sheep:buildSheep,pig:buildPig,cow:buildCow,chicken:buildChicken,enderman:buildEnderman,blaze:buildBlaze,zombie:buildZombie,creeper:buildCreeper,skeleton:()=>buildSkeleton(),spider:()=>buildSpider(),cspider:()=>buildSpider(true),wither:buildWither};
function spawnMob(kind,x,y,z,ex,young){
  const hostile=HOSTILE.has(kind),b=pack(MODEL[kind]());
  const baby=young!==undefined?young:!hostile&&kind!=='bee'&&kind!=='villager'&&kind!=='golem'&&Math.random()<0.2;
  if(ex===undefined)ex=kind==='sheep'?[0,0,0,0,0,0,0,0,0,0,0,0,0,9,9,8][Math.random()*16|0]:kind==='horse'?Math.random()*6|0:kind==='rabbit'?Math.random()*4|0:kind==='parrot'?(Math.random()*5|0)<<2:0;
  if(b.look)b.look(ex);
  if(baby)b.group.scale.setScalar(0.55);else if(b.base)b.group.scale.setScalar(b.base);
  if(kind==='strider'){ex|=8;if(b.look)b.look(ex);}
  const m={kind:kind,x:x,y:y,z:z,vx:0,vy:0,vz:0,
    yaw:Math.random()*6.283,state:'idle',
    t:1+Math.random()*3,snd:4+Math.random()*10,flee:0,phase:Math.random()*6,
    onGround:false,hitWall:false,dead:false,hostile:hostile,
    hp:MOBHP[kind]||8,aggro:false,atk:0,tpT:4+Math.random()*4,
    baby:baby,pitch:baby?1.6:1,graze:0,grazed:false,
    w:baby?b.w*0.6:b.w,h:baby?b.h*0.58:b.h,
    speed:baby?b.speed*1.1:b.speed,slowFall:kind==='chicken',
    group:b.group,legs:b.legs,head:b.head,rods:b.rods,tail:b.tail,glow:b.glow,tent:b.tent,bend:b.bend,look:b.look,arms:b.arms,body:b.body,sp:b.sp,flap:b.flap,sway:b.sway,open:b.open,ex,dim:DIM};
  if(kind==='guardian'){sizeMob(m);if(ex&1)m.hp=80;}
  if(isBlob(kind)){sizeMob(m);m.hp=[1,4,16][ex&3]||4;}
  m.tyaw=m.yaw;
  b.group.position.set(x,y,z);
  scene.add(b.group);
  MOBS.push(m);
  return m;
}
function endermanTeleport(m){
  const P=target(m);
  blockParticles(Math.floor(m.x),Math.floor(m.y+1),Math.floor(m.z),OBSIDIAN);
  for(let tries=0;tries<20;tries++){
    const bx2=Math.floor((m.aggro?P.x:m.x)+(Math.random()-0.5)*20);
    const bz2=Math.floor((m.aggro?P.z:m.z)+(Math.random()-0.5)*20);
    let by=-1;
    for(let y=Math.min(WH-4,Math.floor(m.y)+8);y>2;y--){
      if(isSolid(getBlock(bx2,y,bz2))&&getBlock(bx2,y+1,bz2)===AIR&&
         getBlock(bx2,y+2,bz2)===AIR&&getBlock(bx2,y+3,bz2)===AIR){by=y;break;}
    }
    if(by<0)continue;
    m.x=bx2+0.5;m.y=by+1.02;m.z=bz2+0.5;m.vx=m.vy=m.vz=0;
    break;
  }
  blockParticles(Math.floor(m.x),Math.floor(m.y+1),Math.floor(m.z),OBSIDIAN);
  SND.tone({f:520,dur:0.25,vol:0.25,type:'sawtooth',slide:0.35,filter:1200});
}
function updateBreeze(m,dt){ // leaps about and shoots wind
  const P=target(m),dx=P.x-m.x,dz=P.z-m.z,dy=P.y+0.9-m.y-1.3,d=Math.hypot(dx,dz),sees=P.ok&&d<22;m.phase+=dt*3;m.rods[0].rotation.y+=dt*7;m.rods[1].rotation.y-=dt*5;
  m.jp=(m.jp===undefined?1:m.jp)-dt;m.atk-=dt;m.vy-=22*dt;if(inWaterAt(m))m.vy=Math.max(m.vy,2);
  if(sees)m.yaw=Math.atan2(-dx,-dz);
  if(m.onGround){
    const k=Math.exp(-7*dt);m.vx*=k;m.vz*=k;
    if(m.jp<=0){const a=sees?Math.atan2(dz,dx)+(d<4?Math.PI:0)+(Math.random()-0.5)*2.4:Math.random()*6.283,v=sees?5+Math.random()*3:2;m.vx=Math.cos(a)*v;m.vz=Math.sin(a)*v;m.vy=8+Math.random()*2.5;m.jp=1.3+Math.random()*1.6;SND.noise({p:[m.x,undefined,m.z],f:800,q:0.8,dur:0.2,vol:0.2/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.1),sweep:1.8});}
  }
  if(sees&&m.atk<=0&&d>1.5){m.atk=1.8+Math.random()*1.2;const l=Math.hypot(dx,dy,dz)||1,q=[m.x+dx/l*0.7,m.y+1.3,m.z+dz/l*0.7,dx,dy,dz].map(v=>Math.round(v*100)/100);if(!raycastSolid(q[0],q[1],q[2],dx/l,dy/l,dz/l,l-0.8)){if(P===SELF)shootWind(...q,false);else NET.event({t:'wind',to:P.id,q});}}
  moveEnt(m,dt);m.group.position.set(m.x,m.y+Math.sin(m.phase)*0.05,m.z);m.group.rotation.y=m.yaw;
  m.snd-=dt;if(m.snd<0){m.snd=4+Math.random()*7;mobVoice('breeze',0.25/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.12),false,1,m);}
}
const raycastSolid=(x,y,z,dx,dy,dz,l)=>{const h=raycastVox(x,y,z,dx,dy,dz,l);return !!h&&isSolid(h.b);};
function updateBlaze(m,dt){
  const P=target(m),dead=!P.ok;
  const dx=P.x-m.x,dz=P.z-m.z,dy=(P.y+1.4)-(m.y+1.0);
  const d=Math.hypot(dx,dz);
  let tx=0,tz=0,ty=0.3;
  if(d<30&&!dead){
    const want=7;
    const dir=d>want?1:(d<want-2?-0.6:0);
    tx=dx/(d||1)*m.speed*dir;
    tz=dz/(d||1)*m.speed*dir;
    ty=Math.max(-1.5,Math.min(2.2,dy*0.8));
    m.yaw=Math.atan2(-dx,-dz);
  }else{
    m.t-=dt;
    if(m.t<=0){m.t=2+Math.random()*3;m.tyaw=Math.random()*6.283;}
    tx=-Math.sin(m.tyaw)*0.5;tz=-Math.cos(m.tyaw)*0.5;
    ty=Math.sin(performance.now()*0.001+m.phase)*0.4;
  }
  const bl=1-Math.exp(-3*dt);
  m.vx+=(tx-m.vx)*bl;m.vz+=(tz-m.vz)*bl;m.vy+=(ty-m.vy)*bl;
  moveEnt(m,dt);
  m.phase+=dt*3;
  m.rods[0].rotation.y+=dt*2.2;
  m.rods[1].rotation.y-=dt*1.7;
  m.rods[0].position.y=0.35+Math.sin(m.phase)*0.08;
  m.rods[1].position.y=0.85+Math.sin(m.phase+2)*0.08;
  m.atk-=dt;
  if(m.atk<=0&&d<18&&d>2&&!dead){
    m.atk=2.6+Math.random();
    shootFireball(m.x,m.y+1.15,m.z,dx,dy,dz);
  }
  m.snd-=dt;
  if(m.snd<=0){
    m.snd=5+Math.random()*8;
    if(d<24)SND.noise({f:2400,q:0.6,dur:0.3,vol:0.3/(1+d*0.12),type:'highpass'});
  }
  m.group.position.set(m.x,m.y,m.z);
  m.group.rotation.y=m.yaw;
}
function removeMob(m){
  scene.remove(m.group);
  m.group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
}
function moveEnt(m,dt){
  m.onGround=false;m.hitWall=false;
  let v=m.vx*dt;m.x+=v;collide(m,m.w,m.h,0,v);
  v=m.vz*dt;m.z+=v;collide(m,m.w,m.h,2,v);
  v=m.vy*dt;m.y+=v;collide(m,m.w,m.h,1,v);
}
const inWaterAt=m=>isWaterAny(getBlock(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z)));
function burning(m,dt){ // true if it died of it
  if(!(m.fire>0))return false;
  m.fire-=dt;m.burnT=(m.burnT||0)+dt;
  if(Math.random()<dt*7)blockParticles(Math.floor(m.x),Math.floor(m.y+m.h*0.6),Math.floor(m.z),LAVA);
  if(inWaterAt(m))m.fire=0;
  else if(m.burnT>=1){m.burnT=0;damageMob(m,1,!!m.fireBy);}
  return !!m.dead;
}
function updateMob(m,dt){
  if(m.ridden)return;
  if(m.kind==='hghast')return updateHappy(m,dt);if(m.kind==='blaze')return updateBlaze(m,dt);if(m.kind==='breeze')return updateBreeze(m,dt);
  if(m.kind==='bee')return updateBee(m,dt);if(m.kind==='parrot')return updateParrot(m,dt);
  if(m.kind==='slime'&&burning(m,dt))return;
  if(isBlob(m.kind))return updateMagma(m,dt);
  if(m.kind==='strider')return updateStrider(m,dt);
  if(m.kind==='ghast')return updateGhast(m,dt);
  if(m.kind==='wither')return updateWither(m,dt);
  if(m.kind==='guardian')return updateGuardian(m,dt);
  if(m.kind==='dolphin')return updateDolphin(m,dt);
  if(m.kind==='turtle')return updateTurtle(m,dt);
  if(BIGF.has(m.kind))return updateBig(m,dt);
  if(SEAKIND.has(m.kind))return updateSea(m,dt);
  if(m.kind==='shulker')return updateShulker(m,dt);
  if(burning(m,dt))return;
  const P=target(m),dead=!P.ok,damagePlayer=P.hurt;
  m.t-=dt;
  if(m.t<=0){
    if(m.state==='walk'){m.state='idle';m.t=1.5+Math.random()*3;}
    else{m.state='walk';m.tyaw=Math.random()*Math.PI*2;m.t=2+Math.random()*3.5;}
  }
  const daylight=DIM===0&&AMB.value>0.5&&(getLight(Math.floor(m.x),Math.floor(m.y+1.2),Math.floor(m.z))>>4)>=14;
  let hold=false;
  if(m.kind==='skeleton'){
    const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);
    m.atk-=dt;
    if(d<17&&!dead){
      const sees=(()=>{const ey=P.y+1.3-(m.y+1.5),l=Math.hypot(dx,ey,dz)||1,h=raycastVox(m.x,m.y+1.5,m.z,dx/l,ey/l,dz/l,l-0.4);return !h||!isSolid(h.b);})();
      m.aggro=true;m.flee=0;m.state='walk';
      m.tyaw=Math.atan2(-dx,-dz)+(d<4?Math.PI:0);
      if(sees&&d>=4&&d<13)hold=true;
      if(sees&&m.atk<=0){
        m.atk=1.8+Math.random()*0.8;m.yaw=Math.atan2(-dx,-dz);
        const v=24,t=d/v,ty=(P.y+1.1)-(m.y+1.45)+10*t*t,j=0.05*d;
        shootArrow(m.x+dx/(d||1)*0.5,m.y+1.45,m.z+dz/(d||1)*0.5,dx+(Math.random()-0.5)*j,ty+(Math.random()-0.5)*j*0.6,dz+(Math.random()-0.5)*j,v,3,false);
      }
    }else m.aggro=false;
  }
  if(m.kind==='warden'){hold=wardenThink(m,dt);if(m.dead)return;m.sw=Math.max(0,(m.sw||0)-dt*3);if(m.arms)m.arms.forEach(a=>a.rotation.x=m.sw>0?Math.sin(m.sw*Math.PI)*2.2:m.arms[0]===a?Math.sin(m.phase)*0.3:-Math.sin(m.phase)*0.3);}
  if(m.kind==='witch')hold=witchThink(m,P,dt);
  if(m.kind==='piglin'||m.kind==='zpig')hold=pigThink(m,P,dt);
  if(m.kind==='hoglin')hogThink(m,P,dt);
  if(RAIDERS.has(m.kind))hold=raiderThink(m,P,dt);
  if(SPIDERS.has(m.kind)){
    const dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz);
    if(d<14&&!dead&&(!daylight||m.hp<16))m.aggro=true;else if(d>22||daylight&&m.hp>=16)m.aggro=false;
    if(m.aggro&&!dead){
      m.state='walk';m.flee=0;m.tyaw=Math.atan2(-dx,-dz);m.atk-=dt;
      if(d>2.2&&d<4.5&&m.onGround&&m.atk<=0.3){m.vy=6;m.vx=dx/d*6;m.vz=dz/d*6;m.atk=0.9;}
      if(d<1.6&&Math.abs(P.y-m.y)<1.6&&m.atk<=0.4){m.atk=1.3;if(m.kind==='cspider')damagePlayer(2,m.x,m.z,[9,7,0]);else damagePlayer(2,m.x,m.z);}
    }
  }
  if(m.kind==='enderman'){
    const dxp=P.x-m.x,dzp=P.z-m.z,dp=Math.hypot(dxp,dzp);
    if(m.aggro&&!dead){
      m.state='walk';m.flee=0;
      m.tyaw=Math.atan2(-dxp,-dzp);
      m.atk-=dt;
      if(dp<1.9&&m.atk<=0){m.atk=1.2;damagePlayer(3,m.x,m.z);}
    }
    m.tpT-=dt;
    const inFl=isFluid(getBlock(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z)));
    if(m.tpT<=0||inFl){
      m.tpT=3+Math.random()*4;
      endermanTeleport(m);
      if(inFl)damageMob(m,1,false);
    }
    if(daylight&&!m.aggro&&Math.random()<dt*0.25){
      endermanTeleport(m);m.dead=true;
    }
  }
  if(m.kind==='zombie'||m.kind==='wskel'){
    const dxp=P.x-m.x,dzp=P.z-m.z,dp=Math.hypot(dxp,dzp);
    if(dp<16&&!dead)m.aggro=true;
    if(m.aggro&&!dead){
      m.state='walk';m.flee=0;
      m.tyaw=Math.atan2(-dxp,-dzp);
      m.atk-=dt;
      if(dp<(m.kind==='wskel'?2:1.7)&&Math.abs(P.y-m.y)<2.2&&m.atk<=0){m.atk=1.3;if(m.arms)m.sw=1;if(m.kind==='wskel')damagePlayer(5,m.x,m.z,[FX_WITHER,8,0]);else damagePlayer(3,m.x,m.z);}
    }
    if(m.kind==='wskel'){m.sw=Math.max(0,(m.sw||0)-dt*3.5);m.arms[1].rotation.x=0.7+Math.sin(m.sw*Math.PI)*1.5;}
  }
  if(m.kind==='zombie'||m.kind==='skeleton'){
    if(daylight&&!inWaterAt(m)){
      m.burn=(m.burn||0)+dt;
      if(Math.random()<dt*6)blockParticles(Math.floor(m.x),Math.floor(m.y+1.2),Math.floor(m.z),LAVA);
      if(m.burn>4){
        SND.noise({f:2500,q:0.6,dur:0.4,vol:0.2,type:'highpass'});
        killMob(m,false);
        return;
      }
    }
  }
  if(m.kind==='creeper'){
    const dxp=P.x-m.x,dzp=P.z-m.z,dp=Math.hypot(dxp,dzp);
    const cat=[...MOBS,...ghostMobs()].find(o=>o.kind==='cat'&&Math.hypot(o.x-m.x,o.z-m.z)<7);
    if(dp<13&&!dead)m.aggro=true;
    if(cat){m.aggro=false;m.fuseOn=false;m.flee=0.6;m.state='walk';m.tyaw=Math.atan2(cat.x-m.x,cat.z-m.z);}
    if(m.aggro&&!dead){
      m.state='walk';m.flee=0;
      m.tyaw=Math.atan2(-dxp,-dzp);
    }
    if(m.aggro&&!dead&&dp<2.9){
      if(!m.fuseOn){
        m.fuseOn=true;m.fuse=1.5;
        SND.noise({f:5000,q:0.4,dur:1.5,vol:0.35,type:'highpass'});
      }
    }else if(m.fuseOn&&dp>5.5){m.fuseOn=false;}
    if(m.fuseOn){
      m.fuse-=dt;
      m.group.scale.setScalar(1+Math.max(0,1.5-m.fuse)*0.22*(0.5+0.5*Math.sin(m.fuse*24)));
      if(m.fuse<=0){
        const bx=m.x,by=m.y,bz=m.z;
        m.dead=true;
        const ii=MOBS.indexOf(m);
        if(ii>=0){removeMob(m);MOBS.splice(ii,1);}
        explode(bx,by+0.7,bz,m.ex&1?5:3);
        return;
      }
    }else m.group.scale.setScalar(1);
  }
  if(m.kind==='villager'){villagerThink(m,P,dt);if(m.dead)return;}
  else if(m.kind==='golem')golemThink(m,P,dt);
  else if(m.kind==='wolf'||m.kind==='cat')wolfThink(m,P,dt);
  else if(m.kind==='fox')foxThink(m,P,dt);
  else if(m.kind==='rabbit')rabbitThink(m,P,dt);
  else if(m.kind==='panda')pandaThink(m,P,dt);
  else if(!m.hostile)animalThink(m,P,dt);
  if(m.flee>0)m.flee-=dt;
  m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*(m.flee>0?8:3.5));
  let walking=m.state==='walk'||m.flee>0;
  if(m.graze>0||m.fuseOn||hold)walking=false;
  const sp=walking?m.speed*(m.flee>0?2.6:m.aggro?(m.kind==='golem'?2.4:2.9):1):0;
  const bl=1-Math.exp(-8*dt);
  m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*bl;
  m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*bl;
  const fb=getBlock(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z));
  const fluid=isFluid(fb);
  if(fb===WEB&&!SPIDERS.has(m.kind)){const q=Math.exp(-20*dt);m.vx*=q;m.vz*=q;}
  if(isWaterAny(fb)){
    const fv=currentAt(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z));
    if(fv){m.vx+=fv[0]*10*dt;m.vz+=fv[1]*10*dt;}
  }
  if(fluid)m.vy+=(1.8-m.vy)*Math.min(1,dt*3);
  else{m.vy-=24*dt;if(m.vy<-46)m.vy=-46;}
  if(m.slowFall&&m.vy<-2.2)m.vy=-2.2;
  const wasG=m.onGround;
  if(m.blocked&&walking&&!fluid){if(SPIDERS.has(m.kind))m.vy=3.2;else if(wasG)m.vy=7;}
  moveEnt(m,dt);m.blocked=m.hitWall;
  if(m.y<-12)m.dead=true;
  // legs
  const amp=walking?0.55:0;
  m.phase+=sp*dt*5;
  for(let i=0;i<m.legs.length;i++){
    const tgt=Math.sin(m.phase+(i%2)*Math.PI)*amp;
    m.legs[i].rotation.x+=(tgt-m.legs[i].rotation.x)*Math.min(1,dt*10);
  }
  // head watches nearby player
  const dx=P.x-m.x,dz=P.z-m.z,d2=dx*dx+dz*dz;
  let hy=0;
  if(d2<36)hy=Math.max(-0.9,Math.min(0.9,angDiff(Math.atan2(-dx,-dz),m.yaw)));
  m.head.rotation.y+=(hy-m.head.rotation.y)*Math.min(1,dt*6);
  // sheep graze: head down, grass becomes dirt
  if(m.graze>0){
    m.graze-=dt;
    m.head.rotation.x+=(-0.85-m.head.rotation.x)*Math.min(1,dt*6);
    if(!m.grazed&&m.graze<1.0){
      m.grazed=true;
      const gx=Math.floor(m.x),gy=Math.floor(m.y-0.5),gz=Math.floor(m.z);
      if(getBlock(gx,gy,gz)===GRASS){
        setBlockLive(gx,gy,gz,DIRT);
        blockSound(GRASS,'break');
        if(m.ex&16)setEx(m,m.ex&15); // the wool grows back
      }
    }
    if(m.graze<=0)m.grazed=false;
  }else{
    m.head.rotation.x+=(0-m.head.rotation.x)*Math.min(1,dt*6);
    if(m.kind==='sheep'&&m.state==='idle'&&m.onGround&&m.flee<=0&&Math.random()<dt*0.04){
      const gx=Math.floor(m.x),gy=Math.floor(m.y-0.5),gz=Math.floor(m.z);
      if(getBlock(gx,gy,gz)===GRASS)m.graze=1.8;
    }
  }
  // ambient voice
  m.snd-=dt;
  if(m.snd<=0){
    m.snd=7+Math.random()*12;
    const d=Math.hypot(SELF.x-m.x,SELF.z-m.z);
    if(d<26)mobVoice(m.kind,0.35/(1+d*0.12),false,m.pitch,m);
  }
  m.group.position.set(m.x,m.y,m.z);
  m.group.rotation.y=m.yaw;
}
function flashMob(g){
  g.traverse(o=>{
    if(o.isMesh){
      if(!o.userData.om)o.userData.om=o.material;
      o.material=flashMat;
    }
  });
  setTimeout(()=>{
    g.traverse(o=>{if(o.isMesh&&o.userData.om)o.material=o.userData.om;});
  },100);
}
const HEAVY=new Set(['shark','hghast','warden','ravager','guardian','golem','ghast','wither']);
const FIREPROOF=new Set(['hghast','breeze','warden','zpig','strider','wither','blaze','magma','ghast','wskel']);
function damageMob(m,dmg,fromPlayer,src,fx){ // src: the remote player who hit it, if any; fx: {x,z of the hitter, k knock back, f seconds of fire}
  if(m.dead||m.ridden||(m.kind==='wither'&&(m.ch>0||!fromPlayer)))return;
  if(isPet(m)&&fromPlayer&&!src&&!fx)return; // never hit your own dog by accident
  if(m.kind==='warden'&&fromPlayer){const id=src&&src.id||MYID;m.ang=m.ang||{};m.ang[id]=Math.max(m.ang[id]||0,110);m.calm=0;if(!(m.ex&3)){setEx(m,m.ex|2);m.roar=1;m.boom=4;}} // it knows who that was
  if(fromPlayer&&m.kind==='bee')angerBees(m.x,m.y,m.z);
  if(fromPlayer&&fx&&fx.f&&!FIREPROOF.has(m.kind)){m.fire=Math.max(m.fire||0,fx.f);m.fireBy=true;}
  if(fromPlayer&&m.kind==='villager'){const g=MOBS.find(o=>o.kind==='golem');if(g)g.angry=15;}
  if(fromPlayer&&m.kind==='golem')m.angry=20;
  if(fromPlayer&&m.kind==='shark')m.mad=22;
  if(fromPlayer&&(m.kind==='piglin'||m.kind==='zpig'))angerPigs(m.x,m.z,m.kind,18);
  if(fromPlayer&&m.kind==='wolf'&&!(m.ex&1))for(const o of MOBS)if(o.kind==='wolf'&&!(o.ex&1)&&Math.hypot(o.x-m.x,o.z-m.z)<16)o.aggro=true;
  m.hp-=dmg;
  flashMob(m.group);
  mobVoice(m.kind,0.4,true,m.pitch,m);
  if(m.hp<=0){killMob(m,fromPlayer,src);return;}
  if(fx||src){ // not when it only burns
    const q=fx||src,ax=m.x-q.x,az=m.z-q.z,l=Math.hypot(ax,az)||1,kb=HEAVY.has(m.kind)?0.1:1+(fx&&fx.k?fx.k*0.6:0);
    m.vx=ax/l*7*kb;m.vz=az/l*7*kb;m.vy=HEAVY.has(m.kind)||m.kind==='shulker'||SEAKIND.has(m.kind)?0:4.6;
    if(m.hostile||m.kind==='golem'||m.kind==='wolf')m.aggro=true;
    else if(m.kind!=='bee'){
      m.flee=2.5;m.state='walk';m.t=Math.max(m.t,2.5);
      m.tyaw=Math.atan2(-ax,-az);
    }
  }
  if(m.kind==='enderman'&&Math.random()<0.5)m.tpT=0;
}
function killMob(m,fromPlayer,src){
  unrope(m,true);
  m.dead=true;
  const col=m.kind==='slime'?SLIMEB:m.kind==='blaze'||m.kind==='magma'?LAVA:m.kind==='breeze'?SNOW:m.kind==='wskel'?COAL:m.kind==='ghast'?SNOW:m.kind==='enderman'?OBSIDIAN:m.kind==='zombie'?MOSSY:m.kind==='creeper'?LEAVES:m.kind==='skeleton'?BONEMEAL:SPIDERS.has(m.kind)||m.kind==='wither'?COAL:DIRT;
  blockParticles(Math.floor(m.x),Math.floor(m.y+m.h*0.5),Math.floor(m.z),col);
  if(src)NET.event({t:'loot',to:src.id,k:m.kind,x:m.x,y:m.y,z:m.z,e:m.ex|0,b:m.baby?1:0});
  else mobLoot(m.kind,m.x,m.y,m.z,fromPlayer,m.ex,m.baby);
  if(m.camp&&(m.ex&1||m.kind==='witch')){CAMPT.set(m.camp.k,performance.now()+12e5);NET.event({t:'camp',k:m.camp.k});}
  if(m.kind==='guardian'&&m.ex&1&&m.mon)cput(...m.mon,ELDK,1); // this one does not come back
  if(m.keep&&isPet(m))toast('Your '+(m.kind==='wolf'?'dog':m.kind)+' died');if(m.home)BEEDEAD.set(m.home.join(),performance.now()+3e5);
  if(m.post){SHDEAD.add(m.post);NET.event({t:'guard',k:m.post});}
  if((m.kind==='villager'||m.kind==='golem')&&HOME)VDEAD.set(vkey(HOME)+(m.kind==='golem'?'g':m.ex&63),performance.now()+9e5);
  const i=MOBS.indexOf(m);
  if(i>=0){removeMob(m);MOBS.splice(i,1);}
  if(isBlob(m.kind)&&(m.ex&3)&&MOBS.length<60)for(let i=0,n=2+(Math.random()*2|0);i<n;i++){const o=spawnMob(m.kind,m.x+(Math.random()-0.5)*m.w,m.y+0.1,m.z+(Math.random()-0.5)*m.w,(m.ex&3)-1,false);o.vy=4;o.vx=(Math.random()-0.5)*5;o.vz=(Math.random()-0.5)*5;o.atk=0.8;}
}
const LOOT={turtle:[[SEAG,0,2]],breeze:[[BRROD,1,2]],panda:[[BAMB,0,2]],warden:[[SCULK,4,9],[SENS,1,2],[ECHO,1,2]],rabbit:[[RABBIT,0,1],[LEATHER,0,1]],cat:[[STRING,0,2]],piglin:[[GOLDI,0,1]],zpig:[[ROTTEN,0,1]],hoglin:[[PORK,2,4],[LEATHER,0,1]],strider:[[STRING,2,5]],witch:[[GLOWSTONE,0,1],[REDST,0,2],[GUNPOW,0,1],[BOTTLE,0,2],[SPEYE,0,1],[STICK,0,2]],pillager:[[ARROW,0,3],[EMERALD,0,1]],vindic:[[EMERALD,0,1]],evoker:[[EMERALD,0,1]],ravager:[[LEATHER,0,3]],guardian:[[PSHARD,0,2],[PCRYST,0,1],[FISH,0,1]],wither:[[STAR,1,1]],cspider:[[STRING,0,2],[SPEYE,0,1]],wskel:[[COAL,0,1],[BONE,0,2]],magma:[[MCREAM,0,1]],ghast:[[GTEAR,1,1],[GUNPOW,0,2]],fish:[[FISH,1,1]],tuna:[[TUNA,1,2]],grouper:[[GROUPF,1,2]],swordf:[[SWORDF,1,3]],shark:[[SHARKM,1,3],[STOOTH,0,2]],squid:[[INK,1,3]],shulker:[[SHELL,0,1],[PEARL,0,1],[ROCKET,1,3]],sheep:[[WOOLW,1,1],[MUTTON,1,2]],pig:[[PORK,1,3]],cow:[[BEEF,1,3],[LEATHER,0,2]],chicken:[[CHICK,1,1],[FEATHER,0,2]],zombie:[[ROTTEN,0,2]],
  skeleton:[[BONE,0,2],[ARROW,0,2]],spider:[[STRING,0,2],[SPEYE,0,1]],creeper:[[GUNPOW,0,2]],enderman:[[PEARL,1,1]],blaze:[[ROD,1,2]],horse:[[LEATHER,0,2]],golem:[[IRONI,3,5],[POPPY,0,2]]};
function mobLoot(kind,x,y,z,fromPlayer,ex,baby){
  if(!fromPlayer||!survival)return;
  if(baby)return;
  if((kind==='horse'||kind==='strider')&&ex&16)spawnDrop(x,y+0.5,z,SADDLE);if(kind==='hghast'&&ex&16)spawnDrop(x,y+0.5,z,HARN);
  if(kind==='zpig'&&Math.random()<0.12)spawnDrop(x,y+0.5,z,GOLDI);
  if(kind==='magma'&&!(ex&3)){spawnXp(x,y+0.4,z,1);return;}
  if(kind==='slime'){spawnXp(x,y+0.4,z,1+(ex&3));if(!(ex&3)){const n=(Math.random()*(3+(TOOL[heldT()]&&TOOL[heldT()].k===3?elv(heldE(),2):0)))|0;if(n)spawnDrop(x,y+0.3,z,SLIMEI,undefined,undefined,n);}return;}
  spawnXp(x,y+0.6,z,MOB_XP[kind]!==undefined?MOB_XP[kind]:HOSTILE.has(kind)?5:1+(Math.random()*3|0));
  const luck=TOOL[heldT()]&&TOOL[heldT()].k===3?elv(heldE(),2):0;
  if(kind==='zombie'&&Math.random()<0.05+luck*0.02)spawnDrop(x,y+0.6,z,Math.random()<0.5?CARROT:POTATO);
  if(kind==='witch')goalDone('witch');
  if(kind==='evoker')spawnDrop(x,y+0.6,z,TOTEM);
  if(kind==='ravager')spawnDrop(x,y+0.6,z,SADDLE);
  if(kind==='pillager'&&Math.random()<0.08+luck*0.02)spawnDrop(x,y+0.6,z,XBOW,undefined,undefined,1,(Math.random()*300)|0);
  if(kind==='pillager'&&ex&1){goalDone('captain');if(!(ex&2)){addFx(FX_OMEN,1200,0);toast('Bad Omen: raiders will follow you into the next village');}}
  if(kind==='wskel'&&Math.random()<0.08+luck*0.03)spawnDrop(x,y+0.6,z,SKULL);
  if(kind==='wither'){goalDone('wither');chatLine(null,'You defeated the Wither');NET.event({t:'boss'});spawnDrop(x,y+0.5,z,STAR);return;}
  if(kind==='guardian'&&ex&1){spawnXp(x,y+0.6,z,20);spawnDrop(x,y+0.5,z,TRIDENT);spawnDrop(x,y+0.5,z,WSPONGE);spawnDrop(x,y+0.5,z,PCRYST,undefined,undefined,3);}
  const nd=DROPS.length;if(BIGF.has(kind)){goalDone('hunt');if(kind==='shark')goalDone('shark');}
  for(let [t,a,b] of LOOT[kind]||[]){if(kind==='fish'&&ex===1)t=SALMON;if(kind==='sheep'&&t===WOOLW){if(ex&16)continue;t=WOOLW+Math.min(9,ex&15);}b+=luck;const n=a+(Math.random()*(b-a+1)|0);if(n)spawnDrop(x,y+0.5,z,t,undefined,undefined,n);}
  if(SEAKIND.has(kind)&&performance.now()<reelT)for(const d of DROPS.slice(nd))d.reel=6;
}
let reelT=0; // until then what dies hangs on the line of the spear gun
function punchMob(m){
  const sw=TOOL[heldT()]&&TOOL[heldT()].k===3,e=sw?heldE():0,d=strike()+(elv(e,0)?0.5+elv(e,0)*0.5:0),fx={x:P.x,z:P.z,k:elv(e,4),f:elv(e,3)*4};
  if(isPet(m)&&!m.ghost)return;
  setFoe(m);const tri=heldT()===TRIDENT&&SEAKIND.has(m.kind)?2.5*elv(heldE(),0):0;
  if(m.ghost||m.isPlayer)hitRemote(m,d+tri,fx);
  else damageMob(m,d+tri,true,null,fx);
  SND.noise({f:RND(600,850),q:1,dur:0.06,vol:0.26});SND.tone({f:RND(105,135),dur:0.09,vol:0.32,slide:0.55});if(sw)SND.noise({f:3400,q:1.2,dur:0.1,vol:0.09,sweep:0.6}); // a fist, or a blade
}
const HOSTILE=new Set(['breeze','warden','piglin','zpig','hoglin','slime','witch','pillager','vindic','evoker','ravager','wskel','magma','ghast','shulker','enderman','blaze','zombie','creeper','skeleton','spider','cspider','wither','guardian']);
function darkAt(x,y,z){ // torches keep monsters away
  const c=chunks.get(ckey(x>>4,z>>4));
  if(!c||!c.built)return false;
  const q=getLight(x,y,z);
  return (q&15)<5&&(q>>4)*(AMB.value<0.35?0.3:1)<5;
}
const slimy=(x,z)=>hash2((x>>4)*13+5,(z>>4)*7-3)<0.12; // in one part in eight slimes live deep down
function spawnHostile(x,y,z,cave){
  if((cave?y<64&&slimy(x,z):swampAt(x,z))&&Math.random()<0.5){if(MOBS.filter(m=>m.kind==='slime').length<6)spawnMob('slime',x+0.5,y+0.02,z+0.5,Math.random()*3|0,false);return;}
  if(Math.random()<0.03&&!cave&&!MOBS.some(m=>m.kind==='witch')){spawnMob('witch',x+0.5,y+0.02,z+0.5,0,false);return;}
  const n=k=>MOBS.filter(m=>m.kind===k).length,r=Math.random();
  const k=r<0.32?'zombie':r<0.6?'skeleton':r<0.8?'spider':r<0.95||cave?'creeper':'enderman';
  if(n(k)<(k==='enderman'?2:4))spawnMob(k,x+0.5,y+0.02,z+0.5);
}
function spawnInCaves(){
  for(let i=0;i<4;i++){
    const a=Math.random()*Math.PI*2,d=14+Math.random()*24,x=Math.floor(P.x+Math.cos(a)*d),z=Math.floor(P.z+Math.sin(a)*d);
    let y=Math.floor(P.y-10+Math.random()*20);
    const air=q=>getBlock(x,q,z)===AIR;
    if(y<2||y>WH-4||!air(y))continue;
    for(let k=0;k<10&&y>2&&air(y-1);k++)y--;
    if(air(y-1)||!isOpaque(getBlock(x,y-1,z))||!air(y+1)||(getLight(x,y,z)>>4)>7||!darkAt(x,y,z)||inCity(x,y,z)||inTrial(x,y,z))continue;
    spawnHostile(x,y,z,true);return;
  }
}
function updateMagma(m,dt){ // sits, then leaps at you; the bigger, the harder
  const P=target(m),dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz),k=m.ex&3,s=MAGSIZE[k]||1,see=P.ok&&d<18;
  m.atk-=dt;m.t-=dt;
  const fl=isFluid(getBlock(Math.floor(m.x),Math.floor(m.y+0.2),Math.floor(m.z)));
  if(m.onGround||fl){
    const f=Math.exp(-10*dt);m.vx*=f;m.vz*=f;
    if(m.air){m.air=false;m.sq=-0.35;m.t=(see?0.5:1.6)+Math.random()*0.8;const v=0.3/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.15);if(v>0.05)mobVoice(m.kind,v,false,1.4-k*0.3,m);}
    if(m.t<=0){
      const a=see?Math.atan2(-dx,-dz):Math.random()*6.283,sp=see?4.6+k:2.5;
      m.tyaw=a;m.yaw=a;m.vx=-Math.sin(a)*sp;m.vz=-Math.cos(a)*sp;m.vy=7+k*1.1;m.air=true;m.t=1;m.sq=0.25;
    }
  }
  if(fl)m.vy+=(3-m.vy)*Math.min(1,dt*4);else m.vy=Math.max(-40,m.vy-24*dt);
  moveEnt(m,dt);if(m.y<-12)m.dead=true;
  m.sq=(m.sq||0)*Math.exp(-6*dt);
  if(P.ok&&m.atk<=0&&d<m.w+0.55&&P.y<m.y+m.h+0.2&&P.y+P.h>m.y){m.atk=0.9;if(m.kind==='magma'||k)P.hurt(m.kind==='slime'?k*2:[2,4,6][k]||4,m.x,m.z);}
  m.body.scale.set(s*(1-m.sq*0.5),s*(1+m.sq),s*(1-m.sq*0.5));
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function buildHappy(){ // a friendly ghast; the harness has goggles and a rug for four
  const g=new THREE.Group(),hp=new THREE.Group(),k=0x5a5a62,h=new THREE.Group();hp.position.y=2.0;hp.add(mbox(2.6,2.6,2.6,0xf6f4ee,0,0,0));
  for(const s of [-1,1]){hp.add(mbox(0.34,0.34,0.04,k,s*0.6,0.1,-1.31));hp.add(mbox(0.3,0.14,0.04,0xf0b8b0,s*0.95,-0.3,-1.31));}hp.add(mbox(0.7,0.1,0.04,k,0,-0.42,-1.31));for(const s of [-1,1])hp.add(mbox(0.1,0.14,0.04,k,s*0.38,-0.34,-1.31));
  h.add(mbox(2.7,0.08,2.7,0xb03a34,0,1.32,0));h.add(mbox(2.2,0.02,2.2,0xe8c060,0,1.37,0));for(const s of [-1,1]){h.add(mbox(0.06,2.0,0.5,0xb03a34,s*1.32,0.35,0));h.add(mbox(0.86,0.6,0.1,0x7a5430,s*0.55,0.85,-1.36));h.add(mbox(0.6,0.36,0.04,0x9fd4ea,s*0.55,0.85,-1.42));}hp.add(h);
  const tent=[];for(let i=0;i<9;i++){const t=new THREE.Group(),l=0.5+((i*37)%5)*0.1;t.position.set((i%3-1)*0.8,-1.3,((i/3|0)-1)*0.8);t.add(mbox(0.28,l,0.28,i%2?0xe6e4de:0xf0eee8,0,-l/2,0));tent.push(t);hp.add(t);}
  g.add(hp);h.visible=false;return {group:g,legs:[],head:hp,sway:tent,open:new THREE.Group(),w:1.3,h:3.3,speed:2,look(ex){h.visible=!!(ex&16);}};
}
const SEATS=[[0,-0.75],[-0.75,0.35],[0.75,0.35],[0,1]],SEATY=3.38,seatAt=(m,i)=>{const s=Math.sin(m.yaw),c=Math.cos(m.yaw),[a,b]=SEATS[i];return [m.x+a*c+b*s,m.y+SEATY,m.z-a*s+b*c];};
const floorUnder=(x,y,z,n)=>{for(let q=Math.floor(y);q>y-n;q--){const t=getBlock(Math.floor(x),q,Math.floor(z));if(isSolid(t)||isWaterAny(t))return q+1;}return null;};
function updateHappy(m,dt){ // floats about slowly; with a harness on it waits near the ground
  if(m.baby&&(m.grow=(m.grow===undefined?240:m.grow)-dt)<=0)growUp(m);
  const P=target(m),wait=m.ex&16||(P.ok&&Math.hypot(P.x-m.x,P.z-m.z)<7),fl=floorUnder(m.x,m.y,m.z,24);m.t-=dt;m.phase+=dt;m.snd-=dt;
  if(m.t<=0||m.hitWall){m.t=3+Math.random()*4;m.tyaw=m.hitWall?m.tyaw+2:Math.random()*6.283;}
  const v=wait?0:1.2,k=1-Math.exp(-1.5*dt),want=(fl===null?(m.y<8?m.y+1:m.y-3):fl+(wait?0.7:4))+Math.sin(m.phase*0.8)*0.15;m.vx+=(-Math.sin(m.yaw)*v-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*v-m.vz)*k;m.vy+=(Math.max(-2,Math.min(1.5,want-m.y))-m.vy)*k;if(!wait)m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt);
  moveEnt(m,dt);ghastLook(m,m.phase,false);m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
  if(m.snd<0){m.snd=7+Math.random()*12;mobVoice('hghast',0.25/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.1),false,m.baby?1.5:1,m);}
}
function sitCam(dt,fast){ // what everybody who sits up there has in common
  camera.position.set(P.x,P.y+P.eye,P.z);camera.rotation.set(pitch,yaw,0);lookBack();curFov+=((fast?80:72)-curFov)*Math.min(1,dt*6);setFov();
  iframe-=dt;lastDmgT+=dt;regenT+=dt;P.wind=undefined;if(survival&&food>=18&&hp<20&&regenT>=4){regenT=0;hp++;tire(6);updateHearts();}
}
const safeBelow=(x,y,z)=>{for(let q=Math.floor(y);q>y-6;q--){const t=getBlock(Math.floor(x),q,Math.floor(z));if(isLavaAny(t))return false;if(isSolid(t)||isWaterAny(t))return true;}return false;};
function stepOff(m){ // beside it, if there is ground near and no lava
  const off=(x,y,z)=>{P.x=x;P.y=y;P.z=z;P.vx=P.vy=P.vz=0;P.onGround=false;P.wind=-1e9;keys.KeyC=false;return true;};
  for(const [a,b] of [[2,0],[-2,0],[0,2],[0,-2],[0,0]])for(const y of [m.y+0.1,m.y+1.1])if(!bodyHits(m.x+a,y,m.z+b,PW,PH)&&safeBelow(m.x+a,y,m.z+b))return off(m.x+a,y,m.z+b);
  keys.KeyC=false;toast('You cannot get off here. Fly lower, over solid ground');return false;
}
function flyHappy(dt){ // the one who climbed on first steers: W where you look, Space up
  const m=mount;let f=0,s=0,u=0;if(!invOpen){f=(keys.KeyW?1:0)-(keys.KeyS?0.5:0)-joyY;s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joyX;u=keys.Space?1:0;}
  const fast=(keys.ShiftLeft||keys.ShiftRight||sprintLatch)&&f>0,v=fast?11:7,k=1-Math.exp(-2.2*dt),cp=Math.cos(pitch),bob=Math.sin(m.phase*0.9)*0.12;m.phase+=dt;
  if(f||s)m.yaw+=angDiff(yaw,m.yaw)*Math.min(1,dt*2.5);m.tyaw=m.yaw;
  m.vx+=((-Math.sin(yaw)*f*cp+Math.cos(yaw)*s)*v-m.vx)*k;m.vz+=((-Math.cos(yaw)*f*cp-Math.sin(yaw)*s)*v-m.vz)*k;m.vy+=(Math.max(-v,Math.min(v,Math.sin(pitch)*f*v+u*6+bob))-m.vy)*k;if(m.y>WH+20)m.vy=Math.min(m.vy,0);if(m.y<3||isFluid(getBlock(Math.floor(m.x),Math.floor(m.y+1),Math.floor(m.z))))m.vy=Math.max(m.vy,2);
  const h=m.h;m.h=SEATY+1.5;moveEnt(m,dt);m.h=h;ghastLook(m,m.phase,false);m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;[P.x,P.y,P.z]=seatAt(m,0);P.vx=m.vx;P.vz=m.vz;P.vy=0;P.onGround=true;
  sitCam(dt,fast);if([...REM.values()].some(r=>r.sit&&r.dim===DIM&&Math.hypot(r.x-m.x,r.y-m.y-SEATY,r.z-m.z)<1.9))goalDone('sky4');
  if(keys.KeyC&&stepOff(m)){mount=null;m.ridden=false;m.vx=m.vz=m.vy=0;}
  return true;
}
const offB=()=>isTouch?PX.c.out:'C';
let pass=null; // I sit behind somebody who flies: whose it is, which one, where
function boardPass(m){
  const r=REM.get(m.owner);if(!r||!r.sit||r.dim!==DIM||Math.hypot(r.x-m.x,r.z-m.z)>4||Math.abs(r.y-m.y-SEATY)>3)return false;
  const free=[1,2,3].find(i=>{const [x,,z]=seatAt(m,i);return ![...REM.values()].some(q=>q!==r&&q.sit&&q.dim===DIM&&Math.abs(q.y-m.y-SEATY)<2&&Math.hypot(q.x-x,q.z-z)<0.6);});if(!free){toast('No room left up there');return true;}
  pass={o:m.owner,n:m.n,seat:free,lost:0};P.fly=false;P.glide=false;P.rip=null;keys={};mineHeld=placeHeld=false;toast('You fly along with '+r.name+'. '+offB()+' gets off');goalDone('sky4');SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});return true;
}
function boardBoat(k){ // the bench behind somebody who rows
  const r=REM.get(k.owner);if(!r||r.dim!==DIM)return false;
  if(inRear(k,r)){toast('No room left in it');return true;}
  pass={o:k.owner,n:k.n,boat:true,lost:0,yaw:k.group.rotation.y};P.fly=false;P.glide=false;P.rip=null;keys={};mineHeld=placeHeld=false;
  toast('You sit behind '+r.name+'. SPACE gets out');SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});return true;
}
function outOfBoat(){
  const r=REM.get(pass.o),m=r&&r.dim===DIM&&r.ents.get(pass.n);pass=null;keys={};
  if(m)leaveBoat({x:m.x,y:m.y,z:m.z});SND.tone({f:300,dur:0.1,vol:0.16,type:'triangle',slide:0.6});
}
function rideBoat(dt){
  const r=REM.get(pass.o),m=r&&r.dim===DIM&&r.ents.get(pass.n);
  if(dead||P.fly||(!m&&(pass.lost+=dt)>2.5)){pass=null;P.vx=P.vy=P.vz=0;return false;}
  if(m){const w=m.group.rotation.y;
    if([...REM.values()].some(q=>q.boat&&q.boat[2]&&q.boat[0]===pass.o&&q.boat[1]===pass.n&&q.dim===DIM&&!q.dead&&q.id<MYID)){pass=null;toast('Somebody else was quicker');return false;}
    if(Math.hypot(m.x-P.x,m.z-P.z)>60){pass=null;return false;}
    pass.lost=0;[P.x,P.y,P.z]=benchAt(m,w,REAR);turnHead(w,angDiff(w,pass.yaw));pass.yaw=w;}
  P.vx=P.vy=P.vz=0;P.onGround=true;sitCam(dt,false);
  if(keys.KeyC||keys.ShiftLeft||keys.ShiftRight)outOfBoat();
  return true;
}
function ridePass(dt){
  if(pass.boat)return rideBoat(dt);
  const r=REM.get(pass.o),m=r&&r.dim===DIM&&r.ents.get(pass.n);
  if(dead||P.fly||isLavaAny(getBlock(Math.floor(P.x),Math.floor(P.y+0.5),Math.floor(P.z)))||(!m&&(pass.lost+=dt)>(r&&r.dim===DIM&&r.sit?20:2.5))){pass=null;P.vx=P.vy=P.vz=0;P.onGround=false;P.wind=-1e9;return false;} // the friend left: you come down softly
  if(m){pass.lost=0;[P.x,P.y,P.z]=seatAt({x:m.x,y:m.y,z:m.z,yaw:m.group.rotation.y},pass.seat);}
  P.vx=P.vy=P.vz=0;P.onGround=true;sitCam(dt,false);if(m&&keys.KeyC&&stepOff(m)){pass=null;P.wind=-1e9;}
  return true;
}
function updateGhast(m,dt){ // drifts about, turns to you and spits fireballs; hit them back
  const P=target(m),dx=P.x-m.x,dy=P.y+1-(m.y+1.8),dz=P.z-m.z,d=Math.hypot(dx,dy,dz)||1;
  m.t-=dt;m.atk-=dt;m.snd-=dt;m.phase+=dt;
  if(m.t<=0||m.hitWall){m.t=3+Math.random()*4;m.dx=(Math.random()-0.5)*2;m.dy=(Math.random()-0.5)*0.8+(m.y<P.y+4?0.35:-0.2);m.dz=(Math.random()-0.5)*2;if(d>30){m.dx+=dx/d;m.dz+=dz/d;}}
  const k=1-Math.exp(-1.2*dt);
  m.vx+=((m.dx||0)*m.speed-m.vx)*k;m.vy+=((m.dy||0)*m.speed-m.vy)*k;m.vz+=((m.dz||0)*m.speed-m.vz)*k;
  if(m.y<NLAVA+3)m.vy=Math.max(m.vy,1);
  moveEnt(m,dt);
  if(P.ok&&d<38){
    m.yaw+=angDiff(Math.atan2(-dx,-dz),m.yaw)*Math.min(1,dt*3);
    if(m.atk<=0.7&&!m.fuseOn){
      const h=raycastVox(m.x,m.y+1.8,m.z,dx/d,dy/d,dz/d,d-0.6);
      if(h&&isSolid(h.b))m.atk=1.2;else{m.fuseOn=true;mobVoice('ghast',0.8/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.05),false,1.2,m);}
    }
    if(m.fuseOn&&m.atk<=0){m.fuseOn=false;m.atk=3.4+Math.random()*1.6;const l=Math.hypot(dx,dz)||1,q=[m.x+dx/l*1.9,m.y+1.7,m.z+dz/l*1.9,dx,dy,dz].map(v=>Math.round(v*100)/100);if(P===SELF)shootBall(...q);else NET.event({t:'ball',to:P.id,q});} // the one it flies at runs the ball, or hitting it back would come too late
  }else{m.fuseOn=false;m.yaw+=angDiff(Math.atan2(-m.vx,-m.vz),m.yaw)*Math.min(1,dt);}
  if(m.snd<=0){m.snd=7+Math.random()*9;const q=Math.hypot(SELF.x-m.x,SELF.z-m.z);if(q<48)mobVoice('ghast',0.5/(1+q*0.06),false,1,m);}
  ghastLook(m,m.phase,m.fuseOn);
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function ghastLook(m,t,open){m.open.visible=!!open;m.sway.forEach((q,i)=>{q.rotation.x=Math.sin(t*1.7+i)*0.22;q.rotation.z=Math.cos(t*1.3+i*2)*0.14;});}
function trySpawn(){
  const a=Math.random()*Math.PI*2,d=20+Math.random()*32;
  const wx=Math.floor(P.x+Math.cos(a)*d),wz=Math.floor(P.z+Math.sin(a)*d);
  if(DIM===1){
    const f=nearestFort(P.x,P.z),crowd=mobCrowd();
    if(f&&Math.hypot(f.x-P.x,f.z-P.z)<85&&crowd<9&&Math.random()<0.75){ // the garrison
      const l=f.spots.filter(q=>{const d=Math.hypot(q[0]-P.x,q[2]-P.z),c=chunks.get(ckey(q[0]>>4,q[2]>>4));return d>13&&d<48&&c&&c.built;}),q=l[Math.random()*l.length|0];
      if(q&&getBlock(q[0],q[1],q[2])===AIR&&getBlock(q[0],q[1]+1,q[2])===AIR&&getBlock(q[0],q[1]+2,q[2])===AIR&&isSolid(getBlock(q[0],q[1]-1,q[2]))&&(getLight(q[0],q[1],q[2])&15)<12){spawnMob(Math.random()<0.75?'wskel':'magma',q[0]+0.5,q[1]+0.02,q[2]+0.5,1);return;}
    }
    if(crowd>=8)return;
    const r=Math.random(),nb=netherBiome(wx,wz);
    if(Math.random()<0.25&&isLavaAny(getBlock(wx,NLAVA,wz))&&getBlock(wx,NLAVA+1,wz)===AIR&&getBlock(wx,NLAVA+2,wz)===AIR&&[...MOBS,...ghostMobs()].filter(m=>m.kind==='strider').length<3){spawnMob('strider',wx+0.5,NLAVA+0.9,wz+0.5);return;}
    if(r<(nb===0||nb===3?0.25:0)){ // a ghast needs room
      const y=NLAVA+6+(Math.random()*12|0);
      if(MOBS.some(m=>m.kind==='ghast')||ghostMobs().some(m=>m.kind==='ghast')||bodyHits(wx+0.5,y,wz+0.5,1.8,3.8)||!(chunks.get(ckey(wx>>4,wz>>4))||{}).built)return;
      spawnMob('ghast',wx+0.5,y,wz+0.5);return;
    }
    let by=-1;
    for(let y=NLAVA+1;y<NCEIL-6;y++){
      if(isSolid(getBlock(wx,y,wz))&&getBlock(wx,y+1,wz)===AIR&&
         getBlock(wx,y+2,wz)===AIR&&getBlock(wx,y+3,wz)===AIR){by=y;break;}
    }
    if(by<0)return;
    const q=Math.random(),put=(k,ex,n=1)=>{for(let i=0;i<n;i++){const x=wx+0.5+(i?(Math.random()-0.5)*3:0),z=wz+0.5+(i?(Math.random()-0.5)*3:0);if(!i||(!bodyHits(x,by+1.02,z,0.4,2)&&isSolid(getBlock(Math.floor(x),by,Math.floor(z)))))spawnMob(k,x,by+1.02,z,ex===undefined?0:ex(),false);}};
    if(nb===1){if(q<0.5)put('piglin',()=>Math.random()<0.5?1:0,1+(Math.random()*3|0));else if(q<0.85)put('hoglin');else put('zpig');}
    else if(nb===2){if(q<0.75)put('enderman');else if(q<0.9)put('zpig');}
    else if(nb===3){if(q<0.6)put('skeleton');else if(q<0.8)put('enderman');else put('magma',()=>Math.random()*3|0);}
    else if(q<0.5)put('zpig',undefined,1+(Math.random()*3|0));else if(q<0.75)put('magma',()=>Math.random()*3|0);else if(q<0.92)put('piglin',()=>Math.random()<0.5?1:0);else spawnMob('blaze',wx+0.5,by+2,wz+0.5);
    return;
  }
  if(DIM===2){
    spawnGuards();
    if(mobCrowd()>=8)return;
    const g=groundY(wx,wz);
    if(!g||g.b!==ENDSTONE)return;
    spawnMob('enderman',wx+0.5,g.y+1.02,wz+0.5);
    return;
  }
  if(MOBS.filter(m=>m.hostile).length+ghostMobs().filter(g=>HOSTILE.has(g.kind)&&near(g.x,g.z,60)).length<9)spawnInCaves();
  if(mobCrowd()>=(AMB.value<0.35?18:12))return;
  const g=groundY(wx,wz);
  if(!g||!(g.b===GRASS||g.b===SNOW||g.b===DRYGRASS)||g.y>=WH-3)return;
  const a1=getBlock(wx,g.y+1,wz),a2=getBlock(wx,g.y+2,wz);
  if((a1!==AIR&&!CROSS(a1))||(a2!==AIR&&!CROSS(a2)))return;
  if(AMB.value<0.35){if(darkAt(wx,g.y+1,wz))spawnHostile(wx,g.y+1,wz);return;}
  const r=Math.random(),bio=biomeAt(wx,wz),odd=Math.random();
  if(odd>0.3&&jungle(wx,wz,bio)){
    if(odd<0.62){if([...MOBS,...ghostMobs()].filter(m=>m.kind==='parrot').length<6)for(let i=0;i<1+(Math.random()*2|0);i++)spawnMob('parrot',wx+0.5+i*0.6,g.y+1.1,wz+0.5,undefined,false);return;}
    if(odd<0.8){for(let i=0;i<1+(Math.random()*2|0);i++)spawnMob('panda',wx+0.5+i*1.3,g.y+1.02,wz+0.5,0,i?undefined:false);return;}
  }
  if(odd>0.82&&odd<0.9&&(bio===B_FOREST||bio===B_TUNDRA)){for(let i=0;i<1+(Math.random()*2|0);i++)spawnMob('fox',wx+0.5+i*0.7,g.y+1.02,wz+0.5,bio===B_TUNDRA?1:0);return;}
  if(odd>=0.9){const c=bio===B_TUNDRA?3:bio===B_DESERT||bio===B_SAVANNA?2:Math.random()*2|0;for(let i=0;i<2;i++)spawnMob('rabbit',wx+0.5+i*0.6,g.y+1.02,wz+0.5,c,i?undefined:false);return;}
  if(odd<0.14&&(bio===B_FOREST||bio===B_TUNDRA)){for(let i=0;i<2+(Math.random()*2|0);i++)spawnMob('wolf',wx+0.5+i*0.7,g.y+1.02,wz+0.5,0,false);return;}
  if(odd<0.16&&(bio===B_PLAINS||bio===B_SAVANNA||bio===B_MEADOW)){const c=Math.random()*6|0;for(let i=0;i<2;i++)spawnMob('horse',wx+0.5+i*1.4,g.y+1.02,wz+0.5,c);return;}
  spawnMob(r<0.3?'sheep':r<0.55?'pig':r<0.8?'cow':'chicken',wx+0.5,g.y+1.02,wz+0.5);
}
function seedMobs(){
  for(let i=0;i<60&&mobCrowd()<9;i++)trySpawn();
}
let mobTick=0;
// Peaceful, for everybody: no monsters, no raids, no hunger. What the world says comes as 'calm'.
let calm=false;
function setCalm(v,tell){
  calm=v;$('calmBtn').querySelector('b').textContent=v?'OFF':'ON';
  if(tell){if(NET)NET.setMeta('calm',v?1:0);toast(v?'Peaceful for everybody: no monsters':'Normal: the monsters are back');}
}
$('calmBtn').addEventListener('click',()=>setCalm(!calm,true));
function keepCalm(){
  for(let i=MOBS.length-1;i>=0;i--)if(HOSTILE.has(MOBS[i].kind)){removeMob(MOBS[i]);MOBS.splice(i,1);}
  if(RAID)endRaid(0);
}
function updateMobs(dt){
  if(calm)keepCalm();
  mobTick-=dt;
  if(mobTick<=0){
    mobTick=1.6;
    for(let i=MOBS.length-1;i>=0;i--){
      const m=MOBS[i];
      if(m.dead||(Math.hypot(m.x-P.x,m.z-P.z)>90&&!(RAID&&m.ex&2&&RAIDERS.has(m.kind)))){
        if(m.keep&&!m.dead)KEPT.push(mobRec(m));
        removeMob(m);MOBS.splice(i,1);
      }
    }
    if(calm&&survival&&!dead&&food<20){food++;updateHearts();}
    updateKept();
    trySpawn();spawnSea();
  }
  for(const m of [...MOBS]){
    if(m.pois>0){m.pois-=dt;m.poisT+=dt*(m.poisL+1);if(m.poisT>1.3){m.poisT=0;if(m.hp>1){m.hp--;flashMob(m.group);mobVoice(m.kind,0.25,true,m.pitch,m);burst(m.x,m.y+m.h*0.7,m.z,POTCOL[9]);}}}
    updateMob(m,dt);
  }
}

// --- experience ------------------------------------------------------------------------
let lvl=0,xpP=0,enchSeed=(Math.random()*1e6)|0;
const xpNeed=l=>l<16?2*l+7:l<31?5*l-38:9*l-158;
const ORBS=[],orbGeo=new THREE.BoxGeometry(0.13,0.13,0.13);
function spawnXp(x,y,z,n){ // only the one who earned them sees and collects them
  if(!survival)return;
  while(n>0){
    const v=n>20?Math.min(n,(n/6|0)+1):Math.min(n,1+(Math.random()*4|0));n-=v;
    if(ORBS.length>60){addXp(v);continue;}
    const m=new THREE.Mesh(orbGeo,glowMat(Math.random()<0.5?0xa8ff3c:0xe0ff58));scene.add(m);
    ORBS.push({x,y,z,vx:(Math.random()-0.5)*3,vy:2+Math.random()*2.5,vz:(Math.random()-0.5)*3,w:0.07,h:0.14,v,age:Math.random()*6,life:300,dim:DIM,m});
  }
}
function updateOrbs(dt){
  for(let i=ORBS.length-1;i>=0;i--){
    const o=ORBS[i];o.age+=dt;o.life-=dt;
    const dx=P.x-o.x,dy=P.y+0.7-o.y,dz=P.z-o.z,d=Math.hypot(dx,dy,dz),here=o.dim===DIM;
    if(here&&!dead&&d<5){const k=dt*(5-d)*9/(d||1);o.vx+=dx*k;o.vy+=dy*k+dt*14;o.vz+=dz*k;o.vx*=1-dt*2;o.vz*=1-dt*2;}
    if(here&&(!dead&&d<0.8)){addXp(o.v);SND.tone({f:900+Math.random()*700,dur:0.12,vol:0.09,type:'triangle',slide:1.2});o.life=0;}
    if(o.life<=0||o.y<-20){scene.remove(o.m);ORBS.splice(i,1);continue;}
    o.m.visible=here;
    if(!here)continue;
    o.vy-=16*dt;moveEnt(o,dt);
    if(o.onGround){const f=Math.exp(-6*dt);o.vx*=f;o.vz*=f;}
    o.m.position.set(o.x,o.y+0.1+Math.sin(o.age*4)*0.03,o.z);o.m.rotation.y=o.age*3;
  }
}
function addXp(n){
  xpP+=n;
  while(xpP>=xpNeed(lvl)){xpP-=xpNeed(lvl);lvl++;if(lvl%5===0)[523,659,784].forEach((f,i)=>SND.tone({f,dur:0.25,vol:0.14,type:'triangle',at:i*0.08}));}
  showXp();
}
function showXp(){
  $('xp').style.display=$('lvl').style.display=survival?'block':'none';
  $('xpfill').style.width=Math.round(100*xpP/xpNeed(lvl))+'%';$('lvl').textContent=lvl||'';
}
const ORE_XP={[SCULK]:[1,1],[SENS]:[5,5],[SENS+1]:[5,5],[SHRI]:[5,5],[SHRI+1]:[5,5],[GNORE]:[0,1],[COALORE]:[0,2],[DIAMONDORE]:[3,7],[URAN]:[3,7],[REDORE]:[1,5],[SPAWNER]:[15,30]};
const MOB_XP={breeze:10,warden:50,bee:1,evoker:10,ravager:20,wither:50,blaze:10,villager:0,golem:0};

// --- enchanting --------------------------------------------------------------------------
const heldE=()=>SL[sel]&&SL[sel].e||0;
const enchOk=s=>s&&enchSet(s.t)&&!s.e&&s.n===1;
function shelves(c){
  let n=0;
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(Math.max(Math.abs(a),Math.abs(b))===2)for(let h=0;h<2;h++)
    if(getBlock(c.x+a,c.y+h,c.z+b)===SHELF&&!isSolid(getBlock(c.x+Math.sign(a)*(Math.abs(a)===2?1:0),c.y+h,c.z+Math.sign(b)*(Math.abs(b)===2?1:0))))n++;
  return Math.min(15,n);
}
function enchOffers(c,s){
  if(!enchOk(s))return [];
  const b=shelves(c);let i=0;const r=()=>hash2(enchSeed*7+i*131,s.t*31+i++*17+5);
  const q=1+(r()*8|0)+(b>>1)+(r()*(b+1)|0);
  return [Math.max(1,q/3|0),Math.max(2,(q*2/3|0)+1),Math.max(3,q,b*2)].map((cost,k)=>{const o={cost,k,e:rollEnch(s.t,Math.min(30,cost+k*2),r)};o.hint=enchList(s.t,o.e)[0];return o;});
}
function doEnchant(k){
  const s=GRID[0],o=enchOffers(ui,s)[k];
  if(!o||(survival&&lvl<o.cost)){refuse();return;}
  if(survival){lvl-=k+1;xpP=Math.min(xpP,xpNeed(lvl)-1);}
  enchSeed=(Math.random()*1e6)|0;s.e=o.e;
  showXp();goalDone('ench');invChanged();
  toast(enchList(s.t,s.e).join(', '));
  [392,523,659,784,1047].forEach((f,i)=>SND.tone({f,dur:0.5,vol:0.12,type:'sine',at:i*0.07,vibF:6,vibD:6}));
}

// --- new creatures ------------------------------------------------------------------------
const WOOLC16=[0xe8e8e8,0xb83430,0xe07a28,0xe6c230,0x5a9a34,0x2a9a9a,0x3a50b4,0x8a3ab0,0xf0a0b8,0x2a2a2e];
function buildSheep(){ // ex: colour | 16 = shorn
  const g=new THREE.Group(),legs=makeLegs(g,[[-0.26,0.42],[0.26,0.42],[-0.26,-0.42],[0.26,-0.42]],0.2,0.55,0.55,0x9a9184);
  const skin=mbox(0.6,0.52,1.05,0xd6b8a4,0,0.8,0);g.add(skin);let wool=null;
  const hp=new THREE.Group();hp.position.set(0,1.05,-0.62);hp.add(mbox(0.42,0.42,0.45,0xd6cec2,0,0,-0.18));g.add(hp);
  const o={group:g,legs,head:hp,w:0.45,h:1.3,speed:1.1,look(ex){
    if(wool)for(const m of wool){m.parent.remove(m);m.geometry.dispose();}
    const c=WOOLC16[ex&15]||WOOLC16[0];wool=null;
    if(!(ex&16)){wool=[mbox(0.85,0.7,1.25,c,0,0.82,0),mbox(0.5,0.3,0.3,c,0,0.16,-0.04)];g.add(wool[0]);hp.add(wool[1]);}
  }};
  o.look(0);return o;
}
function buildWolf(){ // ex: 1 tame, 2 sits
  const g=new THREE.Group(),c=0xc9c5c0;
  const body=new THREE.Group();g.add(body);
  body.add(mbox(0.42,0.42,0.42,0xd8d4ce,0,0.62,-0.2));body.add(mbox(0.34,0.36,0.62,c,0,0.6,0.26));
  const legs=makeLegs(g,[[-0.11,0.42],[0.11,0.42],[-0.11,-0.26],[0.11,-0.26]],0.12,0.46,0.46,c);
  const tail=new THREE.Group();tail.position.set(0,0.7,0.56);tail.add(mbox(0.12,0.12,0.44,0xb4b0aa,0,0,0.2));tail.rotation.x=-0.7;body.add(tail);
  const hp=new THREE.Group();hp.position.set(0,0.74,-0.4);
  hp.add(mbox(0.38,0.36,0.26,c,0,0,-0.1));hp.add(mbox(0.18,0.17,0.22,0xe2ddd4,0,-0.08,-0.32));hp.add(mbox(0.09,0.06,0.04,0x1c1a1a,0,-0.03,-0.43));
  for(const s of [-1,1]){hp.add(mbox(0.11,0.13,0.07,0x9a958e,s*0.12,0.23,-0.05));hp.add(mbox(0.06,0.05,0.03,0x201c1c,s*0.1,0.04,-0.235));}
  g.add(hp);
  const col=mbox(0.42,0.09,0.12,0xc8241c,0,0.72,-0.38);col.visible=false;g.add(col);
  return {group:g,legs,head:hp,tail,w:0.3,h:0.9,speed:1.3,look(ex){
    col.visible=!!(ex&1);const sit=!!(ex&2);
    body.rotation.x=sit?0.55:0;body.position.y=0;body.position.z=sit?-0.24:0;
    legs[0].position.y=legs[1].position.y=sit?0.16:0.46;legs[0].scale.y=legs[1].scale.y=sit?0.35:1;legs[0].position.z=legs[1].position.z=sit?0.3:0.42;hp.position.y=sit?0.92:0.74;hp.position.z=sit?-0.3:-0.4;col.position.y=sit?0.12:0;col.position.z=sit?0.12:0;tail.rotation.x=ex&1?-0.2:-0.8;
  }};
}
const COATS=[[0x8a5a34,0x3a2414],[0x5a3a24,0x20140c],[0xd8d2c8,0xf4f0e8],[0x3a3634,0x18161a],[0xb88a50,0xf0e6d0],[0x9a9690,0x5a5650]];
function buildHorse(){ // ex: coat | 8 = tame | 16 = saddle
  const g=new THREE.Group(),own=[];let legs=[];
  const hp=new THREE.Group();hp.position.set(0,1.42,-0.72);
  const o={group:g,legs,head:hp,w:0.6,h:1.6,speed:1.4,look(ex){
    for(const m of own){m.parent.remove(m);m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}own.length=0;
    const [c,d]=COATS[(ex&7)%6],put=(p,m)=>{p.add(m);own.push(m);};
    put(g,mbox(0.62,0.62,1.5,c,0,1.1,0));put(g,mbox(0.12,0.7,0.12,d,0,0.95,0.82));
    legs.length=0;for(const [x,z] of [[-0.2,0.6],[0.2,0.6],[-0.2,-0.6],[0.2,-0.6]]){const l=new THREE.Group();l.position.set(x,0.84,z);l.add(mbox(0.19,0.66,0.2,c,0,-0.33,0));l.add(mbox(0.21,0.18,0.22,d,0,-0.75,0));put(g,l);legs.push(l);}
    put(hp,mbox(0.26,0.72,0.34,c,0,0.1,-0.06));put(hp,mbox(0.1,0.74,0.12,d,0,0.16,0.14));
    put(hp,mbox(0.28,0.3,0.36,c,0,0.5,-0.16));put(hp,mbox(0.24,0.24,0.28,c,0,0.46,-0.44));put(hp,mbox(0.25,0.08,0.06,0x2a2420,0,0.42,-0.58));
    for(const s of [-1,1]){put(hp,mbox(0.07,0.14,0.06,c,s*0.09,0.71,-0.04));put(hp,mbox(0.03,0.07,0.07,0x14100e,s*0.145,0.54,-0.24));}
    if(ex&16){put(g,mbox(0.68,0.1,0.56,0x9a5228,0,1.44,0));put(g,mbox(0.4,0.1,0.1,0x6a3414,0,1.52,0.24));put(g,mbox(0.16,0.12,0.1,0x6a3414,0,1.53,-0.25));for(const s of [-1,1])put(g,mbox(0.04,0.36,0.1,0x6a3414,s*0.34,1.22,-0.02));put(hp,mbox(0.3,0.05,0.4,0x6a3414,0,0.52,-0.3));}
  }};
  g.add(hp);o.look(0);return o;
}
const ROBES=[[0x9a7a4a,0xd8c06a],[0x4a4a50,0x2a2a2e],[0xe8e4da,0xb03a30],[0xb04a3a,0xf0ece4],[0x7a5a34,0x4a7a3a],[0x3a3a40,0x8a8a90]];
function buildVillager(){ // ex: house | trade<<6
  const g=new THREE.Group(),skin=0xc99a7a,own=[];
  const legs=makeLegs(g,[[-0.12,0],[0.12,0]],0.2,0.42,0.42,0x4a3a30);
  const hp=new THREE.Group();hp.position.set(0,1.42,0);
  hp.add(mbox(0.46,0.56,0.46,skin,0,0.28,0));hp.add(mbox(0.12,0.24,0.14,0xb88464,0,0.12,-0.28));hp.add(mbox(0.34,0.05,0.03,0x3a2618,0,0.38,-0.235));
  for(const s of [-1,1]){hp.add(mbox(0.09,0.06,0.02,0xf4f4f4,s*0.11,0.31,-0.235));hp.add(mbox(0.05,0.06,0.025,0x2a7a3a,s*0.09,0.31,-0.237));}
  g.add(hp);
  return {group:g,legs,head:hp,w:0.3,h:1.9,speed:1.15,look(ex){
    for(const m of own){m.parent.remove(m);m.geometry.dispose();}own.length=0;
    const p=(ex>>6)%6,[c,d]=ROBES[p],put=(q,m)=>{q.add(m);own.push(m);};
    put(g,mbox(0.5,1.06,0.34,c,0,0.88,0));put(g,mbox(0.2,0.9,0.02,d,0,0.86,-0.175));
    put(g,mbox(0.66,0.24,0.24,c,0,1.12,-0.24));put(g,mbox(0.2,0.2,0.2,skin,0,1.12,-0.26));
    if(p===0){put(hp,mbox(0.8,0.05,0.8,0xd8c06a,0,0.5,0));put(hp,mbox(0.48,0.16,0.48,0xd8c06a,0,0.58,0));}
    else if(p===2){put(hp,mbox(0.5,0.1,0.5,0xb03a30,0,0.56,0));for(const s of [-1,1])put(hp,mbox(0.14,0.12,0.02,0xc8e8f4,s*0.11,0.31,-0.25));}
    else if(p===4){put(hp,mbox(0.52,0.16,0.52,0x4a7a3a,0,0.56,0));put(hp,mbox(0.05,0.3,0.05,0xf0f0f0,0.25,0.7,0.05));}
    else if(p===3)put(hp,mbox(0.5,0.08,0.5,0xf0ece4,0,0.55,0));
    else if(p===1)put(hp,mbox(0.16,0.12,0.03,0x1a1a1e,0.12,0.31,-0.25));
    else put(hp,mbox(0.52,0.12,0.52,0x8a8a90,0,0.56,0));
  }};
}
function buildGolem(){
  const g=new THREE.Group(),c=0xd4cdc2;
  const legs=makeLegs(g,[[-0.24,0],[0.24,0]],0.34,0.95,0.95,0xb8b0a4);
  g.add(mbox(1.1,0.75,0.64,c,0,1.72,0));g.add(mbox(0.6,0.42,0.42,0xbab2a6,0,1.16,0));g.add(mbox(0.08,0.6,0.02,0x5a7a34,0.3,1.7,-0.33));g.add(mbox(0.3,0.08,0.02,0x5a7a34,0.2,1.86,-0.33));
  const arms=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*0.7,2.0,0);a.add(mbox(0.27,1.6,0.34,c,0,-0.7,0));g.add(a);return a;});
  const hp=new THREE.Group();hp.position.set(0,2.08,-0.1);
  hp.add(mbox(0.5,0.6,0.48,c,0,0.3,-0.08));hp.add(mbox(0.13,0.3,0.12,0xb8a898,0,0.16,-0.38));hp.add(mbox(0.36,0.05,0.03,0x6a6258,0,0.42,-0.33));
  for(const s of [-1,1])hp.add(mbox(0.08,0.06,0.03,0xb02a20,s*0.12,0.35,-0.33));
  g.add(hp);
  return {group:g,legs,arms,head:hp,w:0.6,h:2.6,speed:0.9};
}
const CATCOL=[[0xd88a3a,0xf4e2c8],[0x26262a,0xe8e4de],[0x9a9690,0xd8d4cc],[0xe8ddc8,0x5a4030],[0x6a5a44,0xa08a68]];
function buildCat(){ // ex: 1 tame, 2 sits, coat << 2
  const g=new THREE.Group(),own=[],legs=[],hp=new THREE.Group(),body=new THREE.Group();g.add(body);g.add(hp);let coat=-1;
  const paint=k=>{
    for(const m of own){m.parent.remove(m);m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}own.length=0;legs.length=0;
    const [c,d]=CATCOL[k%5],put=(p,m)=>{p.add(m);own.push(m);return m;};
    put(body,mbox(0.24,0.24,0.72,c,0,0.44,0.02));put(body,mbox(0.2,0.06,0.5,d,0,0.31,0));
    const t=new THREE.Group();t.position.set(0,0.52,0.36);t.add(mbox(0.07,0.07,0.36,c,0,0.02,0.16));t.add(mbox(0.075,0.075,0.12,d,0,0.02,0.38));t.rotation.x=-0.7;put(body,t);
    for(const [x,z] of [[-0.08,0.28],[0.08,0.28],[-0.08,-0.24],[0.08,-0.24]]){const l=new THREE.Group();l.position.set(x,0.33,z);l.add(mbox(0.08,0.33,0.09,c,0,-0.165,0));l.add(mbox(0.085,0.07,0.1,d,0,-0.295,0));put(g,l);legs.push(l);}
    put(hp,mbox(0.27,0.23,0.24,c,0,0,-0.08));put(hp,mbox(0.13,0.1,0.08,d,0,-0.05,-0.22));put(hp,mbox(0.05,0.03,0.02,0xc06a6a,0,-0.015,-0.265));
    for(const s of [-1,1]){put(hp,mbox(0.07,0.09,0.04,c,s*0.085,0.15,-0.04));put(hp,mbox(0.05,0.05,0.02,0x7ac04a,s*0.07,0.03,-0.205));put(hp,mbox(0.018,0.05,0.022,0x101010,s*0.07,0.03,-0.208));}
  };
  const col=mbox(0.26,0.05,0.08,0xc8241c,0,0.5,-0.32);g.add(col);
  const o={group:g,legs,head:hp,w:0.24,h:0.65,speed:1.6,look(ex){
    if((ex>>2)!==coat)paint(coat=ex>>2);
    col.visible=!!(ex&1);const sit=!!(ex&2);body.rotation.x=sit?0.6:0;body.position.set(0,sit?-0.05:0,sit?-0.18:0);
    legs[0].scale.y=legs[1].scale.y=sit?0.3:1;legs[0].position.y=legs[1].position.y=sit?0.1:0.33;legs[0].position.z=legs[1].position.z=sit?0.18:0.28;
    hp.position.set(0,sit?0.72:0.58,sit?-0.32:-0.42);col.position.y=sit?0.1:0;col.position.z=sit?0.08:0;
  }};
  o.look(0);return o;
}
function buildFox(){ // ex 1: white
  const g=new THREE.Group(),own=[],legs=[],hp=new THREE.Group();hp.position.set(0,0.5,-0.4);g.add(hp);let was=-1;
  const o={group:g,legs,head:hp,w:0.3,h:0.7,speed:1.7,look(ex){
    ex&=1;if(was===ex)return;was=ex;for(const m of own){m.parent.remove(m);m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}own.length=0;legs.length=0;
    const c=ex?0xe8ecf0:0xd8742c,w=ex?0xfafcff:0xf4ece0,d=ex?0xb8c0c8:0x3a2a22,put=(p,m)=>{p.add(m);own.push(m);};
    put(g,mbox(0.34,0.32,0.66,c,0,0.46,0));put(g,mbox(0.3,0.08,0.5,w,0,0.31,-0.02));
    const t=new THREE.Group();t.position.set(0,0.5,0.32);t.add(mbox(0.22,0.22,0.42,c,0,0,0.2));t.add(mbox(0.2,0.2,0.14,w,0,0,0.46));t.rotation.x=0.35;put(g,t);
    for(const [x,z] of [[-0.11,0.24],[0.11,0.24],[-0.11,-0.24],[0.11,-0.24]]){const l=new THREE.Group();l.position.set(x,0.32,z);l.add(mbox(0.1,0.32,0.1,d,0,-0.16,0));put(g,l);legs.push(l);}
    put(hp,mbox(0.4,0.32,0.28,c,0,0,-0.08));put(hp,mbox(0.18,0.12,0.18,w,0,-0.09,-0.28));put(hp,mbox(0.06,0.05,0.04,0x181414,0,-0.05,-0.38));
    for(const s of [-1,1]){put(hp,mbox(0.1,0.14,0.06,d,s*0.14,0.2,-0.02));put(hp,mbox(0.05,0.05,0.02,0x181414,s*0.11,0.02,-0.225));}
  }};
  o.look(0);return o;
}
const BUNCOL=[0x9a7450,0xb8b4ae,0xd8b880,0xf4f4f2];
function buildRabbit(){ // ex: coat
  const g=new THREE.Group(),own=[],legs=[],hp=new THREE.Group();hp.position.set(0,0.34,-0.18);g.add(hp);let was=-1;
  const o={group:g,legs,head:hp,w:0.2,h:0.5,speed:1.5,look(ex){
    ex&=3;if(was===ex)return;was=ex;for(const m of own){m.parent.remove(m);m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}own.length=0;legs.length=0;
    const c=BUNCOL[ex],put=(p,m)=>{p.add(m);own.push(m);};
    put(g,mbox(0.24,0.24,0.36,c,0,0.24,0.04));put(g,mbox(0.1,0.1,0.08,0xf6f4f0,0,0.28,0.25));
    for(const [x,z,l] of [[-0.09,0.12,0.24],[0.09,0.12,0.24],[-0.07,-0.1,0.09],[0.07,-0.1,0.09]]){const q=new THREE.Group();q.position.set(x,0.14,z);q.add(mbox(0.07,0.14,l,c,0,-0.07,-0.02));put(g,q);legs.push(q);}
    put(hp,mbox(0.2,0.18,0.2,c,0,0,-0.04));put(hp,mbox(0.05,0.04,0.03,0xe08a90,0,-0.01,-0.15));
    for(const s of [-1,1]){put(hp,mbox(0.06,0.22,0.04,c,s*0.055,0.19,0.02));put(hp,mbox(0.03,0.04,0.04,0x141010,s*0.1,0.03,-0.07));}
  }};
  o.look(0);return o;
}
function buildBee(){ // ex: 1 pollen, 2 angry
  const g=new THREE.Group(),hp=new THREE.Group();g.add(hp);
  hp.add(mbox(0.36,0.34,0.52,0xeeb832,0,0.2,0));for(const z of [-0.08,0.12])hp.add(mbox(0.37,0.35,0.09,0x3a2a1c,0,0.2,z));hp.add(mbox(0.05,0.05,0.12,0x2a1c14,0,0.18,0.31));
  for(const s of [-1,1]){hp.add(mbox(0.09,0.13,0.03,0x241a18,s*0.12,0.24,-0.26));hp.add(mbox(0.03,0.09,0.12,0x2a1c14,s*0.07,0.39,-0.28));}
  const pol=new THREE.Group();for(const [x,y,z] of [[-0.19,0.1,0.1],[0.19,0.14,0.02],[0.19,0.08,0.2],[-0.19,0.2,0.2],[0.05,0.02,0.1],[-0.08,0.02,-0.05]])pol.add(mbox(0.05,0.05,0.05,0xfff0a0,x,y,z));hp.add(pol);pol.visible=false;
  const eye=[-1,1].map(s=>mbox(0.095,0.05,0.035,0xd82018,s*0.12,0.25,-0.265));for(const e of eye){e.visible=false;hp.add(e);}
  const wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*0.06,0.38,-0.02);w.add(mbox(0.34,0.015,0.24,0xe4eef4,s*0.17,0,0));hp.add(w);return w;});
  return {group:g,legs:[],head:hp,w:0.25,h:0.45,speed:3,flap(t){wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(0.35+Math.sin(t*62)*0.55));hp.position.y=Math.sin(t*4)*0.05;},look(ex){pol.visible=!!(ex&1);for(const e of eye)e.visible=!!(ex&2);}};
}
function foxThink(m,T,dt){ // shy, unless you sneak; hunts chickens and rabbits
  m.atk-=dt;const d=Math.hypot(T.x-m.x,T.z-m.z),held=T.me?heldT():T.held;
  if(T.ok&&d<6&&!m.keep&&held!==BERRY&&!(T.me&&sneaking())&&m.flee<=0){m.flee=1.2;m.state='walk';m.t=1.2;m.tyaw=Math.atan2(T.x-m.x,T.z-m.z)+(Math.random()-0.5)*0.6;return;}
  if(m.flee>0||animalThink(m,T,dt)||m.baby)return;
  if(m.prey&&(m.prey.dead||!MOBS.includes(m.prey)||Math.hypot(m.prey.x-m.x,m.prey.z-m.z)>16))m.prey=null;
  if(!m.prey&&Math.random()<dt*0.08)m.prey=MOBS.find(o=>(o.kind==='chicken'||o.kind==='rabbit')&&!o.keep&&Math.hypot(o.x-m.x,o.z-m.z)<10);
  if(!m.prey)return;
  const q=Math.hypot(m.prey.x-m.x,m.prey.z-m.z);m.state='walk';m.t=1;m.tyaw=Math.atan2(-(m.prey.x-m.x),-(m.prey.z-m.z));
  if(q<4&&q>1.6&&m.onGround&&m.atk<=0){m.vy=5.5;m.vx=-Math.sin(m.tyaw)*6;m.vz=-Math.cos(m.tyaw)*6;m.atk=0.8;}
  else if(q<1.1&&m.atk<=0.4){m.atk=1;damageMob(m.prey,2,false,null,{x:m.x,z:m.z,k:0,f:0});}
}
function pandaThink(m,T,dt){ // slow, sits down to eat; hits back when somebody hits it
  m.atk-=dt;
  if(m.flee>0&&!m.baby){m.flee=0;m.aggro=true;m.mad=6;}
  if(m.aggro){m.mad-=dt;const d=Math.hypot(T.x-m.x,T.z-m.z);if(m.mad<=0||!T.ok||d>12){m.aggro=false;return;}if(m.ex&1)setEx(m,0);m.state='walk';m.t=1;m.tyaw=Math.atan2(-(T.x-m.x),-(T.z-m.z));if(d<1.9&&m.atk<=0&&Math.abs(T.y-m.y)<1.6){m.atk=1.2;T.hurt(4,m.x,m.z);}return;}
  if(animalThink(m,T,dt)){if(m.ex&1)setEx(m,0);return;}
  if((m.sit=(m.sit===undefined?4+Math.random()*12:m.sit)-dt)<=0){const s=!(m.ex&1);setEx(m,s?1:0);m.sit=s?5+Math.random()*7:10+Math.random()*20;}
  if(m.ex&1){m.state='idle';m.t=1;if(Math.random()<dt*2.5){blockParticles(m.x-0.5,m.y+0.4,m.z-0.5,BAMB);const v=0.12/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.2);SND.noise({p:[m.x,undefined,m.z],f:1500,q:1.3,dur:0.06,vol:v});}}
}
const PARCOL=[[0xd8242c,0x2850c8,0xf0c828],[0x2848d0,0xf0c020,0x1c3090],[0x38b030,0xe04030,0x207820],[0x30b8c8,0xf0d040,0x2088a0],[0x9a9aa0,0xe8e8ea,0x707078]];
function buildParrot(){ // ex: 1 tame, 2 sits, colour << 2
  const g=new THREE.Group(),own=[],hp=new THREE.Group();g.add(hp);let was=-1,wings=[];
  const paint=k=>{
    for(const m of own){m.parent.remove(m);m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}own.length=0;
    const [c,b,w]=PARCOL[k%5],put=(p,m)=>{p.add(m);own.push(m);return m;};
    const body=mbox(0.2,0.34,0.2,c,0,0.27,0);body.rotation.x=-0.35;put(hp,body);const tail=mbox(0.12,0.05,0.3,w,0,0.1,0.22);tail.rotation.x=-0.5;put(hp,tail);
    put(hp,mbox(0.18,0.2,0.2,c,0,0.52,-0.07));put(hp,mbox(0.06,0.1,0.09,0x3a3436,0,0.5,-0.2));put(hp,mbox(0.04,0.12,0.05,b,0,0.67,-0.03));
    for(const s of [-1,1]){put(hp,mbox(0.02,0.05,0.05,0x101010,s*0.095,0.55,-0.1));put(hp,mbox(0.04,0.1,0.04,0x6a6460,s*0.05,0.05,0));}
    wings=[-1,1].map(s=>{const q=new THREE.Group();q.position.set(s*0.1,0.4,0.02);q.add(mbox(0.05,0.3,0.18,b,s*0.02,-0.13,0));put(hp,q);return q;});
  };
  const o={group:g,legs:[],head:hp,w:0.2,h:0.7,speed:3,flap(t,v){const f=v>0.3;wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(f?0.9+Math.sin(t*24)*0.7:0.06));},look(ex){if((ex>>2)!==was)paint(was=ex>>2);}};
  o.look(0);return o;
}
function buildPanda(){ // ex: 1 sits and eats
  const g=new THREE.Group(),body=new THREE.Group(),hp=new THREE.Group(),legs=[],W=0xf2f0ea,B=0x24221f;g.add(body);body.add(mbox(0.92,0.8,1.2,W,0,0.82,0.1));body.add(mbox(0.94,0.82,0.36,B,0,0.82,-0.28));body.add(mbox(0.16,0.14,0.1,W,0,0.95,0.74));
  hp.position.set(0,0.98,-0.62);g.add(hp);hp.add(mbox(0.7,0.58,0.5,W,0,0,-0.16));hp.add(mbox(0.34,0.2,0.12,W,0,-0.14,-0.46));hp.add(mbox(0.14,0.08,0.04,B,0,-0.08,-0.53));
  for(const s of [-1,1]){hp.add(mbox(0.2,0.18,0.1,B,s*0.29,0.34,-0.1));hp.add(mbox(0.17,0.17,0.03,B,s*0.19,0.03,-0.42));hp.add(mbox(0.05,0.05,0.02,W,s*0.17,0.05,-0.44));}
  for(const [x,z] of [[-0.28,0.5],[0.28,0.5],[-0.28,-0.3],[0.28,-0.3]]){const l=new THREE.Group();l.position.set(x,0.46,z);l.add(mbox(0.32,0.46,0.32,B,0,-0.23,0));g.add(l);legs.push(l);}
  const stick=mbox(0.07,0.5,0.07,0x74a03a,0.12,0.72,-0.86);stick.rotation.z=0.5;g.add(stick);stick.visible=false;
  return {group:g,legs,head:hp,w:0.55,h:1.2,speed:0.9,look(ex){const s=!!(ex&1);body.rotation.x=s?0.55:0;body.position.set(0,s?-0.12:0,s?-0.3:0);hp.position.y=s?1.14:0.98;stick.visible=s;}};
}
function updateParrot(m,dt){
  const T=target(m),mine=isPet(m)&&m.keep,sit=!!(m.ex&2);m.t-=dt;m.age=(m.age||0)+dt;m.snd-=dt;if(m.cool>0)m.cool-=dt;
  const fly=(x,y,z,v)=>{const dx=x-m.x,dy=y-m.y,dz=z-m.z,d=Math.hypot(dx,dy,dz)||1,k=1-Math.exp(-4*dt),s=Math.min(v,d*3+0.3);m.vx+=(dx/d*s-m.vx)*k;m.vy+=(dy/d*s-m.vy)*k;m.vz+=(dz/d*s-m.vz)*k;if(Math.hypot(dx,dz)>0.3)m.tyaw=Math.atan2(-dx,-dz);return d;};
  const d=Math.hypot(P.x-m.x,P.y-m.y,P.z-m.z);let up=false;
  if(mine&&!sit&&d>26){m.x=P.x;m.y=P.y+1.6;m.z=P.z;m.vx=m.vy=m.vz=0;m.on=false;}
  if(mine&&!sit&&!dead&&m.on){ // rides on the shoulder until its friend jumps, dives or sits down
    if(P.vy>4||P.fly||mount||isFluid(getBlock(Math.floor(P.x),Math.floor(P.y+0.6),Math.floor(P.z)))){m.on=false;m.t=3;}
    else{m.x=P.x+Math.cos(yaw)*0.36;m.z=P.z-Math.sin(yaw)*0.36;m.y=P.y+1.36;m.vx=m.vy=m.vz=0;m.yaw=m.tyaw=yaw;goalDone('shoulder');}
  }else if(sit){m.vx*=0.8;m.vz*=0.8;m.vy-=18*dt;}
  else if(mine){ // follows
    if(d>3||m.t>0&&m.go){up=true;const h=1.9+Math.sin(m.age*1.3)*0.4;fly(P.x+Math.sin(m.age*0.7)*1.2,P.y+h,P.z+Math.cos(m.age*0.7)*1.2,d>10?9:5);}
    else{up=true;const r=Math.hypot(P.vx,P.vz)<0.6&&m.t<=0;if(fly(P.x+(r?Math.cos(yaw)*0.36:0),P.y+(r?1.4:2.2),P.z-(r?Math.sin(yaw)*0.36:0),3)<0.45&&r)m.on=true;}
  }else{ // wild: from branch to branch, away from noise, near to seeds
    const held=T.me?heldT():T.held,near1=T.ok&&Math.hypot(T.x-m.x,T.z-m.z);
    if(T.ok&&FEED.parrot.includes(held)&&near1<9){up=near1>2;if(up)fly(T.x,T.y+0.6,T.z,3);else m.vy-=18*dt;m.tyaw=Math.atan2(-(T.x-m.x),-(T.z-m.z));}
    else if(m.go&&m.t>0){up=true;if(fly(...m.go,m.flee>0?6:3.4)<0.5||m.hitWall&&Math.random()<dt*3){m.go=null;m.t=4+Math.random()*9;}}
    else{
      if(!m.onGround){up=true;m.vy+=(-1.6-m.vy)*Math.min(1,dt*4);m.vx*=0.95;m.vz*=0.95;}else{m.vx=m.vz=0;m.vy-=18*dt;}
      if(m.t<=0||m.flee>0||(T.ok&&near1<3&&!(T.me&&sneaking()))){m.t=6;const a=Math.random()*6.28,r=4+Math.random()*7,x=Math.floor(m.x+Math.cos(a)*r),z=Math.floor(m.z+Math.sin(a)*r);let y=Math.min(WH-3,Math.floor(m.y)+7);while(y>m.y-8&&!isSolid(getBlock(x,y-1,z)))y--;m.go=[x+0.5,y+0.4,z+0.5];}
    }
  }
  if(m.flee>0)m.flee-=dt;
  if(isFluid(getBlock(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z))))m.vy=3;
  m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*7);if(!m.on)moveEnt(m,dt);if(m.y<-12)m.dead=true;
  if(m.snd<=0){m.snd=5+Math.random()*10;const q=Math.hypot(SELF.x-m.x,SELF.y-m.y,SELF.z-m.z);if(q<18){const foe=[...MOBS,...ghostMobs()].find(o=>HOSTILE.has(o.kind)&&Math.hypot(o.x-m.x,o.z-m.z)<16);mobVoice(foe&&foe.kind!=='wither'?foe.kind:'parrot',0.3/(1+q*0.15),false,foe?1.7:1,m);}} // warns of monsters by copying them
  m.flap(m.age,up&&!m.on?1:0);m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function rabbitThink(m,T,dt){ // hops everywhere, runs from people and foxes
  const held=T.me?heldT():T.held,near1=T.ok&&!m.keep&&!FEED.rabbit.includes(held)&&Math.hypot(T.x-m.x,T.z-m.z)<4&&T,foe=near1||[...MOBS,...ghostMobs()].find(o=>(o.kind==='fox'||o.kind==='wolf'&&!(o.ex&1))&&Math.hypot(o.x-m.x,o.z-m.z)<6);
  if(foe&&m.flee<=0){m.flee=1;m.state='walk';m.t=1;m.tyaw=Math.atan2(foe.x-m.x,foe.z-m.z)+(Math.random()-0.5)*0.8;}
  else if(m.flee<=0)animalThink(m,T,dt);
  if(m.onGround&&(m.state==='walk'||m.flee>0))m.vy=m.flee>0?6:4.6;
}
// ---- bees: out by day for pollen, home with it; five loads fill a nest with honey ----
const BEEDEAD=new Map(),FLOWERS=t=>t===POPPY||t===DANDELION||t===BFLOWER||(t>FPOT&&t<FPOT+4);let hiveT=0;
function angerBees(x,y,z){for(const m of MOBS)if(m.kind==='bee'&&Math.hypot(m.x-x,m.y-y,m.z-z)<20&&!(m.ex&2)){m.angry=20;setEx(m,m.ex|2);mobVoice('bee',0.4,true,1,m);}}
function flowersNear(x,y,z){const l=[];for(let a=-7;a<=7;a++)for(let b=-5;b<=4;b++)for(let c=-7;c<=7;c++)if(FLOWERS(getBlock(x+a,y+b,z+c)))l.push([x+a,y+b,z+c]);return l;}
function beeDay(){return DIM===0&&AMB.value>0.45&&!(rainLvl>0.4);}
function updateHives(dt){ // the one who runs a nest (see runner) lets its two bees out
  if((hiveT-=dt)>0)return;hiveT=2;if(!meActive()||!NET||!beeDay())return;
  const G=ghostMobs().filter(m=>m.kind==='bee');
  for(const [x,y,z] of chunkList('nests',2,40)){
    if(!isNest(getBlock(x,y,z))||!mineSince(x,y,z,11))continue;
    const k=x+','+y+','+z,own=MOBS.filter(m=>m.kind==='bee'&&m.home&&m.home.join()===k),n=own.length+G.filter(m=>Math.hypot(m.x-x,m.z-z)<9).length;
    if(n>=2||(BEEDEAD.get(k)||0)>performance.now()||MOBS.filter(m=>m.kind==='bee').length>7)continue;
    const d=getBlock(x,y,z)-BNEST&3,a=x-HD[d][0],c=z-HD[d][1];if(isSolid(getBlock(a,y,c)))continue;
    if(!flowersNear(x,y,z).length&&!(x+z&3))continue;
    const m=spawnMob('bee',a+0.5,y+0.3,c+0.5,0,false);m.home=[x,y,z];m.yaw=m.tyaw=Math.atan2(HD[d][0],HD[d][1]);
  }
}
function updateBee(m,dt){
  const T=target(m),h=m.home;m.t-=dt;m.atk-=dt;m.age=(m.age||0)+dt;m.snd-=dt;
  const fly=(x,y,z,v)=>{const dx=x-m.x,dy=y-m.y,dz=z-m.z,d=Math.hypot(dx,dy,dz)||1,k=1-Math.exp(-3*dt),s=Math.min(v,d*2.5+0.2);m.vx+=(dx/d*s-m.vx)*k;m.vy+=(dy/d*s-m.vy)*k;m.vz+=(dz/d*s-m.vz)*k;if(Math.hypot(dx,dz)>0.3)m.tyaw=Math.atan2(-dx,-dz);return d;};
  if(m.stung!==undefined&&(m.stung-=dt)<0){killMob(m,false);return;} // a bee stings once
  if(m.ex&2){
    if((m.angry=(m.angry===undefined?20:m.angry)-dt)<=0||!T.ok||m.stung!==undefined)setEx(m,m.ex&1);
    else{const d=fly(T.x,T.y+1.1,T.z,5.2);if(d<1.1&&m.atk<=0){m.atk=2;T.hurt(2,m.x,m.z,[9,8,0]);m.stung=6;mobVoice('bee',0.4,true,1,m);}}
  }else if(!h||!isNest(getBlock(...h))){if(m.t<=0){m.t=2+Math.random()*3;m.go=[m.x+(Math.random()-0.5)*8,Math.max(2,m.y+(Math.random()-0.55)*3),m.z+(Math.random()-0.5)*8];if(Math.random()<(h?0.15:0.02)){m.dead=true;}}if(m.go)fly(...m.go,2);}
  else{
    const d=getBlock(...h)-BNEST&3,fx=h[0]+0.5-HD[d][0]*0.8,fz=h[2]+0.5-HD[d][1]*0.8;
    if(m.ex&1||!beeDay()||m.age>70){ // home
      if(m.ex&1&&Math.random()<dt*0.5)dust(m);
      const q=fly(fx,h[1]+0.35,fz,3);if(m.hitWall)m.vy=2.4;
      if(q<0.45||(m.late=(m.late||0)+dt)>30){
        if(m.ex&1&&q<0.6&&mineSince(...h,11)){const b=getBlock(...h),full=(b>=BNESTF&&b<BHIVE)||b>=BHIVEF,n=full?5:cget(...h,26)+1;if(!full){cput(...h,26,n);if(n>=5)quietSet(...h,b+4);}}
        BEEDEAD.set(h.join(),performance.now()+(beeDay()?9000:0));m.home=null;removeMob(m);MOBS.splice(MOBS.indexOf(m),1);return;
      }
    }else{
      if(!m.fl||!FLOWERS(getBlock(...m.fl))){const l=flowersNear(...h);m.fl=l.length?l[Math.random()*l.length|0]:null;if(!m.fl)m.age+=20;m.sip=0;}
      if(m.fl){const q=fly(m.fl[0]+0.5,m.fl[1]+0.75,m.fl[2]+0.5,2.6);if(m.hitWall)m.vy=2.4;
        if(q<0.5&&(m.sip+=dt)>4){setEx(m,1);m.fl=null;m.late=0;}else if((m.late=(m.late||0)+dt)>25){m.fl=null;m.late=0;}}
      else if(m.t<=0){m.t=2;m.go=[h[0]+(Math.random()-0.5)*8,h[1]+Math.random()*2,h[2]+(Math.random()-0.5)*8];}
      if(!m.fl&&m.go&&!(m.ex&1))fly(...m.go,2);
    }
  }
  const fb=getBlock(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z));if(isFluid(fb))m.vy=2;
  m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*6);moveEnt(m,dt);if(m.y<-12)m.dead=true;
  if(m.snd<=0){m.snd=1.5+Math.random()*3;const q=Math.hypot(SELF.x-m.x,SELF.y-m.y,SELF.z-m.z);if(q<12)mobVoice('bee',0.3/(1+q*0.3),!!(m.ex&2),m.pitch,m);}
  m.flap(m.age);m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function dust(m){ // pollen falls on the field below and helps it grow
  const x=Math.floor(m.x),z=Math.floor(m.z);
  for(let y=Math.floor(m.y),k=0;k<4;k++,y--){const b=getBlock(x,y,z);if(b===AIR)continue;if(isCrop(b)&&b!==WHEAT+7&&!(b>=CARC&&(b-CARC&3)===3)&&Math.random()<0.5){quietSet(x,y,z,b+1);blockParticles(x,y,z,DANDELION);}return;}
}
const GENTLE=new Set(['hghast','parrot','villager','golem','wolf','horse','cat','bee']); // their own rules, not counted as the usual animals
function hearts(m,n=5){for(let i=0;i<n;i++){const k=pNext;blockParticles(m.x-0.5,m.y+m.h*0.7,m.z-0.5,WOOLR);for(let j=0;j<11;j++)pDat[(k+j)%PMAX].life=0.02;}}

// --- animals: feeding, young ones, shearing, dogs and horses ---------------------------------
const FEED={turtle:[SEAG,KELP],panda:[BAMB],parrot:[SEEDS,MSEEDS,PSEEDS],rabbit:[CARROT,GCARROT,DANDELION],fox:[BERRY],cat:[FISH,SALMON],cow:[WHEATI],sheep:[WHEATI],pig:[WHEATI,APPLE,CARROT,POTATO],chicken:[SEEDS,MSEEDS,PSEEDS],horse:[APPLE,WHEATI,GAPPLE,GCARROT],wolf:[BEEF,STEAK,PORK,PORKC,CHICK,CHICKC,MUTTON,MUTTONC,ROTTEN]};
const KEPT=[]; // animals of ours that are far away: they wait there
const mobRec=m=>({k:m.kind,x:m.x,y:m.y,z:m.z,d:m.dim===undefined?DIM:m.dim,e:m.ex|0,b:m.baby?Math.max(1,m.grow|0):0,h:m.hp,c:m.cool>0?m.cool|0:0,l:m.love>0?m.love|0:0,...(m.nm?{n:m.nm}:{}),...(Array.isArray(m.rope)?{o:m.rope}:{})});
function spawnRec(r){
  const m=spawnMob(r.k,r.x,r.y,r.z,r.e|0,!!r.b);
  if(r.b)m.grow=r.b;
  m.hp=Math.max(1,Math.min(MOBHP2[r.k]||MOBHP[r.k]||8,r.h||8));m.cool=r.c||0;m.love=r.l||0;m.keep=true;if(r.n)nameMob(m,cleanName(r.n));if(Array.isArray(r.o)&&r.o.length===3&&fin(...r.o)&&Math.hypot(r.o[0]-r.x,r.o[2]-r.z)<17&&ROPEK.has(r.k))m.rope=r.o.map(Math.floor);
  return m;
}
const MOBHP2={wolf:20,horse:24};
function stashKept(){ // before leaving this dimension; dogs that follow come along
  for(const m of MOBS)if(m.keep&&!m.dead){if(m.rope===1)unrope(m,true);const r=mobRec(m);if(isPet(m)&&!(m.ex&2)&&near(m.x,m.z,24))r.f=1;KEPT.push(r);}
}
function updateKept(){
  for(let i=KEPT.length-1;i>=0;i--){
    const r=KEPT[i];
    if(r.f){r.d=DIM;r.x=P.x+Math.random()-0.5;r.y=P.y+0.1;r.z=P.z+Math.random()-0.5;}
    if(r.d!==DIM||!near(r.x,r.z,64))continue;
    const c=chunks.get(ckey(Math.floor(r.x)>>4,Math.floor(r.z)>>4));
    if(!c||!c.built)continue;
    KEPT.splice(i,1);spawnRec(r);
  }
}
function nameMob(m,s){ // a name above its head; whoever moves it tells the others now and then
  if(m.nm===s&&m.ntag)return;m.nm=s;if(m.ntag){m.group.remove(m.ntag);m.ntag.material.map.dispose();m.ntag.material.dispose();m.ntag=null;}
  if(s){m.ntag=nameSprite(s);const k=m.group.scale.y||1;m.ntag.position.set(0,(m.h+0.35)/k,0);if(k!==1)m.ntag.scale.multiplyScalar(1/k);m.group.add(m.ntag);}
}
// a lead: from an animal to the hand of the one who moves it, or to a fence. m.rope = 1 (my hand) or [x,y,z]; others get it as a player's id or a place
const ROPEK=new Set(['cow','sheep','pig','chicken','horse','panda']),ROPEL=[];
function unrope(m,drop){if(!m.rope)return;m.rope=0;m.told=3;nameT0=0;if(drop)spawnDrop(m.x,m.y+0.5,m.z,LEADI);}
function ropeThink(m,dt){ // true: it is being pulled
  const r=m.rope,f=Array.isArray(r),x=f?r[0]+0.5:P.x,y=f?r[1]+0.5:P.y,z=f?r[2]+0.5:P.z,dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);
  if((f&&near(x,z,60)&&getBlock(...r)!==FENCE)||(!f&&dead)||d>16||Math.abs(y-m.y)>14){unrope(m,true);SND.noise({f:900,q:1,dur:0.1,vol:0.2});return false;}
  if(d<(f?4.5:3.2))return false;
  m.state='walk';m.t=0.5;m.flee=0;m.tyaw=Math.atan2(-dx,-dz);
  if(d>6){const k=Math.min(1,dt*3);m.vx+=(dx/d*7-m.vx)*k;m.vz+=(dz/d*7-m.vz)*k;if(y>m.y+1&&m.onGround)m.vy=7;}
  return true;
}
function tieRope(x,y,z){let n=0;for(const m of MOBS)if(m.rope===1&&!m.dead&&Math.hypot(m.x-x,m.z-z)<12){m.rope=[x,y,z];n++;}if(n){nameT0=0;blockSound(WOOLW,'place');goalDone('lead');}return n>0;}
function updateRopes(){
  let n=0;const put=(m,x,y,z)=>{
    let l=ROPEL[n];if(!l){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(27),3));l=ROPEL[n]=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x6a4a28}));l.frustumCulled=false;scene.add(l);}
    const a=l.geometry.attributes.position,s=m.group.position,h=m.h*0.7,sag=Math.max(0.05,0.9-Math.hypot(x-s.x,z-s.z)*0.12);for(let i=0;i<9;i++){const t=i/8;a.setXYZ(i,s.x+(x-s.x)*t,s.y+h+(y-s.y-h)*t-sag*4*t*(1-t),s.z+(z-s.z)*t);}a.needsUpdate=true;l.visible=true;n++;};
  const hand=(q,x,y,z,w)=>[x+Math.cos(w)*0.35,y+0.85,z-Math.sin(w)*0.35];
  for(const m of [...MOBS,...ghostMobs()]){if(!m.rope||m.dead||n>=16||!near(m.x,m.z,48))continue;
    if(Array.isArray(m.rope))put(m,m.rope[0]+0.5,m.rope[1]+0.75,m.rope[2]+0.5);else if(m.rope===1||m.rope===MYID)put(m,...hand(0,P.x,P.y,P.z,yaw));else{const r=REM.get(m.rope);if(r&&r.dim===DIM)put(m,...hand(0,r.x,r.y,r.z,r.yaw));}}
  for(let i=n;i<ROPEL.length;i++)ROPEL[i].visible=false;
}
let nameT0=0;
function tellNames(dt){if((nameT0-=dt)>0||!NET)return;nameT0=MOBS.some(m=>m.rope)?2.5:6;const l=MOBS.filter(m=>(m.nm||m.rope||m.told>0)&&m.nid&&!m.dead).slice(0,12).map(m=>{if(m.told>0&&--m.told)nameT0=1;return [m.nid,m.nm||'',m.rope===1?MYID:m.rope||0];});if(l.length&&REM.size)NET.event({t:'named',l});}
const FEEDTAME=r=>((r.k==='wolf'||r.k==='cat'||r.k==='parrot')&&r.e&1)||(r.k==='horse'&&r.e&8)||((r.k==='strider'||r.k==='hghast')&&r.e&16); // saved first
let wantMob=0; // an animal somebody else's computer moves: ask for it, then do what we were about to do
const KEEPS=new Set(['hghast','cow','sheep','pig','chicken','wolf','horse','strider','cat','fox','rabbit','parrot','panda','turtle']); // may be saved with a player, so a name is not lost
const animalUse=m=>{ // what a right click would do to this animal: a function, or null
  const it=heldT(),k=m.kind,ex=m.ex|0,food=FEED[k]&&FEED[k].includes(it),baby=m.baby||(m.ghost&&(m.fl&1));
  const eat=()=>{useHeld();SND.noise({f:900,q:1.2,dur:0.09,vol:0.22});m.keep=true;};
  if(m.rope)return ()=>{unrope(m,false);if(survival&&give(LEADI,1))spawnDrop(m.x,m.y+0.5,m.z,LEADI);blockSound(WOOLW,'place');};
  if(it===LEADI&&ROPEK.has(k)&&!m.ridden)return ()=>{useHeld();m.rope=1;m.keep=true;nameT0=0;blockSound(WOOLW,'place');};
  if(it===NTAG&&KEEPS.has(k))return ()=>{const s=cleanName(prompt('What is its name?',m.nm||'')||'');if(!s)return;useHeld();nameMob(m,s);m.keep=true;nameT0=0;goalDone('name');SND.tone({f:900,dur:0.08,vol:0.12,type:'triangle',slide:1.3});};
  if(k==='dolphin')return RAWFISH(it)?()=>{eat();hearts(m);mobVoice('dolphin',0.4,false,1,m);toast('It knows a place. Follow it');if(m.ghost)NET.event({t:'dolph',to:m.owner,i:m.n});else feedDolphin(m,MYID);}:null;
  if(k==='piglin')return it===GOLDI&&!(ex&8)&&!m.aggro?()=>{if(giveGold(m)){useHeld();goalDone('barter');}}:null;
  if(k==='strider'){
    if(it===SADDLE&&!(ex&16)&&!baby)return ()=>{useHeld();setEx(m,ex|16);m.keep=true;blockSound(WOOLW,'place');};
    if(it===WFUNG)return ()=>{eat();m.hp=Math.min(20,m.hp+6);hearts(m);if(baby)m.grow=(m.grow||300)*0.8;m.keep=!!(ex&16)||!!m.nm;};
    return ex&16&&!baby?()=>mountHorse(m):null;
  }
  if(k==='sheep'&&it===SHEARS&&!(ex&16)&&!baby)return ()=>{
    m.keep=true;setEx(m,ex|16);const n=1+(Math.random()*3|0);
    if(survival)spawnDrop(m.x,m.y+0.9,m.z,WOOLW+(ex&15),undefined,undefined,n);
    wearHeld();SND.noise({f:3200,q:1.4,dur:0.09,vol:0.25});SND.noise({f:2600,q:1.4,dur:0.09,vol:0.25,at:0.12});
  };
  if(k==='sheep'&&(isDye(it)||it===BONEMEAL)){const c=it===BONEMEAL?0:it-DYE+1;if((ex&15)!==c)return ()=>{eat();setEx(m,ex&~15|c);goalDone('dye');};}
  if(k==='wolf'&&!(ex&1))return it===BONE?()=>{
    eat();
    if(Math.random()<0.34){setEx(m,1);m.hp=20;m.aggro=false;hearts(m);toast('The wolf is yours now. Right-click: sit or follow');goalDone('dog');mobVoice('wolf',0.35,false,1,m);}
    else{blockParticles(Math.floor(m.x),Math.floor(m.y+0.6),Math.floor(m.z),STONE);m.keep=!!m.nm;}
  }:null;
  if(k==='parrot'){
    if(!(ex&1))return food?()=>{eat();if(Math.random()<0.34){setEx(m,ex|1);hearts(m);toast('The parrot is yours now. Right-click: sit or follow');goalDone('parrot');mobVoice('parrot',0.35,false,1,m);}else{blockParticles(Math.floor(m.x),Math.floor(m.y+0.4),Math.floor(m.z),STONE);m.keep=!!m.nm;}}:null;
    if(food&&m.hp<6&&!m.ghost)return ()=>{eat();m.hp=6;hearts(m,2);};
    return ()=>{setEx(m,ex^2);m.go=null;SND.tone({f:700,dur:0.05,vol:0.1});};
  }
  if(k==='cat'&&!(ex&1))return food&&!baby?()=>{
    eat();
    if(Math.random()<0.34){setEx(m,ex|1);hearts(m);toast('The cat is yours now. Right-click: sit or follow');goalDone('cat');mobVoice('cat',0.35,false,1,m);}
    else{blockParticles(Math.floor(m.x),Math.floor(m.y+0.4),Math.floor(m.z),STONE);m.keep=!!m.nm;}
  }:null;
  if(k==='cow'&&it===BUCKET&&!baby)return ()=>{m.keep=true;swapHeld(MILK);SND.noise({f:1400,q:1.4,dur:0.25,vol:0.2,sweep:0.6});goalDone('milk');};
  if((k==='wolf'&&food&&m.hp<20||k==='cat'&&food&&m.hp<10)&&!m.ghost)return ()=>{eat();m.hp=Math.min(k==='cat'?10:20,m.hp+(FOOD[it]?FOOD[it][0]:2));hearts(m,2);};
  if(food&&(k!=='wolf'||ex&1)&&(k!=='horse'||ex&8)&&!baby&&!(m.cool>0)&&!(m.love>0))return ()=>{eat();m.love=30;hearts(m);mobVoice(k,0.3,false,1,m);if(k==='turtle')goalDone('turtle');};
  if(food&&baby)return ()=>{eat();m.grow=(m.grow||300)*0.8;hearts(m,1);};
  if(k==='wolf'||k==='cat')return ()=>{setEx(m,ex^2);m.state='idle';SND.tone({f:500,dur:0.05,vol:0.1});};
  if(k==='hghast'&&!baby){
    if(it===HARN&&!(ex&16))return ()=>{useHeld();setEx(m,ex|16);m.keep=true;hearts(m);blockSound(WOOLW,'place');};
    if(it===SHEARS&&ex&16)return ()=>{setEx(m,ex&~16);wearHeld();if(survival)giveOrDrop(HARN,1,0,0);blockSound(WOOLW,'break');};
    return ex&16?()=>mountHorse(m):null;
  }
  if(k==='horse'&&!baby){
    if(it===SADDLE&&ex&8&&!(ex&16))return ()=>{useHeld();setEx(m,ex|16);m.keep=true;blockSound(WOOLW,'place');};
    return ()=>mountHorse(m);
  }
  return null;
};
function setEx(m,ex){m.ex=ex;if(m.look)m.look(ex);}
function useMob(m){
  if(m.isPlayer)return false;
  if(m.kind==='villager'){openTrade(m);return true;}
  if(m.kind==='hghast'&&m.ghost&&m.ex&16&&heldT()!==SHEARS&&boardPass(m))return true;
  const f=animalUse(m);
  if(!f)return false;
  if(m.ghost&&m.kind==='piglin'){NET.event({t:'gold',to:m.owner,i:m.n});useHeld();goalDone('barter');swing();return true;} // stays with its computer
  if(m.ghost&&m.kind!=='dolphin'){wantMob=performance.now();NET.event({t:'adopt',to:m.owner,i:m.n});swing();return true;}
  f();swing();return true;
}
function giveMob(id,i){ // another player wants to do something with an animal we move
  const m=MOBS.find(o=>o.nid===i);
  if(!m||m.dead)return;
  if(m.hostile||m.kind==='villager'||m.kind==='golem'||m.kind==='bee'||m.kind==='dolphin')return;
  if(m.ridden||m.rope===1||(m.keep&&m.kind==='strider'&&m.ex&16)||(m.keep&&(isPet(m)||(m.kind==='horse'&&m.ex&8)))){NET.event({t:'mine',to:id});return;}
  // the one that was clicked goes first; a mate that waits for it comes along
  for(const o of [m,...MOBS.filter(o=>o!==m&&o.kind===m.kind&&o.love>0&&!o.dead&&!o.ridden&&o.rope!==1&&!(o.keep&&(isPet(o)||(o.kind==='horse'&&o.ex&8)))&&Math.hypot(o.x-m.x,o.z-m.z)<9).slice(0,1)]){
    NET.event({t:'mob',to:id,r:{...mobRec(o),p:o.keep?1:0}});
    removeMob(o);MOBS.splice(MOBS.indexOf(o),1);
  }
}
function takeMob(r){
  if(!r||!KEEPS.has(r.k)||!fin(r.x,r.y,r.z,r.e,r.b,r.h,r.c)||(r.l!==undefined&&!fin(r.l))||r.d!==DIM||!near(r.x,r.z,40)||Math.abs(r.y)>1000)return;
  const m=spawnRec(r);m.keep=!!r.p;m.love=Math.min(30,m.love);m.cool=Math.min(240,m.cool);
  if(performance.now()-wantMob<4000){wantMob=0;const f=animalUse(m);if(f)f();}
}
function growUp(m){
  m.baby=false;const b=pack(MODEL[m.kind]());
  m.w=b.w;m.h=b.h;m.speed=b.speed;m.pitch=1;m.group.scale.setScalar(1);
  b.group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
}
function animalThink(m,T,dt){ // true: it is going somewhere on purpose
  if(m.rope&&ropeThink(m,dt))return true;
  if(m.baby&&(m.grow=(m.grow===undefined?300:m.grow)-dt)<=0)growUp(m);
  if(m.cool>0)m.cool-=dt;
  if(m.kind==='chicken'&&!m.baby&&(m.egg=(m.egg===undefined?200+Math.random()*400:m.egg)-dt)<=0){m.egg=300+Math.random()*300;if(DROPS.filter(d=>d.t===EGG).length<8)spawnDrop(m.x,m.y+0.3,m.z,EGG,0,0);const v=0.3/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.1);SND.tone({p:[m.x,undefined,m.z],f:900,dur:0.06,vol:v,type:'triangle',slide:1.6});}
  const go=(x,z)=>{m.state='walk';m.t=1;m.tyaw=Math.atan2(-(x-m.x),-(z-m.z));};
  if(m.love>0){
    m.love-=dt;if(Math.random()<dt*1.2)hearts(m,1);
    const q=MOBS.find(o=>o!==m&&o.kind===m.kind&&o.love>0&&!o.baby&&!o.dead&&Math.hypot(o.x-m.x,o.z-m.z)<9);
    if(q){
      const d=Math.hypot(q.x-m.x,q.z-m.z);
      if(d>m.w+q.w+0.35)go(q.x,q.z);
      else{
        m.state='idle';m.t=1;m.mate=(m.mate||0)+dt;
        if(m.mate>1.6){
          m.mate=q.mate=0;m.love=q.love=0;m.cool=q.cool=240;
          const c=spawnMob(m.kind,(m.x+q.x)/2,m.y+0.1,(m.z+q.z)/2,m.kind==='wolf'?1:m.kind==='cat'?1|(Math.random()<0.5?m:q).ex&28:(Math.random()<0.5?m:q).ex&(m.kind==='sheep'?15:7),true);
          c.keep=m.keep=q.keep=true;hearts(m);hearts(q);spawnXp(c.x,c.y+0.5,c.z,1+(Math.random()*7|0));goalDone('breed');
        }
      }
      return true;
    }
  }
  const held=T.me?heldT():T.held;
  if(FEED[m.kind]&&T.ok&&(m.kind!=='wolf'||m.ex&1)&&!(isPet(m)&&m.ex&2)&&FEED[m.kind].includes(held)&&m.flee<=0){
    const d=Math.hypot(T.x-m.x,T.z-m.z);
    if(d<9){if(d>2)go(T.x,T.z);else{m.state='idle';m.t=0.5;m.tyaw=Math.atan2(-(T.x-m.x),-(T.z-m.z));}return true;}
  }
  return false;
}
// ---- dogs ----
let FOE=null,foeT=0; // what our dogs go for
function setFoe(m){if(m&&!m.isPlayer&&!isPet(m)&&m.kind!=='bee'&&m.kind!=='villager'&&m.kind!=='creeper'&&!(m.kind==='horse'&&m.ex&8)){FOE=m;foeT=12;}}
const alive=m=>m&&!m.dead&&(m.ghost?REM.get(m.owner)&&REM.get(m.owner).ents.get(m.n)===m:MOBS.includes(m));
function bite(m,foe,dmg){
  const fx={x:m.x,z:m.z,k:0,f:0};
  if(foe.ghost)hitRemote(foe,dmg,fx);else damageMob(foe,dmg,true,null,fx);
}
function wolfThink(m,T,dt){
  m.atk-=dt;
  if(!(m.ex&1)){ // wild: leaves people alone until somebody hits it; hunts sheep
    if(m.aggro&&T.ok){
      const d=Math.hypot(T.x-m.x,T.z-m.z);if(d>20)m.aggro=false;
      m.state='walk';m.t=1;m.flee=0;m.tyaw=Math.atan2(-(T.x-m.x),-(T.z-m.z));
      if(d<1.6&&m.atk<=0&&Math.abs(T.y-m.y)<1.6){m.atk=1;T.hurt(3,m.x,m.z);}
      return true;
    }
    return animalThink(m,T,dt);
  }
  if(m.ex&2){m.state='idle';m.t=1;m.aggro=false;m.flee=0;return true;}
  const d=Math.hypot(P.x-m.x,P.z-m.z);
  if(d>22||Math.abs(P.y-m.y)>10){
    for(let i=0;i<12;i++){const x=Math.floor(P.x+(Math.random()-0.5)*5),z=Math.floor(P.z+(Math.random()-0.5)*5),y=Math.floor(P.y);
      if(isSolid(getBlock(x,y-1,z))&&!isSolid(getBlock(x,y,z))&&!isFluid(getBlock(x,y,z))){m.x=x+0.5;m.y=y+0.02;m.z=z+0.5;m.vy=0;break;}}
    return true;
  }
  if(m.kind==='wolf'&&alive(FOE)&&foeT>0&&Math.hypot(FOE.x-P.x,FOE.z-P.z)<20){
    m.aggro=true;m.state='walk';m.t=1;m.flee=0;m.tyaw=Math.atan2(-(FOE.x-m.x),-(FOE.z-m.z));
    const q=Math.hypot(FOE.x-m.x,FOE.z-m.z);
    if(q<1.3+(FOE.w||0.3)&&m.atk<=0&&Math.abs(FOE.y-m.y)<2){m.atk=0.9;bite(m,FOE,4);mobVoice('wolf',0.3,true,1,m);}
    else if(q<4&&q>2&&m.onGround&&m.atk<0.3){m.vy=5.5;m.vx=-Math.sin(m.tyaw)*6;m.vz=-Math.cos(m.tyaw)*6;m.atk=0.4;}
    return true;
  }
  m.aggro=false;
  if(animalThink(m,T,dt)&&m.love>0)return true;
  if(d>4){m.state='walk';m.t=1;m.aggro=d>8;m.tyaw=Math.atan2(-(P.x-m.x),-(P.z-m.z));}
  else if(d<2.5&&m.state==='walk'&&m.t>0.9){m.state='idle';m.t=2;}
  return true;
}
// ---- horses ----
let mount=null,mountT=0,buckT=2;
function mountHorse(m){
  if(mount||riding)return;
  mount=m;m.dry=[P.x,P.y,P.z];m.ridden=true;m.keep=true;m.flee=0;m.love=0;mountT=0;buckT=1.5+Math.random()*2;third=third||0;
  keys={};mineHeld=placeHeld=false;
  toast(m.kind==='hghast'?'W flies where you look, Space goes up, '+offB()+' gets off. Friends can climb on too':m.ex&16?'W A S D ride, Space jumps, C gets off':m.ex&8?'It needs a saddle before you can steer. C gets off':'Hold on! Keep trying until it likes you');
  SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});
}
function offSpot(m){ // where to step down beside it: dry ground, one block higher if need be
  for(const up of [0.05,1.05])for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=m.x+a,y=m.y+up,z=m.z+b,X=Math.floor(x),Z=Math.floor(z);if(bodyHits(x,y,z,PW,PH))continue;
    for(let q=Math.floor(y);q>y-3;q--){const t=getBlock(X,q,Z);if(isLavaAny(t))break;if(isSolid(t))return [x,y,z];}
  }
  return null;
}
function dismount(thrown){
  const m=mount;if(!m)return;
  mount=null;m.ridden=false;m.vx=m.vz=0;
  if(!(m.ex&8)&&!m.nm&&m.kind!=='hghast')m.keep=false;
  P.x=m.x;P.y=m.y+0.4;P.z=m.z;P.vy=thrown?7:3;P.vx=Math.cos(yaw)*3;P.vz=-Math.sin(yaw)*3;P.onGround=false;
  const q=offSpot(m);if(q)[P.x,P.y,P.z]=q;
}
function rideHorse(dt){
  const m=mount;
  if(m.dead||!MOBS.includes(m)||dead){mount=null;m.ridden=false;return false;}
  if(m.kind==='hghast')return flyHappy(dt);
  const lava=m.kind==='strider'?lavaTop(m.x,m.y+0.02,m.z):null,str=m.kind==='strider';
  const steer=(m.ex&24)===24,fluid=!str&&isFluid(getBlock(Math.floor(m.x),Math.floor(m.y+0.5),Math.floor(m.z)));
  let f=0,s=0;
  if(steer&&!invOpen){f=(keys.KeyW?1:0)-(keys.KeyS?0.35:0)-joyY;s=((keys.KeyD?1:0)-(keys.KeyA?1:0))*0.5;m.yaw+=angDiff(yaw,m.yaw)*Math.min(1,dt*7);m.tyaw=m.yaw;}
  else if(!(m.ex&8)){
    mountT+=dt;m.tyaw+=(Math.random()-0.5)*dt*18;m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*5);f=0.35;
    if(m.onGround&&Math.random()<dt*3)m.vy=5;
    if(mountT>buckT){
      m.temper=(m.temper||0)+1;
      if(Math.random()<0.22*m.temper){setEx(m,m.ex|8);hearts(m);toast('The horse is yours. Put a saddle on it to ride');goalDone('horse');mountT=-1e9;}
      else{dismount(true);mobVoice('horse',0.5,true);SND.noise({f:500,dur:0.2,vol:0.3});return false;}
    }
  }
  const fast=str?(lava===null?3:(keys.ShiftLeft||keys.ShiftRight)&&f>0?9:6.5):(keys.ShiftLeft||keys.ShiftRight)&&f>0?11:7.5,sp=fluid?2:fast,bl=1-Math.exp(-(m.onGround?5:1.5)*dt);
  m.vx+=((-Math.sin(m.yaw)*f+Math.cos(m.yaw)*s)*sp-m.vx)*bl;m.vz+=((-Math.cos(m.yaw)*f-Math.sin(m.yaw)*s)*sp-m.vz)*bl;
  if(lava!==null)m.vy=Math.max(-4,Math.min(4,(lava-m.y)*9));else if(fluid)m.vy+=(2-m.vy)*Math.min(1,dt*3);else{m.vy-=24*dt;if(m.vy<-46)m.vy=-46;}
  if(steer&&keys.Space&&m.onGround)m.vy=str?7.4:10.2;
  if(m.blocked&&(f||s)&&(lava!==null||(m.onGround&&m.vy<=0)))m.vy=7.4;
  if(str&&lava!==null&&f)goalDone('strider');
  if(str&&lava===null&&m.onGround&&isSolid(getBlock(Math.floor(m.x),Math.floor(m.y-0.3),Math.floor(m.z))))m.dry=[m.x,m.y+0.05,m.z];
  const x0=m.x,z0=m.z,vy0=m.vy,air0=!m.onGround;moveEnt(m,dt);m.blocked=m.hitWall;
  const at=getBlock(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z));
  if((isLavaAny(at)&&!str)||m.y<-3){dismount();return false;} // everyone for themselves
  if(survival&&air0&&m.onGround&&!isFluid(at)&&vy0<-18){const d=Math.floor(vy0*vy0/48-6);if(d>0){P.x=m.x;P.y=m.y+0.8;P.z=m.z;damagePlayer(d,undefined,undefined,true);if(dead)return false;}}
  const v=Math.hypot(m.x-x0,m.z-z0)/Math.max(dt,1e-3);m.gait=(m.gait||0)+v*dt;
  if(m.gait>1.7&&m.onGround){m.gait=0;SND.noise({f:380,q:1.2,dur:0.05,vol:0.16,type:'lowpass'});SND.noise({f:320,q:1.2,dur:0.05,vol:0.12,type:'lowpass',at:0.09});}
  m.phase+=v*dt*1.9;m.legs.forEach((l,i)=>{const a=Math.min(0.75,v*0.14);l.rotation.x+=(Math.sin(m.phase+(i===0||i===3?0:Math.PI))*a-l.rotation.x)*Math.min(1,dt*14);});
  m.bob=(m.bob||0)+((m.onGround?Math.abs(Math.sin(m.phase))*Math.min(0.09,v*0.012):0)-(m.bob||0))*Math.min(1,dt*14);
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;m.group.rotation.x=0;
  m.sy=m.sy===undefined?m.y:m.sy+(m.y-m.sy)*Math.min(1,dt*(m.onGround?14:60));
  P.x=m.x;P.y=m.sy+0.78+m.bob;P.z=m.z;P.vx=m.vx;P.vz=m.vz;P.vy=0;P.onGround=true;
  camera.position.set(P.x,P.y+P.eye,P.z);camera.rotation.set(pitch,yaw,0);lookBack();
  curFov+=((fast>9&&v>8?82:72)-curFov)*Math.min(1,dt*6);setFov();
  iframe-=dt;lastDmgT+=dt;regenT+=dt;
  if(survival&&food>=18&&hp<20&&regenT>=4){regenT=0;hp++;tire(6);updateHearts();}
  if(keys.KeyC){
    if(str&&!offSpot(m)){keys.KeyC=false;toast('Not here: there is lava all around');}
    else dismount();
  }
  return true;
}

// --- villages: who lives there --------------------------------------------------------------
const VDEAD=new Map();
let HOME=null,vilT=0; // the village we are near
const vkey=v=>v.x+','+v.z;
function updateVillage(dt){
  if((vilT-=dt)>0)return;
  vilT=1.5;
  const v=DIM===0?villageNear(P.x,P.z):null;
  HOME=v&&near(v.x,v.z,85)?v:null;
  if(!HOME)return;
  if(near(v.x,v.z,30))goalDone('village');
  const G=ghostMobs();
  for(let i=MOBS.length-1;i>=0;i--){const m=MOBS[i]; // two of us made the same one: the lower id keeps it
    if((m.kind==='villager'||m.kind==='golem')&&G.some(g=>g.kind===m.kind&&g.owner<MYID&&(m.kind==='golem'||(g.ex&63)===(m.ex&63))&&Math.hypot(g.x-v.x,g.z-v.z)<70)){removeMob(m);MOBS.splice(i,1);}}
  for(const r of REM.values())if(r.dim===0&&r.active&&r.id<MYID&&Math.hypot(r.x-v.x,r.z-v.z)<32)return; // that player's computer looks after them
  const now=performance.now(),have=(k,s)=>MOBS.some(m=>m.kind===k&&(k==='golem'||(m.ex&63)===s))||G.some(m=>m.kind===k&&(k==='golem'||(m.ex&63)===s));
  const built=(x,z)=>{const c=chunks.get(ckey(x>>4,z>>4));return c&&c.built;};
  v.homes.forEach((h,s)=>{
    if(!built(h.x,h.z)||!built(h.fx,h.fz)||have('villager',s)||(VDEAD.get(vkey(v)+s)||0)>now)return;
    const day=AMB.value>0.35,x=day?h.fx:h.x,z=day?h.fz:h.z,y=day?heightAt(x,z)+1:h.y;
    if(isSolid(getBlock(x,y+1,z)))return;
    spawnMob('villager',x+0.5,y+0.02,z+0.5,s|h.prof<<6,false);
  });
  if(built(v.x-3,v.z+3)&&AMB.value>0.2&&[...MOBS,...G].filter(m=>m.kind==='cat'&&!(m.ex&1)&&Math.hypot(m.x-v.x,m.z-v.z)<70).length<2&&!isSolid(getBlock(v.x-3,v.y+2,v.z+3))&&Math.random()<0.2)spawnMob('cat',v.x-2.5,v.y+1.05,v.z+3.5,(Math.random()*5|0)<<2,false);
  if(built(v.x+3,v.z+3)&&!have('golem')&&(VDEAD.get(vkey(v)+'g')||0)<now)spawnMob('golem',v.x+3.5,v.y+1.02,v.z+3.5);
}
function villagerThink(m,T,dt){
  const h=HOME&&HOME.homes[m.ex&63];
  if(!h){m.dead=true;return;}
  const go=(x,z)=>{m.state='walk';m.t=1;m.tyaw=Math.atan2(-(x+0.5-m.x),-(z+0.5-m.z));return Math.hypot(x+0.5-m.x,z+0.5-m.z);};
  // doors open for them and close behind them
  const bx=Math.floor(m.x-Math.sin(m.yaw)*0.75),bz=Math.floor(m.z-Math.cos(m.yaw)*0.75),by=Math.floor(m.y+0.1);
  for(const [x,z] of [[bx,bz],[Math.floor(m.x),Math.floor(m.z)]]){const t=getBlock(x,by,z);if(t>=DOORB&&t<DOORB+8&&!((t-DOORB)&1)&&m.state==='walk'&&m.purpose){swingDoor(x,by,z,true);m.door=[x,by,z];}}
  if(m.door&&Math.hypot(m.door[0]+0.5-m.x,m.door[2]+0.5-m.z)>1.5){const [x,y,z]=m.door,t=getBlock(x,y,z);if(t>=DOORB&&t<DOORB+8&&(t-DOORB)&1)swingDoor(x,y,z,false);m.door=null;}
  m.purpose=false;
  if(ui&&ui.kind==='trade'&&ui.mob===m){m.state='idle';m.t=1;m.flee=0;m.tyaw=Math.atan2(-(P.x-m.x),-(P.z-m.z));return;}
  const foe=[...MOBS,...ghostMobs()].find(o=>(o.kind==='zombie'||RAIDERS.has(o.kind))&&Math.hypot(o.x-m.x,o.z-m.z)<8);
  if(foe&&!m.in){m.flee=Math.max(m.flee,0.4);m.tyaw=Math.atan2(foe.x-m.x,foe.z-m.z);}
  const inside=Math.abs(m.x-h.x-0.5)<2.4&&Math.abs(m.z-h.z-0.5)<2.4,late=AMB.value<0.4||rainLvl>0.5;
  m.in=inside;
  if(late){
    m.flee=0;
    if(inside&&Math.hypot(m.x-h.x-0.5,m.z-h.z-0.5)<0.6){m.state='idle';m.t=2;m.way=0;return;}
    m.purpose=true;
    if(!inside&&!m.way&&go(h.fx,h.fz)<0.5)m.way=1;
    if(inside||m.way)go(h.x,h.z);
    m.lost=(m.lost||0)+dt;
    if(m.lost>40){m.lost=0;m.way=0;m.x=h.x+0.5;m.y=h.y+0.05;m.z=h.z+0.5;m.vy=0;} // could not find the way
  }else{
    m.way=0;m.lost=0;
    if(inside){m.purpose=true;if(go(h.fx,h.fz)<0.6)m.t=2;return;}
    if(Math.hypot(m.x-h.fx,m.z-h.fz)>20)go(h.fx,h.fz);
  }
}
function swingDoor(x,y,z,open){
  const t=getBlock(x,y,z),b=t>=IDOORB?IDOORB:DOORB;
  if(!!((t-b)&1)===open)return;
  quietSet(x,y,z,b+((t-b)^1));
  if(doorTop(getBlock(x,y+1,z)))quietSet(x,y+1,z,(b===IDOORB?IDOORT:DOORT)+((t-b)^1));
  if(near(x,z,24))SND.from(x+0.5,y+1,z+0.5,()=>doorSound(open,b===IDOORB),true);
}
const doorSound=(open,iron)=>{ // the latch, the hinge, and the door against the frame
  if(iron){SND.tone({f:open?330:290,dur:0.2,vol:0.16,type:'triangle'});SND.tone({f:open?905:800,dur:0.12,vol:0.09,type:'triangle'});SND.noise({f:900,q:0.8,dur:0.16,vol:0.18,sweep:open?1.6:0.6});if(!open)SND.tone({f:95,dur:0.14,vol:0.26,slide:0.6,at:0.1});return;}
  SND.noise({f:2600,q:2.5,dur:0.02,vol:0.2});SND.tone({f:310,dur:0.04,vol:0.12,type:'triangle'});creakSound(open?RND(120,150):RND(95,120),open?0.3:0.2,open?0.2:0.12,0.03,open?1.15:0.85);
  if(!open){SND.tone({f:112,dur:0.11,vol:0.32,type:'triangle',slide:0.6,at:0.17});SND.noise({f:480,q:0.7,dur:0.07,vol:0.26,type:'lowpass',at:0.17});SND.noise({f:2400,q:2.5,dur:0.02,vol:0.14,at:0.2});}
};
// --- pillagers, their towers, and raids on villages ----------------------------------------------
const mobHits=(e,a,m)=>{const fx={x:m.x,z:m.z,k:0,f:0};if(e.ghost)hitRemote(e,a,fx,true);else damageMob(e,a,false,null,fx);};
function raiderThink(m,T,dt){ // true: stands still
  m.atk-=dt;
  const D=e=>Math.hypot(e.x-m.x,e.z-m.z),on=m.ex&2,dT=T.ok&&Math.abs(T.y-m.y)<14?D(T):1e9;
  if((m.fT=(m.fT||0)-dt)<=0){
    m.fT=0.5;let f=null,fd=on?20:0;
    if(on)for(const o of [...MOBS,...ghostMobs()])if((o.kind==='villager'||o.kind==='golem')&&!o.dead&&Math.abs(o.y-m.y)<8){const d=D(o)+(o.kind==='golem'?4:0);if(d<fd){fd=d;f=o;}}
    m.foe=f&&!(dT<18&&dT<fd+5)?f:null;
  }
  if(m.pose>0&&(m.pose-=dt)<=0)setEx(m,m.ex&~4);
  const up=t=>{m.pose=t;if(!(m.ex&4))setEx(m,m.ex|4);};
  const e=m.foe||(dT<(on?22:17)?T:null);
  const bx=Math.floor(m.x-Math.sin(m.yaw)*0.75),bz=Math.floor(m.z-Math.cos(m.yaw)*0.75),by=Math.floor(m.y+0.1),t=on&&m.kind!=='ravager'?getBlock(bx,by,bz):0;
  if(t>=DOORB&&t<DOORB+8&&!((t-DOORB)&1))swingDoor(bx,by,bz,true); // no door stops a raid
  const go=(x,z)=>{m.state='walk';m.t=1;m.flee=0;m.tyaw=Math.atan2(-(x-m.x),-(z-m.z));return Math.hypot(x-m.x,z-m.z);};
  if(!e){
    m.aggro=!!(on&&RAID);
    if(on&&RAID){
      if(go(RAID.v.x+0.5,RAID.v.z+0.5)<7)m.state='idle';
      else if((m.stT=(m.stT||0)+dt)>18){m.stT=0;const d=D(RAID.v);if(m.stD!==undefined&&d>m.stD-4&&d>12){const s=raidSpot(RAID.v,12,18);if(s){m.x=s[0];m.y=s[1];m.z=s[2];m.vy=0;}}m.stD=d;} // lost its way
    }else if(m.camp&&D(m.camp)>13)go(m.camp.x,m.camp.z);
    return false;
  }
  m.aggro=true;
  const d=D(e),dx=e.x-m.x,dz=e.z-m.z,h=e===T?1.1:1;
  if(m.foe&&e.kind==='villager'&&!e.ghost&&e.in&&m.kind!=='ravager'&&HOME&&HOME.homes[e.ex&63]&&d>2.5){const q=HOME.homes[e.ex&63];if(m.way!==e&&go(q.fx+0.5,q.fz+0.5)<0.9)m.way=e;else if(m.way===e)go(e.x,e.z);} // round to the door
  else go(e.x,e.z);
  const sees=()=>{const a=e.y+h-(m.y+1.5),l=Math.hypot(dx,a,dz)||1,q=raycastVox(m.x,m.y+1.5,m.z,dx/l,a/l,dz/l,l-0.4);return !q||!isSolid(q.b);};
  const hurt=(a,s)=>{if(e===T)T.hurt(a,m.x,m.z,s);else mobHits(e,a,m);};
  if(m.kind==='pillager'){
    if(d>=15)return false;
    if((m.seeT=(m.seeT||0)-dt)<=0){m.seeT=0.25;m.see=sees();}
    if(!m.see)return false;
    if(d<4&&e===T)m.tyaw+=Math.PI;
    if(m.atk<1.2)up(0.5);
    if(m.atk<=0){
      m.atk=2.4+Math.random();m.yaw=Math.atan2(-dx,-dz);const v=28,q=d/v,j=0.05*d;
      shootArrow(m.x+dx/(d||1)*0.5,m.y+1.4,m.z+dz/(d||1)*0.5,dx+(Math.random()-0.5)*j,e.y+h-(m.y+1.4)+10*q*q+(Math.random()-0.5)*j*0.6,dz+(Math.random()-0.5)*j,v,4,false);
      if(e!==T)mobHits(e,4,m);
    }
    return d>=4;
  }
  if(m.kind==='evoker'){
    if(m.cast){
      m.cast.t-=dt;
      if(m.cast.t<=0){const c=m.cast;m.cast=null;
        if(c.e===T||!c.e.dead)if(Math.hypot(c.e.x-c.x,c.e.z-c.z)<1.5&&Math.abs(c.e.y-c.y)<2.5){if(c.e.hurt)c.e.hurt(6,m.x,m.z);else mobHits(c.e,6,m);}}
      return true;
    }
    if(d<13&&m.atk<=0&&sees()){m.atk=3.2+Math.random()*1.4;up(1.1);m.cast={e,x:e.x,y:e.y,z:e.z,t:0.95};fangsAt(e.x,e.y,e.z,m.x,m.z);NET.event({t:'fangs',x:e.x,y:e.y,z:e.z,a:m.x,b:m.z});}
    if(d<5&&e===T)m.tyaw+=Math.PI;
    return d>=5&&d<12;
  }
  const big=m.kind==='ravager';
  if(d<8&&!big)up(0.4);
  if(d<(big?2.7:1.8)&&Math.abs(e.y-m.y)<2.4&&m.atk<=0){
    m.atk=big?1.6:1.2;hurt(big?9:7);SND.noise({p:[m.x,undefined,m.z],f:big?200:900,q:1,dur:0.14,vol:0.3/(1+Math.hypot(m.x-P.x,m.z-P.z)*0.08)});
    if(big)mobVoice('ravager',0.4/(1+Math.hypot(m.x-P.x,m.z-P.z)*0.06),true,1,m);
  }
  return d<(big?1.8:1);
}
const FANGS=[],fangMat=new THREE.MeshLambertMaterial({color:0xd8d0c0});
function fangsAt(x,y,z,fx,fz){ // rings of teeth snap out of the ground where you stood
  if(FANGS.length>12)return;
  const l=Math.hypot(x-fx,z-fz)||1,g=new THREE.Group();
  for(let i=0;i<14;i++){
    const a=i<9?i/9*6.283:0,r=i<9?1.05:0,k=i<9?0:(i-8)/6,px=i<9?x+Math.cos(a)*r:fx+(x-fx)*k,pz=i<9?z+Math.sin(a)*r:fz+(z-fz)*k,b=mbox(0.16,0.8,0.16,0xd8d0c0,px,0.3,pz);
    b.rotation.y=a;b.userData.d=i<9?0.25+Math.random()*0.08:0.05+k*0.2;b.userData.y=y-0.1;g.add(b);
  }
  scene.add(g);FANGS.push({g,t:0,x,z});
  SND.tone({p:[x,undefined,z],f:220,dur:0.7,vol:0.2/(1+Math.hypot(x-P.x,z-P.z)*0.07),type:'triangle',slide:2.2,vibF:9,vibD:20});
}
function updateFangs(dt){
  for(let i=FANGS.length-1;i>=0;i--){const f=FANGS[i],o=f.t;f.t+=dt;
    for(const b of f.g.children){const k=(f.t-0.6-b.userData.d)*8;b.position.y=b.userData.y+Math.max(-0.45,Math.min(0.35,k<4?-0.45+k*0.8:0.35-(k-4)*0.5));b.visible=f.t>0.5;}
    if(o<0.9&&f.t>=0.9)SND.noise({p:[f.x,undefined,f.z],f:1500,q:1.4,dur:0.12,vol:0.35/(1+Math.hypot(f.x-P.x,f.z-P.z)*0.07)});
    if(f.t>1.8){scene.remove(f.g);f.g.children.forEach(b=>b.geometry.dispose());FANGS.splice(i,1);}
  }
}
// --- piglins, hoglins and striders ----------------------------------------------------------------
const BARTER=[[OBSIDIAN,1,1,5],[POT+6,1,1,4],[PEARL,2,4,4],[STRING,3,9,8],[LEATHER,2,4,9],[SOUL,2,8,9],[NBRICK,2,8,9],[GRAVEL,8,16,9],[ARROW,6,12,8],[GLOWSTONE,2,5,8],[IRONI,2,5,7],[MCREAM,1,2,6],[SHROOM,1,2,6],[BASALT,8,16,6],[GAPPLE,1,1,1]];
const goldOn=T=>((T===SELF?armorLook():T.look)||'').slice(0,4).includes('6');
function angerPigs(x,z,kind,r){for(const o of MOBS)if(o.kind===kind&&!o.dead&&Math.hypot(o.x-x,o.z-z)<r){o.angry=25;o.gold=null;if(o.adm>0){o.adm=0;setEx(o,o.ex&~8);}}}
function touchGold(x,z){if(DIM!==1)return;angerPigs(x,z,'piglin',16);NET.event({t:'oink',x,z});} // they do not like you at their gold, or at chests
function giveGold(m){if(m.dead||m.ex&8||m.angry>0)return false;m.adm=4.5;setEx(m,(m.ex&~4)|8);m.vx=m.vz=0;mobVoice('piglin',0.35/(1+Math.hypot(m.x-P.x,m.z-P.z)*0.1),false,1.4,m);return true;}
function pigThink(m,T,dt){ // true: stands still
  m.atk-=dt;if(m.angry>0)m.angry-=dt;if(m.pose>0&&(m.pose-=dt)<=0)setEx(m,m.ex&~4);
  const dx=T.x-m.x,dz=T.z-m.z,d=Math.hypot(dx,dz)||1,z=m.kind==='zpig';
  if(m.adm>0){
    m.aggro=false;m.flee=0;
    if((m.adm-=dt)<=0){
      setEx(m,m.ex&~8);const sum=BARTER.reduce((s,q)=>s+q[3],0);let r=Math.random()*sum,i=0;while((r-=BARTER[i][3])>0&&i<BARTER.length-1)i++;
      const [t,a,b]=BARTER[i],s=T.ok&&d<12?3/d:0;spawnDrop(m.x,m.y+1.3,m.z,t,dx*s,dz*s,a+(Math.random()*(b-a+1)|0));mobVoice('piglin',0.3/(1+d*0.1),false,0.9,m);
    }
    return true;
  }
  if(!z&&!(m.angry>0)&&(m.lookT=(m.lookT||0)-dt)<=0){ // gold on the ground draws them
    m.lookT=0.3;m.gold=DROPS.find(o=>o.dim===DIM&&o.t===GOLDI&&o.n>0&&Math.abs(o.y-m.y)<3&&Math.hypot(o.x-m.x,o.z-m.z)<9)||null;
    if(m.gold&&Math.hypot(m.gold.x-m.x,m.gold.z-m.z)<1.3&&giveGold(m)){if(--m.gold.n<=0){const i=DROPS.indexOf(m.gold);if(i>=0)killDrop(i);}m.gold=null;goalDone('barter');return true;}
  }
  if(m.gold){m.aggro=false;m.state='walk';m.t=0.6;m.tyaw=Math.atan2(-(m.gold.x-m.x),-(m.gold.z-m.z));return false;}
  const mad=m.angry>0||(!z&&!goldOn(T));
  if(!T.ok||!mad||d>(m.angry>0?28:15)||Math.abs(T.y-m.y)>9){m.aggro=false;return false;}
  m.aggro=true;m.state='walk';m.t=1;m.flee=0;m.tyaw=Math.atan2(-dx,-dz);
  const up=t=>{m.pose=t;if(!(m.ex&4))setEx(m,m.ex|4);};
  if(!z&&m.ex&1){
    if((m.seeT=(m.seeT||0)-dt)<=0){m.seeT=0.25;const a=T.y+1.1-(m.y+1.5),l=Math.hypot(dx,a,dz)||1,q=raycastVox(m.x,m.y+1.5,m.z,dx/l,a/l,dz/l,l-0.4);m.see=!q||!isSolid(q.b);}
    if(!m.see)return false;
    if(d<4)m.tyaw+=Math.PI;
    if(m.atk<1.1)up(0.5);
    if(m.atk<=0){m.atk=2.4+Math.random();m.yaw=Math.atan2(-dx,-dz);const v=28,q=d/v,j=0.05*d;shootArrow(m.x+dx/d*0.5,m.y+1.4,m.z+dz/d*0.5,dx+(Math.random()-0.5)*j,T.y+1.1-(m.y+1.4)+10*q*q+(Math.random()-0.5)*j*0.6,dz+(Math.random()-0.5)*j,v,4,false);}
    return d>=4&&d<13;
  }
  if(d<1.9&&Math.abs(T.y-m.y)<2.2&&m.atk<=0){m.atk=1.2;up(0.35);T.hurt(5,m.x,m.z);}
  return false;
}
function hogThink(m,T,dt){
  m.atk-=dt;const dx=T.x-m.x,dz=T.z-m.z,d=Math.hypot(dx,dz);
  m.aggro=T.ok&&d<(m.aggro?20:13)&&Math.abs(T.y-m.y)<6;if(!m.aggro)return;
  m.state='walk';m.t=1;m.flee=0;m.tyaw=Math.atan2(-dx,-dz);
  if(d<2&&m.atk<=0){m.atk=1.6;T.hurt(6,m.x,m.z);mobVoice('hoglin',0.4/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.1),false,1.2,m);}
}
const lavaTop=(x,y,z)=>{x=Math.floor(x);z=Math.floor(z);let t=Math.floor(y);if(!isLavaAny(getBlock(x,t,z)))return null;while(isLavaAny(getBlock(x,t+1,z)))t++;return t+0.88;}; // how high the lava stands here
function updateStrider(m,dt){
  if(m.baby&&(m.grow=(m.grow===undefined?300:m.grow)-dt)<=0)growUp(m);
  const T=target(m),dx=T.x-m.x,dz=T.z-m.z,d=Math.hypot(dx,dz),top=lavaTop(m.x,m.y+0.02,m.z),wants=T===SELF&&T.ok&&d<11&&heldT()===WFUNG;
  if((m.t-=dt)<=0){if(m.state==='walk'){m.state='idle';m.t=1+Math.random()*3;}else{m.state='walk';m.t=3+Math.random()*5;m.tyaw=Math.random()*6.283;}}
  if(wants){m.state=d>2.2?'walk':'idle';m.t=0.5;m.tyaw=Math.atan2(-dx,-dz);}
  if(m.flee>0){m.flee-=dt;m.state='walk';}
  m.yaw+=angDiff(m.tyaw,m.yaw)*Math.min(1,dt*3);
  const sp=m.state==='walk'?(top!==null?2.6:1.1)*(m.flee>0?1.8:1):0,bl=1-Math.exp(-6*dt);
  m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*bl;m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*bl;
  if(top!==null)m.vy=Math.max(-4,Math.min(4,(top-m.y)*9));else{m.vy-=24*dt;if(m.vy<-46)m.vy=-46;}
  if(m.blocked&&sp&&(m.onGround||top!==null))m.vy=7;
  if(isWaterAny(getBlock(Math.floor(m.x),Math.floor(m.y+0.3),Math.floor(m.z)))&&(m.wetT=(m.wetT||0)+dt)>1){m.wetT=0;damageMob(m,1,false);if(m.dead)return;}
  moveEnt(m,dt);m.blocked=m.hitWall;if(m.y<-12)m.dead=true;
  m.phase+=sp*dt*3.2;m.legs.forEach((l,i)=>{l.rotation.x+=((sp?Math.sin(m.phase+i*Math.PI)*0.6:0)-l.rotation.x)*Math.min(1,dt*10);});
  if((m.snd-=dt)<=0){m.snd=8+Math.random()*12;if(d<26)mobVoice('strider',0.3/(1+d*0.12),false,m.pitch,m);}
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
function witchThink(m,T,dt){ // throws bottles, and drinks one when she is hurt
  m.atk-=dt;
  if(m.hp<16&&(m.sip=(m.sip||1.5)-dt)<=0){m.sip=5;m.hp=Math.min(26,m.hp+5);burst(m.x,m.y+1.7,m.z,POTCOL[2]);SND.tone({p:[m.x,undefined,m.z],f:520,dur:0.2,vol:0.2/(1+Math.hypot(m.x-P.x,m.z-P.z)*0.1),type:'triangle',slide:1.4});}
  const dx=T.x-m.x,dz=T.z-m.z,d=Math.hypot(dx,dz);
  if(!T.ok||d>16||Math.abs(T.y-m.y)>10){m.aggro=false;if(m.camp&&Math.hypot(m.x-m.camp.x,m.z-m.camp.z)>3){m.state='walk';m.t=1;m.tyaw=Math.atan2(m.x-m.camp.x,m.z-m.camp.z);}return false;}
  m.aggro=true;m.flee=0;m.state='walk';m.t=1;m.tyaw=Math.atan2(-dx,-dz)+(d<3?Math.PI:0);
  if((m.seeT=(m.seeT||0)-dt)<=0){m.seeT=0.25;const a=T.y+1.1-(m.y+1.6),l=Math.hypot(dx,a,dz)||1,h=raycastVox(m.x,m.y+1.6,m.z,dx/l,a/l,dz/l,l-0.4);m.see=!h||!isSolid(h.b);}
  if(!m.see)return false;
  if(d<10&&m.atk<=0){
    m.atk=2.8+Math.random();m.yaw=Math.atan2(-dx,-dz);const t=Math.max(0.35,d/11),poison=Math.random()<0.35,mesh=new THREE.Mesh(buildBlockGeo(POT+(poison?9:1)),entMat);mesh.scale.setScalar(0.4);scene.add(mesh);
    PROJ.push({pot:true,k:POT+(poison?9:1),e:4,x:m.x,y:m.y+1.6,z:m.z,vx:dx/t,vy:(T.y+0.5-m.y-1.6)/t+9*t,vz:dz/t,life:8,mesh,own:m,harm:poison?0:5});
    SND.noise({f:700,q:1.2,dur:0.16,vol:0.2/(1+d*0.05),sweep:1.5});
  }
  return d>=3&&d<8;
}
function spawnWitch(){ // she lives in the hut
  const d=hutAt(Math.floor(P.x/HR),Math.floor(P.z/HR));
  if(!d||Math.hypot(d.x-P.x,d.z-P.z)>48)return;
  const k=vkey(d),two=MOBS.findIndex(m=>m.kind==='witch'&&m.camp&&m.camp.k===k);
  if(two>=0&&ghostMobs().some(m=>m.kind==='witch'&&m.owner<MYID&&Math.hypot(m.x-d.x,m.z-d.z)<20)){removeMob(MOBS[two]);MOBS.splice(two,1);return;} // both computers made one
  for(const r of REM.values())if(r.active&&r.dim===0&&r.ver>=9&&r.id<MYID&&Math.hypot(d.x-r.x,d.z-r.z)<48)return;
  const [x,z,y]=d.spot,c=chunks.get(ckey(x>>4,z>>4));
  if((CAMPT.get(k)||0)>performance.now()||!c||!c.built||[...MOBS,...ghostMobs()].some(m=>m.kind==='witch'&&(m.camp?m.camp.k===k:Math.hypot(m.x-d.x,m.z-d.z)<40))||isSolid(getBlock(x,y,z))||isSolid(getBlock(x,y+1,z))||!isSolid(getBlock(x,y-1,z)))return;
  spawnMob('witch',x+0.5,y+0.02,z+0.5,0,false).camp={x:d.x+0.5,z:d.z+0.5,k};
}
const CAMPT=new Map(); // when a tower gets a new captain
function spawnPillagers(){
  const d=outpostAt(Math.floor(P.x/PR),Math.floor(P.z/PR));
  if(!d||Math.hypot(d.x-P.x,d.z-P.z)>64||P.y<d.y-20)return;
  const two=MOBS.findIndex(m=>m.kind==='pillager'&&m.camp&&m.camp.k===vkey(d)&&m.ex&1&&!(m.ex&2));
  if(two>=0&&ghostMobs().some(m=>m.kind==='pillager'&&m.ex&1&&!(m.ex&2)&&m.owner<MYID&&Math.hypot(m.x-d.x,m.z-d.z)<50)){removeMob(MOBS[two]);MOBS.splice(two,1);return;} // both computers made a captain
  for(const r of REM.values())if(r.active&&r.dim===0&&r.ver>=8&&r.id<MYID&&Math.hypot(d.x-r.x,d.z-r.z)<64)return; // that player looks after them
  const all=[...MOBS,...ghostMobs()].filter(m=>m.kind==='pillager'&&!(m.ex&2)&&Math.hypot(m.x-d.x,m.z-d.z)<50),k=vkey(d),cap=all.some(m=>m.ex&1)||MOBS.some(m=>m.camp&&m.camp.k===k&&m.ex&1);
  const head=!cap&&!((CAMPT.get(k)||0)>performance.now());
  if(!head&&(all.length>=5||Math.random()<0.6))return;
  const [x,z,y]=d.spots[head?2:Math.random()*d.spots.length|0],c=chunks.get(ckey(x>>4,z>>4));
  if(!c||!c.built||Math.hypot(x-P.x,y-P.y,z-P.z)<11||isSolid(getBlock(x,y,z))||isSolid(getBlock(x,y+1,z))||!isSolid(getBlock(x,y-1,z)))return;
  const m=spawnMob('pillager',x+0.5,y+0.02,z+0.5,head?1:0,false);m.camp={x:d.x+0.5,z:d.z+0.5,k};
}
// A raid runs on the computer of the one who brought it; the others see its mobs and its bar.
const FX_OMEN=13,FX_HERO=14,WAVES=[[3,1,0,0],[3,2,0,0],[2,2,1,0],[3,3,1,1]]; // pillagers, vindicators, ravagers, evokers
let RAID=null,raidT=0,raidSeen=null;
function raidSpot(v,r0,r1){ // solid ground on some side of the village
  for(let i=0;i<14;i++){
    const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=Math.floor(v.x+Math.cos(a)*r),z=Math.floor(v.z+Math.sin(a)*r),c=chunks.get(ckey(x>>4,z>>4));
    if(!c||!c.built)continue;
    const g=groundY(x,z);if(g&&Math.abs(g.y-heightAt(x,z))<=1&&Math.hypot(x-P.x,z-P.z)>9)return [x+0.5,g.y+1.02,z+0.5];
  }
  return null;
}
function horn(x,z,s){ // s: 0 they come, 1 won, 2 lost
  const v=0.3/(1+Math.hypot(x-P.x,z-P.z)*0.015);
  if(s===1)[523,659,784,1047].forEach((f,i)=>SND.tone({f,dur:0.35,vol:v*0.7,type:'square',filter:1800,at:i*0.13}));
  else [0,0.55].forEach((at,i)=>{for(const k of [1,1.5])SND.tone({f:(s===2?98:147)*k*(i?1.12:1),dur:i?1.5:0.5,vol:v*0.6,type:'sawtooth',filter:700,at});});
}
function raidSay(v,s,w,all){
  horn(v.x,v.z,s);
  if(s===0)toast(w===1?'A raid! Protect the villagers':w===all?'The last wave is coming':'Wave '+w+' is coming');
  else if(s===2)toast('The raid is lost');
  else{goalDone('raid');addFx(FX_HERO,900,0);spawnXp(P.x,P.y+1,P.z,40);toast('You saved the village! Everything is cheaper here for a while');}
}
const raidTell=(s)=>{raidSay(RAID.v,s,RAID.w,WAVES.length);NET.event({t:'raid',x:RAID.v.x,z:RAID.v.z,s,w:RAID.w});};
function endRaid(s){
  if(s)raidTell(s);
  for(const m of MOBS)if(m.ex&2&&RAIDERS.has(m.kind)){m.ex&=~2;m.foe=null;}
  RAID=null;
}
function updateRaid(dt){
  updateFangs(dt);
  if((raidT-=dt)>0)return;
  const el=0.4;raidT=el;
  raidSeen=null;for(const r of REM.values())if(r.raid&&r.dim===DIM&&near(r.raid[0],r.raid[1],110)){raidSeen=r.raid;break;}
  if(!RAID){
    if(calm||!FX[FX_OMEN]||!HOME||DIM!==0||dead||!near(HOME.x,HOME.z,42)||(raidSeen&&raidSeen[0]===HOME.x&&raidSeen[1]===HOME.z))return;
    if(![...MOBS,...ghostMobs()].some(m=>m.kind==='villager'))return;
    delete FX[FX_OMEN];showFx();RAID={v:HOME,w:0,t:4,n:0,lost:0,away:0,seen:0};toast('You feel watched...');return;
  }
  const v=RAID.v;
  if(!RAID.w&&[...REM.values()].some(r=>r.raid&&r.dim===0&&r.raid[0]===v.x&&r.raid[1]===v.z&&(r.raid[2]>0||r.id<MYID))){RAID=null;return;} // a friend brought one at the same moment: one is enough
  if(DIM!==0||Math.hypot(P.x-v.x,P.z-v.z)>88){if((RAID.away+=el)>(DIM!==0?3:15))endRaid(2);return;}
  RAID.away=0;
  const people=[...MOBS,...ghostMobs()].filter(m=>m.kind==='villager'&&!m.dead&&Math.hypot(m.x-v.x,m.z-v.z)<70).length;
  RAID.seen=Math.max(RAID.seen,people);
  if(RAID.seen&&!people){if((RAID.lost+=el)>5){endRaid(2);return;}}else RAID.lost=0;
  const team=MOBS.filter(m=>RAIDERS.has(m.kind)&&m.ex&2&&!m.dead);RAID.left=team.length;
  if(team.length){
    RAID.hp=team.reduce((a,m)=>a+Math.max(0,m.hp),0);RAID.t=5;
    if(team.length<=2&&(RAID.hint=(RAID.hint||0)-el)<=0){RAID.hint=1.2;for(const m of team)burst(m.x,m.y+m.h+0.4,m.z,0xf0d040);} // where the last ones are
    return;
  }
  if((RAID.t-=el)>0)return;
  if(RAID.w>=WAVES.length){endRaid(1);return;}
  const s=raidSpot(v,34,46)||raidSpot(v,24,34);if(!s)return;
  const more=[...REM.values()].filter(r=>r.dim===0&&r.active&&Math.hypot(r.x-v.x,r.z-v.z)<64).length,w=WAVES[RAID.w++];
  let i=0;for(const [k,n] of [['pillager',w[0]+more],['vindic',w[1]+(more>1?1:0)],['ravager',w[2]],['evoker',w[3]]])for(let j=0;j<n;j++,i++){
    let x=s[0]+(i%4-1.5)*1.5,z=s[2]+((i>>2)-0.5)*1.6,g=groundY(Math.floor(x),Math.floor(z));if(!g||Math.abs(g.y+1-s[1])>4){x=s[0];z=s[2];g={y:s[1]-1.02};}
    spawnMob(k,x,Math.floor(g.y)+1.04,z,2|(k==='pillager'&&!j?1:0),false);
  }
  RAID.hp=RAID.max=MOBS.filter(m=>RAIDERS.has(m.kind)&&m.ex&2).reduce((a,m)=>a+m.hp,0);RAID.left=i;raidTell(0);
}
const raidNow=()=>RAID?[RAID.v.x,RAID.v.z,RAID.w,Math.round(100*Math.min(1,(RAID.hp||0)/(RAID.max||1))),RAID.left|0]:null;
function golemThink(m,T,dt){
  m.atk-=dt;
  if(m.arms)m.arms.forEach((a,i)=>{const w=m.atk>0.9?-2.2:Math.sin(m.phase+(i?Math.PI:0))*0.25;a.rotation.x+=((m.atk>0.9?2.2:w)-a.rotation.x)*Math.min(1,dt*12);});
  if(m.angry>0){m.angry-=dt;if(T.ok){
    const d=Math.hypot(T.x-m.x,T.z-m.z);m.aggro=true;m.state='walk';m.t=1;m.tyaw=Math.atan2(-(T.x-m.x),-(T.z-m.z));
    if(d<2.2&&m.atk<=0&&Math.abs(T.y-m.y)<3){m.atk=1.2;T.hurt(8,m.x,m.z);}
    return;}}
  let foe=null,fd=18;
  for(const o of [...MOBS,...ghostMobs()])if(HOSTILE.has(o.kind)&&o.kind!=='creeper'&&Math.abs(o.y-m.y)<6){const d=Math.hypot(o.x-m.x,o.z-m.z);if(d<fd){fd=d;foe=o;}}
  m.aggro=!!foe;
  if(foe){
    m.state='walk';m.t=1;m.tyaw=Math.atan2(-(foe.x-m.x),-(foe.z-m.z));
    if(fd<2.3&&m.atk<=0){m.atk=1.2;const fx={x:m.x,z:m.z,k:1,f:0};if(foe.ghost)hitRemote(foe,12,fx,true);else{damageMob(foe,12,false,null,fx);foe.vy=8;}SND.noise({f:300,q:0.8,dur:0.15,vol:0.3});}
  }else if(HOME&&Math.hypot(m.x-HOME.x,m.z-HOME.z)>24){m.state='walk';m.t=1;m.tyaw=Math.atan2(-(HOME.x-m.x),-(HOME.z-m.z));}
}
// ---- trading: [what they want, how many, what you get, how many, level of enchantment] ----
const TRADES=[
  [[WHEATI,20,EMERALD,1],[APPLE,6,EMERALD,1],[EMERALD,1,BREAD,6],[EMERALD,1,SAPLING,4],[EMERALD,6,GAPPLE,1],[CARROT,22,EMERALD,1],[MELON,4,EMERALD,1],[EMERALD,1,PIE,4]],
  [[COAL,15,EMERALD,1],[IRONI,4,EMERALD,1],[EMERALD,4,TOOL0+2,1],[EMERALD,7,ARM0+4,1],[EMERALD,14,TOOL0+15,1,14],[EMERALD,18,TOOL0+3,1,18]],
  [[LEATHER,6,EMERALD,1],[BOOK,3,EMERALD,1],[EMERALD,2,BOOK,1],[EMERALD,7,SHELF,1],[EMERALD,4,MAPI,1],[EMERALD,3,GLOWSTONE,2],[PAPER,24,EMERALD,1]],
  [[ROTTEN,12,EMERALD,1],[PORK,7,EMERALD,1],[EMERALD,1,STEAK,4],[EMERALD,5,SADDLE,1],[EMERALD,2,SHEARS,1],[RABBIT,4,EMERALD,1],[BERRY,10,EMERALD,1]],
  [[STICK,32,EMERALD,1],[STRING,8,EMERALD,1],[EMERALD,1,ARROW,16],[EMERALD,3,BOW,1],[EMERALD,10,BOW,1,16]],
  [[STONE,24,EMERALD,1],[IRONI,4,EMERALD,1],[EMERALD,1,REDST,6],[EMERALD,1,BRICK,10],[EMERALD,1,GLASS,8],[EMERALD,5,PEARL,1]]];
const USED=new Map(),STOCK=8; // each offer runs out and is back after ten minutes
function offerOf(prof,i,key){let o=TRADES[prof][i];if(fxL(14)&&o[1]>1)o=[o[0],Math.ceil(o[1]*0.7),...o.slice(2)];const u=USED.get(key+':'+i);return {o,left:u&&u.t>performance.now()?STOCK-u.n:STOCK};}
let warned=false;
function openTrade(m){
  const prof=(m.ex>>6)%6;
  openInventory('trade',{mob:m,prof,key:(HOME?vkey(HOME):'')+'/'+(m.ex&63)});
  mobVoice('villager',0.35);
  if(!warned&&DIM===0){warned=true;const d=nearestOutpost(P.x,P.z);if(d)setTimeout(()=>chatLine('Villager','Beware of the tower at '+d.x+' '+d.z+'. The one with the banner brings raids.'),600);}
}
function doTrade(i,all){
  for(let k=0;k<(all?64:1);k++){
    const {o,left}=offerOf(ui.prof,i,ui.key),e=o[4]?1:0;
    if(left<=0||(survival&&countOf(o[0])<o[1])||room(o[2])<o[3]){if(!k)refuse();return;}
    if(survival)takeItems(o[0],o[1]);
    give(o[2],o[3],0,SL,e?rollEnch(o[2],o[4],Math.random):0);
    const q=ui.key+':'+i,u=USED.get(q);USED.set(q,u&&u.t>performance.now()?{t:u.t,n:u.n+1}:{t:performance.now()+6e5,n:1});
    if(!k){SND.tone({f:660,dur:0.1,vol:0.14,type:'triangle',slide:1.4});mobVoice('villager',0.25,false,1.25);}
    if(survival)addXp(3);goalDone('trade');
  }
}
function takeItems(t,n){for(let i=0;i<36&&n>0;i++){const s=SL[i];if(s&&s.t===t){const q=Math.min(n,s.n);s.n-=q;n-=q;if(s.n<=0)SL[i]=null;}}invChanged();}

// --- monster spawners --------------------------------------------------------------------------
let spT=0,spLook=null,spMini=null,spWait=new Map();
function updateSpawners(dt){
  if(spMini){spMini.rotation.y+=dt*5;spMini.visible=near(spMini.position.x,spMini.position.z,32);}
  if((spT-=dt)>0)return;
  spT=0.5;
  let best=null;const all=[];
  if(DIM===0&&P.y<=SEA-2)for(const a of [-20,20])for(const b of [-20,20]){const d=mineAt(Math.floor((P.x+a)/MR),Math.floor((P.z+b)/MR));if(d)for(const s of d.spawn)if(!all.includes(s))all.push(s);}
  if(DIM===0&&P.y<=SEA+16){const rx=Math.floor(P.x/DR),rz=Math.floor(P.z/DR);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const d=dungeonAt(rx+a,rz+b);if(d)all.push(d);}}
  else if(DIM===1){const f=nearestFort(P.x,P.z);if(f)all.push(...f.spawn);}
  for(const d of all){
    if(Math.hypot(d.x-P.x,d.y-P.y,d.z-P.z)>17)continue;
    const c=chunks.get(ckey(d.x>>4,d.z>>4));
    if(c&&c.built&&getBlock(d.x,d.y,d.z)===SPAWNER)best=d;
  }
  if(best!==spLook){
    if(spMini){dropTree(spMini);spMini=null;}
    spLook=best;
    if(best){spMini=pack(MODEL[best.mob]()).group;spMini.scale.setScalar(best.mob==='spider'?0.4:0.36);spMini.position.set(best.x+0.5,best.y+0.12,best.z+0.5);scene.add(spMini);}
  }
  if(!best)return;
  const d=best,k=DIM+','+d.x+','+d.z,hot=d.mob==='blaze';
  if(Math.random()<0.6)blockParticles(d.x,d.y,d.z,LAVA);
  for(const r of REM.values())if(r.dim===DIM&&r.active&&r.id<MYID&&Math.hypot(d.x-r.x,d.y-r.y,d.z-r.z)<17)return;
  const w=spWait.get(k);
  if(w===undefined){spWait.set(k,2);return;}
  if(w>0){spWait.set(k,w-0.5);return;}
  spWait.set(k,7+Math.random()*8);
  if([...MOBS,...ghostMobs()].filter(m=>m.kind===d.mob&&Math.hypot(m.x-d.x,m.y-d.y,m.z-d.z)<12).length>=5)return;
  for(let i=0,n=0;i<14&&n<2;i++){
    const x=d.x+((Math.random()*7)|0)-3,z=d.z+((Math.random()*7)|0)-3,y=d.y+(hot?1:0);
    if(getBlock(x,y,z)!==AIR||getBlock(x,y+1,z)!==AIR||(!hot&&(!isSolid(getBlock(x,y-1,z))||!darkAt(x,y,z))))continue;
    spawnMob(d.mob,x+0.5,y+0.02,z+0.5);blockParticles(x,y,z,LAVA);n++;
  }
  SND.noise({f:900,q:0.6,dur:0.4,vol:0.2,sweep:0.4});
}
const TRST=new Map(),TRWAIT=new Map(),nowMin=()=>Math.floor(Date.now()/60000)&32767;let trT=0;
function updateTrials(dt){ // the player with the lowest number runs the fight; for every other player it sends two more
  if((trT-=dt)>0)return;trT=0.5;
  const d=inTrial(P.x,P.y,P.z);if(!d)return;
  goalDone('trial');
  for(const s of d.sp){
    const k=s.x+','+s.y+','+s.z,b=getBlock(s.x,s.y,s.z);if(!isTsp(b)||Math.hypot(s.x-P.x,s.y-P.y,s.z-P.z)>18)continue;
    if(b===TSPAWN+1&&Math.random()<0.7)blockParticles(s.x,s.y+1,s.z,LAVA);
    const all=[];let first=survival&&!dead;for(const r of REM.values())if(r.dim===DIM&&r.active&&r.surv&&r.ver>=15&&Math.hypot(s.x-r.x,s.y-r.y,s.z-r.z)<18){all.push(r);if(r.id<MYID)first=false;}
    const n=Math.max(1,all.length+(survival&&!dead?1:0)),T=performance.now(),his=ghostMobs().filter(m=>m.kind===s.mob&&Math.hypot(m.x-s.x,m.y-s.y,m.z-s.z)<34);
    let f=TRST.get(k);if(f&&(b!==TSPAWN+1||T-f.seen>4000)){TRST.delete(k);f=null;}
    if(f&&his.some(m=>m.owner<MYID)){for(const m of f.live)if(MOBS.includes(m)){removeMob(m);MOBS.splice(MOBS.indexOf(m),1);}TRST.delete(k);continue;} // two began at once: the lower number goes on
    if(f)f.seen=T;
    if(!first&&!f){TRWAIT.delete(k);continue;}
    if(b===TSPAWN+2){const left=(cget(s.x,s.y,s.z,0)-nowMin())&32767;if(left===0||left>40){cput(s.x,s.y,s.z,0,0);setBlockLive(s.x,s.y,s.z,TSPAWN);}continue;}
    if(!f){ // whoever began a fight ends it; if they left, somebody else takes over
      if(Math.hypot(s.x-P.x,s.z-P.z)>10)continue;
      const w=(TRWAIT.get(k)||0)+0.5;TRWAIT.set(k,b===TSPAWN+1&&his.length?0:w);if(w<(b===TSPAWN?1.5:6))continue;TRWAIT.delete(k);
      const hard=s.mob==='breeze';TRST.set(k,f={left:hard?n:4+n*2,most:hard?n:2+n,live:[],t:0.5,seen:T});if(b===TSPAWN)setBlockLive(s.x,s.y,s.z,TSPAWN+1);
      SND.tone({f:220,dur:0.5,vol:0.3,type:'triangle',slide:2});SND.tone({f:330,dur:0.5,vol:0.2,type:'triangle',slide:2,at:0.15});
    }
    for(const m of f.live)if(!m.dead&&!MOBS.includes(m))f.left++; // it got lost, that is not a win
    f.live=f.live.filter(m=>!m.dead&&MOBS.includes(m));f.t-=0.5;
    if(f.left>0&&f.live.length<f.most&&f.t<=0){
      for(let i=0;i<20;i++){
        const x=s.x+((Math.random()*7)|0)-3,z=s.z+((Math.random()*7)|0)-3;if(getBlock(x,s.y,z)!==AIR||getBlock(x,s.y+1,z)!==AIR||Math.hypot(x+0.5-P.x,z+0.5-P.z)<1.6)continue;
        const m=spawnMob(s.mob,x+0.5,s.y+0.02,z+0.5);m.aggro=true;f.live.push(m);f.left--;f.t=1.5;blockParticles(x,s.y,z,LAVA);SND.noise({f:900,q:0.6,dur:0.3,vol:0.2,sweep:0.4});break;
      }
    }
    if(!f.left&&!f.live.length){ // won: a key for everybody who was here
      TRST.delete(k);cput(s.x,s.y,s.z,0,(nowMin()+20)&32767);setBlockLive(s.x,s.y,s.z,TSPAWN+2);
      if(survival&&!dead)spawnDrop(s.x+0.5,s.y+1.1,s.z+0.5,TKEY);for(const r of all)NET.event({t:'tkey',to:r.id,x:s.x,y:s.y,z:s.z});spawnDrop(s.x+0.5,s.y+1.1,s.z+0.5,...[[BREAD,3],[EMERALD,2],[ARROW,8],[WINDC,3]].map(q=>[q[0],undefined,undefined,q[1]])[Math.random()*4|0]);
      SND.tone({f:520,dur:0.3,vol:0.3,type:'triangle',slide:1.5});SND.tone({f:780,dur:0.5,vol:0.25,type:'triangle',at:0.2});
    }
  }
}
let vaultsDone=null;
function openVault(h){ // everybody can open each vault once
  const k=h.x+','+h.y+','+h.z,d=inTrial(h.x,h.y,h.z),key=SAVEKEY+'.vaults';if(!d||!d.vaults.has(k)){refuse();return;}
  if(!vaultsDone){vaultsDone=new Set();try{const o=JSON.parse(localStorage.getItem(key));if(Array.isArray(o))o.forEach(q=>vaultsDone.add(q));}catch(e){}}
  if(vaultsDone.has(k)){toast('You have already opened this vault');refuse();return;}
  if(heldT()!==TKEY){toast('It needs a trial key: win a fight at a trial spawner');refuse();return;}
  useHeld();vaultsDone.add(k);try{localStorage.setItem(key,JSON.stringify([...vaultsDone]));}catch(e){}
  const out=d.vaults.get(k)?[[HCORE,1,0]]:[],tab=LOOT_TAB.vault,sum=tab.reduce((a,l)=>a+l[3],0);
  for(let n=3+(Math.random()*2|0);n>0;n--){let w=Math.random()*sum,i=0;while((w-=tab[i][3])>0)i++;const l=tab[i];out.push([l[0],l[1]+(Math.random()*(l[2]-l[1]+1)|0),enchSet(l[0])?rollEnch(l[0],20,Math.random):0]);}
  const dx=P.x-h.x-0.5,dz=P.z-h.z-0.5,l=Math.hypot(dx,dz)||1;for(const [t,n,e] of out)spawnDrop(h.x+0.5+dx/l*0.9,h.y+0.7,h.z+0.5+dz/l*0.9,t,undefined,undefined,n,0,0.45,3.4,e);
  swing();goalDone('vault');SND.tone({f:300,dur:0.4,vol:0.3,type:'square',slide:1.6,filter:1200});SND.noise({f:500,q:0.8,dur:0.5,vol:0.3,at:0.2});
}
function nearestDungeon(){ // for the treasure map: the closest one nobody has opened
  let best=null,bd=1e9;const rx=Math.floor(P.x/DR),rz=Math.floor(P.z/DR);
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    const d=dungeonAt(rx+a,rz+b);if(!d)continue;
    const q=Math.hypot(d.x-P.x,d.z-P.z);if(q>=bd)continue;
    const seen=[...LOOT_AT.keys()].some(k=>{const [x,y,z]=k.split(',').map(Number);return y===d.y&&Math.abs(x-d.x)<4&&Math.abs(z-d.z)<4&&NET.chunk(3,x,z);});
    if(!seen){bd=q;best=d;}
  }
  return best;
}
const ARROWS=[0,1,2,3,4,5,6,7].map(i=>PX.c['a'+i]);
const toward=(x,z)=>ARROWS[(Math.round((Math.atan2(x-P.x,-(z-P.z))+yaw)/(Math.PI/4))%8+8)%8]+' '+Math.round(Math.hypot(x-P.x,z-P.z))+'m';
let seekT=0,seekI=0,seekV=null,mapT=0,mapD=null;
function updateSeek(dt){ // looks for the nearest village one region at a time, so the game never stutters
  if((seekT-=dt)<=0&&DIM===0&&!goals.village){
    const r=(seekI/7|0)-3,q=seekI%7-3,v=villageSpot(Math.floor(P.x/VR)+r,Math.floor(P.z/VR)+q,3);
    if(v===undefined)seekT=0.03;else{seekT=0.12;seekI=(seekI+1)%49;}
    if(v&&(!seekV||Math.hypot(v.x-P.x,v.z-P.z)<Math.hypot(seekV.x-P.x,seekV.z-P.z)))seekV=v;
  }
  if((mapT-=dt)<=0){mapT=1.5;mapD=heldT()===MAPI&&DIM===0?nearestDungeon():null;}
}

// --- redstone in the game: levers, plates, pistons at work -------------------------------------
const RSCH=[],RSWAIT=[],RSWAKE=[];let rsBusy=false,wakeT=8;
const rsTouch=(x,y,z)=>{if(!rsBusy)RSCH.push([x,y,z]);};
const RSE={
  far:(x,z)=>!near(x,z,90),
  set:(x,y,z,t)=>quietSet(x,y,z,t),
  tnt:(x,y,z)=>igniteTNT(x,y,z,3),
  seen:()=>goalDone('observe'),
  fire:(x,y,z,t)=>FIREQ.push([x,y,z,t]), // after the circuit is worked out
  pop:(x,y,z,t)=>popBlock(x,y,z,t),
  sound(w,x,y,z){
    const v=1/(1+Math.hypot(x-P.x,z-P.z)*0.12);if(v<0.2)return;
    if(!SND.muted)SND.from(x+0.5,y+0.5,z+0.5,()=>{if(w==='door')doorSound(true);
    else if(w==='click'){SND.tone({f:520,dur:0.04,vol:0.14*v,type:'square',filter:1400});SND.noise({f:2800,q:2,dur:0.015,vol:0.16*v});}
    else{SND.noise({f:w==='out'?340:460,q:0.8,dur:0.16,vol:0.4*v,sweep:w==='out'?1.8:0.6});SND.tone({f:w==='out'?90:120,dur:0.12,vol:0.25*v,type:'square',filter:300,slide:0.7});}});
  },
  shove(cells,f){
    const o=F6[f];
    for(const e of [P,...MOBS]){
      const w=e===P?PW:e.w,h=e===P?P.h:e.h;
      if(!cells.some(c=>e.x+w>c[0]&&e.x-w<c[0]+1&&e.y+h>c[1]&&e.y<c[1]+1&&e.z+w>c[2]&&e.z-w<c[2]+1))continue;
      e.x+=o[0]*1.01;e.y+=o[1]*1.01;e.z+=o[2]*1.01;if(o[1]>0)e.vy=Math.max(e.vy,1);
    }
  },
  moved(cells){for(const [x,y,z] of cells){checkFalling(x,y,z);checkFalling(x,y+1,z);dropLoose(x,y,z);}}
};
function dropLoose(x,y,z){ // things that were fixed to this block fall off if it cannot hold them any more
  const t=getBlock(x,y,z);
  if(isOpaque(t)||isPiston(t))return;
  const up=getBlock(x,y+1,z);
  if(rests(up)===4&&!isSolid(t))popBlock(x,y+1,z,up);
  const dn=getBlock(x,y-1,z);if(rests(dn)===6&&!isSolid(t)&&!(t===WEEP&&dn===WEEP))popBlock(x,y-1,z,dn);
  for(let d=0;d<4;d++){const a=x-HD[d][0],c=z-HD[d][1],q=getBlock(a,y,c);if(rests(q)===d)popBlock(a,y,c,q);}
  signsFall(x,y,z);vineFall(x,y,z);
}
function vineFall(x,y,z){const q=getBlock(x,y-1,z);if(isVine(q)&&getBlock(x,y,z)!==q&&!isSolid(getBlock(x+HD[q-VINE][0],y-1,z+HD[q-VINE][1])))popBlock(x,y-1,z,q);}
const isWool=t=>(t>=WOOLW&&t<=WOOLK)||isCarpet(t);
let warn=0,warnT=-1e9,vibeT=0,vibeN=0;
function vibe(x,y,z){ // I made a noise here
  if(P.fly&&!survival||dead)return;const t=performance.now();
  for(const m of MOBS)if(m.kind==='warden'&&!m.dead&&Math.hypot(m.x-x,m.y-y,m.z-z)<20)wardenHears(m,MYID,x,y,z);
  if(t-vibeN>400&&ghostMobs().some(m=>m.kind==='warden'&&Math.hypot(m.x-x,m.y-y,m.z-z)<20)){vibeN=t;NET.event({t:'vibe',x,y,z});}
  if(t-vibeT<150)return;vibeT=t;
  for(const [a,b,c] of chunkList('sens',1,24))if(Math.hypot(a+0.5-x,b+0.5-y,c+0.5-z)<8.5&&getBlock(a,b,c)===SENS){
    quietSet(a,b,c,SENS+1);rsTouch(a,b,c);watch(a,b,c,1.6);sculkSound(a,b,c);goalDone('sculk');
    for(let i=-8;i<=8;i++)for(let j=-4;j<=4;j++)for(let k=-8;k<=8;k++)if(getBlock(a+i,b+j,c+k)===SHRI)shriek(a+i,b+j,c+k);
  }
}
const sculkSound=(x,y,z)=>{const d=Math.hypot(P.x-x,P.y-y,P.z-z);if(d<20){const v=0.22/(1+d*0.12);SND.tone({p:[x,y,z],f:320,dur:0.18,vol:v,type:'triangle',slide:2.2,vibF:30,vibD:40});SND.tone({p:[x,y,z],f:900,dur:0.12,vol:v*0.6,type:'sine',slide:0.6,at:0.12});}};
function shriek(x,y,z){ // the ones that belong to the city count: at the fourth time something comes up
  if(getBlock(x,y,z)!==SHRI||dead)return;
  quietSet(x,y,z,SHRI+1);watch(x,y,z,4.5);NET.event({t:'shriek',x,y,z});shrieked(x,y,z);
  const c=inCity(x,y,z),t=performance.now();if(!survival||!c||!c.shr.has(x+','+y+','+z)||t-warnT<9000)return;
  if(t-warnT>480000)warn=0;warnT=t;
  if([...MOBS,...ghostMobs()].some(m=>m.kind==='warden'&&Math.hypot(m.x-x,m.z-z)<48))return;
  if(++warn<4){toast(['Something stirs far below','It is coming closer','It is right under you'][warn-1]);[0,0.5,1.1].slice(0,warn).forEach(a=>SND.tone({f:46+warn*7,dur:0.9,vol:0.3+warn*0.08,type:'sawtooth',filter:160+warn*40,slide:0.6,at:0.8+a}));return;}
  warn=2;
  for(let i=0;i<60;i++){
    const a=Math.floor(x+(Math.random()-0.5)*14),b=Math.floor(z+(Math.random()-0.5)*14);let h=y+2;while(h>y-4&&!isSolid(getBlock(a,h-1,b)))h--;
    if(Math.hypot(a+0.5-P.x,b+0.5-P.z)<3||!isSolid(getBlock(a,h-1,b))||bodyHits(a+0.5,h+0.02,b+0.5,0.6,2.9))continue;
    const m=spawnMob('warden',a+0.5,h+0.02,b+0.5,1,false);m.up=0.3;m.calm=0;SND.noise({f:120,q:0.6,dur:2.4,vol:0.5,type:'lowpass'});return;
  }
}
function shrieked(x,y,z){
  const d=Math.hypot(P.x-x,P.y-y,P.z-z);if(d>40)return;
  const v=0.5/(1+d*0.06);for(let i=0;i<3;i++){SND.tone({f:1150,dur:0.55,vol:v*0.4,type:'sawtooth',slide:0.55,filter:2600,vibF:22,vibD:160,at:i*0.5});SND.noise({f:2100,q:2,dur:0.5,vol:v*0.4,at:i*0.5});}
  addFx(FX_DARK,12,0);
}
// ---- the Warden: blind, hears everything, and is far too strong to fight. Bits of ex: 1 under the ground, 2 angry, 4 gathering its voice ----
function wardenHears(m,id,x,y,z){
  if(m.ex&1||(m.deaf||0)>0)return;m.deaf=0.6;m.calm=0;
  const a=m.ang=m.ang||{},was=a[id]||0;a[id]=Math.min(150,was+(m.ex&2?20:35));m.at=[x,y,z];m.t=5;
  if(!(m.ex&2)){const d=Math.hypot(P.x-m.x,P.z-m.z);SND.tone({f:a[id]>=80?70:210,dur:a[id]>=80?1.3:0.3,vol:(a[id]>=80?0.5:0.2)/(1+d*0.08),type:'sawtooth',filter:a[id]>=80?420:700,slide:a[id]>=80?0.5:1.6,vibF:14,vibD:18});if(a[id]>=80){setEx(m,m.ex|2);m.roar=1;m.boom=4;}}
}
function wardenPrey(m){ // whoever made it angriest
  let best=null,n=79;for(const id in m.ang||{}){if(m.ang[id]<=n)continue;const p=id===MYID?(dead||!(playing||invOpen)?null:SELF):REM.get(id);if(!p||(p!==SELF&&(p.dim!==DIM||!p.active||p.dead)))continue;const t=p===SELF?SELF:reach(p);if(Math.hypot(t.x-m.x,t.y-m.y,t.z-m.z)>30)continue;best=t;n=m.ang[id];}
  return best;
}
function wardenThink(m,dt){ // true: stand still
  m.deaf=Math.max(0,(m.deaf||0)-dt);m.atk-=dt;m.calm=(m.calm||0)+dt;m.boom=(m.boom||4)-dt;
  if(m.up>0){m.up-=dt;if(m.up<=0)setEx(m,m.ex&~1);m.wait=2.4;return true;}
  if(m.down>0){m.down-=dt;if(m.down<=0)m.dead=true;return true;}
  if(m.wait>0){m.wait-=dt;if(Math.random()<dt*9)blockParticles(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),SCULK);return true;}
  for(const id in m.ang||{})m.ang[id]=Math.max(0,m.ang[id]-dt*(m.ex&2?1.5:2.5));
  m.sniff=(m.sniff||3)-dt;const near1=target(m);
  if(m.sniff<=0){m.sniff=4;if(near1.ok&&Math.hypot(near1.x-m.x,near1.y-m.y,near1.z-m.z)<5){const o=m.deaf;m.deaf=0;wardenHears(m,near1===SELF?MYID:near1.id,near1.x,near1.y,near1.z);m.deaf=o;SND.noise({f:700,q:1.5,dur:0.5,vol:0.16});}} // it can smell you up close
  const p=wardenPrey(m);
  if(m.ex&2&&!p){setEx(m,m.ex&~6);m.ch=0;}
  if(m.calm>60){setEx(m,1);m.down=2.6;SND.noise({f:120,q:0.6,dur:2.2,vol:0.4,type:'lowpass'});return true;}
  m.aggro=!!p;m.flee=0;m.speed=p?1.8:0.85;
  if(!p){if(m.at){const d=Math.hypot(m.at[0]-m.x,m.at[2]-m.z);if(d<1.5)m.at=null;else{m.state='walk';m.tyaw=Math.atan2(m.x-m.at[0],m.z-m.at[2]);}}return false;}
  if(m.roar>0){m.roar-=dt;m.tyaw=Math.atan2(m.x-p.x,m.z-p.z);return true;}
  const dx=p.x-m.x,dy=p.y+1-(m.y+1.7),dz=p.z-m.z,d=Math.hypot(dx,dz);m.state='walk';m.tyaw=Math.atan2(-dx,-dz);
  if(m.ex&4){m.ch+=dt;if(m.ch>1.5){m.ch=0;m.boom=5;setEx(m,m.ex&~4);if(Math.hypot(dx,dy,dz)<20){p.hurt(14,m.x,m.z);const q=[m.x,m.y+1.7,m.z,p.x,p.y+1,p.z].map(v=>+v.toFixed(2));sonicBoom(...q);NET.event({t:'sonic',q});}}return true;}
  if(d<2.4&&Math.abs(p.y-m.y)<3){if(m.atk<=0){m.atk=1;m.sw=1;m.boom=Math.max(m.boom,4);p.hurt(16,m.x,m.z);}return d<1.3;}
  if(m.boom<=0&&d<17){setEx(m,m.ex|4);m.ch=0;}
  return false;
}
const RINGS=[],ringGeo=new THREE.TorusGeometry(0.55,0.07,5,18);
function sonicBoom(x,y,z,a,b,c){
  const l=Math.hypot(a-x,b-y,c-z)||1;if(l>40)return;
  for(let i=1;i<l;i+=1.1){const o=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0x4ff0e8,transparent:true,opacity:0.8,fog:false,depthWrite:false}));o.position.set(x+(a-x)*i/l,y+(b-y)*i/l,z+(c-z)*i/l);o.lookAt(a,b,c);o.visible=false;scene.add(o);RINGS.push({o,t:-i*0.018});}
  const d=Math.hypot(P.x-x,P.z-z),v=0.6/(1+d*0.05);SND.tone({p:[x,undefined,z],f:520,dur:0.9,vol:v*0.6,type:'sawtooth',slide:0.12,filter:1800});SND.noise({p:[x,undefined,z],f:240,q:0.5,dur:1,vol:v,type:'lowpass',sweep:0.3});if(d<20)shakeT=Math.max(shakeT,0.6);
}
let beatT=0;
function updateWardens(dt){
  for(let i=RINGS.length-1;i>=0;i--){const r=RINGS[i];r.t+=dt;r.o.visible=r.t>0;if(r.t>0){r.o.scale.setScalar(0.5+r.t*3);r.o.material.opacity=Math.max(0,0.85-r.t*1.7);}if(r.t>0.5){scene.remove(r.o);r.o.material.dispose();RINGS.splice(i,1);}}
  let close=null,cd=99;
  for(const m of [...MOBS,...ghostMobs()])if(m.kind==='warden'&&!m.dead){
    const b=m.group.children[0],y=m.ex&1?-3.1:0;if(b.position.y===0&&y<0&&!m.seenUp)b.position.y=-3.1;m.seenUp=true;b.position.y+=Math.max(-dt*1.5,Math.min(dt*1.5,y-b.position.y));
    b.rotation.x=m.ex&4?-0.22:0;const d=Math.hypot(m.x-P.x,m.y-P.y,m.z-P.z);if(d<cd){cd=d;close=m;}
  }
  if(!close||cd>32)return;goalDone('warden');
  if((beatT-=dt)<=0){beatT=close.ex&2?0.45:1.15;const v=0.5/(1+cd*0.07);SND.tone({f:52,dur:0.13,vol:v,slide:0.6});SND.tone({f:44,dur:0.16,vol:v*0.8,slide:0.6,at:0.16});if(close.glow)close.glow();}
  if(cd<18&&!(close.ex&1)&&(!FX[FX_DARK]||FX[FX_DARK].t<4))addFx(FX_DARK,9,0);
}
const WATCH=[]; // pressed plates and buttons: whoever is near makes sure they come up again
function watch(x,y,z,s){if(!WATCH.some(w=>w.x===x&&w.y===y&&w.z===z))WATCH.push({x,y,z,s,dim:DIM});}
const standsOn=(e,w,x,y,z)=>e.x+w>x+0.06&&e.x-w<x+0.94&&e.z+w>z+0.06&&e.z-w<z+0.94&&e.y>y-0.1&&e.y<y+0.3;
let plateT=0;
function updateRedstone(dt){
  if(RSCH.length){
    const l=RSCH.splice(0).filter(q=>rsNear(...q));
    if(l.length){rsBusy=true;try{rsUpdate(l,RSE);}finally{rsBusy=false;}}
  }
  rsBusy=true;try{rsRun(dt,RSE);}finally{rsBusy=false;}
  if(RSWAKE.length&&(wakeT-=dt)<=0){ // circuits that stood still while nobody was here; if somebody is, theirs is the computer that runs them
    wakeT=2;const l=RSWAKE.splice(0);
    if(![...REM.values()].some(r=>r.dim===DIM&&near(r.x,r.z,120)))RSCH.push(...l.filter(q=>q[3]===DIM).map(q=>q.slice(0,3)));
  }
  if((plateT-=dt)>0)return;
  plateT=0.1;
  const press=e=>{
    const x=Math.floor(e.x),y=Math.floor(e.y+0.05),z=Math.floor(e.z);
    if(getBlock(x,y,z)===PLATE){quietSet(x,y,z,PLATE+1);rsTouch(x,y,z);watch(x,y,z,0.6);RSE.sound('click',x,y,z);}
  };
  if(!dead&&!P.fly&&!mount&&(playing||invOpen)){press(P);const x=Math.floor(P.x),y=Math.floor(P.y-0.4),z=Math.floor(P.z);if(P.onGround&&getBlock(x,y,z)===SHRI)shriek(x,y,z);}
  for(const m of MOBS)press(m);
  for(const d of DROPS)if(d.dim===DIM)press(d);
  for(let i=WATCH.length-1;i>=0;i--){
    const w=WATCH[i],{x,y,z}=w;
    if(w.dim!==DIM)continue;
    const t=getBlock(x,y,z);
    if(t!==PLATE+1&&t!==SHRI+1&&!gives(t)&&!(isButton(t)&&isOn(t))){WATCH.splice(i,1);continue;}
    if((w.s-=0.1)>0)continue;
    if(t===PLATE+1&&(standsOn(P,PW,x,y,z)||visiblePlayers().some(r=>standsOn(r,PW,x,y,z))||[...MOBS,...ghostMobs()].some(m=>standsOn(m,m.w,x,y,z))||DROPS.some(d=>d.dim===DIM&&standsOn(d,0.12,x,y,z)))){w.s=0.4;continue;}
    WATCH.splice(i,1);quietSet(x,y,z,t-1);rsTouch(x,y,z);if(t!==SHRI+1&&!gives(t))RSE.sound('click',x,y,z);
  }
}

// --- music: now and then a slow, quiet piece, made up on the spot ---------------------------------
const MUSIC=(function(){
  let on=true,wait=25+Math.random()*30,out=null;
  try{on=localStorage.getItem('blockcraft.music')!=='0';}catch(e){}
  function chain(a,master){ // soft room: three crossed echoes behind a low-pass
    if(out)return out;
    out=a.createGain();out.gain.value=0.5;
    const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1900;out.connect(lp);lp.connect(master);
    for(const [t,g] of [[0.31,0.34],[0.47,0.28],[0.73,0.22]]){const d=a.createDelay(1),f=a.createGain();d.delayTime.value=t;f.gain.value=g;lp.connect(d);d.connect(f);f.connect(d);f.connect(master);}
    return out;
  }
  function note(a,t,m,vol,len){
    const f=440*Math.pow(2,(m-69)/12);
    for(const [k,v,type] of [[1,1,'sine'],[2,0.22,'sine'],[3,0.07,'sine'],[1.003,0.35,'triangle']]){
      const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f*k;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*v,t+0.02);g.gain.exponentialRampToValueAtTime(0.0008,t+len/(k>1.5?1.8:1));
      o.connect(g);g.connect(out);o.start(t);o.stop(t+len+0.05);
    }
  }
  const SCALE={day:[0,2,4,7,9,11],night:[0,2,3,7,8,10],deep:[0,1,3,7,8]};
  function piece(){
    const s=SND.raw();if(!s||s.ac.state!=='running')return false;
    const a=s.ac;chain(a,s.master);
    const mood=DIM===1||(DIM===0&&P.y<SEA-4)?'deep':AMB.value<0.4||DIM===2?'night':'day',sc=SCALE[mood],root=[48,50,53,55,45][Math.random()*5|0]-(mood==='deep'?5:0);
    const roots=mood==='day'?[[0,7,16],[9,16,24],[5,12,21],[7,14,23]]:mood==='night'?[[0,7,15],[8,15,24],[3,10,19],[10,14,22]]:[[0,7,12],[1,8,13]];
    const beat=0.62+Math.random()*0.22;let t=a.currentTime+0.3,last=2,bars=12+(Math.random()*8|0);
    const motif=Array.from({length:4},()=>Math.random());
    for(let b=0;b<bars;b++){
      const c=roots[(b>>1)%roots.length];
      if(b%2===0)c.forEach((n,i)=>note(a,t+i*beat*0.5,root+n,0.13-(i*0.02),beat*7));
      for(let q=0;q<4;q++){
        const m=b%4===3?Math.random():motif[q];
        if(m>0.62||(b<1))continue;
        last=Math.max(0,Math.min(9,last+[-2,-1,1,2][(m*6.4|0)%4]));
        note(a,t+q*beat+(Math.random()-0.5)*0.03,root+24+sc[last%sc.length]+12*(last/sc.length|0),0.10+Math.random()*0.05,beat*4.5);
      }
      t+=beat*4;
    }
    return t-a.currentTime;
  }
  return {duck(q){if(out&&on)out.gain.setTargetAtTime(q?0.0001:0.5,out.context.currentTime,0.4);},update(dt){if(!on||!playing||SND.muted||jukeOn)return;if((wait-=dt)<=0){const l=piece();wait=l?l+80+Math.random()*130:5;}},
    now(){wait=0;},get on(){return on;},toggle(){on=!on;if(out&&!on)out.gain.value=0;else if(out)out.gain.value=0.5;try{localStorage.setItem('blockcraft.music',on?'1':'0');}catch(e){}if(on)wait=Math.min(wait,3);return on;}};
})();

// --- projectiles (blaze fireballs) -----------------------------------------------
const PROJ=[];
function shootFireball(x,y,z,dx,dy,dz){
  const l=Math.hypot(dx,dy,dz)||1;
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(0.32,0.32,0.32),glowMat(0xffa030));
  mesh.position.set(x,y,z);
  scene.add(mesh);
  PROJ.push({x:x,y:y,z:z,vx:dx/l*10,vy:dy/l*10,vz:dz/l*10,life:4,mesh:mesh});
  SND.noise({f:1400,q:0.7,dur:0.25,vol:0.25,sweep:0.4});
}
// ---- arrows: flown by the player who shot them (or whose skeleton did) ----
function arrowMesh(){
  const g=new THREE.Group();
  g.add(mbox(0.045,0.045,0.62,0x8a6434,0,0,0));g.add(mbox(0.09,0.09,0.12,0x9a9aa0,0,0,0.33));
  g.add(mbox(0.15,0.02,0.16,0xf0f0f2,0,0,-0.28));g.add(mbox(0.02,0.15,0.16,0xf0f0f2,0,0,-0.28));
  g.rotation.order='YXZ';
  return g;
}
function shootArrow(x,y,z,dx,dy,dz,v,dmg,mine,fx){
  const l=Math.hypot(dx,dy,dz)||1,mesh=arrowMesh();
  scene.add(mesh);
  PROJ.push({arrow:true,x,y,z,vx:dx/l*v,vy:dy/l*v,vz:dz/l*v,yaw:0,pit:0,life:30,age:0,dmg,mine,mesh,fx});
  SND.noise({p:[x,undefined,z],f:1300,q:1.6,dur:0.12,vol:mine?0.22:0.3/(1+Math.hypot(x-P.x,z-P.z)*0.1),sweep:0.5});
  SND.tone({p:mine?undefined:[x,y,z],f:172,dur:0.22,vol:0.16,type:'sawtooth',filter:1100,slide:0.93,vibF:38,vibD:9}); // the string
}
function triMesh(){
  const g=new THREE.Group(),c=0x4fae9f,d=0x2f7f78;
  g.add(mbox(0.06,0.06,1.3,c,0,0,-0.1));g.add(mbox(0.34,0.06,0.06,d,0,0,0.5));for(const x of [-0.15,0,0.15])g.add(mbox(0.05,0.05,x?0.26:0.36,d,x,0,x?0.64:0.7));
  g.rotation.order='YXZ';return g;
}
function updateArrow(p,dt){ // true when it is gone
  if(p.line)bobLine(p.line,P.x+Math.cos(yaw)*0.3-p.x,P.y+P.eye-0.3-p.y,P.z-Math.sin(yaw)*0.3-p.z);
  if(p.back)return flyBack(p,dt);
  p.age+=dt;if(p.tri&&(p.y<2||p.age>6||(p.stuck&&p.age>0.5)||(p.sg&&Math.hypot(p.x-P.x,p.y-P.y,p.z-P.z)>24))){triBack(p);return false;}
  if(p.stuck){
    if(!isSolid(getBlock(p.stuck[0],p.stuck[1],p.stuck[2]))){p.stuck=null;p.vx=p.vy=p.vz=0;}
    else if(p.mine&&!p.tri&&!(p.fx&&p.fx.free)&&survival&&!dead&&p.age>0.4&&Math.hypot(P.x-p.x,P.y+0.8-p.y,P.z-p.z)<1.5&&room(ARROW)>0){give(ARROW,1);pickSound();return true;}
    return false;
  }
  p.vy-=(p.sg&&isWaterAny(getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z)))?1.5:20)*dt;
  const v=Math.hypot(p.vx,p.vy,p.vz)||1,len=v*dt,dx=p.vx/v,dy=p.vy/v,dz=p.vz/v;
  p.yaw=Math.atan2(p.vx,p.vz);p.pit=Math.asin(dy);
  const h=raycastVox(p.x,p.y,p.z,dx,dy,dz,len),wall=h&&isSolid(h.b)?h.t:Infinity;
  let best=null,bt=Math.min(len,wall);
  const test=(e,w,y0,y1)=>{const t=rayBox(p.x,p.y,p.z,dx,dy,dz,e.x-w,e.y+y0,e.z-w,e.x+w,e.y+y1,e.z+w);if(t!==null&&t<bt){bt=t;best=e;}};
  if(p.mine)for(const e of [...MOBS,...ghostMobs()])if(e!==mount&&!(isPet(e)&&!e.ghost))test(e,e.w+0.1,0,e.h+0.1);
  for(const r of visiblePlayers())test(r,PW+0.1,0,r.h);
  if((!p.mine||(p.trap&&p.age>0.05))&&!dead)test(P,PW+0.05,0,P.h);
  if(p.mine&&DRAGON&&DRAGON.phase!=='dying')test(DRAGON,2,-1,1.4);
  if(p.mine)for(const c of CRYSTALS)test(c,0.8,-0.8,0.8);
  if(best&&best.kind==='breeze'&&!p.tri&&!p.off){p.off=true;p.mine=false;p.vx*=-0.5;p.vz*=-0.5;p.vy=4;SND.tone({f:900,dur:0.12,vol:0.2,slide:1.5});return false;} // its wind throws arrows back
  if(best){
    if(best===P)damagePlayer(p.dmg,p.x-p.vx*0.1,p.z-p.vz*0.1);
    else if(best===DRAGON)damageDragon(p.dmg);
    else if(CRYSTALS.includes(best))destroyCrystal(best);
    else{
      const fx=p.mine?{x:p.x-dx,z:p.z-dz,k:p.fx?p.fx.k:0,f:p.fx?p.fx.f:0}:null;if(p.mine&&!p.trap)setFoe(best);
      if(p.sg)reelT=performance.now()+4000;
      if(p.tri&&p.imp&&SEAKIND.has(best.kind))p.dmg+=2.5*p.imp;
      if(best.ghost||best.isPlayer)hitRemote(best,p.dmg,fx);else damageMob(best,p.dmg,true,null,fx);
      if(p.fx&&p.fx.xb)goalDone('xbow');if(p.sg)reelT=performance.now()+4000;else if(p.tri)goalDone('trident');if(p.zap&&DIM===0&&stormNow()){const x=Math.floor(best.x),z=Math.floor(best.z);strikeAt(x,z);NET.event({t:'zap',x,z});}
    }
    if(p.mine)SND.tone({f:880,dur:0.06,vol:0.16,type:'triangle'});
    if(p.tri){triBack(p);return false;}
    return true;
  }
  if(wall<=len){
    p.x+=dx*(wall-0.12);p.y+=dy*(wall-0.12);p.z+=dz*(wall-0.12);p.stuck=[h.x,h.y,h.z];if(p.mine)vibe(p.x,p.y,p.z);if(p.tri)p.age=0;p.life=Math.min(p.life,p.mine?60:12);
    SND.noise({p:[p.x,undefined,p.z],f:420,q:1,dur:0.07,vol:0.25/(1+Math.hypot(p.x-P.x,p.z-P.z)*0.08),type:'lowpass'});
  }else{p.x+=dx*len;p.y+=dy*len;p.z+=dz*len;}
  p.mesh.position.set(p.x,p.y,p.z);const mr=(p.sg?p.mesh.children[0]:p.mesh).rotation;mr.y=p.yaw;mr.x=-p.pit;
  return p.y<-20;
}
// ---- ender pearls take you along ----
function throwPearl(egg){
  const cp=Math.cos(pitch),mesh=new THREE.Mesh(buildBlockGeo(egg?EGG:PEARL),entMat);
  mesh.scale.setScalar(0.32);scene.add(mesh);
  PROJ.push({pearl:true,egg:!!egg,x:P.x,y:P.y+P.eye-0.1,z:P.z,vx:-Math.sin(yaw)*cp*26,vy:Math.sin(pitch)*26+2,vz:-Math.cos(yaw)*cp*26,life:12,mesh});
  SND.noise({f:900,q:1.2,dur:0.16,vol:0.2,sweep:1.6});
}
function updatePearl(p,dt){
  p.vy-=18*dt;
  const v=Math.hypot(p.vx,p.vy,p.vz)||1,len=v*dt,d=[p.vx/v,p.vy/v,p.vz/v],h=raycastVox(p.x,p.y,p.z,d[0],d[1],d[2],len);
  if(p.egg){const m=[...MOBS,...ghostMobs()].find(m=>Math.abs(m.x-p.x)<m.w+0.2&&Math.abs(m.z-p.z)<m.w+0.2&&p.y>m.y-0.1&&p.y<m.y+m.h+0.2);if(m||(h&&isSolid(h.b))){if(m&&!isPet(m)&&!GENTLE.has(m.kind)){const fx={x:p.x-p.vx,z:p.z-p.vz,k:0,f:0};if(m.ghost)hitRemote(m,0,fx);else damageMob(m,0,true,null,fx);}hatch(p.x,p.y,p.z);return true;}}
  if(!h||!isSolid(h.b)){p.x+=d[0]*len;p.y+=d[1]*len;p.z+=d[2]*len;p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.y+=dt*9;return p.y<-20;}
  if(dead)return true;
  const x=p.x+d[0]*h.t+h.nx*0.36,z=p.z+d[2]*h.t+h.nz*0.36;let y=p.y+d[1]*h.t+(h.ny<0?-PH-0.05:0.02);
  for(let i=0;i<8&&bodyHits(x,y,z,PW,PH);i++)y+=0.25;
  if(bodyHits(x,y,z,PW,PH))return true;
  if(riding)dismountKayak();if(mount)dismount();pass=null;
  blockParticles(Math.floor(P.x),Math.floor(P.y+1),Math.floor(P.z),PORTAL);
  P.x=x;P.y=y;P.z=z;P.vx=P.vy=P.vz=0;P.onGround=true;P.glide=false;
  blockParticles(Math.floor(P.x),Math.floor(P.y+1),Math.floor(P.z),PORTAL);
  SND.tone({f:520,dur:0.25,vol:0.25,type:'sawtooth',slide:0.35,filter:1200});
  iframe=0;damagePlayer(5,undefined,undefined,true);
  return true;
}
function shootWind(x,y,z,dx,dy,dz,mine){
  const l=Math.hypot(dx,dy,dz)||1,mesh=new THREE.Mesh(buildBlockGeo(WINDC),entMat);mesh.scale.setScalar(0.4);mesh.position.set(x,y,z);scene.add(mesh);
  PROJ.push({wind:true,mine,x,y,z,vx:dx/l*(mine?24:15),vy:dy/l*(mine?24:15),vz:dz/l*(mine?24:15),life:4,mesh});SND.noise({p:[x,undefined,z],f:1100,q:0.9,dur:0.25,vol:0.3/(1+Math.hypot(x-P.x,z-P.z)*0.08),sweep:1.8});
}
function updateWind(p,dt){
  const v=Math.hypot(p.vx,p.vy,p.vz)||1,len=v*dt,dx=p.vx/v,dy=p.vy/v,dz=p.vz/v,h=raycastVox(p.x,p.y,p.z,dx,dy,dz,len);let bt=h&&isSolid(h.b)?h.t:Infinity,best=null;
  const test=(e,w,y1)=>{const t=rayBox(p.x,p.y,p.z,dx,dy,dz,e.x-w,e.y,e.z-w,e.x+w,e.y+y1,e.z+w);if(t!==null&&t<Math.min(bt,len)){bt=t;best=e;}};
  if(p.mine){for(const e of [...MOBS,...ghostMobs()])if(e!==mount&&!e.dead)test(e,e.w+0.15,e.h+0.1);for(const r of visiblePlayers())test(r,PW+0.1,r.h);}else if(!dead)test(P,PW+0.1,P.h);
  if(bt===Infinity){p.x+=dx*len;p.y+=dy*len;p.z+=dz*len;p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.y+=dt*9;return p.y<-20;}
  const x=p.x+dx*Math.max(0,bt-0.1),y=p.y+dy*Math.max(0,bt-0.1),z=p.z+dz*Math.max(0,bt-0.1);
  if(best===P)damagePlayer(4,p.x-p.vx*0.1,p.z-p.vz*0.1);else if(best&&!isPet(best)&&!best.isPlayer){const fx={x:p.x-dx,z:p.z-dz,k:0,f:0};if(best.ghost)hitRemote(best,1,fx);else damageMob(best,1,true,null,fx);}
  gust(x,y,z);NET.event({t:'gust',x,y,z});return true;
}
function gust(x,y,z){ // everybody pushes themselves and the animals they move
  burst(x,y,z,0xdfeeff);burst(x,y+0.4,z,0xffffff);const far=Math.hypot(P.x-x,P.y-y,P.z-z);SND.noise({f:500,q:0.5,dur:0.45,vol:0.45/(1+far*0.08),sweep:2.4});
  const push=(e,h,up)=>{const dx=e.x-x,dy=e.y+h/2-y,dz=e.z-z,d=Math.hypot(dx,dy,dz);if(d>3.2)return false;const k=1-d/4.5,l=Math.hypot(dx,dz)||1;e.vx+=dx/l*Math.min(1,l)*9*k;e.vz+=dz/l*Math.min(1,l)*9*k;e.vy=Math.max(e.vy,up*k);return true;};
  if(!dead&&!P.fly&&!riding&&!mount&&!pass&&push(P,PH,19)){P.onGround=false;P.wind=P.y;}
  for(const m of MOBS)if(!m.dead&&!m.ridden&&m.kind!=='breeze'&&m.kind!=='shulker'&&!HEAVY.has(m.kind))push(m,m.h,13);
}
function hatch(x,y,z){ // one egg in eight holds a chick
  burst(x,y,z,0xf4ead0);SND.noise({f:1800,q:1.2,dur:0.08,vol:0.22});if(Math.random()>=0.125)return;
  const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),up=isSolid(getBlock(X,Y,Z))?1:0,m=spawnMob('chicken',x,(up?Y+1:y)+0.05,z,0,true);m.keep=true;goalDone('egg');
}
// ---- the shots of a shulker follow you and lift you off the ground ----
function shootOrb(m){
  const mesh=gbox(0.3,0.3,0.3,0xf0e8c0,0,0,0);scene.add(mesh);
  PROJ.push({orb:true,x:m.x,y:m.y+0.9,z:m.z,vx:0,vy:4,vz:0,life:9,mesh});
  SND.tone({f:300,dur:0.25,vol:0.2,type:'square',filter:900,slide:1.8});
}
function updateOrb(p,dt){
  const e=target(p),k=1-Math.exp(-2.2*dt);
  if(e.ok){
    const dx=e.x-p.x,dy=e.y+1-p.y,dz=e.z-p.z,d=Math.hypot(dx,dy,dz)||1;
    p.vx+=(dx/d*6.5-p.vx)*k;p.vy+=(dy/d*6.5-p.vy)*k;p.vz+=(dz/d*6.5-p.vz)*k;
    if(d<0.75){if(e===SELF){if(damagePlayer(4,p.x-p.vx*0.1,p.z-p.vz*0.1)&&!dead)P.lev=3.5;}else NET.event({t:'hurt',to:e.id,a:4,x:p.x-p.vx*0.1,z:p.z-p.vz*0.1,l:1});return true;}
  }
  const h=raycastVox(p.x,p.y,p.z,p.vx/6.5,p.vy/6.5,p.vz/6.5,0.2);
  if(h&&isSolid(h.b)){blockParticles(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z),ENDSTONE);return true;}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.x+=dt*5;p.mesh.rotation.y+=dt*4;
  return false;
}
// ---- fireworks ----
const FWS=[],FWCOL=[0xff4a3c,0xffd84a,0x5af06a,0x4ab8ff,0xd86aff,0xffffff];
function firework(x,y,z,c){
  if(FWS.length>12)return;
  const m=gbox(0.12,0.4,0.12,0xf2f2f2,0,0,0);scene.add(m);
  FWS.push({x,y,z,c:FWCOL[Math.abs(c|0)%FWCOL.length],t:1.1+(Math.abs(c|0)%5)*0.12,m,p:null});
  const v=1/(1+Math.hypot(x-P.x,z-P.z)*0.06);SND.noise({p:[x,undefined,z],f:1800,q:0.7,dur:0.9,vol:0.3*v,sweep:1.8});
}
function updateFireworks(dt){
  for(let i=FWS.length-1;i>=0;i--){
    const f=FWS[i];f.t-=dt;
    if(!f.p){
      f.y+=dt*(9+f.t*6);f.m.position.set(f.x,f.y,f.z);
      if(Math.random()<dt*30)blockParticles(f.x-0.5,f.y-0.8,f.z-0.5,GLOWSTONE);
      if(f.t>0)continue;
      scene.remove(f.m);f.m.geometry.dispose();
      const n=130,pos=new Float32Array(n*3),geo=new THREE.BufferGeometry();f.v=[];
      for(let k=0;k<n;k++){const a=Math.random()*6.283,b=Math.acos(2*Math.random()-1),s=7+Math.random()*3;f.v.push(Math.cos(a)*Math.sin(b)*s,Math.cos(b)*s,Math.sin(a)*Math.sin(b)*s);pos[k*3]=f.x;pos[k*3+1]=f.y;pos[k*3+2]=f.z;}
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      f.p=new THREE.Points(geo,new THREE.PointsMaterial({color:f.c,size:0.42,transparent:true,depthWrite:false,fog:false}));f.p.frustumCulled=false;scene.add(f.p);f.t=1.7;
      const v=1/(1+Math.hypot(f.x-P.x,f.z-P.z)*0.03);SND.noise({p:[f.x,undefined,f.z],f:160,q:0.5,dur:0.5,vol:0.6*v,type:'lowpass',at:0.05});for(let k=0;k<6;k++)SND.noise({p:[f.x,undefined,f.z],f:3200,q:1.5,dur:0.05,vol:0.16*v,at:0.35+Math.random()*0.8});
      continue;
    }
    if(f.t<=0){scene.remove(f.p);f.p.geometry.dispose();f.p.material.dispose();FWS.splice(i,1);continue;}
    const a=f.p.geometry.attributes.position,k=Math.exp(-1.7*dt);
    for(let j=0;j<a.array.length;j++){f.v[j]*=k;if(j%3===1)f.v[j]-=2.4*dt;a.array[j]+=f.v[j]*dt;}
    a.needsUpdate=true;f.p.material.opacity=Math.min(1,f.t*1.1);
  }
}
function shootBall(x,y,z,dx,dy,dz,sk){
  const l=Math.hypot(dx,dy,dz)||1,mesh=sk?skullMesh():ballMesh();mesh.position.set(x,y,z);scene.add(mesh);
  PROJ.push({ball:true,skull:!!sk,x,y,z,vx:dx/l*13,vy:dy/l*13,vz:dz/l*13,life:7,mesh});
  SND.noise({p:[x,undefined,z],f:500,q:0.6,dur:0.5,vol:0.5/(1+Math.hypot(x-P.x,z-P.z)*0.05),sweep:0.4});
}
function skullMesh(){const g=new THREE.Group();g.add(mbox(0.46,0.46,0.46,0x232328,0,0,0));g.add(gbox(0.12,0.09,0.02,0xdfe9ff,-0.11,0.04,-0.24));g.add(gbox(0.12,0.09,0.02,0xdfe9ff,0.11,0.04,-0.24));return g;}
function buildWither(){
  const g=new THREE.Group(),c=0x1e1e22,k=0x2b2b31,heads=[];
  g.add(mbox(1.9,0.26,0.26,c,0,2.3,0));g.add(mbox(0.26,1.5,0.26,c,0,1.55,0));
  for(let i=0;i<3;i++)g.add(mbox(1.05-i*0.12,0.14,0.2,k,0,1.95-i*0.33,-0.02));
  const tail=new THREE.Group();tail.position.set(0,0.85,0);tail.add(mbox(0.24,0.8,0.24,c,0,-0.38,0));tail.rotation.x=-0.5;g.add(tail);
  for(const [x,y,s] of [[0,2.45,0.66],[-0.95,2.42,0.48],[0.95,2.42,0.48]]){
    const h=new THREE.Group();h.position.set(x,y,0);h.add(mbox(s,s,s,k,0,s/2,0));
    for(const q of [-1,1])h.add(gbox(s*0.24,s*0.16,0.02,0xe8f0ff,q*s*0.22,s*0.58,-s/2-0.01));
    h.add(gbox(s*0.5,s*0.12,0.02,0xb8c4d8,0,s*0.22,-s/2-0.01));g.add(h);heads.push(h);
  }
  const shell=new THREE.Mesh(new THREE.BoxGeometry(2.6,3.4,1.1),shellMat);shell.position.y=1.6;shell.visible=false;g.add(shell);
  return {group:g,legs:[],head:heads[0],arms:heads,tail,w:0.8,h:3.1,speed:4.6,look(ex){shell.visible=!!(ex&128);}};
}
const shellMat=new THREE.MeshBasicMaterial({color:0x6fb4ff,transparent:true,opacity:0.3,depthWrite:false});
function tryWither(x,y,z){ // three skulls on a T of soul sand
  for(const [a,b] of [[1,0],[0,1]])for(let c=-1;c<=1;c++){
    const X=x+a*c,Z=z+b*c;
    if(getBlock(X,y-2,Z)!==SOUL||[-1,0,1].some(i=>!isSkull(getBlock(X+a*i,y,Z+b*i))||getBlock(X+a*i,y-1,Z+b*i)!==SOUL))continue;
    if([...MOBS,...ghostMobs()].some(m=>m.kind==='wither')){toast('One Wither at a time');return false;}
    for(let i=-1;i<=1;i++){setBlockLive(X+a*i,y,Z+b*i,AIR);setBlockLive(X+a*i,y-1,Z+b*i,AIR);}
    setBlockLive(X,y-2,Z,AIR);
    const m=spawnMob('wither',X+0.5,y-1.9,Z+0.5);m.ch=6;m.keep=true;m.yaw=yaw+Math.PI;m.atk=2;m.brk=0;
    mobVoice('wither',0.7,false,0.8);toast('The Wither awakes. Run!');
    return true;
  }
  return false;
}
const WTOUGH=t=>[REIN,JUKE,DEBRIS,NBLK,ECHEST,BEDROCK,OBSIDIAN,ENDFRAME,ENDFRAMEEYE,ENDPORTAL,PORTAL,BEACON,BREW,CAMP].includes(t)||isNest(t)||isFurn(t)||boxSlots(t)>0||isBed(t);
function witherBreak(m,ty){ // walls do not stop it, but what people keep in chests stays safe
  const out=[],X=Math.floor(m.x),Y=Math.floor(m.y),Z=Math.floor(m.z);
  for(let x=X-1;x<=X+1;x++)for(let z=Z-1;z<=Z+1;z++)for(let y=Math.max(1,ty<-1.5?Y-1:Y),y1=Math.floor(m.y+m.h+(ty>1.5?0.2:-0.01));y<=y1;y++){
    const t=getBlock(x,y,z);if(!isSolid(t)||WTOUGH(t))continue;
    setBlockData(x,y,z,AIR);out.push([x,y,z,t]);
    if(isDoor(t)){const o=y+(doorTop(t)?-1:1);if(isDoor(getBlock(x,o,z)))setBlockData(x,o,z,AIR);}
  }
  if(!out.length)return;
  for(let a=(X-2)>>4;a<=(X+2)>>4;a++)for(let b=(Z-2)>>4;b<=(Z+2)>>4;b++)rebuildIfBuilt(a,b);
  for(const [x,y,z,t] of out){queueFluidAround(x,y,z);rsTouch(x,y,z);dropLoose(x,y,z);if(survival&&Math.random()<0.15)for(const [i,n] of dropsFor(t,TOOL0+3))spawnDrop(x+0.5,y+0.4,z+0.5,i,undefined,undefined,n);}
  blockParticles(...out[0]);checkFalling(X,Y+4,Z);
  SND.noise({p:[X,undefined,Z],f:180,q:0.6,dur:0.4,vol:0.5/(1+Math.hypot(X-SELF.x,Z-SELF.z)*0.05),type:'lowpass'});
}
function updateWither(m,dt){
  const max=MOBHP.wither,P=target(m),dx=P.x-m.x,dz=P.z-m.z,d=Math.hypot(dx,dz)||1,low=m.hp<max/2;
  m.phase+=dt;m.snd-=dt;
  if(m.ch>0){
    m.ch-=dt;m.ex=Math.max(1,Math.round((1-m.ch/6)*100))|128;m.look(m.ex);m.yaw+=dt*(6-m.ch)*1.5;m.vx=m.vz=m.vy=0;
    if(m.ch<=0){m.ex=100;m.look(100);explode(m.x,m.y+1.5,m.z,4);mobVoice('wither',0.9,false,0.6,m);}
  }else{
    m.hp=Math.min(max,m.hp+dt*0.4);
    const ex=Math.max(1,Math.ceil(m.hp/max*100));if(ex!==m.ex){m.ex=ex;m.look(ex);}
    let tx=0,tz=0,ty=Math.sin(m.phase)*0.5;
    if(P.ok&&d<48){
      const a=Math.atan2(dx,dz),r=low?0.6:7,go=Math.max(-1,Math.min(1,(d-r)/3)),v=low?5.6:m.speed;
      tx=Math.sin(a)*go*v;tz=Math.cos(a)*go*v;
      if(!low){tx+=Math.cos(a)*1.6;tz-=Math.sin(a)*1.6;}
      ty=Math.max(-4,Math.min(4,(P.y+(low?0.2:4.5)-m.y)*1.5));
      m.yaw+=angDiff(Math.atan2(-dx,-dz),m.yaw)*Math.min(1,dt*4);
      m.atk-=dt;
      if(m.atk<=0){
        m.atk=low?2.4:1.5;m.gun=((m.gun|0)+1)%3;
        const s=[0,-0.95,0.95][m.gun],x=m.x+Math.cos(m.yaw)*s-Math.sin(m.yaw)*1.1,z=m.z-Math.sin(m.yaw)*s-Math.cos(m.yaw)*1.1,y=m.y+2.6,q=[x,y,z,P.x-x,P.y+1-y,P.z-z].map(v=>Math.round(v*100)/100);q.push(1);
        if(P===SELF)shootBall(...q);else NET.event({t:'ball',to:P.id,q});
      }
      m.bite=(m.bite||0)-dt;
      if(m.bite<=0&&d<1.7&&P.y>m.y-2&&P.y<m.y+3.3){m.bite=1.4;P.hurt(6,m.x,m.z,[FX_WITHER,6,0]);}
    }
    const k=1-Math.exp(-2.5*dt);m.vx+=(tx-m.vx)*k;m.vz+=(tz-m.vz)*k;m.vy+=(ty-m.vy)*k;
    const y0=m.y;moveEnt(m,dt);
    m.brk=(m.brk||0)-dt;
    if(P.ok&&d<48&&m.brk<=0&&(m.hitWall||(Math.abs(ty)>1.5&&Math.abs(m.y-y0)<0.2*dt))){m.brk=0.8;witherBreak(m,ty);}
    if(m.snd<=0){m.snd=5+Math.random()*5;mobVoice('wither',0.5/(1+Math.hypot(SELF.x-m.x,SELF.z-m.z)*0.04),false,1,m);}
    if(Math.random()<dt*5)blockParticles(Math.floor(m.x),Math.floor(m.y+1+Math.random()*2),Math.floor(m.z),COAL);
  }
  m.tail.rotation.x=-0.5+Math.sin(m.phase*2)*0.25;m.arms[1].rotation.y=Math.sin(m.phase*1.3)*0.4;m.arms[2].rotation.y=Math.sin(m.phase*1.7+1)*0.4;
  m.group.position.set(m.x,m.y,m.z);m.group.rotation.y=m.yaw;
}
let bossT=0,bossUp=false,raidTxt='';
function updateBoss(dt){
  if((bossT-=dt)>0)return;bossT=0.2;
  let b=null,bd=70;if(!DRAGON)for(const m of [...MOBS,...ghostMobs()])if(m.kind==='wither'){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<bd){bd=d;b=m;}}
  if(b){$('bossfill').style.width=Math.min(100,b.ex&127)+'%';}
  const ra=!b&&!DRAGON&&DIM===0&&(raidNow()||raidSeen);
  if(ra&&ra[2]){$('bossfill').style.width=Math.max(0,Math.min(100,ra[3]))+'%';const s='Raid \u2022 wave '+ra[2]+' of '+WAVES.length+(ra[4]>0?' \u2022 '+ra[4]+' left':'');if(raidTxt!==s){raidTxt=s;bossUp=true;$('bossbar').className='raid';$('bossbar').querySelector('span').textContent=s;$('bossbar').style.display='block';}return;}
  if(raidTxt){raidTxt='';$('bossbar').className='';bossUp=!b;}
  if(!!b===bossUp)return;
  bossUp=!!b;$('bossbar').querySelector('span').textContent=b?'Wither':'Ender Dragon';if(b||!DRAGON)$('bossbar').style.display=b?'block':'none';
}
// ---- beacons: on a pyramid of iron, gold or diamond blocks they help everybody around ----
const BEAMS=new Map(),BPOW=[4,11,12,5],beamMat=new THREE.MeshBasicMaterial({color:0xbfefff,transparent:true,opacity:0.42,depthWrite:false,fog:false,side:THREE.DoubleSide}),beamGeo=new THREE.BoxGeometry(0.36,1,0.36);
function beaconLevel(x,y,z){
  for(let l=1;l<=4;l++)for(let a=-l;a<=l;a++)for(let b=-l;b<=l;b++)if(![IRONBLK,GOLDBLK,DIAMONDBLK,NBLK].includes(getBlock(x+a,y-l,z+b)))return l-1;
  return 4;
}
const beaconPow=(x,y,z,l)=>{const k=cget(x,y,z,20),i=BPOW.indexOf(k);return i>=0&&i<Math.min(4,l+1)?k:BPOW[0];};
const fxName=k=>FXNAME[k]||POTIONS[k][0];
function useBeacon(h){
  const l=beaconLevel(h.x,h.y,h.z);swing();
  if(!l){toast('A beacon needs a 3 by 3 of iron, gold or diamond blocks below it');refuse();return;}
  let k=beaconPow(h.x,h.y,h.z,l);
  if([IRONI,GOLDI,GEM,EMERALD].includes(heldT())){
    const n=Math.min(4,l+1);k=BPOW[(BPOW.indexOf(k)+1)%n];cput(h.x,h.y,h.z,20,k);useHeld();beamT=0;goalDone('beacon');
    toast('The beacon now gives '+fxName(k)+(l>3?' and Regeneration':''));[523,784,1047,1568].forEach((f,i)=>SND.tone({f,dur:0.4,vol:0.1,type:'triangle',at:i*0.08}));
  }else toast('Level '+l+': '+fxName(k)+(l>3?' and Regeneration':'')+'. Click with an ingot or gem to change it');
}
let beamT=0;
function updateBeacons(dt){
  if((beamT-=dt)>0)return;beamT=1;
  const seen=new Set();
  for(const c of chunks.values())if(c.built&&c.beacons)for(const [x,y,z] of c.beacons){
    if(getBlock(x,y,z)!==BEACON)continue;
    const l=beaconLevel(x,y,z);if(!l)continue;
    let q=y+1,tint=-1;for(let b;q<WH&&!isOpaque(b=getBlock(x,q,z));q++)if(isSG(b))tint=b-SGLASS;if(q<WH)continue;
    const id=DIM+','+x+','+y+','+z;seen.add(id);
    if(!BEAMS.has(id)){const m=new THREE.Mesh(beamGeo,beamMat.clone());m.position.set(x+0.5,y+0.8+100,z+0.5);m.scale.y=200;scene.add(m);BEAMS.set(id,m);}
    BEAMS.get(id).material.color.setHex(tint<0?0xbfefff:WOOLC16[tint]);
    const r=10+l*10;
    if(Math.abs(P.x-x-0.5)<r&&Math.abs(P.z-z-0.5)<r&&!P.fly){addFx(beaconPow(x,y,z,l),12,0);if(l>3)addFx(3,12,0);}
  }
  for(const [k,m] of BEAMS)if(!seen.has(k)){scene.remove(m);m.material.dispose();BEAMS.delete(k);}
}
function ballMesh(){const g=new THREE.Group();g.add(gbox(0.7,0.7,0.7,0xf08020,0,0,0));g.add(gbox(0.5,0.78,0.5,0xffd040,0,0,0));return g;}
function updateBall(p,dt){
  const v=Math.hypot(p.vx,p.vy,p.vz)||1,len=v*dt,d=[p.vx/v,p.vy/v,p.vz/v],h=raycastVox(p.x,p.y,p.z,d[0],d[1],d[2],len+0.2);
  let hit=h&&isSolid(h.b),e=null;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const at=(o,w,h)=>p.x>o.x-w&&p.x<o.x+w&&p.y>o.y-0.4&&p.y<o.y+h+0.4&&p.z>o.z-w&&p.z<o.z+w;
  if(p.back)e=[...MOBS,...ghostMobs()].find(m=>at(m,m.w+0.4,m.h));
  else if((!dead&&at(P,0.8,PH))||visiblePlayers().some(r=>at(r,0.8,PH)))hit=true;
  if(!hit&&!e){p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.x+=dt*5;p.mesh.rotation.y+=dt*4;return p.y<-20;}
  if(e){
    const big=e.kind==='ghast';setFoe(e);
    if(e.ghost)hitRemote(e,big?20:8,null);else damageMob(e,big?20:8,true,null);
    if(big)goalDone('ghast');
  }
  const x=p.x-d[0]*0.4,y=p.y-d[1]*0.4,z=p.z-d[2]*0.4;
  if(p.skull){ // hurts and withers whoever it reaches
    for(let i=0;i<2;i++)burst(x,y,z,0x26262c);
    SND.noise({p:[x,undefined,z],f:240,q:0.6,dur:0.35,vol:0.5/(1+Math.hypot(x-P.x,z-P.z)*0.06),type:'lowpass'});
    if(e)return true;
    const by=o=>Math.hypot(o.x-x,o.y+0.9-y,o.z-z)<2.1;
    if(by(P)&&damagePlayer(7,x-d[0]*2,z-d[2]*2))addFx(FX_WITHER,8,1);
    for(const r of visiblePlayers())if(by(r))NET.event({t:'hurt',to:r.id,a:7,x:x-d[0]*2,z:z-d[2]*2,s:[FX_WITHER,8,1]});
    return true;
  }
  for(let i=0;i<3;i++)blockParticles(Math.floor(x),Math.floor(y),Math.floor(z),LAVA);
  NET.event({t:'boom',x,y,z,r:1.4});blast(x,y,z,1.4); // it hurts, but leaves the shared world whole
  return true;
}
function batBall(){ // hitting a fireball sends it where you look
  const cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp,ox=P.x,oy=P.y+P.eye,oz=P.z,q=0.75;
  const on=o=>{const t=rayBox(ox,oy,oz,dx,dy,dz,o.x-q,o.y-q,o.z-q,o.x+q,o.y+q,o.z+q);return t!==null&&t<5;};
  const p=PROJ.find(o=>o.ball&&!o.back&&on(o));
  if(!p)return false;
  turnBall(p,dx,dy,dz);return true;
}
function turnBall(p,dx,dy,dz){
  const l=Math.hypot(dx,dy,dz)||1;Object.assign(p,{vx:dx/l*22,vy:dy/l*22,vz:dz/l*22,back:true,life:6});
  SND.tone({f:240,dur:0.12,vol:0.25,type:'square',filter:900});
}
// ---- effects: what a potion or a monster does to you, kind -> {t: seconds left, l: 0 or 1 for the stronger one} ----
let FX={},fxT={};
const fxL=k=>survival&&FX[k]?FX[k].l+1:0;
function addFx(k,t,l){
  if(dead||!survival)return;
  if(k===2){hp=Math.min(20,hp+4*(l+1));updateHearts();SND.tone({f:660,dur:0.25,vol:0.14,type:'triangle',slide:1.5});return;}
  if(!(k>2&&k<=FX_MAX)||!(t>0))return;
  const o=FX[k];
  if(o&&(o.l>l||(o.l===l&&o.t>=t)))return;
  FX[k]={t:Math.min(1200,t),l:l?1:0};showFx();
}
function updateFx(dt){
  let gone=false;
  for(const k in FX){
    const o=FX[k];o.t-=dt;
    if(o.t<=0){delete FX[k];delete fxT[k];gone=true;continue;}
    const every={3:2.4,9:1.3,[FX_WITHER]:2}[k];
    if(!every||dead)continue;
    fxT[k]=(fxT[k]||0)+dt*(o.l+1);
    if(fxT[k]<every)continue;
    fxT[k]=0;
    if(+k===3){if(hp<20){hp=Math.min(20,hp+1);updateHearts();}}
    else if(+k!==9||hp>1){const f=iframe;iframe=0;damagePlayer(1,undefined,undefined,true);iframe=Math.max(0,f);if(dead)return;}
  }
  if(gone||(fxT.h=(fxT.h||0)-dt)<=0){fxT.h=0.5;showFx();}
}
function clearFx(){FX={};fxT={};showFx();}
const FXTILE=k=>+k===FX_DARK?ECHO:+k===FX_WITHER?COAL:+k===11?TOOL0+3:+k===12?FEATHER:+k===13?XBOW:+k===14?EMERALD:POT+ +k;
let fxShown='';
function showFx(){
  const l=survival?Object.keys(FX):[],s=l.map(k=>k+':'+FX[k].l+':'+Math.ceil(FX[k].t)).join();
  if(s===fxShown)return;
  fxShown=s;const box=$('fx');box.textContent='';
  for(const k of l){
    const d=document.createElement('div'),c=document.createElement('canvas'),t=document.createElement('span'),o=FX[k];
    c.width=c.height=32;c.getContext('2d').drawImage(iconOf(FXTILE(k)),0,0);
    t.innerHTML='<b>'+(FXNAME[k]||POTIONS[k][0])+(o.l?' II':'')+'</b>'+mmss(Math.ceil(o.t));
    if(+k===9||+k===FX_WITHER||+k===13||+k===FX_DARK)d.className='bad';if(o.t<10)d.classList.add('low');
    d.append(c,t);box.appendChild(d);
  }
}
function drinkPotion(s){
  const k=s.t-POT,e=s.e|0;
  if(k>1)addFx(k,potSec(k,e),e&2?1:0);
  if(k===6)goalDone('fireres');
}
function throwPotion(s){
  const cp=Math.cos(pitch+0.12),mesh=new THREE.Mesh(buildBlockGeo(s.t),entMat);mesh.scale.setScalar(0.4);scene.add(mesh);
  PROJ.push({pot:true,k:s.t,e:s.e|0,x:P.x,y:P.y+P.eye-0.1,z:P.z,vx:-Math.sin(yaw)*cp*14,vy:Math.sin(pitch+0.12)*14,vz:-Math.cos(yaw)*cp*14,life:8,mesh});
  SND.noise({f:700,q:1.2,dur:0.16,vol:0.2,sweep:1.5});
}
function updatePot(p,dt){
  p.vy-=18*dt;
  const v=Math.hypot(p.vx,p.vy,p.vz)||1,len=v*dt,d=[p.vx/v,p.vy/v,p.vz/v],h=raycastVox(p.x,p.y,p.z,d[0],d[1],d[2],len);
  let bt=h&&isSolid(h.b)?h.t:Infinity;
  for(const m of [...MOBS,...ghostMobs(),...visiblePlayers(),...(p.own&&!dead?[P]:[])]){if(m===p.own)continue;const w=m===P?PW:m.w,H=m===P?P.h:m.h,t=rayBox(p.x,p.y,p.z,d[0],d[1],d[2],m.x-w,m.y,m.z-w,m.x+w,m.y+H,m.z+w);if(t!==null&&t<=len&&t<bt)bt=t;}
  if(bt===Infinity){p.x+=d[0]*len;p.y+=d[1]*len;p.z+=d[2]*len;p.mesh.position.set(p.x,p.y,p.z);p.mesh.rotation.x+=dt*9;return p.y<-20;}
  const x=p.x+d[0]*(bt-0.05),y=p.y+d[1]*(bt-0.05),z=p.z+d[2]*(bt-0.05),q=v=>Math.round(v*100)/100;
  NET.event({t:'splash',x:q(x),y:q(y),z:q(z),k:p.k-POT,e:p.e});splashAt(x,y,z,p.k-POT,p.e,null);
  if(p.harm){const by=o=>p.harm*Math.max(0,1.15-Math.hypot(o.x-x,(o.y+0.8-y)*0.7,o.z-z)/3.6);if(!dead&&by(P)>0.8)damagePlayer(Math.round(Math.min(p.harm,by(P))),x,z);for(const r of visiblePlayers())if(by(r)>0.8)NET.event({t:'hurt',to:r.id,a:Math.round(Math.min(p.harm,by(r))),x,z});}
  return true;
}
const UNDEAD=new Set(['zpig','wither','zombie','skeleton','wskel']);
function splashAt(x,y,z,k,e,src){ // every player works out what it does to them and to the animals they look after
  for(let i=0;i<4;i++)burst(x,y,z,POTCOL[k]);
  const v=1/(1+Math.hypot(x-P.x,z-P.z)*0.08);SND.noise({p:[x,undefined,z],f:3200,q:0.8,dur:0.22,vol:0.35*v,type:'highpass'});SND.tone({p:[x,undefined,z],f:1500,dur:0.08,vol:0.12*v,type:'triangle',slide:0.6});
  if(k<2)return;
  const l=e&2?1:0,by=o=>Math.max(0,1-Math.hypot(o.x-x,(o.y+0.8-y)*0.8,o.z-z)/4.6);
  const me=by(P);if(me>0.05&&!P.fly){if(k===2){if(me>0.3)addFx(2,0,l);}else addFx(k,Math.ceil(potSec(k,e)*Math.min(1,me+0.15)),l);}
  for(const m of [...MOBS]){
    const q=by(m);if(q<=0.05||m.dead)continue;
    if(k===2){if(UNDEAD.has(m.kind))damageMob(m,Math.ceil(6*(l+1)*q),true,src);else m.hp=Math.max(m.hp,Math.min(isBlob(m.kind)?[1,4,16][m.ex&3]:m.keep&&MOBHP2[m.kind]||MOBHP[m.kind]||8,m.hp+4*(l+1)));}
    else if(k===9&&!UNDEAD.has(m.kind)){m.pois=potSec(9,e)*q;m.poisT=0;m.poisL=l;}
  }
}
const POTCOL=['3a5ad8','8a7ab0','f02a3a','d868b8','8ad4ee','9c2a30','f0963a','2a2ac0','3aa0d0','5a9a34'].map(c=>parseInt(c,16));
const BURSTS=[];
function burst(x,y,z,col){
  if(BURSTS.length>60)return;
  const g=new THREE.Group(),l=[];
  for(let i=0;i<7;i++){const s=0.06+Math.random()*0.09,m=gbox(s,s,s,col,0,0,0),a=Math.random()*6.283,r=1+Math.random()*3.2;g.add(m);l.push([m,Math.cos(a)*r,1.5+Math.random()*3,Math.sin(a)*r]);}
  g.position.set(x,y,z);scene.add(g);BURSTS.push({g,l,t:0});
}
function updateBursts(dt){
  for(let i=BURSTS.length-1;i>=0;i--){
    const b=BURSTS[i];b.t+=dt;
    if(b.t>0.9){dropTree(b.g);BURSTS.splice(i,1);continue;}
    for(const q of b.l){q[2]-=7*dt;q[0].position.x+=q[1]*dt;q[0].position.y+=q[2]*dt;q[0].position.z+=q[3]*dt;q[0].scale.setScalar(1-b.t/0.95);}
  }
}
function killProj(i){
  const p=PROJ[i];
  dropTree(p.mesh);
  PROJ.splice(i,1);
}
function clearProjectiles(){while(PROJ.length)killProj(PROJ.length-1);}
function updateProjectiles(dt){
  updateFireworks(dt);updateBursts(dt);
  for(let i=PROJ.length-1;i>=0;i--){
    const p=PROJ[i];
    p.life-=dt;
    if(p.life<=0){killProj(i);continue;}
    if(p.arrow||p.pearl||p.orb||p.ball||p.pot||p.wind){if((p.wind?updateWind:p.arrow?updateArrow:p.pearl?updatePearl:p.orb?updateOrb:p.ball?updateBall:updatePot)(p,dt)){const j=PROJ.indexOf(p);if(j>=0)killProj(j);}continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    p.mesh.position.set(p.x,p.y,p.z);
    p.mesh.rotation.x+=dt*6;p.mesh.rotation.y+=dt*5;
    if(p.x>P.x-PW-0.2&&p.x<P.x+PW+0.2&&p.y>P.y&&p.y<P.y+P.h+0.2&&
       p.z>P.z-PW-0.2&&p.z<P.z+PW+0.2){
      if(!fxL(6))damagePlayer(3,p.x-p.vx*0.1,p.z-p.vz*0.1);
      blockParticles(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z),LAVA);
      killProj(i);continue;
    }
    if(isSolid(getBlock(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z)))){
      blockParticles(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z),LAVA);
      SND.noise({f:900,q:0.8,dur:0.12,vol:0.2});
      killProj(i);continue;
    }
  }
}

// --- end crystals -------------------------------------------------------------------
const CRYSTALS=[];
const destroyedCrystals=new Set();
function spawnCrystals(){
  ENDPILLARS.forEach((p,i)=>{
    if(destroyedCrystals.has(i))return;
    const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.55),glowMat(0xe860e8));
    mesh.position.set(p.x+0.5,p.top+1.6,p.z+0.5);
    scene.add(mesh);
    CRYSTALS.push({i:i,x:p.x+0.5,y:p.top+1.6,z:p.z+0.5,mesh:mesh,rot:Math.random()*6});
  });
}
function clearCrystals(){
  while(CRYSTALS.length){
    const c=CRYSTALS.pop();
    scene.remove(c.mesh);c.mesh.geometry.dispose();
  }
}
function destroyCrystal(c,remote){
  if(!remote)NET.event({t:'crystal',i:c.i});
  destroyedCrystals.add(c.i);
  const idx=CRYSTALS.indexOf(c);
  if(idx>=0)CRYSTALS.splice(idx,1);
  scene.remove(c.mesh);c.mesh.geometry.dispose();
  blockParticles(Math.floor(c.x),Math.floor(c.y),Math.floor(c.z),LAVA);
  SND.noise({f:200,q:0.5,dur:0.5,vol:0.5,type:'lowpass',sweep:0.3});
  SND.tone({f:60,dur:0.4,vol:0.4,slide:0.5});
  shakeT=Math.max(shakeT,0.5);
  const dd=Math.hypot(P.x-c.x,P.y+1-c.y,P.z-c.z);
  if(dd<5)damagePlayer(Math.max(1,Math.round(6-dd)),c.x,c.z);
  toast('Crystal destroyed ('+CRYSTALS.length+' left)');
}
function updateCrystals(dt){
  for(const c of CRYSTALS){
    c.rot+=dt;
    c.mesh.rotation.y=c.rot;
    c.mesh.rotation.x=c.rot*0.6;
    c.mesh.position.y=c.y+Math.sin(c.rot*1.4)*0.2;
  }
}

// --- the ender dragon ------------------------------------------------------------------
let DRAGON=null,dragonDead=false;
function buildDragonModel(){
  const g=new THREE.Group();
  g.add(mbox(1.7,1.1,3.0,0x25252c,0,0,0));
  const hp2=new THREE.Group();
  hp2.position.set(0,0.45,-1.7);
  hp2.add(mbox(0.55,0.5,0.9,0x2c2c34,0,0,-0.5));
  hp2.add(mbox(0.42,0.32,0.6,0x323238,0,-0.02,-1.15));
  hp2.add(gbox(0.5,0.08,0.06,0xd964e8,0,0.16,-0.86));
  g.add(hp2);
  const wings=[];
  [[-1],[1]].forEach(sd=>{
    const w=new THREE.Group();
    w.position.set(sd[0]*0.85,0.45,0);
    w.add(mbox(3.4,0.12,1.9,0x1c1c22,sd[0]*1.7,0,0));
    wings.push(w);g.add(w);
  });
  const tail=[];
  for(let i=0;i<3;i++){
    const t2=new THREE.Group();
    t2.position.set(0,0.1,1.5+i*0.95);
    t2.add(mbox(0.5-i*0.12,0.4-i*0.09,1.0,0x25252c,0,0,0.3));
    tail.push(t2);g.add(t2);
  }
  return {group:g,head:hp2,wings:wings,tail:tail};
}
function spawnDragon(){
  const b=buildDragonModel();
  DRAGON={hp:30,max:30,phase:'circle',t:11,ang:Math.random()*6.28,
    x:30,y:42,z:0,yaw:0,biteT:0,healT:0,flap:0,
    group:b.group,wings:b.wings,tail:b.tail,head:b.head};
  scene.add(b.group);
  $('bossbar').style.display='block';
  updateBossbar();
  SND.tone({f:70,dur:1.2,vol:0.4,type:'sawtooth',vibF:5,vibD:12,filter:300});
}
function clearDragon(){
  if(!DRAGON)return;
  scene.remove(DRAGON.group);
  DRAGON.group.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
  DRAGON=null;
  $('bossbar').style.display='none';
}
function updateBossbar(){
  if(!DRAGON)return;
  $('bossfill').style.width=(100*Math.max(0,DRAGON.hp)/DRAGON.max)+'%';
}
function damageDragon(d){
  if(!DRAGON||DRAGON.phase==='dying')return;
  if(endLeader()!==MYID){NET.event({t:'dhit',to:endLeader(),a:d});flashMob(DRAGON.group);return;}
  DRAGON.hp-=d;
  updateBossbar();
  flashMob(DRAGON.group);
  SND.tone({f:110,dur:0.35,vol:0.4,type:'sawtooth',slide:0.6,filter:500});
  if(DRAGON.hp<=0){
    DRAGON.phase='dying';DRAGON.t=3.2;
    toast('The dragon falls...');
  }
}
function updateDragon(dt){
  if(!DRAGON)return;
  const D=DRAGON,lead=endLeader()===MYID;
  if(!lead&&!endLeader()){clearDragon();clearCrystals();return;}
  D.flap+=dt*(D.phase==='perch'?2:7);
  const fl=Math.sin(D.flap)*0.55;
  D.wings[0].rotation.z=fl;
  D.wings[1].rotation.z=-fl;
  D.tail.forEach((t2,i)=>{t2.rotation.y=Math.sin(D.flap*0.5+i)*0.15;});
  if(!lead){
    mirrorDragon(D,dt);
    D.biteT-=dt;
    if(D.phase==='perch'&&D.biteT<=0&&Math.hypot(P.x-D.x,P.z-D.z)<4.5){D.biteT=1.4;damagePlayer(4,D.x,D.z);}
  }else if(D.phase==='circle'){
    D.ang+=dt*0.3;
    const tx=Math.cos(D.ang)*30,tz=Math.sin(D.ang)*30,ty=40+Math.sin(D.ang*2.3)*3;
    const k=Math.min(1,dt*1.2);
    const ox=D.x,oz=D.z;
    D.x+=(tx-D.x)*k;D.y+=(ty-D.y)*k;D.z+=(tz-D.z)*k;
    if(Math.abs(D.x-ox)+Math.abs(D.z-oz)>0.001)D.yaw=Math.atan2(-(D.x-ox),-(D.z-oz));
    if(CRYSTALS.length){
      D.healT-=dt;
      if(D.healT<=0){
        D.healT=1.3;
        if(D.hp<D.max){D.hp=Math.min(D.max,D.hp+1);updateBossbar();}
      }
    }
    D.t-=dt;
    if(D.t<=0)D.phase='descend';
  }else if(D.phase==='descend'){
    const k=Math.min(1,dt*1.5);
    D.x+=(0.5-D.x)*k;D.z+=(0.5-D.z)*k;D.y+=(30.2-D.y)*k;
    const dxp=P.x-D.x,dzp=P.z-D.z;
    D.yaw=Math.atan2(-dxp,-dzp);
    if(Math.abs(D.y-30.2)<0.4&&Math.hypot(D.x-0.5,D.z-0.5)<1){D.phase='perch';D.t=6.5;}
  }else if(D.phase==='perch'){
    D.t-=dt;
    const dxp=P.x-D.x,dzp=P.z-D.z,dp=Math.hypot(dxp,dzp);
    D.yaw+=angDiff(Math.atan2(-dxp,-dzp),D.yaw)*Math.min(1,dt*3);
    D.biteT-=dt;
    if(dp<4.5&&D.biteT<=0){
      D.biteT=1.4;
      damagePlayer(4,D.x,D.z);
      SND.tone({f:90,dur:0.3,vol:0.4,type:'sawtooth',slide:0.7,filter:400});
    }
    if(D.t<=0){D.phase='circle';D.t=10+Math.random()*7;}
  }else if(D.phase==='dying'){
    D.t-=dt;
    D.y+=dt*4;
    D.yaw+=dt*3;
    if(Math.random()<dt*30)
      blockParticles(Math.floor(D.x+(Math.random()-0.5)*3),
                     Math.floor(D.y+Math.random()*2),
                     Math.floor(D.z+(Math.random()-0.5)*3),GLOWSTONE);
    if(D.t<=0){
      dragonDead=true;
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        setBlockData(dx,29,dz,ENDPORTAL);
        setBlockData(dx,28,dz,BEDROCK);
      }
      rebuildRange(-2,2,-2,2);
      for(let i=0;i<8;i++)
        blockParticles(Math.floor(D.x),Math.floor(D.y),Math.floor(D.z),GLOWSTONE);
      SND.noise({f:100,q:0.5,dur:1.2,vol:0.6,type:'lowpass',sweep:0.2});
      clearDragon();
      NET.event({t:'dwin'});
      showWin();
      toast('An exit portal has opened');
      return;
    }
  }
  if(D.phase!=='dying'){
    if(P.x>D.x-1.6&&P.x<D.x+1.6&&P.y+PH>D.y-0.8&&P.y<D.y+1.2&&
       P.z>D.z-2&&P.z<D.z+2){
      damagePlayer(3,D.x,D.z);
    }
  }
  D.group.position.set(D.x,D.y,D.z);
  D.group.rotation.y=D.yaw;
}

// --- falling blocks (sand & gravel) --------------------------------------------
const FALLERS=[];
const holdsSand=t=>t!==AIR&&!isFluid(t)&&!CROSS(t)&&t!==PORTAL;
function checkFalling(x,y,z){
  const b=getBlock(x,y,z);
  if((b===SAND||b===GRAVEL)&&!holdsSand(getBlock(x,y-1,z)))spawnFaller(x,y,z,b);
}
function spawnFaller(x,y,z,t){
  setBlockLive(x,y,z,AIR);
  const mesh=new THREE.Mesh(buildBlockGeo(t),entMat);
  mesh.position.set(x+0.5,y+0.5,z+0.5);
  scene.add(mesh);
  FALLERS.push({x:x+0.5,y:y,z:z+0.5,vy:0,t:t,mesh:mesh});
  checkFalling(x,y+1,z);
}
function killFaller(i){
  const f=FALLERS[i];
  scene.remove(f.mesh);
  f.mesh.geometry.dispose();
  FALLERS.splice(i,1);
}
function updateFallers(dt){
  for(let i=FALLERS.length-1;i>=0;i--){
    const f=FALLERS[i];
    f.vy-=24*dt;if(f.vy<-40)f.vy=-40;
    f.y+=f.vy*dt;
    const fx=Math.floor(f.x),fz=Math.floor(f.z),cy=Math.floor(f.y);
    if(cy<0){killFaller(i);continue;}
    if(holdsSand(getBlock(fx,cy,fz))){
      const ly=cy+1;
      const cur=getBlock(fx,ly,fz);
      if(ly<WH&&(cur===AIR||isSrc(cur)||cur===LAVA||CROSS(cur))){
        setBlockLive(fx,ly,fz,f.t);
        blockSound(f.t,'place');
      }else{
        blockParticles(fx,ly,fz,f.t);
      }
      killFaller(i);
      continue;
    }
    f.mesh.position.y=f.y+0.5;
  }
}

// --- TNT -------------------------------------------------------------------------
const TNTS=[];
const flashMat=new THREE.MeshBasicMaterial({color:0xffffff});
let shakeT=0;
function igniteTNT(x,y,z,fuse){
  if(getBlock(x,y,z)!==TNT)return;
  setBlockLive(x,y,z,AIR);
  const mesh=new THREE.Mesh(buildBlockGeo(TNT),entMat);
  mesh.position.set(x+0.5,y+0.5,z+0.5);
  scene.add(mesh);
  TNTS.push({x:x+0.5,y:y,z:z+0.5,vx:0,vy:0.2,vz:0,w:0.49,h:0.98,
             onGround:false,hitWall:false,fuse:fuse||1.8,mesh:mesh,fl:0});
  SND.noise({f:3200,q:0.6,dur:0.5,vol:0.12,type:'highpass'});
}
function killTNT(i){
  const e=TNTS[i];
  scene.remove(e.mesh);
  e.mesh.geometry.dispose();
  TNTS.splice(i,1);
}
function updateTNT(dt){
  for(let i=TNTS.length-1;i>=0;i--){
    const e=TNTS[i];
    e.fuse-=dt;e.fl+=dt;
    // physics: gravity, block collision, friction, fluid buoyancy
    const fb=getBlock(Math.floor(e.x),Math.floor(e.y+0.4),Math.floor(e.z));
    if(isFluid(fb)){
      e.vy+=(2.2-e.vy)*Math.min(1,dt*4);
      const fv=currentAt(Math.floor(e.x),Math.floor(e.y+0.1),Math.floor(e.z));
      if(fv){e.vx+=fv[0]*9*dt;e.vz+=fv[1]*9*dt;}
    }
    else{e.vy-=24*dt;if(e.vy<-40)e.vy=-40;}
    moveEnt(e,dt);
    if(e.onGround){
      const fr=Math.exp(-6*dt);
      e.vx*=fr;e.vz*=fr;
    }
    if(e.y<-20){killTNT(i);continue;}
    e.mesh.position.set(e.x,e.y+0.5,e.z);
    e.mesh.material=(((e.fl*8)|0)%2)?flashMat:entMat;
    const g2=1+Math.max(0,0.6-e.fuse)*0.25;
    e.mesh.scale.setScalar(g2);
    if(e.fuse<=0){
      const x=e.x,y=e.y,z=e.z;
      killTNT(i);
      explode(x,y+0.5,z,4);
    }
  }
}
function explode(cx,cy,cz,r){
  const res=explodeData(cx,cy,cz,r);
  // rebuild every built chunk the blast could have touched (incl. borders)
  const c0x=(Math.floor(cx)-r-1)>>4,c1x=(Math.floor(cx)+r+1)>>4;
  const c0z=(Math.floor(cz)-r-1)>>4,c1z=(Math.floor(cz)+r+1)>>4;
  for(let ax=c0x;ax<=c1x;ax++)for(let az=c0z;az<=c1z;az++)rebuildIfBuilt(ax,az);
  for(const [x,y,z,t] of res.removed)if(isSign(t))clearSign(x,y,z);
  // debris
  for(let i=0;i<res.removed.length;i+=7){
    const q=res.removed[i];
    blockParticles(q[0],q[1],q[2],q[3]);
  }
  for(const [x,y,z,t] of res.removed){
    spillBox(x,y,z,t);
    if(isDoor(t)){const o=y+(doorTop(t)?-1:1);if(isDoor(getBlock(x,o,z)))setBlockLive(x,o,z,AIR);}
    if(survival&&Math.random()<0.2)for(const [i,n] of dropsFor(t,TOOL0+3))spawnDrop(x+0.5,y+0.4,z+0.5,i,undefined,undefined,n);
  }
  NET.event({t:'boom',x:cx,y:cy,z:cz,r});
  blast(cx,cy,cz,r);
  // chain reactions
  for(const c of res.chain)igniteTNT(c[0],c[1],c[2],0.25+Math.random()*0.5);
  // fluids rush into the crater
  for(const [x,y,z] of res.removed){queueFluidAround(x,y,z);rsTouch(x,y,z);dropLoose(x,y,z);}
  // destabilised sand
  for(let x=Math.floor(cx)-r;x<=Math.floor(cx)+r;x++)
    for(let z=Math.floor(cz)-r;z<=Math.floor(cz)+r;z++)
      for(let y=Math.max(1,Math.floor(cy)-r);y<=Math.min(WH-1,Math.floor(cy)+r+1);y++)
        checkFalling(x,y,z);
}
// what a blast does to this player and the things simulated here (also run for other players' blasts)
function blast(cx,cy,cz,r){
  // knockback: player
  {
    const dx=P.x-cx,dy=(P.y+1)-cy,dz=P.z-cz;
    const d=Math.hypot(dx,dy,dz);
    if(d<r*2.6){
      const k=16/(1+d);
      P.vx+=dx/(d||1)*k;P.vz+=dz/(d||1)*k;
      P.vy+=Math.max(3,dy/(d||1)*k);
      shakeT=Math.min(1,0.5+2/(1+d));
      if(survival&&!dead){iframe=0;damagePlayer(Math.max(1,Math.ceil((1-d/(r*2.6))*15)),cx,cz);}
    }
  }
  // knockback: mobs
  for(const m of MOBS){
    const dx=m.x-cx,dy=m.y-cy,dz=m.z-cz;
    const d=Math.hypot(dx,dy,dz);
    if(d<r*2.6){
      const k=14/(1+d);
      m.vx+=dx/(d||1)*k;m.vz+=dz/(d||1)*k;m.vy+=Math.max(3,dy/(d||1)*k);
      m.flee=3;m.tyaw=Math.atan2(-dx,-dz)+Math.PI;
      mobVoice(m.kind,0.4,true,m.pitch,m);
    }
  }
  // explosion damage to mobs
  for(const m of [...MOBS]){
    if(m.dead)continue;
    const dx=m.x-cx,dy=m.y-cy,dz=m.z-cz,d=Math.hypot(dx,dy,dz);
    if(d<r*2.2){const dmg=Math.ceil((1-d/(r*2.6))*16);if(dmg>0)damageMob(m,dmg,false);}
  }
  // knockback: live TNT entities get blown around
  for(const e of TNTS){
    const dx=e.x-cx,dy=e.y-cy,dz=e.z-cz;
    const d=Math.hypot(dx,dy,dz);
    if(d<r*2.6){
      const k=17/(1+d);
      e.vx+=dx/(d||1)*k;e.vz+=dz/(d||1)*k;e.vy+=Math.max(4,dy/(d||1)*k);
    }
  }
  {const d=Math.hypot(cx-P.x,cy-P.y,cz-P.z),v=1/(1+d*0.03),p=[cx,cy,cz],at=Math.min(1.2,d/160);SND.noise({p,f:170,q:0.5,dur:1.3,vol:0.95*v,type:'lowpass',sweep:0.3,at});SND.tone({p,f:62,dur:0.7,vol:0.7*v,slide:0.4,at});if(d<48)SND.noise({p,f:1800,q:0.6,dur:0.28,vol:0.45*v,sweep:0.2,at});SND.noise({p,f:80,q:0.6,dur:2.6,vol:0.35*v,type:'lowpass',atk:0.3,at:at+0.2});if(d<16)for(let i=0;i<9;i++)SND.noise({p,f:RND(500,2400),q:2,dur:0.04,vol:0.12*Math.random(),at:0.3+Math.random()*0.8});}
}

// --- interaction -------------------------------------------------------------

function rayFromCamera(){
  if(modHook('inside'))return null; // walls all round
  const cp=Math.cos(pitch);
  return raycastVox(P.x,P.y+P.eye,P.z,-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp,5.5);
}
function aimTargets(){
  const cp=Math.cos(pitch);
  const dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp;
  const ox=P.x,oy=P.y+P.eye,oz=P.z;
  let bm=null,bt=1e9;
  for(const m of [...MOBS,...ghostMobs(),...visiblePlayers()]){
    const t=rayBox(ox,oy,oz,dx,dy,dz,m.x-m.w,m.y,m.z-m.w,m.x+m.w,m.y+m.h,m.z+m.w);
    if(t!==null&&t<4.5&&t<bt){bt=t;bm=m;}
  }
  const h=raycastVox(ox,oy,oz,dx,dy,dz,5.5);
  if(bm&&(!h||bt<h.t))return{mob:bm,hit:null,t:bt};
  return{mob:null,hit:h};
}
// --- boats: a wooden hull with two oars and room for two (called kayak in here: the first ones were) ---------------
const KAYAKS=[];
let riding=null;
// ---- minecarts ----
const CARTS=[];
function buildCart(){
  const g=new THREE.Group(),C=0x8e8e98,D=0x55555e;
  g.add(mbox(0.78,0.1,1.0,D,0,0.2,0));
  for(const s of [-1,1]){g.add(mbox(0.08,0.5,1.0,C,s*0.38,0.46,0));g.add(mbox(0.78,0.5,0.08,C,0,0.46,s*0.48));g.add(mbox(0.86,0.06,0.1,0xb4b4be,0,0.72,s*0.48));g.add(mbox(0.1,0.06,1.02,0xb4b4be,s*0.38,0.72,0));
    for(const t of [-1,1])g.add(mbox(0.07,0.2,0.2,0x2c2c32,s*0.33,0.14,t*0.3));}
  return g;
}
function spawnCart(x,y,z,yw,v){
  const c={cart:true,x,y,z,vx:0,vy:0,vz:0,yaw:yw||0,pit:0,w:0.38,h:0.6,rider:false,dim:DIM,trip:0,snd:0,on:null,group:buildCart()};
  const X=Math.floor(x),Y=Math.floor(y+0.1),Z=Math.floor(z);
  if(isRail(getBlock(X,Y,Z))){c.on=cartOn(X,Y,Z,-Math.sin(c.yaw),-Math.cos(c.yaw));if(v)c.on.v=v;[c.x,c.y,c.z]=cartAt(c.on);}
  scene.add(c.group);CARTS.push(c);
  return c;
}
function killCart(c){
  if(riding===c)dismountKayak();
  scene.remove(c.group);c.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  CARTS.splice(CARTS.indexOf(c),1);
}
function airRow(){
  airEl.style.display=(air<12)?'block':'none';
  if(air<12){let q='';for(let i=0;i<12;i++)q+=(i<air)?PX.c.dot:PX.c.ring;PX.text(airEl,q);}
}
function rideTick(dt){ // what also goes on while sitting in something
  iframe-=dt;lastDmgT+=dt;regenT+=dt;
  if(survival&&food>=18&&hp<20&&hp>0&&regenT>=4){regenT=0;hp++;tire(6);updateHearts();}
}
function updateCarts(dt){
  for(const c of [...CARTS]){
    c.group.visible=c.dim===DIM;
    if(c.dim!==DIM||(!c.rider&&!near(c.x,c.z,100)))continue;
    if(c.on){
      const o=c.on,h=cartAt(o);let push=0;
      if(c.rider&&playing&&!mapOpen&&!cmdOpen){const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joyY;push=f*(-Math.sin(yaw)*h[3]-Math.cos(yaw)*h[4]>=0?1:-1);}
      else if(!c.rider){ // walking against an empty cart pushes it
        for(const e of [P,...visiblePlayers()]){
          if(e===P&&(dead||riding||mount||P.fly))continue;
          const dx=c.x-e.x,dz=c.z-e.z,d=Math.hypot(dx,dz);
          if(d<0.85&&d>0.01&&Math.abs(e.y-c.y)<1){const q=(dx*h[3]+dz*h[4])/d;if(q*o.v<2.5)o.v+=q*9*dt;}
        }
      }
      const x0=c.x,z0=c.z,ok=cartStep(o,dt,push,c.rider),p=cartAt(o);
      [c.x,c.y,c.z]=p;
      if(o.bump){o.bump=false;SND.noise({p:[c.x,undefined,c.z],f:500,q:1,dur:0.12,vol:0.3/(1+Math.hypot(c.x-P.x,c.z-P.z)*0.1)});}
      let w=Math.atan2(-p[3],-p[4]);const back=Math.abs(angDiff(w,c.yaw))>Math.PI/2;if(back)w+=Math.PI; // a cart looks the same from both ends
      c.yaw+=angDiff(w,c.yaw)*Math.min(1,dt*20);c.pit+=((back?-1:1)*p[5]*0.785-c.pit)*Math.min(1,dt*16);
      if(c.rider){c.trip+=Math.hypot(c.x-x0,c.z-z0);if(c.trip>150)goalDone('rail');}
      if(!ok){c.vx=p[3]*o.v;c.vz=p[4]*o.v;c.vy=p[5]*o.v;c.on=null;if(p[5]>0)c.y+=0.1;}
      c.snd-=dt*o.v;
      if(c.snd<=0&&o.v>0.5){c.snd=1.1;const v=1/(1+Math.hypot(c.x-P.x,c.z-P.z)*0.14);if(v>0.15){SND.noise({p:[c.x,undefined,c.z],f:240+o.v*30,q:1.5,dur:0.09,vol:0.3*v,type:'lowpass'});SND.noise({p:[c.x,undefined,c.z],f:260+o.v*30,q:1.5,dur:0.07,vol:0.2*v,type:'lowpass',at:0.06});}}
    }else{
      const wet=isFluid(getBlock(Math.floor(c.x),Math.floor(c.y+0.2),Math.floor(c.z)));
      c.vy=wet?Math.max(-2,c.vy-10*dt):Math.max(-40,c.vy-24*dt);moveEnt(c,dt);
      const f=Math.exp(-(c.onGround||wet?4:0.1)*dt);c.vx*=f;c.vz*=f;c.pit*=Math.exp(-8*dt);
      const X=Math.floor(c.x),Y=Math.floor(c.y+0.2),Z=Math.floor(c.z);
      if(isRail(getBlock(X,Y,Z))&&c.vy<=1){const v=Math.hypot(c.vx,c.vz);c.on=cartOn(X,Y,Z,c.vx||-Math.sin(c.yaw),c.vz||-Math.cos(c.yaw));c.on.v=v;const h=cartAt(c.on);if(h[3]*c.vx+h[4]*c.vz<0)cartTurn(c.on);}
      if(c.y<-20){killCart(c);continue;}
    }
    c.group.position.set(c.x,c.y+0.06,c.z);c.group.rotation.order='YXZ';c.group.rotation.y=c.yaw;c.group.rotation.x=c.pit;
    if(c.rider){
      if(dead){dismountKayak();continue;}
      rideTick(dt);
      c.sy=c.sy===undefined?c.y:c.sy+(c.y-c.sy)*Math.min(1,dt*18);
      P.x=c.x;P.z=c.z;P.y=c.sy-0.3;P.vx=P.vy=P.vz=0;P.onGround=true;
      camera.position.set(P.x,P.y+P.eye,P.z);camera.rotation.set(pitch,yaw,0);lookBack();
      const v=c.on?c.on.v:0;curFov+=(72+Math.min(12,v)-curFov)*Math.min(1,dt*5);setFov();
    }
  }
}
// ---- a cart or boat that somebody else put down is asked for, then it is ours ----
const WANTV=new Map(); // what we asked for
function takeVeh(v,ride){
  if(!v.ghost){if(ride)mountKayak(v);return;}
  if(v.ex&1||(v.kind==='kayak'&&inRear(v))){toast('Somebody sits in it');return;}
  const k=v.owner+'/'+v.n,w=WANTV.get(k),t=performance.now();
  if(w&&t-w.at<1500)return;
  if(WANTV.size>50)WANTV.clear();
  WANTV.set(k,{at:t,ride});NET.event({t:'veh',to:v.owner,i:v.n});
}
function giveVeh(r,n){
  const v=Number.isInteger(n)&&[...KAYAKS,...CARTS].find(o=>o.nid===n&&o.dim===DIM);
  if(!v||v.rider||(!v.cart&&inRear(v,r))||Math.hypot(r.tx-v.x,r.ty-v.y,r.tz-v.z)>12)return;
  NET.event({t:'vehok',to:r.id,i:n,k:v.cart?'cart':'kayak',x:v.x,y:v.y,z:v.z,w:v.yaw,d:DIM});
  if(v.cart)killCart(v);else killKayak(KAYAKS.indexOf(v));
}
function gotVeh(id,m){
  const k=id+'/'+m.i,w=WANTV.get(k);
  if(!w)return;
  WANTV.delete(k);
  if(!w.ride||m.d!==DIM||!fin(m.x,m.y,m.z,m.w)||!near(m.x,m.z,20)||Math.abs(m.y-P.y)>20){giveOrDrop(m.k==='cart'?MCART:KAYAKI,1,0);return;} // too far off by now: keep it as an item
  const v=m.k==='cart'?spawnCart(m.x,m.y,m.z,m.w):spawnKayak(m.x,m.y,m.z,m.w);
  if(!dead&&!mount&&!riding&&playing)mountKayak(v);
}
function buildKayak(){
  const g=new THREE.Group(),W=[0xb08a56,0xa5804e,0xba935d,0x9c7848],D=0x86663a;
  for(let i=0;i<4;i++)g.add(mbox(0.25,0.14,1.72,W[i],-0.375+i*0.25,0.19,0));      // floor boards
  for(const q of [-1,1]){
    g.add(mbox(0.12,0.2,1.76,W[1],q*0.56,0.2,0));g.add(mbox(0.12,0.2,1.76,W[2],q*0.56,0.4,0)); // sides, two boards high
    g.add(mbox(0.16,0.05,1.8,D,q*0.56,0.515,0));
    g.add(mbox(1.0,0.2,0.12,W[3],0,0.2,q*0.88));g.add(mbox(1.0,0.2,0.12,W[0],0,0.4,q*0.88));    // bow and stern
    g.add(mbox(1.04,0.05,0.16,D,0,0.515,q*0.88));
    g.add(mbox(0.1,0.12,0.14,D,q*0.58,0.58,-0.12));                                           // rowlocks
  }
  g.add(mbox(1.0,0.07,0.3,W[2],0,0.27,0.16));g.add(mbox(1.0,0.07,0.3,W[0],0,0.27,0.68));        // two benches
  const oars=[-1,1].map(q=>{ // turns in its rowlock: y sweeps, z dips the blade
    const o=new THREE.Group();o.position.set(q*0.58,0.62,-0.12);o.rotation.order='YZX';
    o.add(mbox(1.2,0.06,0.06,D,q*0.3,0,0));o.add(mbox(0.4,0.06,0.24,W[1],q*1.0,0,0));g.add(o);return o;});
  const b={group:g,oars,row:[0,0]};boatLook(b,0,false,false);return b;
}
function boatLook(b,dt,l,r){ // row: how far each oar is through its stroke
  [l,r].forEach((on,i)=>{
    const q=i?1:-1,t=b.row[i]+=on?dt*7.5:0,o=b.oars[i],k=Math.min(1,dt*10)||1;
    o.rotation.z+=(q*(on?-0.42+0.3*Math.sin(t):-0.12)-o.rotation.z)*k;        // the blade is deep in the water while it pulls back
    o.rotation.y+=(q*(on?-0.62*Math.cos(t):-0.35)-o.rotation.y)*k;
  });
}
function spawnKayak(x,y,z,kyaw){
  const m=buildKayak();
  scene.add(m.group);
  const k={x,y,z,vx:0,vy:0,vz:0,yaw:kyaw,yawV:0,w:0.55,h:0.5,
    onGround:false,hitWall:false,rider:false,dim:DIM,oar:0,fwd:0,bobT:Math.random()*6,
    group:m.group,oars:m.oars,row:m.row};
  KAYAKS.push(k);
  return k;
}
function killKayak(i){
  const k=KAYAKS[i];
  if(riding===k)dismountKayak();
  scene.remove(k.group);
  k.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  KAYAKS.splice(i,1);
}
function mountKayak(k){
  if(mount)dismount();
  pass=null;riding=k;k.rider=true;
  keys={};mineHeld=placeHeld=false;
  k.trip=0;k.sy=undefined;P.glide=false;P.fly=false;
  toast(k.cart?'W / S push, SPACE gets out':'W / S row, A / D turn, SPACE gets out');
  SND.tone({f:340,dur:0.12,vol:0.2,type:'triangle',slide:1.3});
}
function dismountKayak(){
  if(!riding)return;
  const k=riding;
  riding=null;k.rider=false;
  P.x=k.x;P.z=k.z;P.y=k.y+0.9;
  if(k.cart){
    P.vx=P.vz=0;P.vy=0;P.y=k.y+0.1;
    const s=[-Math.sin(yaw),-Math.cos(yaw)],o=[[-s[1],s[0]],[s[1],-s[0]],s,[-s[0],-s[1]]].find(([a,b])=>!bodyHits(k.x+a,k.y+0.1,k.z+b,PW,PH));
    if(o){P.x=k.x+o[0];P.z=k.z+o[1];}else P.y=k.y+0.8;
  }else leaveBoat(k);
  SND.tone({f:300,dur:0.1,vol:0.16,type:'triangle',slide:0.6});
}
function leaveBoat(k){ // onto the bank if there is one beside the boat, else a hop out of it
  for(let i=0;i<8;i++){
    const a=yaw+[0,1,-1,2,-2,3,-3,4][i]*Math.PI/4,x=k.x-Math.sin(a)*1.35,z=k.z-Math.cos(a)*1.35;
    for(let y=Math.floor(k.y)+1;y>=Math.floor(k.y);y--)if(isSolid(getBlock(Math.floor(x),y-1,Math.floor(z)))&&getBlock(Math.floor(x),y-1,Math.floor(z))!==LILY&&!isFluid(getBlock(Math.floor(x),y,Math.floor(z)))&&!bodyHits(x,y+0.01,z,PW,PH)){P.x=x;P.y=y+0.01;P.z=z;P.vx=P.vy=P.vz=0;return;}
  }
  P.x=k.x;P.z=k.z;P.y=k.y+0.9;P.vy=4.6;P.vx=(k.vx||0)*0.5;P.vz=(k.vz||0)*0.5;
}
// Seats: the one who rows sits in the middle, or on the front bench with somebody behind.
const benchAt=(k,w,f)=>[k.x-Math.sin(w)*f,k.y-0.32,k.z-Math.cos(w)*f],REAR=-0.62;
const inRear=(k,not)=>{const o=k.ghost?k.owner:MYID,n=k.ghost?k.n:k.nid;return !!(pass&&pass.boat&&pass.o===o&&pass.n===n)||[...REM.values()].some(q=>q!==not&&q.boat&&q.boat[2]&&q.boat[0]===o&&q.boat[1]===n&&q.dim===DIM&&!q.dead);};
function seatPlayers(){ // the others say which boat they sit in: they are drawn in it, not where they were a moment ago
  for(const r of REM.values())if(r.boat&&r.dim===DIM&&!r.dead){
    const [o,n,rear]=r.boat,w=REM.get(o),b=o===MYID?KAYAKS.find(k=>k.nid===n&&k.dim===DIM):w&&w.dim===DIM&&w.ents.get(n);if(!b||!b.oars||Math.hypot(b.x-r.tx,b.z-r.tz)>9)continue;
    const [x,,z]=benchAt(b,b.group.rotation.y,rear?REAR:inRear(b,r)?0.2:-0.12);r.x=x;r.y=b.y-0.32;r.z=z;r.group.position.set(r.x,r.y,r.z);
  }
}
const turnHead=(w,d)=>{yaw=w+Math.max(-1.83,Math.min(1.83,angDiff(yaw+d,w)));}; // the view turns with the boat, and you cannot look right behind you
let vehT=0; // how far away that is
function kayakAtRay(){ // the boat or cart in the crosshair, also somebody else's
  const cp=Math.cos(pitch);
  const dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp;
  const h=rayFromCamera(),gh=[];let best=null,bt=h&&isSolid(h.b)?h.t+0.3:1e9;
  for(const r of REM.values())if(r.dim===DIM)for(const e of r.ents.values())if(e.kind==='kayak'||e.kind==='cart')gh.push(e);
  for(const k of [...KAYAKS,...CARTS,...gh]){
    if(k===riding||(!k.ghost&&k.dim!==DIM))continue;
    const w=k.cart||k.kind==='cart'?0.55:1.0;
    const t=rayBox(P.x,P.y+P.eye,P.z,dx,dy,dz,k.x-w,k.y-0.1,k.z-w,k.x+w,k.y+0.75,k.z+w);
    if(t!==null&&t<4.2&&t<bt){bt=t;best=k;}
  }
  vehT=bt;return best;
}
function waterSurfY(x,y,z){
  const fx=Math.floor(x),fz=Math.floor(z);
  for(let dy=2;dy>=-3;dy--){
    const yy=Math.floor(y)+dy;
    if(yy<0||yy>=WH)continue;
    if(isWaterAny(getBlock(fx,yy,fz))&&!isWaterAny(getBlock(fx,yy+1,fz)))return yy+0.82;
  }
  return null;
}

// --- fishing ---------------------------------------------------------------------
let BOB=null;
function bobMesh(){const g=new THREE.Group();g.add(mbox(0.16,0.1,0.16,0xe0342c,0,0.09,0));g.add(mbox(0.16,0.08,0.16,0xf4f4f4,0,0,0));g.add(mbox(0.03,0.1,0.03,0x2a2a2a,0,0.18,0));return g;}
const lineMat=new THREE.LineBasicMaterial({color:0x1c1c20,transparent:true,opacity:0.75});
function addLine(g){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(27),3));const l=new THREE.Line(geo,lineMat);l.frustumCulled=false;g.add(l);return l;}
function bobLine(l,x,y,z){ // from the bobber to the tip of the rod, sagging a little
  const a=l.geometry.attributes.position;
  for(let i=0;i<9;i++){const t=i/8,s=Math.sin(t*Math.PI)*Math.min(0.9,Math.hypot(x,z)*0.06);a.setXYZ(i,x*t,0.2+(y-0.2)*t-s,z*t);}
  a.needsUpdate=true;
}
function dropBob(){if(BOB){dropTree(BOB.group);BOB=null;}}
function useRod(){
  if(BOB){reelIn();return;}
  const cp=Math.cos(pitch),g=new THREE.Group();g.add(bobMesh());scene.add(g);
  BOB={x:P.x-Math.sin(yaw)*0.5,y:P.y+P.eye,z:P.z-Math.cos(yaw)*0.5,vx:-Math.sin(yaw)*cp*13,vy:Math.sin(pitch)*13+4,vz:-Math.cos(yaw)*cp*13,w:0.08,h:0.16,wet:false,t:0,bite:0,bob:0,group:g,line:addLine(g)};
  SND.noise({f:1100,q:1.2,dur:0.25,vol:0.2,sweep:1.7});swing();
}
const FISHING=[[FISH,62],[SALMON,24]],JUNK=[[STRING,10],[STICK,8],[BONE,8],[LEATHER,8],[ROTTEN,8],[INK,6],[TALLGRASS,5]],PRIZE=[BOW,FROD,SADDLE,EMERALD,GEM,TOOL0+14,MAPI,ROCKET];
function reelIn(){
  const b=BOB;swing();SND.noise({f:1500,q:1.5,dur:0.2,vol:0.16,sweep:0.6});
  if(b.bite>0){
    const r=Math.random(),pick=l=>{let q=Math.random()*l.reduce((a,o)=>a+o[1],0),i=0;while((q-=l[i][1])>0)i++;return l[i][0];};
    let t=r<0.82?pick(FISHING):r<0.92?pick(JUNK):PRIZE[(Math.random()*PRIZE.length)|0],e=0,d=0,n=t===EMERALD||t===ROCKET?1+(Math.random()*4|0):1;
    if(r>=0.92&&enchSet(t))e=rollEnch(t,18,Math.random);
    if(wearMax(t))d=(Math.random()*wearMax(t)*0.5)|0;
    const dx=P.x-b.x,dy=P.y+1-b.y,dz=P.z-b.z,h=Math.hypot(dx,dz)||1;
    if(survival){spawnDrop(b.x,b.y+0.4,b.z,t,dx*1.25,dz*1.25,n,d,0.35,5+Math.max(0,dy)*1.6+h*0.45,e);spawnXp(P.x,P.y+0.6,P.z,1+(Math.random()*6|0));}
    if(r<0.82)goalDone('fish');else if(r>=0.92)toast('Treasure!');
    wearHeld(1);
  }else if(b.onGround)wearHeld(1);
  dropBob();
}
function updateBob(dt){
  const b=BOB;if(!b)return;
  if(dead||heldT()!==FROD||Math.hypot(b.x-P.x,b.y-P.y,b.z-P.z)>32||b.y<-10){dropBob();return;}
  const s=waterSurfY(b.x,b.y+0.3,b.z);
  if(s!==null&&b.y<s+0.05){
    if(!b.wet){b.wet=true;b.t=5+Math.random()*16-(raining&&DIM===0?3:0);b.vx*=0.2;b.vz*=0.2;b.vy*=0.3;SND.noise({f:1300,q:0.8,dur:0.18,vol:0.2,type:'lowpass'});blockParticles(b.x-0.5,s-0.6,b.z-0.5,WATER);}
    b.bob+=dt;
    if(b.bite>0){b.bite-=dt;if(b.bite<=0)b.t=4+Math.random()*12;}
    else{
      const o=b.t;b.t-=dt;
      if(b.t<2.2&&b.t>0&&Math.floor(o*5)!==Math.floor(b.t*5)){const a=b.bob*0.7+1;blockParticles(b.x+Math.cos(a)*b.t*1.6-0.5,s-0.7,b.z+Math.sin(a)*b.t*1.6-0.5,WATER);} // something swims up
      if(b.t<=0){b.bite=1.3;b.vy=-3.4;SND.noise({f:900,q:0.7,dur:0.3,vol:0.42,type:'lowpass',sweep:0.4});SND.tone({f:260,dur:0.1,vol:0.16,type:'sine',slide:0.5});for(let i=0;i<2;i++)blockParticles(b.x-0.5,s-0.6,b.z-0.5,WATER);}
    }
    b.vy+=(s-(b.bite>0?0.35:0.06)+Math.sin(b.bob*2.4)*0.03-b.y)*40*dt;b.vy*=Math.exp(-7*dt);
    const cv=currentAt(Math.floor(b.x),Math.floor(b.y),Math.floor(b.z)),f=Math.exp(-3*dt);b.vx*=f;b.vz*=f;if(cv){b.vx+=cv[0]*3*dt;b.vz+=cv[1]*3*dt;}
  }else{b.wet=false;b.bite=0;b.vy-=18*dt;if(b.onGround){b.vx=b.vz=0;}}
  moveEnt(b,dt);
  b.group.position.set(b.x,b.y,b.z);
  const cp=Math.cos(yaw),sp=Math.sin(yaw),k=third===0?0.55:0.35;
  bobLine(b.line,P.x+cp*k-sp*0.9-b.x,P.y+(third===0?P.eye+0.12:P.eye)-(P.low||0)-b.y,P.z-sp*k-cp*0.9-b.z);
}

// --- item drops: broken blocks pop out as collectible mini-blocks ----------------
const DROPS=[];
function spawnDrop(x,y,z,t,vx,vz,n=1,d=0,wait=0.45,vy=3.4,e=0){
  if(DROPS.length>140)killDrop(0);
  const mesh=new THREE.Mesh(buildBlockGeo(t),entMat);
  mesh.scale.setScalar(FLAT(t)?0.42:0.26);
  scene.add(mesh);
  DROPS.push({x:x,y:y,z:z,
    vx:vx!==undefined?vx:(Math.random()-0.5)*2.2,
    vy:vy,
    vz:vz!==undefined?vz:(Math.random()-0.5)*2.2,
    w:0.12,h:0.24,t:t,n:n,d:d,e:e,dim:DIM,life:300,age:Math.random()*6,pkT:wait,
    onGround:false,hitWall:false,mesh:mesh});
}
function killDrop(i){
  const d=DROPS[i];
  scene.remove(d.mesh);d.mesh.geometry.dispose();
  DROPS.splice(i,1);
}
function pickSound(){SND.tone({f:760+Math.random()*80,dur:0.05,vol:0.12,type:'triangle',slide:1.3});}
function updateDrops(dt){
  for(let i=DROPS.length-1;i>=0;i--){
    const d=DROPS[i];
    d.life-=dt;d.age+=dt;d.pkT-=dt;
    d.mesh.visible=d.dim===DIM;
    if(d.dim!==DIM){if(d.life<=0)killDrop(i);continue;}
    if(d.life<=0||d.y<-20){killDrop(i);continue;}
    const fb=getBlock(Math.floor(d.x),Math.floor(d.y+0.1),Math.floor(d.z));
    if(isLavaAny(fb)&&isNeth(d.t)){d.vy=1.2;d.vx*=0.9;d.vz*=0.9;}
    else if(isLavaAny(fb)){SND.noise({f:2500,q:0.6,dur:0.25,vol:0.12,type:'highpass'});killDrop(i);continue;}
    if(d.reel>0&&!dead){d.reel-=dt;d.pkT=0;const a=P.x-d.x,b=P.y+0.8-d.y,c=P.z-d.z,l=Math.hypot(a,b,c)||1;if(l<1.5||l>45)d.reel=0;d.vx=a/l*11;d.vy=b/l*11;d.vz=c/l*11;}
    else if(isFluid(fb)){
      d.vy+=(1.6-d.vy)*Math.min(1,dt*3);
      const fv=currentAt(Math.floor(d.x),Math.floor(d.y+0.1),Math.floor(d.z));
      if(fv){d.vx+=fv[0]*12*dt;d.vz+=fv[1]*12*dt;}
    }
    else{d.vy-=22*dt;if(d.vy<-38)d.vy=-38;}
    moveEnt(d,dt);
    if(d.onGround){const fr=Math.exp(-8*dt);d.vx*=fr;d.vz*=fr;if((d.hop=(d.hop||0)-dt)<=0){d.hop=0.3;if(dropIntoHopper(d)){killDrop(i);continue;}}}
    if(survival&&!dead&&d.pkT<=0){
      const dx=P.x-d.x,dy=(P.y+0.8)-d.y,dz=P.z-d.z;
      const dist=Math.hypot(dx,dy,dz);
      if(dist<2.2&&room(d.t)>0){
        const pull=Math.min(1,dt*8);
        d.x+=dx*pull;d.y+=dy*pull;d.z+=dz*pull;
        if(dist<0.85){
          const left=give(d.t,d.n,d.d,SL,d.e);pickSound();
          if(left<=0){killDrop(i);continue;}
          d.n=left;d.pkT=2;
        }
      }
    }
    d.mesh.position.set(d.x,d.y+0.16+Math.sin(d.age*2.6)*0.045,d.z);
    d.mesh.rotation.y=d.age*1.8;
  }
}

// --- kayak simulation ------------------------------------------------------------
function updateKayaks(dt){
  for(let i=KAYAKS.length-1;i>=0;i--){
    const k=KAYAKS[i];
    k.group.visible=k.dim===DIM;
    if(k.dim!==DIM||(!k.rider&&!near(k.x,k.z,120)))continue;
    k.bobT+=dt;
    let f=0,t=0;
    if(k.rider&&playing&&!mapOpen&&!cmdOpen&&!invOpen){
      f=Math.max(-1,Math.min(1,(keys.KeyW?1:0)-(keys.KeyS?1:0)-joyY));t=Math.max(-1,Math.min(1,(keys.KeyA?1:0)-(keys.KeyD?1:0)-joyX));
      if(Math.abs(f)<0.15)f=0;if(Math.abs(t)<0.15)t=0;
    }
    // buoyancy or free fall (waterfall rides!)
    const ws=waterSurfY(k.x,k.y+0.4,k.z),inW=ws!==null&&k.y<ws+0.35;
    const under=inW?0:k.onGround?getBlock(Math.floor(k.x),Math.floor(k.y-0.2),Math.floor(k.z)):AIR,ice=under===ICE;
    // on water it glides, on land it hardly moves, on ice it flies
    const drag=inW?2.1:ice?0.4:k.onGround?9:0.2,push=inW||ice?16.8:k.onGround?18:0;
    const fx=-Math.sin(k.yaw),fz=-Math.cos(k.yaw),a=(f>0?f*push:f*push*0.22)+(f===0&&t?push*0.08:0);
    k.vx+=fx*a*dt;k.vz+=fz*a*dt;k.yawV+=t*(inW||ice?6.6:k.onGround?3.6:0)*dt;
    if(inW){
      const ty=ws-0.14,wasFalling=k.vy<-7;
      k.vy+=(ty-k.y)*14*dt*(ty>k.y?1.8:1);
      k.vy*=Math.exp(-6*dt);
      if(wasFalling&&Math.abs(k.y-ty)<0.8){        // splashdown
        SND.noise({f:800,q:0.4,dur:0.5,vol:0.4,type:'lowpass'});
        for(let s2=0;s2<3;s2++)blockParticles(Math.floor(k.x),Math.floor(k.y),Math.floor(k.z),WATER);
      }
      // the river current carries the boat
      const cv=currentAt(Math.floor(k.x),Math.floor(k.y),Math.floor(k.z))
             ||currentAt(Math.floor(k.x),Math.floor(k.y-1),Math.floor(k.z));
      if(cv){k.vx+=cv[0]*6*dt;k.vz+=cv[1]*6*dt;}
    }else{k.vy-=24*dt;if(k.vy<-40)k.vy=-40;}
    const fr=Math.exp(-drag*dt);k.vx*=fr;k.vz*=fr;k.yawV*=Math.exp(-2.4*dt);
    if(!k.rider&&!inW&&k.onGround)k.yawV*=fr;
    const sp=Math.hypot(k.vx,k.vz),cap=ice?18:12;
    if(sp>cap){k.vx*=cap/sp;k.vz*=cap/sp;}
    if(!k.rider)for(const e of [P,...visiblePlayers()]){ // walking or swimming against it pushes it
      if(e===P&&(dead||riding||mount||pass||P.fly))continue;
      const dx=k.x-e.x,dz=k.z-e.z,d=Math.hypot(dx,dz);if(d<0.95&&d>0.01&&e.y<k.y+0.4&&e.y+PH>k.y&&!e.sit){k.vx+=dx/d*7*dt;k.vz+=dz/d*7*dt;}
    }
    for(const [a,b] of [[0.8,0],[-0.8,0],[0,0.8],[0,-0.8]]){const x=Math.floor(k.x+a),z=Math.floor(k.z+b);for(const y of [Math.floor(k.y),Math.floor(k.y+0.6)])if(getBlock(x,y,z)===LILY)popBlock(x,y,z,LILY);} // boats push through
    moveEnt(k,dt);
    if(k.hitWall&&sp>5&&!(k.bump>0)){k.bump=0.6;SND.noise({f:380,q:0.8,dur:0.12,vol:0.3,type:'lowpass'});}k.bump-=dt;
    const turn=k.yawV*dt;k.yaw+=turn;
    if(k.y<-20){killKayak(i);continue;}
    // the oars: both pull forward or back, one of them turns the boat
    const L=f!==0||t<0,R=f!==0||t>0,g=k.group,old=k.row[0]+k.row[1];
    boatLook(k,dt*(f<0?-0.8:1),L,R);k.oar=(L?2:0)|(R?4:0);
    if((L||R)&&inW&&Math.floor(old/6.283)!==Math.floor((k.row[0]+k.row[1])/6.283)){
      SND.noise({f:1100+Math.random()*500,q:0.5,dur:0.22,vol:0.17,type:'lowpass'});
      const q=L&&R?(k.side=-(k.side||1)):L?-1:1;blockParticles(Math.floor(k.x+fz*-q*1.3),Math.floor(k.y),Math.floor(k.z+fx*q*1.3),WATER);
    }
    g.position.set(k.x,k.y+(inW?Math.sin(k.bobT*1.7)*0.02:0),k.z);
    g.rotation.order='YXZ';g.rotation.y=k.yaw;
    g.rotation.z=inW?Math.sin(k.bobT*1.3)*0.02+k.yawV*0.02:0;
    g.rotation.x+=((inW?Math.sin(k.bobT*1.1)*0.014:0)+Math.max(-0.5,Math.min(0.5,k.onGround?0:k.vy*0.045))-g.rotation.x)*Math.min(1,dt*10);
    if(k.rider){
      if(dead){dismountKayak();continue;}
      rideTick(dt);turnHead(k.yaw,turn);
      k.trip+=sp*dt;
      k.sy=k.sy===undefined?k.y:k.sy+(k.y-k.sy)*Math.min(1,dt*12);
      k.seat=(k.seat||0)+((inRear(k)?0.2:-0.12)-(k.seat||0))*Math.min(1,dt*6);
      [P.x,,P.z]=benchAt(k,k.yaw,k.seat);P.y=k.sy-0.32;
      P.vx=P.vy=P.vz=0;P.onGround=true;
      camera.position.set(P.x,P.y+P.eye,P.z);camera.rotation.set(pitch,yaw,0);lookBack();
      curFov+=(72+Math.max(0,sp-6)*0.8-curFov)*Math.min(1,dt*4);setFov();
      if(keys.KeyC||keys.ShiftLeft||keys.ShiftRight){keys={};dismountKayak();}
    }
  }
}

// --- thrown Eyes of Ender: they lead the way to the stronghold ------------------
const EYES_FLY=[];
function throwEye(){
  const sh=nearestStronghold(P.x,P.z);
  const dx=sh.x+0.5-P.x,dz=sh.z+0.5-P.z;
  const hd=Math.hypot(dx,dz)||1;
  const ux=dx/hd,uz=dz/hd;
  const mesh=new THREE.Mesh(buildBlockGeo(EYEI),entMat);
  mesh.scale.setScalar(0.32);
  scene.add(mesh);
  EYES_FLY.push({x:P.x+ux*0.5,y:P.y+P.eye-0.1,z:P.z+uz*0.5,y0:P.y+P.eye-0.1,
    ux:ux,uz:uz,hd:hd,sh:sh,t:0,st:'fly',trail:0,vy:0,shatter:false,mesh:mesh});
  SND.tone({f:520,dur:0.4,vol:0.2,type:'triangle',slide:1.8,filter:2200});
}
function killEye(i){
  const e=EYES_FLY[i];
  scene.remove(e.mesh);e.mesh.geometry.dispose();
  EYES_FLY.splice(i,1);
}
function updateEyes(dt){
  for(let i=EYES_FLY.length-1;i>=0;i--){
    const e=EYES_FLY[i];
    e.t+=dt;e.trail-=dt;
    if(e.trail<=0){e.trail=0.13;blockParticles(Math.floor(e.x),Math.floor(e.y),Math.floor(e.z),ENDFRAMEEYE);}
    if(e.st==='fly'){
      const near=e.hd<22;
      const sp=near?4:6.5;
      e.x+=e.ux*sp*dt;e.z+=e.uz*sp*dt;
      const ty=e.y0+2.6*Math.min(1,e.t/1.1);
      e.y+=(ty-e.y)*Math.min(1,dt*4);
      if(near){
        const ddx=e.sh.x+0.5-e.x,ddz=e.sh.z+0.5-e.z;
        if(ddx*e.ux+ddz*e.uz<=0.4)e.st='dive';
      }else if(e.t>2.4){
        e.st='drop';e.shatter=Math.random()<0.25;
      }
    }else if(e.st==='dive'){
      e.y-=7*dt;
      e.x+=(e.sh.x+0.5-e.x)*Math.min(1,dt*3);
      e.z+=(e.sh.z+0.5-e.z)*Math.min(1,dt*3);
      const gb=getBlock(Math.floor(e.x),Math.floor(e.y-0.25),Math.floor(e.z));
      if(isSolid(gb)||e.y<=e.sh.y+4){
        for(let k2=0;k2<3;k2++)blockParticles(Math.floor(e.x),Math.floor(e.y)+k2,Math.floor(e.z),ENDFRAMEEYE);
        SND.tone({f:980,dur:0.35,vol:0.25,type:'triangle',slide:0.4});
        toast('The eye plunges into the earth \u2014 dig here!');
        killEye(i);continue;
      }
    }else{ // drop
      e.vy-=18*dt;
      e.y+=e.vy*dt;
      const gb=getBlock(Math.floor(e.x),Math.floor(e.y-0.2),Math.floor(e.z));
      if(isSolid(gb)||e.y<-16){
        if(e.shatter){
          blockParticles(Math.floor(e.x),Math.floor(e.y),Math.floor(e.z),GLASS);
          SND.noise({f:2400,q:1,dur:0.18,vol:0.25});
          toast('The eye shatters!');
        }else{
          blockParticles(Math.floor(e.x),Math.floor(e.y),Math.floor(e.z),ENDFRAMEEYE);
          if(survival)spawnDrop(e.x,e.y+0.4,e.z,EYEI,0,0);
        }
        killEye(i);continue;
      }
    }
    e.mesh.position.set(e.x,e.y,e.z);
    e.mesh.rotation.y+=dt*3;
  }
}

const facing=()=>{const x=-Math.sin(yaw),z=-Math.cos(yaw);return Math.abs(x)>Math.abs(z)?(x>0?1:3):(z>0?2:0);};
const sneaking=()=>!!keys.KeyC&&!P.fly;
const popBlock=(x,y,z,t)=>{ // something lost its support
  if(t===SCAF){ // the whole tower at once
    let n=0;while(getBlock(x,y+n,z)===SCAF){quietSet(x,y+n,z,AIR);if(n<8)blockParticles(x,y+n,z,t);n++;}
    if(survival)for(let k=n;k>0;k-=64)spawnDrop(x+0.5,y+0.4,z+0.5,SCAF,undefined,undefined,Math.min(64,k));
    dropLoose(x,y+n-1,z);return;
  }
  if(isSign(t))clearSign(x,y,z);if(isFrame(t)||isPaint(t)||isStand(t)||isBann(t)||isLect(t))spillBox(x,y,z,t);
  setBlockLive(x,y,z,isWet(t)?WATER:AIR);blockParticles(x,y,z,t);
  if(survival)for(const [i,n] of dropsFor(t,0))spawnDrop(x+0.5,y+0.4,z+0.5,i,undefined,undefined,n);
  dropLoose(x,y,z); // and what hung on that
};
function breakBlock(h){
  if(!isWool(h.b))vibe(h.x+0.5,h.y+0.5,h.z+0.5);
  const b=h.b,it=heldT(),en=heldE();
  if(isBed(b)){
    setBlockLive(h.x,h.y,h.z,AIR);
    for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){
      const bx=h.x+d[0],bz=h.z+d[1],nb=getBlock(bx,h.y,bz);
      if(nb===BEDF||nb===BEDH){setBlockLive(bx,h.y,bz,AIR);blockParticles(bx,h.y,bz,BED);break;}
    }
  }else if(isDoor(b)){
    const o=h.y+(doorTop(b)?-1:1);
    setBlockLive(h.x,h.y,h.z,AIR);
    if(isDoor(getBlock(h.x,o,h.z)))setBlockLive(h.x,o,h.z,AIR);
  }else{
    spillBox(h.x,h.y,h.z,b);
    setBlockLive(h.x,h.y,h.z,isWet(b)?WATER:AIR);
    if(isPiston(b)&&(b-PISTON)&1){const o=F6[((b-PISTON)%12)>>1];if(getBlock(h.x+o[0],h.y+o[1],h.z+o[2])===PHEAD+(((b-PISTON)%12)>>1))setBlockLive(h.x+o[0],h.y+o[1],h.z+o[2],AIR);}
    if(b>=PHEAD&&b<PHEAD+6){const o=F6[b-PHEAD],x=h.x-o[0],y=h.y-o[1],z=h.z-o[2],q=getBlock(x,y,z);if(isPiston(q)&&(q-PISTON)&1){setBlockLive(x,y,z,AIR);if(survival)spawnDrop(x+0.5,y+0.4,z+0.5,q>=SPISTON?SPISTON+8:PISTON+8);}}
  }
  blockSound(b,'break');
  blockParticles(h.x,h.y,h.z,b);
  if(survival){
    if(ORE_XP[b]&&canHarvest(b,it)&&!elv(en,3))spawnXp(h.x+0.5,h.y+0.4,h.z+0.5,ORE_XP[b][0]+(Math.random()*(ORE_XP[b][1]-ORE_XP[b][0]+1)|0));
    for(const [i,n] of dropsFor(b,it,en))spawnDrop(h.x+0.5,h.y+0.35,h.z+0.5,i,undefined,undefined,n);
    const k=TOOL[it];
    if((k||it===SHEARS)&&hardness(b,h.y,0)>0.05)wearHeld(k&&k.k===3?2:1);
    tire(0.005);
  }
  if(b===GNORE||b===GOLDBLK)touchGold(h.x,h.z);
  const ab=getBlock(h.x,h.y+1,h.z);
  {const dn=getBlock(h.x,h.y-1,h.z);if(rests(dn)===6)popBlock(h.x,h.y-1,h.z,dn);}
  if(rests(ab)===4)popBlock(h.x,h.y+1,h.z,ab);
  else if(isDoor(ab)&&!isDoor(b)){ // a door falls off whatever tool was used
    setBlockLive(h.x,h.y+1,h.z,AIR);
    if(doorTop(getBlock(h.x,h.y+2,h.z)))setBlockLive(h.x,h.y+2,h.z,AIR);
    if(survival)spawnDrop(h.x+0.5,h.y+1.35,h.z+0.5,ab>=IDOORB?IDOORI:DOORI);
  }
  for(let d=0;d<4;d++){ // ladders and torches that hung on this block
    const x=h.x-HD[d][0],z=h.z-HD[d][1],q=getBlock(x,h.y,z);
    if(rests(q)===d)popBlock(x,h.y,z,q);
  }
  if(isSign(b))clearSign(h.x,h.y,h.z);
  signsFall(h.x,h.y,h.z);vineFall(h.x,h.y,h.z);
  checkFalling(h.x,h.y+1,h.z);
  if(isTrunk(b))leavesFall(h.x,h.y,h.z);
}
// ---- a felled tree loses its leaves ----
const DECAY=[];
function leavesFall(x0,y0,z0){
  const R=5,leaf=isLeafB,log=isTrunk,key=(x,y,z)=>(x-x0+16)+(y-y0+16)*64+(z-z0+16)*4096;
  const spread=(q,far)=>{const seen=new Map();
  for(let i=0;i<q.length;i++){
    const [x,y,z,n]=q[i];
    if(n>=far)continue;
    for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
      const a=x+d[0],b=y+d[1],c=z+d[2],k=key(a,b,c);
      if(seen.has(k)||Math.max(Math.abs(a-x0),Math.abs(b-y0),Math.abs(c-z0))>R+4||!leaf(getBlock(a,b,c)))continue;
      seen.set(k,1);q.push([a,b,c,n+1]);
    }
  }
  return seen;};
  const logs=[];
  for(let x=-R-4;x<=R+4;x++)for(let y=-R-4;y<=R+4;y++)for(let z=-R-4;z<=R+4;z++)if(log(getBlock(x0+x,y0+y,z0+z)))logs.push([x0+x,y0+y,z0+z,0]);
  const alive=spread(logs,4),mine=spread([[x0,y0,z0,0]],6); // four steps from a log is alive; what hung on this log
  for(let x=x0-R;x<=x0+R;x++)for(let y=y0-R;y<=y0+R+2;y++)for(let z=z0-R;z<=z0+R;z++){
    if(!leaf(getBlock(x,y,z))||alive.has(key(x,y,z)))continue;
    const e=NET.chunk(DIM,x>>4,z>>4);
    if(e&&e.has((x&15)+(z&15)*16+y*256)&&!mine.has(key(x,y,z)))continue; // a hedge somebody built stays
    if(!DECAY.some(d=>d.x===x&&d.y===y&&d.z===z))DECAY.push({x,y,z,t:1+Math.random()*13,dim:DIM});
  }
}
function updateDecay(dt){
  for(let i=DECAY.length-1;i>=0;i--){
    const d=DECAY[i];
    if((d.t-=dt)>0)continue;
    DECAY.splice(i,1);
    if(d.dim!==DIM)continue;
    const b=getBlock(d.x,d.y,d.z);
    if(!isLeafB(b))continue;
    quietSet(d.x,d.y,d.z,AIR);dropLoose(d.x,d.y,d.z);
    if(near(d.x,d.z,20))blockParticles(d.x,d.y,d.z,b);
    if(survival)for(const [t,n] of dropsFor(b,0))spawnDrop(d.x+0.5,d.y+0.3,d.z+0.5,t,undefined,undefined,n);
  }
}
function quietSet(x,y,z,t){ // like setBlockLive, but the picture follows within a few frames: cheap for many blocks
  const c=setBlockData(x,y,z,t);
  if(!c)return;
  const lx=x&15,lz=z&15;
  queueFluidAround(x,y,z);
  rsTouch(x,y,z);
  for(let ax=-1;ax<=1;ax++)for(let az=-1;az<=1;az++)
    if((ax===0||lx===(ax<0?0:15))&&(az===0||lz===(az<0?0:15)))markDirty(c.cx+ax,c.cz+az);
}

function aimSpecial(){
  if(batBall())return true;
  const cp=Math.cos(pitch);
  const dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp;
  const ox=P.x,oy=P.y+P.eye,oz=P.z;
  for(const c of CRYSTALS){
    const t=rayBox(ox,oy,oz,dx,dy,dz,c.x-0.7,c.y-0.7,c.z-0.7,c.x+0.7,c.y+0.7,c.z+0.7);
    if(t!==null&&t<6){destroyCrystal(c);return true;}
  }
  if(DRAGON&&DRAGON.phase!=='dying'){
    const D=DRAGON;
    const t=rayBox(ox,oy,oz,dx,dy,dz,D.x-1.8,D.y-1,D.z-2.4,D.x+1.8,D.y+1.4,D.z+2.4);
    if(t!==null&&t<5.5){damageDragon(Math.max(3,strike()));return true;}
  }
  return false;
}
function strike(){ // damage of one hit with the held item
  if(heldT()===MACE&&!P.onGround&&P.vy<-8.4&&!inWater&&!P.fly&&!P.glide){ // falling on somebody: the higher, the harder, and the landing is soft
    const f=P.vy*P.vy/48,x=P.x,z=P.z;P.vy=4;P.wind=P.y;tire(0.1);goalDone('mace');
    SND.noise({f:130,q:0.6,dur:0.5,vol:0.6,type:'lowpass'});SND.tone({f:70,dur:0.35,vol:0.5,slide:0.5});shakeT=Math.max(shakeT,Math.min(0.7,0.15+f*0.03));blockParticles(Math.floor(x),Math.floor(P.y-0.5),Math.floor(z),SBAS);
    for(const m of MOBS)if(!m.dead&&!m.ridden&&!HEAVY.has(m.kind)&&!isPet(m)&&Math.hypot(m.x-x,m.y-P.y,m.z-z)<3.5){const l=Math.hypot(m.x-x,m.z-z)||1;m.vx+=(m.x-x)/l*7;m.vz+=(m.z-z)/l*7;m.vy=Math.max(m.vy,5);}
    return Math.round(8+Math.min(3,f)*4+Math.max(0,Math.min(5,f-3))*2+Math.max(0,f-8)+3*fxL(5));
  }
  const k=TOOL[heldT()],tri=heldT()===TRIDENT&&!triOut();let d=(k?k.dmg+1:tri?9:heldT()===MACE?7:1)+3*fxL(5);
  if(!P.onGround&&P.vy<-1&&!inWater&&!P.fly){d=Math.ceil(d*1.5);SND.noise({f:2600,q:1,dur:0.08,vol:0.2});}
  if(!survival)d=Math.max(d,4);
  if(k)wearHeld(k.k===3?1:2);else if(tri)wearHeld();
  tire(0.1);
  return d;
}
const refuse=()=>SND.tone({f:200,dur:0.06,vol:0.12,type:'square'});
function scrape(h){ // an axe takes the wax or the green off copper
  const t=h.b;if(!isCop(t)||t===COPB||!TOOL[heldT()]||TOOL[heldT()].k!==1)return false;
  setBlockLive(h.x,h.y,h.z,t>=COPB+4?t-4:t-1);blockParticles(h.x,h.y,h.z,COPB+2);blockSound(COPB,'place');wearHeld();swing();goalDone('scrape');return true;
}
function interact(){ // right click on something that reacts by itself; true if it did
  if(!riding&&!mount&&!pass){
    const am=aimTargets().mob;
    if(am&&useMob(am))return true;
    const tk=kayakAtRay();
    if(tk){if(tk.ghost&&tk.kind==='kayak'&&tk.ex&1&&boardBoat(tk))return true;takeVeh(tk,true);return true;}
  }
  const h=rayFromCamera();
  if(!h)return false;
  if(h.b===ENDFRAME&&heldT()===EYEI){
    useHeld();
    setBlockLive(h.x,h.y,h.z,ENDFRAMEEYE);
    SND.tone({f:900,dur:0.12,vol:0.2,type:'triangle',slide:1.3});
    const r=tryActivateEndPortal(h.x,h.y,h.z);
    if(r){
      portalOpened=true;
      rebuildRange(r.x-2,r.x+2,r.z-2,r.z+2);
      toast('The End portal opens!');
      SND.tone({f:200,dur:1.2,vol:0.35,type:'sawtooth',slide:3,filter:1200});
    }
    return true;
  }
  if(scrape(h))return true;
  if(sneaking())return false; // sneak to build against a chest or door
  if(isBed(h.b)){trySleep(h);return true;}
  if(h.b===CRAFT){openInventory('craft',{x:h.x,y:h.y,z:h.z});return true;}
  if(isChest(h.b)&&DIM===0){const l=LOOT_AT.get(h.x+','+h.y+','+h.z);if(l&&EXTRA[l[0]])goalDone(l[0]);
    if(l&&(l[0]==='wreck'||l[0]==='supply'))goalDone('wreck');}
  if(isChest(h.b)||h.b===SHBOX||h.b===ECHEST)touchGold(h.x,h.z);
  if(isChest(h.b)){openInventory('chest',{x:h.x,y:h.y,z:h.z});return true;}
  if(h.b===SHBOX){if(boxId(h))openInventory('chest',{x:h.x,y:h.y,z:h.z,shb:true,title:'SHULKER BOX'});return true;}
  if(h.b===ECHEST){openInventory('chest',{x:h.x,y:h.y,z:h.z,ender:true,title:'ENDER CHEST'});return true;}
  if(isHopper(h.b)||isDisp(h.b)){openInventory('chest',{x:h.x,y:h.y,z:h.z,n:boxSlots(h.b),title:NAMES[h.b].toUpperCase()});return true;}
  if(h.b===NOTE){const p=(cget(h.x,h.y,h.z,21)+1)%25;cput(h.x,h.y,h.z,21,p);playNote(h.x,h.y,h.z);PX.text(nameEl,PX.c.note+' '+NOTEN[p%12]+' ('+p+')');nameEl.style.opacity=1;clearTimeout(nameTimer);nameTimer=setTimeout(()=>nameEl.style.opacity=0,850);swing();return true;}
  if(isFurn(h.b)){openInventory('furn',{x:h.x,y:h.y,z:h.z});return true;}
  if(h.b===ENCHT){openInventory('ench',{x:h.x,y:h.y,z:h.z});return true;}
  if(h.b===BREW){openInventory('brew',{x:h.x,y:h.y,z:h.z});return true;}
  if(h.b===ANVIL){openInventory('anvil',{x:h.x,y:h.y,z:h.z});return true;}
  if(isPaint(h.b)){const n=cget(h.x,h.y,h.z,25);let p=n;for(let i=1;i<=PICS.length;i++){p=(n+i)%PICS.length;if(paintFits(h.x,h.y,h.z,h.b-PAINT,p))break;}cput(h.x,h.y,h.z,25,p);signT=0;SND.noise({f:1800,q:0.8,dur:0.12,vol:0.12});goalDone('paint');swing();return true;}
  if(h.b===FENCE&&tieRope(h.x,h.y,h.z)){swing();return true;}
  if(h.b===VAULT){openVault(h);return true;}
  if(isLect(h.b)){openBook(h.x,h.y,h.z);return true;}
  if(isBann(h.b)){ // a dye gives it a pattern, a click changes the pattern; the colour stays
    const it=heldT(),v=cget(h.x,h.y,h.z,25),pat=v>>3&7,dye=it===BONEMEAL?0:isDye(it)?it-DYE+1:-1;if(dye<0&&!pat)return false;
    if(dye>=0&&dye===v>>6&&pat){cput(h.x,h.y,h.z,25,v&7|(pat%7+1)<<3|dye<<6);}
    else if(dye>=0){if(pat)spawnDrop(h.x+0.5,h.y+0.4,h.z+0.5,v>>6?DYE+(v>>6)-1:BONEMEAL);cput(h.x,h.y,h.z,25,v&7|(pat||1)<<3|dye<<6);useHeld();goalDone('banner');}
    else cput(h.x,h.y,h.z,25,v&7|(pat%7+1)<<3|v>>6<<6);
    signT=0;blockSound(WOOLW,'place');swing();return true;
  }
  if(isStand(h.b)){ // armour goes to its place, anything else into its hand; break it to get the things back
    const s=SL[sel];if(!s)return true;const i=ARMR[s.t]&&ARMR[s.t].p<4?ARMR[s.t].p:4,c={x:h.x,y:h.y,z:h.z};if(boxGet(c,i)){refuse();return true;}
    const o=mk(s.t,1,s.d,s.e);boxSet(c,i,o);useHeld();if(s.t===SHBOX&&!survival)SL[sel]=mk(SHBOX);putBack(c,o,()=>{const n=boxGet(c,i);return !n||(n.t===o.t&&n.d===o.d&&n.e===o.e);});signT=0;blockSound(WOOLW,'place');if([0,1,2,3].every(k=>boxGet(c,k)))goalDone('stand');swing();return true;}
  if(isFrame(h.b)){const s=SL[sel];if(boxGet(h,0))cput(h.x,h.y,h.z,25,((cget(h.x,h.y,h.z,25)&7)+1)%8);else if(s){{const o=mk(s.t,1,s.d,s.e),c={x:h.x,y:h.y,z:h.z};boxSet(c,0,o);useHeld();if(s.t===SHBOX&&!survival)SL[sel]=mk(SHBOX);putBack(c,o,()=>{const n=boxGet(c,0);return !n||(n.t===o.t&&n.d===o.d&&n.e===o.e);});}goalDone('frame');}else return true;signT=0;blockSound(JUKE,'place');swing();return true;}
  if(h.b===JUKE){
    const s=SL[sel],on=cget(h.x,h.y,h.z,22);
    if(on)ejectDisc(h.x,h.y,h.z);
    else if(s&&isDisc(s.t)){const t=Math.floor(furnNow());cput(h.x,h.y,h.z,22,s.t-DISC+1);cput(h.x,h.y,h.z,23,t>>15);cput(h.x,h.y,h.z,24,t&32767);{const o=mk(s.t),c={x:h.x,y:h.y,z:h.z};putBack(c,o,()=>{const n=cget(c.x,c.y,c.z,22);return !n||n===o.t-DISC+1;});}PX.text(nameEl,PX.c.note+' '+NAMES[s.t].slice(13));nameEl.style.opacity=1;clearTimeout(nameTimer);nameTimer=setTimeout(()=>nameEl.style.opacity=0,2500);useHeld();goalDone('juke');}
    else return false;
    jukeT=0;swing();return true;
  }
  if(isSign(h.b)){openSign(h.x,h.y,h.z);return true;}
  if(isLever(h.b)){setBlockLive(h.x,h.y,h.z,LEVER+((h.b-LEVER)^1));RSE.sound('click',h.x,h.y,h.z);swing();goalDone('power');return true;}
  if(isButton(h.b)){
    if(!isOn(h.b)){setBlockLive(h.x,h.y,h.z,h.b+1);rsLater(h.x,h.y,h.z,1);watch(h.x,h.y,h.z,2);RSE.sound('click',h.x,h.y,h.z);}
    swing();return true;
  }
  if(isRep(h.b)){setBlockLive(h.x,h.y,h.z,REP+((h.b-REP)^2));RSE.sound('click',h.x,h.y,h.z);swing();return true;}
  if(h.b>=IDOORB&&h.b<IDOORT+8)return false; // iron doors only listen to redstone
  if(isTrap(h.b)||isGate(h.b)){
    let t=h.b^1;const f=(facing()+2)&3,i=h.b-GATE>>1;
    if(isGate(h.b)&&t&1&&(i&1)===(f&1))t=GATE+f*2+1; // swings away from you
    setBlockLive(h.x,h.y,h.z,t);RSE.sound('door',h.x,h.y,h.z);swing();return true;
  }
  if(h.b>=CANE&&kitchen(h))return true;
  if(h.b===BEACON){useBeacon(h);return true;}
  if(isDoor(h.b)){
    const lo=h.y-(h.b>=DOORT?1:0),v=((h.b-(h.b>=DOORT?DOORT:DOORB))^1);
    setBlockLive(h.x,lo,h.z,DOORB+v);setBlockLive(h.x,lo+1,h.z,DOORT+v);
    SND.tone({f:v&1?170:140,dur:0.09,vol:0.25,type:'square',filter:500,slide:1.3});SND.noise({f:700,q:0.8,dur:0.06,vol:0.2});
    swing();return true;
  }
  return false;
}
const COMPOST=t=>t===PIE||t===CAKE?1:[BREAD,COOKIE,POTATOB,HAY,WHEATI,CARROT,POTATO,APPLE,PUMPKIN,MELON,MUSHR,MUSHB,LILY,CWART,WWART,CFUNG,WFUNG,POPPY,DANDELION,BFLOWER].includes(t)||t===COBEAN?0.65:[JSAP,CHSAP,JLEAF,CHLEAF,PETAL,CANE,CACTUS,VINEI,MSLICE,WEEP,CROOT,WROOT].includes(t)?0.5:[SEEDS,MSEEDS,PSEEDS,BERRY,SAPLING,SAPLING2,LEAVES,SPRUCELEAVES,TALLGRASS,SEAG].includes(t)?0.3:0;
function compostAdd(x,y,z,t){ // true if the composter took it
  const b=getBlock(x,y,z),c=COMPOST(t);if(!isComp(b)||b>=COMP+8||!c)return false;
  const up=b===COMP||Math.random()<c;if(up)quietSet(x,y,z,b===COMP+6?COMP+8:b+1);
  const v=1/(1+Math.hypot(x-P.x,z-P.z)*0.12);SND.noise({p:[x,undefined,z],f:up?620:420,q:0.8,dur:0.12,vol:0.25*v});if(up)blockParticles(x,y+0.6,z,LEAVES);return true;
}
const COOKS=t=>SMELT[t]&&FOOD[SMELT[t]]; // what a campfire can cook
const calmed=(x,y,z)=>{for(let k=1;k<6;k++){const b=getBlock(x,y-k,z);if(b===CAMP)return true;if(isOpaque(b))return false;}return false;}; // smoke makes bees gentle
const sayName=s=>{nameEl.textContent=s;nameEl.style.opacity=1;clearTimeout(nameTimer);nameTimer=setTimeout(()=>nameEl.style.opacity=0,1200);};
function kitchen(h){ // a right click on one of the things of round eleven: true if it did something
  const {x,y,z,b}=h,it=heldT(),ding=(f=660)=>SND.tone({f,dur:0.12,vol:0.14,type:'triangle',slide:1.3});
  if(b>=BUSH+2&&b<BUSH+4){
    if(it===BONEMEAL&&b<BUSH+3)return false;
    setBlockLive(x,y,z,BUSH+1);spawnDrop(x+0.5,y+0.5,z+0.5,BERRY,undefined,undefined,b-BUSH-1+(Math.random()*2|0));blockSound(GRASS,'break');swing();return true;
  }
  if(isCake(b)){
    if(survival&&food>=20)return false;
    if(survival){food=Math.min(20,food+2);sat=Math.min(food,sat+0.4);updateHearts();}
    blockParticles(x,y,z,CAKE);setBlockLive(x,y,z,b===CAKE+6?AIR:b+1);SND.noise({f:900,q:1.2,dur:0.09,vol:0.24});swing();goalDone('cake');return true;
  }
  if(isComp(b)){
    if(b===COMP+8){setBlockLive(x,y,z,COMP);spawnDrop(x+0.5,y+1.05,z+0.5,BONEMEAL,0,0);ding();swing();goalDone('compost');return true;}
    if(!COMPOST(it))return false;
    if(compostAdd(x,y,z,it)){useHeld();swing();}return true;
  }
  if(b===CAMP){
    if(!COOKS(it))return false;
    const c={x,y,z},i=[0,1,2,3].find(i=>!boxGet(c,i));if(i===undefined)return true;
    const o=mk(it),t=Math.floor(furnNow());cput(x,y,z,30+i*2,t>>15);cput(x,y,z,31+i*2,t&32767);boxSet(c,i,o);useHeld();putBack(c,o,()=>{const n=boxGet(c,i);return !n||n.t===o.t;});
    SND.noise({f:2600,q:0.8,dur:0.3,vol:0.16,sweep:0.7});swing();return true;
  }
  if(isNest(b)){
    const full=(b>=BNESTF&&b<BHIVE)||b>=BHIVEF;if(!full||(it!==SHEARS&&it!==BOTTLE))return false;
    setBlockLive(x,y,z,b-4);cput(x,y,z,26,0);
    if(it===SHEARS){spawnDrop(x+0.5+h.nx*0.8,y+0.4,z+0.5+h.nz*0.8,HCOMB,undefined,undefined,3);wearHeld();SND.noise({f:3200,q:1.4,dur:0.09,vol:0.25});}else{swapHeld(HONEY);ding(420);}
    if(!calmed(x,y,z)){angerBees(x,y,z);NET.event({t:'bees',x,y,z});}
    goalDone('honey');swing();return true;
  }
  if(isFPot(b)){
    const i=it?POTPL.indexOf(it):-1;
    if(b===FPOT){if(i<1)return false;setBlockLive(x,y,z,FPOT+i);useHeld();}
    else{setBlockLive(x,y,z,FPOT);if(survival)giveOrDrop(POTPL[b-FPOT],1,0);}
    blockSound(GRASS,'place');swing();return true;
  }
  if(isCandle(b)){if(it!==CANDL||b===CANDL+3)return false;setBlockLive(x,y,z,b+1);useHeld();blockSound(CANDL,'place');swing();return true;}
  if(isCmp(b)){const q=b-CMPR,m=((q%6>>1)+1)%3;setBlockLive(x,y,z,CMPR+(q/6|0)*6+m*2+(q&1));cmpT=0;RSE.sound('click',x,y,z);sayName('Comparator: on when '+['there is anything inside','it is half full','it is full'][m]);swing();return true;}
  if(isDays(b)){setBlockLive(x,y,z,DAYS+((b-DAYS)^2));cmpT=0;RSE.sound('click',x,y,z);sayName('Daylight sensor: on '+((b-DAYS)&2?'by day':'at night'));swing();return true;}
  return false;
}
function fluidAhead(){ // first water or lava source along the view
  const cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp;
  for(let t=0.2;t<5;t+=0.1){
    const x=Math.floor(P.x+dx*t),y=Math.floor(P.y+P.eye+dy*t),z=Math.floor(P.z+dz*t),b=getBlock(x,y,z);
    if(isFluid(b))return {x,y,z,b};
    if(isSolid(b)&&b!==LILY)return null;
  }
  return null;
}
let windN=0;
function doPlace(first=true){
  const it=heldT(),h=rayFromCamera();
  if(!it)return;
  if(it===FROD||it===PEARL||it===ROCKET||it===MCART||it===EGG||it===WINDC){ // one per click
    if(!first)return;
    if(it===EGG){useHeld();throwPearl(true);swing();return;}
    if(it===WINDC){if(performance.now()-windN<450)return;windN=performance.now();useHeld();const cp=Math.cos(pitch);shootWind(P.x,P.y+P.eye-0.1,P.z,-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp,true);swing();goalDone('wind');return;}
    if(it===FROD)useRod();
    else if(it===PEARL){if(PROJ.some(p=>p.pearl&&!p.egg))return;useHeld();throwPearl();swing();}
    else if(it===ROCKET){
      if(P.glide){useHeld();P.boost=1.3;SND.noise({f:900,q:0.6,dur:1,vol:0.35,sweep:1.6});return;}
      const x=h?h.x+0.5+h.nx*0.8:P.x-Math.sin(yaw)*2,y=h?h.y+0.5+h.ny*0.8:P.y+1,z=h?h.z+0.5+h.nz*0.8:P.z-Math.cos(yaw)*2,c=(Math.random()*30)|0;
      useHeld();swing();firework(x,y,z,c);NET.event({t:'fw',x,y,z,c});
    }else{
      if(!h||!isRail(h.b)){toast('A minecart goes on rails');refuse();return;}
      useHeld();spawnCart(h.x+0.5,h.y,h.z+0.5,yaw);swing();SND.noise({f:700,q:1,dur:0.12,vol:0.25});
    }
    return;
  }
  if(UNKNOWN.has(it)){toast('Reload the page to use this');refuse();return;}
  if(it===DGHA){ // thirsty: put it on water and a little one wakes up
    if(!first)return;
    const w=fluidAhead();if(!w||!isWaterAny(w.b)){toast('It is dry. Put it on water');refuse();return;}
    useHeld();const m=spawnMob('hghast',w.x+0.5,w.y+1.2,w.z+0.5,0,true);m.keep=true;m.grow=240;hearts(m);goalDone('hghast');mobVoice('hghast',0.4,false,1.5,m);swing();return;
  }
  if(it===LILY){
    const w=fluidAhead();if(!w||!isSrc(w.b)||getBlock(w.x,w.y+1,w.z)!==AIR){refuse();return;}
    if(boxesHit(SHP[LILY],w.x,w.y+1,w.z,P.x,P.y,P.z,PW,P.h))return;
    setBlockLive(w.x,w.y+1,w.z,LILY);useHeld();blockSound(LILY,'place');swing();return;
  }
  if(it===KAYAKI){
    if(!first)return;
    const w=fluidAhead(),onW=w&&isWaterAny(w.b),x=onW?w.x+0.5:h?h.x+0.5+h.nx*(h.ny?0:1.1):0,z=onW?w.z+0.5:h?h.z+0.5+h.nz*(h.ny?0:1.1):0;
    const y=onW?(waterSurfY(x,w.y+0.5,z)||w.y+0.5)-0.14:h?h.y+(h.ny>0?1.01:0.01):0;
    if((!onW&&!h)||bodyHits(x,y+0.02,z,0.55,0.48)){refuse();return;}
    useHeld();spawnKayak(x,y,z,yaw);blockSound(PLANKS,'place');swing();return;
  }
  if(it===EYEI){
    if(DIM!==0){toast('The eye only seeks strongholds in the Overworld');return;}
    useHeld();throwEye();swing();return;
  }
  if(it===BOTTLE){
    const w=first&&fluidAhead();
    if(!w||!isWaterAny(w.b))return;
    swapHeld(POT);blockSound(WATER,'place');swing();return;
  }
  if(it===WARTI){
    if(!h||h.b!==SOUL||h.ny!==1||getBlock(h.x,h.y+1,h.z)!==AIR){toast('Nether wart grows on soul sand');refuse();return;}
    setBlockLive(h.x,h.y+1,h.z,WART);useHeld();blockSound(GRASS,'place');swing();return;
  }
  if(it===BUCKET){
    const w=fluidAhead();
    if(!w||(!isSrc(w.b)&&w.b!==LAVA))return;
    setBlockLive(w.x,w.y,w.z,AIR);if(getBlock(w.x,w.y+1,w.z)===LILY)popBlock(w.x,w.y+1,w.z,LILY);swapHeld(isSrc(w.b)?BUCKETW:BUCKETL);blockSound(w.b,'place');swing();return;
  }
  if(ARMR[it]){
    const p=ARMR[it].p,s=SL[sel];
    if(survival){SL[sel]=ARMOR[p];ARMOR[p]=s;armorChanged();invChanged();SND.noise({f:900,q:0.7,dur:0.12,vol:0.2});}
    return;
  }
  if(!h)return;
  if(it===FLINT){
    if(h.b===TNT){igniteTNT(h.x,h.y,h.z);wearHeld();swing();return;}
    if(h.b===OBSIDIAN){
      const cells=findPortalFrame(h.x,h.y,h.z);
      if(cells){lightPortal(cells);wearHeld();swing();return;}
    }
    SND.noise({f:2600,q:0.8,dur:0.08,vol:0.15});swing();
    return;
  }
  if(TOOL[it]&&TOOL[it].k===4){ // hoe
    if((h.b===GRASS||h.b===DIRT||h.b===DRYGRASS)&&h.ny>=0&&!isSolid(getBlock(h.x,h.y+1,h.z))){
      if(CROSS(getBlock(h.x,h.y+1,h.z)))popBlock(h.x,h.y+1,h.z,getBlock(h.x,h.y+1,h.z));
      setBlockLive(h.x,h.y,h.z,wetNear(h.x,h.y,h.z)?FARMW:FARM);
      blockSound(DIRT,'place');wearHeld();swing();
    }
    return;
  }
  if(it===BONEMEAL){
    if(feedPlant(h.x,h.y,h.z)){useHeld();swing();}
    return;
  }
  if(PLANTS[it]){plantHeld(h);return;}
  if(it===HCOMB&&h.b>=COPB&&h.b<COPB+4){setBlockLive(h.x,h.y,h.z,h.b+4);useHeld();blockSound(SLIMEB,'place');swing();return;}
  if(it===MAPI){toast(mapD?'Something is buried '+toward(mapD.x,mapD.z)+', at height '+mapD.y:'The map is blank here');swing();return;}
  if(isItem(it)&&it!==DOORI&&it!==IDOORI&&it!==REDST&&it!==BUCKETW&&it!==BUCKETL&&it!==COBEAN)return;
  if(h.nx===0&&h.ny===0&&h.nz===0)return;
  const dir=facing();
  const hitY=P.y+P.eye+Math.sin(pitch)*h.t,upper=h.ny===-1||(h.ny===0&&hitY-Math.floor(hitY)>0.5)?1:0; // clicked the top half of a side, or a ceiling
  if(SLI[it]){ // two slabs make a full block
    const m=SLI[it][0],own=SLI[h.b],q=own&&own[0]===m&&h.ny===(own[1]?-1:1)?[h.x,h.y,h.z]:[h.x+h.nx,h.y+h.ny,h.z+h.nz],o=SLI[getBlock(...q)];
    if(o&&o[0]===m){
      if(boxesHit(FULL,...q,P.x,P.y,P.z,PW,P.h))return;
      setBlockLive(...q,MATS[m]);useHeld();blockSound(MATS[m],'place');swing();return;
    }
  }
  if(it===SCAF&&h.b===SCAF){let t=h.y;while(t<WH-1&&getBlock(h.x,t+1,h.z)===SCAF)t++;if(t+1>=WH||t-h.y>24||getBlock(h.x,t+1,h.z)!==AIR){refuse();return;}setBlockLive(h.x,t+1,h.z,SCAF);useHeld();blockSound(BAPLK,'place');swing();goalDone('scaf');return;}
  const inPlace=h.b===TALLGRASS||isWet(h.b)&&!isWet(heldT()); // tall grass makes way
  const nx=inPlace?h.x:h.x+h.nx,ny=inPlace?h.y:h.y+h.ny,nz=inPlace?h.z:h.z+h.nz;
  if(ny<1||ny>=WH)return;
  const free=(x,y,z)=>{const c=getBlock(x,y,z);return c===AIR||isFluid(c)||(CROSS(c)&&c!==WEB);};
  if(!free(nx,ny,nz))return;
  if(it===BUCKETW||it===BUCKETL){
    if(it===BUCKETW&&DIM===1){toast('The water boils away');SND.noise({f:2500,q:0.6,dur:0.4,vol:0.2,type:'highpass'});}
    else setBlockLive(nx,ny,nz,it===BUCKETW?WATER:LAVA);
    swapHeld(BUCKET);blockSound(WATER,'place');swing();return;
  }
  const below=getBlock(nx,ny-1,nz),blocked=(t,y=ny)=>boxesHit(SHP[t]||FULL,nx,y,nz,P.x,P.y,P.z,PW,P.h);
  let b=it;
  if(it===BED){
    const hx=nx+HD[dir][0],hz=nz+HD[dir][1];
    if(!free(hx,ny,hz)){toast('No room for the bed');refuse();return;}
    if(!isSolid(below)||!isSolid(getBlock(hx,ny-1,hz))){toast('Bed needs support');refuse();return;}
    setBlockLive(nx,ny,nz,BEDF);
    setBlockLive(hx,ny,hz,BEDH);
    useHeld();blockSound(BED,'place');swing();
    return;
  }
  if(it===RAIL||it===PRAIL){if(!isOpaque(below)){refuse();return;}}
  if(it===SIGN){
    const m=h.ny===1||inPlace?dir:HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz);
    if(m<0||(h.ny===1||inPlace?!isOpaque(below):!isOpaque(h.b))){refuse();return;}
    b=SIGN+m;clearSign(nx,ny,nz);setBlockLive(nx,ny,nz,b);useHeld();blockSound(PLANKS,'place');swing();openSign(nx,ny,nz);return;
  }
  if(it===REDST||it===PLATE||it===REP){if(!isOpaque(below)){refuse();return;}b=it===REDST?WIRE:it===REP?REP+dir*4:PLATE;}
  if(it===LEVER+8||it===BUTTON+8||it===RTORCH+9){
    const base=it===LEVER+8?LEVER:it===BUTTON+8?BUTTON:RTORCH,m=h.ny===1||inPlace?4:h.ny===0?HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz):-1;
    if(m<0||(m===4?!isOpaque(below):!isOpaque(h.b))){refuse();return;}
    b=base+m*2+(base===RTORCH?1:0);
  }
  if(it===PISTON+8||it===SPISTON+8)b=it-8+(pitch<-0.75?4:pitch>0.75?5:H2F[(dir+2)&3])*2;
  if(it===DOORI||it===IDOORI){
    const DB=it===DOORI?DOORB:IDOORB,DT=it===DOORI?DOORT:IDOORT;
    if(!free(nx,ny+1,nz)||!isSolid(below)||ny+1>=WH){refuse();return;}
    setBlockLive(nx,ny,nz,DB+dir*2);setBlockLive(nx,ny+1,nz,DT+dir*2);
    useHeld();blockSound(it===DOORI?PLANKS:STONE,'place');swing();return;
  }
  if(it===LADDER||it===VINEI||it===FRAME||it===PAINT||(it===TORCH&&h.ny!==1&&!inPlace)){ // hangs on the side of a block
    const d=HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz);
    if(h.ny!==0||d<0||!isOpaque(h.b)){refuse();return;}
    b=(it===LADDER?LADDER:it===VINEI?VINE:it===FRAME?FRAMEW:it===PAINT?PAINT:TORCHW)+d;
  }else if(it===WEEP){const up=getBlock(nx,ny+1,nz);if(!isSolid(up)&&up!==WEEP){refuse();return;}
  }else if(it===CANE){if(below!==CANE&&!(([SAND,GRASS,DIRT,DRYGRASS].includes(below))&&byWater(nx,ny-1,nz))){toast('Sugar cane grows on sand or soil beside water');refuse();return;}
  }else if(it===COBEAN){const d=HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz);if(inPlace||h.ny!==0||d<0||h.b!==JLOG){toast('Cocoa grows on the side of a jungle log');refuse();return;}b=COCOA+d*3;
  }else if(it===BAMB||it===PETAL){if(!SOIL(below)&&below!==SNOW&&below!==CNYL&&!(it===BAMB&&(below===BAMB||below===SAND||below===GRAVEL))){refuse();return;}
  }else if(it===MUSHR||it===MUSHB){if(!isOpaque(below)){refuse();return;}
  }else if(CROSS(it)&&it!==RTORCH+9&&it!==WEB){
    if(!isSolid(below)||(it!==TORCH&&![GRASS,DIRT,DRYGRASS,FARM,FARMW,SNOW,CNYL,WNYL].includes(below)&&!(it>=CFUNG&&it<=WROOT&&(below===SOUL||below===NETHERRACK)))){refuse();return;}
  }else if(isWet(it)){if(!isSrc(getBlock(nx,ny,nz))||!isSolid(below)&&!(it===KELP&&(below===KELP||below===KELPT))||!isSrc(getBlock(nx,ny+1,nz))&&it!==KELP){refuse();return;}if(it===KELP){if(below===KELPT)setBlockLive(nx,ny-1,nz,KELP);b=KELPT;}
  }else if(it===SCAF){ 
    if(!isSolid(below)&&below!==SCAF){refuse();return;}
  }else if(isBann(it)){if(!isSolid(below)||getBlock(nx,ny+1,nz)!==AIR){refuse();return;}cput(nx,ny,nz,25,((Math.round(-yaw/(Math.PI/4))+4)%8+8)%8);signT=0;
  }else if(isLect(it))b=LECT+dir;
  else if(it===ASTAND){if(!isSolid(below)||(getBlock(nx,ny+1,nz)!==AIR)){refuse();return;}b=ASTAND+((Math.round(-yaw/(Math.PI/4))+4)%8+8)%8;}
  else if(it===CHEST||it===FURN)b=it+dir;
  else if(it===HOPPER){const d=h.ny?-1:HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz);b=d<0?HOPPER:HOPS+d;}
  else if(it===DISP||it===DROPP)b=(it===DISP?DISPF:DROPF)+(pitch<-0.75?4:pitch>0.75?5:H2F[(dir+2)&3]);
  else if(STI[it])b=stairId(STI[it][0],dir,upper);
  else if(SLI[it])b=upper?slabTop(SLI[it][0]):it;
  else if(isCarpet(it)){if(!isSolid(below)){refuse();return;}}
  else if(it===LANT){b=h.ny!==-1&&isSolid(below)?LANT:isSolid(getBlock(nx,ny+1,nz))?LANTH:isSolid(below)?LANT:0;if(!b){refuse();return;}}
  else if(it===TRAP){
    const w=h.ny||inPlace?-1:HD.findIndex(q=>q[0]===-h.nx&&q[1]===-h.nz);
    b=TRAP+(w<0?dir:w)*4+(upper&&(w>=0||h.ny===-1)?2:0);
  }else if(it===GATE)b=GATE+((dir+2)&3)*2;
  else if(it===SKULL)b=SKULL+((dir+2)&3);
  else if(it===BNEST||it===BHIVE)b=it+dir;
  else if(isClus(it)){const f=F6.findIndex(o=>o[0]===-h.nx&&o[1]===-h.ny&&o[2]===-h.nz);if(inPlace||f<0||!isOpaque(h.b)){refuse();return;}b=AMCL+f*4+3;}
  else if(it===OBSV+4)b=OBSV+(pitch<-0.75?5:pitch>0.75?4:H2F[dir])*2;
  else if(it===CMPR){if(!isOpaque(below)){refuse();return;}b=CMPR+dir*6;}
  else if(isCandle(it)||it===FPOT||it===CAKE){if(!isSolid(below)){refuse();return;}}
  if(isSolid(b)&&blocked(b))return;
  const own=SL[sel];
  setBlockLive(nx,ny,nz,b);
  if(b===SHBOX&&own){if(own.e&&range(0,27).some(i=>vbox(itemBox(own),i)))goalDone('box');const id=own.e?itemBox(own):2048+(Math.random()*67000000|0);cput(nx,ny,nz,BOXK,id%2048);cput(nx,ny,nz,BOXK+1,id/2048|0);}
  if(!isWool(b))vibe(nx+0.5,ny+0.5,nz+0.5);
  useHeld();if(b===SHBOX&&!survival&&SL[sel]&&SL[sel].e)SL[sel]=mk(SHBOX); // one box, one content
  blockSound(b,'place');
  swing();
  checkFalling(nx,ny,nz);
  if(b===SPONGE)soak(nx,ny,nz);
  if(isSkull(b))tryWither(nx,ny,nz);
}

let mineHeld=false,placeHeld=false,tB=0,tP=0,tapMine=false,tapPlace=false;
let spyT=0;const spyEl=document.createElement('div');spyEl.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,transparent 0,transparent 41vh,#000 42vh)';$('wtint').after(spyEl);
const needleEl=document.createElement('div');needleEl.style.cssText='position:absolute;left:50%;top:64px;transform:translateX(-50%);display:none;align-items:center;gap:9px;pointer-events:none;background:rgba(16,18,24,.6);border:1px solid #3a3f4a;padding:3px 12px 3px 8px;color:#e8eaf0;font-size:13px;font-weight:bold;text-shadow:1px 1px 0 #000';
needleEl.innerHTML='<span style="display:inline-block;font-size:20px;line-height:22px;color:#ff5a4a">'+PX.of('tri')+'</span><b></b>';spyEl.after(needleEl);
function spyGoal(){ // look at somebody far away
  for(const m of [...MOBS,...ghostMobs(),...visiblePlayers()]){const dx=m.x-P.x,dy=m.y+0.8-P.y-P.eye,dz=m.z-P.z,d=Math.hypot(dx,dy,dz);if(d>18&&(-Math.sin(yaw)*Math.cos(pitch)*dx+Math.sin(pitch)*dy-Math.cos(yaw)*Math.cos(pitch)*dz)/d>0.998)return goalDone('spy');}
}
let deepT=0;
function updateDeep(dt){ // have you found one of the deep places?
  if((deepT-=dt)>0||DIM!==0||!started||dead)return;deepT=0.7;
  if(P.y<SEA-4){const d=GEODES.get(Math.floor(P.x/GR)+','+Math.floor(P.z/GR));if(d&&Math.hypot(d.x-P.x,d.y-P.y,d.z-P.z)<5.5)goalDone('geode');}
  if(P.y<54&&inCity(P.x,P.y,P.z)){if(!goals.ancient&&survival)toast('It is quiet here. Sneak, and touch nothing');goalDone('ancient');if(Math.random()<0.06)SND.tone({f:58+Math.random()*30,dur:3,vol:0.12,type:'sawtooth',filter:180,slide:0.7});}
}
let petT=0,woodT=0;
function updateWoods(dt){ // petals drift down under cherry trees; have you found the jungle or its temple?
  if(DIM!==0||!started)return;
  if((petT-=dt)<=0){petT=0.12;const x=Math.floor(P.x+(Math.random()-0.5)*22),z=Math.floor(P.z+(Math.random()-0.5)*22);
    for(let y=Math.floor(P.y)+9;y>P.y-2;y--)if(getBlock(x,y,z)===CHLEAF){if(getBlock(x,y-1,z)===AIR){const i=pNext,l=Math.max(AMB.value,0.35),j=0.9+Math.random()*0.2;pNext=(pNext+1)%PMAX;pDat[i].life=2.6;pDat[i].vx=0.5+Math.random()*0.4;pDat[i].vy=-0.3;pDat[i].vz=(Math.random()-0.5)*0.6;pDat[i].slow=1;pPos[i*3]=x+Math.random();pPos[i*3+1]=y-0.05;pPos[i*3+2]=z+Math.random();pCol[i*3]=0.96*j*l;pCol[i*3+1]=0.7*j*l;pCol[i*3+2]=0.81*j*l;pGeo.attributes.color.needsUpdate=true;}break;}}
  if((woodT-=dt)>0||dead)return;woodT=1.3;const x=Math.floor(P.x),z=Math.floor(P.z),b=biomeAt(x,z);if(P.y<SEA)return;
  if(jungle(x,z,b)&&!swampAt(x,z))goalDone('jungle');else if(cherry(x,z,b))goalDone('cherry');
}
let needleT=0,needleS='';
function updateNeedle(dt){ // a compass in the hand points home, the other kind to where you last died
  if((needleT-=dt)>0)return;needleT=0.05;const it=heldT(),r=it===RCOMP,on=(it===COMPS||r)&&!dead;needleEl.style.display=on?'flex':'none';if(!on)return;
  const q=r?lastDeath:{x:spawnPt.x,z:spawnPt.z,d:0},ok=q&&(q.d||0)===DIM,d=ok?Math.hypot(q.x-P.x,q.z-P.z):0,a=ok?Math.atan2(-(q.x-P.x),-(q.z-P.z))-yaw:performance.now()*0.004;
  needleEl.firstChild.style.transform='rotate('+(-a*180/Math.PI).toFixed(0)+'deg)';needleEl.firstChild.style.color=r?'#4cf0e8':'#ff5a4a';
  const s=ok?(r?'Where you died ':'Home ')+Math.round(d)+' m'+(r&&fin(q.y)?' \u00b7 height '+Math.floor(q.y):''):r&&!q?'You have not died yet':'It spins around';if(s!==needleS){needleS=s;needleEl.lastChild.textContent=s;}
}
let mineProg=0,mineKey='',mineTickT=0,punchCd=0,eatT=0,bowT=0;
function resetMining(){mineProg=0;mineKey='';crackMesh.visible=false;}
function tryBreakKayak(){
  if(riding)return false;
  const k=kayakAtRay();
  if(!k)return false;
  const a=aimTargets();if(a.mob&&(a.t<vehT||k.ex&1))return false; // somebody stands in front of it or sits in it
  if(k.ghost){takeVeh(k,false);return true;}
  const it=k.cart?MCART:KAYAKI;
  if(survival){giveOrDrop(it,1,0);toast('+1 '+NAMES[it]);}
  blockParticles(Math.floor(k.x),Math.floor(k.y),Math.floor(k.z),k.cart?IRONBLK:PLANKS);
  SND.noise({f:900,q:0.7,dur:0.15,vol:0.2});
  if(k.cart)killCart(k);else killKayak(KAYAKS.indexOf(k));
  return true;
}
function useItem(dt,first){ // right button: react, eat, draw the bow, or place
  const it=heldT();
  if(first&&interact()){placeHeld=false;tP=0.3;return;}
  if(first&&FOOD[it]&&PLANTS[it]&&survival&&plantHeld(rayFromCamera())){placeHeld=false;tP=0.3;return;}
  if(it===MILK){
    if(eatT<0)return;const o=eatT;eatT+=dt;if(Math.floor(eatT/0.26)!==Math.floor(o/0.26)){SND.tone({f:RND(240,330),dur:0.08,vol:0.17,slide:0.6});SND.tone({f:RND(420,620),dur:0.05,vol:0.08,slide:1.5,at:0.05});}
    if(eatT>=1.5){eatT=-1;for(const k in FX){delete FX[k];delete fxT[k];}showFx();if(survival)SL[sel]=mk(BUCKET);invChanged();}
    return;
  }
  if(FOOD[it]&&survival){
    if(food>=20&&it!==GAPPLE&&it!==HONEY)return;
    const o=eatT;eatT+=dt;
    if(Math.floor(eatT/0.22)!==Math.floor(o/0.22)){for(let i=0;i<4;i++)SND.noise({f:RND(700,2300),q:1.6,dur:0.03,vol:RND(0.1,0.26),at:i*0.022+Math.random()*0.012});SND.noise({f:420,q:0.8,dur:0.09,vol:0.18,type:'lowpass',at:0.05});eatCrumbs(it);}
    if(eatT>=1.5){
      eatT=0;const f=FOOD[it];
      food=Math.min(20,food+f[0]);sat=Math.min(food,sat+f[1]);
      if(it===ROTTEN||it===CHICK){if(Math.random()<0.4){sat=0;tire(8);toast('That did not taste good');}}
      if(it===GAPPLE){hp=Math.min(20,hp+8);iframe=4;[523,784,1047].forEach((q,i)=>SND.tone({f:q,dur:0.2,vol:0.1,type:'triangle',at:i*0.07}));}
      if(it===HONEY&&FX[9]){delete FX[9];delete fxT[9];showFx();}
      useHeld();if(LEFTOVER[it])giveOrDrop(LEFTOVER[it],1,0);updateHearts();SND.tone({f:210,dur:0.09,vol:0.24,slide:0.5});SND.noise({f:380,q:1,dur:0.1,vol:0.14,type:'lowpass',at:0.05});
    }
    return;
  }
  if(isPot(it)){
    const s=SL[sel];
    if(s.e&4){if(first){throwPotion(s);useHeld();swing();}return;}
    if(eatT<0)return;
    const o=eatT;eatT+=dt;
    if(Math.floor(eatT/0.26)!==Math.floor(o/0.26)){SND.tone({f:RND(240,330),dur:0.08,vol:0.17,slide:0.6});SND.tone({f:RND(420,620),dur:0.05,vol:0.08,slide:1.5,at:0.05});}
    if(eatT>=1.5){eatT=-1;drinkPotion(s);if(survival)SL[sel]=mk(BOTTLE);invChanged();} // let go before the next one
    return;
  }
  if(it===SPYGL){if(!spyT)SND.tone({f:900,dur:0.08,vol:0.12,type:'triangle',slide:1.3});spyT=0.12;return;}
  if(it===BOW){
    if(survival&&!countOf(ARROW)){if(first)toast('You have no arrows');return;}
    if(!bowT)SND.noise({f:500,q:1.4,dur:0.25,vol:0.1,sweep:1.8});
    bowT=Math.min(1,bowT+dt);return;
  }
  if(it===XBOW){
    const s=SL[sel];
    if(XLOAD.has(s)){if(first)shootXbow(s);return;}
    if(survival&&!countOf(ARROW)){if(first)toast('You have no arrows');return;}
    if(xbWait&&!first)return;xbWait=false;
    if(!bowT)SND.noise({f:700,q:2,dur:0.3,vol:0.1,sweep:1.6});
    bowT+=dt/(1.25-0.25*elv(s.e|0,0));
    if(bowT>=1){bowT=0;xbWait=true;XLOAD.add(s);SND.tone({f:1200,dur:0.05,vol:0.14,type:'square',filter:2400});SND.noise({f:1800,q:2,dur:0.06,vol:0.16});}
    return;
  }
  if(it===SPEARG){if(first&&gunT<=0&&!triOut())shootSpear();return;}
  if(it===TRIDENT){if(triOut())return;if(!bowT)SND.noise({f:400,q:1.2,dur:0.2,vol:0.1,sweep:1.6});bowT=Math.min(1,bowT+dt*1.4);return;}
  tP-=dt;
  if(first||tP<=0){doPlace(first);tP=0.24;}
}
const triOut=()=>PROJ.some(p=>p.tri);
let gunT=0; // the gun is being loaded
function shootSpear(){ // a spear on a line: it flies straight under water and always comes back, with what it hit
  const cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp,mesh=new THREE.Group();mesh.add(spearMesh());scene.add(mesh);const wet=eyeFluid()===WATER,v=wet?34:26;
  PROJ.push({arrow:true,tri:true,sg:true,line:addLine(mesh),x:P.x+Math.cos(yaw)*0.25+dx*0.4,y:P.y+P.eye-0.16+dy*0.4,z:P.z-Math.sin(yaw)*0.25+dz*0.4,vx:dx*v,vy:dy*v,vz:dz*v,yaw:0,pit:0,life:20,age:0,dmg:wet?14:7,mine:true,mesh,fx:{k:0,f:0}});
  SND.noise({f:wet?600:1500,q:0.8,dur:0.16,vol:0.3,type:wet?'lowpass':'bandpass',sweep:0.4});SND.tone({f:180,dur:0.1,vol:0.2,type:'square',filter:700,slide:0.5});
  if(survival)wearHeld();shakeT=Math.max(shakeT,0.06);
}
function spearMesh(){const g=new THREE.Group();g.add(mbox(0.04,0.04,1.2,0xb8c2cc,0,0,0),mbox(0.1,0.05,0.12,0x8d99a6,0,0,0.6),mbox(0.05,0.05,0.12,0xeef2f6,0,0,0.7));g.rotation.order='YXZ';return g;}
function throwTrident(e){
  const cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dy=Math.sin(pitch),dz=-Math.cos(yaw)*cp,rip=elv(e,2);
  if(rip&&!riding&&!mount&&!pass&&(inWater||(raining&&DIM===0&&!rainRoof()))){ // Riptide pulls you along
    P.rip={t:0.45+rip*0.12,x:dx,y:dy,z:dz,v:13+rip*4};P.glide=false;wearHeld();swing();
    SND.noise({f:900,q:0.6,dur:0.8,vol:0.4,sweep:2.4});SND.tone({f:200,dur:0.7,vol:0.2,type:'triangle',slide:2.6});return;
  }
  if(rip){toast(riding||mount||pass?'Not while you ride':'Riptide needs water or rain');return;}
  const mesh=triMesh();scene.add(mesh);
  PROJ.push({arrow:true,tri:true,imp:elv(e,0),zap:!!elv(e,3),x:P.x-Math.sin(yaw)*0.3,y:P.y+P.eye-0.1,z:P.z-Math.cos(yaw)*0.3,vx:dx*34,vy:dy*34,vz:dz*34,yaw:0,pit:0,life:40,age:0,dmg:8,mine:true,mesh,fx:{k:0,f:0}});
  SND.noise({f:900,q:1,dur:0.22,vol:0.3,sweep:0.5});wearHeld();swing();
}
const rainRoof=()=>{for(let y=Math.floor(P.y+PH);y<Math.min(WH,P.y+60);y++)if(isSolid(getBlock(Math.floor(P.x),y,Math.floor(P.z))))return true;return false;};
function triBack(p){p.back=true;p.stuck=null;p.age=0;if(p.sg){for(let i=0;i<5;i++)SND.noise({f:2200,q:4,dur:0.03,vol:0.08,at:i*0.07});return;}SND.tone({f:640,dur:0.5,vol:0.1,type:'triangle',slide:1.5,vibF:9,vibD:20});}
function flyBack(p,dt){ // true when it is in your hand again
  if(dead||p.age>8)return true;
  p.age+=dt;const dx=P.x-p.x,dy=P.y+1.1-p.y,dz=P.z-p.z,d=Math.hypot(dx,dy,dz)||1,s=Math.min(d,(14+p.age*16)*dt);
  if(d<1.1){if(p.sg){gunT=0.55;SND.noise({f:1500,q:3,dur:0.06,vol:0.16});SND.tone({f:420,dur:0.06,vol:0.1,type:'square',filter:1800});}else pickSound();return true;}
  p.x+=dx/d*s;p.y+=dy/d*s;p.z+=dz/d*s;p.yaw=Math.atan2(-dx,-dz);p.pit=Math.asin(-dy/d);
  p.mesh.position.set(p.x,p.y,p.z);const mr=(p.sg?p.mesh.children[0]:p.mesh).rotation;mr.y=p.yaw;mr.x=-p.pit;return false;
}
function soak(x,y,z){ // a sponge drinks the water around it, 65 blocks at most
  const l=[[x,y,z]],seen=new Set([x+','+y+','+z]);let n=0;
  for(let i=0;i<l.length&&n<65;i++)for(const o of F6){
    const a=l[i][0]+o[0],b=l[i][1]+o[1],c=l[i][2]+o[2],k=a+','+b+','+c;if(seen.has(k)||Math.abs(a-x)+Math.abs(b-y)+Math.abs(c-z)>7)continue;seen.add(k);
    if(n<65&&isWaterAny(getBlock(a,b,c))){quietSet(a,b,c,AIR);l.push([a,b,c]);n++;}
  }
  if(n){quietSet(x,y,z,WSPONGE);SND.noise({f:700,q:0.6,dur:0.5,vol:0.3,sweep:0.4});}
}
const XLOAD=new WeakSet();let xbWait=false; // crossbows that are drawn
const xbUp=()=>heldT()===XBOW&&XLOAD.has(SL[sel]);
function shootXbow(s){ // load once, shoot when you like
  if(survival){
    const i=SL.findIndex(s=>s&&s.t===ARROW);
    if(i<0){XLOAD.delete(s);toast('You have no arrows');return;}
    if(--SL[i].n<=0)SL[i]=null;
  }
  XLOAD.delete(s);xbWait=true;
  const cp=Math.cos(pitch),multi=elv(s.e|0,2);
  for(const a of multi?[0,-0.17,0.17]:[0])shootArrow(P.x-Math.sin(yaw+a)*0.35,P.y+P.eye-0.1,P.z-Math.cos(yaw+a)*0.35,-Math.sin(yaw+a)*cp,Math.sin(pitch),-Math.cos(yaw+a)*cp,60,9,true,{k:0,f:0,xb:true,free:!!a});
  if(survival)wearHeld();invChanged();shakeT=Math.max(shakeT,0.08);swing();
}
function looseArrow(){
  const c=bowT,be=heldE();bowT=0;
  if(heldT()===TRIDENT){if(c>0.35)throwTrident(be);return;}
  if(c<0.12||heldT()!==BOW)return;
  if(survival){
    const i=SL.findIndex(s=>s&&s.t===ARROW);
    if(i<0)return;
    if(!elv(heldE(),2)&&--SL[i].n<=0)SL[i]=null;
    wearHeld();invChanged();
  }
  const cp=Math.cos(pitch),pw=Math.min(1,(c*c+2*c)/3);
  shootArrow(P.x-Math.sin(yaw)*0.35,P.y+P.eye-0.1,P.z-Math.cos(yaw)*0.35,-Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp,8+40*pw,Math.round((1+8*pw)*(elv(be,0)?1.25+0.25*elv(be,0):1)),true,{k:elv(be,4),f:elv(be,3)?5:0,free:!!elv(be,2)});
  swing();
}
function eatCrumbs(it){blockParticles(P.x-Math.sin(yaw)*0.5-0.5,P.y+1.1,P.z-Math.cos(yaw)*0.5-0.5,it);}
function updateActions(dt){
  punchCd-=dt;gunT-=dt;
  if(spec){tapPlace=tapMine=false;resetMining();return;}
  if(modHook('act',tapPlace,tapMine)){const f=FOOD[heldT()]||heldT()===MILK;tapPlace=tapMine=false;resetMining();if(placeHeld&&f)useItem(dt,false);else eatT=0;return;}
  const first=tapPlace;tapPlace=false;
  if(first||placeHeld)useItem(dt,first);
  else{tP=0;eatT=0;if(bowT>0)looseArrow();}
  if(!playing)return;
  const tap=tapMine;tapMine=false;
  if(!mineHeld&&!tap){resetMining();return;}
  if(punchCd<=0&&aimSpecial()){punchCd=0.4;swing();resetMining();return;}
  if(punchCd<=0&&tryBreakKayak()){punchCd=0.4;swing();resetMining();return;}
  const a=aimTargets();
  if(a.mob){
    resetMining();
    if(punchCd<=0){punchMob(a.mob);punchCd=0.32;swing();}
    return;
  }
  const h=a.hit;
  if(!h){resetMining();if(tap)swing();return;}
  const it=heldT(),k=h.x+','+h.y+','+h.z+','+it;
  if(k!==mineKey){mineKey=k;mineProg=0;mineTickT=0;if(h.b===NOTE)playNote(h.x,h.y,h.z);}
  let hd=hardness(h.b,h.y,it,heldE())/(1+0.3*fxL(11));
  if(!survival&&isFinite(hd))hd=Math.min(hd,tap?0.001:0.05);
  else if(inWater&&eyeFluid())hd*=3;
  if(tired)hd*=5;
  if(!isFinite(hd)){
    crackMesh.visible=false;
    mineTickT-=dt;
    if(mineTickT<=0){mineTickT=0.28;SND.tone({f:70,dur:0.1,vol:0.14,slide:0.7});swing();}
    return;
  }
  mineProg+=dt/hd;
  mineTickT-=dt;
  if(mineTickT<=0){mineTickT=0.22;blockSound(h.b,'hit');swing();}
  if(mineProg>=1){
    breakBlock(h);
    resetMining();
  }else{
    crackMesh.geometry=crackGeos[Math.min(3,(mineProg*4)|0)];
    fitBox(crackMesh,h,1.004);
    crackMesh.visible=mineProg>0.02;
  }
}
function fitBox(m,h,k){ // stretch a unit cube over the block, whatever its shape
  const bs=h.b===SCAF?FULL:isBann(h.b)?BANNBOX:h.b>=TORCHW&&h.b<TORCHW+4?TORCHBOX[h.b-TORCHW]:CROSS(h.b)?CROSSBOX:boxesAt(h.b,h.x,h.y,h.z)||FULL;
  const a=[1,1,1,0,0,0];
  for(const b of bs)for(let i=0;i<3;i++){a[i]=Math.min(a[i],b[i]);a[i+3]=Math.max(a[i+3],b[i+3]);}
  m.scale.set((a[3]-a[0])*k,(a[4]-a[1])*k,(a[5]-a[2])*k);
  m.position.set(h.x+(a[0]+a[3])/2,h.y+(a[1]+a[4])/2,h.z+(a[2]+a[5])/2);
}

// --- things that grow ------------------------------------------------------------------
// Only blocks somebody changed are looked at, so untouched land never changes by itself. Chance comes from place and time,
// so if two players look after the same field they do the same thing.
let growSlot=0;
function wetNear(x,y,z){
  for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(isWaterAny(getBlock(x+a,y,z+b))||isWaterAny(getBlock(x+a,y+1,z+b)))return true;
  return false;
}
function moreBamboo(x,y,z){let n=1;while(n<13&&getBlock(x,y-n,z)===BAMB)n++;if(n>=7+(hash2(x*3,z*7)*7|0)||y+2>=WH||getBlock(x,y+1,z)!==AIR)return false;quietSet(x,y+1,z,BAMB);return true;}
function growTree(x,y,z,s){
  if(s===JSAP||s===CHSAP){
    let q=null;if(s===JSAP)for(const [a,b] of [[0,0],[-1,0],[0,-1],[-1,-1]])if([[0,0],[1,0],[0,1],[1,1]].every(([c,d])=>getBlock(x+a+c,y,z+b+d)===JSAP)){q=[x+a,z+b];break;} // four together: a giant
    const X=q?q[0]:x,Z=q?q[1]:z,n=q?16:s===CHSAP?6:8;if(y+n+7>=WH)return false;
    for(let i=1;i<n;i++)for(let a=0;a<(q?2:1);a++)for(let c=0;c<(q?2:1);c++){const b=getBlock(X+a,y+i,Z+c);if(b!==AIR&&!isLeafB(b))return false;}
    const hang=[],set=(a,b,c,t,soft)=>{const o=getBlock(a,b,c);if(b<y||(o!==AIR&&o!==TALLGRASS&&o!==PETAL&&!isSap(o)&&!(isLeafB(o)&&!soft)))return;quietSet(a,b,c,t);};
    woodTree(q?'giant':s,X,y,Z,set,hang);for(const h of hang)set(...h,true);
    SND.noise({f:2000,q:0.6,dur:0.2,vol:0.15});return true;
  }
  const spruce=s===SAPLING2,trunk=(spruce?6:4)+((hash2(x+31,z-77)*3)|0),top=y+trunk-1,log=spruce?SPRUCELOG:hash2(x*5+1,z*5-9)<0.3?BIRCH:LOG,lf=spruce?SPRUCELEAVES:LEAVES;
  if(top+2>=WH)return false;
  for(let i=1;i<=trunk+1;i++){const b=getBlock(x,y+i,z);if(b!==AIR&&!isLeafB(b))return false;}
  const put=(a,b,c)=>{const q=getBlock(a,b,c);if(q===AIR||q===TALLGRASS)quietSet(a,b,c,lf);};
  for(let i=y;i<=top;i++)quietSet(x,i,z,log);
  if(spruce){
    put(x,top+1,z);for(const d of HD)put(x+d[0],top,z+d[1]);
    for(let b=top-1;b>=y+2;b--){const r=(top-1-b)%2===0?2:1;for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++)if((a||c)&&!(r===2&&Math.abs(a)===2&&Math.abs(c)===2))put(x+a,b,z+c);}
  }else for(let b=top-2;b<=top+1;b++){
    const r=b>=top?1:2;
    for(let a=-r;a<=r;a++)for(let c=-r;c<=r;c++){
      if(b===top+1&&Math.abs(a)+Math.abs(c)>1)continue;
      if(!a&&!c&&b<=top)continue;
      if(r===2&&Math.abs(a)===2&&Math.abs(c)===2&&hash2(x*7+a*131+b*17,z*7+c*137-b*13)<0.5)continue;
      put(x+a,b,z+c);
    }
  }
  SND.noise({f:2000,q:0.6,dur:0.2,vol:0.15});
  return true;
}
const SOIL=t=>t===GRASS||t===DIRT||t===DRYGRASS||t===FARM||t===FARMW;
function bearFruit(x,y,z,f,r){ // a full grown stem puts one melon or pumpkin beside itself
  if(HD.some(([a,b])=>getBlock(x+a,y,z+b)===f))return;
  const d=HD[Math.floor(r*4)&3],a=x+d[0],c=z+d[1];if(getBlock(a,y,c)===AIR&&SOIL(getBlock(a,y-1,c)))quietSet(a,y,c,f);
}
const byWater=(x,y,z)=>HD.some(([a,b])=>isWaterAny(getBlock(x+a,y,z+b)));
const PLANTS={[SEEDS]:WHEAT,[CARROT]:CARC,[POTATO]:POTC,[MSEEDS]:MSTEM,[PSEEDS]:PSTEM,[BERRY]:BUSH};
function plantHeld(h){ // seeds on farmland, berries on any soil: true if something was planted
  const t=PLANTS[heldT()];if(!t||!h||h.ny!==1||getBlock(h.x,h.y+1,h.z)!==AIR)return false;
  if(t===BUSH?!SOIL(h.b)&&h.b!==SNOW:h.b!==FARM&&h.b!==FARMW)return false;
  setBlockLive(h.x,h.y+1,h.z,t);useHeld();blockSound(GRASS,'place');swing();return true;
}
function growCrystals(slot){ // out of budding amethyst, on every free side
  if(DIM!==0)return;
  for(const [x,y,z] of chunkList('buds',4,72))for(let f=0;f<6;f++){
    if(hash3(x+slot*7919,y+f*31,z-slot*104729)>0.07)continue;
    const o=F6[f],a=x+o[0],b=y+o[1],c=z+o[2],t=getBlock(a,b,c),s=AMCL+(f^1)*4;
    if(t===AIR||isWaterAny(t))quietSet(a,b,c,s);else if(t>=s&&t<s+3)quietSet(a,b,c,t+1);
  }
}
function growAll(slot){
  for(const r of REM.values())if(r.dim===DIM&&r.active&&near(r.x,r.z,96)&&r.id<MYID&&r.ver>=VER)return; // that player looks after it; an older page does not know every plant, and the clock decides what grows anyway
  growCrystals(slot);
  for(const c of [...chunks.values()]){
    const e=c.built&&NET.chunk(DIM,c.cx,c.cz);
    if(!e)continue;
    for(const i of [...e.keys()]){
      const t=c.b[i];
      if(!(t===DIRT||t===GRASS||t===FARM||t===FARMW||isSap(t)||t===BAMB||(isCoco(t)&&(t-COCOA)%3<2)||(t>=WHEAT&&t<WHEAT+7)||t===WART||t===CANE||(t>=CARC&&t<MUSHR)||(t>=BUSH&&t<BUSH+3)||(t>=FURNL&&t<FURNL+4)||(t>=COPB&&t<COPB+3)))continue;
      const x=c.cx*16+(i&15),z=c.cz*16+(i>>4&15),y=i>>8,r=hash3(x+slot*7919,y,z-slot*104729),up=getBlock(x,y+1,z);
      if(t>=FURNL&&t<FURNL+4){furnLook(x,y,z,furnGet({x,y,z}));continue;}
      if(isCop(t)){if(r<0.004)quietSet(x,y,z,t+1);continue;} // copper turns green
      if(t>=WHEAT&&t<WHEAT+7){if(r<(getBlock(x,y-1,z)===FARMW?0.13:0.05))quietSet(x,y,z,t+1);}
      else if(t===WART){if(r<0.08)quietSet(x,y,z,WART+1);}
      else if(t>=CARC&&t<MUSHR){if((t-CARC&3)<3){if(r<(getBlock(x,y-1,z)===FARMW?0.07:0.03))quietSet(x,y,z,t+1);}else if(t>=MSTEM&&r<0.05)bearFruit(x,y,z,t<PSTEM?MELON:PUMPKIN,r*20);}
      else if(t===CANE){if(r<0.012&&up===AIR&&!(getBlock(x,y-1,z)===CANE&&getBlock(x,y-2,z)===CANE))quietSet(x,y+1,z,CANE);}
      else if(t>=BUSH&&t<BUSH+3){if(r<0.03)quietSet(x,y,z,t+1);}
      else if(isSap(t)){if(r<0.035)growTree(x,y,z,t);}
      else if(t===BAMB){if(r<0.05&&up===AIR)moreBamboo(x,y,z);}
      else if(isCoco(t)){if(r<0.03)quietSet(x,y,z,t+1);}
      else if(t===FARM||t===FARMW){
        const w=wetNear(x,y,z);
        if(isOpaque(up)||(!w&&t===FARM&&!isCrop(up)&&r<0.06))quietSet(x,y,z,DIRT);
        else if((t===FARMW)!==w)quietSet(x,y,z,w?FARMW:FARM);
      }else if(t===GRASS){if(isOpaque(up)&&r<0.3)quietSet(x,y,z,DIRT);}
      else if(up===AIR&&r<0.08&&(getLight(x,y+1,z)>>4)>7){
        let g=false;
        for(const d of HD)for(let q=-1;q<=1;q++)if(getBlock(x+d[0],y+q,z+d[1])===GRASS)g=true;
        if(g)quietSet(x,y,z,GRASS);
      }
    }
  }
}
function updateGrow(dt){
  updateDecay(dt);
  const s=Math.floor(Date.now()/4000);
  if(s!==growSlot){growSlot=s;if(NET&&playing||invOpen)growAll(s);}
}

// --- sound engine: a small synthesizer, nothing is recorded ---------------------
// A sound can have a place (p in its description, or everything inside SND.from): it then comes from that side, and duller from
// far away or from behind. All of it goes through the air, which is thick while the ears are under water, and a part of it
// through the echo of where one stands: a long one for caves, a short one for rooms.
const SND=(function(){
  let ac=null,master=null,fx=null,air=null,toBig=null,toSmall=null,noiseBuf=null,muted=kept('sound')==='0',pos=null,gain=1,made=0;
  const near0=0.0008,LOOPS=new Map();
  function echo(a,len,dark){ // noise that dies away, and loses its high part first
    const n=(a.sampleRate*len)|0,b=a.createBuffer(2,n,a.sampleRate);
    for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((Math.random()*2-1)-l)*Math.max(0.04,dark*(1-t));d[i]=l*Math.pow(1-t,2.6)*(i<n*0.006?i/(n*0.006):1);}}
    const c=a.createConvolver();c.buffer=b;return c;
  }
  function build(a){
    ac=a;LOOPS.clear();
    const lim=a.createDynamicsCompressor(),out=a.createGain();lim.threshold.value=-13;lim.knee.value=8;lim.ratio.value=16;lim.attack.value=0.003;lim.release.value=0.2;out.gain.value=1.1; // many sounds at once must not crackle
    master=a.createGain();master.gain.value=0.5;master.connect(lim);lim.connect(out);out.connect(a.destination);
    air=a.createBiquadFilter();air.type='lowpass';air.frequency.value=20000;air.Q.value=0.4;air.connect(master);
    fx=a.createGain();fx.connect(air);
    toBig=a.createGain();toBig.gain.value=0;toSmall=a.createGain();toSmall.gain.value=0;
    const big=echo(a,isTouch?1.3:2.4,0.5),small=echo(a,0.4,0.8);fx.connect(toBig);toBig.connect(big);big.connect(air);fx.connect(toSmall);toSmall.connect(small);small.connect(air);
    noiseBuf=a.createBuffer(1,(a.sampleRate*2)|0,a.sampleRate);
    const d=noiseBuf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  function ctx(){
    if(!ac){
      const A=window.AudioContext||window.webkitAudioContext;
      if(!A)return null;
      build(new A());
    }
    if(ac.state!=='running'&&ac.state!=='closed'&&ac.resume&&!document.hidden){const r=ac.resume();if(r&&r.catch)r.catch(()=>{});}
    return ac;
  }
  function side(q){ // where it is, seen from the ears: left -1 .. right 1, in front, how far
    const x=q[0]-P.x,y=q[1]===undefined?0:q[1]-P.y-1.4,z=q[2]-P.z,d=Math.hypot(x,y,z),h=Math.hypot(x,z)||1,c=Math.cos(yaw),s=Math.sin(yaw);
    return {d,pan:(x*c-z*s)/h*Math.min(1,h/2.5)*0.85,front:(-x*s-z*c)/h};
  }
  function exit(o){ // the way out for one sound
    if(o.dry)return master;const q=o.p||pos;if(!q)return fx; // dry: right at the ear, also under water
    const s=side(q);let to=fx;
    if(ac.createStereoPanner){const n=ac.createStereoPanner();n.pan.value=s.pan;n.connect(to);to=n;}
    const f=17000*Math.exp(-s.d/18)*(s.front<-0.2&&s.d>1.5?0.6:1);
    if(f<11000){const n=ac.createBiquadFilter();n.type='lowpass';n.frequency.value=Math.max(500,f);n.Q.value=0.3;n.connect(to);to=n;}
    return to;
  }
  function shape(g,t0,vol,atk,dur){ // quick or slow start, then it dies away
    g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+Math.min(atk,dur*0.8));g.gain.exponentialRampToValueAtTime(near0,t0+dur);
  }
  function tone(o){
    try{
      const vol=o.vol*gain;if(!(vol>0.0016))return;
      const a=ctx();if(!a||muted)return;
      const t0=a.currentTime+(o.at||0);
      const osc=a.createOscillator();made++;
      osc.type=o.type||'sine';
      osc.frequency.setValueAtTime(o.f,t0);
      if(o.slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,o.f*o.slide),t0+o.dur);
      if(o.vibF){
        const lf=a.createOscillator(),lg=a.createGain();
        lf.frequency.value=o.vibF;lg.gain.value=o.vibD||20;
        lf.connect(lg);lg.connect(osc.frequency);
        lf.start(t0);lf.stop(t0+o.dur);
      }
      let node=osc;
      if(o.filter){
        const bq=a.createBiquadFilter();
        bq.type='lowpass';bq.frequency.value=o.filter;bq.Q.value=o.fQ||0.8;
        osc.connect(bq);node=bq;
      }
      const g=a.createGain();shape(g,t0,vol,o.atk||0.003,o.dur);
      node.connect(g);g.connect(exit(o));
      osc.start(t0);osc.stop(t0+o.dur+0.03);
    }catch(e){}
  }
  function noise(o){
    try{
      const vol=o.vol*gain;if(!(vol>0.0016))return;
      const a=ctx();if(!a||muted)return;
      const t0=a.currentTime+(o.at||0);
      const src=a.createBufferSource();src.buffer=noiseBuf;src.loop=true;made++;
      const bq=a.createBiquadFilter(),f=Math.min(20000,o.f*(0.94+Math.random()*0.12));
      bq.type=o.type||'bandpass';
      bq.frequency.setValueAtTime(f,t0);
      if(o.sweep)bq.frequency.exponentialRampToValueAtTime(Math.max(30,Math.min(20000,f*o.sweep)),t0+o.dur);
      bq.Q.value=o.q||1;
      const g=a.createGain();shape(g,t0,vol,o.atk||0.002,o.dur);
      src.connect(bq);bq.connect(g);g.connect(exit(o));
      src.start(t0,Math.random()*1.9);src.stop(t0+o.dur+0.03);
    }catch(e){}
  }
  // A voice: vocal cords (f: the pitch over time), a throat (fm: [frequency, sharpness, loudness, where it moves to]), breath and roughness.
  function voice(o){
    try{
      const vol=o.vol*gain*(o.k||1.9);if(!(vol>0.004))return;
      const a=ctx();if(!a||muted)return;
      const t0=a.currentTime+(o.at||0),D=o.dur,osc=a.createOscillator(),sum=a.createGain(),g=a.createGain(),f=o.f;made++;
      osc.type=o.type||'sawtooth';osc.frequency.setValueAtTime(f[0],t0);
      for(let i=1;i<f.length;i++)osc.frequency.linearRampToValueAtTime(f[i],t0+D*i/(f.length-1));
      if(o.vib){const l=a.createOscillator(),q=a.createGain();l.frequency.value=o.vib[0];q.gain.value=o.vib[1];l.connect(q);q.connect(osc.frequency);if(o.vib[2]){const t=a.createGain();t.gain.value=o.vib[2];l.connect(t);t.connect(sum.gain);}l.start(t0);l.stop(t0+D+0.03);}
      if(o.rough){const n=a.createBufferSource(),q=a.createGain();n.buffer=noiseBuf;n.loop=true;n.playbackRate.value=0.004;q.gain.value=f[0]*o.rough;n.connect(q);q.connect(osc.frequency);n.start(t0,Math.random()*1.9);n.stop(t0+D+0.03);}
      osc.connect(sum);
      if(o.br){const n=a.createBufferSource(),q=a.createGain();n.buffer=noiseBuf;n.loop=true;q.gain.value=o.br;n.connect(q);q.connect(sum);n.start(t0,Math.random()*1.9);n.stop(t0+D+0.03);}
      if(o.fm)for(const [q,sh,l,to] of o.fm){const b=a.createBiquadFilter(),k=a.createGain();b.type='bandpass';b.Q.value=sh;b.frequency.setValueAtTime(q,t0);if(to)b.frequency.linearRampToValueAtTime(to,t0+D*0.6);k.gain.value=l;sum.connect(b);b.connect(k);k.connect(g);}
      else sum.connect(g);
      const at=Math.min(o.atk||0.03,D*0.5);g.gain.setValueAtTime(0.0001,t0);g.gain.linearRampToValueAtTime(vol,t0+at);g.gain.linearRampToValueAtTime(vol*0.75,t0+at+(D-at)*0.55);g.gain.linearRampToValueAtTime(0,t0+D);
      g.connect(exit(o));osc.start(t0);osc.stop(t0+D+0.03);
    }catch(e){}
  }
  // A sound that goes on: wind, rain, the deep. Called again and again with how it should be now.
  function loop(name,vol,f,type,q,p){
    try{
      let l=LOOPS.get(name);if(!l&&!(vol>0.0005))return;
      const a=ctx();if(!a)return;
      if(!l){const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain(),n=a.createStereoPanner?a.createStereoPanner():null;s.buffer=noiseBuf;s.loop=true;b.type=type||'lowpass';b.Q.value=q||0.5;b.frequency.value=f;g.gain.value=0;s.connect(b);b.connect(g);if(n){g.connect(n);n.connect(o_dry(name));}else g.connect(o_dry(name));s.start(0,Math.random()*1.9);LOOPS.set(name,l={s,b,g,n,z:0});made++;}
      const t=a.currentTime;l.g.gain.setTargetAtTime(muted||!(vol>0.0005)?0:vol,t,0.35);l.b.frequency.setTargetAtTime(Math.min(20000,f),t,0.4);if(l.n)l.n.pan.setTargetAtTime(p?side(p).pan*0.8:0,t,0.3);
      l.z=vol>0.0005&&!muted?0:l.z+1;if(l.z>240){l.s.stop();LOOPS.delete(name);} // silent for a while: costs nothing any more
    }catch(e){}
  }
  const o_dry=n=>n[0]==='_'?master:air; // names with _ are heard inside the water, not through it
  function from(x,y,z,fn,far){ // everything fn plays comes from there; far: and is quieter the farther it is
    const o=pos,g=gain;pos=[x,y,z];if(far){const d=Math.hypot(x-P.x,y-P.y-1,z-P.z);gain*=d>44?0:1/(1+Math.max(0,d-2)*(far===true?0.14:far));}
    try{if(gain>0)fn();}finally{pos=o;gain=g;}
  }
  let spB=-1,spS=-1,wt=-1;
  function space(b,s,water){ // echo of a cave, of a room, and how deep the ears are in the water
    if(!ac||!fx)return;const t=ac.currentTime;
    if(wt===-1){wt=water;spB=b;spS=s;toBig.gain.value=b;toSmall.gain.value=s;air.frequency.value=water?620:20000;return;}
    if(Math.abs(b-spB)>0.01){spB=b;toBig.gain.setTargetAtTime(b,t,0.4);}if(Math.abs(s-spS)>0.01){spS=s;toSmall.gain.setTargetAtTime(s,t,0.3);}
    if(water!==wt){wt=water;air.frequency.setTargetAtTime(water?620:20000,t,water?0.03:0.08);}
  }
  document.addEventListener('visibilitychange',()=>{if(ac&&ac.suspend&&!ac.startRendering){const r=document.hidden?ac.suspend():ac.resume();if(r&&r.catch)r.catch(()=>{});}}); // nobody looks: no wind, no engine
  function toggleMute(){muted=!muted;keep('sound',muted?'0':'1');return muted;}
  return {raw:()=>{const a=ctx();return a?{ac:a,master}:null;},tone,noise,voice,loop,from,space,side,toggleMute,get muted(){return muted;},get made(){return made;},get loops(){return [...LOOPS.keys()].filter(k=>!LOOPS.get(k).z);},
    use(a){spB=spS=wt=-1;build(a);}}; // for the tests: play into a file instead of the speaker
})();
const RND=(a,b)=>a+Math.random()*(b-a);
function splashSound(v,p){ // v 0..1: how hard something falls into the water
  const o={p};SND.noise({...o,f:700+700*v,q:0.5,dur:0.25+0.45*v,vol:0.16+0.4*v,type:'lowpass',atk:0.012,sweep:0.3});SND.noise({...o,f:2600,q:0.6,dur:0.14+0.3*v,vol:0.08+0.2*v,atk:0.02,sweep:0.5});if(v>0.5)SND.tone({...o,f:95,dur:0.16,vol:0.3*v,slide:0.5});
  for(let i=0;i<3+v*7;i++){const f=RND(500,1500);SND.tone({...o,f,dur:RND(0.03,0.07),vol:0.03+0.05*v,slide:RND(1.3,1.9),at:0.06+Math.random()*(0.2+0.5*v)});}
}
function bubbleSound(n,v,at=0){let t=at;for(let i=0;i<n;i++){t+=RND(0.02,0.11);SND.tone({dry:true,f:RND(260,720),dur:RND(0.035,0.09),vol:v*RND(0.5,1),slide:RND(1.35,2),atk:0.006,at:t});}}
function creakSound(f,dur,vol,at=0,up=1){SND.voice({f:[f,f*1.12*up,f*0.94,f*1.2*up],dur,vol,rough:0.5,type:'sawtooth',fm:[[f*5,7,1],[f*9,9,0.7],[f*15,8,0.3]],at,atk:0.03,k:3});}

function matOf(t){
  if(t===GLASS||t===ICE||isSG(t))return 'glass';if(t>=COPO&&t<=SLANT)return t===AMETH||t===BUDAM||isClus(t)?'gem':t===COPO?'stone':isCop(t)||isBulb(t)||t<AMETH||t===SLANT?'metal':t===SCULK||isSens(t)||isShri(t)?'grass':'stone';
  if(STI[t]||SLI[t])return matOf(MATS[(STI[t]||SLI[t])[0]]);
  if(t===BPLANK||t===SPLANK)return 'wood';if(isCarpet(t))return 'wool';if(t===LANT||t===LANTH||isHopper(t))return 'metal';if(t===NOTE||t===JUKE||isLect(t)||t===SCAF||isBann(t)||isFrame(t)||isPaint(t)||isStand(t))return 'wood';if(isVine(t)||t===LILY||t===SLIMEB)return 'grass';if(t===SPONGE||t===WSPONGE)return 'grass';if(t===SEALAN)return 'glass';
  if(t>=IDOORB&&t<IDOORT+8)return 'metal';
  if(t===SHELF||(t>=CSTEM&&t<=WPLANK)||isComp(t)||t===CAMP||(t>=BHIVE&&t<OBSV)||t===MELON||isDays(t))return 'wood';if(isCake(t)||isCandle(t))return 'wool';if(t>=BNEST&&t<BHIVE)return 'grass';
  if(t===CNYL||t===WNYL)return 'dirt';if(t>=CWART&&t<=SHROOM)return 'grass';
  if(t===HAY)return 'grass';
  if(isTrunk(t)||t===BAMB||isPlank(t)||t===PUMPKIN||t===CRAFT||isChest(t)||isDoor(t)||isLadder(t)||t===FENCE||t===TORCH||(t>=TORCHW&&t<TORCHW+4))return 'wood';
  if(t===FARM||t===FARMW)return 'dirt';
  if(CROSS(t)||t===GRASS||t===DRYGRASS||isLeafB(t)||t===PETAL)return 'grass';
  if(t===SAND)return 'sand';
  if(t===DIRT||t===GRAVEL)return 'dirt';
  if(t===SNOW||t===TNT||(t>=WOOLW&&t<=WOOLK))return 'wool';
  if(t===NETHERRACK)return 'dirt';
  if(isWaterAny(t))return 'water';
  if(isLavaAny(t))return 'lava';
  if(t===IRONBLK||t===GOLDBLK||t===DIAMONDBLK||t===NBLK)return 'metal';
  if(t===WATER)return 'water';
  if(t===LAVA)return 'lava';
  return 'stone';
}
function blockSound(t,action,p){ // step, hit (while digging), break, place; p: where, if it is not right here
  if(p)return SND.from(p[0]+0.5,p[1]+0.5,p[2]+0.5,()=>blockSound(t,action),true);
  const r=RND,brk=action==='break',step=action==='step',hit=action==='hit',V=step?0.24:hit?0.3:brk?0.62:0.5,m=matOf(t);
  const N=(f,q,dur,vol,o)=>SND.noise({f,q,dur,vol:V*vol,...o}),T=(f,dur,vol,o)=>SND.tone({f,dur,vol:V*vol,...o});
  const bits=(n,f0,f1,q,vol,len,o)=>{for(let i=0;i<n;i++)N(r(f0,f1),q,r(0.018,0.045),vol*r(0.4,1),{at:0.02+Math.random()*len,...o});}; // pieces that fall
  const thud=(f,vol)=>T(f*r(0.92,1.08),0.09,vol,{slide:0.55});
  if(t===GRAVEL){N(r(500,700),0.7,0.07,0.6,{type:'lowpass'});bits(step?6:brk?14:9,1300,4200,2,step?0.8:0.7,step?0.1:0.2);return;}
  if(t===SNOW){N(r(700,900),0.6,step?0.13:0.18,1,{atk:0.03,sweep:1.5});bits(step?5:9,1200,2600,1.5,0.5,0.12);return;}
  if(m==='stone'){
    if(step){N(r(1500,2100),1.3,0.03,0.75);thud(135,0.6);N(r(2300,2900),1.6,0.022,0.4,{at:r(0.05,0.07)});} // heel, then toe
    else{N(r(1100,1500),0.9,brk?0.09:0.05,1);thud(brk?85:110,0.9);N(r(2600,3400),2,0.03,0.45,{at:0.008});if(brk)bits(8,900,3200,2.4,0.6,0.26);}
  }else if(m==='metal'){
    const f=r(560,640);for(const [k,l,d] of [[1,0.45,0.2],[2.76,0.35,0.13],[5.4,0.18,0.07]])T(f*k,step?d*0.5:d*(brk?2:1.5),l*(step?0.5:1),{type:'triangle'});N(r(2600,3200),1.2,0.025,0.7);thud(120,0.6);
  }else if(m==='gem'){
    const q=[523,587,659,784,880,1047][Math.random()*6|0];T(q*2,step?0.35:0.8,0.5);T(q*3.01,0.4,0.18,{at:0.02});if(brk)for(let i=0;i<4;i++)T(q*[2,2.5,3,4][i],0.6,0.25,{at:0.04+i*0.05});if(!step)N(3000,1,0.05,0.4);
  }else if(m==='wood'){
    const f=r(135,170)*(step?1.05:1);T(f,0.075,1,{type:'triangle',slide:0.8});T(f*2.4,0.05,0.5,{type:'triangle',slide:0.85});T(f*4.1,0.03,0.25,{type:'triangle'});N(r(900,1200),1,0.025,0.5);
    if(step)T(f*1.25,0.05,0.4,{type:'triangle',at:r(0.05,0.07)});else if(brk){N(1900,0.8,0.06,0.7,{at:0.03});T(f*1.5,0.07,0.7,{type:'triangle',at:0.055,slide:0.8});bits(5,1200,2600,3,0.5,0.2);}
  }else if(m==='grass'){
    N(r(2600,3600),0.6,step?0.09:0.14,0.75,{atk:0.018,sweep:0.7});N(r(1500,2000),0.7,0.06,0.4,{at:r(0.04,0.06),atk:0.01});N(420,0.7,0.07,step?0.5:0.8,{type:'lowpass'});if(brk)bits(5,2200,4600,1.4,0.4,0.16);
  }else if(m==='dirt'){
    N(r(420,560),0.6,step?0.09:0.12,step?2:1.1,{type:'lowpass'});N(r(1300,1800),0.8,0.05,step?0.7:0.35,{at:0.012});thud(95,step?0.35:0.6);if(brk)bits(6,700,1800,1.3,0.45,0.18);
  }else if(m==='sand'){
    N(r(1500,2000),0.45,step?0.12:0.2,0.75,{atk:0.022,sweep:0.55});N(r(3500,4500),0.6,step?0.09:0.15,0.3,{atk:0.03});if(!step)N(300,0.7,0.09,0.7,{type:'lowpass'});
  }else if(m==='wool'){
    N(330,0.6,step?0.09:0.13,step?2:1.6,{type:'lowpass',atk:0.01});if(!step)N(1300,0.7,0.09,0.2,{atk:0.02});
  }else if(m==='glass'){
    if(brk){N(4200,0.6,0.2,0.9,{type:'highpass'});for(let i=0;i<8;i++)T(r(1900,5200),r(0.06,0.2),r(0.15,0.4),{type:'triangle',at:Math.random()*0.28});}
    else if(step){N(1900,1.2,0.035,1.3);T(r(1500,1800),0.06,0.4);thud(150,0.4);}
    else{T(r(1300,1500),0.14,0.7,{type:'triangle',slide:0.96});T(r(2900,3300),0.09,0.3,{at:0.004});N(3000,1,0.02,0.5);}
  }else if(m==='water'){
    N(900,0.6,0.32,1.1,{type:'lowpass',atk:0.03,sweep:0.35});for(let i=0;i<5;i++)T(r(380,900),r(0.05,0.1),0.35,{slide:r(1.3,1.8),at:i*0.05+Math.random()*0.04});
  }else if(m==='lava'){
    T(75,0.3,0.9,{vibF:11,vibD:25,slide:0.7});N(240,0.8,0.3,0.8,{type:'lowpass'});for(let i=0;i<3;i++)T(r(110,190),0.09,0.6,{slide:1.5,at:0.06+Math.random()*0.25});
  }
}
function mobVoice(kind,vol,hurt,pm,at){ // every call is a little different: pitch, length, how often
  if(at&&at.x!==undefined)return SND.from(at.x,(at.y||0)+(at.h||1)*0.8,at.z,()=>mobVoice(kind,vol,hurt,pm));
  const r=RND,p=(hurt?1.2:1)*(pm||1)*r(0.92,1.09),L=r(0.85,1.2),V=(f,dur,k,o)=>SND.voice({f:f.map(q=>q*p),dur:dur*L,vol:vol*k,...o}),N=(f,q,dur,k,o)=>SND.noise({f,q,dur,vol:vol*k,...o}),T=(f,dur,k,o)=>SND.tone({f:f*p,dur,vol:vol*k,...o}),some=(a,b)=>a+(Math.random()*(b-a+1)|0);
  if(kind==='cow'){
    if(hurt)V([120,175,130],0.45,1,{fm:[[500,5,1,800],[1100,6,0.6]],rough:0.12,br:0.1});
    else V([80,112,118,108,82],1.25,1.1,{atk:0.2,fm:[[260,5,1,520],[720,6,0.6,980],[2300,8,0.12]],rough:0.06,br:0.05});
  }else if(kind==='sheep'){
    V(hurt?[400,460,390]:[330,362,350,318],hurt?0.4:0.75,0.95,{vib:[8.5,p*22,0.45],atk:0.05,fm:[[780,4,1,980],[1650,6,0.7],[2700,7,0.3]],br:0.08,rough:0.04});
  }else if(kind==='pig'){
    if(hurt)V([620,1050,960,700],0.5,0.8,{fm:[[1300,3,1],[2600,4,0.6]],rough:0.25,br:0.15});
    else{let t=0;for(let i=some(1,3);i--;t+=r(0.17,0.3))V([92,138,88],0.17,1.1,{at:t,rough:0.4,br:0.5,fm:[[380,3,1,560],[1150,4,0.55]]});}
  }else if(kind==='chicken'){
    if(hurt)V([700,1050,620],0.22,0.8,{fm:[[1300,4,1],[2600,5,0.6]],rough:0.1});
    else{let t=0;const n=some(2,5);for(let i=0;i<n;i++,t+=r(0.12,0.24))V([420,610,400],0.07,0.7,{at:t,fm:[[1000,4,1],[2300,5,0.5]],rough:0.06});if(Math.random()<0.4)V([480,900,780,560],0.34,0.8,{at:t,fm:[[1100,4,1,1500],[2500,5,0.5]],rough:0.06});}
  }else if(kind==='zombie'){
    if(hurt)V([150,190,110],0.35,1,{rough:0.4,br:0.4,fm:[[600,4,1],[1200,5,0.6]]});
    else V([92,r(105,135),r(80,110),68],r(0.9,1.5),1.1,{atk:0.18,rough:0.45,br:0.35,fm:[[340,4,1,r(500,720)],[900,5,0.6,r(700,1100)],[2400,7,0.15]]});
  }else if(kind==='skeleton'||kind==='wskel'){
    const k=kind==='wskel'?0.55:1;for(let i=0,t=0,n=hurt?4:some(5,9);i<n;i++,t+=r(0.03,0.09)){const f=r(700,1700)*k;N(f,14,0.05,2.2*r(0.5,1),{at:t});T(f*1.02,0.03,0.4,{type:'triangle',at:t});}if(!hurt&&Math.random()<0.4)N(1400*k,1.5,0.5,0.25,{atk:0.2});
  }else if(SPIDERS.has(kind)){
    if(kind==='cspider')vol*=0.8;N(hurt?5200:3800,1.6,hurt?0.18:0.5,0.9,{atk:0.05,sweep:0.6});for(let i=0,n=some(4,8);i<n;i++)N(r(1800,2800)*p,9,0.02,1.1,{at:0.05+i*r(0.03,0.05)});
  }else if(kind==='creeper'){
    N(3600,0.5,0.25,1,{type:'highpass',sweep:0.6});if(hurt)V([140,90],0.2,0.7,{rough:0.6,br:0.8,fm:[[700,3,1]]});
  }else if(kind==='enderman'){
    if(hurt)V([700,380,900,240],0.4,0.8,{rough:0.3,fm:[[900,3,1],[1900,4,0.6]]});
    else{V([230,410,180,120],r(0.6,1),0.9,{atk:0.12,vib:[5,p*30],fm:[[500,4,1,1300],[1400,5,0.6,600]],rough:0.12});V([116,205,92,60],0.8,0.6,{atk:0.2,fm:[[300,4,1]],at:0.05});}
  }else if(kind==='wolf'){
    if(hurt)V([900,1250,820],0.32,0.6,{type:'triangle',atk:0.03});
    else for(let i=0,t=0,n=some(1,3);i<n;i++,t+=r(0.2,0.34))V([260,430,210],0.13,1.1,{at:t,atk:0.008,rough:0.22,br:0.4,fm:[[650,3,1,900],[1500,4,0.7]]});
  }else if(kind==='cat'){
    if(hurt)V([700,1150,640],0.35,0.8,{rough:0.2,br:0.3,fm:[[1500,4,1],[2900,5,0.6]]});
    else V([460,720,760,640,430],0.6,0.75,{atk:0.07,fm:[[700,4,1,1350],[2100,6,0.6,1500],[3300,7,0.2]],rough:0.02});
  }else if(kind==='fox'){
    if(hurt)V([900,1300,700],0.25,0.7,{rough:0.2,fm:[[1600,3,1]]});else for(let i=0,t=0,n=some(2,4);i<n;i++,t+=r(0.15,0.24))V([520,820,430],0.1,0.8,{at:t,atk:0.008,rough:0.15,br:0.2,fm:[[1000,3,1],[2300,4,0.6]]});
  }else if(kind==='parrot'){
    for(let i=0,t=0,n=hurt?1:some(2,5);i<n;i++,t+=r(0.12,0.22)){const f=r(900,1700);V([f,f*r(1.2,1.7),f*0.8],0.11,0.5,{at:t,rough:0.12,fm:[[2100,3,1],[3600,4,0.7]]});}
  }else if(kind==='panda'){
    V(hurt?[420,520,350]:[260,330,290,230],0.4,0.7,{vib:[10,p*14],fm:[[700,4,1],[1500,5,0.5]],br:0.08});
  }else if(kind==='rabbit'){
    for(let i=0;i<(hurt?1:2);i++)T(hurt?1900:1250,0.06,0.35,{type:'triangle',slide:hurt?0.6:1.25,at:i*0.1});
  }else if(kind==='bee'){
    V(hurt?[290,340,300]:[196,214,204,220,200],0.75,0.42,{atk:0.15,vib:[23,p*16,0.3],fm:[[600,2,1],[1500,3,0.5]]});
  }else if(kind==='horse'){
    if(hurt)V([480,900,700],0.45,0.9,{rough:0.2,vib:[15,60],fm:[[1200,3,1],[2400,4,0.5]]});
    else{V([420,860,780,640,520,330],1.25,0.85,{atk:0.08,vib:[12.5,p*52,0.25],fm:[[900,3,1,1300],[2300,4,0.5]],rough:0.06,br:0.08});N(420,1.2,0.35,1,{at:1.2*L,atk:0.04});}
  }else if(kind==='villager'){
    if(hurt)V([210,260,170],0.28,1,{fm:[[600,5,1],[1100,6,0.6]],rough:0.05});
    else{const f=r(118,142);V([f,f*r(1.1,1.35),f*r(0.85,1.05)],r(0.28,0.45),1,{fm:[[280,5,1,430],[850,7,0.4],[2300,8,0.12]]});if(Math.random()<0.7)V([f*1.1,f*0.95,f*r(0.8,1.2)],r(0.18,0.3),0.8,{at:r(0.36,0.5),fm:[[380,5,1,300],[1000,7,0.4]]});}
  }else if(kind==='witch'){
    for(let i=0,t=0,n=hurt?1:some(3,6);i<n;i++,t+=r(0.11,0.16))V([560-i*30,430-i*28],0.11,0.85,{at:t,rough:0.12,br:0.15,fm:[[900,4,1],[2100,5,0.7]]});
  }else if(kind==='ravager'){
    V(hurt?[120,170,90]:[58,98,84,46],hurt?0.5:1.2,1.3,{atk:0.1,rough:0.7,br:0.5,fm:[[260,3,1,520],[900,4,0.6],[1700,5,0.2]]});
  }else if(RAIDERS.has(kind)){
    const f=kind==='evoker'?170:kind==='vindic'?112:135;V(hurt?[f*1.4,f*1.8,f]:[f,f*1.2,f*0.8],0.28,1.05,{rough:0.12,fm:[[480,5,1,650],[1150,6,0.6]]});if(!hurt&&Math.random()<0.6)V([f*0.95,f*0.75],0.2,0.8,{at:0.33,fm:[[420,5,1],[950,6,0.5]]});
  }else if(kind==='piglin'||kind==='zpig'||kind==='hoglin'){
    const q=kind==='hoglin'?0.58:1,z=kind==='zpig'?0.55:0.3;let t=0;for(let i=hurt?1:some(2,3);i--;t+=r(0.17,0.28))V((hurt?[260,420,220]:[128,176,108]).map(f=>f*q),0.17,1.1,{at:t,rough:z,br:0.45,fm:[[480*q,3,1,700*q],[1350*q,4,0.6]]});
  }else if(kind==='strider'){
    V(hurt?[520,380]:[300,420,340,470],0.45,0.75,{type:'triangle',vib:[11,p*38],fm:[[600,2,1],[1400,3,0.7]]});
  }else if(kind==='ghast'){
    if(hurt)V([820,1250,1000],0.5,0.8,{type:'triangle',rough:0.12});else V([560,820,760,610,450],r(1,1.7),0.5,{type:'triangle',atk:0.2,vib:[6.5,p*46],rough:0.04,br:0.03});
  }else if(kind==='hghast'){
    V(hurt?[620,760]:[400,540,470,610],0.6,0.62,{type:'triangle',atk:0.08,vib:[6,p*22]});
  }else if(kind==='blaze'){
    N(1500,0.7,0.6,0.9,{atk:0.12,sweep:0.6});V(hurt?[420,260]:[190,250,170],0.4,0.6,{rough:0.3,br:0.6,fm:[[900,4,1],[2600,5,0.7]]});
  }else if(kind==='breeze'){
    N((hurt?1500:900)*p,2,0.5,1,{atk:0.08,sweep:1.8});T(460,0.3,0.35,{slide:1.6,vibF:9,vibD:40});
  }else if(kind==='golem'){
    const f=r(150,185);for(const [k,l,d] of [[1,0.8,0.5],[2.76,0.5,0.35],[5.4,0.25,0.2]])T(f*k,d,l,{type:'triangle'});N(1800,1,0.05,0.8);if(!hurt)creakSound(70,0.35,vol*0.4,0.12);
  }else if(kind==='warden'){
    V([44,66,58,36],1.4,1.5,{atk:0.2,rough:0.6,br:0.4,fm:[[170,3,1,300],[620,4,0.5]]});N(140,0.7,1.1,0.7,{type:'lowpass',atk:0.2});for(let i=0;i<4;i++)N(r(700,1100),9,0.03,0.7,{at:0.2+i*0.09});
  }else if(kind==='wither'){
    for(const k of [1,1.19,0.75])V((hurt?[190,140]:[96,120,70]).map(f=>f*k),hurt?0.5:1.3,0.55,{atk:0.06,rough:0.4,br:0.25,fm:[[400,3,1,700],[1300,4,0.5]],at:(k-0.7)*0.1});N(300,0.7,0.6,0.5,{type:'lowpass'});
  }else if(kind==='guardian'){
    V(hurt?[190,120]:[250,140,260],0.45,0.9,{type:'triangle',vib:[18,p*40],fm:[[500,2,1],[1200,3,0.5]]});N(700*p,2,0.25,0.5,{sweep:0.5});
  }else if(kind==='shark'){
    N(hurt?500:300,0.8,0.24,1,{type:'lowpass',sweep:0.4});T(hurt?90:70,0.25,0.8,{type:'triangle',slide:0.5});if(!hurt)for(let i=0;i<4;i++)N(r(1500,2300),4,0.035,0.9,{at:0.05+i*0.04});
  }else if(kind==='turtle'){
    N((hurt?1100:620)*p,0.9,hurt?0.25:0.7,0.7,{atk:hurt?0.02:0.2,sweep:0.55});if(hurt)T(210*p,0.2,0.5,{type:'triangle',slide:0.7});
  }else if(kind==='dolphin'){
    if(!hurt)for(let i=0,n=some(5,14),t=0;i<n;i++,t+=r(0.018,0.045))N(r(4200,6400)*p,7,0.012,0.8,{at:t});
    for(let i=0,n=hurt?1:some(1,3),t=hurt?0:0.35;i<n;i++,t+=r(0.2,0.4)){const f=r(2300,3400)*p;T(f,r(0.12,0.2),0.42,{type:'sine',slide:r(1.4,2),at:t});T(f*1.7,r(0.1,0.18),0.3,{type:'sine',slide:r(0.55,0.8),at:t+0.15});}
  }else if(SEAKIND.has(kind)){
    if(hurt){N(800,1,0.1,0.6,{type:'lowpass'});N(420,0.7,0.2,0.4,{type:'lowpass',at:0.05});}
  }else if(isBlob(kind)){
    N(300,1,0.22,1,{type:'lowpass',sweep:0.5});T(120,0.13,0.6,{slide:0.6});for(let i=0;i<3;i++)T(r(170,330),0.06,0.4,{slide:1.6,at:0.03+Math.random()*0.12});
  }else if(kind==='shulker'){
    creakSound(150*p,0.3,vol*0.5);T(300,0.08,0.4,{type:'triangle',slide:0.6,at:0.24});
  }else V([260*p,330*p,210*p],0.2,0.6,{fm:[[800,3,1],[1700,4,0.5]]});
}
// ---- what one hears without anybody doing something: wind, waves, birds, crickets, dripping caves, the deep ----
const AMBI=(()=>{
  const RAYS=Array.from({length:24},(_,i)=>{const y=1-(i+0.5)/12,q=Math.sqrt(1-y*y),a=i*2.39996;return [Math.cos(a)*q,y,Math.sin(a)*q];}),hit=new Float32Array(24).fill(30),WHO=new Map();
  let ri=0,t=0,slow=0,gust=0.4,gustTo=0.4,birdT=3,crickT=1,oddT=20,dripT=5,waveT=1,bubT=3,whaleT=30,rumT=0,breath=0,wet=false,wetT=0,spots=[],spotT=0,big=0,small=0,st={};
  const r=RND,around=(d,up)=>{const a=Math.random()*6.283;return [P.x+Math.cos(a)*d,P.y+up,P.z+Math.sin(a)*d];};
  function bird(p,k){ // six songs, each place in the world has its own birds
    const T=(f,dur,vol,o)=>SND.tone({p,f,dur,vol:vol*0.055,atk:0.012,...o});let at=0;
    if(k===0)for(let i=0,n=3+Math.random()*4;i<n;i++,at+=0.16)T(r(2900,3300),0.1,1,{at,slide:i%2?0.75:1.3});
    else if(k===1)for(let i=0;i<2;i++){T(2350,0.24,1,{at,slide:0.98});T(1880,0.34,1,{at:at+0.27,slide:0.98});at+=0.9;}
    else if(k===2)for(let i=0,n=9+Math.random()*9;i<n;i++,at+=0.055)T(3900-i*60,0.045,0.8,{at,slide:0.8});
    else if(k===3)for(let i=0;i<3;i++,at+=0.38){T(1500,0.13,1,{at,slide:1.7});T(2500,0.12,0.8,{at:at+0.14,slide:0.7});}
    else if(k===4)for(let i=0,n=2+Math.random()*3;i<n;i++,at+=0.3)T(4300,0.16,0.7,{at,vibF:32,vibD:420});
    else for(let i=0;i<2;i++,at+=1.1){T(620,0.3,1.3,{at,slide:1.06,atk:0.05});T(520,0.5,1.3,{at:at+0.36,slide:0.95,atk:0.06});}
  }
  function sense(){ // four times a second: where are we
    const X=Math.floor(P.x),Y=Math.floor(P.y+P.eye),Z=Math.floor(P.z),ab=!!modHook('inside');
    st.sky=ab?0:DIM===1?0:getLight(X,Y,Z)>>4;st.ab=ab;st.day=AMB.value;st.bio=DIM===0?biomeAt(X,Z):-1;st.water=eyeFluid()===WATER;st.deep=SEA-P.y;st.land=DIM===0&&heightAt(X,Z)>=SEA;
    st.high=Math.max(0,Math.min(1,(P.y-SEA-14)/90));
    let n=0,m=0;for(let i=0;i<24;i++){if(hit[i]<29)n++;m+=hit[i];}n/=24;m/=24;
    st.room=n;st.size=m;const shut=Math.max(0,Math.min(1,(n-0.66)/0.26)),wide=Math.max(0,Math.min(1,(m-2.6)/7));
    big=ab?0.03:st.water?0.12:shut*wide*0.75;small=ab?0.4:st.water?0:shut*(1-wide)*0.34;
    SND.space(big,small,st.water);
  }
  function probe(){ // is there falling water, lava or a fire near? A few looks a second are enough
    for(let i=0;i<26;i++){const x=Math.floor(P.x+r(-9,9)),y=Math.floor(P.y+r(-5,6)),z=Math.floor(P.z+r(-9,9)),b=getBlock(x,y,z);let k='';
      if(isWaterAny(b)&&!isSrc(b)&&isWaterAny(getBlock(x,y-1,z)))k='fall';else if(isLavaAny(b)&&getBlock(x,y+1,z)===AIR)k='lava';else if(b===CAMP||(b>=FURNL&&b<FURNL+4))k='fire';
      if(k&&!spots.some(s=>s.k===k&&Math.hypot(s.x-x,s.y-y,s.z-z)<5)&&spots.length<6)spots.push({k,x,y,z,b,t:0});}
    spots=spots.filter(s=>Math.hypot(s.x-P.x,s.y-P.y,s.z-P.z)<13&&(b=>s.k==='fall'?isWaterAny(b)&&!isSrc(b):s.k==='lava'?isLavaAny(b):b===s.b)(getBlock(s.x,s.y,s.z)));
  }
  function friends(dt){ // the steps of the others
    for(const q of REM.values()){
      let w=WHO.get(q.id);if(!w)WHO.set(q.id,w={x:q.x,z:q.z,d:0});const d=Math.hypot(q.x-w.x,q.z-w.z);w.x=q.x;w.z=q.z;
      if(!q.active||q.dim!==DIM||d>3||q.sit||q.j||!near(q.x,q.z,20)||Math.abs(q.y-P.y)>9){w.d=0;continue;}
      w.d+=d;if(w.d<(q.swim?3.2:2.1))continue;w.d=0;const x=Math.floor(q.x),z=Math.floor(q.z),b=getBlock(x,Math.floor(q.y-0.4),z);
      if(isWaterAny(getBlock(x,Math.floor(q.y+0.3),z)))SND.from(q.x,q.y,q.z,()=>SND.noise({f:520,q:0.6,dur:0.5,vol:0.14,type:'lowpass',atk:0.08,sweep:0.5}),true);else if(isSolid(b))blockSound(b,'step',[q.x-0.5,q.y-0.5,q.z-0.5]);
    }
    if(WHO.size>REM.size+8)for(const k of WHO.keys())if(!REM.has(k))WHO.delete(k);
  }
  function update(dt){
    if(!started||SND.muted||document.hidden){if(t>0){t=0;for(const k of SND.loops)SND.loop(k,0,300);}return;}
    const q=RAYS[ri];{let d=1;const y=P.y+P.eye;while(d<30&&!isOpaque(getBlock(Math.floor(P.x+q[0]*d),Math.floor(y+q[1]*d),Math.floor(P.z+q[2]*d))))d++;hit[ri]=d;ri=(ri+1)%24;}
    if((t-=dt)<=0){t=0.25;sense();}
    if(st.sky===undefined)return;
    friends(dt);
    // the ears go under, or come up
    if(st.water!==wet&&(wetT-=dt)<=0){wet=st.water;wetT=0.3;SND.noise({dry:true,f:wet?500:1300,q:0.5,dur:wet?0.6:0.35,vol:0.14,type:'lowpass',atk:0.02,sweep:wet?0.4:1.6});if(wet)bubbleSound(7,0.07);}
    const open=st.sky/15,sea=DIM===0&&!st.land;
    if((slow-=dt)<=0){slow=r(1.5,5);gustTo=r(0.15,1);}gust+=(gustTo-gust)*Math.min(1,dt*0.6);
    // wind, rain, the deep
    if((rumT-=dt)<=0){rumT=0.2;
      const wind=st.water||st.ab?0:DIM===2?0.05:DIM===1?0.035:open*(0.018+0.05*st.high+(sea?0.018:0)+0.05*stormLvl+0.012*rainLvl);
      SND.loop('wind',wind*(0.35+gust),DIM===1?150:260+420*gust+300*st.high,'bandpass',0.7);
      SND.loop('howl',st.water||st.ab||DIM!==0?0:open*(st.high*0.02+stormLvl*0.018)*Math.max(0,gust-0.45)*2,620+500*gust,'bandpass',7);
      const rain=DIM===0&&st.bio!==B_TUNDRA&&st.bio!==B_DESERT?rainLvl:0,roof=st.sky>=6?1:Math.max(0.1,st.sky/9);
      SND.loop('rain',st.ab?0:rain*(st.water?(st.deep<8?0.05:0):0.05*(0.4+0.6*roof)*(1+stormLvl*0.6)),st.sky>=13?1500:620,'lowpass',0.3);
      SND.loop('hiss',st.water||st.ab||st.sky<9?0:rain*0.02,5200,'highpass',0.3);
      SND.loop('_deep',st.water||st.ab?(st.ab?0.12:0.3)*Math.min(1,0.3+Math.max(0,st.deep)/50)*(0.7+0.5*gust):0,70+40*gust,'lowpass',1.1);
      const f=spots.filter(s=>s.k==='fall').sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y,a.z-P.z)-Math.hypot(b.x-P.x,b.y-P.y,b.z-P.z))[0],fd=f?Math.hypot(f.x-P.x,f.y-P.y,f.z-P.z):0;
      SND.loop('fall',f?0.09/(1+fd*0.35):0,1100,'lowpass',0.3,f?[f.x+0.5,f.y,f.z+0.5]:undefined);
      SND.loop('lava',spots.some(s=>s.k==='lava')?0.07:DIM===1?0.03:0,95,'lowpass',0.8);
    }
    if((spotT-=dt)<=0){spotT=0.3;probe();for(const s of spots){if(s.k==='lava'&&Math.random()<0.16)SND.from(s.x+0.5,s.y+1,s.z+0.5,()=>{SND.tone({f:r(90,190),dur:0.12,vol:0.22,slide:1.7});if(Math.random()<0.4)SND.noise({f:900,q:0.7,dur:0.25,vol:0.06});},true);
      if(s.k==='fire')SND.from(s.x+0.5,s.y+0.5,s.z+0.5,()=>{SND.noise({f:380,q:0.6,dur:0.5,vol:0.05,type:'lowpass',atk:0.15});if(Math.random()<0.6)for(let i=0;i<2;i++)SND.noise({f:r(1500,4200),q:3,dur:0.02,vol:0.12*Math.random(),at:Math.random()*0.3});},true);}}
    if(st.water){
      const tank=ARMOR[1]&&ARMOR[1].t===TANK,fast=Math.hypot(P.vx,P.vz)>3.2;
      if(tank&&!dead){const o=breath;breath+=dt/(fast?3.1:4.6); // in: the valve hisses, out: bubbles past the ears
        if(Math.floor(o)!==Math.floor(breath)){SND.noise({dry:true,f:1700,q:1.1,dur:1.25,vol:0.055,atk:0.18,sweep:1.25});SND.noise({dry:true,f:420,q:1.6,dur:1.1,vol:0.05,atk:0.15});}
        else if(Math.floor(o+0.5)!==Math.floor(breath+0.5)){SND.noise({dry:true,f:520,q:0.7,dur:1.3,vol:0.06,type:'lowpass',atk:0.06});bubbleSound(14,0.055,0.05);}
      }else if((bubT-=dt)<=0&&!dead){bubT=r(4,9);bubbleSound(3+Math.random()*4|0,0.045);if(survival&&air<4){for(const a of [0,0.17])SND.tone({dry:true,f:52,dur:0.13,vol:0.3,slide:0.6,at:a});bubT=1;}}
      if(DIM===0&&(oddT-=dt)<=0){oddT=r(5,16);
        if(st.deep<30&&st.day>0.3){for(let i=0;i<8;i++)SND.noise({dry:true,f:r(2600,5200),q:5,dur:0.012,vol:0.03*Math.random(),at:Math.random()*1.4});} // little shrimps snap on the reef
        else if(st.deep>28)SND.tone({dry:true,f:r(38,60),dur:r(2.5,4.5),vol:0.16,atk:1.1,slide:r(0.7,1.25)});}
      if(DIM===0&&sea&&st.deep>10&&(whaleT-=dt)<=0){whaleT=r(55,140);const p=around(40,-6);let at=0;for(let i=0;i<3;i++){const f=r(170,330),D=r(1.6,3);SND.voice({p,f:[f,f*r(1.1,1.8),f*r(0.7,1.2),f*r(0.6,0.9)],dur:D,vol:0.11,k:1,type:'triangle',atk:0.5,rough:0.015,at,dry:i===9});at+=D+r(0.2,0.8);}}
    }else if(!st.ab){
      if(DIM===0&&open>0.6&&st.land&&rainLvl<0.3){
        if(st.day>0.42&&st.bio!==B_DESERT&&st.bio!==B_TUNDRA&&P.y<SEA+90){if((birdT-=dt)<=0){birdT=st.bio===B_FOREST?r(1.6,6):r(4,13);bird(around(r(7,20),r(3,9)),(Math.floor(hash2(P.x>>6,P.z>>6)*6)+(Math.random()*3|0))%6);}}
        if(st.day<0.36&&st.bio!==B_TUNDRA){if((crickT-=dt)<=0){crickT=r(0.5,1.4);const k=Math.random()*3|0,a=k*2.1+hash2(P.x>>5,P.z>>5)*6,p=[P.x+Math.cos(a)*9,P.y,P.z+Math.sin(a)*9],f=3900+k*430;for(let c=0;c<2;c++)for(let i=0;i<3;i++)SND.tone({p,f,dur:0.026,vol:0.05,atk:0.006,at:c*0.24+i*0.034});}
          if((oddT-=dt)<=0){oddT=r(16,45);const p=around(16,6);if(st.bio===B_FOREST)for(const [f,at,d] of [[390,0,0.32],[370,0.5,0.16],[390,0.72,0.16],[360,0.95,0.6]])SND.tone({p,f,dur:d,vol:0.07,atk:0.05,at,slide:0.95});}}
      }
      if(DIM===0&&P.y>SEA-3&&P.y<SEA+22&&open>0.3&&(waveT-=dt)<=0){ // waves: from the side where the water is
        let x=0,z=0,w=0,l=0;for(let i=0;i<14;i++){const a=i*2.4,d=4+i*2,X=P.x+Math.cos(a)*d,Z=P.z+Math.sin(a)*d;if(heightAt(Math.floor(X),Math.floor(Z))<SEA-1){w++;x+=Math.cos(a);z+=Math.sin(a);}else l++;}
        waveT=r(2.6,4.8);if(w){const k=Math.min(1,w/5)*(l?1:0.5)*(1+stormLvl)*(0.6+0.5*open)/(1+Math.max(0,P.y-SEA-2)*0.12),n=Math.hypot(x,z)||1,p=[P.x+x/n*7,SEA,P.z+z/n*7];
          SND.noise({p,f:r(480,700),q:0.4,dur:r(2.8,4),vol:0.1*k,type:'lowpass',atk:1.1,sweep:0.5});if(l)SND.noise({p,f:2600,q:0.5,dur:1.9,vol:0.03*k,atk:0.7,at:0.9,sweep:0.6});}
      }
      if(DIM===0&&st.sky===0&&st.room>0.7&&P.y<SEA-6){ // a cave
        if((dripT-=dt)<=0){dripT=r(1.5,8);const p=around(r(3,10),2),f=r(850,1500);SND.tone({p,f,dur:0.05,vol:0.09,slide:1.5});SND.tone({p,f:f*0.6,dur:0.09,vol:0.05,slide:1.3,at:0.03});}
        if((oddT-=dt)<=0){oddT=r(40,110);const p=around(18,0);SND.tone({p,f:r(70,110),dur:4.5,vol:0.14,atk:1.6,slide:r(0.6,1.2),type:'triangle',filter:260});SND.noise({p,f:300,q:6,dur:4,vol:0.12,atk:1.5,sweep:0.7});}
      }
    }
  }
  return {update,bird,get st(){return {...st,big,small,spots:spots.length};}};
})();

// --- what you carry -------------------------------------------------------------
// A slot is null or {t:item, n:count, d:wear}. 0-8 is the hotbar. Creative and survival each have their own 36 slots.
const mk=(t,n,d,e)=>{const s={t,n:n||1,d:d||0};if(e)s.e=e;return s;}; // e: enchantments
const INVS=[Array(36).fill(null),Array(36).fill(null)],ARMOR=[null,null,null,null,null]; // the fifth is the shield
let SL=INVS[1],sel=0;
let spec=false,specV=14;const NOTHING=Array(36).fill(null); // only watching: flies through everything, carries and touches nothing, nobody sees one
const heldT=()=>SL[sel]?SL[sel].t:AIR;
const countOf=t=>SL.reduce((a,s)=>a+(s&&s.t===t?s.n:0),0);
function room(t){let n=0;for(const s of SL)n+=!s?maxStack(t):s.t===t?Math.max(0,maxStack(t)-s.n):0;return n;}
function give(t,n=1,d=0,list=SL,e=0){ // returns how many did not fit
  const m=maxStack(t);
  if(m>1)for(const s of list)if(n>0&&s&&s.t===t&&s.n<m){const k=Math.min(n,m-s.n);s.n+=k;n-=k;}
  for(let i=0;i<list.length&&n>0;i++)if(!list[i]){const k=Math.min(n,m);list[i]=mk(t,k,d,e);n-=k;}
  if(list===SL)invChanged();
  if(survival)goalItem(t);
  return n;
}
function giveOrDrop(t,n,d,e){const left=give(t,n,d,SL,e);if(left>0)spawnDrop(P.x,P.y+1.2,P.z,t,undefined,undefined,left,d,undefined,undefined,e);}
function useHeld(n=1){ // take from the selected slot (creative never runs out)
  const s=SL[sel];
  if(!survival||!s)return;
  s.n-=n;if(s.n<=0)SL[sel]=null;
  invChanged();
}
function swapHeld(t){ // one of the held stack turns into something else, e.g. bucket -> water bucket
  if(!survival)return;
  const s=SL[sel];
  if(s.n>1){s.n--;giveOrDrop(t,1,0);}else SL[sel]=mk(t);
  invChanged();
}
function wearHeld(n=1){
  const s=SL[sel];
  if(!survival||!s||!wearMax(s.t))return;
  const u=elv(s.e,1);if(u&&enchSet(s.t)&&Math.random()>1/(u+1))return;
  s.d+=n;
  if(s.d>=wearMax(s.t)){SL[sel]=null;SND.noise({f:1900,q:0.8,dur:0.16,vol:0.3});SND.tone({f:320,dur:0.14,vol:0.2,type:'square',slide:0.4});toast('Your '+NAMES[s.t]+' broke');}
  invChanged();
}
function dropHeld(all){
  if(modHook('inside')){toast('Not in here: it would end up in the sea');return;}
  const s=SL[sel];
  if(!s)return;
  const n=all?s.n:1;
  throwItem(s.t,n,s.d,s.e);
  if(survival)useHeld(n);
  swing();
}
function throwItem(t,n,d,e){
  const cp=Math.cos(pitch);
  spawnDrop(P.x-Math.sin(yaw)*0.4,P.y+P.eye-0.35,P.z-Math.cos(yaw)*0.4,t,-Math.sin(yaw)*cp*6,-Math.cos(yaw)*cp*6,n,d,1.4,Math.sin(pitch)*5+1.6,e);
  SND.tone({f:420,dur:0.07,vol:0.1,type:'triangle',slide:0.7});
}

// ---- pictures of blocks and items ----
const iconCache=new Map();
function iconOf(t){
  let cv=iconCache.get(t);
  if(cv)return cv;
  cv=document.createElement('canvas');cv.width=cv.height=32;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const src=ti=>[(ti&7)*16,(ti>>3)*16];
  if(FLAT(t)){const [x,y]=src(texOf(t,0));g.drawImage(atlasCv,x,y,16,16,0,0,32,32);}
  else{
    // a cube seen from a corner: right, left and top side
    const bs=(t===FENCE?[[0,0,0.36,0.25,1,0.64],[0.75,0,0.36,1,1,0.64],[0,0.75,0.42,1,0.93,0.58],[0,0.37,0.42,1,0.55,0.58]]:
      STI[t]?stairShape(3,0,-1,0):SHP[t]||FULL).slice().sort((a,b)=>(a[1]-b[1])||(a[0]+a[2]-b[0]-b[2]));
    const face=(ti,a,b,c,d,e,f,sx,sy,w,h,dark)=>{
      if(w<=0||h<=0)return;
      const [x,y]=src(ti);
      g.setTransform(a,b,c,d,e,f);g.drawImage(atlasCv,x+sx,y+sy,w,h,sx,sy,w,h);
      if(dark){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(0,0,0,'+dark+')';g.fillRect(sx,sy,w,h);g.globalCompositeOperation='source-over';}
    };
    const k=14/16,m=7/16,front=isChest(t)||isFurn(t);
    for(const b of bs){
      const [x0,y0,z0,x1,y1,z1]=b.map(v=>v*16),own=b[6];
      face(own||texOf(t,2),k,m,0,1,2-(b[5]-1)*14,8+(b[5]-1)*7,x0,16-y1,x1-x0,y1-y0,0.22);        // left: +Z
      face(own||(front?texOf(t,3):texOf(t,0)),k,-m,0,1,16+(b[3]-1)*14,15+(b[3]-1)*7,16-z1,16-y1,z1-z0,y1-y0,0.42);   // right: +X
      face(own||texOf(t,4),k,m,-k,m,16,1+(1-b[4])*16,x0,z0,x1-x0,z1-z0,0);                                          // top
    }
  }
  iconCache.set(t,cv);
  return cv;
}
function fillSlot(d,s,noCount){
  if(!s)return;
  const cv=document.createElement('canvas');cv.width=cv.height=32;cv.getContext('2d').drawImage(iconOf(s.t),0,0);
  d.appendChild(cv);
  if(s.e&&!isPot(s.t))d.classList.add('ench');if(s.e&4&&isPot(s.t))d.classList.add('splash');
  if(s.n>1&&!noCount){const c=document.createElement('span');c.className='cnt';c.textContent=s.n;d.appendChild(c);}
  if(s.d>0&&wearMax(s.t)){
    const w=document.createElement('i'),q=1-s.d/wearMax(s.t);w.className='wear';
    w.innerHTML='<b style="width:'+Math.round(q*100)+'%;background:hsl('+Math.round(q*120)+',85%,48%)"></b>';d.appendChild(w);
  }
}

// --- hotbar ------------------------------------------------------------------
const hotbarEl=$('hotbar'),nameEl=$('blockname');
let nameTimer=null,handShown=-1;
function buildHotbar(){
  hotbarEl.innerHTML='';
  for(let i=0;i<9;i++){
    const d=document.createElement('div');
    d.className='slot'+(i===sel?' sel':'');
    const n=document.createElement('span');
    n.className='num';n.textContent=i+1;
    fillSlot(d,SL[i],!survival);d.appendChild(n);
    d.addEventListener('click',()=>{if(!invOpen)select(i);});
    hotbarEl.appendChild(d);
  }
}
let invDirty=false;
function invChanged(){invDirty=true;}
function flushInv(){ // at most once per frame
  if(!invDirty)return;
  invDirty=false;
  if(survival)for(const s of SL)if(s)goalItem(s.t);
  buildHotbar();
  if(heldT()!==handShown)updateHandMesh();
  if(invOpen)renderInv();
}
function showName(t){
  nameEl.textContent=isPot(t)&&SL[sel]&&SL[sel].t===t?itemName(SL[sel]):NAMES[t]||'';
  nameEl.style.opacity=1;
  clearTimeout(nameTimer);
  nameTimer=setTimeout(()=>nameEl.style.opacity=0,850);
}
function select(i){
  sel=(i+9)%9;eatT=0;bowT=0;
  [...hotbarEl.children].forEach((s,j)=>s.classList.toggle('sel',j===sel));
  showName(heldT());
  updateHandMesh();
}

// --- chests and furnaces: their contents are part of the shared world -------------------
// Every column x,z has its own record (dimension number + 3); a cell is y*256+k. Slot s uses k=2s (item, count) and 2s+1 (wear).
const cget=(x,y,z,k)=>{const m=NET.chunk(DIM+3,x,z),c=m&&m.get(y*256+k);return c?c[0]:LOOT_AT.size?lootCell(x,y,z,k):0;};
const packT=o=>o?Math.min(o.t,WIDE)|(o.n-1)<<9:0,packD=o=>!o?0:o.t>WIDE?o.t-WIDE-1:Math.min(2047,o.d||0);
function unpack(v,d,e){let t=v&511;if(!t)return null;const w=t===WIDE&&TILES[d+WIDE+1]?d+WIDE+1:0;if(!w&&!TILES[t])return null;return mk(w||t,Math.min(maxStack(w||t),(v>>9)+1),w?0:d,e);}
const wideFix=o=>o&&o.t===WIDE&&TILES[(o.d|0)+WIDE+1]?{...o,t:(o.d|0)+WIDE+1,d:0}:o;
function lootCell(x,y,z,k){ // a chest nobody touched yet: what the world put in it
  const l=lootOf(['','n','e'][DIM]+x+','+y+','+z),o=l&&l[k<64?k>>1:k-64];
  if(o&&o.t>WIDE&&k<64&&k&1){const m=NET.chunk(DIM+3,x,z),q=m&&m.get(y*256+k-1);if(q&&(q[0]&511)!==WIDE)return 0;} // somebody keeps something else there: the wear is not ours to say
  return !o?0:k>=64?o.e||0:k&1?packD(o):packT(o);
}
function cput(x,y,z,k,v){if(cget(x,y,z,k)!==v)NET.edit(DIM+3,x*16+(k&15),y,z*16+(k>>4),v);}
const BOXK=210,boxId=c=>cget(c.x,c.y,c.z,BOXK)+cget(c.x,c.y,c.z,BOXK+1)*2048,itemBox=s=>(s.d|0)+(s.e|0)*2048;
const vkeyOf=(id,k)=>[16*(1000000+(id/350|0))+(k&15),1+id%350,k>>4];
function vget(id,k){const [x,y,z]=vkeyOf(id,k),m=NET.chunk(3,x>>4,z>>4),c=m&&m.get(y*256+k);return c?c[0]:0;}
function vput(id,k,v){if(vget(id,k)!==v)NET.edit(3,...vkeyOf(id,k),v);}
function vbox(id,s){return unpack(vget(id,s*2),vget(id,s*2+1),vget(id,64+s));}
function boxGet(c,s){
  if(getBlock(c.x,c.y,c.z)===SHBOX){const id=boxId(c);return id?vbox(id,s):null;}
  return unpack(cget(c.x,c.y,c.z,s*2),cget(c.x,c.y,c.z,s*2+1),cget(c.x,c.y,c.z,64+s));
}
function boxSet(c,s,o){
  if(getBlock(c.x,c.y,c.z)===SHBOX){const id=boxId(c);if(id){vput(id,s*2,packT(o));vput(id,s*2+1,packD(o));vput(id,64+s,o&&o.e||0);}return;}
  cput(c.x,c.y,c.z,s*2,packT(o));cput(c.x,c.y,c.z,s*2+1,packD(o));cput(c.x,c.y,c.z,64+s,o&&o.e||0);}
// A furnace needs nobody to watch it: from what was put in and when, every player works out the same state.
const furnNow=()=>Math.max(0,Date.now()/1000-EPOCH);
function furnGet(c){
  const g=k=>cget(c.x,c.y,c.z,k);
  return furnRun({in:boxGet(c,0),fuel:boxGet(c,1),out:boxGet(c,2),p:g(8)/100,b:g(9)/10,bt:g(10)/10},
    Math.max(0,Math.min(40000,furnNow()-(g(11)*32768+g(12)))));
}
const furnBurns=s=>s.b>0||!!(s.in&&SMELT[s.in.t]&&s.fuel&&FUEL[s.fuel.t]&&(!s.out||(s.out.t===SMELT[s.in.t]&&s.out.n<maxStack(s.out.t))));
function furnSet(c,s){
  boxSet(c,0,s.in);boxSet(c,1,s.fuel);boxSet(c,2,s.out);
  const t=Math.floor(furnNow());
  [Math.round(s.p*100),Math.round(s.b*10),Math.round(s.bt*10),Math.floor(t/32768),t%32768].forEach((v,i)=>cput(c.x,c.y,c.z,8+i,v));
  furnLook(c.x,c.y,c.z,s);
}
function furnLook(x,y,z,s){
  const b=getBlock(x,y,z);
  if(!isFurn(b))return;
  const want=(furnBurns(s)?FURNL:FURN)+(b-FURN)%4;
  if(want!==b)setBlockLive(x,y,z,want);
}
// A brewing stand works like a furnace: slots 0-2 the bottles, 3 what goes in, 4 blaze powder; cells 16-19 how far it is.
function brewGet(c){
  const g=k=>cget(c.x,c.y,c.z,k);
  return brewRun({b:[0,1,2].map(i=>boxGet(c,i)),ing:boxGet(c,3),fuel:boxGet(c,4),p:g(16)/100,ch:g(17)},Math.max(0,Math.min(40000,furnNow()-(g(18)*32768+g(19)))));
}
function brewSet(c,s){
  s.b.forEach((o,i)=>boxSet(c,i,o));boxSet(c,3,s.ing);boxSet(c,4,s.fuel);
  const now=furnNow(),t=Math.floor(now);
  [Math.round(Math.max(0,s.p-(now-t))*100),s.ch,Math.floor(t/32768),t%32768].forEach((v,i)=>cput(c.x,c.y,c.z,16+i,v));
}
function brewKeep(c){const s=brewGet(c);if(s.b.some((o,i)=>{const q=boxGet(c,i);return o&&q&&(o.t!==q.t||o.e!==q.e);}))brewSet(c,s);}
function spillBox(x,y,z,b){ // broken: what was inside falls out
  const c={x,y,z};let list=[];
  if(isFurn(b)){const s=furnGet(c);list=[s.in,s.fuel,s.out];for(let k=8;k<13;k++)cput(x,y,z,k,0);}
  else if(b===BREW){const s=brewGet(c);list=[...s.b,s.ing,s.fuel];for(let k=16;k<20;k++)cput(x,y,z,k,0);}
  else if(b===BEACON){cput(x,y,z,20,0);return;}
  else if(b===NOTE){cput(x,y,z,21,0);return;}
  else if(b===CAMP){list=[0,1,2,3].map(i=>boxGet(c,i));for(let k=30;k<38;k++)cput(x,y,z,k,0);}
  else if(isNest(b)){cput(x,y,z,26,0);if(!calmed(x,y,z)){angerBees(x,y,z);NET.event({t:'bees',x,y,z});}return;}
  else if(b===JUKE){ejectDisc(x,y,z);return;}
  else if(isFrame(b)){list=[boxGet(c,0)];cput(x,y,z,25,0);}
  else if(isPaint(b)){cput(x,y,z,25,0);return;}
  else if(isLect(b)){for(let p=0;p<PAGES;p++)if(pageText(x,y,z,p))writePage(x,y,z,p,'');return;}
  else if(isBann(b)){const v=cget(x,y,z,25);cput(x,y,z,25,0);if(v>>3&7)spawnDrop(x+0.5,y+0.4,z+0.5,v>>6?DYE+(v>>6)-1:BONEMEAL);return;} // the dye of the pattern comes back
  else if(isTsp(b)){cput(x,y,z,0,0);return;}
  else if(isStand(b))list=range(0,5).map(i=>boxGet(c,i));
  else if(b===SHBOX){
    const id=boxId(c),[a,,e]=vkeyOf(id,0),keep=survival||(id&&(!NET.chunk(3,a>>4,e>>4)||range(0,27).some(i=>vbox(id,i))));cput(x,y,z,BOXK,0);cput(x,y,z,BOXK+1,0);
    if(keep)spawnDrop(x+0.5,y+0.4,z+0.5,SHBOX,undefined,undefined,1,id%2048,undefined,undefined,id/2048|0);return;
  }
  else if(boxSlots(b))list=range(0,boxSlots(b)).map(i=>boxGet(c,i));
  else return;
  list.forEach((s,i)=>{if(s)spawnDrop(x+0.5,y+0.5,z+0.5,s.t,undefined,undefined,s.n,s.d,undefined,undefined,s.e);boxSet(c,i,null);});
}

// --- hoppers, dispensers, droppers, note blocks --------------------------------------------
const boxSlots=b=>isChest(b)||b===SHBOX?27:isHopper(b)?5:isDisp(b)?9:0;
const same=(a,b)=>a.t===b.t&&(a.d||0)===(b.d||0)&&(a.e||0)===(b.e||0);
function fillOne(o,s,n){ // adds up to n of s to what lies in a slot: [what lies there then, how many went in]
  if(!o)return [mk(s.t,Math.min(n,maxStack(s.t)),s.d,s.e),Math.min(n,maxStack(s.t))];
  const k=same(o,s)?Math.min(n,maxStack(s.t)-o.n):0;return [k>0?mk(o.t,o.n+k,o.d,o.e):o,Math.max(0,k)];
}
function boxPut(c,b,s,n,down){ // puts up to n of s into the box at c, says how many went in
  if(b===SHBOX&&(s.t===SHBOX||!boxId(c)))return 0;
  let left=n;const m=boxSlots(b);
  if(isComp(b))return down&&compostAdd(c.x,c.y,c.z,s.t)?1:0;
  if(m){
    for(const empty of [false,true])for(let i=0;i<m&&left>0;i++){const o=boxGet(c,i);if(!o!==empty)continue;const [q,k]=fillOne(o,s,left);if(k){boxSet(c,i,q);left-=k;}}
  }else if(isFurn(b)){
    const f=furnGet(c),k=down?'in':'fuel';if(!(down?SMELT[s.t]:FUEL[s.t]))return 0;
    const [q,g]=fillOne(f[k],s,left);if(g){f[k]=q;furnSet(c,f);left-=g;}
  }else if(b===BREW){
    const f=brewGet(c);
    if(isPot(s.t)){const i=f.b.findIndex(o=>!o);if(i<0)return 0;f.b[i]=mk(s.t,1,s.d,s.e);left--;}
    else{const k=!down&&s.t===BLAZEP?'fuel':isBrewIng(s.t)&&down?'ing':null;if(!k)return 0;const was=f[k],[q,g]=fillOne(was,s,left);if(!g)return 0;f[k]=q;if(k==='ing'&&!was)f.p=0;left-=g;}
    brewSet(c,f);
  }
  return n-left;
}
const boxTakes=b=>!!boxSlots(b)||isComp(b)||isFurn(b)||b===BREW;
function boxMove(a,ab,c,cb,n,down){ // moves up to n things of one kind from box a into box c
  if(isFurn(ab)){const f=furnGet(a);if(!f.out)return 0;const k=boxPut(c,cb,f.out,Math.min(n,f.out.n),down);if(k){const q=furnGet(a);if(q.out){q.out.n-=k;if(q.out.n<=0)q.out=null;}furnSet(a,q);}return k;}
  if(isComp(ab)){if(ab!==COMP+8||!boxPut(c,cb,mk(BONEMEAL),1,down))return 0;quietSet(a.x,a.y,a.z,COMP);return 1;}
  if(ab===BREW){const f=brewGet(a);if(f.ing)return 0;const i=f.b.findIndex(o=>o);if(i<0)return 0;const k=boxPut(c,cb,f.b[i],1,down);if(k){f.b[i]=null;brewSet(a,f);}return k;}
  for(let i=0;i<boxSlots(ab);i++){
    const s=boxGet(a,i);if(!s)continue;
    const k=boxPut(c,cb,s,Math.min(n,s.n),down);
    if(k){boxSet(a,i,s.n>k?mk(s.t,s.n-k,s.d,s.e):null);return k;}
  }
  return 0;
}
const BOXT=new Map(); // when somebody else last had it open: what was moved may still be on its way
const lookedInto=(x,y,z)=>{for(const r of REM.values())if(r.active&&r.dim===DIM&&r.box&&r.box[0]===x&&r.box[1]===y&&r.box[2]===z)return true;return performance.now()-(BOXT.get(x+','+y+','+z)||-9999)<900;}; // two computers must not move the same things
const meActive=()=>started&&(playing||invOpen)&&!dead&&!document.hidden;
function runner(x,z,v=7){ // exactly one computer works a box: the lowest id within 28 blocks, else whoever is nearest; versions without machines do not count
  let low=null,best=null,bd=64;
  const look=(id,a,c)=>{const d=Math.hypot(a-x,c-z);if(d<28&&(low===null||id<low))low=id;if(d<bd||(d===bd&&id<best)){bd=d;best=id;}};
  if(meActive())look(MYID,P.x,P.z);
  for(const r of REM.values())if(r.active&&!r.dead&&r.dim===DIM&&r.ver>=v)look(r.id,r.tx!==undefined?r.tx:r.x,r.tz!==undefined?r.tz:r.z);
  return low===null?best:low;
}
const MINE=new Map(),mineSince=(x,y,z,v)=>{const k=x+','+y+','+z,t=performance.now();if(runner(x,z,v)!==MYID){MINE.delete(k);return false;}if(!MINE.has(k)){if(MINE.size>4000)MINE.clear();MINE.set(k,REM.size?t:t-9999);}return t-MINE.get(k)>1500;}; // after a change of hands wait for the last word of the other
let hopT=0;
function updateHoppers(dt){ // one player runs a hopper (see runner), about three things a second
  if((hopT-=dt)>0||!NET)return;hopT=1;if(!meActive())return;
  const X=Math.floor(P.x)>>4,Z=Math.floor(P.z)>>4,l=[];
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const c=chunks.get(ckey(X+a,Z+b));if(c&&c.built&&c.hoppers)for(const p of c.hoppers)l.push(p);}
  for(const [x,y,z] of l){
    const t=getBlock(x,y,z),d=Math.hypot(P.x-x,P.z-z);if(!isHopper(t)||d>64)continue;
    if(!mineSince(x,y,z)||powered(x,y,z)||lookedInto(x,y,z))continue;
    const me={x,y,z},o=t===HOPPER?null:HD[t-HOPS],to=o?{x:x+o[0],y,z:z+o[1]}:{x,y:y-1,z},tb=getBlock(to.x,to.y,to.z),up={x,y:y+1,z},ub=getBlock(x,y+1,z);
    let k=0;
    if(boxTakes(tb)&&!lookedInto(to.x,to.y,to.z))k+=boxMove(me,t,to,tb,3,!o);
    if(boxTakes(ub)&&!lookedInto(x,y+1,z))k+=boxMove(up,ub,me,t,3,false);
    if(k&&invOpen)invChanged();if(k)goalDone('hopper');
  }
}
const knows=(id,t)=>{const r=REM.get(id);if((t>=KELP&&t<1000)||t===SPEARG||(t>=TUNA&&t<ITEM3E))return !!r&&r.ver>=19;if(t===TANK||(t>=1000&&t<1020)||(t>=1100&&t<1130))return !!r&&r.ver>=18;return !!r&&(r.ver>=12||(r.ver>=11&&(t<COPO||(t>=ITEM3&&t<RCOP)))||(t<=WIDE&&(r.ver>=10||(r.ver>=9&&!(t>=GARM&&t<GARM+4))||((r.ver>=8||!((t>=NSCRAP&&t<ITEMEND)||(t>=DEBRIS&&t<=SHBOX)))&&t<LILY))));};
function dropIntoHopper(d){ // a thing lying in or on a hopper: true if it is gone. Somebody else's hopper gets it handed over
  const x=Math.floor(d.x),z=Math.floor(d.z);
  for(const y of [Math.floor(d.y+0.05),Math.floor(d.y-0.1)]){const b=getBlock(x,y,z);if(isHopper(b)&&!powered(x,y,z)&&!lookedInto(x,y,z)){
    const w=runner(x,z);if(w===null)return false;
    if(w!==MYID&&!knows(w,d.t))return false;
    if(w!==MYID){NET.event({t:'hop',to:w,x,y,z,s:[d.t,d.n,d.d|0,d.e|0]});return true;}
    if(!mineSince(x,y,z))return false;
    d.n-=boxPut({x,y,z},b,d,d.n,true);if(invOpen)invChanged();return d.n<=0;}}
  return false;
}
// A comparator looks at the box behind it (also through one solid block): how full it is, 0..1; null if there is nothing to look at.
fullness=(x,y,z)=>{
  const t=getBlock(x,y,z),c={x,y,z},m=boxSlots(t),part=l=>l.reduce((a,o)=>a+(o?o.n/maxStack(o.t):0),0)/l.length;
  if(t===SHBOX)return boxId(c)?part(range(0,27).map(i=>boxGet(c,i))):0;
  if(m)return part(range(0,m).map(i=>boxGet(c,i)));
  if(isFurn(t)){const f=furnGet(c);return part([f.in,f.fuel,f.out]);}
  if(t===BREW){const f=brewGet(c);return part([...f.b,f.ing,f.fuel]);}
  if(isComp(t))return (t-COMP)/8;if(isCake(t))return 1-(t-CAKE)/7;if(isNest(t))return (t>=BNESTF&&t<BHIVE)||t>=BHIVEF?1:Math.min(4,cget(x,y,z,26))/5;
  if(t===JUKE)return cget(x,y,z,22)?1:0;if(isFrame(t))return boxGet(c,0)?1:0;if(t===CAMP)return part([0,1,2,3].map(i=>{const o=boxGet(c,i);return o&&mk(o.t,maxStack(o.t));}));
  return null;
};
let cmpT=0;
function updateLooks(dt){ // comparators and daylight sensors look again three times a second, one computer for each (see runner)
  if((cmpT-=dt)>0||!NET)return;cmpT=0.33;if(!meActive())return;
  for(const [x,y,z] of chunkList('cmps',3,64)){
    const t=getBlock(x,y,z);if(!mineSince(x,y,z,11))continue;
    if(isCmp(t)){if(cmpWant(x,y,z,t)!==isOn(t)){RSCH.push([x,y,z]);goalDone('compare');}}
    else if(isDays(t)){const day=DIM===0&&AMB.value>0.5&&(getLight(x,y+1,z)>>4)>11;if(((t-DAYS)&2?!day:day)!==isOn(t))quietSet(x,y,z,DAYS+((t-DAYS)^1));}
  }
}
const FIREQ=[]; // dispensers and note blocks that just got power
function updateFire(){for(const [x,y,z,t] of FIREQ.splice(0))if(getBlock(x,y,z)===t){if(t===NOTE)playNote(x,y,z);else{const w=runner(x,z);if(w!==null&&w!==MYID)NET.event({t:'fire',to:w,x,y,z});else fireOnce(x,y,z,t,MYID);}}}
const FIRED=new Map(); // two computers may see the same pulse
function fireOnce(x,y,z,t,by){const k=x+','+y+','+z,n=performance.now(),l=FIRED.get(k);if(l&&n-l[0]<(l[1]===by?80:1100))return;if(FIRED.size>500)FIRED.clear();FIRED.set(k,[n,by]);dispense(x,y,z,t);}
function dispense(x,y,z,t){
  const c={x,y,z},f=(t-DISPF)%6,o=F6[f],drop=t>=DROPF,full=range(0,9).filter(i=>boxGet(c,i));
  if(!full.length){RSE.sound('click',x,y,z);return;}
  const i=full[Math.random()*full.length|0],s=boxGet(c,i),a=x+o[0],b=y+o[1],e=z+o[2],q=getBlock(a,b,e),px=x+0.5+o[0]*0.7,py=y+0.5+o[1]*0.7,pz=z+0.5+o[2]*0.7;
  const less=()=>boxSet(c,i,s.n>1?mk(s.t,s.n-1,s.d,s.e):null),swap=n=>{if(s.n===1)boxSet(c,i,mk(n));else{less();if(!boxPut(c,t,mk(n),1,false))spawnDrop(px,py,pz,n);}};
  const v=1/(1+Math.hypot(x-P.x,z-P.z)*0.1);SND.tone({p:[x,undefined,z],f:420,dur:0.05,vol:0.2*v,type:'square',filter:1200});for(let k=0;k<2;k++)burst(px,py,pz,0x9a9a9a);
  if(drop){
    if(boxTakes(q)){if(!lookedInto(a,b,e)&&boxPut({x:a,y:b,z:e},q,s,1,f===5))less();return;}
  }else if(s.t===ARROW){less();shootArrow(px,py-0.05,pz,o[0],o[1]+(o[1]?0:0.06),o[2],24,6,true,{});PROJ[PROJ.length-1].trap=true;return;}
  else if(s.t===EGG){less();const mesh=new THREE.Mesh(buildBlockGeo(EGG),entMat);mesh.scale.setScalar(0.32);scene.add(mesh);PROJ.push({pearl:true,egg:true,x:px,y:py,z:pz,vx:o[0]*16,vy:o[1]*16+2,vz:o[2]*16,life:8,mesh});return;}
  else if(s.t===TNT&&q===AIR){less();setBlockLive(a,b,e,TNT);igniteTNT(a,b,e,3);return;}
  else if((s.t===BUCKETW||s.t===BUCKETL)&&(q===AIR||(CROSS(q)&&q!==WEB))&&!(s.t===BUCKETW&&DIM===1)){swap(BUCKET);setBlockLive(a,b,e,s.t===BUCKETW?WATER:LAVA);return;}
  else if(s.t===BUCKET&&(q===WATER||q===LAVA)){setBlockLive(a,b,e,AIR);swap(q===WATER?BUCKETW:BUCKETL);return;}
  else if(isPot(s.t)&&s.e&4){less();const mesh=new THREE.Mesh(buildBlockGeo(s.t),entMat);mesh.scale.setScalar(0.4);scene.add(mesh);PROJ.push({pot:true,k:s.t,e:s.e|0,x:px,y:py,z:pz,vx:o[0]*11,vy:o[1]*11+2,vz:o[2]*11,life:8,mesh});return;}
  else if(s.t===ROCKET){less();const k=(Math.random()*30)|0;firework(px,py,pz,k);NET.event({t:'fw',x:px,y:py,z:pz,c:k});return;}
  else if(s.t===BONEMEAL&&feedPlant(a,b,e)){less();return;}
  else if(s.t===MCART&&isRail(q)){less();spawnCart(a+0.5,b,e+0.5,0);return;}
  else if(s.t===KAYAKI&&isWaterAny(q)){less();spawnKayak(a+0.5,b+0.6,e+0.5,0);return;}
  less();spawnDrop(px,py-0.1,pz,s.t,o[0]*4+(Math.random()-0.5)*0.6,o[2]*4+(Math.random()-0.5)*0.6,1,s.d,0.6,o[1]*4+1.5,s.e);
}
function feedPlant(x,y,z){ // bone meal: true if something here could use it
  const b=getBlock(x,y,z),w=b>=WHEAT&&b<WHEAT+7,s4=(b>=CARC&&b<MUSHR&&(b-CARC&3)<3)||(b>=BUSH&&b<BUSH+3);
  if(s4||(b===CANE&&getBlock(x,y+1,z)===AIR&&!(getBlock(x,y-1,z)===CANE&&getBlock(x,y-2,z)===CANE))){
    for(let i=0;i<2;i++)blockParticles(x,y,z,LEAVES);SND.tone({f:900,dur:0.09,vol:0.12,type:'triangle',slide:1.4});
    if(s4)setBlockLive(x,y,z,b+1);else setBlockLive(x,y+1,z,CANE);return true;
  }
  if(b===BAMB||(isCoco(b)&&(b-COCOA)%3<2)){let t=y;while(b===BAMB&&getBlock(x,t+1,z)===BAMB)t++;if(b!==BAMB)setBlockLive(x,y,z,b+1);else if(!moreBamboo(x,t,z))return false;for(let i=0;i<2;i++)blockParticles(x,y,z,JLEAF);SND.tone({f:900,dur:0.09,vol:0.12,type:'triangle',slide:1.4});return true;}
  if(b===CFUNG||b===WFUNG){
    const k=b-CFUNG;if(getBlock(x,y-1,z)!==CNYL+k){toast('It only grows on '+NAMES[CNYL+k].toLowerCase());return false;}
    blockParticles(x,y,z,CWART+k);SND.tone({f:900,dur:0.09,vol:0.12,type:'triangle',slide:1.4});
    let room=1;while(room<13&&getBlock(x,y+room,z)===AIR)room++;
    if(room>=8&&Math.random()<0.4)hugeFungus((a,q,c,t,soft)=>{const o=getBlock(a,q,c);if(!soft||o===AIR||CROSS(o))quietSet(a,q,c,t);},x,y,z,k,Math.min(room-4,4+(Math.random()*5|0)));
    return true;
  }
  if(!w&&!isSap(b))return false;
  for(let i=0;i<2;i++)blockParticles(x,y,z,LEAVES);
  SND.tone({f:900,dur:0.09,vol:0.12,type:'triangle',slide:1.4});
  if(w)setBlockLive(x,y,z,Math.min(WHEAT+7,b+2+(Math.random()*3|0)));else if(Math.random()<0.45)growTree(x,y,z,b);
  return true;
}
// A note block has a pitch of 0-24 (cell 21); what it stands on decides the instrument.
const NOTEN=['F\u266f','G','G\u266f','A','A\u266f','B','C','C\u266f','D','D\u266f','E','F'],NOTEQ=[];let noteT=0;
const noteKind=b=>{const m=b===AIR?'':matOf(b);return b===GOLDBLK?6:b===ICE||b===SNOW?7:b===HAY?8:b===IRONBLK?9:b===PUMPKIN?10:m==='wood'?1:m==='sand'?2:m==='glass'?3:m==='stone'?4:m==='wool'?5:0;};
function playNote(x,y,z){
  if(getBlock(x,y+1,z)!==AIR)return; // needs room above
  const p=cget(x,y,z,21)%25,i=noteKind(getBlock(x,y-1,z)),now=performance.now();
  sounds(x,y,z,p,i,0);if(NOTEQ.length<40)NOTEQ.push([x,y,z,p,i,now]);goalDone('note');
}
function updateNotes(dt){ // the others get what was played in one go, with the time between the notes
  if((noteT-=dt)>0||!NOTEQ.length)return;noteT=0.25;
  const l=NOTEQ.splice(0),t=l[0][5];NET.event({t:'note',l:l.map(q=>[q[0],q[1],q[2],q[3],q[4],Math.round(q[5]-t)])});
}
function sounds(x,y,z,p,i,at){
  const v=0.42/(1+Math.max(0,Math.hypot(x+0.5-P.x,y-P.y,z+0.5-P.z)-3)*0.07),f=369.99*2**((p-12)/12);if(v<0.03)return;
  const T=(o)=>SND.tone({at,...o,vol:o.vol*v});
  if(i===1)T({f:f/4,dur:0.55,vol:1.1,type:'triangle',filter:900});
  else if(i===2)SND.noise({f:1700,q:0.6,dur:0.16,vol:0.9*v,at});
  else if(i===3)SND.noise({f:6500,q:1.4,dur:0.05,vol:0.8*v,at,type:'highpass'});
  else if(i===4){T({f:130,dur:0.2,vol:1.5,slide:0.35});SND.noise({f:300,q:0.7,dur:0.05,vol:0.5*v,at});}
  else if(i===5){T({f:f/2,dur:0.5,vol:0.7,type:'sawtooth',filter:1500});}
  else if(i===6){T({f:f*4,dur:1.1,vol:0.55});T({f:f*4*2.76,dur:0.5,vol:0.16});}
  else if(i===7){T({f:f*4,dur:1.5,vol:0.4});T({f:f*8,dur:1.0,vol:0.14});}
  else if(i===8)T({f,dur:0.35,vol:0.45,type:'square',filter:2600});
  else if(i===9){T({f:f*2,dur:0.8,vol:0.6,vibF:6,vibD:5});}
  else if(i===10)T({f:f/4,dur:0.7,vol:0.8,type:'sawtooth',filter:500,vibF:5,vibD:3});
  else{T({f,dur:0.75,vol:0.75,type:'triangle'});T({f:f*2,dur:0.4,vol:0.22});}
  if(near(x,z,40))setTimeout(()=>{if(BURSTS.length<30)burst(x+0.5,y+1.15,z+0.5,new THREE.Color().setHSL(p/25,0.9,0.55).getHex());},at*1000);
}

// --- signs: four lines of 15 letters, kept in cells like the contents of a chest ---------
// cell k = line*15+place holds the low 15 bits of a letter, cell k+64 the bit above them
function signText(x,y,z){
  const m=NET.chunk(DIM+3,x,z),o=[];
  for(let l=0;l<4;l++){let s='';for(let i=0;i<15;i++){const k=l*15+i,a=m&&m.get(y*256+k),b=a&&a[0]&&m.get(y*256+k+64),v=a?a[0]|(b&&b[0]&1)<<15:0;s+=v>=32&&(v<0x7f||v>0x9f)?String.fromCharCode(v):v?'?':' ';}o.push(s.trimEnd());}
  if(DIM===0&&!o.some(s=>s)){if(!SIGN_AT.size)makePier(()=>SEA);const w=SIGN_AT.get(x+','+y+','+z),q=w&&m&&m.get(y*256+63);if(w&&!(q&&q[0]))return [0,1,2,3].map(i=>w[i]||'');} // cell 63: somebody wrote here since
  return o;
}
function writeSign(x,y,z,lines){
  if(DIM===0&&SIGN_AT.has(x+','+y+','+z))cput(x,y,z,63,1);
  for(let l=0;l<4;l++)for(let i=0;i<15;i++){const v=(lines[l]||'').charCodeAt(i)||0,k=l*15+i;cput(x,y,z,k,v===32?0:v&32767);cput(x,y,z,k+64,v>>15);}
  signT=0;
}
const clearSign=(x,y,z)=>{if(signText(x,y,z).some(s=>s))writeSign(x,y,z,[]);};
function signsFall(x,y,z){ // a sign needs the block under it or the one behind it
  for(const [a,b,c] of [[x,y+1,z],...HD.map(q=>[x+q[0],y,z+q[1]])]){
    const t=getBlock(a,b,c);
    if(isSign(t)&&!isOpaque(getBlock(a,b-1,c))&&!signOnWall(t,a,b,c))popBlock(a,b,c,t);
  }
}
// --- the jukebox: which disc and since when lies in its cells, so everybody hears the same bar ---------
const TUNES=[ // beats a minute, lowest note, scale, chords (steps of the scale), lead sound, how busy the drums are
  {b:92,r:48,s:[0,2,4,7,9],c:[0,3,4,3],l:'triangle',d:1},{b:74,r:41,s:[0,2,3,7,8],c:[0,2,3,1],l:'sine',d:0},{b:116,r:50,s:[0,2,4,5,7,9,11],c:[0,3,4,0],l:'square',d:2},
  {b:132,r:45,s:[0,2,3,5,7,8,10],c:[0,5,6,4],l:'sawtooth',d:3},{b:80,r:53,s:[0,2,4,6,7,9,11],c:[0,1,4,5],l:'triangle',d:0},{b:104,r:43,s:[0,3,5,7,10],c:[0,2,0,3],l:'square',d:2}],TUNEC=[];
function tune(n){ // [[second, sort, frequency, length, loudness]...], always the same for the same disc
  if(TUNEC[n])return TUNEC[n];
  const T=TUNES[n],o=[],q=60/T.b/4;let i=0;const r=()=>hash2(n*977+13,i++*7+n),f=k=>440*2**((T.r+12*Math.floor(k/T.s.length)+T.s[((k%T.s.length)+T.s.length)%T.s.length]-69)/12);
  const part=()=>{const m=[];for(let b=0;b<4;b++){let last=T.s.length+(r()*T.s.length|0);for(let s=0;s<16;s+=2)if(r()<(s%8===0?0.9:s%4===0?0.62:0.34)){last=Math.max(T.s.length-1,Math.min(T.s.length*2+4,last+[-2,-1,-1,1,1,2,3][r()*7|0]));m.push([b*16+s,last,r()<0.3?6:3]);}}return m;};
  const A=part(),B=part(),form=[0,A,A,B,A,B,A,0];
  form.forEach((m,p)=>{for(let b=0;b<4;b++){
    const c=T.c[b],t0=(p*4+b)*16*q;
    for(let s=0;s<16;s+=T.d?4:8)o.push([t0+s*q,'b',f(c+(s===12&&T.d>1?2:0))/2,q*(T.d?3.4:7.5),0.5]);
    for(let s=0;s<16;s+=T.d>1?2:4)o.push([t0+s*q,'c',f(c+[0,2,4,2][(s/(T.d>1?2:4))%4]+T.s.length),q*(T.d>1?1.8:5),0.13]);
    if(T.d&&p){for(const s of T.d>2?[0,6,8]:[0,8])o.push([t0+s*q,'k',0,0,0.7]);for(const s of [4,12])o.push([t0+s*q,'n',0,0,T.d>1?0.3:0.14]);if(T.d>1)for(let s=2;s<16;s+=4)o.push([t0+s*q,'h',0,0,0.12]);}
  }
  if(m)for(const [s,k,l] of m){const c=T.c[s>>4];o.push([(p*64+s)*q,'l',f(k+c),q*l*1.15,0.3]);}});
  o.sort((a,b)=>a[0]-b[0]);o.len=form.length*64*q+1;o.l=T.l;return TUNEC[n]=o;
}
function putBack(q,s,mine){const dim=DIM,b=getBlock(q.x,q.y,q.z);setTimeout(()=>{if(DIM!==dim||getBlock(q.x,q.y,q.z)!==b||mine()||!survival)return;if(give(s.t,1,s.d,SL,s.e))spawnDrop(P.x,P.y+1,P.z,s.t,undefined,undefined,1,s.d,undefined,undefined,s.e);},1500);}
const JUKES=new Map();let jukeT=0,jukeOn=false;
function ejectDisc(x,y,z){const k=cget(x,y,z,22);for(const c of [22,23,24])cput(x,y,z,c,0);if(k>0&&k<7)spawnDrop(x+0.5,y+1.1,z+0.5,DISC+k-1);}
function updateJukes(dt){
  if((jukeT-=dt)>0)return;jukeT=0.2;
  if(!started)return;const s=SND.raw();if(!s||s.ac.state!=='running')return; // else every note would wait and sound at once
  const seen=new Set(),X=Math.floor(P.x)>>4,Z=Math.floor(P.z)>>4;let near1=false;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const c=chunks.get(ckey(X+a,Z+b));if(c&&c.built&&c.jukes)for(const [x,y,z] of c.jukes){
    const n=cget(x,y,z,22);if(!(n>0&&n<7)||getBlock(x,y,z)!==JUKE)continue;
    const d=Math.hypot(x+0.5-P.x,y-P.y-1,z+0.5-P.z);if(d>44)continue;
    const k=x+','+y+','+z,at=cget(x,y,z,23)*32768+cget(x,y,z,24),T=tune(n-1),now=furnNow()-at;let q=JUKES.get(k);seen.add(k);
    if(now<-3||now>T.len)continue;
    if(!q||q.at!==at||q.n!==n)JUKES.set(k,q={at,n,i:T.findIndex(e=>e[0]>=now)});
    near1=true;const v=0.5/(1+Math.max(0,d-5)*0.09);
    if(q.i<0)continue;
    while(q.i<T.length&&T[q.i][0]<now-0.4)q.i++; // the tab was asleep
    for(;q.i<T.length&&T[q.i][0]<now+0.45;q.i++){
      const [t,s,f,l,g]=T[q.i],w=Math.max(0,t-now),vol=g*v;
      if(s==='b')SND.tone({f,dur:l,vol,type:'triangle',filter:700,at:w});else if(s==='c')SND.tone({f,dur:l,vol,type:'sine',at:w});
      else if(s==='l')SND.tone({f,dur:l,vol:vol*(T.l==='sawtooth'?0.55:T.l==='square'?0.5:1),type:T.l,filter:2400,at:w,vibF:5,vibD:f*0.006});
      else if(s==='k')SND.tone({f:120,dur:0.16,vol,type:'sine',slide:0.35,at:w});else SND.noise({f:s==='n'?1800:7000,q:0.8,dur:s==='n'?0.13:0.04,vol,at:w,type:s==='n'?'bandpass':'highpass'});
    }
    if(d<20&&Math.random()<0.3)burst(x+0.5,y+1.3,z+0.5,POTCOL[2+(Math.random()*7|0)]);
  }}
  for(const k of JUKES.keys())if(!seen.has(k))JUKES.delete(k);
  if(near1!==jukeOn){jukeOn=near1;MUSIC.duck(near1);}
}
const SIGNS=new Map();let signT=0; // what is written, as pictures near the player
function signMesh(lines){
  const cv=document.createElement('canvas');cv.width=256;cv.height=128;
  const q=cv.getContext('2d');q.fillStyle='#1c130a';q.textAlign='center';q.textBaseline='middle';q.font='bold 25px "Courier New",monospace';
  lines.forEach((s,i)=>q.fillText(s,128,18+i*31,248));
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.98,0.49),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
}
function dropSign(k){const s=SIGNS.get(k);if(s.own){dropTree(s.own);if(s.own.material)s.own.material.dispose();}if(s.fr){scene.remove(s.fr);s.fr.children[0].geometry.dispose();}if(s.m){scene.remove(s.m);s.m.geometry.dispose();s.m.material.map.dispose();s.m.material.dispose();}SIGNS.delete(k);}
const PICS=[[1,1],[1,1],[1,1],[1,1],[2,1],[2,1],[1,2],[2,2],[2,2],[2,2]],PICM=[]; // how wide and how high
function picMat(n){
  if(PICM[n])return PICM[n];
  const [w,h]=PICS[n],W=w*32,H=h*32,cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d');let k=0;const r=()=>hash2(n*131+7,k++*17+n),R=(c,x,y,a,b)=>{q.fillStyle=c;q.fillRect(x|0,y|0,Math.max(1,a|0),Math.max(1,b|0));},hill=(c,y,a,f)=>{for(let x=0;x<W;x++)R(c,x,y+Math.sin(x*f+n)*a+Math.sin(x*f*2.3)*a*0.4,1,H);};
  const sky=(a,b)=>{const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);q.fillStyle=g;q.fillRect(0,0,W,H);};
  if(n===0){sky('#f6c36a','#d8603a');R('#fff0b0',12,9,8,8);hill('#5a3048',20,2,0.3);hill('#2c1a30',25,2,0.5);}                         // evening
  else if(n===1){R('#3a6a5a',0,0,W,H);R('#c8a070',10,20,12,8);for(const [x,y,c] of [[9,10,'#e04848'],[16,7,'#f0d050'],[21,12,'#e888b8'],[14,14,'#f4f4f4']]){R('#3a8a30',x+1,y+3,2,8);R(c,x,y,5,5);R('#fff4c0',x+2,y+2,1,1);}} // flowers
  else if(n===2){R('#4a5a78',0,0,W,H);R('#48b048',8,6,16,16);for(const [x,y] of [[11,10],[18,10]])R('#101810',x,y,4,4);R('#101810',14,14,4,4);R('#101810',12,16,3,5);R('#101810',17,16,3,5);} // somebody green
  else if(n===3){sky('#141a3c','#30406c');R('#f4f0d0',19,5,7,7);R('#141a3c',17,4,6,6);for(let i=0;i<14;i++)R('#e8ecff',r()*W,r()*20,1,1);hill('#0c1020',24,2,0.4);} // moon
  else if(n===4){sky('#8accec','#e4f4f8');hill('#6a90a8',14,4,0.12);hill('#4a8a48',20,3,0.2);hill('#366c34',26,2,0.33);R('#8a5a34',44,14,2,10);R('#2c7a30',40,8,10,8);} // valley
  else if(n===5){sky('#f0b070','#f8e0b0');R('#2c6c9c',0,20,W,12);for(let i=0;i<22;i++)R('#7ab8d8',r()*W,21+r()*10,4,1);R('#6a4020',24,18,18,4);R('#f4f0e4',32,5,9,12);R('#6a4020',31,4,1,14);} // boat
  else if(n===6){R('#2a2420',0,0,W,H);R('#d8a878',10,14,12,12);R('#4a2c18',9,10,14,6);for(const x of [12,18])R('#2b3f8f',x,19,2,2);R('#9a5a4a',14,23,4,1);R('#30a0a8',7,27,18,30);R('#d8a878',4,30,4,18);R('#d8a878',24,30,4,18);R('#e8c040',13,30,6,3);} // a portrait
  else if(n===7){sky('#2c1238','#803050');for(let i=0;i<40;i++)R('#f0d8ff',r()*W,r()*30,1,1);hill('#e4e0a8',44,3,0.1);for(const [x,t] of [[8,26],[24,38],[42,30],[54,20]]){R('#140c1c',x,48-t,6,t+8);R('#d060f0',x+2,46-t,2,2);}R('#0c0810',20,10,24,4);R('#0c0810',14,7,8,3);R('#0c0810',42,7,8,3);R('#0c0810',30,8,5,11);R('#d060f0',31,17,1,1);} // the dragon
  else if(n===8){sky('#78b8e8','#d0ecf8');hill('#58a040',40,2,0.1);R('#a87848',14,26,30,20);for(let i=0;i<12;i++)R('#7a3420',10+i,26-i,38-i*2,1);R('#5a3818',26,36,7,10);for(const x of [18,37])R('#f8e888',x,32,5,5);R('#fff',44,8,12,4);R('#fff',6,12,9,3);R('#8a5a34',52,30,3,14);R('#2c7a30',47,20,13,12);} // home
  else{R('#101418',0,0,W,H);for(let i=0;i<90;i++){const c=['#e04848','#f0c040','#48a8e0','#58c060','#e888d0','#f4f4f4'][r()*6|0];R(c,(r()*8|0)*8,(r()*8|0)*8,8,8);}for(let i=0;i<=8;i++){R('#101418',i*8,0,1,H);R('#101418',0,i*8,W,1);}} // squares
  q.strokeStyle='#5a3c1c';q.lineWidth=3;q.strokeRect(0.5,0.5,W-1,H-1);
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;return PICM[n]=t;
}
function paintFits(x,y,z,d,n){ // big ones need wall behind them and nothing in front, to the right and up
  const [w,h]=PICS[n],D=HD[d],S=HD[(d+1)%4];for(let i=0;i<w;i++)for(let j=0;j<h;j++){if(!i&&!j)continue;const a=x+S[0]*i,c=z+S[1]*i;if(getBlock(a,y+j,c)!==AIR||!isOpaque(getBlock(a+D[0],y+j,c+D[1])))return false;}
  return true;
}
function paintMesh(x,y,z,d,n){
  const [w,h]=PICS[n],D=HD[d],S=HD[(d+1)%4],m=new THREE.Mesh(new THREE.BoxGeometry(w,h,1/16),new THREE.MeshBasicMaterial({map:picMat(n)}));
  m.position.set(x+0.5+D[0]*(0.5-1/32)+S[0]*(w-1)/2,y+0.5+(h-1)/2,z+0.5+D[1]*(0.5-1/32)+S[1]*(w-1)/2);m.rotation.y=-d*Math.PI/2;return m;
}
function standMesh(x,y,z,d,l){ // a wooden figure that wears what is in its cells
  const g=new THREE.Group(),W=0x9a7040,legs=makeLegs(g,[[-0.13,0],[0.13,0]],0.09,0.72,0.72,W),arms=[-0.35,0.35].map(q=>{const a=new THREE.Group();a.position.set(q,1.4,0);a.add(mbox(0.09,0.66,0.09,W,0,-0.33,0));a.rotation.x=0.12;g.add(a);return a;}),head=new THREE.Group(),hand=new THREE.Group();
  g.add(mbox(0.78,0.06,0.78,0x8c8c90,0,0.03,0));g.add(mbox(0.62,0.09,0.09,W,0,1.36,0));for(const s of [-1,1])g.add(mbox(0.08,0.6,0.08,W,s*0.1,1.06,0));g.add(mbox(0.36,0.08,0.08,W,0,0.76,0));head.position.set(0,1.42,0);head.add(mbox(0.12,0.36,0.12,W,0,0.18,0));g.add(head);hand.position.set(0,-0.62,-0.1);arms[1].add(hand);
  const r={group:g,legs,arms,head,hand,hat:new THREE.Group(),held:0,look:'',worn:[]};dressAvatar(r,l[4]?l[4].t:0,[0,1,2,3].map(i=>l[i]&&ARMR[l[i].t]?ARMR[l[i].t].m:0).join(''));
  g.position.set(x+0.5,y,z+0.5);g.rotation.y=-d*Math.PI/4;return g;
}
const BANC=['#f0f0f0','#c03030','#e88020','#f0d030','#50a030','#2898a8','#3048b0','#8038b0','#e890b0','#202024'],BANM=new Map();
function bannMat(c,p,d){ // seven patterns: stripe, cross, frame, disc, half, creeper, chevron
  const k=c+','+p+','+d;if(BANM.has(k))return BANM.get(k);
  const cv=document.createElement('canvas');cv.width=20;cv.height=40;const q=cv.getContext('2d'),R=(x,y,w,h)=>q.fillRect(x,y,w,h);q.fillStyle=BANC[c];R(0,0,20,40);q.fillStyle=BANC[d];
  if(p===1)R(7,0,6,40);else if(p===2){for(let i=0;i<40;i++){R(i/2-2|0,i,4,1);R(18-i/2|0,i,4,1);}}else if(p===3){R(0,0,20,3);R(0,37,20,3);R(0,0,3,40);R(17,0,3,40);}
  else if(p===4){for(let y=0;y<40;y++)for(let x=0;x<20;x++)if(Math.hypot(x-9.5,y-19.5)<7)R(x,y,1,1);}else if(p===5)R(0,20,20,20);
  else if(p===6){R(4,12,4,4);R(12,12,4,4);R(8,16,4,6);R(6,19,2,6);R(12,19,2,6);}else if(p===7)for(let i=0;i<10;i++){R(i,30-i,1,8);R(19-i,30-i,1,8);}
  q.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<40;y+=2)R(0,y,20,1);
  const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearFilter;const m=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide});BANM.set(k,m);return m;
}
function bannMesh(x,y,z,c,v){
  const g=new THREE.Group(),cl=new THREE.Mesh(new THREE.PlaneGeometry(0.84,1.6),bannMat(c,v>>3&7,Math.min(9,v>>6)));g.add(mbox(0.08,1.9,0.08,0x7a5430,0,0.95,0));g.add(mbox(0.9,0.07,0.07,0x7a5430,0,1.86,0));cl.position.set(0,1.04,-0.06);cl.rotation.y=Math.PI;g.add(cl);g.cloth=cl;
  g.position.set(x+0.5,y,z+0.5);g.rotation.y=-(v&7)*Math.PI/4;return g;
}
function updateSigns(dt){
  if((signT-=dt)>0)return;
  signT=0.4;
  const seen=new Set(),X=Math.floor(P.x)>>4,Z=Math.floor(P.z)>>4,l=[];
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const c=chunks.get(ckey(X+a,Z+b));if(c&&c.built&&c.signs)for(const p of c.signs)if(near(p[0],p[2],36))l.push(p);}
  if(l.length>60){l.sort((a,b)=>Math.hypot(a[0]-P.x,a[2]-P.z)-Math.hypot(b[0]-P.x,b[2]-P.z));l.length=60;}
  for(const [x,y,z] of l){
    const t=getBlock(x,y,z);
    if(isBann(t)){
      const k=DIM+','+x+','+y+','+z,v=cget(x,y,z,25),id=t+'b'+v;seen.add(k);let s=SIGNS.get(k);if(s&&s.id!==id){dropSign(k);s=null;}
      if(!s){SIGNS.set(k,s={id,m:null,own:bannMesh(x,y,z,t-BANN,v)});scene.add(s.own);}
      continue;
    }
    if(isLect(t)){ // an open book, with lines on it when somebody wrote in it
      const k=DIM+','+x+','+y+','+z,w=pageText(x,y,z,0),id=t+'l'+(w?1:0);seen.add(k);let s=SIGNS.get(k);if(s&&s.id!==id){dropSign(k);s=null;}
      if(!s){const g=new THREE.Group(),b=new THREE.Group();for(const q of [-1,1]){b.add(mbox(0.34,0.05,0.46,0xf0e8d0,q*0.175,0.03,0));if(w)for(let i=0;i<5;i++)b.add(mbox(0.22+(i*7%3)*0.03,0.004,0.02,0x5a5040,q*0.175,0.058,-0.15+i*0.075));}b.add(mbox(0.74,0.03,0.52,0x7a3a20,0,0,0));b.position.set(0,0.95,0.02);b.rotation.x=0.33;g.add(b);g.position.set(x+0.5,y,z+0.5);g.rotation.y=-(t-LECT)*Math.PI/2;SIGNS.set(k,s={id,m:null,own:g});scene.add(g);}
      continue;
    }
    if(isPaint(t)||isStand(t)){
      const k=DIM+','+x+','+y+','+z,p=isPaint(t),l=p?null:range(0,5).map(i=>boxGet({x,y,z},i)),n=p?cget(x,y,z,25)%PICS.length:0,id=t+(p?'p'+n:'a'+l.map(o=>o?o.t:0).join());seen.add(k);let s=SIGNS.get(k);
      if(s&&s.id!==id){dropSign(k);s=null;}
      if(!s){SIGNS.set(k,s={id,m:null,own:p?paintMesh(x,y,z,t-PAINT,n):standMesh(x,y,z,t-ASTAND,l)});scene.add(s.own);}
      if(p){const q=getLight(x,y,z);s.own.material.color.setScalar(Math.max(0.12,(q&15)/15,(q>>4)/15*AMB.value));}
      continue;
    }
    if(isFrame(t)){
      const k=DIM+','+x+','+y+','+z,o=boxGet({x,y,z},0),r=cget(x,y,z,25)&7,id=t+'f'+(o?o.t:0)+','+r;seen.add(k);let s=SIGNS.get(k);
      if(s&&s.id!==id){dropSign(k);s=null;}
      if(!s){SIGNS.set(k,s={id,m:null});if(o){const d=t-FRAMEW,g=s.fr=new THREE.Group(),e=new THREE.Mesh(buildBlockGeo(o.t),entMat);e.scale.setScalar(FLAT(o.t)?0.55:0.36);e.rotation.z=-r*Math.PI/4;g.add(e);g.position.set(x+0.5+HD[d][0]*(FLAT(o.t)?0.41:0.28),y+0.5,z+0.5+HD[d][1]*(FLAT(o.t)?0.41:0.28));g.rotation.y=-d*Math.PI/2;scene.add(g);}}
      continue;
    }
    if(!isSign(t))continue;
    const k=DIM+','+x+','+y+','+z,w=signOnWall(t,x,y,z),lines=signText(x,y,z),id=t+(w?'w':'p')+lines.join('\n');seen.add(k);
    let s=SIGNS.get(k);
    if(s&&s.id!==id){dropSign(k);s=null;}
    if(!s){
      SIGNS.set(k,s={id,m:null});
      if(lines.some(q=>q)){
        const d=t-SIGN,o=w?0.5-1.5/16-0.006:-1/16-0.006,m=s.m=signMesh(lines);
        m.position.set(x+0.5+HD[d][0]*o,y+(w?0.5:0.75),z+0.5+HD[d][1]*o);m.rotation.y=-d*Math.PI/2;scene.add(m);
      }
    }
    if(s.m){const q=getLight(x,y,z);s.m.material.color.setScalar(Math.max(0.12,(q&15)/15,(q>>4)/15*AMB.value));}
  }
  for(const k of SIGNS.keys())if(!seen.has(k))dropSign(k);
}
const SMOKE=[],SPOT=new Map();let fireT=0;const smokeGeo=new THREE.BoxGeometry(1,1,1);
const chunkList=(k,R,far)=>{const X=Math.floor(P.x)>>4,Z=Math.floor(P.z)>>4,l=[];for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const c=chunks.get(ckey(X+a,Z+b));if(c&&c.built&&c[k])for(const p of c[k])if(near(p[0],p[2],far))l.push(p);}return l;};
function updateCamp(dt){
  for(let i=SMOKE.length-1;i>=0;i--){const s=SMOKE[i];s.t+=dt;if(s.t>s.life){scene.remove(s.m);s.m.material.dispose();SMOKE.splice(i,1);continue;}s.m.position.y+=dt*(1.1-s.t*0.15);s.m.position.x+=dt*0.15;s.m.scale.setScalar(0.1+s.t*0.09);s.m.material.opacity=0.55*(1-s.t/s.life);}
  if((fireT-=dt)>0)return;fireT=0.35;const seen=new Set(),run=meActive()&&NET;
  for(const [x,y,z] of chunkList('fires',3,56)){
    if(getBlock(x,y,z)!==CAMP)continue;
    if(SMOKE.length<70&&near(x,z,40)){const m=new THREE.Mesh(smokeGeo,new THREE.MeshBasicMaterial({color:0x8a8886,transparent:true,opacity:0.5,depthWrite:false}));m.position.set(x+0.35+Math.random()*0.3,y+0.7,z+0.35+Math.random()*0.3);m.scale.setScalar(0.1);scene.add(m);SMOKE.push({m,t:0,life:2.4+Math.random()*1.6});}
    const c={x,y,z},k=DIM+','+x+','+y+','+z,l=[0,1,2,3].map(i=>boxGet(c,i)),id=l.map(o=>o?o.t:0).join();seen.add(k);let s=SPOT.get(k);
    if(s&&s.id!==id){dropTree(s.g);SPOT.delete(k);s=null;}
    if(!s&&l.some(o=>o)){const q=new THREE.Group();l.forEach((o,i)=>{if(!o)return;const e=new THREE.Mesh(buildBlockGeo(o.t),entMat);e.scale.setScalar(0.36);e.rotation.set(-Math.PI/2,0,i*1.57);e.position.set(i&1?0.25:-0.25,0.47,i&2?0.25:-0.25);q.add(e);});q.position.set(x+0.5,y,z+0.5);scene.add(q);SPOT.set(k,{g:q,id});}
    if(!run||!l.some(o=>o)||!mineSince(x,y,z,11))continue;
    const now=furnNow();
    l.forEach((o,i)=>{if(!o)return;const at=cget(x,y,z,30+i*2)*32768+cget(x,y,z,31+i*2);
      if(at>now+20||!at){const t=Math.floor(now);cput(x,y,z,30+i*2,t>>15);cput(x,y,z,31+i*2,t&32767);}
      else if(now-at>=30){boxSet(c,i,null);cput(x,y,z,30+i*2,0);cput(x,y,z,31+i*2,0);spawnDrop(x+0.5,y+0.7,z+0.5,SMELT[o.t]||o.t,undefined,undefined,1,o.d,undefined,undefined,o.e);if(COOKS(o.t))goalDone('camp');}});
  }
  for(const [k,s] of SPOT)if(!seen.has(k)){dropTree(s.g);SPOT.delete(k);}
}
// --- the book on a lectern: four pages everybody can read and write, one letter in each cell ------------
// Page 0 lies at the lectern itself, the others millions of blocks away where nobody walks. Cells 0-209 hold the
// low 15 bits of a letter, 210-223 the bits above them, 15 to a cell.
const PAGES=4,PLEN=210,pageX=(x,p)=>p?x+(2+p)*1e6:x;
function pageText(x,y,z,p){const m=NET.chunk(DIM+3,pageX(x,p),z);if(!m)return '';let s='';for(let i=0;i<PLEN;i++){const a=m.get(y*256+i),h=m.get(y*256+210+(i/15|0)),v=(a?a[0]:0)|((h?h[0]:0)>>i%15&1)<<15;if(!v)break;s+=v===10||v>=32&&(v<0x7f||v>0x9f)?String.fromCharCode(v):'?';}return s;}
function writePage(x,y,z,p,s){
  const X=pageX(x,p),hi=new Array(14).fill(0),n=Math.max(s.length,pageText(x,y,z,p).length),put=(k,v)=>{const m=NET.chunk(DIM+3,X,z),c=m&&m.get(y*256+k);if(k<n||k>209||(c?c[0]:0)!==v)NET.edit(DIM+3,X*16+(k&15),y,z*16+(k>>4),v);};
  for(let i=0;i<PLEN;i++){const v=i<s.length?s.charCodeAt(i):0;put(i,v&32767);hi[i/15|0]|=(v>>15)<<i%15;}
  hi.forEach((v,i)=>put(210+i,v));signT=0;
}
let bookAt=null;const bookEl=$('bookP'),bookIn=$('bookIn');
const cleanPage=s=>s.replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/g,'').slice(0,PLEN).trimEnd();
function savePage(){const s=bookAt;if(!s)return;let t=cleanPage(bookIn.value);const now=pageText(s.x,s.y,s.z,s.p);
  if(t!==s.was&&now!==s.was&&now&&t!==now){t=cleanPage(now+'\n'+(s.was&&t.startsWith(s.was)?t.slice(s.was.length).trim():t));toast('Somebody else wrote here too: your words are below theirs');}
  if(t!==s.was&&isLect(getBlock(s.x,s.y,s.z))&&near(s.x,s.z,12)){writePage(s.x,s.y,s.z,s.p,t);swing();if(t.length>9)goalDone('lect');}s.was=t;}
function showPage(p){savePage();const s=bookAt;s.p=(p+PAGES)%PAGES;s.was=pageText(s.x,s.y,s.z,s.p);bookIn.value=s.was;$('bookN').textContent='page '+(s.p+1)+' of '+PAGES+(isTouch?'':' \u00b7 Tab turns the page, Esc closes');SND.noise({f:2400,q:0.8,dur:0.12,vol:0.14});}
function watchBook(){const s=bookAt;if(!s||cleanPage(bookIn.value)!==s.was)return;const now=pageText(s.x,s.y,s.z,s.p);if(now!==s.was){s.was=now;bookIn.value=now;}} // somebody else is writing
function openBook(x,y,z){bookAt={x,y,z,p:0,was:''};bookIn.value='';cmdOpen=true;keys={};mineHeld=placeHeld=false;bookEl.style.display='flex';bookAt.was='';showPage(0);if(!isTouch)setTimeout(()=>bookIn.focus(),0);}
function closeBook(){if(!bookAt)return;savePage();bookAt=null;cmdOpen=false;bookEl.style.display='none';bookIn.blur();if(isTouch)noKeys();}
function bookKey(e){if(e.isComposing)return;if(e.code==='Escape'){e.preventDefault();closeBook();}else if(e.code==='PageDown'||e.code==='PageUp'||e.code==='Tab'){e.preventDefault();showPage(bookAt.p+(e.code==='PageUp'||(e.code==='Tab'&&e.shiftKey)?-1:1));}}
$('bookOk').addEventListener('click',e=>{e.stopPropagation();closeBook();});$('bookL').addEventListener('click',e=>{e.stopPropagation();showPage(bookAt.p-1);});$('bookR').addEventListener('click',e=>{e.stopPropagation();showPage(bookAt.p+1);});
let signAt=null;
const signEl=$('signed'),signIn=[...document.querySelectorAll('#signed input')];
function openSign(x,y,z){
  signAt={x,y,z,was:signText(x,y,z).join('\n')};cmdOpen=true;keys={};mineHeld=placeHeld=false;
  signText(x,y,z).forEach((s,i)=>signIn[i].value=s);
  signEl.style.display='flex';setTimeout(()=>{signIn[0].focus();signIn[0].select();},0);
}
function closeSign(){
  const s=signAt;if(!s)return;
  signAt=null;cmdOpen=false;signEl.style.display='none';signIn.forEach(i=>i.blur());if(isTouch)noKeys();
  if(isSign(getBlock(s.x,s.y,s.z))&&near(s.x,s.z,12)){
    const l=signIn.map(i=>i.value.replace(/[\u0000-\u001f\u007f-\u009f]/g,'').slice(0,15).trimEnd());
    if(l.join('\n')!==s.was){writeSign(s.x,s.y,s.z,l);swing();} // only looking changes nothing
  }
}
function signKey(e){
  const i=signIn.indexOf(document.activeElement);
  if(e.isComposing)return;
  if(e.code==='Escape'||(e.key==='Enter'&&(i===3||i<0))){e.preventDefault();closeSign();}
  else if(e.key==='Enter'||e.code==='ArrowDown'||e.code==='Tab'){e.preventDefault();signIn[(i+1)%4].focus();}
  else if(e.code==='ArrowUp'){e.preventDefault();signIn[(i+3)%4].focus();}
}
$('signOk').addEventListener('click',e=>{e.stopPropagation();closeSign();});

// --- the world map (M) --------------------------------------------------------------------
// Everything is worked out from the seed and the changes of all players; only where you have been is kept, on this device.
let mapOpen=false,FLAG=null,mapX=0,mapZ=0,mapZoom=1.5,mapPan=false,mapMark=0,mapSave=0,mapDirty=false,flagMesh=null;
const mapEl=$('map'),SEEN=new Map(),MTILE=new Map();
function seeChunk(cx,cz){
  const k=(cx>>5)+','+(cz>>5);let b=SEEN.get(k);
  if(!b)SEEN.set(k,b=new Uint8Array(128));
  const i=(cx&31)+(cz&31)*32;
  if(!(b[i>>3]>>(i&7)&1)){b[i>>3]|=1<<(i&7);mapDirty=true;}
}
const wasSeen=(cx,cz)=>{const b=SEEN.get((cx>>5)+','+(cz>>5)),i=(cx&31)+(cz&31)*32;return !!b&&!!(b[i>>3]>>(i&7)&1);};
function loadMap(){
  try{const o=JSON.parse(localStorage.getItem(SAVEKEY+'.map'))||{};for(const k in o)if(/^-?\d+,-?\d+$/.test(k)){const s=atob(o[k]);if(s.length===128)SEEN.set(k,Uint8Array.from(s,c=>c.charCodeAt(0)));}}catch(e){}
}
function saveMap(){
  if(!mapDirty)return;mapDirty=false;
  const o={};for(const [k,b] of SEEN)o[k]=btoa(String.fromCharCode(...b));
  try{localStorage.setItem(SAVEKEY+'.map',JSON.stringify(o));}catch(e){}
}
window.addEventListener('pagehide',saveMap);
const MAPCOL=new Map();
function mapCol(t){ // the mean colour of a block seen from above
  let c=MAPCOL.get(t);
  if(!c){
    const i=texOf(t,4),d=atlasCtx.getImageData((i&7)*16,(i>>3)*16,16,16).data;let r=0,q=0,b=0,n=0;
    for(let k=0;k<d.length;k+=4)if(d[k+3]>60){r+=d[k];q+=d[k+1];b+=d[k+2];n++;}
    MAPCOL.set(t,c=n?[r/n,q/n,b/n]:[120,120,120]);
  }
  return c;
}
function mapTop(x,z,step){ // [height, block] of the highest thing here
  const c=DIMCHUNKS[0].get(ckey(x>>4,z>>4)),lx=x&15,lz=z&15;
  if(c&&step===1)for(let y=WH-1;y>0;y--){const t=c.b[lx+lz*16+y*256];if(t!==AIR&&!(CROSS(t)&&t!==SAPLING))return [y,t];}
  const q=topAt(x,z),{h,w,bio,r}=q;let y=h,t=q.t;if(q.cap)return [q.cap[0],SNOW];if(w>0)return [w,q.ice?ICE:WATER];if(q.swamp)return hash2(x,z)<0.16?[h+5,LEAVES]:[h,GRASS];
  if(h>SEA+1&&h<ROCKLINE-9&&bio!==B_DESERT&&!q.gl&&!(r&&r.ed<2)){ // tree tops
    const p=bio===B_FOREST?0.035:bio===B_PLAINS?0.002:bio===B_SAVANNA?0.004:0.012;
    if(step===1){for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(hash2(x+a,z+b)<p){y=h+6;t=bio===B_TUNDRA||h>SEA+78?SPRUCELEAVES:LEAVES;}}
    else if(hash2(x,z)<p*9){y=h+6;t=bio===B_TUNDRA||h>SEA+78?SPRUCELEAVES:LEAVES;}
  }
  return [y,t];
}
function mapTops(cx,cz){ // what players built in a chunk that is not loaded: highest block per column
  const e=NET.chunk(0,cx,cz);if(!e||!e.size)return null;
  const o=new Map();for(const [i,v] of e){if(shown(v[0])===AIR||CROSS(v[0]))continue;const k=i&255,q=o.get(k);if(!q||q[0]<i>>8)o.set(k,[i>>8,v[0]]);}
  return o;
}
const TPX=64; // a tile is 64 pixels: 64 blocks wide, or 256 when zoomed out
function mapTile(tx,tz,s){
  const k=s+':'+tx+','+tz,W=TPX*s,n=W/16;let q=MTILE.get(k),cnt=0;
  if(q&&q.chk===mapMark)return q;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(wasSeen(tx*n+a,tz*n+b))cnt++;
  if(q&&(q.cnt===cnt||q.row<TPX)){if(q.cnt!==cnt)q.cnt=-1;q.chk=mapMark;return q;}
  const cv=document.createElement('canvas');cv.width=cv.height=TPX;
  q={cv,g:cv.getContext('2d'),cnt,chk:mapMark,row:cnt?0:TPX,tx,tz,s,old:q&&q.cv};MTILE.set(k,q);
  return q;
}
function drawTile(q,until){ // a few rows at a time, so the game keeps running
  const {tx,tz,s}=q,im=q.im||(q.im=q.g.createImageData(TPX,TPX)),X0=tx*TPX*s,Z0=tz*TPX*s;
  if(!q.up)q.up=[];
  while(q.row<TPX&&performance.now()<until){
    const pz=q.row++,z=Z0+pz*s;let tops=null,lc=null;
    for(let px=0;px<TPX;px++){
      const x=X0+px*s,cx=x>>4,cz=z>>4;
      if(!wasSeen(cx,cz)){q.up[px]=undefined;continue;}
      let [y,t]=mapTop(x,z,s);
      if(lc!==cx){lc=cx;tops=DIMCHUNKS[0].has(ckey(cx,cz))&&s===1?null:mapTops(cx,cz);}
      if(tops)for(let a=0;a<s;a++)for(let b=0;b<s;b++){const o=tops.get((x+a&15)+(z+b&15)*16);if(o&&o[0]>=y){y=o[0];t=o[1];}}
      const c=isWaterAny(t)?[52,104,196]:mapCol(t),u=q.up[px];let k=u===undefined?1:y>u?1.13:y<u?0.84:1;q.up[px]=y;
      if(isWaterAny(t)){const d=y-heightAt(x,z);k=d<2?1.25:d<4?1.06:0.88;}
      const i=(px+pz*TPX)*4;im.data[i]=Math.min(255,c[0]*k);im.data[i+1]=Math.min(255,c[1]*k);im.data[i+2]=Math.min(255,c[2]*k);im.data[i+3]=255;
    }
  }
  if(q.row>=TPX){q.g.putImageData(im,0,0);q.im=q.up=q.old=null;}
}
function openMap(){
  if(DIM!==0){toast('There is no map of '+DIMNAME[DIM]);return;}
  mapOpen=true;mapPan=false;mapMark++;$('touch').classList.add('map');mapEl.style.display='block';$('xh').style.display='none';mineHeld=placeHeld=false;
  for(const [k,q] of MTILE)if(q.s===1&&Math.hypot((q.tx+0.5)*TPX-P.x,(q.tz+0.5)*TPX-P.z)<220&&q.row>=TPX)q.cnt=-1; // builds change
  SND.noise({f:2200,q:0.8,dur:0.16,vol:0.18,sweep:0.6});goalDone('map');
}
function closeMap(){if(!mapOpen)return;mapOpen=false;$('touch').classList.remove('map');mapEl.style.display='none';$('xh').style.display='';}
function mapWheel(d){mapZoom=Math.max(0.25,Math.min(6,mapZoom*(d>0?0.8:1.25)));}
function setFlag(){
  const x=Math.round(mapX),z=Math.round(mapZ);
  if(FLAG&&Math.hypot(FLAG.x-x,FLAG.z-z)<14/mapZoom+1){FLAG=null;toast('Flag taken down');}
  else{FLAG={x,z};toast('Flag set. Friends see it on their map');}
  SND.tone({f:FLAG?760:380,dur:0.08,vol:0.16,type:'triangle'});netSendPos(true);
}
let lastDeath=null;
function updateMap(dt){
  if((mapSave-=dt)<=0){
    mapSave=1;mapMark++;
    if(DIM===0&&started){const X=Math.floor(P.x)>>4,Z=Math.floor(P.z)>>4;for(let a=-RD;a<=RD;a++)for(let b=-RD;b<=RD;b++)if(a*a+b*b<=(RD+0.5)*(RD+0.5)){const c=chunks.get(ckey(X+a,Z+b));if(c&&c.built)seeChunk(X+a,Z+b);}}
    if(mapDirty&&(updateMap.n=(updateMap.n||0)+1)%10===0)saveMap();
    if(MTILE.size>700)for(const [k,q] of MTILE){if(q.chk<mapMark-4)MTILE.delete(k);if(MTILE.size<500)break;}
  }
  if(!flagMesh){flagMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.35,400,8,1,true),new THREE.MeshBasicMaterial({color:lookVal(myLook,3),transparent:true,opacity:0.4,fog:false,depthWrite:false,side:THREE.DoubleSide}));scene.add(flagMesh);}
  flagMesh.visible=!!FLAG&&DIM===0&&!near(FLAG.x,FLAG.z,3);
  if(flagMesh.visible){const d=Math.hypot(FLAG.x-P.x,FLAG.z-P.z),k=Math.min(1,150/d),s=Math.max(1,Math.min(d,150)/45);flagMesh.position.set(P.x+(FLAG.x+0.5-P.x)*k,150,P.z+(FLAG.z+0.5-P.z)*k);flagMesh.scale.set(s,1,s);} // far flags are shown nearer
  if(!mapOpen)return;
  if(DIM!==0||dead||invOpen||(!playing&&!invOpen)){closeMap();return;}
  const v=dt*340/mapZoom,ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),az=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
  if(ax||az){mapPan=true;mapX+=ax*v;mapZ+=az*v;}
  if(!mapPan){mapX=P.x;mapZ=P.z;}
  const W=mapEl.width=mapEl.clientWidth,H=mapEl.height=mapEl.clientHeight,q=mapEl.getContext('2d'),Z=mapZoom,S=Z<0.8?4:1,B=TPX*S;
  const sx=x=>Math.round(W/2+(x-mapX)*Z),sy=z=>Math.round(H/2+(z-mapZ)*Z);
  q.imageSmoothingEnabled=Z<1;q.fillStyle='#14161b';q.fillRect(0,0,W,H);
  q.strokeStyle='rgba(255,255,255,.045)';q.lineWidth=1;const gr=Z<0.8?256:64;
  for(let x=Math.floor((mapX-W/2/Z)/gr)*gr;x<mapX+W/2/Z;x+=gr){q.beginPath();q.moveTo(sx(x)+0.5,0);q.lineTo(sx(x)+0.5,H);q.stroke();}
  for(let z=Math.floor((mapZ-H/2/Z)/gr)*gr;z<mapZ+H/2/Z;z+=gr){q.beginPath();q.moveTo(0,sy(z)+0.5);q.lineTo(W,sy(z)+0.5);q.stroke();}
  const until=performance.now()+7,todo=[];
  for(let a=Math.floor((mapX-W/2/Z)/B);a*B<mapX+W/2/Z;a++)for(let b=Math.floor((mapZ-H/2/Z)/B);b*B<mapZ+H/2/Z;b++){
    const t=mapTile(a,b,S);if(!t.cnt)continue;
    if(t.row<TPX)todo.push(t);
    const x=sx(a*B),y=sy(b*B),im=t.row<TPX?t.old:t.cv;if(im)q.drawImage(im,x,y,sx((a+1)*B)-x,sy((b+1)*B)-y);
  }
  todo.sort((a,b)=>Math.hypot((a.tx+0.5)*B-mapX,(a.tz+0.5)*B-mapZ)-Math.hypot((b.tx+0.5)*B-mapX,(b.tz+0.5)*B-mapZ));
  for(const t of todo){drawTile(t,until);if(performance.now()>until)break;}
  // villages in the parts you know; one more is looked up per frame
  let look=todo.length||performance.now()-(updateMap.v||0)<250?1:0;
  for(const k of SEEN.keys()){
    const [a,b]=k.split(',').map(Number);
    for(let rx=Math.floor(a*512/VR);rx<=Math.floor((a*512+511)/VR);rx++)for(let rz=Math.floor(b*512/VR);rz<=Math.floor((b*512+511)/VR);rz++){
      if(!VILL.has(rx+','+rz)){if(look++)continue;updateMap.v=performance.now();villageAt(rx,rz);}
      const o=POSTS.get(Math.floor(rx*VR/PR)+','+Math.floor(rz*VR/PR));if(o&&wasSeen(o.x>>4,o.z>>4)&&DIM===0)mapIcon(q,sx(o.x),sy(o.z),'x','Pillagers');
      const V=VILL.get(rx+','+rz);
      if(V&&wasSeen(V.x>>4,V.z>>4))mapIcon(q,sx(V.x),sy(V.z),'home','Village');
    }
  }
  const s0=spawnPt;mapIcon(q,sx(s0.x),sy(s0.z),'bed','Home');
  if(lastDeath&&!lastDeath.d)mapIcon(q,sx(lastDeath.x),sy(lastDeath.z),'x','You died here');
  const flag=(f,c,n)=>{const x=sx(f.x),y=sy(f.z);q.fillStyle='#000';q.fillRect(x-1,y-17,3,18);q.fillStyle=c;q.fillRect(x+2,y-17,12,8);mapText(q,n,x+4,y+13);};
  const css=c=>'#'+c.toString(16).padStart(6,'0');
  for(const r of REM.values())if(r.flag)flag(r.flag,css(lookVal(r.code,3)),r.name);
  if(FLAG)flag(FLAG,css(lookVal(myLook,3)),'Your flag '+Math.round(Math.hypot(FLAG.x-P.x,FLAG.z-P.z))+'m');
  const who=(x,z,w,c,n)=>{const X=Math.max(12,Math.min(W-12,sx(x))),Y=Math.max(12,Math.min(H-30,sy(z)));q.save();q.translate(X,Y);q.rotate(-w);q.beginPath();q.moveTo(0,-11);q.lineTo(8,9);q.lineTo(0,5);q.lineTo(-8,9);q.closePath();q.fillStyle=c;q.fill();q.lineWidth=2;q.strokeStyle='#000';q.stroke();q.restore();mapText(q,n,X,Y+21);};
  for(const r of REM.values())if(r.dim===0&&!r.dead)who(r.x,r.z,r.yaw,css(lookVal(r.code,3)),r.name);
  who(P.x,P.z,yaw,'#ffffff',Math.hypot(P.x-s0.x,P.z-s0.z)*Z<24?'':'You');
  q.strokeStyle='rgba(255,255,255,.8)';q.lineWidth=1;q.beginPath();q.moveTo(W/2-7,H/2+0.5);q.lineTo(W/2+7,H/2+0.5);q.moveTo(W/2+0.5,H/2-7);q.lineTo(W/2+0.5,H/2+7);q.stroke();
  q.fillStyle='rgba(8,10,16,.72)';q.fillRect(0,0,W,30);
  q.font='bold 13px "Courier New",monospace';q.textAlign='left';q.textBaseline='middle';q.fillStyle='#7ec850';q.fillText('WORLD MAP',14,16);q.fillStyle='#cfd3da';
  q.fillText('x '+Math.round(mapX)+'  z '+Math.round(mapZ)+'',110,16);
  q.fillStyle='rgba(8,10,16,.72)';q.fillRect(0,H-28,W,28);q.fillStyle='#9aa0ab';q.textAlign='center';q.fillText(isTouch?W<560?'drag · two fingers zoom · tap: flag':'drag to look around · two fingers zoom · tap: flag':W<760?'wheel zoom · click flag · C you · M close':'mouse or arrows: look around    wheel: zoom    click: flag    C: back to you    M: close',W/2,H-13);
}
function mapText(q,s,x,y){q.font='bold 12px "Courier New",monospace';q.textAlign='center';q.textBaseline='middle';q.lineWidth=3;q.strokeStyle='rgba(0,0,0,.85)';q.strokeText(s,x,y);q.fillStyle='#fff';q.fillText(s,x,y);}
function mapIcon(q,x,y,k,n){
  q.lineWidth=2;q.strokeStyle='#000';
  if(k==='home'){q.fillStyle='#e8c070';q.beginPath();q.moveTo(x-8,y+7);q.lineTo(x-8,y-1);q.lineTo(x,y-9);q.lineTo(x+8,y-1);q.lineTo(x+8,y+7);q.closePath();q.fill();q.stroke();q.fillStyle='#5a3a1a';q.fillRect(x-2,y+1,4,6);}
  else if(k==='bed'){q.fillStyle='#d8342c';q.fillRect(x-8,y-4,16,9);q.fillStyle='#fff';q.fillRect(x-8,y-4,5,9);q.strokeRect(x-8,y-4,16,9);}
  else{q.lineWidth=6;for(const c of ['#000','#ff5a4a']){q.strokeStyle=c;q.beginPath();q.moveTo(x-6,y-6);q.lineTo(x+6,y+6);q.moveTo(x+6,y-6);q.lineTo(x-6,y+6);q.stroke();q.lineWidth=3;}}
  mapText(q,n,x,y+17);
}

// --- inventory window (E, crafting table, chest, furnace) ---------------------------
let invOpen=false,ui=null,CUR=null,GRID=[],GN=2,uiT=0;
const invEl=$('inv'),tipEl=$('tip'),curEl=$('curitem');
const outOf=()=>GRID.length&&ui.kind!=='ench'&&ui.kind!=='anvil'?matchRecipe(GRID.map(s=>s?s.t:0),GN):null;
const ENDER=Array(27).fill(null); // the same in every ender chest, and only yours
function uget(k){
  const n=+k.slice(1);
  switch(k[0]){
    case 'i':return SL[n];case 'a':return ARMOR[n];case 'g':return GRID[n];case 'c':return ui.ender?ENDER[n]:boxGet(ui,n);
    case 'f':{const s=furnGet(ui);return [s.in,s.fuel,s.out][n];}
    case 'b':{const s=brewGet(ui);return [...s.b,s.ing,s.fuel][n];}
    case 'v':{const r=anvilOut(GRID[0],GRID[1]);return r?r.s:null;}
    case 'o':{const r=outOf();return r?mk(r.out,r.n):null;}
    case 'p':return mk(n);
  }
  return null;
}
function uset(k,s){
  const n=+k.slice(1);
  if(s&&s.n<=0)s=null;
  if(k[0]==='i')SL[n]=s;
  else if(k[0]==='a'){ARMOR[n]=s;armorChanged();}
  else if(k[0]==='g')GRID[n]=s;
  else if(k[0]==='c'){if(ui.ender)ENDER[n]=s;else boxSet(ui,n,s);}
  else if(k[0]==='f'){const f=furnGet(ui);f[['in','fuel','out'][n]]=s;if(n===0&&!s)f.p=0;furnSet(ui,f);}
  else if(k[0]==='b'){const f=brewGet(ui),was=f.ing&&f.ing.t;if(n<3)f.b[n]=s;else f[n===3?'ing':'fuel']=s;if((f.ing&&f.ing.t)!==was)f.p=0;brewSet(ui,f);}
}
const accepts=(k,s)=>k[0]==='c'&&ui.shb&&s.t===SHBOX?false:k[0]==='a'?!!ARMR[s.t]&&ARMR[s.t].p===+k.slice(1):k==='f1'?!!FUEL[s.t]:k[0]==='b'?(k==='b4'?s.t===BLAZEP:k==='b3'?isBrewIng(s.t):isPot(s.t)):k!=='f2'&&k[0]!=='v'&&k[0]!=='o'&&k[0]!=='p';
function takeOut(){ // one crafted result: use up the grid
  for(let i=0;i<GRID.length;i++)if(GRID[i]){const m=GRID[i].t===MILK;if(--GRID[i].n<=0)GRID[i]=null;if(m)giveOrDrop(BUCKET,1,0);}
}
function moveInto(keys,s){ // like shift-click: fill matching stacks first, then empty slots; returns the rest
  const m=maxStack(s.t);let n=s.n;
  for(const pass of [0,1])for(const k of keys){
    if(n<=0)break;
    if(!accepts(k,s))continue;
    const o=uget(k);
    if(pass===0&&o&&o.t===s.t&&o.n<m){const q=Math.min(n,m-o.n);uset(k,mk(o.t,o.n+q,o.d));n-=q;}
    else if(pass===1&&!o){const q=Math.min(n,m);uset(k,mk(s.t,q,s.d,s.e));n-=q;}
  }
  return n>0?mk(s.t,n,s.d,s.e):null;
}
const invKeys=range(0,36).map(i=>'i'+i);
function clickSlot(k,btn,shift){
  const s=uget(k),had=k==='f2'&&s?s.n:0;
  slotClick(k,btn,shift,s);
  if(had){const q=uget(k),n=had-(q?q.n:0),x=n*0.35;if(n>0&&survival)spawnXp(P.x,P.y+1,P.z,(x|0)+(Math.random()<x%1?1:0));}
}
function slotClick(k,btn,shift,s){
  const click=()=>SND.tone({f:520,dur:0.04,vol:0.1,type:'square',filter:1500});
  if(k[0]==='p'){ // creative list: straight into the selected hotbar slot
    if(CUR)CUR=null;else{SL[sel]=mk(s.t,shift?maxStack(s.t):1);select(sel);}
    click();invChanged();return;
  }
  if(k==='o0'){
    if(!s)return;
    if(shift){
      for(let i=0;i<64;i++){const r=outOf();if(!r||r.out!==s.t||room(r.out)<r.n)break;takeOut();giveOrDrop(r.out,r.n,0);}
    }else{
      if(CUR&&(CUR.t!==s.t||CUR.n+s.n>maxStack(s.t)))return;
      takeOut();
      if(CUR)CUR.n+=s.n;else CUR=s;
      goalItem(s.t);
    }
    SND.tone({f:640,dur:0.08,vol:0.16,type:'triangle',slide:1.3});invChanged();return;
  }
  if(k==='v0'){
    const r=anvilOut(GRID[0],GRID[1]);
    if(!r||CUR)return;
    if(survival&&lvl<r.cost){toast('That takes '+r.cost+' levels');SND.tone({f:200,dur:0.06,vol:0.12,type:'square'});return;}
    if(survival){lvl-=r.cost;showXp();}
    GRID[0]=null;if((GRID[1].n-=r.use)<=0)GRID[1]=null;
    if(shift)giveOrDrop(r.s.t,1,r.s.d,r.s.e);else CUR=r.s;
    [520,1040,1560].forEach((f,i)=>SND.tone({f,dur:0.16,vol:0.14,type:'square',filter:2600,at:i*0.03}));goalDone('anvil');invChanged();return;
  }
  if(k[0]==='b'&&k<'b3'&&s&&s.t>POT+1&&!CUR)goalDone('potion');
  if(shift&&s&&!CUR){
    let to;
    if(k[0]!=='i')to=invKeys;
    else if(ui.kind==='chest')to=range(0,ui.n||27).map(i=>'c'+i);
    else if(ui.kind==='ench')to=enchSet(s.t)&&!GRID[0]?['g0']:null;
    else if(ui.kind==='brew')to=isPot(s.t)?['b0','b1','b2']:s.t===BLAZEP?['b4','b3']:isBrewIng(s.t)?['b3']:[];
    else if(ui.kind==='anvil')to=!GRID[0]&&wearMax(s.t)?['g0']:GRID[0]&&!GRID[1]?['g1']:[];
    else if(ui.kind==='furn')to=SMELT[s.t]?['f0']:FUEL[s.t]?['f1']:[];
    else if(ARMR[s.t]&&!ARMOR[ARMR[s.t].p])to=['a'+ARMR[s.t].p];
    if(!to||!to.length)to=+k.slice(1)<9?invKeys.slice(9):invKeys.slice(0,9);
    uset(k,moveInto(to,s));
    click();invChanged();return;
  }
  if(!CUR){
    if(!s)return;
    if(btn===2&&s.n>1){const h=Math.ceil(s.n/2);CUR=mk(s.t,h,s.d);uset(k,mk(s.t,s.n-h,s.d));}
    else{CUR=s;uset(k,null);}
  }else if(!accepts(k,CUR)){
    if(k==='f2'&&s&&s.t===CUR.t&&CUR.n+s.n<=maxStack(s.t)){CUR.n+=s.n;uset(k,null);}
    else return;
  }else if(!s||(s.t===CUR.t&&maxStack(s.t)>1)){
    const n=Math.min(btn===2?1:CUR.n,maxStack(CUR.t)-(s?s.n:0),k[0]==='a'?1:64);
    if(n<=0)return;
    uset(k,mk(CUR.t,(s?s.n:0)+n,CUR.d,CUR.e));
    CUR.n-=n;if(CUR.n<=0)CUR=null;
  }else if(k[0]!=='a'||CUR.n===1){const c=CUR;CUR=s;uset(k,c);}
  click();invChanged();
}
function uiMouse(x,y,btn,shift){
  const el=document.elementFromPoint(x,y);
  if(el===bagQ){bagQ.focus();return;}
  if(document.activeElement===bagQ){bagQ.blur();if(isTouch)noKeys();}
  if(!el)return;
  const s=el.closest('[data-k]'),r=el.closest('[data-r]'),tb=el.closest('[data-tab]');if(tb){setBag(+tb.dataset.tab);return;}
  const tr=el.closest('[data-tr]'),en=el.closest('[data-en]');
  if(tr){doTrade(+tr.dataset.tr,shift);invChanged();return;}
  if(en){doEnchant(+en.dataset.en);return;}
  if(s)clickSlot(s.dataset.k,btn,shift);
  else if(r)fillRecipe(RECIPES[+r.dataset.r],shift);
  else if(!el.closest('.ipanel')&&!CUR){if(btn!==1&&![...invEl.querySelectorAll('.ipanel')].some(p=>{const q=p.getBoundingClientRect();return q.width&&x>q.left-12&&x<q.right+12&&y>q.top-12&&y<q.bottom+12;}))closeInventory();} // beside it: shut
  else if(!el.closest('.ipanel')&&CUR){throwItem(CUR.t,btn===2?1:CUR.n,CUR.d,CUR.e);if(btn===2&&CUR.n>1)CUR.n--;else CUR=null;invChanged();}
}
const needs=r=>r.any||r.g.filter(a=>a);
const fits=r=>r.any?r.any.length<=GN*GN:r.w<=GN&&r.h<=GN;
function stock(){const c={};for(const s of [...SL,...GRID])if(s)c[s.t]=(c[s.t]||0)+s.n;return c;}
function canMake(r,c){
  c={...c};
  return needs(r).every(a=>{const t=a.find(q=>c[q]>0);if(!t)return false;c[t]--;return true;});
}
function emptyGrid(){for(let i=0;i<GRID.length;i++)if(GRID[i]){const s=GRID[i];GRID[i]=null;giveOrDrop(s.t,s.n,s.d,s.e);}}
function fillRecipe(r,shift){ // recipe book: lays the ingredients out; shift crafts straight away
  if(outOf()!==r)emptyGrid();
  if(!fits(r)||!canMake(r,stock())){SND.tone({f:200,dur:0.06,vol:0.12,type:'square'});return;}
  const put=(i,a)=>{
    const q=GRID[i]?SL.findIndex(s=>s&&s.t===GRID[i].t):SL.findIndex(s=>s&&a.includes(s.t));
    if(q<0||(GRID[i]&&GRID[i].n>=maxStack(GRID[i].t)))return;
    if(GRID[i])GRID[i].n++;else GRID[i]=mk(SL[q].t);
    if(--SL[q].n<=0)SL[q]=null;
  };
  if(r.any)r.any.forEach((a,i)=>put(i,a));
  else r.g.forEach((a,i)=>{if(a)put(((i/r.w)|0)*GN+i%r.w,a);});
  if(shift)clickSlot('o0',0,true);
  SND.tone({f:520,dur:0.05,vol:0.12,type:'square',filter:1500});
  invChanged();
}
// ---- the bag of those who build freely: sorted into tabs, with a search. A thing that is in no list lands in the last tab ----
const BAG=[['Building',BRICK,'3 9 16 15 14 416 11 18 12 8 417 418 763 764 770 784 474 475 5 35 46 761 762 472 473 747-749 887 745 746 485 453-455 250 50 248 10 408 409 19-21 462 719 709-713 106-108 419-423 785 795 805 815 825 835 845 109 113 117 424-428 787 797 807 817 827 837 847 105 400 384 286 327 101 871'],
  ['Colours',WOOLR,'25-34 429-448 872-881 357-365'],
  ['Nature',GRASS,'1 45 2 4 17 13 22 7 23 41-44 141 708 484 461 1000 6 47 765 766 121 122 767 768 38-40 450 783 769 597 37 24 620 614 615 465 466 140 638 415 888 890-912 459 469 49 251 470 471 476-483 36 744 750 753'],
  ['Home',CHEST,'65 449 760 452 704 637 66 72 77 73 463 464 139 867 138 255 254 410 628 646 467 491-496 468 855 859 694 244 411'],
  ['Redstone and travel',REDST,'323 142 143 756 157 167 147 178 179 666 658 690 751 203 215 451 456-458 48 717 241 242 330 71'],
  ['Tools and fighting',292,'290-309 372-376 310-321 497-500 377-380 345 284 285 382 366 506 1057 1056 67 325 333 281-283 505 1047 1049 1050 329 331 332 326 1053 1052 1058 371 288 70 1054'],
  ['Food and potions',APPLE,'269 328 270 273-280 1041 1042 334-337 1060-1067 1026-1030 1034-1036 621 1037 1039 1040 1043 268 1033 341 346-355'],
  ['Materials',GEM,'256-267 271 272']].map(([name,icon,l])=>({name,icon,l:l.split(' ').flatMap(s=>{const [a,b]=s.split('-').map(Number);return range(a,(b||a)-a+1);})}));
{const all=new Set(INV_BLOCKS),had=new Set();for(const b of BAG)b.l=b.l.filter(t=>all.has(t)&&!had.has(t)&&had.add(t));BAG[BAG.length-1].l.push(...INV_BLOCKS.filter(t=>!had.has(t)));}
const HAN={};for(const s of ('Grass=草方块 草地|Dirt=泥土|Stone=石头|Sand=沙子|Gravel=沙砾 砂砾|Snow=雪 雪块|Ice=冰|Water=水|Lava=岩浆 熔岩|Log=橡木原木 木头|Birch Log=白桦原木 木头|Spruce Log=云杉原木 木头|Jungle Log=丛林原木 木头|Cherry Log=樱花原木 木头|Leaves=橡树树叶 叶子|Planks=橡木木板|Plank=橡木|Cobblestone=圆石 鹅卵石|Mossy Cobble=苔石 圆石|Stone Bricks=石砖|Stone Brick=石砖|Sandstone=砂岩|Chiseled Sandstone=雕纹砂岩|Brick=砖块 红砖|Glass=玻璃|Glowstone=荧石 萤石|Iron Block=铁块|Gold Block=金块|Diamond Block=钻石块|Obsidian=黑曜石|Bedrock=基岩|Pumpkin=南瓜|Cactus=仙人掌|Tall Grass=草丛 高草|Poppy=虞美人 红花|Dandelion=蒲公英 黄花|Cornflower=矢车菊 蓝花|Ore=矿石|Coal=煤炭|Coal Ore=煤矿石|Torch=火把|Bed=床|Flint & Steel=打火石|Eye of Ender=末影之眼|Boat=船 小船|Dry Grass=干草地 草方块|TNT=TNT 炸药|Netherrack=下界岩 地狱岩|End Stone=末地石|'+
 'White=白色|Red=红色|Orange=橙色|Yellow=黄色|Green=绿色|Cyan=青色|Blue=蓝色|Purple=紫色|Pink=粉红色 粉色|Black=黑色|Wool=羊毛|Carpet=地毯|Stained Glass=染色玻璃 彩色玻璃|Banner=旗帜|Dye=染料|Kelp=海带|Tube Coral=管珊瑚|Brain Coral=脑纹珊瑚|Bubble Coral=气泡珊瑚|Fire Coral=火珊瑚|Horn Coral=鹿角珊瑚|Fan=扇|Block=块|Black Smoker=黑烟囱 热泉|Magma Block=岩浆块|Tube Worms=管虫|Glow Coral=发光珊瑚|Violet=紫罗兰色|Sea Anemone=海葵|Sea Whip=海鞭|Sulfur Crust=硫磺壳|Bone Block=骨块|Deep-Sea Ooze=深海软泥|Glowing Polyps=发光水螅|Rose=玫红|Deep Coral=深海珊瑚|Spear Gun=鱼枪|Uranium Ore=铀矿石|Diving Tank=潜水氧气瓶|Uranium=铀|Tuff Bricks=凝灰岩砖|Heavy Core=沉重核心|Lectern=讲台|Scaffolding=脚手架|Painting=画|Armour Stand=盔甲架|'+
 'Birch=白桦木|Spruce=云杉木|Jungle=丛林木|Cherry=樱花木|Bamboo=竹 竹子|Crimson=绯红木|Warped=诡异木|Bamboo Planks=竹板 竹木板|Bamboo Mosaic=竹马赛克|Sapling=橡树树苗|Birch Sapling=白桦树苗|Spruce Sapling=云杉树苗|Jungle Sapling=丛林树苗|Cherry Sapling=樱花树苗|Spruce Leaves=云杉树叶 叶子|Jungle Leaves=丛林树叶 叶子|Cherry Leaves=樱花树叶 叶子|Birch Planks=白桦木板|Spruce Planks=云杉木板|Jungle Planks=丛林木板|Cherry Planks=樱花木板|Crimson Planks=绯红木板|Warped Planks=诡异木板|Slab=台阶 半砖|Stairs=楼梯|Pink Petals=粉红色花簇 花瓣|Copper Ore=铜矿石|Copper Block=铜块|Exposed Copper=斑驳的铜块|Weathered Copper=锈蚀的铜块|Oxidized Copper=氧化的铜块|Waxed Copper Block=涂蜡铜块|Lightning Rod=避雷针|Copper Bulb=铜灯|Amethyst Block=紫水晶块|Amethyst Cluster=紫水晶簇|Calcite=方解石|Smooth Basalt=平滑玄武岩|Basalt=玄武岩|Cobbled Deepslate=深板岩圆石|Deepslate Brick=深板岩砖|Deepslate Bricks=深板岩砖|Deepslate Tile=深板岩瓦|Deepslate Tiles=深板岩瓦|Sculk=幽匿块|Sculk Sensor=幽匿感测体|Sculk Shrieker=幽匿尖啸体|Soul Lantern=灵魂灯笼|Lantern=灯笼|Sea Lantern=海晶灯|Prismarine=海晶石|Prismarine Bricks=海晶石砖|Dark Prismarine=暗海晶石|Sponge=海绵|'+
 'Melon=西瓜|Sugar Cane=甘蔗|Red Mushroom=红色蘑菇|Brown Mushroom=棕色蘑菇|Bee Nest=蜂巢 蜜蜂窝|Beehive=蜂箱|Composter=堆肥桶|Campfire=营火 篝火|Cake=蛋糕|Flower Pot=花盆|Candle=蜡烛|Observer=侦测器 观察者|Comparator=红石比较器|Daylight Sensor=阳光探测器 日光传感器|Paper=纸|Sugar=糖|Carrot=胡萝卜|Potato=马铃薯 土豆|Baked Potato=烤马铃薯 烤土豆|Golden Carrot=金胡萝卜|Melon Slice=西瓜片|Melon Seeds=西瓜种子|Pumpkin Seeds=南瓜种子|Bowl=碗|Mushroom Stew=蘑菇煲 蘑菇汤|Cookie=曲奇 饼干|Pumpkin Pie=南瓜派|Egg=鸡蛋|Honeycomb=蜜脾 蜂巢|Honey Bottle=蜂蜜瓶|Sweet Berries=甜浆果|Raw=生|Cooked=熟|Rabbit=兔肉|Beef=牛肉|Porkchop=猪排 猪肉|Chicken=鸡肉|Mutton=羊肉|Tuna=金枪鱼 鱼|Grouper=石斑鱼 鱼|Swordfish=剑鱼 鱼|Swordfish Steak=熟剑鱼排 鱼|Shark=鲨鱼肉|Shark Tooth=鲨鱼牙齿|Fish=鳕鱼 鱼|Salmon=鲑鱼 三文鱼 鱼|Steak=牛排 熟牛肉|Milk Bucket=奶桶 牛奶|Raw Copper=粗铜|Copper Ingot=铜锭|Amethyst Shard=紫水晶碎片|Spyglass=望远镜|Echo Shard=回响碎片|Compass=指南针|Recovery Compass=追溯指针 指南针|Cocoa Beans=可可豆|Name Tag=命名牌|Lead=拴绳|Trial Key=试炼钥匙|Breeze Rod=旋风棒|Wind Charge=风弹|Mace=重锤|Harness=挽具|Dried Ghast=干瘪恶魂|'+
 'Crimson Nylium=绯红菌岩|Warped Nylium=诡异菌岩|Crimson Stem=绯红菌柄|Warped Stem=诡异菌柄|Nether Wart Block=下界疣块|Warped Wart Block=诡异疣块|Shroomlight=菌光体|Crimson Fungus=绯红菌 蘑菇|Warped Fungus=诡异菌 蘑菇|Crimson Roots=绯红菌索|Warped Roots=诡异菌索|Weeping Vines=垂泪藤|Nether Gold Ore=下界金矿石|Ancient Debris=远古残骸|Netherite Block=下界合金块|Crafting Table=工作台|Chest=箱子|Ender Chest=末影箱|Shulker Box=潜影盒|Jukebox=唱片机|Item Frame=物品展示框|Lily Pad=睡莲|Vines=藤蔓|Slime Block=黏液块 粘液块|Slimeball=黏液球 粘液球|Music Disc - Dawn=音乐唱片 黎明|Music Disc - Deep=音乐唱片 深处|Music Disc - Harvest=音乐唱片 丰收|Music Disc - Storm=音乐唱片 风暴|Music Disc - Far Away=音乐唱片 远方|Music Disc - Blocks=音乐唱片 方块|Hopper=漏斗|Dispenser=发射器|Dropper=投掷器|Note Block=音符盒|Furnace=熔炉|Ladder=梯子|Fence=栅栏|Bookshelf=书架|Hay Bale=干草捆|Enchanting Table=附魔台|Redstone=红石粉|Redstone Ore=红石矿石|Redstone Block=红石块|Redstone Lamp=红石灯|Lever=拉杆|Button=按钮|Pressure Plate=压力板|Redstone Torch=红石火把|Repeater=红石中继器|Piston=活塞|Sticky Piston=黏性活塞 粘性活塞|Rail=铁轨|Powered Rail=动力铁轨 充能铁轨|Sign=告示牌 牌子|Purpur Block=紫珀块|Nether Brick=下界砖 地狱砖|Soul Sand=灵魂沙|Brewing Stand=酿造台|Anvil=铁砧|Trapdoor=活板门|Fence Gate=栅栏门|Glass Pane=玻璃板|Iron Bars=铁栏杆|Beacon=信标|Wither Skeleton Skull=凋灵骷髅头颅|Cobweb=蜘蛛网|'+
 'Stick=木棍|Iron Ingot=铁锭|Gold Ingot=金锭|Flint=燧石|String=线|Bone=骨头|Bone Meal=骨粉 白色染料|Feather=羽毛|Gunpowder=火药|Rotten Flesh=腐肉|Apple=苹果|Bread=面包|Wheat=小麦|Wheat Seeds=小麦种子|Bucket=桶 铁桶|Water Bucket=水桶|Lava Bucket=岩浆桶 熔岩桶|Bow=弓|Arrow=箭|Door=木门|Iron Door=铁门|Blaze Rod=烈焰棒|Ender Pearl=末影珍珠|Wooden=木|Iron=铁|Gold=金|Golden=金|Diamond=钻石|Leather=皮革|Netherite=下界合金|Pickaxe=镐 稿子|Axe=斧 斧头|Shovel=锹 铲子|Sword=剑|Hoe=锄 锄头|Helmet=头盔|Chestplate=胸甲|Leggings=护腿 裤子|Boots=靴子 鞋子|Emerald=绿宝石|Book=书|Shears=剪刀|Saddle=鞍|Golden Apple=金苹果|Treasure Map=藏宝图 地图|Minecart=矿车|Elytra=鞘翅 翅膀|Firework Rocket=烟花火箭|Fishing Rod=钓鱼竿|Ink Sac=墨囊|Nether Wart=下界疣 地狱疣|Blaze Powder=烈焰粉|Glass Bottle=玻璃瓶|Spider Eye=蜘蛛眼|Magma Cream=岩浆膏|Ghast Tear=恶魂之泪|Shield=盾牌|Water Bottle=水瓶|Awkward Potion=粗制的药水|Potion of Healing=治疗药水|Potion of Regeneration=再生药水|Potion of Swiftness=迅捷药水 速度药水|Potion of Strength=力量药水|Potion of Fire Resistance=抗火药水|Potion of Night Vision=夜视药水|Potion of Water Breathing=水肺药水 水下呼吸药水|Potion of Poison=剧毒药水|Nether Star=下界之星|Trident=三叉戟|Prismarine Shard=海晶碎片|Prismarine Crystals=海晶砂粒|Netherite Scrap=下界合金碎片|Netherite Ingot=下界合金锭|Totem of Undying=不死图腾|Shulker Shell=潜影壳|Crossbow=弩').split('|')){const i=s.indexOf('=');HAN[s.slice(0,i)]=s.slice(i+1);}
function hanOf(name){ // Chinese names of a thing, put together from its words when it has none of its own
  if(HAN[name])return HAN[name];
  const w=name.split(' '),out=[''];
  for(let i=0;i<w.length;){let n=w.length-i;while(n>0&&!HAN[w.slice(i,i+n).join(' ')])n--;if(!n){i++;continue;}
    const l=HAN[w.slice(i,i+n).join(' ')].split(' ');i+=n;const o=out.splice(0);for(const a of o)for(const b of l)out.push(a+b);}
  return out.join(' ');
}
const OLDHAN='圓圆頭头磚砖橡橡樹树葉叶鐵铁鑽钻塊块礦矿銅铜錠锭劍剑鎬镐鍬锹鏟铲鋤锄頭头盔盔護护褲裤紅红橙橙黃黄綠绿藍蓝純纯紫紫燈灯籠笼門门欄栏柵栅樓楼臺台階阶發发岩岩漿浆熔熔爐炉沙沙礫砾雲云叢丛櫻樱異异緋绯綠绿竹竹馬马賽赛鈴铃薯薯豬猪雞鸡魚鱼鮭鲑鱈鳕鯊鲨蘿萝蔔卜蘋苹麵面包包湯汤蜂蜂窩窝書书畫画軌轨車车動动壓压鈕钮桿杆紙纸墊垫種种羅罗針针鏡镜鑰钥龍龙陽阳測测偵侦線线絲丝鑿凿離离劑剂藥药煙烟網网凋凋靈灵體体潛潜殼壳氣气鈾铀槍枪鏽锈蝕蚀蠟蜡軟软晶晶簇簇閃闪電电盤盘鐘钟滿满縛缚繩绳貼贴牆墙邊边騎骑擺摆飾饰彈弹風风錘锤裝装備备標标準准監监視视聽听聲声響响後后雙双復复'; // the older way to write some of them, and the newer one
const NEWHAN={};for(let i=0;i<OLDHAN.length;i+=2)NEWHAN[OLDHAN[i]]=OLDHAN[i+1];
const FINDS=new Map();
function bagFind(q){ // English by the beginnings of words or a part of the name, Chinese also with characters left out
  q=[...q.toLowerCase().trim()].map(c=>NEWHAN[c]||c).join('');const ws=q.split(/\s+/).filter(Boolean);if(!ws.length)return null;
  if(!FINDS.size)for(const b of BAG)for(const t of b.l)FINDS.set(t,[(NAMES[t]||'').toLowerCase(),hanOf(NAMES[t]||'').toLowerCase()]);
  const han=/[\u3400-\u9fff]/,skip=(s,w)=>s.split(' ').some(n=>{let i=0;for(const c of n)if(c===w[i])i++;return i===w.length;}),rank=[[],[],[]];
  for(const [t,[en,zh]] of FINDS){
    let r=0;for(const w of ws){const k=en===w||zh.split(' ').includes(w)?0:han.test(w)?zh.includes(w)?1:skip(zh,w)?2:9:en.startsWith(w)||en.includes(' '+w)?0:en.includes(w)||zh.includes(w)?1:9;r=Math.max(r,k);}
    if(r<9)rank[r].push(t);
  }
  return rank.flat();
}
let bagTab=0;const bagQ=$('bagQ');
function setBag(t){bagTab=t;bagQ.value='';scrollY=0;renderInv();SND.tone({f:520,dur:0.04,vol:0.1,type:'square',filter:1500});}
bagQ.addEventListener('input',e=>{if(!invOpen)return;const l=bagFind(bagQ.value);if(e.isComposing&&l&&!l.length)return;scrollY=0;renderInv();}); // half a word that is still being put together finds nothing yet: the list stays
bagQ.addEventListener('compositionend',()=>{if(invOpen){scrollY=0;renderInv();}});
bagQ.addEventListener('keydown',e=>{
  e.stopPropagation();if(e.isComposing||e.keyCode===229)return;
  if(e.code==='Escape'){e.preventDefault();closeInventory();}else if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();bagQ.blur();if(isTouch)noKeys();}
});
for(const [n,on] of [['focus',true],['blur',false]])bagQ.addEventListener(n,()=>invEl.classList.toggle('typing',on));
let wantAll=false,scrollY=0;
function renderInv(){
  const body=$('invbody'),book=$('recipes'),old=body.querySelector('.plist');
  if(old)scrollY=old.scrollTop;
  const grid=(cls,keys,cols)=>{
    const g=document.createElement('div');g.className='igrid '+(cls||'');g.style.gridTemplateColumns='repeat('+cols+',44px)';
    for(const k of keys){
      const d=document.createElement('div');d.className='icell';d.dataset.k=k;
      const s=uget(k);
      if(k[0]==='a'&&!s){d.classList.add('ghost');fillSlot(d,mk(k==='a4'?SHIELD:ARM0+1+(+k.slice(1))*3));}
      if(k[0]==='b'&&!s){d.classList.add('ghost');fillSlot(d,mk(k==='b4'?BLAZEP:k==='b3'?WARTI:BOTTLE));}
      if(k[0]==='i'&&+k.slice(1)===sel)d.classList.add('cur');
      fillSlot(d,s);g.appendChild(d);
    }
    return g;
  };
  const row=(...e)=>{const r=document.createElement('div');r.className='irow';r.append(...e);return r;};
  const tag=(c,h)=>{const d=document.createElement('div');d.className=c;d.innerHTML=h||'';return d;};
  body.textContent='';bagQ.style.display=ui.kind==='inv'&&!survival?'':'none';
  const k=ui.kind,craft=k==='inv'||k==='craft';
  $('ititle').textContent={inv:survival?'INVENTORY':'BLOCKS AND ITEMS',craft:'CRAFTING TABLE',chest:'CHEST',furn:'FURNACE',ench:'ENCHANTING TABLE',brew:'BREWING STAND',anvil:'ANVIL',trade:(PROF[ui.prof]||'').toUpperCase()}[k];
  if(ui.title)$('ititle').textContent=ui.title;
  $('ihint').innerHTML=isTouch?k==='trade'?'tap an offer &middot; hold: trade all you have':k==='inv'&&!survival?'tap: into the chosen slot of the bar &middot; hold: a full stack':'tap: take, put &middot; hold: half, one &middot; twice: move over':k==='trade'?'click an offer &middot; <b>Shift</b>+click trades all you have &middot; <b>E</b> closes':k==='inv'&&!survival?'click: into the selected hotbar slot &middot; <b>1-9</b> pick the slot &middot; <b>Shift</b> a full stack':
    '<b>Left</b> take/put all &middot; <b>Right</b> half/one &middot; <b>Shift</b> move &middot; <b>E</b> closes';
  if(k==='inv'&&!survival){
    const found=bagFind(bagQ.value),l=found||(bagTab<0?BAG.flatMap(b=>b.l):BAG[bagTab].l),tabs=document.createElement('div');tabs.className='btabs';
    for(let i=-1;i<BAG.length;i++){const d=document.createElement('div');d.className='icell btab'+(!found&&i===bagTab?' cur':'');d.dataset.tab=i;if(i<0)d.textContent='ALL';else fillSlot(d,mk(BAG[i].icon));tabs.appendChild(d);}
    $('ititle').textContent=(found?'FOUND: '+l.length:bagTab<0?'EVERYTHING':BAG[bagTab].name).toUpperCase();
    const g=grid('plist',l.map(t=>'p'+t),9);if(!l.length)g.appendChild(tag('none','nothing found'));body.append(tabs,g);g.scrollTop=scrollY;
  }else if(k==='inv')body.appendChild(row(grid('arm',['a0','a1','a2','a3','a4'],2),tag('def','ARMOUR<br><b>'+armorPts()+'</b> / 20'),grid('',range(0,4).map(i=>'g'+i),2),tag('arrow',PX.of('make')),grid('big',['o0'],1)));
  else if(k==='craft')body.appendChild(row(grid('',range(0,9).map(i=>'g'+i),3),tag('arrow',PX.of('make')),grid('big',['o0'],1)));
  else if(k==='trade'){
    const l=document.createElement('div');l.className='offers two';
    TRADES[ui.prof].forEach((o,i)=>{
      const {left}=offerOf(ui.prof,i,ui.key),ok=left>0&&(!survival||countOf(o[0])>=o[1]),d=document.createElement('div');d.className='offer'+(ok?'':' no');d.dataset.tr=i;
      for(const [t,n,e] of [[o[0],o[1]],[0],[o[2],o[3],o[4]]]){
        if(!t){const a=document.createElement('span');a.className='arrow';a.innerHTML=PX.of(left>0?'make':'x');d.appendChild(a);continue;}
        const c=document.createElement('div');c.className='icell';fillSlot(c,mk(t,n,0,e?1:0));d.appendChild(c);const b=document.createElement('b');b.textContent=(n>1?n+' ':'')+(e?'Enchanted ':'')+NAMES[t];d.appendChild(b);
      }
      l.appendChild(d);
    });
    body.appendChild(l);
  }else if(k==='ench'){
    const l=document.createElement('div'),s=GRID[0],of=enchOffers(ui,s),b=shelves(ui);l.className='offers';
    for(let i=0;i<3;i++){
      const o=of[i],d=document.createElement('div');d.className='offer rune'+(o&&(!survival||lvl>=o.cost)?'':' no');if(o)d.dataset.en=i;
      d.innerHTML=o?'<i>'+(i+1)+'</i><b>'+o.hint+' ...?</b><span>level '+o.cost+'</span>':'<b>&nbsp;</b>';l.appendChild(d);
    }
    const n=tag('def',s&&s.e?'already enchanted':s&&!enchSet(s.t)?'cannot be enchanted':!s?'put in a tool,<br>weapon or armour':'your level <b>'+lvl+'</b>');
    const c=document.createElement('div');c.className='fcol';c.append(grid('',['g0'],1),n,tag('def',b+' / 15 bookshelves'));
    body.appendChild(row(c,l));
  }
  else if(k==='brew'){
    const s=brewGet(ui),c=document.createElement('div'),f=document.createElement('div');c.className=f.className='fcol';
    f.append(tag('def','fuel'),grid('',['b4'],1),tag('def','<b>'+s.ch+'</b> brews left'));
    c.append(grid('',['b3'],1),tag('drip','<i style="height:'+Math.round(s.p/BREWT*100)+'%"></i>'),grid('',['b0','b1','b2'],3));
    const wait=!s.b.some(o=>o)?'put in bottles of water':!s.ing?'now an ingredient:<br>nether wart comes first':!s.b.some(o=>brewOne(o,s.ing.t))?'that does nothing here':s.ch<=0&&!s.fuel?'needs blaze powder':'brewing, '+Math.ceil(BREWT-s.p)+' s';
    body.appendChild(row(f,c,tag('def wide',wait)));
  }else if(k==='anvil'){
    const r=anvilOut(GRID[0],GRID[1]);
    body.appendChild(row(grid('',['g0'],1),tag('arrow','+'),grid('',['g1'],1),tag('arrow',PX.of('make')),grid('big'+(r&&survival&&lvl<r.cost?' no':''),['v0'],1),tag('def wide',r?'costs <b>'+r.cost+'</b> of your '+lvl+' levels':GRID[0]&&GRID[1]?'these do not go together':'a worn thing, then<br>its material or a second one')));
  }
  else if(k==='chest')body.appendChild(grid('',range(0,ui.n||27).map(i=>'c'+i),ui.n===5?5:ui.n===9?3:9));
  else{
    const s=furnGet(ui),fire=tag('fire','<i style="height:'+(s.b>0?Math.max(8,Math.round(s.b/(s.bt||1)*100)):0)+'%"></i>');
    const col=document.createElement('div');col.className='fcol';col.append(grid('',['f0'],1),fire,grid('',['f1'],1));
    body.appendChild(row(col,tag('prog','<i style="width:'+Math.round(s.p*10)+'%"></i>'),grid('big',['f2'],1)));
  }
  if(k!=='inv'||survival)body.appendChild(grid('main',invKeys.slice(9),9));
  body.appendChild(grid('main',invKeys.slice(0,9),9));
  book.parentElement.style.display=craft&&survival||k==='craft'?'block':'none';
  if(craft){
    const c=stock(),top=book.scrollTop,fams=new Set();
    book.textContent='';
    RECIPES.map((r,i)=>[r,i,canMake(r,c)&&fits(r)]).sort((a,b)=>b[2]-a[2]).forEach(([r,i,ok])=>{
      if(r.fam&&!ok){if(fams.has(r.fam))return;fams.add(r.fam);} // of ten colours show the ones that can be made, and one more
      const d=document.createElement('div');d.className='icell'+(ok?'':' no');d.dataset.r=i;
      fillSlot(d,mk(r.out,r.n));book.appendChild(d);
    });
    book.scrollTop=top;
  }
  hovEl=null;hovCell(cellAt(vcx,vcy));
  curEl.textContent='';fillSlot(curEl,CUR);
  curEl.style.display=CUR?'block':'none';
}
const vcur=$('vcur');
let vcx=0,vcy=0,hovEl=null;
function moveVcur(){
  vcur.style.left=curEl.style.left=vcx+'px';vcur.style.top=curEl.style.top=vcy+'px';
  tipEl.style.left=Math.min(window.innerWidth-tipEl.offsetWidth-8,vcx+18)+'px';tipEl.style.top=Math.max(4,vcy-tipEl.offsetHeight-6)+'px';
}
function cellAt(x,y){
  const el=document.elementFromPoint(x,y);
  return el?el.closest('.icell'):null;
}
function describe(c){
  const e=s=>s.replace(/[<>&]/g,'');
  if(c.dataset.tab)return c.dataset.tab<0?'Everything':BAG[c.dataset.tab].name;
  if(c.dataset.r){
    const r=RECIPES[+c.dataset.r],n={};
    for(const a of needs(r)){const t=a===undefined?0:a[0]>=WOOLW&&a[0]<=WOOLK&&a.length>4?'Any Wool':a[0]===PLANKS&&a.length>1?'Any Planks':a.length>1&&a.includes(LOG)?'Any Log':NAMES[a[0]];n[t]=(n[t]||0)+1;}
    return '<b>'+e(NAMES[r.out])+(r.n>1?' &times;'+r.n:'')+'</b>'+Object.entries(n).map(([t,q])=>q+' &times; '+e(t)).join('<br>')+(fits(r)?'':'<br><i>needs a crafting table</i>');
  }
  const s=uget(c.dataset.k);
  if(!s)return c.dataset.k[0]==='a'?['Helmet','Chestplate','Leggings','Boots','Shield or totem'][+c.dataset.k.slice(1)]:'';
  const o=['<b>'+e(itemName(s))+'</b>'],k=TOOL[s.t],w=wearMax(s.t);
  if(s.t===SHIELD)o.push('worn in the other hand, '+(isTouch?'hold the button with the shield':'sneak (C)')+' to raise it');
  if(isPot(s.t)&&s.t>POT+1)o.push(['mends 2 hearts','mends 1 heart every 2 seconds','you run faster','you hit harder','fire and lava do no harm','you see in the dark','you can breathe under water','drains you down to half a heart'][s.t-POT-2]+(s.e&4?'<br>throw it':''));
  if(k)o.push('Attack '+(k.dmg+1));
  if(ARMR[s.t]&&ARMR[s.t].pts)o.push('Armour '+ARMR[s.t].pts);
  if(FOOD[s.t])o.push('Food '+FOOD[s.t][0]/2+' '+PX.of('food'));
  if(s.t===SHBOX&&s.e){const l=range(0,27).map(i=>vbox(itemBox(s),i)).filter(q=>q);o.push(...l.slice(0,5).map(q=>e(itemName(q))+' &times;'+q.n));if(l.length>5)o.push('<i>and '+(l.length-5)+' more</i>');}
  else if(s.t===SHBOX)o.push('keeps what is inside when you break it');
  if(s.t===TOTEM)o.push('saves you from death, in your hand or the other hand');if(nethOf(s.t))o.push('<i>anvil + netherite ingot: netherite</i>');
  if(s.e&&s.t!==SHBOX)o.push(...enchList(s.t,s.e).map(q=>'<em>'+q+'</em>'));
  if(w&&s.d)o.push((w-s.d)+' / '+w+' uses left');
  return o.join('<br>');
}
function hovCell(c){
  if(hovEl===c)return;
  if(hovEl)hovEl.classList.remove('hov');
  hovEl=c;
  const h=c&&!CUR?describe(c):'';
  if(c)c.classList.add('hov');
  tipEl.innerHTML=h;tipEl.style.display=h?'block':'none';
  if(h)moveVcur();
}
// ---- chests open ----
// While somebody looks into a chest, the graphics card leaves out the closed one (uLid) and a model with a hinged lid stands there.
const LIDS=new Map(),hasLid=t=>isChest(t)||t===ECHEST||t===SHBOX;
function lidBox(p,c,u,ix,B,t,skip=''){ // one box with its part of the pictures of block t
  const S=[[[1,0,1],[0,0,-1],[0,1,0],2,1],[[0,0,0],[0,0,1],[0,1,0],2,1],[[0,0,1],[1,0,0],[0,1,0],0,1],[[1,0,0],[-1,0,0],[0,1,0],0,1],[[0,1,1],[1,0,0],[0,0,-1],0,2],[[0,0,0],[1,0,0],[0,0,1],0,2]],SHD=[0.8,0.8,0.7,0.7,1,0.55],L=[B[3]-B[0],B[4]-B[1],B[5]-B[2]];
  for(let f=0;f<6;f++){
    if(skip.includes(f))continue;const [o,U,V,a,b]=S[f],ti=texOf(t,f),x0=(ti&7)*0.125,y0=1-((ti>>3)+1)*ROWV,q=p.length/3;
    for(const [s,w] of [[0,0],[1,0],[1,1],[0,1]]){
      const P=[0,1,2].map(i=>B[i]+(o[i]+U[i]*s+V[i]*w)*L[i]);p.push(...P);c.push(SHD[f],SHD[f],SHD[f]);
      const cu=(a===2?P[2]:P[0]),cv=b===1?P[1]:P[2],m=v=>Math.max(0.02,Math.min(0.98,v));u.push(x0+m((f===0||f===3)?1-cu:cu)*0.125,y0+m(b===2?1-cv:cv)*ROWV);
    }
    ix.push(q,q+1,q+2,q,q+2,q+3);
  }
}
function lidMesh(B,t,skip,mat,off,dark){
  const p=[],c=[],u=[],ix=[];lidBox(p,c,u,ix,B,t,skip);
  if(dark){const q=p.length/3,r=texOf(t,4),x0=(r&7)*0.125,y0=1-((r>>3)+1)*ROWV;for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){p.push(a?B[3]:B[0],dark,b?B[5]:B[2]);c.push(0.22,0.2,0.2);u.push(x0+(0.1+0.8*a)*0.125,y0+(0.1+0.8*b)*ROWV);}ix.push(q,q+1,q+2,q,q+2,q+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.translate(-off[0],-off[1],-off[2]);return new THREE.Mesh(g,mat);
}
function lidModel(t){
  const u=1/16,g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,side:THREE.DoubleSide}),lid=new THREE.Group();g.add(lid);
  if(t===SHBOX){g.add(lidMesh([0.6*u,0,0.6*u,15.4*u,0.5,15.4*u],t,'4',mat,[0.5,0,0.5],0.12));lid.position.y=0.36;lid.add(lidMesh([0.4*u,0.36,0.4*u,15.6*u,15.6*u,15.6*u],t,'5',mat,[0.5,0.36,0.5]));return {g,lid,mat,box:true};}
  let f=2;if(isChest(t))for(let i=0;i<4;i++)if(texOf(t,i)===78)f=i;
  const n=[[1,0],[-1,0],[0,1],[0,-1]][f],h=9.6*u,back=[0.5-n[0]*7*u,h,0.5-n[1]*7*u];
  g.add(lidMesh([u,0,u,15*u,h,15*u],t,'4',mat,[0.5,0,0.5],0.14));lid.position.set(back[0]-0.5,h,back[2]-0.5);lid.add(lidMesh([u,h,u,15*u,14*u,15*u],t,'5',mat,back));
  return {g,lid,mat,ax:new THREE.Vector3(-n[1],0,n[0])};
}
function lidSound(t,open,x,y,z){
  const v=1/(1+Math.hypot(x-P.x,y-P.y,z-P.z)*0.16);if(v<0.12)return;
  if(t===SHBOX){SND.tone({f:open?210:330,dur:0.28,vol:0.12*v,type:'triangle',slide:open?1.6:0.6});SND.noise({f:open?700:500,q:1.5,dur:0.18,vol:0.16*v});return;}
  const e=t===ECHEST?0.7:1;
  if(open){SND.noise({f:2300,q:2.5,dur:0.02,vol:0.2*v});SND.tone({f:260*e,dur:0.05,vol:0.16*v,type:'triangle'});creakSound(105*e,0.42,0.2*v,0.05,1.2);}
  else{creakSound(120*e,0.2,0.09*v,0,0.85);SND.tone({f:118*e,dur:0.14,vol:0.42*v,type:'triangle',at:0.18,slide:0.6});SND.tone({f:260*e,dur:0.06,vol:0.16*v,type:'triangle',at:0.18});SND.noise({f:520*e,q:0.8,dur:0.08,vol:0.34*v,type:'lowpass',at:0.18});SND.noise({f:2100,q:2.5,dur:0.02,vol:0.14*v,at:0.2});}
  if(t===ECHEST)SND.tone({f:open?620:480,dur:0.6,vol:0.06*v,type:'sine',vibF:7,vibD:30,slide:open?1.3:0.75});
}
function updateLids(dt){
  const want=new Set(),add=(x,y,z)=>{if(!Number.isInteger(x)||!Number.isInteger(y)||!Number.isInteger(z)||!near(x,z,48))return;const t=getBlock(x,y,z);if(hasLid(t)){const k=x+','+y+','+z;want.add(k);if(!LIDS.has(k)){const m=lidModel(t);m.g.position.set(x+0.5,y,z+0.5);m.g.visible=false;scene.add(m.g);LIDS.set(k,{...m,t,x,y,z,a:0,dim:DIM,on:false});}}};
  if(ui&&ui.kind==='chest'&&ui.x!==undefined&&ui.sub===undefined)add(ui.x,ui.y,ui.z);
  for(const r of REM.values())if(r.box&&r.active&&r.dim===DIM)add(...r.box);
  if(!LIDS.size)return;
  let i=0;
  for(const [k,l] of LIDS){
    const to=want.has(k)?1:0,gone=l.dim!==DIM||getBlock(l.x,l.y,l.z)!==l.t;
    if(!gone&&(to===1)!==l.on){l.on=to===1;SND.from(l.x+0.5,l.y+0.7,l.z+0.5,()=>lidSound(l.t,l.on,l.x,l.y,l.z));}
    l.a+=Math.max(-dt*4.2,Math.min(dt*3.4,to-l.a));
    if(gone||(!to&&l.a<=0.002)){scene.remove(l.g);l.g.traverse(o=>o.geometry&&o.geometry.dispose());l.mat.dispose();LIDS.delete(k);continue;}
    const q=LIDU.value[i],e=1-Math.pow(1-l.a,3),cap=isOpaque(getBlock(l.x,l.y+1,l.z))?0.25:1;l.g.visible=i<4;if(i<4)q.set(l.x+0.5,l.y,l.z+0.5,1);i++;
    if(l.box){l.lid.position.y=0.36+0.5*e*cap;l.lid.rotation.y=e*cap*Math.PI*1.5;}else l.lid.quaternion.setFromAxisAngle(l.ax,e*cap*1.45);
    let L=getLight(l.x,l.y+1,l.z);if(isOpaque(getBlock(l.x,l.y+1,l.z)))L=getLight(l.x+(l.ax?l.ax.z:0),l.y,l.z-(l.ax?l.ax.x:1));l.mat.color.setScalar(Math.max((L&15)/15,(L>>4)/15*AMB.value,MINL.value));
  }
  for(;i<4;i++)LIDU.value[i].w=0;
}
function openInventory(kind='inv',c){
  if(spec)return;
  ui={kind,...c};CUR=null;GN=kind==='craft'?3:kind==='ench'?1:2;GRID=kind==='ench'?[null]:kind==='anvil'?[null,null]:kind==='craft'||(kind==='inv'&&survival)?Array(GN*GN).fill(null):[];
  if(kind==='brew')brewKeep(ui);
  invOpen=true;playing=false;bagQ.value='';
  keys={};mineHeld=placeHeld=false;eatT=0;bowT=0;
  invEl.style.display='flex';document.body.classList.add('win');
  if(locked){vcx=window.innerWidth/2;vcy=window.innerHeight/2;vcur.style.display='block';}
  renderInv();moveVcur();
  if(kind==='chest'&&(c.sub!==undefined||hasLid(getBlock(c.x,c.y,c.z))))netSendPos(true); // the lid makes the sound
  else if(kind==='chest'){netSendPos(true);SND.tone({f:150,dur:0.16,vol:0.2,type:'square',filter:500,slide:1.5});SND.noise({f:500,q:0.8,dur:0.12,vol:0.12});}
  else SND.tone({f:660,dur:0.06,vol:0.13,type:'square',filter:1400});
}
function closeInventory(resume=true){
  emptyGrid();
  if(CUR){const c=CUR;CUR=null;giveOrDrop(c.t,c.n,c.d,c.e);}
  const mine=ui&&ui.ender,lidded=ui&&ui.kind==='chest'&&(ui.sub!==undefined||hasLid(getBlock(ui.x,ui.y,ui.z)));GRID=[];ui=null;if(mine)savePlayer();
  invOpen=false;if(document.activeElement===bagQ){bagQ.blur();if(isTouch)noKeys();}
  netSendPos(true);invEl.style.display='none';document.body.classList.remove('win');
  vcur.style.display='none';curEl.style.display='none';tipEl.style.display='none';
  hovCell(null);invChanged();
  if(!resume)return;
  playing=true;
  if(!lidded)SND.tone({f:440,dur:0.06,vol:0.13,type:'square',filter:1400});
  if(!locked&&!fallback&&!isTouch){
    grabMouse();
  }
}
function updateUi(dt){ // the window follows the shared world: someone else may use the same chest, or break it
  flushInv();
  if(!invOpen)return;
  if(ui.kind==='trade'){if(!alive(ui.mob)||Math.hypot(ui.mob.x-P.x,ui.mob.z-P.z)>8)closeInventory();return;}
  if(ui.sub!==undefined){if(!modHook('boxOk',ui))closeInventory();return;} // a chest of the submarine
  if(!['furn','chest','craft','ench','brew','anvil'].includes(ui.kind))return;
  const b=getBlock(ui.x,ui.y,ui.z);
  if(!(ui.kind==='furn'?isFurn(b):ui.kind==='chest'?ui.ender?b===ECHEST:boxSlots(b)===(ui.n||27):ui.kind==='ench'?b===ENCHT:ui.kind==='brew'?b===BREW:ui.kind==='anvil'?b===ANVIL:b===CRAFT)||Math.hypot(ui.x+0.5-P.x,ui.y+0.5-P.y-1,ui.z+0.5-P.z)>8){closeInventory();return;}
  uiT-=dt;
  if(ui.kind==='furn'&&uiT<=0){uiT=0.25;furnLook(ui.x,ui.y,ui.z,furnGet(ui));renderInv();}
  if(ui.kind==='brew'&&uiT<=0){uiT=0.25;brewKeep(ui);renderInv();}
}
invEl.addEventListener('mousedown',e=>{if(!locked&&invOpen&&e.target.closest('.ipanel')){e.preventDefault();vcx=e.clientX;vcy=e.clientY;uiMouse(vcx,vcy,e.button,e.shiftKey);}});
invEl.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('mousemove',e=>{if(invOpen&&!locked){vcx=e.clientX;vcy=e.clientY;moveVcur();hovCell(cellAt(vcx,vcy));}});

// --- armour ---------------------------------------------------------------------------
const armorPts=()=>ARMOR.reduce((a,s)=>a+(s?ARMR[s.t].pts:0),0);
const hasShield=()=>!!ARMOR[4]&&ARMOR[4].t===SHIELD;
const armorLook=()=>ARMOR.map((s,i)=>s?i===4?s.t===SHIELD?1:0:ARMR[s.t].m:0).join('');
function armorChanged(){if([0,1,2,3].every(i=>ARMOR[i]&&ARMR[ARMOR[i].t].m===5))goalDone('netherite');updateHearts();netSendPos(true);}

// --- goals: the usual first steps, shown one at a time ------------------------------------
const GOALS=[['wood','Getting Wood','punch a tree to get logs',[LOG,BIRCH,SPRUCELOG,JLOG,CHLOG]],['table','Benchmaking','press E, make planks, then a crafting table',[CRAFT]],
  ['pick','Time to Mine!','place the table, right-click it, make a wooden pickaxe',range(TOOL0,4)],['stone','Getting an Upgrade','mine stone, make a stone pickaxe',[TOOL0+1,TOOL0+2,TOOL0+3]],
  ['furn','Hot Topic','make a furnace from 8 cobblestone',[FURN]],['iron','Acquire Hardware','smelt iron ore into an ingot',[IRONI]],
  ['ipick','Isn\'t It Iron Pick','make an iron pickaxe',[TOOL0+2,TOOL0+3]],['village','Good Neighbours','find a village, people there trade',[]],['trade','What a Deal','sell something to a villager for emeralds',[EMERALD]],
  ['gem','Diamonds!','find diamonds deep down',[GEM]],['ench','Enchanter','make an enchanting table (book, 2 diamonds, 4 obsidian) and use it',[]],['rod','Into Fire','build an obsidian portal, get a blaze rod in the Nether',[ROD]]];
let goals={};
const EXTRA={hunt:'Catch of the Day',dolphin:'So Long, and Thanks',turtle:'Slow and Steady',shark:'Bigger Boat',hghast:'Stay Hydrated!',sky4:'Room For Four',trial:'Minecraft: Trial Edition',vault:'Under Lock and Key',wind:'Who Needs Rockets?',mace:'Over-Overkill',lect:'Dear Diary',banner:'Under One Flag',lead:'Come Along',scaf:'High Works',paint:'A Real Masterpiece',stand:'Well Dressed',name:'Hello, My Name Is',jungle:'Welcome to the Jungle',cherry:'In Full Bloom',bamboo:'Grows Like a Weed',parrot:'Pretty Polly',shoulder:'Shoulder to Lean On',jtemple:'Lost Temple',geode:'Crystal Clear',lrod:'Surge Protector',spy:'Is It a Bird?',sculk:'Did You Hear That?',ancient:'Sneak 100',deep:'It Was Worth It',warden:'Oh No',scrape:'Wax Off',cake:'The Lie',honey:'Bee Our Guest',cat:'A Complete Catalogue',compost:'Waste Not',camp:'Campfire Song',milk:'Got Milk?',egg:'Which Came First?',observe:'It Saw That',compare:'Full House',breed:'The Parrots and the Bats',map:'Cartographer',dog:'Best Friends Forever',horse:'Saddle Up',power:'Power On',rail:'On A Rail',fish:'Fishy Business',city:'The City at the End of the Game',wings:'Sky\'s the Limit',fort:'A Terrible Fortress',potion:'Local Brewery',shield:'Not Today, Thank You',ghast:'Return to Sender',anvil:'Good as New',fireres:'Hot Stuff',mine:'Lost Tracks',temple:'Tomb Raider',wreck:'Sunken Treasure',trident:'A Throwaway Joke',wither:'Withering Heights',beacon:'Bring Home the Beacon',bolt:'Very Very Frightening',dye:'A Sheep of Another Colour',hopper:'It Sorts Itself Out',note:'Play It Again',debris:'Hidden in the Depths',netherite:'Cover Me in Debris',box:'Moving House',totem:'Postmortal',raid:'Hero of the Village',captain:'Voluntary Exile',xbow:'Ol\' Betsy',slime:'Sticky Situation',witch:'Bubble, Bubble',juke:'Sound of Music',frame:'On Display',nforest:'Hot Tourist Destinations',barter:'Oh Shiny',strider:'This Boat Has Legs'}; // surprises, not in the list
// every goal with a picture and how to get it; the screen on L shows them
const GSHOW=[['FIRST STEPS',GOALS.map(g=>[g[0],{wood:LOG,table:CRAFT,pick:TOOL0,stone:TOOL0+1,furn:FURN,iron:IRONI,ipick:TOOL0+2,village:HAY,trade:EMERALD,gem:GEM,ench:ENCHT,rod:ROD}[g[0]],g[2]])],
  ['FARM AND ANIMALS',[['breed',WHEATI,'feed two animals of a kind their favourite food'],['dog',BONE,'tame a wolf with bones'],['horse',SADDLE,'tame a horse and put a saddle on it'],['dye',DYE+4,'dye a sheep'],['fish',FROD,'catch a fish with a rod']]],
  ['UP IN THE AIR',[['hghast',DGHA,'put a dried ghast on water (four ghast tears round soul sand) and let it grow up'],['sky4',HARN,'fly on a happy ghast with a friend (harness: leather, glass, wool)']]],
  ['TRIAL CHAMBERS',[['trial',TUFB,'find the trial chambers: a small ruin of tuff and copper, and a ladder down'],['vault',TKEY,'win a fight at a trial spawner and open a vault with the key'],['wind',WINDC,'throw a wind charge at your feet and fly (breeze rods)'],['mace',MACE,'fall on a monster with the mace (heavy core from the vault behind the Breeze, breeze rod)']]],
  ['TOGETHER',[['lect',LECT,'write something for the others in the book on a lectern'],['banner',BANN+1,'put a pattern on a banner with a dye; a click changes the pattern'],['lead',LEADI,'lead an animal to a fence and tie it there'],['scaf',SCAF,'build a tower of scaffolding by clicking its foot (Space: up, C: down)']]],
  ['A PLACE TO LIVE',[['paint',PAINT,'hang up a painting and click it to choose the picture'],['stand',ASTAND,'dress an armour stand from head to toe'],['name',NTAG,'give an animal a name (paper, string, iron)']]],
  ['WILD WOODS',[['jungle',JSAP,'find a jungle among the forests'],['cherry',PETAL,'find a cherry grove in the meadows'],['bamboo',BAMB,'cut some bamboo'],['parrot',MSEEDS,'win a parrot over with seeds'],['shoulder',CHLEAF,'stand still until your parrot sits on your shoulder'],['jtemple',MOSSY,'open a chest in the jungle temple']]],
  ['THE DEEP',[['geode',SHARD,'find a hollow ball of amethyst inside the rock'],['spy',SPYGL,'look at an animal or a friend far away through a spyglass (copper, amethyst)'],['lrod',LROD,'see lightning strike a copper lightning rod'],['scrape',COPB+3,'scrape green copper clean with an axe'],['sculk',SENS,'let a sculk sensor hear you'],['ancient',DSBR,'find the ancient city: a ladder in a ring of dark bricks up in the hills'],['deep',ECHO,'open a chest in the ancient city'],['warden',SCULK,'meet the Warden. Then run']]],
  ['GARDEN AND KITCHEN',[['cake',CAKE,'bake a cake (milk, sugar, egg, wheat) and eat a slice'],['milk',MILK,'milk a cow with a bucket'],['egg',EGG,'hatch a chick from a thrown egg'],['honey',HONEY,'get honey from a full bee nest: bottle or shears, with a campfire below'],['cat',FISH,'tame a village cat with raw fish'],['compost',COMP,'fill a composter with plants for bone meal'],['camp',CAMP,'cook something on a campfire']]],
  ['WORKSHOP',[['observe',OBSV+4,'let an observer notice a change'],['compare',CMPR,'let a comparator look into a chest'],['power',LEVER+8,'switch something on with redstone'],['rail',RAIL,'ride a minecart'],['hopper',HOPPER,'let a hopper move things for you'],['note',NOTE,'play a note block'],['anvil',ANVIL,'mend something on an anvil'],['potion',BREW,'brew a potion'],['shield',SHIELD,'stop a hit with a shield (sneak)'],['map',MAPI,'open the world map (M)']]],
  ['BIG FISH',[['hunt',SPEARG,'catch a tuna, a grouper or a swordfish with a spear gun (sticks, string, iron), then cook it'],['shark',STOOTH,'beat a shark. It only comes when you swim close to it, or carry raw fish'],['dolphin',FISH,'give a dolphin raw fish and follow it: it knows where something lies in the sea'],['turtle',SEAG,'give a sea turtle sea grass or kelp. They rest on the beaches; two that were fed get a young one']]],
  ['RUINS AND TREASURE',[['mine',PRAIL,'open a chest in an abandoned mine'],['temple',CHIS,'open a chest under a desert temple'],['wreck',TRIDENT,'open a chest in a shipwreck. They are very rare'],['trident',TRIDENT,'hit something with a thrown trident (from a shipwreck)'],['bolt',WIRE,'get struck by lightning']]],
  ['SWAMPS AND MUSIC',[['slime',SLIMEI,'get a slimeball: slimes come out at night in swamps'],['witch',POT+9,'beat a witch; some live in huts in the swamp'],['juke',JUKE,'play a music disc (from treasure chests) in a jukebox'],['frame',FRAME,'put something into an item frame']]],
  ['VILLAGE UNDER ATTACK',[['captain',XBOW,'beat a pillager captain (the one with the banner)'],['xbow',XBOW,'hit something with a crossbow'],['raid',EMERALD,'win a raid: beat a captain, then walk into a village'],['totem',TOTEM,'let a totem save you from death']]],
  ['NETHER',[['nforest',CNYL,'walk into a red or a blue forest in the Nether'],['barter',GOLDI,'give a piglin a gold ingot (wear a piece of gold armour, or they attack)'],['strider',SADDLE,'saddle a strider and ride it across the lava'],['debris',DEBRIS,'mine ancient debris deep in the Nether (diamond pickaxe)'],['netherite',NARM+1,'wear a full set of netherite armour'],['fort',NBRICK,'find a Nether fortress'],['ghast',GTEAR,'bat a ghast\'s fireball back at it'],['fireres',POT+6,'swim in lava with fire resistance'],['wither',SKULL,'beat the Wither: 4 soul sand, 3 skulls'],['beacon',BEACON,'light a beacon on a pyramid of metal blocks']]],
  ['THE END',[['box',SHBOX,'place a shulker box with things in it'],['dragon',EYEI,'find a stronghold, beat the Ender Dragon'],['city',PURP,'reach an End city through the gateway'],['wings',ELYTRA,'fly with the wings from an End ship']]]];
const gTitle=k=>{const g=GOALS.find(q=>q[0]===k);return g?g[1]:k==='dragon'?'The End?':EXTRA[k];},gDone=k=>k==='dragon'?dragonDead:!!goals[k];
let goalsOpen=false;
function openGoals(){
  const box=$('gbox'),el=(t,c,s)=>{const d=document.createElement(t);if(c)d.className=c;if(s)PX.text(d,s);return d;},all=GSHOW.flatMap(g=>g[1]),n=all.filter(g=>gDone(g[0])).length;
  box.textContent='';box.append(el('h1','',PX.c.star+' GOALS  '+n+' / '+all.length),el('div','gsub',(survival?'':'Goals count in survival mode only. ')+(isTouch?'Tap to close':'L or a click closes this')));
  const bar=el('div','gbar'),fill=el('div');fill.style.width=100*n/all.length+'%';bar.appendChild(fill);box.appendChild(bar);
  for(const [name,l] of GSHOW){
    const g=el('div','ggrid');box.append(el('div','ghead',name+'  '+l.filter(q=>gDone(q[0])).length+'/'+l.length),g);
    for(const [k,t,hint] of l){const d=el('div','goal'+(gDone(k)?' on':'')),c=el('canvas'),x=el('div');c.width=c.height=32;c.getContext('2d').drawImage(iconOf(t),0,0);x.append(el('b','',gTitle(k)),el('span','',touchSay(hint)));d.append(c,x);g.appendChild(d);}
  }
  goalsOpen=true;mineHeld=placeHeld=false;$('goalP').style.display='flex';box.scrollTop=0;$('touch').classList.add('goal');SND.noise({f:2400,q:0.8,dur:0.14,vol:0.16,sweep:0.6});
}
function closeGoals(){if(!goalsOpen)return;goalsOpen=false;$('goalP').style.display='none';$('touch').classList.remove('goal');}
function goalDone(k){
  if(!survival||goals[k])return;
  const g=GOALS.find(q=>q[0]===k);
  goals[k]=1;toast(PX.c.star+' '+(g?g[1]:EXTRA[k])+(isTouch||Object.keys(goals).length>3?'':'  (L: all goals)'));if(goalsOpen)openGoals();
  [660,880,1100].forEach((f,i)=>SND.tone({f,dur:0.12,vol:0.14,type:'triangle',at:i*0.09}));
}
function goalItem(t){
  if(t===SLIMEI)goalDone('slime');if(t===BAMB)goalDone('bamboo');
  if(!survival)return;
  for(const g of GOALS)if(!goals[g[0]]&&g[3].includes(t)){
    goals[g[0]]=1;toast(PX.c.star+' '+g[1]);
    [660,880,1100].forEach((f,i)=>SND.tone({f,dur:0.12,vol:0.14,type:'triangle',at:i*0.09}));
  }
}

// --- input -------------------------------------------------------------------
let keys={},playing=false,locked=false,fallback=false,everLocked=false;
let mouseSens=0.0023,cmdOpen=false;
let onTouchPlay=()=>{};
const playSay=()=>{const p=$('playTxt');p.classList.remove('wait');PX.text(p,PX.c.play+(started?' CONTINUE':' PLAY'));};
const overlay=$('overlay');

function hideOverlay(){overlay.style.display='none';document.body.classList.remove('menu');}
let menuAt=0;
function showOverlay(){
  clearTimeout(grabT);menuAt=performance.now();
  document.body.classList.add('menu');  overlay.style.display='flex';closeMap();closeGoals();closeSign();closeBook();
  playSay();
}
let grabT=0;
function grabMouse(tries=6){
  clearTimeout(grabT);
  if(document.pointerLockElement||isTouch)return;
  const again=()=>{
    if(document.pointerLockElement||dead||win||settingsEl.style.display==='flex'||modP.style.display==='flex')return;
    if(tries>0){$('playTxt').textContent='one moment...';grabT=setTimeout(()=>grabMouse(tries-1),300);}
    else if(everLocked&&!playing)showOverlay();
  };
  try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(again);}catch(e){again();}
}
function startPlay(){
  if(!booted||dead||win||invOpen)return;
  if(!started){started=true;netSendPos(true);if(navigator.storage&&navigator.storage.persist&&!/firefox/i.test(navigator.userAgent))navigator.storage.persist().catch(()=>0);} // please do not throw away what is kept here (Firefox would ask the player)
  if(isTouch){playing=true;hideOverlay();onTouchPlay();return;}
  grabMouse();
  setTimeout(()=>{
    if(!document.pointerLockElement&&!everLocked&&!dead){fallback=true;playing=true;hideOverlay();}
  },2200);
}
// On with the game after a menu or a window. After Esc a browser only gives the mouse back when a key or a button is pressed: until then one plays without it.
function goOn(){
  if(!started||dead||win||invOpen)return;
  playing=true;hideOverlay();if(isTouch)onTouchPlay();else if(!fallback)grabMouse();
}
function shutTop(){ // closes the window that is open; false if there is none
  if(invOpen)closeInventory();else if(signAt)closeSign();else if(bookAt)closeBook();else if(cmdOpen)closeCmd();else if(goalsOpen)closeGoals();else if(mapOpen)closeMap();else return false;
  return true;
}
function backdrop(el,shut,not){ // a click beside the panel closes it; not when the button only comes up there, as after pulling a slider
  let on=false;el.addEventListener('mousedown',e=>{on=e.target===el&&!(not&&not());},true);
  el.addEventListener('click',e=>{if(!on||e.target!==el)return;on=false;e.stopPropagation();shut();});
}
const menuBtn=e=>e.target.closest('#setBtn,#nameRow');
function goPlay(){ // from the first screen: a name is all it asks for
  if(!booted)return;
  if(!named){document.body.classList.remove('ask');void overlay.offsetWidth;document.body.classList.add('ask');nameIn.focus();return;}
  nameIn.blur();if(isTouch)noKeys();startPlay();
}
overlay.addEventListener('click',e=>{if(!menuBtn(e))goPlay();});
{let q=null;overlay.addEventListener('touchstart',e=>{const t=e.changedTouches[0];q=[t.clientX,t.clientY];},{passive:true}); // a tap starts; a drag scrolls the page of the menu
 overlay.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(!q||menuBtn(e)||e.touches.length||Math.hypot(t.clientX-q[0],t.clientY-q[1])>12)return;e.preventDefault();goPlay();},{passive:false});}

document.addEventListener('pointerlockchange',()=>{
  locked=document.pointerLockElement===canvas;
  if(locked){
    everLocked=true;fallback=false;hideOverlay();
    if(invOpen){
      playing=false;
      vcx=window.innerWidth/2;vcy=window.innerHeight/2;
      moveVcur();vcur.style.display='block';
    }else playing=true;
  }else if(invOpen){
    playing=false;
    vcur.style.display='none';if(everLocked&&!isTouch&&document.hasFocus())closeInventory(); // that was Esc
  }else if(dead||win){
    playing=false;
  }else if(!fallback&&!isTouch&&settingsEl.style.display!=='flex'&&modP.style.display!=='flex'){
    keys={};mineHeld=placeHeld=false;
    if(document.hasFocus()&&shutTop()){goOn();return;} // Esc closes the map, the goals, the chat... first
    playing=false;showOverlay();
  }
});

document.addEventListener('mousemove',e=>{
  if(!locked)return;
  if(invOpen){
    vcx=Math.max(0,Math.min(window.innerWidth-1,vcx+e.movementX));
    vcy=Math.max(0,Math.min(window.innerHeight-1,vcy+e.movementY));
    moveVcur();
    hovCell(cellAt(vcx,vcy));
  }else if(mapOpen){mapPan=true;mapX-=e.movementX/mapZoom;mapZ-=e.movementY/mapZoom;
  }else if(!cmdOpen){
    if(spyT>0){yaw-=e.movementX*mouseSens*0.16;pitch=Math.max(-1.55,Math.min(1.55,pitch-e.movementY*mouseSens*0.16));return;}
    yaw-=e.movementX*mouseSens;
    pitch-=e.movementY*mouseSens;
    pitch=Math.max(-1.55,Math.min(1.55,pitch));
  }
});
canvas.addEventListener('mousedown',e=>{
  if(invOpen){
    if(!locked){vcx=e.clientX;vcy=e.clientY;}
    e.preventDefault(); // else the search would lose the keyboard again at once
    uiMouse(vcx,vcy,e.button,e.shiftKey);
    return;
  }
  if(!playing){
    if(dead){respawnPlayer();return;}
    if(win){win=false;winEl.style.display='none';startPlay();return;}
    if(overlay.style.display==='none'&&!isTouch)startPlay();
    return;
  }
  if(cmdOpen){e.preventDefault();shutTop();return;} // a click beside the text closes it, a sign and a book keep what was written
  if(goalsOpen){closeGoals();return;}
  if(mapOpen&&!isTouch){if(e.button===0&&locked)setFlag();else if(e.button===0){fbX=e.clientX;fbY=e.clientY;fbDrag=false;fbDown=true;}return;}
  if(e.button)e.preventDefault(); // the middle one would scroll, the ones at the side go back a page
  if(locked)mouseDown(e.button);
  else if(fallback){
    if(e.button===0){fbX=e.clientX;fbY=e.clientY;fbDrag=false;fbDown=true;}
    mouseDown(e.button);
  }else if(!isTouch){
    grabMouse();
  }
});
window.addEventListener('mouseup',e=>{
  if(e.button===0){
    if(mapOpen&&fallback&&fbDown&&!fbDrag){mapX+=(e.clientX-innerWidth/2)/mapZoom;mapZ+=(e.clientY-innerHeight/2)/mapZoom;mapPan=true;setFlag();}
    fbDown=false;
  }
  if(e.button>2&&(locked||keysP.style.display==='flex'))e.preventDefault();
  mouseUp(e.button);
});
let fbX=0,fbY=0,fbDrag=false,fbDown=false;
window.addEventListener('mousemove',e=>{
  if(fallback&&fbDown&&playing){
    const dx=e.clientX-fbX,dy=e.clientY-fbY;
    if(Math.abs(dx)+Math.abs(dy)>6){fbDrag=true;mineHeld=false;}
    if(fbDrag&&mapOpen){mapPan=true;mapX-=dx/mapZoom;mapZ-=dy/mapZoom;fbX=e.clientX;fbY=e.clientY;}
    else if(fbDrag){
      const k=spyT>0?0.001:0.005;yaw-=dx*k;pitch-=dy*k;
      pitch=Math.max(-1.55,Math.min(1.55,pitch));
      fbX=e.clientX;fbY=e.clientY;
    }
  }
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('wheel',e=>{
  if(!playing&&!invOpen)return;
  e.preventDefault();
  if(invOpen){const q=document.elementFromPoint(vcx,vcy),l=q&&q.closest('.plist,#recipes');if(l){l.scrollTop+=e.deltaY*(e.deltaMode===1?33:1);hovCell(cellAt(vcx,vcy));}return;}
  const n=e.timeStamp,d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?100:1); // when it was scrolled, not when a busy page got to it
  if(n-wheelT>250||d*wheelSum<0)wheelSum=0;
  wheelT=n;wheelSum+=d;
  if(goalsOpen){$('gbox').scrollTop+=e.deltaY;wheelSum=0;return;}
  if(mapOpen){if(Math.abs(wheelSum)>=40){mapWheel(wheelSum);wheelSum=0;}return;}
  if(Math.abs(wheelSum)>=50&&modHook('wheel',wheelSum>0?1:-1)){wheelSum=0;return;}
  if(spec){if(Math.abs(wheelSum)>=50){specV=Math.max(3,Math.min(80,specV*(wheelSum>0?0.8:1.25)));wheelSum=0;}return;}
  if(Math.abs(wheelSum)>=50){select(sel+(wheelSum>0?1:-1));wheelSum=0;}
},{passive:false});
let wheelT=0,wheelSum=0;

// ---- which key does what. The rest of the game only knows the usual keys: a changed one is turned into the usual one before anybody else hears of it ----
// Dig, pick and place are M0, M1 and M2 (the buttons of a mouse); what they do can also lie on a key, and the other way round.
const ACTS=[['MOVE',[['KeyW','Forward'],['KeyS','Back'],['KeyA','Left'],['KeyD','Right'],['Space','Jump, up'],['ShiftLeft','Run, get off'],['KeyC','Sneak, down'],['KeyF','Fly']]],
  ['HANDS',[['M0','Dig, hit'],['M2','Place, use'],['M1','Pick block'],['KeyQ','Dig, second key'],['KeyR','Place, second key'],['KeyG','Throw item'],['KeyE','Your things']]],
  ['LOOK',[['KeyV','See yourself'],['KeyM','Map'],['KeyL','Goals'],['KeyT','Chat'],['Slash','Command'],['KeyO','Settings'],['KeyN','Sound on, off'],['F2','Screenshot']]],
  ['ITEM BAR',range(1,9).map(i=>['Digit'+i,'Place '+i])]],USUAL=ACTS.flatMap(q=>q[1].map(a=>a[0])),FIRST={KeyV:'F3'}; // FIRST: actions that lie on another key from the start
const KEYOF={},ACTOF={},HELD=new Map();let waitKey=null; // action -> key, key -> action, key that is down -> what it did when it went down
function bindKeys(o){for(const a of USUAL)KEYOF[a]=FIRST[a]||a;if(o)for(const a of USUAL)if(typeof o[a]==='string'&&/^\w{2,20}$/.test(o[a]))KEYOF[a]=o[a];
  if(new Set(Object.values(KEYOF)).size<USUAL.length)for(const a of USUAL)KEYOF[a]=FIRST[a]||a; // two on one key: start again
  for(const k in ACTOF)delete ACTOF[k];for(const a of USUAL)ACTOF[KEYOF[a]]=a;}
{let o=null;try{o=JSON.parse(kept('keys'));}catch(e){}bindKeys(o&&typeof o==='object'?o:null);}
const actOf=k=>ACTOF[k]||(k==='ShiftRight'?actOf('ShiftLeft'):USUAL.includes(k)?'None':k),asKey=a=>a==='M0'?'KeyQ':a==='M2'?'KeyR':a;
const keyName=k=>({M0:'Left click',M1:'Middle click',M2:'Right click',M3:'Mouse 4',M4:'Mouse 5',ShiftLeft:'Shift',ShiftRight:'Right Shift',Slash:'/',Backslash:'\\',Comma:',',Period:'.',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',CapsLock:'Caps Lock'})[k]||k.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
const keysP=$('keysP');
function showKeys(say){
  const l=$('keyList');l.textContent='';
  for(const [name,q] of ACTS){const c=document.createElement('div'),h=document.createElement('b');h.textContent=name;c.appendChild(h);
    for(const [a,text] of q){const r=document.createElement('div'),s=document.createElement('span'),k=document.createElement('div');r.className='krow';s.textContent=text;k.className='key'+(waitKey===a?' wait':KEYOF[a]!==(FIRST[a]||a)?' own':'');k.dataset.act=a;k.textContent=waitKey===a?'...':keyName(KEYOF[a]);r.append(s,k);c.appendChild(r);}
    l.appendChild(c);}
  $('keySay').textContent=say||(waitKey?'press a key or a mouse button, Esc leaves it as it is':'click a key to change it');
}
function takeKey(k){ // the key for the action that waits; whoever had it gets the old one
  const a=waitKey;waitKey=null;
  if(/^(Control|Alt|Meta|OS)|^(F5|F11|F12|ContextMenu|Unidentified|)$/.test(k)){showKeys('the browser needs that key itself, take another one');return;}
  const b=actOf(k)==='None'?null:ACTOF[k],old=KEYOF[a];KEYOF[a]=k;if(b&&b!==a)KEYOF[b]=old;
  bindKeys({...KEYOF});keep('keys',JSON.stringify(KEYOF));HELD.clear();keys={};
  showKeys(b&&b!==a?'changed places with: '+ACTS.flatMap(q=>q[1]).find(q=>q[0]===b)[1]:'');
}
function openKeys(){waitKey=null;keysP.style.display='flex';showKeys();}
function closeKeys(){waitKey=null;keysP.style.display='none';}
$('keyBtn').addEventListener('click',openKeys);$('keyOk').addEventListener('click',closeKeys);
$('keyAll').addEventListener('click',()=>{waitKey=null;bindKeys(null);keep('keys','');HELD.clear();showKeys('all keys are as usual');});
keysP.addEventListener('mousedown',e=>{
  if(waitKey){e.preventDefault();e.stopPropagation();if(e.target.closest('.lbtn'))return;takeKey('M'+e.button);return;}
  const k=e.target.closest('.key');if(k&&e.button===0){waitKey=k.dataset.act;showKeys();}
});
keysP.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(!e.isTrusted)return; // made by the game itself: already the usual key
  if(keysP.style.display==='flex'){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){if(waitKey){waitKey=null;showKeys();}else closeKeys();}else if(waitKey)takeKey(e.code);return;}
  if(cmdOpen||e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='range')return; // somebody writes
  const a=asKey(actOf(e.code));HELD.set(e.code,a);if(a===e.code)return;
  if(a==='M1'&&playing&&!e.repeat)pickBlock();
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey)e.preventDefault();
  Object.defineProperty(e,'code',{value:a});
},true);
window.addEventListener('keyup',e=>{const a=e.isTrusted&&HELD.get(e.code);if(!a)return;HELD.delete(e.code);if(a!==e.code)Object.defineProperty(e,'code',{value:a});},true);
function mouseDown(b){ // a mouse button in the game
  const a=actOf('M'+b);HELD.set('M'+b,a);
  if(a==='M0'){mineHeld=tapMine=true;tB=0;}else if(a==='M2'){placeHeld=tapPlace=true;tP=0;}else if(a==='M1')pickBlock();
  else if(USUAL.includes(a))window.dispatchEvent(new KeyboardEvent('keydown',{code:a}));
}
function mouseUp(b){
  const a=HELD.get('M'+b);HELD.delete('M'+b);if(a==='M0')mineHeld=false;else if(a==='M2')placeHeld=false;else if(a&&USUAL.includes(a)&&a!=='M1')window.dispatchEvent(new KeyboardEvent('keyup',{code:a}));
}
// ---- pick block: the block one looks at comes into the hand; in survival only if one has it ----
const PICKS=new Set(INV_BLOCKS);
function pickOf(t){
  if(PICKS.has(t))return t;
  if(isCrop(t))return t<WHEAT+8?SEEDS:t<POTC?CARROT:t<MSTEM?POTATO:t<PSTEM?MSEEDS:PSEEDS;
  if(t>=BUSH&&t<BUSH+4)return BERRY;if(isCake(t))return CAKE;if(t>=BNEST&&t<BHIVE)return BNEST;if(isVine(t))return VINEI;
  if(t===WART+1)return WARTI;if(t===WSPONGE)return SPONGE;if(t>=CANDL&&t<CANDL+4)return CANDL;if(t>COPB+4&&t<COPB+8)return t-4;if(t>=PHEAD&&t<PHEAD+6)return PISTON+8; // waxed copper: as green, but without wax
  const d=dropOf(t);return PICKS.has(d)?d:0;
}
function pickBlock(){
  const h=rayFromCamera(),t=h?pickOf(h.b):0;if(!t||dead||spec)return;
  let i=SL.findIndex((s,j)=>j<9&&s&&s.t===t);if(i>=0){select(i);return;}
  const j=SL.findIndex(s=>s&&s.t===t);if(j<0&&survival)return;
  i=SL[sel]?SL.findIndex((s,q)=>q<9&&!s):sel;if(i<0)i=sel; // an empty place in the bar, else the one in the hand
  if(j>=0){const s=SL[i];SL[i]=SL[j];SL[j]=s;}
  else{if(SL[i]){const q=SL.findIndex((s,q)=>q>8&&!s);if(q>0)SL[q]=SL[i];}SL[i]=mk(t,1);}
  invChanged();select(i);
}
const shiftOf=e=>e.shiftKey;
let tapSpace=false; // a tap shorter than a frame counts too
let lastSpaceT=0,lastWT=0,sprintLatch=false;
window.addEventListener('keydown',e=>{
  if(e.code==='Space'&&!chatMode&&!signAt&&!bookAt){e.preventDefault();if(riding&&playing){dismountKayak();return;}if(pass&&pass.boat&&playing){outOfBoat();return;}}
  if(modP.style.display==='flex'){if(e.code==='Escape')closeMods();return;}
  if(helpP.style.display==='flex'){if(e.code==='Escape')helpP.style.display='none';return;}
  if(lookView){if(e.code==='Escape')closeLook();return;}
  if(settingsEl.style.display==='flex'){if(e.code==='Escape'||e.code==='KeyO')closeSettings();return;}
  if(cmdOpen){cmdKey(e);return;}
  if(goalsOpen){if(e.code==='KeyL'||e.code==='Escape'){if(!e.repeat)closeGoals();return;}if(e.code==='ArrowDown'||e.code==='ArrowUp'){$('gbox').scrollTop+=e.code==='ArrowDown'?60:-60;return;}if(['KeyQ','KeyG','KeyR','KeyF'].includes(e.code))return;if(['KeyE','KeyT','KeyO','KeyM','Slash'].includes(e.code))closeGoals();}
  if(mapOpen){
    if(e.repeat&&['KeyM','KeyR','Enter'].includes(e.code))return;
    if(e.code==='KeyM'||e.code==='Escape'){closeMap();return;}
    if(e.code==='KeyC'){mapPan=false;return;}
    if(e.key==='+'||e.key==='='){mapWheel(-1);return;}
    if(e.key==='-'){mapWheel(1);return;}
    if(e.code==='Enter'||e.code==='KeyR'){setFlag();return;}
    if(['KeyQ','KeyG','KeyV','KeyF'].includes(e.code))return;
    if(['KeyE','KeyT','KeyO','Slash'].includes(e.code))closeMap();
  }
  if(e.code==='Slash'&&playing&&!invOpen){e.preventDefault();openCmd('/');return;}
  if(e.code==='KeyT'&&playing&&!invOpen){e.preventDefault();openChat();return;}
  if(e.code==='KeyO'&&playing&&!invOpen){openSettings();return;}
  if(dead&&(e.code==='Space'||e.code==='Enter')){respawnPlayer();return;}
  if(e.code==='Escape'&&!invOpen){ // into the menu and out again; while the mouse is caught the browser takes the first Esc for itself
    if(e.repeat||locked||!started||dead||win)return;
    if(overlay.style.display!=='none'){if(performance.now()-menuAt>200)goOn();}
    else{playing=false;keys={};mineHeld=placeHeld=false;showOverlay();}
    return;
  }
  if(playing&&!locked&&!fallback&&!isTouch&&!e.repeat&&e.code!=='KeyO')grabMouse();
  if(e.code==='KeyE'&&(playing||invOpen)){
    invOpen?closeInventory():openInventory();
    return;
  }
  if(invOpen){
    if(e.code==='Escape')closeInventory();
    else if(e.code.startsWith('Digit')){
      const n=+e.code.slice(5),k=hovEl&&hovEl.dataset.k;
      if(n<1)return;
      if(!CUR&&k&&'icgf'.includes(k[0])){ // swap the slot under the pointer with that hotbar slot
        const a=uget(k),b=SL[n-1];
        if(b&&!accepts(k,b))return;
        SL[n-1]=a;uset(k,b);if(k[0]==='i')SL[n-1]=a;invChanged();
      }else select(n-1);
    }else if(bagQ.style.display!=='none'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Process'||/^\p{L}$/u.test(e.key)))bagQ.focus(); // typing searches at once
    return;
  }
  if(!(e.repeat&&(riding||pass)&&e.code.startsWith('Shift')))keys[e.code]=true; // Shift held down while getting in does not get out again
  if(e.code==='Space'&&!e.repeat)tapSpace=true;
  if(playing&&!e.repeat){ // for trackpads: everything can be done from the keyboard
    if(e.code==='KeyQ'){mineHeld=tapMine=true;tB=0;}
    if(e.code==='KeyR'){placeHeld=tapPlace=true;tP=0;}
  }
  if(e.code==='KeyW'&&!e.repeat&&playing){
    const n=performance.now();
    if(n-lastWT<280)sprintLatch=true;
    lastWT=n;
  }
  if(e.code==='KeyG'&&playing)dropHeld(shiftOf(e));
  if(e.code==='KeyV'&&playing&&!e.repeat)nextView();
  if(e.code==='F2'){e.preventDefault();shotFlag=true;}
  if(e.code==='Space'&&!e.repeat&&playing){
    const n=performance.now();
    if(n-lastSpaceT<260&&!survival){P.fly=!P.fly;P.vy=0;}
    lastSpaceT=n;
  }
  if(e.code.startsWith('Digit')){
    const n=+e.code.slice(5);
    if(n>=1)select(n-1);
  }
  if(e.code==='KeyF'){if(survival)toast('No flying in Survival');else{P.fly=!P.fly;P.vy=0;}}
  if(e.code==='KeyL'&&playing&&!invOpen){if(!e.repeat)openGoals();return;}
  if(e.code==='KeyM'&&playing){if(!e.repeat)openMap();return;}
  if(e.code==='KeyN'){SND.toggleMute();toast(SND.muted?'Sound off':'Sound on');updateHud();}
});
window.addEventListener('keyup',e=>{
  delete keys[e.code];
  if(e.code==='KeyQ')mineHeld=false;
  if(e.code==='KeyR')placeHeld=false;
});
window.addEventListener('blur',()=>{keys={};HELD.clear();mineHeld=placeHeld=false;});

// --- touch controls ----------------------------------------------------------
// Left thumb: a stick that appears where it lands; pushed far forward it runs. Elsewhere a drag looks around, a tap uses or places
// at the finger (or hits a monster there), and a held finger digs there. The buttons do the same at the cross in the middle.
let joyX=0,joyY=0,joyRun=false,fingerAt=null,tapAt=null,crossMode=false; // fingerAt: where a held finger digs; crossMode: everything happens at the cross in the middle
const buzz=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}};
function aimed(f){ // does something as if one looked where the finger is
  const p=fingerAt||tapAt;if(!p||third||crossMode||modHook('panel'))return f();
  const d=new THREE.Vector3(p[0]/innerWidth*2-1,1-p[1]/innerHeight*2,0.5).unproject(camera).sub(camera.position).normalize(),y0=yaw,p0=pitch,y1=Math.atan2(-d.x,-d.z),p1=Math.asin(Math.max(-1,Math.min(1,d.y)));
  yaw=y1;pitch=p1;try{return f();}finally{if(yaw===y1&&pitch===p1){yaw=y0;pitch=p0;}} // sitting down turns the head for good
}
function touchUi(){} // the buttons show what they do at the moment
if(isTouch){
  document.body.classList.add('touchy','menu');$('touch').style.display='block';$('fx').style.top='64px';
  const on=(el,ev,f)=>el.addEventListener(ev,f,{passive:false}),nub=$('nub'),joy=$('joy'),zone=$('joyZone'),R=44;
  for(const ev of ['gesturestart','gesturechange','contextmenu','dblclick'])on(document,ev,e=>e.preventDefault()); // Safari zooms with two fingers whatever the page says
  let joyId=null,jcx=0,jcy=0,jAt=0,jTap=null,runOn=false,wantArrows=false;
  try{crossMode=localStorage.getItem('blockcraft.cross')==='1';wantArrows=localStorage.getItem('blockcraft.arrows')==='1';}catch(e){}
  const scheme=()=>{document.body.classList.toggle('cross',crossMode);document.body.classList.toggle('arrows',wantArrows);};scheme();
  const tapOn=p=>{ // a short touch: use or place there, or hit what is hostile
    tapAt=p;const a=aimed(aimTargets);
    if(modHook('panel')||(a.mob&&HOSTILE.has(a.mob.kind)&&!modHook('inside')))tapMine=true;else{tapPlace=true;tP=0;}
  };
  const joyEnd=()=>{joyId=null;joyX=joyY=0;joyRun=sprintLatch=runOn=false;$('pad').className='';for(const e of $('pad').children)e.className='';nub.style.transform='';joy.className='';joy.style.left=joy.style.top=joy.style.bottom='';};
  on(zone,'touchstart',e=>{
    e.preventDefault();if(joyId!==null||!playing||mapOpen)return;
    const t=e.changedTouches[0];joyId=t.identifier;jAt=performance.now();jTap=[t.clientX,t.clientY];jcx=Math.max(R+14,t.clientX);jcy=Math.min(innerHeight-R-10,t.clientY);
    joy.className='on';joy.style.left=jcx-60+'px';joy.style.top=jcy-60+'px';joy.style.bottom='auto';
  });
  on(zone,'touchmove',e=>{
    e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier!==joyId)continue;
      if(jTap&&Math.hypot(t.clientX-jTap[0],t.clientY-jTap[1])>8)jTap=null;
      let dx=t.clientX-jcx,dy=t.clientY-jcy;const d=Math.hypot(dx,dy),far=dy<-0.7*d;
      if(runOn)joyRun=dy<0;else if(far&&d>R*1.7)joyRun=true;else if(!far||d<R*0.8)joyRun=false; // far forward: run, until the thumb comes back
      sprintLatch=joyRun;joy.className=joyRun?'on run':'on';
      if(d>R){dx*=R/d;dy*=R/d;}
      const q=Math.min(1,d/R),k=q<0.16?0:(q-0.16)/0.84/(q||1);joyX=dx/R*k;joyY=dy/R*k;
      nub.style.transform='translate('+dx+'px,'+dy+'px)';
    }
  });
  for(const ev of ['touchend','touchcancel'])on(zone,ev,e=>{for(const t of e.changedTouches)if(t.identifier===joyId){joyEnd();if(ev==='touchend'&&jTap&&playing&&!mapOpen&&performance.now()-jAt<220)tapOn(jTap);}});

  // or eight arrows in place of the stick; the middle one sneaks, forward twice runs. The finger may slide from one to the next.
  const pad=$('pad');pad.innerHTML=['a7','a0','a1','a6','sneak','a2','','a4',''].map((n,i)=>n?'<i style="left:'+i%3*54+'px;top:'+(i/3|0)*54+'px">'+PX.of(n)+'</i>':'<b></b>').join('');
  let padAt=0;const padTo=(t,first)=>{
    const r=pad.getBoundingClientRect(),x=Math.max(0,Math.min(2,Math.floor((t.clientX-r.left)/54))),y=Math.max(0,Math.min(2,Math.floor((t.clientY-r.top)/54)));
    if(x===1&&y===1){if(first&&playing){if(keys.KeyC)delete keys.KeyC;else keys.KeyC=true;}return;}
    const up=y===0,dx=x-1,dy=y-1,d=Math.hypot(dx,dy);joyX=dx/d;joyY=dy/d;
    if(first&&up&&x===1){const n=performance.now();if(n-padAt<300)runOn=true;padAt=n;}
    joyRun=sprintLatch=runOn&&up;pad.className=up?'fwd':'';for(let i=0;i<9;i++)pad.children[i].className=i===y*3+x?'on':'';
  };
  on(pad,'touchstart',e=>{e.preventDefault();if(joyId!==null||!playing)return;const t=e.changedTouches[0];joyId=t.identifier;padTo(t,true);});
  on(pad,'touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===joyId)padTo(t,false);});
  for(const ev of ['touchend','touchcancel'])on(pad,ev,e=>{for(const t of e.changedTouches)if(t.identifier===joyId)joyEnd();});

  const turn=(dx,dy)=>{const k=(spyT>0?0.0009:0.0045)*mouseSens/0.0023;yaw-=dx*k;pitch=Math.max(-1.55,Math.min(1.55,pitch-dy*k));};
  const holds=()=>{const t=heldT();return survival&&FOOD[t]&&(food<20||t===GAPPLE||t===HONEY)||t===MILK||isPot(t)&&!(SL[sel].e&4)||t===SPYGL||t===BOW||t===XBOW||t===TRIDENT;}; // what is used by holding on
  let look=null,pinch=0;
  const letGo=()=>{if(!look)return;clearTimeout(look.t);if(look.dig)mineHeld=false;if(look.use)placeHeld=false;fingerAt=null;look=null;};
  on(canvas,'touchstart',e=>{
    e.preventDefault();pinch=0;
    if(invOpen){const t=e.changedTouches[0];uiMouse(t.clientX,t.clientY,0,false);return;}
    if(!playing||cmdOpen)return;
    if(e.targetTouches.length>1&&look&&!look.dig&&!look.use){look.moved=true;clearTimeout(look.t);}
    if(look)return;
    const t=e.changedTouches[0],l=look={id:t.identifier,x:t.clientX,y:t.clientY,x0:t.clientX,y0:t.clientY,at:performance.now(),moved:false};
    if(mapOpen||goalsOpen)return;
    l.t=setTimeout(()=>{
      if(look!==l||l.moved||!playing||mapOpen)return;buzz(12);
      if(holds()){l.use=placeHeld=tapPlace=true;tP=0;}
      else if(!modHook('panel')){l.dig=mineHeld=true;tapMine=true;tB=0;fingerAt=[l.x,l.y];}
    },330);
  });
  on(canvas,'touchmove',e=>{
    e.preventDefault();
    if(e.targetTouches.length>1&&!(look&&(look.dig||look.use))){
      const [a,b]=e.targetTouches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      if(mapOpen){if(pinch)mapZoom=Math.max(0.25,Math.min(6,mapZoom*d/pinch));pinch=d;}
      else if(!pinch)pinch=d;else if(d>pinch*1.25||d<pinch/1.25){modHook('wheel',d>pinch?-1:1);pinch=d;} // the chart and the periscope
      for(const t of e.targetTouches)if(look&&t.identifier===look.id){look.x=t.clientX;look.y=t.clientY;}
      return;
    }
    for(const t of e.changedTouches){
      if(!look||t.identifier!==look.id)continue;
      if(!look.moved&&Math.hypot(t.clientX-look.x0,t.clientY-look.y0)<9)continue;
      if(!look.moved){look.moved=true;clearTimeout(look.t);} // from here on it is a drag
      if(look.dig)fingerAt=[t.clientX,t.clientY];
      else if(mapOpen){mapPan=true;mapX-=(t.clientX-look.x)/mapZoom;mapZ-=(t.clientY-look.y)/mapZoom;}
      else turn(t.clientX-look.x,t.clientY-look.y);
      look.x=t.clientX;look.y=t.clientY;
    }
  });
  on(canvas,'touchend',e=>{
    e.preventDefault();
    for(const t of e.changedTouches)if(look&&t.identifier===look.id){
      const tap=!look.moved&&!look.dig&&!look.use&&performance.now()-look.at<330,p=[look.x0,look.y0];letGo();
      if(!tap||!playing)continue;
      if(goalsOpen){closeGoals();continue;}
      if(mapOpen){const x=mapX,z=mapZ;mapX+=(p[0]-innerWidth/2)/mapZoom;mapZ+=(p[1]-innerHeight/2)/mapZoom;setFlag();mapX=x;mapZ=z;mapPan=true;continue;}
      tapOn(p);
    }
  });
  on(canvas,'touchcancel',letGo);

  // a button may also be dragged: the thumb that digs or draws the bow looks around with it
  const bind=(id,down,up,drag)=>{
    const el=$(id);let tid=null,x=0,y=0;
    on(el,'touchstart',e=>{e.preventDefault();if(tid!==null)return;const t=e.changedTouches[0];tid=t.identifier;x=t.clientX;y=t.clientY;el.classList.add('down');down();});
    if(drag)on(el,'touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===tid){if(playing&&!mapOpen)turn(t.clientX-x,t.clientY-y);x=t.clientX;y=t.clientY;}});
    for(const ev of ['touchend','touchcancel'])on(el,ev,e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===tid){tid=null;el.classList.remove('down');up(ev==='touchcancel');}});
  };
  let lastJump=0,downAt=0,latched=false,shown='';
  bind('bJump',()=>{
    if(riding&&playing){dismountKayak();return;}if(pass&&pass.boat&&playing){outOfBoat();return;}
    const now=performance.now();
    if(now-lastJump<300&&!survival){P.fly=!P.fly;P.vy=0;lastJump=0;}else lastJump=now;
    keys.Space=tapSpace=true;
  },()=>{delete keys.Space;},true);
  // one button for everything downwards: hold it to go down, a short tap keeps you sneaking until the next tap
  bind('bGuard',()=>{downAt=performance.now();latched=!!keys.KeyC;keys[P.fly?'ShiftLeft':'KeyC']=true;},()=>{
    delete keys.ShiftLeft;if(!keys.KeyC||latched||performance.now()-downAt>250||P.fly||P.swim||mount||pass)delete keys.KeyC;
  },true);
  bind('bMine',()=>{if(invOpen)return;mineHeld=tapMine=true;tB=0;},()=>{mineHeld=false;},true);
  bind('bPlace',()=>{if(invOpen)return;placeHeld=tapPlace=true;tP=0;},()=>{placeHeld=false;},true);
  const click=(id,f)=>bind(id,()=>{},no=>{if(!no)f();});
  bind('bRun',()=>{if(!playing)return;runOn=!joyRun&&!runOn;joyRun=sprintLatch=runOn&&joyY<0;},()=>{});
  click('bX',()=>{if(invOpen)closeInventory();else if(mapOpen)closeMap();else closeGoals();});
  click('bInv',()=>{if(playing&&!invOpen)openInventory();});
  click('bMap',()=>{if(!playing||invOpen)return;closeGoals();mapOpen?closeMap():openMap();});
  click('bGoal',()=>{if(!playing||invOpen)return;closeMap();goalsOpen?closeGoals():openGoals();});
  click('bChat',()=>{if(!playing||invOpen)return;closeMap();closeGoals();cmdOpen?closeCmd():openChat();});
  const pauseMenu=()=>{if(!playing||invOpen)return;if(cmdOpen)closeCmd();playing=false;keys={};mineHeld=placeHeld=false;showOverlay();};click('bMenu',pauseMenu);
  $('goalP').style.pointerEvents='auto';$('goalP').addEventListener('click',closeGoals);
  $('cmdgo').addEventListener('click',e=>{e.stopPropagation();cmdSend();});$('cmdx').addEventListener('click',e=>{e.stopPropagation();closeCmd();});
  document.addEventListener('touchstart',e=>{if(!chatMode||e.target.closest('.crow,.qb,#cmdhint'))return;e.preventDefault();e.stopPropagation();closeCmd();},{capture:true,passive:false}); // a tap beside it closes it
  on($('cmdhint'),'touchend',e=>{e.preventDefault();if(!chatMode)return;if(!cmdBuf){cmdBuf='/';renderCmd();}else if(cmdBuf[0]==='/')cmdAutocomplete();$('cmdinput').focus();});
  on($('death'),'touchend',e=>{e.preventDefault();if(performance.now()-deadAt>600)respawnPlayer();});

  // the bar: a touch chooses, holding on throws one away
  on(hotbarEl,'touchstart',e=>{
    e.preventDefault();const s=e.target.closest('.slot');if(!s||invOpen)return;const i=[...hotbarEl.children].indexOf(s);if(i<0)return;select(i);
    const t=setTimeout(()=>{if(playing&&sel===i&&SL[i]){buzz(15);dropHeld(false);}},600),stop=()=>clearTimeout(t);e.target.addEventListener('touchend',stop);e.target.addEventListener('touchcancel',stop); // on the thing itself: the bar may be built anew meanwhile
  });

  // windows with things: tap = take or put all, hold = half or one, tap twice = move it over; lists still scroll
  let last={k:'',at:0};
  invEl.addEventListener('touchstart',e=>{
    if(!invOpen||e.touches.length>1)return;
    const t=e.changedTouches[0],x=t.clientX,y=t.clientY,el=e.target;let live=true;
    const at=()=>{vcx=x;vcy=y;},tm=setTimeout(()=>{if(!live||!invOpen)return;live=false;buzz(12);at();const s=el.closest('[data-k]');uiMouse(x,y,s?2:0,!s||s.dataset.k[0]==='p');moveVcur();},380);
    const move=q=>{const p=q.changedTouches[0];if(Math.hypot(p.clientX-x,p.clientY-y)>10){live=false;clearTimeout(tm);}};
    const end=q=>{
      clearTimeout(tm);if(q.cancelable)q.preventDefault();if(!live||q.type==='touchcancel'||!invOpen)return;live=false;at();
      const s=document.elementFromPoint(x,y),c=s&&s.closest('[data-k]'),k=c?c.dataset.k:'',n=performance.now();
      if(k&&k===last.k&&n-last.at<320&&CUR){ // the first tap took it: put it back and move it
        if(k[0]==='o'){giveOrDrop(CUR.t,CUR.n,CUR.d,CUR.e);CUR=null;}else clickSlot(k,0,false);
        if(!CUR)clickSlot(k,0,true);last={k:'',at:0};invChanged();
      }else{last={k:CUR?'':k,at:n};uiMouse(x,y,0,false);}
      if(invOpen){flushInv();hovEl=null;hovCell(cellAt(x,y));moveVcur();}
    };
    el.addEventListener('touchmove',move,{passive:true});el.addEventListener('touchend',end,{passive:false});el.addEventListener('touchcancel',end);
  },{passive:true});

  const swim=()=>P.fly||P.swim||inWater,dig=$('dig');
  touchUi=()=>{
    const boat=riding||(pass&&pass.boat),a=boat?'out':swim()?'fly':'up',b=mount||pass?'out':hasShield()?'shield':swim()?'dive':'sneak',c=!!(keys.KeyC||keys.ShiftLeft),t=heldT(),aims=third>0||t===BOW||t===XBOW||t===TRIDENT||t===SPEARG||t===SPYGL||modHook('inside'),s=a+b+c+!!aims+runOn+joyRun;
    if(fingerAt&&mineProg>0.02&&!crossMode){dig.style.display='block';dig.style.left=fingerAt[0]+'px';dig.style.top=fingerAt[1]+'px';dig.style.setProperty('--k',mineProg.toFixed(3));}else if(dig.style.display!=='none')dig.style.display='none'; // how far the block under the finger is
    if(s===shown)return;shown=s;$('bJump').innerHTML=PX.of(a);$('bGuard').innerHTML=PX.of(b);$('bGuard').classList.toggle('on',c);$('bGuard').classList.toggle('walk',b==='sneak');$('bRun').classList.toggle('on',runOn||joyRun);
    pad.children[4].style.background=c?'rgba(196,202,212,.55)':'';document.body.classList.toggle('aims',!!aims);
  };

  // the page around the game: full screen, no dimming, how to play
  let page=document;try{if(window.frameElement)page=parent.document;}catch(e){} // the page that holds and turns the game
  const root=page.documentElement,full=()=>page.fullscreenElement||page.webkitFullscreenElement,canFull=!!(root.requestFullscreen||root.webkitRequestFullscreen)&&!matchMedia('(display-mode:standalone)').matches;
  let wantFull=true;try{wantFull=localStorage.getItem('blockcraft.full')!=='0';}catch(e){}
  const goFull=()=>{if(!canFull||full())return;try{const r=root.requestFullscreen?root.requestFullscreen({navigationUI:'hide'}):root.webkitRequestFullscreen();if(r&&r.then)r.then(sideways,()=>{});}catch(e){}};
  const sideways=()=>{try{const r=(page.defaultView||window).screen.orientation.lock('landscape');if(r&&r.catch)r.catch(()=>{});}catch(e){}};
  let lamp=null;const awake=async()=>{try{if(navigator.wakeLock&&!document.hidden&&(!lamp||lamp.released))lamp=await navigator.wakeLock.request('screen');}catch(e){}};
  const alive=()=>keep('alive',started&&!document.hidden?String(Date.now()):'0');setInterval(alive,4000);
  document.addEventListener('visibilitychange',alive);for(const w of new Set([window,page.defaultView]))w.addEventListener('pagehide',()=>keep('alive','0'));
  if(CRASHED)setTimeout(()=>toast('The phone closed the game last time. It sees a little less far now, that needs less memory'),2500);
  // Back, also by a thumb that slides in from the edge of the screen: opens the menu, and only from there leaves the game.
  const W=page.defaultView||window,guard=()=>{try{if(playing&&!(W.history.state&&W.history.state.game))W.history.pushState({game:1},'');}catch(e){}};
  document.addEventListener('touchend',guard,{capture:true,passive:true});
  W.addEventListener('popstate',()=>{if(invOpen)closeInventory();else if(mapOpen)closeMap();else if(chatMode)closeCmd();else if(goalsOpen)closeGoals();else if(playing)pauseMenu();});
  onTouchPlay=()=>{guard();if(wantFull)goFull();awake();SND.tone({f:200,dur:0.02,vol:0.0002});}; // iPhones allow sound only from a touch on
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&started)awake();});
  const helpText=()=>document.querySelector('#helpP .ctl').innerHTML=[['Left thumb','walk &middot; push far up to run'],['Drag','look around, also on the buttons'],...(crossMode?[[PX.of('dig')+' '+PX.of('put'),'dig and hit &middot; use, place, open, all at the cross']]:[['Tap','use, place, open, hit a monster'],['Hold','dig there &middot; eat, drink, draw a bow']]),
    [PX.of('up')+' '+PX.of('sneak'),'jump, swim or fly up &middot; sneak, go down'],[PX.of('up')+' twice','fly, in creative mode'],[PX.of('dots')+' '+PX.of('run'),'your things and crafting &middot; run'],['Item bar','tap: choose &middot; hold: throw one away'],['In a chest','tap: take, put &middot; hold: half or one &middot; twice: move over']].map(([a,b])=>'<div><kbd>'+a+'</kbd></div><div>'+b+'</div>').join('');
  helpText();
  for(const e of document.querySelectorAll('#death .play,#winP .play'))e.lastChild.textContent=e.lastChild.textContent.replace('CLICK','TAP');
  document.querySelector('#inv .book .ihint').textContent='tap one to lay it out, hold to make it';$('settings').querySelector('.sub').textContent='tune your world';
  for(const e of document.querySelectorAll('#settings .setrow>div:first-child'))if(/Mouse/.test(e.textContent))e.textContent='Look speed';
  document.querySelector('#lookP .sub').textContent='everybody sees you like this';
  const row=$('musBtn').parentNode,first=$('musBtn');
  const opt=(text,f)=>{const d=document.createElement('div');d.className='lbtn';const say=()=>{d.innerHTML=text();};d.addEventListener('click',()=>{f();say();setTimeout(say,300);});say();row.insertBefore(d,first);};
  const keepIt=(k,v)=>{try{localStorage.setItem('blockcraft.'+k,v?'1':'0');}catch(e){}scheme();helpText();shown='';};
  opt(()=>'BUILD: <b>'+(crossMode?'CROSS AND BUTTONS':'TAP AND HOLD')+'</b>',()=>{crossMode=!crossMode;keepIt('cross',crossMode);});
  opt(()=>'MOVE: <b>'+(wantArrows?'ARROWS':'STICK')+'</b>',()=>{joyEnd();wantArrows=!wantArrows;keepIt('arrows',wantArrows);});
  opt(()=>'VIEW: <b>'+['OWN EYES','FROM BEHIND','FROM THE FRONT'][third]+'</b>',nextView);
  opt(()=>'SOUND: <b>'+(SND.muted?'OFF':'ON')+'</b>',()=>SND.toggleMute());
  if(canFull)opt(()=>'FULL SCREEN: <b>'+(wantFull?'ON':'OFF')+'</b>',()=>{wantFull=!wantFull;try{localStorage.setItem('blockcraft.full',wantFull?'1':'0');}catch(e){}if(wantFull)goFull();else if(full())(page.exitFullscreen||page.webkitExitFullscreen).call(page);});
}

// --- survival: health, damage, quest items ---------------------------------------
let survival=true,hp=20,iframe=0,air=12,lastDmgT=99,regenT=0,deaths=0;
let dead=false,win=false,playSeconds=0;
let portalOpened=false,food=20,sat=5,exh=0;
function tire(x){ // exertion empties the stomach
  if(!survival||calm)return;
  exh+=x;
  while(exh>=4){exh-=4;if(sat>0)sat=Math.max(0,sat-1);else{food=Math.max(0,food-1);updateHearts();}}
}
let lavaT=0,campT=0,bushT=0,cactusT=0,drownT=0,voidT=0;
const heartsEl=$('hearts'),airEl=$('airRow'),dmgEl=$('dmgflash');
const deathEl=$('death'),winEl=$('winP');
function toast(msg){
  const d=document.createElement('div');
  d.className='toast';PX.text(d,touchSay(String(msg)));
  $('toasts').appendChild(d);
  setTimeout(()=>d.remove(),2700);
}
function updateHearts(){
  heartsEl.style.display=$('food').style.display=survival?'block':'none';
  if(!survival){$('armor').style.display='none';return;}
  const bar=(el,bmp,val,on,mid,off,flip)=>{
    const g=el.getContext('2d'),w=bmp[0].length;
    g.clearRect(0,0,200,16);
    for(let i=0;i<10;i++){
      const full=val>=i*2+2,half=!full&&val>=i*2+1;
      bmp.forEach((r,ry)=>{for(let rx=0;rx<w;rx++){
        if(r[rx]===' ')continue;
        const lit=full||(half&&(flip?rx>=w/2:rx<w/2)),x=(flip?9-i:i)*20+rx*2;
        g.fillStyle=lit?(r[rx]==='o'?mid:on):off;g.fillRect(x,ry*2,2,2);
      }});
    }
  };
  bar(heartsEl,[' XX XX ','XoXXXXX','XXXXXXX',' XXXXX ','  XXX  ','   X   '],hp,'#e03434','#ff9a9a','#3a1010');
  bar($('food'),['    XXX ','   XoXXX','   XXXXX','   XXXXX','    XXX ','  ooX   ',' oo     '],food,'#b8702c','#f0d8b0','#33220f',true);
  const ar=armorPts();$('armor').style.display=ar?'block':'none';
  bar($('armor'),['XX   XX','XoXXXXX','XXXXXXX',' XXXXX ',' XXXXX ',' XXXXX '],ar,'#c8ccd4','#ffffff','#2c2f36');
}
function hurtSound(){ // a thump and a grunt
  SND.tone({f:120,dur:0.1,vol:0.34,slide:0.5});SND.noise({f:600,q:0.8,dur:0.07,vol:0.22});
  const f=RND(165,205);SND.voice({f:[f,f*1.15,f*0.72],dur:RND(0.16,0.24),vol:0.17,atk:0.015,rough:0.08,br:0.12,fm:[[560,4,1,460],[1050,6,0.6],[2500,8,0.12]],at:0.015});
}
function damagePlayer(d,sx,sz,raw){ // raw: armour does not help (falling, hunger, drowning)
  if(!survival||dead||win||P.fly||!(playing||invOpen))return false; // true: it hurt
  if(sx!==undefined&&modHook('inside'))return false;
  if(iframe>0)return false;
  const d0=d;
  if(!raw&&sx!==undefined&&blocked(d,sx,sz))return false;
  if(!raw){
    const q=d*(1-Math.min(20,armorPts())*0.04)*(1-Math.min(20,ARMOR.reduce((a,s)=>a+(s?elv(s.e,0):0),0))*0.04);
    const th=Math.max(...[1,2].map(i=>ARMOR[i]?elv(ARMOR[i].e,2):0));
    if(sx!==undefined){const by=MOBS.filter(m=>HOSTILE.has(m.kind)&&Math.hypot(m.x-sx,m.z-sz)<1.5)[0]||ghostMobs().find(m=>HOSTILE.has(m.kind)&&Math.hypot(m.x-sx,m.z-sz)<1.5);if(by){setFoe(by);if(th&&Math.random()<th*0.2&&!by.ghost)damageMob(by,2,true,null,{x:P.x,z:P.z,k:0,f:0});}}
    d=Math.floor(q)+(Math.random()<q%1?1:0);
    ARMOR.forEach((s,i)=>{if(s&&s.t!==ELYTRA&&s.t!==TANK&&s.t!==SHIELD&&s.t!==TOTEM&&Math.random()<(elv(s.e,1)?0.6+0.4/(elv(s.e,1)+1):1)&&++s.d>=ARMR[s.t].max){ARMOR[i]=null;toast('Your '+NAMES[s.t]+' broke');armorChanged();}});
  }
  tire(0.1);
  iframe=0.6;hp-=d;lastDmgT=0;
  dmgEl.style.opacity=1;
  setTimeout(()=>dmgEl.style.opacity=0,130);
  hurtSound();
  if(sx!==undefined){
    const dx=P.x-sx,dz=P.z-sz,l=Math.hypot(dx,dz)||1;
    const kb=1-0.12*ARMOR.filter(s=>s&&ARMR[s.t].m===5).length; // netherite is heavy
    P.vx+=dx/l*6*kb;P.vz+=dz/l*6*kb;P.vy=Math.max(P.vy,4.5*kb);
  }
  shakeT=Math.max(shakeT,0.3);
  if(hp<=0&&!(d0<900&&totem())){hp=0;die();}
  updateHearts();
  return true;
}
function totem(){ // true: it saved you
  const own=SL[sel]&&SL[sel].t===TOTEM;if(!own&&!(ARMOR[4]&&ARMOR[4].t===TOTEM))return false;
  if(own)SL[sel]=null;else{ARMOR[4]=null;armorChanged();}
  invChanged();hp=4;iframe=1.5;addFx(3,45,1);addFx(6,40,0);totemFx(P.x,P.y,P.z);NET.event({t:'totem',x:P.x,y:P.y,z:P.z});goalDone('totem');toast('The totem saved you');return true;
}
function totemFx(x,y,z){for(let i=0;i<8;i++)burst(x,y+0.6+i*0.2,z,i%2?0xf0d848:0x58d848);const v=0.3/(1+Math.hypot(x-P.x,z-P.z)*0.06);[523,784,1047,1568].forEach((f,i)=>SND.tone({p:[x,undefined,z],f,dur:0.5,vol:v,type:'triangle',at:i*0.07}));SND.noise({p:[x,undefined,z],f:3000,q:0.5,dur:0.7,vol:v});}
const shieldUp=()=>hasShield()&&sneaking()&&!dead&&!riding&&!mount&&eatT<=0&&bowT<=0;
function blocked(d,sx,sz){ // a raised shield stops what comes from the front
  if(!shieldUp())return false;
  const dx=sx-P.x,dz=sz-P.z,l=Math.hypot(dx,dz)||1;
  if((-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/l<0.1)return false;
  const s=ARMOR[4];s.d+=Math.max(1,Math.ceil(d));iframe=0.3;shieldHit=1;P.vx-=dx/l*2;P.vz-=dz/l*2;
  SND.noise({f:900,q:2,dur:0.09,vol:0.4});SND.tone({f:210,dur:0.12,vol:0.25,type:'square',filter:800,slide:0.7});goalDone('shield');
  if(s.d>=ARMR[SHIELD].max){ARMOR[4]=null;toast('Your Shield broke');armorChanged();}
  invChanged();return true;
}
let deadAt=0;
function die(){
  dead=true;deadAt=performance.now();deaths++;playing=false;P.rip=null;closeGoals();lastDeath={x:P.x,y:P.y,z:P.z,d:DIM};
  if(invOpen)closeInventory(false);
  closeSign();closeBook();
  for(const l of [SL,ARMOR])l.forEach((s,i)=>{if(s){spawnDrop(P.x,P.y+0.9,P.z,s.t,(Math.random()-0.5)*6,(Math.random()-0.5)*6,s.n,s.d,1.5,undefined,s.e);l[i]=null;}});
  invChanged();
  pass=null;if(mount){mount.ridden=false;mount=null;}
  if(riding)dismountKayak();
  P.glide=false;standNow();P.lev=0;clearFx();
  spawnXp(P.x,P.y+1,P.z,Math.min(100,lvl*7));lvl=0;xpP=0;showXp();
  NET.event({t:'died'});
  if(document.pointerLockElement)document.exitPointerLock();
  keys={};mineHeld=placeHeld=false;
  $('deathTxt').textContent='Your things lie at '+Math.floor(P.x)+' '+Math.floor(P.y)+' '+Math.floor(P.z)+(DIM!==0?' in '+DIMNAME[DIM]:'')+' for 5 minutes \u2022 deaths: '+deaths;
  deathEl.style.display='flex';document.body.classList.add('dead');
  SND.tone({f:120,dur:0.5,vol:0.35,type:'sawtooth',slide:0.4,filter:400});
}
function respawnPlayer(){
  dead=false;hp=20;air=12;iframe=1.5;food=20;sat=5;exh=0;
  deathEl.style.display='none';document.body.classList.remove('dead');
  if(DIM!==0)setDim(0,'spawn');
  P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;
  P.vx=P.vy=P.vz=0;modHook('wake');
  updateHearts();
  startPlay();
}
deathEl.addEventListener('click',respawnPlayer);
winEl.addEventListener('click',()=>{win=false;winEl.style.display='none';startPlay();});
function showWin(){
  closeSign();closeBook();closeMap();closeGoals();win=true;playing=false;keys={};mineHeld=placeHeld=false;
  if(document.pointerLockElement)document.exitPointerLock();
  $('winTxt').textContent='Time: '+Math.floor(playSeconds/60)+'m '+(Math.floor(playSeconds)%60)+'s \u2022 Deaths: '+deaths;
  winEl.style.display='flex';
  const mel=[520,660,780,1040];
  mel.forEach((f,i)=>SND.tone({f:f,dur:0.28,vol:0.22,type:'triangle',at:i*0.16}));
}
const modeBtn=$('modeBtn');
function setMode(sv,sp){
  if(sp&&!spec&&booted){standNow();P.glide=false;P.rip=null;P.lev=0;specV=14;if(riding||mount||pass)moveTo(DIM,P.x,P.y,P.z);}
  const was=spec;spec=!!sp;survival=sv&&!spec;sv=survival;document.body.classList.toggle('spec',spec);if(spec){P.fly=true;mineHeld=placeHeld=false;}
  modeBtn.innerHTML='MODE: <b>'+(spec?'SPECTATOR':sv?'SURVIVAL':'CREATIVE')+'</b> '+PX.of('swap');
  if(sv){P.fly=false;if(booted)hp=20;}
  if(invOpen)closeInventory(false);
  SL=spec?NOTHING:INVS[sv?1:0];if(was&&!spec&&booted)outOfWall();updateHandMesh();if(booted)netSendPos(true);
  showFx();updateHearts();showXp();invChanged();
}
function outOfWall(){ // back among the others: not inside a block, and landing softly
  const ok=y=>y>0&&y<(DIM===1?NCEIL-3:WH)&&!bodyHits(P.x,y,P.z,PW,PH),y=Math.floor(P.y)+0.02;
  if(!ok(P.y))for(let d=0;d<WH;d++){if(ok(y+d)){P.y=y+d;break;}if(ok(y-d)){P.y=y-d;break;}}
  P.vx=P.vy=P.vz=0;if(survival)P.wind=-1e9;
}
modeBtn.addEventListener('click',e=>{e.stopPropagation();if(survival&&!dead)setMode(false,true);else{setMode(!spec&&!survival);keep('mode',survival?'survival':'creative');}}); // creative, survival, spectator
const helpP=$('helpP');$('helpBtn').addEventListener('click',()=>{helpP.style.display='flex';});$('helpOk').addEventListener('click',()=>{helpP.style.display='none';});

// --- settings menu ------------------------------------------------------------
const settingsEl=$('settings');
function openSettings(){
  settingsEl.style.display='flex';playing=false;keys={};mineHeld=placeHeld=false;
  if(document.pointerLockElement)document.exitPointerLock();
}
function closeSettings(){
  settingsEl.style.display='none';
  if(overlay.style.display==='none')goOn();
}
const OPTKEY='blockcraft.options';
if(isTouch){RD=4;FAR=384;}else if((navigator.hardwareConcurrency||4)<6){RD=6;FAR=768;}
try{const o=JSON.parse(localStorage.getItem(OPTKEY))||{};
  if(o.v===2&&o.rd>=2&&o.rd<=16){RD=o.rd|0;FAR=FARS.includes(o.far)?o.far:FAR;}else if(o.rd>=2&&o.rd<4){RD=o.rd|0;FAR=0;} // somebody with a slow computer
  if(o.sens>=0.4&&o.sens<=3)mouseSens=0.0023*o.sens;}catch(e){}
if(LEAN){RD=Math.min(RD,3);FAR=Math.min(FAR,256);}
const CHOSEN={rd:RD,far:FAR}; // what the player set; a slow computer may be using less at the moment
function saveOptions(){try{localStorage.setItem(OPTKEY,JSON.stringify({v:2,rd:CHOSEN.rd,far:CHOSEN.far,sens:mouseSens/0.0023}));}catch(e){}}
(function(){
  for(const id of ['rdRange','fogRange','sensRange'])$(id).addEventListener('change',saveOptions);
  const rd=$('rdRange'),fg=$('fogRange'),sn=$('sensRange');
  rd.value=RD;fg.value=FARS.indexOf(FAR);sn.value=Math.round(mouseSens/0.0023*10);
  function syncLabels(){
    $('rdVal').textContent=RD;
    $('fogVal').textContent=FAR?FAR+' m':'off';
    $('sensVal').textContent=(mouseSens/0.0023).toFixed(1)+'×';
  }
  rd.addEventListener('input',()=>{RD=CHOSEN.rd=+rd.value;syncLabels();updateHud&&updateHud();});
  fg.addEventListener('input',()=>{FAR=CHOSEN.far=FARS[+fg.value];syncLabels();});
  sn.addEventListener('input',()=>{mouseSens=0.0023*(+sn.value)/10;syncLabels();});
  syncLabels();
})();
const musBtn=$('musBtn'),musLook=()=>{musBtn.innerHTML='MUSIC: <b>'+(MUSIC.on?'ON':'OFF')+'</b>';};
musBtn.addEventListener('click',()=>{MUSIC.toggle();musLook();});musLook();
$('setBtn').addEventListener('click',e=>{e.stopPropagation();openSettings();});
$('setBtn2').addEventListener('click',closeSettings);

// --- slash command bar --------------------------------------------------------
// What was typed before, chat and commands together: up and down bring it back, also after a reload.
const PASTKEY='blockcraft.typed';let PAST=[],pastAt=-1,pastNew='';
try{const l=JSON.parse(localStorage.getItem(PASTKEY));if(Array.isArray(l))PAST=l.filter(s=>typeof s==='string'&&s).slice(-50);}catch(e){}
function pastAdd(s){
  s=s.trim().slice(0,200);if(!s||s==='/')return;
  if(PAST[PAST.length-1]!==s){PAST.push(s);if(PAST.length>50)PAST.shift();try{localStorage.setItem(PASTKEY,JSON.stringify(PAST));}catch(e){}}
}
function pastGo(d){ // -1 older, 1 newer; past the newest comes back what was being typed
  const i=$('cmdinput');if(pastAt<0){if(d>0||!PAST.length)return;pastNew=i.value;pastAt=PAST.length;}
  const n=pastAt+d;if(n<0||n>PAST.length)return;
  pastAt=n;i.value=n===PAST.length?pastNew:PAST[n];if(n===PAST.length)pastAt=-1;
  cmdBuf=i.value;cmdTabStem='';i.setSelectionRange(i.value.length,i.value.length);cmdHint();
}
let cmdBuf='',cmdTabIdx=-1,cmdTabList=[],cmdTabStem='';
let skySet=0; // /weather for everybody: 0 comes and goes by itself, 1 clear, 2 rain, 3 thunderstorm
const SKIES=['auto','clear','rain','thunder'],SKYOF={auto:0,normal:0,reset:0,clear:1,sun:1,sunny:1,rain:2,rainy:2,thunder:3,storm:3,thunderstorm:3};
const CMD_LIST=['gamemode','time','weather','tp','difficulty','seed','mod','help','kill'];
const CMD_SPEC={difficulty:[['peaceful','normal']],gamemode:[['survival','creative','spectator']],weather:[SKIES],sub:[['reset']],
  time:[['set'],['day','night','noon','midnight','sunrise','sunset']],get tp(){return [['pier','mountain',...[...REM.values()].map(r=>r.name)]];}};
function cmdCandidates(buf){
  const parts=buf.replace(/^\//,'').split(' ');
  const cur=parts[parts.length-1]||'';
  let opts;
  if(parts.length<=1)opts=CMD_LIST;
  else{const sp=CMD_SPEC[parts[0]];opts=(sp&&sp[parts.length-2])?sp[parts.length-2]:[];}
  return {parts,cur,matches:opts.filter(o=>o.toLowerCase().startsWith(cur.toLowerCase()))};
}
function cmdHint(){
  $('cmdbar').classList.toggle('says',!!cmdBuf);
    if(isTouch&&(cmdBuf[0]!=='/'||!cmdBuf)){$('cmdhint').textContent='';return;}
  if(cmdBuf[0]!=='/'){PX.text($('cmdhint'),'chat \u00b7 Enter sends \u00b7 '+PX.c.a0+' what you typed before');return;}
  const c=cmdCandidates(cmdBuf);
  $('cmdhint').textContent=c.matches.length?c.matches.join('   '):'';
}
function renderCmd(){$('cmdinput').value=cmdBuf;cmdHint();}
function cmdAutocomplete(){
  const c=cmdCandidates(cmdBuf);
  if(!c.matches.length)return;
  const stem=c.parts.slice(0,-1).join(' ');
  if(stem!==cmdTabStem||cmdTabList.join()!==c.matches.join()){cmdTabStem=stem;cmdTabList=c.matches;cmdTabIdx=0;}
  else cmdTabIdx=(cmdTabIdx+1)%cmdTabList.length;
  const np=c.parts.slice(0,-1);np.push(cmdTabList[cmdTabIdx]);
  cmdBuf='/'+np.join(' ');renderCmd();
}
let chatMode=false; // chat and commands use the real text box, so any keyboard or input method works
function openCmd(prefix){
  cmdOpen=chatMode=true;cmdBuf=prefix||'';keys={};mineHeld=placeHeld=false;cmdTabStem='';pastAt=-1;pastNew='';
  $('cmdbar').style.display='block';const i=$('cmdinput');i.readOnly=false;i.maxLength=200;renderCmd();document.body.classList.add('cmd');
  if(isTouch){i.placeholder='tap here to write';quickRows();return;} // the keyboard comes when the text box is tapped, not before
  i.focus();i.setSelectionRange(cmdBuf.length,cmdBuf.length);
}
const noKeys=()=>{ // puts the keyboard of a phone away for certain: the box lets go, and so does the frame round the game
  const a=document.activeElement;if(a&&a.blur)a.blur();
  if(isTouch)try{const p=parent.document.activeElement;if(parent!==window&&p&&p.blur)p.blur();}catch(e){}
};
function quickRows(){ // what one would rather not type on a phone
  const q=$('quick');q.textContent='';
  const row=(name,l)=>{const r=document.createElement('div'),s=document.createElement('span');r.className='qrow';s.textContent=name;r.appendChild(s);for(const [icon,text,cmd,on] of l){const b=document.createElement('div');b.className=on?'qb on':'qb';b.innerHTML=PX.of(icon);b.append(text);b.dataset.cmd=cmd;b.addEventListener('click',()=>{closeCmd();execCmd(cmd);});r.appendChild(b);}q.appendChild(r);};
  const at=held===null?-1:held;row('TIME',[['sun','DAY','/time set day',at>=0&&at<0.45],['dusk','SUNSET','/time set sunset',at>=0.45&&at<0.6],['moon','NIGHT','/time set night',at>=0.6]]);
  row('WEATHER',[['swap','BY ITSELF','/weather auto',!skySet],['sun','CLEAR','/weather clear',skySet===1],['rain','RAIN','/weather rain',skySet===2],['bolt','THUNDER','/weather thunder',skySet===3]]);
  row('MODE',[['pick','CREATIVE','/gamemode creative',!survival&&!spec],['food','SURVIVAL','/gamemode survival',survival],['eye','SPECTATOR','/gamemode spectator',spec]]);
  row('WORLD',[['sword','NORMAL','/difficulty normal',!calm],['heart','PEACEFUL','/difficulty peaceful',calm]]);
  row('GO TO',[['pier','PIER','/tp pier'],['peak','MOUNTAIN LAKE','/tp mountain']]);
  const l=[...REM.values()].slice(0,12).map(r=>['man',r.name,'/tp '+r.name]);if(l.length)row('FRIENDS',l);
}
function openChat(){openCmd('');}
$('cmdinput').addEventListener('input',()=>{if(!chatMode)return;cmdBuf=$('cmdinput').value;cmdTabStem='';cmdHint();});
const cmdSend=()=>{if(!chatMode)return;const s=$('cmdinput').value;closeCmd();pastAdd(s);sendChat(s);};
$('cmdform').addEventListener('submit',e=>{e.preventDefault();cmdSend();}); // some phones send no Enter key, only this
function closeCmd(){
  if(chatMode){chatMode=false;$('cmdinput').blur();if(isTouch)noKeys();$('cmdinput').readOnly=true;document.body.classList.remove('cmd');}
  cmdOpen=false;$('cmdbar').style.display='none';cmdBuf='';cmdTabStem='';}
function cmdKey(e){
  if(signAt){signKey(e);return;}
  if(bookAt){bookKey(e);return;}
  if(e.code==='Escape'){closeCmd();return;}
  if(e.isComposing)return; // the arrows choose a character then
  if(e.key==='Enter'){e.preventDefault();cmdSend();return;}
  if(e.code==='ArrowUp'||e.code==='ArrowDown'){e.preventDefault();pastGo(e.code==='ArrowUp'?-1:1);return;}
  if(e.code==='Tab'){e.preventDefault();if(cmdBuf[0]==='/')cmdAutocomplete();}
}
function moveTo(d,x,y,z,look){ // somewhere else at once, out of whatever one sits in
  if(riding)dismountKayak();if(mount)dismount();pass=null;P.glide=false;
  if(DIM!==d)setDim(d,'spawn');
  P.x=x;P.y=y;P.z=z;P.vx=P.vy=P.vz=0;if(look!==undefined){yaw=look;pitch=-0.08;}initialBuild();netSendPos(true);
}
function lakeBoat(s){ // on the lake of the mountain a boat lies ready, unless there is one
  const near=k=>Math.hypot(k.x-s.x,k.z-s.z)<30;if(KAYAKS.some(near)||[...REM.values()].some(r=>r.dim===0&&[...r.ents.values()].some(e=>e.kind==='kayak'&&near(e))))return;
  for(let d=3;d<16;d++){const x=s.x-Math.sin(s.look)*d,z=s.z-Math.cos(s.look)*d;for(let y=Math.floor(s.y)+2;y>s.y-6;y--)if(isWaterAny(getBlock(Math.floor(x),y,Math.floor(z)))){if(!bodyHits(x,y+0.9,z,0.6,0.5)&&isWaterAny(getBlock(Math.floor(x-Math.sin(s.look)*2),y,Math.floor(z-Math.cos(s.look)*2)))){spawnKayak(x,(waterSurfY(x,y+0.5,z)||y+0.8)-0.14,z,s.look);return;}break;}}
}
function portBoats(){ // two rowing boats lie in the boathouse of the harbour. One of us sees to it, when there is none about
  if(window.PLAIN||DIM!==0||dead||!playing||!near(P.x,P.z,1e9)||Math.hypot(P.x-PORT.x,P.z-PORT.z)>70)return;
  const by=(k,r)=>Math.hypot(k.x-4062,k.z-958)<r,l=[...REM.values()].filter(r=>r.dim===0);if(l.some(r=>r.id<MYID&&Math.hypot(r.x-PORT.x,r.z-PORT.z)<70)||KAYAKS.length>5)return;
  const c=chunks.get(ckey(4062>>4,958>>4));if(!c||!c.built||!isWaterAny(getBlock(4062,SEA,958)))return;
  if(KAYAKS.some(k=>by(k,45))||l.some(r=>[...r.ents.values()].some(e=>e.kind==='kayak'&&by(e,45))))return;
  for(const z of [956.9,960.1])spawnKayak(4062.5,(waterSurfY(4062,SEA+0.5,Math.floor(z))||SEA+0.88)-0.14,z,-Math.PI/2);
}
setInterval(portBoats,4000);
function tpCommand(p){
  const rest=p.slice(1).join(' ').trim(),q=rest.toLowerCase(),[x,y,z]=p.slice(1).map(parseFloat);
  if(dead)return;
  if(q==='pier'||q==='harbour'){const h=heightAt(PORT.x,PORT.z);P.fly=false;moveTo(0,PORT.x+0.5,h+1.02,PORT.z+0.5,-Math.PI/2+0.12);toast('At the pier');return;}
  if(q==='mountain'||q==='lake'){const s=findLakeSpawn();if(!s)return;P.fly=false;moveTo(0,s.x,s.y,s.z,s.look);setTimeout(()=>{if(DIM===0&&Math.hypot(P.x-s.x,P.z-s.z)<40)lakeBoat(s);},2500);toast('At the mountain lake');return;}
  if(p.length===4&&![x,y,z].some(isNaN)){moveTo(DIM,x+0.5,y,z+0.5);toast('Teleported');return;}
  const l=[...REM.values()],r=l.find(r=>r.name.toLowerCase()===q)||(q&&l.find(r=>r.name.toLowerCase().startsWith(q)));
  if(!r){toast(q&&isNaN(x)?'Nobody here is called '+rest:'Usage: /tp pier | mountain | <player> | <x> <y> <z>');return;}
  moveTo(r.dim,r.x,r.y+0.05,r.z,r.yaw);if(modHook('join',r)){toast('Aboard with '+r.name);return;}
  if(!survival){let air=true;for(let k=0;k<4;k++)if(getBlock(Math.floor(P.x),Math.floor(P.y)-k,Math.floor(P.z))!==AIR)air=false;P.fly=air;}
  toast('With '+r.name);
}
function execCmd(str){
  const raw=str.trim().replace(/^\//,'');
  if(!raw)return;
  const p=raw.split(/\s+/),c=p[0].toLowerCase();
  if(c==='gamemode'||c==='gm'){
    const a=(p[1]||'').toLowerCase();
    if(a==='survival'||a==='s'||a==='0'){setMode(true);keep('mode','survival');toast('Game mode: Survival');}
    else if(a==='creative'||a==='c'||a==='1'){setMode(false);keep('mode','creative');toast('Game mode: Creative');}
    else if(a==='spectator'||a==='sp'||a==='3'){if(dead)return;if(!spec)setMode(false,true);toast('Game mode: Spectator. '+(isTouch?'Nobody sees you':'Nobody sees you, the wheel changes your speed'));}
    else toast('Usage: /gamemode survival|creative|spectator');
  }else if(c==='time'){
    if((p[1]||'').toLowerCase()==='set'){
      const a=(p[2]||'').toLowerCase();
      const map={day:0.25,noon:0.25,night:0.75,midnight:0.75,sunrise:0.0,sunset:0.5};
      if(a in map){setTday(map[a]);toast('Time set to '+a);}
      else{const n=parseFloat(a);
        if(!isNaN(n)){setTday(((n>1?n/24000:n)%1+1)%1);toast('Time set');}
        else toast('Usage: /time set day|night|<ticks>');}
    }else toast('Usage: /time set <day|night|noon|midnight>');
  }else if(c==='weather'){
    const v=SKYOF[(p[1]||'').toLowerCase()];if(v===undefined)toast('Usage: /weather clear | rain | thunder | auto');else setSky(v);
  }else if(c==='tp')tpCommand(p);
  else if(c==='difficulty'||c==='peaceful'||c==='normal'){
    const a=c==='difficulty'?(p[1]||'').toLowerCase():c;if(a==='peaceful'||a==='normal')setCalm(a==='peaceful',true);else toast('Usage: /difficulty peaceful | normal');
  }
  else if(c==='seed'){toast('Seed: '+seed);}
  else if(c==='kill'){if(survival)damagePlayer(999,P.x+1,P.z);else toast('Only in survival');}
  else if(c==='mod')modCommand(p);
  else if(modOf(c))modOf(c).commands[c](p);
  else if(c==='help'){toast('/gamemode  /difficulty  /time set  /weather  /tp  /seed  /mod  /kill'+MODS.filter(m=>m.on).map(m=>Object.keys(m.commands).map(q=>'  /'+q).join('')).join(''));}
  else toast('Unknown command: /'+c);
}
$('cmdinput').readOnly=true;

// --- beds: sleep to morning, set respawn --------------------------------------
let sleepT=0,slept=false;
const sleepEl=$('sleepFade');
function trySleep(h){
  if(DIM!==0){toast('You can only sleep in the Overworld');return;}
  if(Math.sin(tday*Math.PI*2)>0){if(h&&held!==null)spawnPt={x:h.x+0.5,y:h.y+0.55,z:h.z+0.5};toast(h&&held!==null?'Respawn point set':'You can only sleep at night');return;}
  for(const m2 of MOBS)if(m2.hostile&&Math.hypot(m2.x-P.x,m2.z-P.z)<14&&(h||Math.abs(m2.y-P.y)<8)){
    toast('You may not rest now; monsters are nearby');return;
  }
  if(h)spawnPt={x:h.x+0.5,y:h.y+0.55,z:h.z+0.5}; // in a bunk aboard the mod keeps the place
  sleepT=1.4;slept=false;
  SND.tone({f:320,dur:0.5,vol:0.15,slide:0.6});
  if(h)toast('Respawn point set');
}
function updateSleep(dt){
  if(sleepT<=0)return;
  sleepT-=dt;
  sleepEl.style.opacity=sleepT>0.7?(1.4-sleepT)/0.7:Math.max(0,sleepT/0.7);
  if(sleepT<=0.7&&!slept){slept=true;setTday(held!==null?DAYLIGHT:0.02);NET.event({t:'slept'});toast('Good morning');}
  if(sleepT<=0)sleepEl.style.opacity=0;
}

// --- ambient sounds (crickets at night, birds by day) --------------------------
let ambT=6;
function updateAmbient(dt){
  ambT-=dt;
  if(ambT>0)return;
  ambT=4+Math.random()*7;
  if(eyeFluid())return;
  const light=AMB.value;
  if(light<0.35){
    for(let i=0;i<3;i++)SND.tone({f:4200+Math.random()*300,dur:0.03,vol:0.05,type:'square',at:i*0.08,filter:6000});
  }else if(Math.random()<0.5){
    const f0=2200+Math.random()*600;
    SND.tone({f:f0,dur:0.09,vol:0.05,slide:0.75});
    SND.tone({f:f0*0.9,dur:0.12,vol:0.05,slide:0.7,at:0.14});
  }
}

// --- dimensions & portals ---------------------------------------------------------
const DIMNAME=['the Overworld','the Nether','the End'];
let portalCd=0,portalT=0,portalArmed=false;
function rebuildRange(x0,x1,z0,z1){
  for(let ax=x0>>4;ax<=(x1>>4);ax++)for(let az=z0>>4;az<=(z1>>4);az++)rebuildIfBuilt(ax,az);
}
function lightPortal(cells){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(const c of cells){
    setBlockData(c[0],c[1],c[2],PORTAL);
    if(c[0]<x0)x0=c[0];
    if(c[0]>x1)x1=c[0];
    if(c[2]<z0)z0=c[2];
    if(c[2]>z1)z1=c[2];
  }
  rebuildRange(x0-1,x1+1,z0-1,z1+1);
  toast('Portal ignited');
  SND.tone({f:180,dur:0.8,vol:0.3,type:'sawtooth',slide:2.2,filter:900});
}
function buildPortalAt(ix,gy,iz){
  // clear a pocket, lay a floor, raise an obsidian frame with lit portal (interior along x)
  for(let x=ix-1;x<=ix+2;x++)for(let z=iz-1;z<=iz+1;z++){
    for(let y=gy+1;y<=gy+4;y++)setBlockData(x,y,z,AIR);
    if(!isSolid(getBlock(x,gy,z)))setBlockData(x,gy,z,DIM===1?NETHERRACK:STONE);
  }
  for(let w=0;w<2;w++){
    setBlockData(ix+w,gy,iz,OBSIDIAN);
    setBlockData(ix+w,gy+4,iz,OBSIDIAN);
  }
  for(let h2=1;h2<=3;h2++){
    setBlockData(ix-1,gy+h2,iz,OBSIDIAN);
    setBlockData(ix+2,gy+h2,iz,OBSIDIAN);
  }
  for(let w=0;w<2;w++)for(let h2=1;h2<=3;h2++)setBlockData(ix+w,gy+h2,iz,PORTAL);
  rebuildRange(ix-2,ix+3,iz-2,iz+2);
}
const NATURAL=t=>t===NETHERRACK||t===SOUL||(t>=CNYL&&t<=BASALT&&t!==CPLANK&&t!==WPLANK);
const wild=(x,y,z)=>{const e=NET&&NET.chunk(1,x>>4,z>>4);return NATURAL(getBlock(x,y,z))&&!(e&&e.has((x&15)+(z&15)*16+y*256));}; // nobody put it there
function clearPortal(x,y,z){ // room to step out of it
  let n=0;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let c=-1;c<=3;c++){
    if(getBlock(x+a,y+c,z+b)!==PORTAL)continue;
    for(const [p,q] of HD)for(let k=1;k<3;k++){const X=x+a+p*k,Z=z+b+q*k;if(netherUp(X,Z)>0&&wild(X,y+c,Z)){setBlockData(X,y+c,Z,AIR);n++;}else if(getBlock(X,y+c,Z)!==AIR)break;}
  }
  if(n)rebuildRange(x-6,x+6,z-6,z+6);
}
function ensurePortalNear(x,z){
  const ix=Math.floor(x),iz=Math.floor(z);
  for(let dx=-5;dx<=5;dx++)for(let dz=-5;dz<=5;dz++)for(let y=3;y<WH-6;y++){
    if(getBlock(ix+dx,y,iz+dz)===PORTAL){
      if(DIM===1)clearPortal(ix+dx,y,iz+dz);
      return {x:ix+dx+0.5,y:y+0.02,z:iz+dz+0.5};}
  }
  let gy=-1;
  if(DIM===1){
    for(let y=NLAVA+2;y<NCEIL-6;y++){
      const air=q=>{const t=getBlock(ix,q,iz);return t===AIR||CROSS(t);};
      if(isSolid(getBlock(ix,y,iz))&&air(y+1)&&air(y+2)&&air(y+3)){gy=y;break;}
    }
    if(gy<0){
      gy=30;
      for(let dx=-2;dx<=3;dx++)for(let dz=-2;dz<=2;dz++){
        setBlockData(ix+dx,30,iz+dz,NETHERRACK);
        for(let y=31;y<=36;y++)setBlockData(ix+dx,y,iz+dz,AIR);
      }
    }
  }else{
    const g=groundY(ix,iz);
    if(g)gy=g.y;
    else{
      gy=SEA+1;for(let y=WH-2;y>0;y--)if(isWaterAny(getBlock(ix,y,iz))){gy=y+1;break;} // on the water, also on a lake high up
      for(let dx=-2;dx<=3;dx++)for(let dz=-2;dz<=2;dz++)
        setBlockData(ix+dx,gy,iz+dz,STONE);
    }
  }
  buildPortalAt(ix,gy,iz);
  return {x:ix+0.5,y:gy+1.02,z:iz+0.5};
}
function gateJump(){ // from the dragon's island to the cities and back
  portalT=0;portalCd=3;
  if(!dragonDead&&survival&&Math.hypot(P.x,P.z)<120){toast('The gateway sleeps as long as the dragon lives');return;}
  const out=Math.hypot(P.x,P.z)<120,g=out?endGate():EGATE;
  P.x=g[0]+2.5;P.y=g[1]+1.02;P.z=g[2]+0.5;P.vx=P.vy=P.vz=0;P.glide=false;
  while(isSolid(getBlock(Math.floor(P.x),Math.floor(P.y),Math.floor(P.z))))P.y++;
  if(!isSolid(getBlock(Math.floor(P.x),Math.floor(P.y-0.5),Math.floor(P.z))))P.x=g[0]+1.3;
  initialBuild();
  if(out)goalDone('city');
  SND.noise({f:400,q:0.6,dur:0.9,vol:0.3,type:'bandpass',sweep:4});
}
function setDim(d,mode){
  if(DIM===d)return;
  P.rip=null;const fromX=P.x,fromZ=P.z;
  chunks.forEach(c=>disposeChunkMesh(c));
  queue.length=0;queued.clear();BUSY.clear();again.clear();
  pass=null;if(mount){mount.ridden=false;mount=null;}
  if(riding)dismountKayak();
  P.glide=false;P.lev=0;dropBob();
  stashKept();RSWAIT[DIM]=RSQ.splice(0);RSCH.length=0;FOE=null;
  while(MOBS.length)removeMob(MOBS.pop());
  while(FALLERS.length)killFaller(FALLERS.length-1);
  while(TNTS.length)killTNT(TNTS.length-1);
  clearProjectiles();
  clearDragon();clearCrystals();
  FLUIDQ.clear();
  DIM=d;chunks=DIMCHUNKS[d];
  RSQ.push(...(RSWAIT[d]||[]));RSWAIT[d]=null;
  _lc=null;
  resetMining();
  if(mode==='spawn'){
    P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;
  }else if(d===2){
    P.x=46.5;P.y=31.02;P.z=0.5;yaw=Math.PI/2;
    if(!dragonDead){spawnCrystals();if(endLeader()===MYID)spawnDragon();} // otherwise the leader's dragon shows up by itself
  }else if(d===0&&mode==='fromEnd'){
    P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;
  }else{
    const p=ensurePortalNear(fromX,fromZ);
    P.x=p.x;P.y=p.y;P.z=p.z;
  }
  P.vx=P.vy=P.vz=0;
  portalCd=3;portalArmed=false;portalT=0;
  initialBuild();vehArrive();
  seedMobs();
  toast('Entering '+DIMNAME[d]);
  SND.noise({f:400,q:0.6,dur:0.9,vol:0.3,type:'bandpass',sweep:4});
}

// --- weather: passing rain showers ---------------------------------------------
let raining=false,rainLvl=0;
const rainC=new THREE.Color(0.42,0.47,0.54);
const RAINN=420;
const rainGeo=new THREE.BufferGeometry();
const rainPos=new Float32Array(RAINN*3);
for(let i=0;i<RAINN;i++){
  rainPos[i*3]=(Math.random()-0.5)*28;
  rainPos[i*3+1]=Math.random()*16-8;
  rainPos[i*3+2]=(Math.random()-0.5)*28;
}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.PointsMaterial({color:0x8fb0d8,size:0.13,transparent:true,opacity:0,sizeAttenuation:true});
const rainPts=new THREE.Points(rainGeo,rainMat);
rainPts.visible=false;rainPts.frustumCulled=false;
scene.add(rainPts);
// Every drop knows where it ends: on the first thing below it, or on the water. A drop that would begin under a roof, in rock or in the water is not drawn.
const RDROPS=Array.from({length:RAINN},()=>({y:-999,end:0,wet:false,on:false,old:false}));
const RIPN=80,RIPS=[],ripPos=new Float32Array(RIPN*18),ripGeo=new THREE.BufferGeometry(); // the rings that every fourth drop leaves on the water
for(let i=0;i<RIPN;i++)RIPS.push({x:0,y:0,z:0,t:0});let ripNext=0;
ripGeo.setAttribute('position',new THREE.BufferAttribute(ripPos,3));
ripGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(Array.from({length:RIPN},()=>[0,0,0,1,1,1,0,0,1,1,1,0]).flat()),2));
const ripTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=8;const g=cv.getContext('2d');g.fillStyle='#fff';for(const q of [[2,0,4,1],[2,7,4,1],[0,2,1,4],[7,2,1,4],[1,1,1,1],[6,1,1,1],[1,6,1,1],[6,6,1,1]])g.fillRect(...q);const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;})();
const ripMat=new THREE.MeshBasicMaterial({map:ripTex,color:0xb8d4ee,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),ripMesh=new THREE.Mesh(ripGeo,ripMat);
ripMesh.visible=false;ripMesh.frustumCulled=false;ripMesh.renderOrder=3;scene.add(ripMesh);
function dropFrom(i,cx,cy,cz,y){ // a new drop somewhere above, and where it will end
  const d=RDROPS[i],x=rainPos[i*3]=cx+(Math.random()-0.5)*28,z=rainPos[i*3+2]=cz+(Math.random()-0.5)*28;d.y=y;dropEnd(d,x,z,cy);
}
function dropEnd(d,x,z,cy){
  const a=Math.floor(x),b=Math.floor(z),y0=Math.floor(d.y),t0=y0<WH?getBlock(a,y0,b):AIR;d.wet=false;d.end=cy-9;
  d.on=getLight(a,y0,b)>>4===15&&!isSolid(t0)&&!isFluid(t0)&&!isWet(t0);
  if(d.on)for(let y=Math.min(WH,y0)-1;y>cy-10&&y>=0;y--){
    const t=getBlock(a,y,b);if(isWaterAny(t)){d.end=y+waterLvl(t)/8*0.875;d.wet=true;return;}
    if(isSolid(t)||isFluid(t)){d.end=y+1;return;}
  }
}
function updateRipples(dt){
  let any=false;
  for(let i=0;i<RIPN;i++){
    const r=RIPS[i],o=i*18;if(r.t<=0)continue;r.t-=dt;any=true;const s=r.t<=0?0:0.07+(0.35-r.t)*0.6;
    for(let k=0;k<6;k++){const a=k===0||k===1||k===3?-s:s,b=k===0||k===3||k===5?-s:s;ripPos[o+k*3]=r.x+a;ripPos[o+k*3+1]=r.y;ripPos[o+k*3+2]=r.z+b;}
  }
  ripMesh.visible=any;if(any)ripGeo.attributes.position.needsUpdate=true;
}
function setSky(v){skySet=v;if(NET)NET.setMeta('sky',v);toast(['The weather changes by itself again','Clear sky for everybody','Rain for everybody','Thunderstorm for everybody'][v]);}
const stormNow=()=>skySet?skySet===3:rainNow()&&hash2(Math.floor(Date.now()/150000),9137)<0.4; // the same for everybody
let wadeD=0,gloom=0,stormLvl=0,flash=0,boltS=0,skyBio=0,skyBioT=0;
const NAIR=[[0.24,0.07,0.05],[0.3,0.03,0.04],[0.06,0.11,0.14],[0.09,0.15,0.16]],NATM=[0.24,0.07,0.05];let nBio=0,nBioT=0;
function netherAir(dt){ // the colour of the haze, and spores drifting in the forests
  if((nBioT-=dt)<=0){nBioT=0.5;
    {const x=Math.floor(P.x),z=Math.floor(P.z),y=Math.floor(P.y+P.eye),c=chunks.get(ckey(x>>4,z>>4));if(started&&!spec&&!mount&&!dead&&c&&c.built&&netherUp(x,z)>0&&wild(x,y,z)&&isOpaque(getBlock(x,y,z)))for(let q=y;q<NCEIL-3;q++)if(!isSolid(getBlock(x,q,z))&&!isSolid(getBlock(x,q+1,z))&&!isFluid(getBlock(x,q,z))){P.y=q+0.02;P.vy=0;break;}} // stood here before the land rose
    const b=netherBiome(Math.floor(P.x),Math.floor(P.z));if(b!==nBio&&NBIO[b]&&started&&!dead){nameEl.textContent=NBIO[b][0].toUpperCase()+NBIO[b].slice(1);nameEl.style.opacity=1;clearTimeout(nameTimer);nameTimer=setTimeout(()=>nameEl.style.opacity=0,2200);if(b<3)goalDone('nforest');}nBio=b;}
  const k=Math.min(1,dt*0.8);for(let i=0;i<3;i++)NATM[i]+=(NAIR[nBio][i]-NATM[i])*k;
}

const BOLTS=[],stormC=new THREE.Color(0.2,0.22,0.28),flashC=new THREE.Color(0.86,0.9,1),snowCol=new THREE.Color(0xf4f8ff),wetCol=new THREE.Color(0x8fb0d8);
function strikeAt(x,z){ // the nearest rod under the open sky draws it, the same one for everybody
  let q=null,best=30;
  if(DIM===0)for(const c of chunks.values())if(c.rods&&Math.abs(c.cx*16+8-x)<40&&Math.abs(c.cz*16+8-z)<40)for(const p of c.rods){
    const d=Math.hypot(p[0]-x,p[2]-z);if(d>best||(d===best&&q&&p.join()>q.join()))continue;
    let y=p[1]+1;while(y<WH&&!isOpaque(getBlock(p[0],y,p[2])))y++;if(y<WH)continue;best=d;q=p;
  }
  if(!q)return boltAt(x,z);
  const [a,b,d]=q;if(near(a,d,70)&&runner(a,d,12)===MYID&&getBlock(a,b,d)===LROD){quietSet(a,b,d,LROD+1);rsTouch(a,b,d);watch(a,b,d,0.8);}
  if(near(a,d,60))goalDone('lrod');boltAt(a,d,true);
}
function thunder(x,z,at){ // the sound needs its time to get here
  const d=Math.hypot(x-P.x,z-P.z),v=0.95/(1+d*0.01),p=[x,P.y+30,z];if(d<70){SND.noise({p,f:3000,q:0.5,dur:0.16,vol:v*0.8,sweep:0.25,at});SND.noise({p,f:1400,q:0.5,dur:0.5,vol:v*0.6,sweep:0.2,at:at+0.05});}
  let t=at;for(let i=0,n=3+Math.random()*3;i<n;i++){SND.noise({p,f:RND(70,150),q:0.6,dur:RND(1.4,3),vol:v*RND(0.35,1)*(1-i*0.12),type:'lowpass',atk:i?RND(0.1,0.4):0.02,sweep:0.5,at:t});t+=RND(0.25,0.8);}SND.tone({p,f:46,dur:1.6,vol:v*0.6,slide:0.5,at});
}
function boltAt(x,z,safe){
  const c=chunks.get(ckey(x>>4,z>>4)),g=c&&c.built?groundY(x,z):null,y=(g?g.y:Math.max(SEA,heightAt(x,z)))+1,d=Math.hypot(x-P.x,z-P.z),grp=new THREE.Group();
  let a=0,b=0;
  for(let i=0;i<14;i++){ // drawn from the ground up
    const na=a+(hash3(x,i,z)-0.5)*5,nb=b+(hash3(z,i,x)-0.5)*5,L=Math.hypot(na-a,6,nb-b),m=gbox(0.22+i*0.02,L,0.22+i*0.02,0xe6eeff,0,L/2,0);
    m.position.set(a,i*6,b);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3((na-a)/L,6/L,(nb-b)/L));grp.add(m);a=na;b=nb;
  }
  grp.position.set(x+0.5,y,z+0.5);scene.add(grp);BOLTS.push({g:grp,t:0.45});
  flash=Math.max(flash,Math.max(0.25,1-d/220));
  thunder(x,z,Math.min(2.5,d*0.009));
  const hit=(o,r)=>Math.hypot(o.x-x-0.5,o.z-z-0.5)<r&&Math.abs(o.y-y)<5;
  if(safe)return;
  if(!dead&&!P.fly&&hit(P,3)&&damagePlayer(5)&&!dead)goalDone('bolt');
  for(const m of [...MOBS])if(!m.dead&&hit(m,3.5)){
    if(m.kind==='creeper'){m.ex=1;m.look(1);}
    else{if(!FIREPROOF.has(m.kind))m.fire=Math.max(m.fire||0,4);damageMob(m,5,false);}
  }
}
function updateStorm(dt){
  const on=stormNow()&&DIM===0;
  stormLvl+=((on?1:0)-stormLvl)*Math.min(1,dt*0.8);if(stormLvl<0.01&&!on)stormLvl=0;
  flash=Math.max(0,flash-dt*3.2);
  for(let i=BOLTS.length-1;i>=0;i--){const b=BOLTS[i];b.t-=dt;b.g.visible=((b.t*26)|0)%4!==1;if(b.t<=0||DIM!==0){dropTree(b.g);BOLTS.splice(i,1);}}
  const s=Math.floor(Date.now()/3000);
  if(!on||s===boltS)return;
  boltS=s;
  const X=Math.floor(P.x/96),Z=Math.floor(P.z/96),n=s%99991;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(hash3(n,X+a,Z+b)<0.05)strikeAt((X+a)*96+((hash3(X+a,n,Z+b)*96)|0),(Z+b)*96+((hash3(Z+b,n,X+a)*96)|0));
}
function updateWeather(dt){
  updateStorm(dt);
  if(raining!==rainNow()){
    raining=!raining;
    if(raining&&DIM===0&&!skySet)toast(stormNow()?'A thunderstorm is coming...':'Rain begins to fall...');
  }
  const want=(raining&&DIM===0)?1:0;
  rainLvl+=(want-rainLvl)*Math.min(1,dt*1.2);
  updateRipples(dt);
  if(rainLvl<0.02){rainPts.visible=false;return;}
  rainPts.visible=true;
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
  if((skyBioT-=dt)<=0){skyBioT=1;skyBio=biomeAt(Math.floor(P.x),Math.floor(P.z));}
  const snow=skyBio===B_TUNDRA,fall=snow?4.5:21;
  rainMat.color.copy(snow?snowCol:wetCol);
  rainMat.opacity=skyBio===B_DESERT?0:(snow?0.9:0.7)*rainLvl;ripMat.opacity=rainMat.opacity*0.75;
  for(let i=0;i<RAINN;i++){
    const d=RDROPS[i],o=i*3;d.y-=fall*dt;if(snow)rainPos[o]+=Math.sin(d.y+i)*dt;
    if(d.y<d.end||d.y<cy-9||d.y>cy+12){
      if(i%4===0&&d.on&&d.wet&&!snow&&skyBio!==B_DESERT&&d.y<d.end&&d.y>d.end-3){const r=RIPS[ripNext];ripNext=(ripNext+1)%RIPN;r.x=rainPos[o];r.y=d.end+0.02;r.z=rainPos[o+2];r.t=0.35;}
      dropFrom(i,cx,cy,cz,d.old?cy+8+Math.random()*3:cy-8+Math.random()*19);d.old=true;
    }else if(Math.abs(rainPos[o]-cx)>16||Math.abs(rainPos[o+2]-cz)>16)dropFrom(i,cx,cy,cz,d.y);
    rainPos[o+1]=d.on&&d.y>d.end?d.y:-999;
  }
  if(isWaterAny(getBlock(Math.floor(cx),Math.floor(cy),Math.floor(cz))))rainPts.visible=false; // from below one only sees the rings
  rainGeo.attributes.position.needsUpdate=true;
  if(raining&&Math.random()<dt*0.012){
    thunder(P.x+RND(-200,200),P.z+RND(-200,200),0);
  }
}

// --- life in the sea that belongs to nobody -------------------------------------
// Little fish, jellyfish, anglerfish, drifting snow, sparks and sunbeams. Where they are comes from the seed and the shared clock,
// so everybody sees the same ones without a message being sent; only that they shy away from you is your own.
const SEAV=(()=>{
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),V=new THREE.Vector3(),SC=new THREE.Vector3(),C=new THREE.Color(),TAU=Math.PI*2;
  const box=(l,x0,y0,z0,x1,y1,z1,c)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).toNonIndexed();g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);l.push([g,c]);};
  const join=l=>{const p=[],c=[],sh=[0.86,0.86,1,0.62,0.76,0.76];for(const [g,k] of l){const a=g.attributes.position.array;for(let i=0;i<a.length;i++)p.push(a[i]);const n=a.length/3;for(let i=0;i<n;i++){const s=k[3]?1:sh[i/6|0];c.push(k[0]*s,k[1]*s,k[2]*s);}}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return o;};
  const grp=new THREE.Group();grp.visible=false;scene.add(grp);
  // little fish: nose to -z
  const FN=isTouch?160:420;let l=[];box(l,-0.05,-0.1,-0.2,0.05,0.1,0.14,[1,1,1]);box(l,-0.03,-0.05,0.14,0.03,0.05,0.2,[0.8,0.8,0.8]);box(l,-0.015,-0.13,0.2,0.015,0.13,0.32,[0.7,0.7,0.7]);box(l,-0.015,0.1,-0.06,0.015,0.17,0.1,[0.7,0.7,0.7]);box(l,-0.056,0.01,-0.15,0.056,0.05,-0.11,[0.08,0.08,0.1]);
  const fish=new THREE.InstancedMesh(join(l),new THREE.MeshBasicMaterial({vertexColors:true}),FN);fish.frustumCulled=false;fish.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<FN;i++)fish.setColorAt(i,C.setRGB(1,1,1));grp.add(fish);
  const FCOL=[[1,0.55,0.1],[1,0.86,0.2],[0.2,0.5,1],[0.9,0.35,0.6],[0.35,0.85,0.8],[0.95,0.95,1]];
  // jellyfish: a bell and what hangs from it
  l=[];box(l,-0.5,0,-0.5,0.5,0.3,0.5,[1,1,1,1]);box(l,-0.36,0.3,-0.36,0.36,0.46,0.36,[1,1,1,1]);box(l,-0.42,-0.08,-0.42,0.42,0,0.42,[0.7,0.7,0.7,1]);for(const [x,z] of [[-0.14,-0.14],[0.14,0.12],[0.02,0.02]])box(l,x-0.08,-0.8,z-0.08,x+0.08,0,z+0.08,[0.85,0.85,0.85,1]);
  for(let i=0;i<8;i++){const g=i*TAU/8,x=Math.cos(g)*0.4,z=Math.sin(g)*0.4,n=1.2+(i*7%5)*0.22;box(l,x-0.025,-n,z-0.025,x+0.025,0,z+0.025,[0.5,0.5,0.5,1]);}
  const jellyG=join(l),JN=isTouch?8:16,jelly=[];for(let i=0;i<JN;i++){const m=new THREE.Mesh(jellyG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0.7,depthWrite:false}));m.visible=false;m.renderOrder=3;grp.add(m);jelly.push(m);}
  const JCOL=[[0.36,0.8,1],[0.95,0.42,0.86],[0.55,0.5,1],[0.45,1,0.78],[1,0.66,0.36]];
  // anglerfish: mostly teeth, and the lamp that everybody looks at first
  l=[];const dk=[0.13,0.1,0.1],tooth=[0.85,0.85,0.75];box(l,-0.35,-0.3,-0.5,0.35,0.35,0.35,dk);box(l,-0.22,-0.18,0.35,0.22,0.22,0.65,dk);box(l,-0.03,-0.32,0.65,0.03,0.34,1,[0.2,0.14,0.13]);box(l,-0.32,-0.46,-0.62,0.32,-0.3,0,[0.18,0.13,0.12]);for(let i=0;i<5;i++){box(l,-0.29+i*0.13,-0.3,-0.61,-0.25+i*0.13,-0.12,-0.57,tooth);box(l,-0.24+i*0.12,-0.2,-0.54,-0.2+i*0.12,-0.02,-0.5,tooth);}
  for(const s of [-1,1]){box(l,s*0.35-0.02,0.08,-0.4,s*0.35+0.02,0.18,-0.3,[0.7,0.9,0.9]);box(l,s*0.36-0.02,-0.12,0,s*0.36+0.02,0.02,0.26,[0.24,0.17,0.15]);}box(l,-0.02,0.35,-0.36,0.02,0.72,-0.32,dk);box(l,-0.02,0.68,-0.8,0.02,0.72,-0.32,dk);box(l,-0.07,0.52,-0.88,0.07,0.66,-0.74,[0.75,1,0.9,1]);
  const angG=join(l),angMat=new THREE.MeshBasicMaterial({vertexColors:true}),gcv=document.createElement('canvas');gcv.width=gcv.height=32;{const g=gcv.getContext('2d'),r=g.createRadialGradient(16,16,1,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);}
  const glowT=new THREE.CanvasTexture(gcv),halo=c=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));
  const angs=[];for(let i=0;i<4;i++){const g=new THREE.Group();g.add(new THREE.Mesh(angG,angMat));const h=halo(0x9cffe0);h.position.set(0,0.59,-0.81);h.scale.setScalar(1.6);g.add(h);g.visible=false;grp.add(g);angs.push(g);}
  // snow of the sea: sinks for weeks. Some of it is alive and flashes when something swims by
  const SN=isTouch?220:520,sp=new Float32Array(SN*3),sc=new Float32Array(SN*3),sr=new Float32Array(SN*4);for(let i=0;i<SN;i++){sr[i*4]=Math.random();sr[i*4+1]=Math.random();sr[i*4+2]=Math.random();sr[i*4+3]=0;}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({size:0.075,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));snow.frustumCulled=false;snow.renderOrder=4;grp.add(snow);
  // smoke of the hot vents
  const VN=isTouch?90:240,vp=new Float32Array(VN*3),vc=new Float32Array(VN*4),vg=new THREE.BufferGeometry();vg.setAttribute('position',new THREE.BufferAttribute(vp,3));vg.setAttribute('color',new THREE.BufferAttribute(vc,4));const smoke=new THREE.Points(vg,new THREE.PointsMaterial({size:2.6,map:glowT,vertexColors:true,transparent:true,depthWrite:false}));smoke.frustumCulled=false;smoke.renderOrder=3;grp.add(smoke);let vents=[],ventT=0;
  // sunbeams
  const rcv=document.createElement('canvas');rcv.width=16;rcv.height=64;{const g=rcv.getContext('2d');for(let y=0;y<64;y++)for(let x=0;x<16;x++){g.fillStyle='rgba(255,255,255,'+(Math.sin((x+0.5)/16*Math.PI)**1.6*Math.pow(1-y/64,1.3)*Math.min(1,y/5)).toFixed(3)+')';g.fillRect(x,y,1,1);}}
  const rayG=new THREE.PlaneGeometry(1,1);rayG.translate(0,-0.5,0);const RN=isTouch?5:12,rays=[];for(let i=0;i<RN;i++){const m=new THREE.Mesh(rayG,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(rcv),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));m.renderOrder=5;grp.add(m);rays.push(m);}
  const now=()=>furnNow()%86400,cells=(R,S,f)=>{const X=Math.floor(camera.position.x/S),Z=Math.floor(camera.position.z/S),n=Math.ceil(R/S);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)f(X+a,Z+b);};
  const flee=new Map();let known=new Map(),sparks=0;
  const place=(gx,gz,S,salt)=>{const k=salt+gx+','+gz;let v=known.get(k);if(v===undefined){const x=gx*S+hash2(gx*7+salt,gz*13)*S|0,z=gz*S+hash2(gx*17,gz*5+salt)*S|0,t=topAt(x,z);v=t.w===SEA&&t.h<SEA-5&&!t.cap&&!t.inR?{x,z,h:t.h,q:seaZone(x,z,t.h)}:null;if(known.size>3000)known=new Map();known.set(k,v);}return v;};
  const clear=(x,y,z)=>isSrc(getBlock(Math.floor(x),Math.floor(y),Math.floor(z)))&&!inBoat(x,y,z);
  function update(dt,dp,light){ // only while the eyes are under water, or behind the window of a submarine
    grp.visible=true;const t=now(),cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,seen=scene.fog.far+4,day=Math.max(0.12,light),deepC=0.12+0.88*Math.exp(-dp/24);
    // ---- schools ----
    let n=0;cells(Math.min(64,seen),34,(gx,gz)=>{
      const o=hash2(gx*31+5,gz*37-2);if(o>0.72||n>=FN)return;const p=place(gx,gz,34,1);if(!p||p.h<SEA-78&&o>0.2)return;
      const N=8+(hash2(gx,gz*3)*16|0),sp=0.10+hash2(gx*3,gz)*0.1,w=t*sp+o*40,R=6+o*9,mx=p.x+Math.cos(w)*R,mz=p.z+Math.sin(w*0.83+1)*R,my=p.h+3+o*6+Math.sin(w*1.7)*1.5,big=0.75+hash2(gx*9,gz*9)*1.1;if(my>SEA-1.5||Math.hypot(mx-cx,my-cy,mz-cz)>seen)return;
      const dx=-Math.sin(w)*R*sp,dz=Math.cos(w*0.83+1)*R*sp*0.83,yw=Math.atan2(-dx,-dz),k=gx+','+gz;let f=flee.get(k)||0;const near2=Math.hypot(mx-P.x,my-P.y-1,mz-P.z);f=Math.max(0,Math.min(1,f+dt*(near2<5?1.6:-0.35)));flee.set(k,f);
      const c=p.h<SEA-60?FCOL[4]:FCOL[(hash2(gx*5,gz*11)*(p.q===1?5:6))|0];
      for(let i=0;i<N&&n<FN;i++){const a=i*2.4,r=Math.sqrt(i)*0.62*(1+f*2.6),x=mx+Math.cos(a)*r+Math.sin(t*1.3+i)*0.12,y=my+Math.sin(i*1.9)*0.8*(1+f)+Math.sin(t*0.9+i*2)*0.1,z=mz+Math.sin(a)*r;if(!clear(x,y,z))continue;
        E.set(0,yw+Math.sin(t*(9+f*8)+i*1.7)*0.16+(f>0?f*Math.sin(i*2.1):0),0);M.compose(V.set(x,y,z),Q.setFromEuler(E),SC.setScalar(big*(0.8+(i%4)*0.12)));fish.setMatrixAt(n,M);const s=Math.max(day*deepC,p.h<SEA-60?0.5:0.1)*(0.85+(i%3)*0.1);fish.setColorAt(n,C.setRGB(c[0]*s,c[1]*s,c[2]*s));n++;}
    });
    fish.count=n;fish.instanceMatrix.needsUpdate=true;fish.instanceColor.needsUpdate=true;
    // ---- jellyfish ----
    n=0;cells(Math.min(72,seen),30,(gx,gz)=>{
      if(n>=JN)return;const o=hash2(gx*43-7,gz*29+3);if(o>0.4)return;const p=place(gx,gz,30,2);if(!p||p.h>SEA-26)return;const deep=SEA-p.h,s0=hash2(gx*3,gz*7),big=0.5+s0*s0*3.2*Math.min(1,deep/80),ph=t*(1.5/(0.6+big*0.5))+o*50,pul=Math.sin(ph);
      const y=p.h+7+s0*(deep-22)+Math.sin(t*0.05+o*30)*4,x=p.x+Math.sin(t*0.021+o*70)*9,z=p.z+Math.cos(t*0.017+o*50)*9;if(y>SEA-8||Math.hypot(x-cx,y-cy,z-cz)>seen||!clear(x,y,z))return;
      const m=jelly[n++],c=JCOL[(o*50|0)%5],g=0.45+0.3*Math.max(0,pul)+0.25*Math.min(1,(SEA-y)/60);m.visible=true;m.position.set(x,y+pul*0.12*big,z);m.rotation.set(Math.sin(t*0.13+o*9)*0.22,t*0.05+o*9,Math.cos(t*0.11+o*7)*0.22);m.scale.set(big*(1-pul*0.13),big*(1+pul*0.16),big*(1-pul*0.13));m.material.color.setRGB(c[0]*g,c[1]*g,c[2]*g);
    });for(;n<JN;n++)jelly[n].visible=false;
    // ---- anglerfish ----
    n=0;if(dp>45)cells(Math.min(60,seen),62,(gx,gz)=>{
      if(n>=angs.length)return;const o=hash2(gx*53+1,gz*59-3);if(o>0.62)return;const p=place(gx,gz,62,3);if(!p||p.h>SEA-74)return;const w=t*0.06+o*60,x=p.x+Math.cos(w)*9,z=p.z+Math.sin(w)*9,y=p.h+4+o*9+Math.sin(w*3)*1.4;if(!clear(x,y,z)||Math.hypot(x-cx,y-cy,z-cz)>seen)return;
      const m=angs[n++];m.visible=true;m.position.set(x,y,z);m.rotation.set(0,Math.atan2(Math.sin(w),-Math.cos(w)),0);m.scale.setScalar(0.8+o*0.9);m.children[1].scale.setScalar(1.3+0.5*Math.sin(t*1.9+o*20));
    });for(;n<angs.length;n++)angs[n].visible=false;
    // ---- snow and sparks ----
    const B=dp>30?22:15,mv=Math.min(1,Math.hypot(P.vx,P.vy,P.vz)/3),dark=Math.min(1,Math.max(0,(dp-28)/35)),pale=0.22*day*deepC+0.10;sparks=0;
    for(let i=0;i<SN;i++){const j=i*4,live=i%5===0,wx=sr[j]*B*2+Math.sin(t*0.2+i)*0.5,wy=sr[j+1]*B*2-t*(0.12+(i%7)*0.03),wz=sr[j+2]*B*2+Math.cos(t*0.17+i)*0.5;
      const x=cx-B+((wx-cx+B)%(2*B)+2*B)%(2*B),y=cy-B+((wy-cy+B)%(2*B)+2*B)%(2*B),z=cz-B+((wz-cz+B)%(2*B)+2*B)%(2*B),o=i*3;sp[o]=x;sp[o+1]=y;sp[o+2]=z;
      const d=Math.hypot(x-cx,y-cy,z-cz);if(live&&dark>0&&mv>0.3&&d<4.5&&Math.random()<dt*2.2)sr[j+3]=1;sr[j+3]=Math.max(0,sr[j+3]-dt*0.9);
      const g=live?dark*(0.16+0.16*Math.sin(t*1.7+i*3)+sr[j+3]*1.4):0,f=(1-Math.min(1,d/B))*(y<SEA+0.8&&clear(x,y,z)?1:0);sc[o]=(pale*0.8+g*0.25)*f;sc[o+1]=(pale*0.95+g)*f;sc[o+2]=(pale+g*1.1)*f;}
    snow.material.size=0.07+dark*0.03;sg.attributes.position.needsUpdate=true;sg.attributes.color.needsUpdate=true;
    // ---- smoke ----
    if((ventT-=dt)<0){ventT=1;vents=[];if(dp>30)for(const a of [-60,60])for(const b of [-60,60]){const d=seaPlaceAt(Math.floor((cx+a)/PLR),Math.floor((cz+b)/PLR));if(d)for(const q of d.smoke)if(!vents.includes(q)&&Math.hypot(q[0]-cx,q[2]-cz)<seen+8&&getBlock(q[0],q[1]-1,q[2])===VENT)vents.push(q);}vents.sort((a,b)=>Math.hypot(a[0]-cx,a[2]-cz)-Math.hypot(b[0]-cx,b[2]-cz));vents.length=Math.min(vents.length,8);}
    smoke.visible=vents.length>0;if(smoke.visible){const per=Math.floor(VN/vents.length);for(let i=0;i<VN;i++){const v=vents[Math.floor(i/per)],o=i*3,k=i*4;if(!v){vp[o+1]=-999;continue;}const u=(t*0.09+(i%per)/per+hash2(i,7)*0.04)%1,w=u*2.6+0.15,g=i*2.4+t*0.3;vp[o]=v[0]+0.5+Math.cos(g)*w*0.5+u*u*3;vp[o+1]=v[1]+u*17;vp[o+2]=v[2]+0.5+Math.sin(g)*w*0.5;const h=u<0.12?1-u/0.12:0;vc[k]=0.05+h*0.7;vc[k+1]=0.05+h*0.28;vc[k+2]=0.07+h*0.04;vc[k+3]=(1-u)*0.62*Math.min(1,u*14);}vg.attributes.position.needsUpdate=true;vg.attributes.color.needsUpdate=true;}
    // ---- sunbeams ----
    const sun=Math.max(0,light-0.35)*Math.exp(-dp/15)*(dp>0.4?1:0);for(let i=0;i<RN;i++){const m=rays[i];m.visible=sun>0.01;if(!m.visible)continue;const S=11,gx=Math.floor(cx/S)+(i%4)-1.5+0.5,gz=Math.floor(cz/S)+((i/4)|0)-1,o=hash2(gx*7+3,gz*11),x=(gx+0.2+o*0.6)*S,z=(gz+0.2+hash2(gz,gx*3)*0.6)*S,d=Math.hypot(x-cx,z-cz);
      m.position.set(x,SEA+0.6,z);m.scale.set(1.6+o*3.4,20+o*13,1);m.rotation.set(0,Math.atan2(cx-x,cz-z),0.24+o*0.12);m.material.opacity=sun*0.34*(0.55+0.45*Math.sin(t*(0.35+o*0.4)+o*30))*Math.min(1,d/6)*Math.max(0,1-d/30);}
  }
  return {update,hide(){grp.visible=false;},get counts(){return {fish:fish.count,jelly:jelly.filter(m=>m.visible).length,angler:angs.filter(m=>m.visible).length};},halo};
})();
// --- environment: day/night, fog, water tint ---------------------------------
let tday=0.30,dayCount=1,shotFlag=false;
const DAYLIGHT=0.2;let held=window.PLAIN?null:DAYLIGHT; // the sun stands still for now, in the late morning, until somebody sets another time; null: day and night take turns (as the tests have it)
const dayC=new THREE.Color(0.53,0.80,0.92);
const nightC=new THREE.Color(0.015,0.03,0.09);
const duskC=new THREE.Color(1.0,0.5,0.25);
const wtint=$('wtint');
function eyeFluid(){
  const q=modHook('scope'),b=q?getBlock(Math.floor(q[0]),Math.floor(q[1]),Math.floor(q[2])):getBlock(Math.floor(P.x),Math.floor(P.y+P.eye),Math.floor(P.z)); // or where the periscope looks from
  return isSrc(b)?WATER:b===LAVA?b:AIR;
}
function updateEnv(dt){
  const wd=worldDays();
  tday=held!==null?held:((wd%1)+1)%1;dayCount=Math.floor(wd)+1;
  const s=Math.sin(tday*Math.PI*2);
  let light,f;
  if(DIM===1){light=0.6;f=0;}
  else if(DIM===2){light=0.82;f=0;}
  else{light=Math.max(0.16,Math.min(1,0.35+s*0.85));f=Math.max(0,Math.min(1,(s+0.35)*1.6));}
  const celestial=DIM===0;
  sun.visible=celestial;moon.visible=celestial;clouds.visible=celestial;
  if(DIM===0)light=Math.max(light*(1-rainLvl*0.28)*(1-stormLvl*0.3),flash*0.95);
  AMB.value=light; // decides about monsters too, so night vision only lifts what you see
  MINL.value=DIM===1?(nBio===3?0.3:0.19):DIM===2?0.2:0.05;
  if(fxL(7)&&survival){const q=FX[7].t>8?1:0.6+0.4*Math.sin(FX[7].t*4);MINL.value+=(0.85-MINL.value)*q;light=Math.max(light,0.9*q);}
  light=modHook('light',light)||light;
  if(heldE()&&!isPot(heldT())){const g=0.5+0.5*Math.sin(performance.now()/420);handMat.color.setRGB(light*(0.86+0.14*g),light*(0.72+0.16*g),Math.min(1,light*(1+0.25*g)));}
  else handMat.color.setScalar(light);
  if(hasShield())for(const m of shieldMesh.children)m.material.color.copy(m.userData.c).multiplyScalar(light);
  entMat.color.setScalar(light);
  cloudMat.opacity=0.25+0.5*light;
  mobMat.color.setScalar(light);slimeMat.color.setScalar(light);
  const th=(tday-0.25)*Math.PI*2;
  const sdx=Math.sin(th),sdy=Math.cos(th);
  sun.position.set(camera.position.x+sdx*430,camera.position.y+sdy*430,camera.position.z-130);
  moon.position.set(camera.position.x-sdx*430,camera.position.y-sdy*430,camera.position.z+130);
  clouds.children.forEach(c=>{
    c.position.x+=dt*2;
    if(c.position.x-camera.position.x>CLR)c.position.x-=2*CLR;
    if(c.position.x-camera.position.x<-CLR)c.position.x+=2*CLR;
    if(c.position.z-camera.position.z>CLR)c.position.z-=2*CLR;
    if(c.position.z-camera.position.z<-CLR)c.position.z+=2*CLR;
  });
  const ef=eyeFluid();SWAYT.value=furnNow()%7200;
  if(ef!==WATER){DEEPC.value.set(1,1,1);CAUS.value=0;SEAV.hide();}
  if(ef===WATER){
    const rv=riverInfo(Math.floor(P.x),Math.floor(P.z)),dp=DIM!==0?0:Math.max(0,(rv&&rv.rel<1?Math.max(SEA,rv.surf):SEA)-P.y-P.eye),k=Math.exp(-dp/26),c=Math.exp(-Math.max(0,dp-8)/48),see=Math.min(RD*16-6,38+112*c); // clear near the top; the sun does not reach the deep sea
    atm.setRGB(0.012+0.055*k*k,0.05+0.19*k,0.12+0.36*k).multiplyScalar(Math.max(light,0.3));
    if(DIM===0&&(!rv||rv.rel>=1)){const q=Math.exp(-dp/20);DEEPC.value.set(0.22+0.78*q,0.62+0.38*q,1);CAUS.value=0.4*Math.max(0,light-0.3);SEAV.update(dt,dp,light);}else{DEEPC.value.set(1,1,1);CAUS.value=0;SEAV.hide();}
    scene.fog.near=see*0.16*c;scene.fog.far=see;
    const bm=modHook('beam');if(bm){DEEPC.value.lerp(WHITE1,bm*0.8);scene.fog.near+=(16-scene.fog.near)*bm*(1-c);scene.fog.far+=(Math.min(RD*16-6,88)-see)*bm*(1-c);MINL.value=Math.max(MINL.value,0.5*bm);atm.r+=0.02*bm*(1-c);atm.g+=0.07*bm*(1-c);atm.b+=0.09*bm*(1-c);} // the lights of a submarine
    wtint.style.background='rgba(20,62,168,'+(0.26-0.16*c).toFixed(2)+')';
    wtint.style.display='block';
  }else if(ef===LAVA){
    atm.setRGB(0.55,0.16,0.02);
    scene.fog.near=0.4;scene.fog.far=7;
    wtint.style.background='rgba(214,72,12,.5)';
    wtint.style.display='block';
  }else if(DIM===1){
    netherAir(1/60);atm.setRGB(...NATM);
    scene.fog.near=16;scene.fog.far=58;
    wtint.style.display='none';
  }else if(DIM===2){
    atm.setRGB(0.035,0.02,0.06);
    scene.fog.near=RD*8;scene.fog.far=Math.max(100,RD*16);
    wtint.style.display='none';
  }else{
    atm.copy(nightC).lerp(dayC,f);
    const dusk=Math.max(0,1-Math.abs(s)*3.2);
    if(dusk>0)atm.lerp(duskC,dusk*0.45);
    if(rainLvl>0.01)atm.lerp(rainC,rainLvl*0.5);
    if(stormLvl>0.01)atm.lerp(stormC,stormLvl*0.6);
    if(flash>0.02)atm.lerp(flashC,flash*0.7);
    scene.fog.near=viewR*(FAR?0.3:0.45);scene.fog.far=viewR*(1-0.35*Math.max(rainLvl,stormLvl));
    wtint.style.display='none';
  }
  if(!ef)scene.fog.far=Math.max(scene.fog.near+6,scene.fog.far);
  gloom+=((fxL(FX_DARK)?1:0)-gloom)*0.03;if(gloom>0.01){const k=gloom*(0.82+0.18*Math.sin(performance.now()*0.0021));scene.fog.near+=(1-scene.fog.near)*k;scene.fog.far+=(9-scene.fog.far)*k;atm.multiplyScalar(1-0.96*k);}
  if(modHook('inside')&&!modHook('scope')){wtint.style.display='none';if(ef===WATER)scene.fog.near=18;} // dry in here: only what the window shows is under water
  scene.fog.color.copy(atm);
  stars.position.copy(camera.position);
  stars.rotation.y+=dt*0.004;
  starMat.opacity=ef?0:(DIM===2?0.85:DIM===1?0:(1-f)*0.9);
  farSky(ef);
}

// --- highlight & hud ---------------------------------------------------------
const hudEl=$('hud'),hintEl=$('hint');
let fps=0,frames=0,fpsT=0,hudT=0,queueT=0;
function updateHighlight(){
  const h=playing&&!spec&&(!isTouch||crossMode||fingerAt||placeHeld)?aimed(rayFromCamera):null;
  if(h){hl.visible=true;fitBox(hl,h,1);}
  else hl.visible=false;
}
function updateHud(){
  let obj='';
  const eyes=countOf(EYEI),rods=countOf(ROD),pearls=countOf(PEARL),goal=GOALS.find(g=>!goals[g[0]]);
  if(!survival)obj=spec?'spectator':'creative';
  else if(dragonDead)obj=goals.wings?PX.c.star+' game beaten':DIM===2?(Math.hypot(P.x,P.z)<120?'step through the gateway '+toward(EGATE[0],EGATE[2]):'find the ship of an End city, wings are on board'):PX.c.star+' dragon beaten. A gateway in the End leads to cities';
  else if(DIM===2)obj=DRAGON?'kill the dragon':'return home';
  else if(goal)obj=touchSay(goal[2]);
  else if(portalOpened)obj='enter the End portal';
  else if(eyes>=12)obj='fill the portal frames';
  else if(rods>0&&pearls>0)obj='craft Eyes of Ender (rod + pearl)';
  else if(rods===0)obj='find blazes in the Nether';
  else obj='hunt endermen for pearls';
  let cmp='';
  if(survival&&DIM===0&&eyes>0&&!portalOpened){
    const sh=nearestStronghold(P.x,P.z);
    const d=Math.hypot(sh.x-P.x,sh.z-P.z);
    const a=Math.atan2(sh.x-P.x,-(sh.z-P.z))-yaw;
    const k=(Math.round(a/(Math.PI/4))%8+8)%8;
    cmp='   stronghold '+ARROWS[k]+' '+Math.round(d)+'m';
  }
  if(survival&&DIM===0&&!cmp&&goal&&goal[0]==='village'&&seekV)cmp='   '+toward(seekV.x,seekV.z);
  if(FLAG&&DIM===0&&!mapD)cmp='   flag '+toward(FLAG.x,FLAG.z)+cmp;
  if(DIM===1&&survival){const f=nearestFort(P.x,P.z),d=f?Math.hypot(f.x-P.x,f.z-P.z):1e9;if(f&&d>14)cmp='   fortress '+toward(f.x,f.z);if(d<55&&P.y>f.y-3&&P.y<f.y+12)goalDone('fort');}
  if(mapD)cmp='   treasure '+toward(mapD.x,mapD.z)+(P.y>mapD.y+6?', '+Math.round(P.y-mapD.y)+' down':'');
  PX.text(hudEl,isTouch?Math.floor(P.x)+' '+Math.floor(P.y)+' '+Math.floor(P.z)+'   '+fps+' fps'+(SND.muted?'   [muted]':'')+'\n'+PX.c.flag+' '+obj+cmp:
    P.x.toFixed(1)+' '+P.y.toFixed(1)+' '+P.z.toFixed(1)+
    '   fps '+fps+(P.fly?'   [fly]':'')+(SND.muted?'   [muted]':'')+
    '\n'+DIMNAME[DIM]+'   day '+dayCount+'   '+PX.c.flag+' '+obj+cmp);
  hintEl.style.display=(playing&&!locked&&!fallback&&!isTouch)?'block':'none';
}

// --- world lifecycle ---------------------------------------------------------
function initialBuild(){
  const pcx=Math.floor(P.x)>>4,pcz=Math.floor(P.z)>>4;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)buildChunkMesh(pcx+dx,pcz+dz);
  updateChunkQueue();
}

// --- main loop ---------------------------------------------------------------
let last=performance.now();
// Slow graphics: lower the resolution step by step, and go back if that does not help (then the processor is the limit).
let farLow=0,resOff=false,resWait=16,resLow=0,resFrom=0,resPrev=0;
// A phone gets hot from pictures nobody needs: 20 a second in the menus, 30 while nothing moves and no finger is down, else 60 (battery saver: 30).
let fingers=0,busyAt=0,slowed=false;const seenAt=new THREE.Vector3();let seenYaw=0,seenPit=0;
if(isTouch)for(const ev of ['touchstart','touchmove','touchend','touchcancel'])document.addEventListener(ev,e=>{fingers=e.touches.length;busyAt=performance.now();},{capture:true,passive:true});
function pace(now){ // the shortest time between two pictures, ms
  const p=camera.position;if(Math.abs(p.x-seenAt.x)+Math.abs(p.y-seenAt.y)+Math.abs(p.z-seenAt.z)>0.03||Math.abs(yaw-seenYaw)+Math.abs(pitch-seenPit)>0.004)busyAt=now;
  seenAt.copy(p);seenYaw=yaw;seenPit=pitch;
  if(!playing&&!invOpen)return 43;
  if(saver||invOpen||cmdOpen||(!fingers&&now-busyAt>2500))return 26;
  return 10.5; // 120 a second: every second one is enough
}
let paceT=0;
function setSaver(v){saver=v;keep('saver',v?'1':'0');$('batBtn').querySelector('b').textContent=v?'ON':'OFF';renderer.setPixelRatio(sharp());resOff=false;resPrev=0;resLow=0;resWait=6;}
$('batBtn').querySelector('b').textContent=saver?'ON':'OFF';$('batBtn').addEventListener('click',e=>{e.stopPropagation();setSaver(!saver);});
function tuneRes(){
  const s=slowed;slowed=false;
  if(!playing||document.hidden||s){resLow=0;return;} // fewer pictures on purpose say nothing
  if(resOff||renderer.getPixelRatio()<=0.65){ // still slow: see less far, this visit only
    farLow=fps<(saver?22:28)&&!queue.length?farLow+1:0;
    if(farLow>=8){farLow=0;if(FAR>512)FAR=512;else if(RD>4)RD=Math.max(4,RD-2);else if(FAR>256)FAR=256;}
    if(resOff)return;
  }
  if(resWait>0){resWait--;return;}   // the world is still loading, or the last step is settling
  const pr=renderer.getPixelRatio();
  if(resPrev){
    if(fps<resFrom*1.1){renderer.setPixelRatio(resPrev);resPrev=0;resOff=true;return;}
    resPrev=0;
  }
  resLow=fps<(saver?25:isTouch?50:40)?resLow+1:0;
  if(resLow>=4&&pr>0.65){resLow=0;resFrom=fps;resPrev=pr;renderer.setPixelRatio(Math.max(0.65,pr*0.78));resWait=3;}
}
function loop(at){
  requestAnimationFrame(loop);
  const now=at>0?at:performance.now(); // the time of the picture, not of this line: steps of the same size look smooth
  if(isTouch){if(now-last<paceT)return;paceT=pace(now);if(paceT>(saver?30:20))slowed=true;}
  let dt=Math.max(0,now-last)/1000;
  last=now;
  if(dt>0.05)dt=0.05;
  if(spyT>0&&(dead||!playing)){spyT=0;spyEl.style.opacity=0;}

  modHook('tick',dt);
  if(playing||invOpen){
    playSeconds+=dt;
    if(playing&&!mapOpen){
      const s=dt*2.1*mouseSens/0.0023;
      yaw+=s*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0));
      pitch=Math.max(-1.55,Math.min(1.55,pitch+s*0.8*((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))));
    }
    updatePlayer(dt);modHook('after',dt);
  }else{
    camera.position.set(P.x,P.y+P.eye,P.z);
    camera.rotation.set(pitch,yaw,0);
  }
  {
    updateNet(dt);
    if(survival&&!dead)updateFx(dt);
    updateMobs(dt);
    updateParticles(dt);
    updateFallers(dt);
    updateTNT(dt);
    updateDrops(dt);
    updateKayaks(dt);updateCarts(dt);seatPlayers();updateBob(dt);updateSigns(dt);updateBeacons(dt);updateFire();updateRays(dt);updateLids(dt);AMBI.update(dt);updateHoppers(dt);updateCamp(dt);updateHives(dt);updateLooks(dt);updateNotes(dt);updateWardens(dt);updateNeedle(dt);tellNames(dt);updateRopes();watchBook();updateDeep(dt);updateJukes(dt);updateBoss(dt);updateMap(dt);
    updateMe(dt);
    updateOrbs(dt);
    updateVillage(dt);updateRaid(dt);
    if(!calm){updateSpawners(dt);updateTrials(dt);}
    updateRedstone(dt);
    updateSeek(dt);
    MUSIC.update(dt);
    if(foeT>0)foeT-=dt;
    updateGrow(dt);
    updateUi(dt);
    updateEyes(dt);
    updateProjectiles(dt);
    updateCrystals(dt);
    updateDragon(dt);
    updateHand(dt);
    updateAmbient(dt);
    updateSleep(dt);
    if(playing){aimed(()=>updateActions(dt));tapAt=null;}
    fluidT2+=dt;
    if(fluidT2>0.2){
      fluidT2=0;
      onBlockSet=null;
      const touched=fluidTick();
      onBlockSet=recordBlock;
      while(WASHED.length)rsTouch(...WASHED.pop());
      touched.forEach(k=>{
        const c=chunks.get(k);
        if(c&&c.built)dirty.set(k,c);
      });
    }
  }
  queueT+=dt;
  if(queueT>0.6){queueT=0;updateChunkQueue();}
  processQueue();updateFar(dt);
  fluidAcc+=dt;
  if(fluidAcc>0.18){fluidAcc=0;redrawFluids();}
  updateEnv(dt);
  updateWeather(dt);
  updateHighlight();
  modHook('frame',dt);
  if(!mapOpen||shotFlag){ // the map covers everything
  renderer.clear();
  renderer.render(scene,camera);
  renderer.clearDepth();
  }
  if(!third&&!(riding&&riding.oar)&&!mapOpen&&!spec&&!modHook('seated'))renderer.render(handScene,handCam);
  if(shotFlag){
    shotFlag=false;
    try{
      const a=document.createElement('a');
      a.download='blockcraft.png';
      a.href=renderer.domElement.toDataURL('image/png');
      a.click();
      SND.tone({f:880,dur:0.06,vol:0.15,type:'square'});
    }catch(err){}
  }

  frames++;fpsT+=dt;hudT+=dt;
  if(fpsT>=0.5){fps=Math.round(frames/fpsT);frames=0;fpsT=0;tuneRes();}
  if(hudT>=0.25){hudT=0;updateHud();}
}

// --- multiplayer ----------------------------------------------------------------
// Everyone who opens the page shares one world. net.js moves the data; this part applies it to the game.
// Blocks: every real change goes through setBlockData -> onBlockSet -> NET.edit. Flowing water/lava is not
// sent: each client runs the same flow rules from the same blocks.
// Mobs, TNT, falling sand, kayaks and fireballs are simulated by the player who spawned them and shown to
// the rest as "ghosts"; hits on a ghost are sent to its owner.
const MYID=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>(b%36).toString(36)).join('')+'0';
const REM=new Map(); // other players: id -> avatar + state
const SAVEKEY='blockcraft.'+WORLD;
const cleanName=s=>String(s||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,16);
let myName=cleanName(kept('name')),named=!!myName;const nameIn=$('nameIn');
if(!myName)myName='Player'+(100+Math.floor(Math.random()*900));
let NET=null,started=false,timeOff=0,netEntId=0,swingN=0;
const fin=(...a)=>a.every(Number.isFinite);
const near=(x,z,d)=>Math.hypot(P.x-x,P.z-z)<d;


// ---- avatars ----
function nameSprite(txt){
  const cv=document.createElement('canvas');cv.width=256;cv.height=48;
  const g=cv.getContext('2d');
  g.font='bold 28px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';
  const w=Math.min(252,g.measureText(txt).width+16);
  g.fillStyle='rgba(0,0,0,.45)';g.fillRect(128-w/2,4,w,40);
  g.fillStyle='#fff';g.fillText(txt,128,25,244);
  const t=new THREE.CanvasTexture(cv);t.minFilter=THREE.LinearFilter;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false}));
  s.scale.set(1.9,0.356,1);s.position.y=2.2;
  return s;
}
// How somebody looks: six characters, one per row of LOOKS, each the number of the choice in base 36.
const LOOKS=[['Skin',[0xf2d0b0,0xe0ac82,0xc99572,0xa8714a,0x7d4f30,0x4f3120,0x74b060,0x7f94d6]],
  ['Hair',[0x1c1512,0x3b2616,0x6e4424,0xa5672e,0xe0bc6a,0xc0482a,0xd8d8d8,0x3f74d8,0xd85a9a,0x4fae5a]],
  ['Haircut',['short','long','mohawk','bun','bald','cap']],
  ['Shirt',[0xc03a34,0xe0802c,0xe2c034,0x5aa83e,0x2f8f6a,0x35a8b8,0x3b64c4,0x7a48bc,0xd06aa4,0x8a5a34,0xe4e4e4,0x8c9098,0x2c2f38]],
  ['Trousers',[0x2f3f6e,0x4a6aa8,0x24262e,0x5a4632,0x3f5a34,0x7a2e2e,0x8a8478,0xd8d2c4]],
  ['Extra',['none','glasses','beard','cape','crown']]];
const digit=(c,i)=>{const v=parseInt(c[i],36);return v<LOOKS[i][1].length?v:0;},lookVal=(c,i)=>LOOKS[i][1][digit(c,i)];
const goodLook=c=>typeof c==='string'&&/^[0-9a-z]{6}$/.test(c);
function lookFor(id){ // until somebody chooses
  let h=7;for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;
  return LOOKS.map(([n,l],i)=>{h=(Math.imul(h^h>>>13,0x5bd1e995)+i)>>>0;return i===5?'0':((h>>>8)%(i===0?6:i===1?7:l.length)).toString(36);}).join('');
}
let myLook='';try{myLook=localStorage.getItem('blockcraft.look');}catch(e){}
if(!goodLook(myLook))setLook(lookFor(MYID));
function setLook(c){myLook=c;try{localStorage.setItem('blockcraft.look',c);}catch(e){}}
const dim=(c,k)=>((c>>16)*k|0)<<16|((c>>8&255)*k|0)<<8|((c&255)*k|0);
function buildAvatar(code){
  const g=new THREE.Group(),[skin,hair,cut,shirt,legc,extra]=LOOKS.map((_,i)=>lookVal(code,i));
  const legs=makeLegs(g,[[-0.13,0],[0.13,0]],0.24,0.72,0.72,legc);
  for(const l of legs)l.add(mbox(0.25,0.1,0.27,0x2a2420,0,-0.67,-0.01));
  g.add(mbox(0.5,0.7,0.27,shirt,0,1.07,0));g.add(mbox(0.51,0.06,0.28,dim(legc,0.6),0,0.75,0));
  const arms=[-0.35,0.35].map(x=>{
    const a=new THREE.Group();a.position.set(x,1.4,0);
    a.add(mbox(0.19,0.3,0.21,shirt,0,-0.13,0));
    a.add(mbox(0.17,0.4,0.19,skin,0,-0.48,0));
    g.add(a);return a;
  });
  const hand=new THREE.Group();hand.position.set(0,-0.72,-0.12);arms[1].add(hand);
  const head=new THREE.Group(),hat=new THREE.Group();head.position.set(0,1.42,0);head.add(hat); // hat: what a helmet hides
  head.add(mbox(0.44,0.42,0.44,skin,0,0.21,0));
  for(const s of [-1,1]){head.add(mbox(0.09,0.07,0.03,0xffffff,s*0.1,0.22,-0.225));head.add(mbox(0.05,0.07,0.035,0x2b3f8f,s*0.08,0.22,-0.228));}
  head.add(mbox(0.14,0.03,0.02,dim(skin,0.68),0,0.09,-0.222));
  if(cut!=='bald'){
    head.add(mbox(0.47,0.12,0.47,hair,0,0.40,0.01));
    if(cut!=='mohawk')head.add(mbox(0.47,0.2,0.12,hair,0,0.27,0.18));
    if(cut==='long'){head.add(mbox(0.48,0.52,0.1,hair,0,0.12,0.2));for(const s of [-1,1])head.add(mbox(0.06,0.44,0.3,hair,s*0.215,0.18,0.09));}
    if(cut==='mohawk')hat.add(mbox(0.1,0.16,0.5,hair,0,0.52,0.02));
    if(cut==='bun')hat.add(mbox(0.2,0.2,0.2,hair,0,0.46,0.28));
    if(cut==='cap'){hat.add(mbox(0.5,0.13,0.5,dim(shirt,0.8),0,0.43,0));hat.add(mbox(0.4,0.04,0.2,dim(shirt,0.6),0,0.385,-0.33));}
  }
  if(extra==='glasses'){for(const s of [-1,1]){head.add(mbox(0.15,0.12,0.02,0x16181e,s*0.1,0.22,-0.238));head.add(mbox(0.1,0.07,0.022,0x9fd4ea,s*0.1,0.22,-0.24));head.add(mbox(0.02,0.03,0.3,0x16181e,s*0.228,0.24,-0.09));}head.add(mbox(0.06,0.03,0.02,0x16181e,0,0.23,-0.238));}
  if(extra==='beard'){head.add(mbox(0.46,0.13,0.2,hair,0,0.02,-0.14));head.add(mbox(0.3,0.1,0.06,hair,0,-0.06,-0.2));head.add(mbox(0.2,0.04,0.03,hair,0,0.135,-0.225));}
  if(extra==='crown'){hat.add(mbox(0.5,0.08,0.5,0xe8b830,0,0.49,0));for(const [x,z] of [[-1,-1],[0,-1],[1,-1],[-1,1],[0,1],[1,1],[-1,0],[1,0]])hat.add(mbox(0.09,0.1,0.09,x&&z?0xe8b830:0xd83a4a,x*0.205,0.57,z*0.205));}
  let cape=null;
  if(extra==='cape'){cape=new THREE.Group();cape.position.set(0,1.4,0.19);cape.add(mbox(0.5,1.0,0.04,dim(shirt,0.72),0,-0.5,0));cape.add(mbox(0.5,0.08,0.05,0xe8b830,0,-0.98,0));g.add(cape);}
  g.add(head);
  return {group:g,legs,arms,hand,head,hat,cape,code};
}
function reskin(r,code){ // somebody changed clothes
  const g=r.group,seen=g.visible;scene.remove(g);dropTree(g);
  Object.assign(r,buildAvatar(code),{held:-1,look:undefined,worn:[],wings:null,shield:null});r.group.visible=seen;
  if(r.name)setTag(r);scene.add(r.group);
}
const ARMCOL=[0,0xa8643a,0xd4d4d8,0x48dccd,0,0x4a4246,0xf0c83c];
function dressAvatar(r,held,look){ // what someone holds and wears
  if(held!==r.held&&(held===0||TILES[held])){
    r.held=held;
    while(r.hand.children.length){const h=r.hand.children[0];r.hand.remove(h);h.geometry.dispose();}
    if(held){
      const h=new THREE.Mesh(buildBlockGeo(held),entMat);
      if(FLAT(held)){h.scale.setScalar(0.62);h.rotation.set(-Math.PI/2,0,0);h.rotation.order='YXZ';h.rotation.set(-0.5,Math.PI/2,0);h.position.set(0,0.02,-0.2);if(held===BOW)h.rotation.set(0,Math.PI/2,Math.PI/4);}
      else h.scale.setScalar(0.26);
      r.hand.add(h);
    }
  }
  if(look===r.look||!/^[0-356][0-7][0-356][0-356][01]?$/.test(look))return;
  r.look=look;r.hat.visible=look[0]==='0';if(r.cape)r.cape.visible=look[1]!=='4';
  for(const m of r.worn||[]){m.parent.remove(m);m.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  r.worn=[];
  const put=(g,m)=>{g.add(m);r.worn.push(m);},c=[...look].map(n=>ARMCOL[+n]);
  if(c[0]){put(r.head,mbox(0.52,0.16,0.52,c[0],0,0.42,0));put(r.head,mbox(0.52,0.3,0.1,c[0],0,0.24,0.22));for(const s of [-1,1])put(r.head,mbox(0.06,0.26,0.44,c[0],s*0.24,0.26,0.05));}
  r.wings=null;r.shield=null;
  if(look[4]==='1'){const s=new THREE.Group();s.add(mbox(0.6,0.9,0.06,0x96693a,0,0,0));s.add(mbox(0.64,0.06,0.08,0x9a9aa2,0,0.44,0));s.add(mbox(0.64,0.06,0.08,0x9a9aa2,0,-0.44,0));s.add(mbox(0.18,0.18,0.12,0xc8c8d0,0,0,0));put(r.group,s);r.shield=s;}
  if(look[1]==='4'){ // wings, folded on the back until they are used
    r.wings=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*0.1,1.4,0.17);for(let i=0;i<4;i++)w.add(mbox(0.15,1.02-i*0.16,0.04,i%2?0x8a86a8:0xa6a2c0,s*(0.07+i*0.145),-0.5+i*0.045,i*0.01));put(r.group,w);return w;});
  }else if(look[1]==='7'){for(const q of [-1,1])put(r.group,mbox(0.2,0.56,0.2,0xe09628,q*0.12,1.14,0.24));put(r.group,mbox(0.36,0.08,0.12,0x46484e,0,1.46,0.24));put(r.group,mbox(0.54,0.07,0.32,0x2c2f36,0,1.2,0));
  }else if(c[1]){put(r.group,mbox(0.57,0.62,0.35,c[1],0,1.13,0));for(const a of r.arms)put(a,mbox(0.26,0.26,0.28,c[1],0,-0.06,0));}
  if(c[2]){put(r.group,mbox(0.55,0.16,0.33,c[2],0,0.77,0));for(const l of r.legs)put(l,mbox(0.28,0.42,0.28,c[2],0,-0.2,0));}
  if(c[3])for(const l of r.legs)put(l,mbox(0.3,0.22,0.32,c[3],0,-0.62,-0.02));
}
function poseAvatar(r,sp,dt){
  r.phase+=sp*dt*2.1;
  const amp=r.sit?0:Math.min(0.9,sp*0.17),sw=Math.sin(r.phase)*amp;
  r.legs[0].rotation.x=r.sit?1.45:sw;r.legs[1].rotation.x=r.sit?1.45:-sw;
  r.swing=Math.max(0,r.swing-dt*4);
  r.arms[0].rotation.x=-sw*0.8;
  r.arms[1].rotation.x=sw*0.8+0.25+Math.sin(r.swing*Math.PI)*1.3;
  if(r.held===BOW){r.arms[1].rotation.x=1.4+r.pitch;r.arms[0].rotation.x=1.3+r.pitch;}
  if(r.shield){const u=r.up=(r.up||0)+((r.guard?1:0)-(r.up||0))*Math.min(1,dt*12);if(u>0.02)r.arms[0].rotation.x=r.arms[0].rotation.x*(1-u)+1.2*u;r.shield.position.set(-0.42+u*0.3,0.95+u*0.22,-0.1-u*0.42);r.shield.rotation.y=(1-u)*1.45;}
  r.head.rotation.x=Math.max(-1.2,Math.min(1.2,r.pitch));
  r.group.position.set(r.x,r.y,r.z);
  r.lie=(r.lie||0)+((r.glide?1:0)-(r.lie||0))*Math.min(1,dt*7);
  r.group.rotation.order='YXZ';r.group.rotation.y=r.yaw;r.group.rotation.x=r.lie*(-1.45+Math.max(-1,Math.min(0.8,r.pitch)));
  if(r.lie>0.01){r.group.position.x+=Math.sin(r.yaw)*0.9*r.lie;r.group.position.z+=Math.cos(r.yaw)*0.9*r.lie;r.group.position.y+=0.5*r.lie;r.head.rotation.x+=r.lie*0.9;r.legs[0].rotation.x*=1-r.lie;r.legs[1].rotation.x*=1-r.lie;r.arms.forEach(a=>a.rotation.x*=1-r.lie);}
  { // swimming: flat, along the way one looks, arms and legs at work
    const u=r.flat=(r.flat||0)+((r.swim?1:0)-(r.flat||0))*Math.min(1,dt*8);
    if(u>0.01){const a=-Math.PI/2+Math.max(-1.45,Math.min(1.45,r.pitch)),s=Math.sin(a),c=Math.cos(a),t=r.phase*0.9+performance.now()/900,g=r.group;
      g.rotation.x+=(a-g.rotation.x)*u;g.position.set(r.x-0.9*s*Math.sin(r.yaw)*u,r.y+(0.3-0.9*c)*u,r.z-0.9*s*Math.cos(r.yaw)*u);
      r.head.rotation.x+=(1.15-r.head.rotation.x)*u;const k=Math.min(1,0.25+sp*0.25);
      r.legs[0].rotation.x+=(Math.sin(t*4)*0.42*k-r.legs[0].rotation.x)*u;r.legs[1].rotation.x+=(-Math.sin(t*4)*0.42*k-r.legs[1].rotation.x)*u;
      r.arms.forEach((m,i)=>{const w=t*1.6+(i?Math.PI:0);m.rotation.x+=((r.swing>0&&i?1.3:1.75+Math.sin(w)*1.25*k)-m.rotation.x)*u;m.rotation.z=(i?1:-1)*(0.12+0.25*Math.max(0,Math.cos(w))*k)*u;});
    }else if(r.flat>0){r.flat=0;r.arms.forEach(m=>m.rotation.z=0);}
  }
  if(r.hands)r.arms.forEach((m,i)=>{m.rotation.x=1.35;m.rotation.z=(i?1:-1)*0.1;r.handy=true;});else if(r.handy){r.handy=false;r.arms.forEach(m=>m.rotation.z=0);} // at the periscope
  if(r.bed){r.group.rotation.x=Math.PI/2;r.group.position.set(r.x,r.y,r.z);r.head.rotation.x=0;[...r.legs,...r.arms].forEach(m=>m.rotation.x=0);} // on one's back
  if(r.cape){const k=r.sit?0.5:0.08+Math.min(0.9,sp*0.11);r.capeA=(r.capeA||0)+(k-(r.capeA||0))*Math.min(1,dt*6);r.cape.rotation.x=-r.capeA-Math.sin(r.phase*2)*0.03*Math.min(1,sp);}
  if(r.wings)r.wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.z=s*(0.16+r.lie*1.15);w.rotation.y=s*(0.35-r.lie*0.25);w.rotation.x=0.12+r.lie*0.05;});
}
function dropTree(g){
  scene.remove(g);
  g.traverse(o=>{
    if(o.isMesh||o.isLine)o.geometry.dispose();
    if(o.isSprite){o.material.map.dispose();o.material.dispose();}
  });
}
function setTag(r){
  if(r.tag){r.group.remove(r.tag);r.tag.material.map.dispose();r.tag.material.dispose();}
  r.tag=nameSprite(r.name);r.group.add(r.tag);
}
function onPlayer(id,m){
  if(!fin(m.x,m.y,m.z,m.w,m.p)||![0,1,2].includes(m.d))return;
  let r=REM.get(id);
  if(!r){
    if(REM.size>=64)return;
    r={id,ents:new Map(),phase:0,swing:0,held:-1,x:m.x,y:m.y,z:m.z,yaw:m.w,pitch:m.p,w:PW,h:PH,isPlayer:true,...buildAvatar(goodLook(m.c)?m.c:lookFor(id))};
    r.name=cleanName(m.n)||'Player';setTag(r);
    scene.add(r.group);REM.set(id,r);
    chatLine(null,r.name+' joined');
    netSendPos(true);               // let the newcomer see us right away
  }
  if(m.u>VER&&m.u<1000)tellNew();
  const nm=cleanName(m.n)||'Player';
  if(nm!==r.name){r.name=nm;setTag(r);}
  {const t=performance.now(),mv=Math.hypot(m.x-r.tx,m.y-r.ty,m.z-r.tz)>0.05;r.gap=r.mv&&r.t?(r.gap||200)*0.7+Math.min(3000,t-r.t)*0.3:r.gap||200;r.mv=mv;r.bye=0;r.t=t;} // how long between two updates while walking; standing still sends few
  r.v=!(m.f&4)&&Array.isArray(m.g)&&m.g.length===3&&fin(...m.g)?m.g.map(v=>Math.max(-45,Math.min(45,v))):null;
  r.lag=((m.l>0?Math.min(1000,m.l):NET.lag)+Math.min(1000,NET.lag))/2000; // half my way to the broker and back, half theirs
  if(r.dim!==m.d||Math.hypot(m.x-r.x,m.y-r.y,m.z-r.z)>10+(r.v?Math.hypot(...r.v)*0.6:0)){r.x=m.x;r.y=m.y;r.z=m.z;}
  if(r.dim!==m.d)clearGhosts(r);
  r.dim=m.d;r.tx=m.x;r.ty=m.y;r.tz=m.z;r.tyaw=m.w;r.tpitch=m.p;
  r.active=!!(m.f&1);r.dead=!!(m.f&2);r.sit=!!(m.f&4);r.ground=!!(m.f&8);r.glide=!!(m.f&16);r.won=!!(m.f&32);r.guard=!!(m.f&64);r.surv=!!(m.f&128);r.swim=!!(m.f&256);r.bait=!!(m.f&512);r.h=r.swim?SWH:PH;planAhead(r);
  r.flag=Array.isArray(m.k)&&fin(m.k[0],m.k[1])&&Math.abs(m.k[0])<1e7&&Math.abs(m.k[1])<1e7?{x:m.k[0],z:m.k[1]}:null;
  r.raid=Array.isArray(m.a)&&m.a.length===5&&fin(...m.a)&&m.d===0?m.a.map(v=>v|0):null;
  if(r.box&&!m.o){if(BOXT.size>300)BOXT.clear();BOXT.set(r.box.join(),performance.now());}
  r.boat=r.sit&&Array.isArray(m.v)&&typeof m.v[0]==='string'&&Number.isInteger(m.v[1])?[m.v[0],m.v[1],!!m.v[2]]:null;r.box=Array.isArray(m.o)&&fin(...m.o)?m.o.slice(0,3):null;r.ver=m.u|0;
  if(r.sw!==undefined&&m.s!==r.sw)r.swing=1;
  r.sw=m.s;for(const q of MODS)if(q.onPlayer)q.onPlayer(r,m);
  if(goodLook(m.c)&&m.c!==r.code)reskin(r,m.c);
  dressAvatar(r,m.b,typeof m.r==='string'?m.r:'0000');
}
function dropPlayer(id){
  const r=REM.get(id);
  if(!r)return;
  clearGhosts(r);dropTree(r.group);REM.delete(id);
  chatLine(null,r.name+' left');
}
// A message is a fifth of a second old when it comes, and the next one is a while away: work out where they are by now,
// but not through a wall. The difference to what was drawn before melts away.
const AHEAD=0.5;
function planAhead(r){ // once per message: how long the way is free, and whether it goes up a step
  r.fresh=true;r.free=AHEAD;r.up=0;r.upAt=1;if(!r.v||r.dim!==DIM)return;
  const w=r.w*0.9,h=r.h*0.95,hit=(a,u)=>bodyHits(r.tx+r.v[0]*a,r.ty+r.v[1]*a+u+0.02,r.tz+r.v[2]*a,w,h);
  if(hit(0,0))return;
  for(let a=0.1;a<=AHEAD+0.01;a+=0.1)if(hit(a,r.up)){const u=r.up?0:hit(a,0.6)?hit(a,1.02)?0:1.02:0.6;if(!u){r.free=a-0.1;return;}r.up=u;r.upAt=a;}
}
function nowAt(r,t){
  const v=r.v;if(!v)return [r.tx,r.ty,r.tz];
  const a=Math.min(r.free,r.lag+(t-r.t)/1000);return [r.tx+v[0]*a,r.ty+v[1]*a+r.up*Math.min(1,a/r.upAt),r.tz+v[2]*a];
}
function updatePlayers(dt){
  const t=performance.now();
  for(const r of [...REM.values()]){
    if((r.bye&&t>r.bye)||t-r.t>(r.active?20000:150000)){dropPlayer(r.id);continue;}
    const show=r.dim===DIM&&!r.dead;
    r.group.visible=show;
    const k=1-Math.exp(-(r.gap>600?2.5:r.v?9:12)*dt),ox=r.x,oz=r.z,q=nowAt(r,t);
    if(r.fresh){r.fresh=false;r.err=[r.x-q[0],r.y-q[1],r.z-q[2]];}
    r.err=r.err.map(e=>e*(1-k));r.x=q[0]+r.err[0];r.y=q[1]+r.err[1];r.z=q[2]+r.err[2];
    r.yaw+=angDiff(r.tyaw,r.yaw)*k;r.pitch+=(r.tpitch-r.pitch)*k;
    if(!show)continue;if(modHook('seat',r,dt)){r.fresh=true;continue;}
    if(Math.hypot(r.x-camera.position.x,r.y+1-camera.position.y,r.z-camera.position.z)<0.95){r.group.visible=false;continue;} // standing inside us, e.g. at spawn
    const sp=dt>0?Math.min(8,Math.hypot(r.x-ox,r.z-oz)/dt):0;
    if(r.tag)r.tag.position.y=r.glide||r.swim?1.2:2.2;
    poseAvatar(r,sp,dt);
  }
}

// ---- who does a mob go for? the nearest player in this dimension, on any computer ----
const SELF={get x(){return P.x;},get y(){return P.y;},get z(){return P.z;},get h(){return P.h;},me:true,hurt:(d,x,z,s)=>{const o=damagePlayer(d,x,z);if(o&&s)addFx(...s);return o;}};
const reach=r=>{if(!r.hurt)r.hurt=(d,x,z,s)=>NET.event(s?{t:'hurt',to:r.id,a:d,x,z,s}:{t:'hurt',to:r.id,a:d,x,z});return r;};
function target(e,h=1){ // h: how much height counts (it must, or somebody deep in a mine draws them away)
  let best=SELF,bd=(playing||invOpen)&&!dead&&!spec?Math.hypot(P.x-e.x,(P.y-e.y)*h,P.z-e.z):Infinity;
  for(const r of REM.values()){
    if(r.dim!==DIM||!r.active||r.dead)continue;
    const d=Math.hypot(r.x-e.x,(r.y-e.y)*h,r.z-e.z);
    if(d<bd){bd=d;best=r;}
  }
  reach(best);
  best.ok=bd<Infinity;
  return best;
}

// ---- ghosts: things other players simulate ----
const carry=t=>Number.isInteger(t)&&t>0&&!!TILES[t]&&(t<512||t>=CANE); // may lie on the ground or in a pocket
const MOBKINDS=new Set(Object.keys(MODEL));
function makeGhost(kind,fl){
  if(MOBKINDS.has(kind)){
    const b=pack(MODEL[kind]()),baby=!!(fl&1);
    return {mob:true,...b,base:baby?0.55:b.base||1,baby,w:baby?b.w*0.6:b.w,h:baby?b.h*0.58:b.h};
  }
  const g=new THREE.Group();
  if(kind==='kayak'){const k=buildKayak();g.add(k.group);return {group:g,legs:[],base:1,oars:k.oars,row:k.row};}
  if(kind==='cart'){g.add(buildCart());g.rotation.order='YXZ';return {group:g,legs:[],base:1,tilt:true};}
  if(kind==='spear'){g.add(spearMesh());return {group:g,legs:[],base:1,spear:true,line:addLine(g)};}
  if(kind==='bob'){g.add(bobMesh());return {group:g,legs:[],base:1,line:addLine(g)};}
  if(kind==='orb'){g.add(gbox(0.3,0.3,0.3,0xf0e8c0,0,0,0));return {group:g,legs:[],base:1,fire:true,lev:true};}
  if(kind==='skull'){g.add(skullMesh());return {group:g,legs:[],base:1,spin:true};}
  if(kind==='ball'){g.add(ballMesh());return {group:g,legs:[],base:1,spin:true};}
  if(kind==='fire'){g.add(new THREE.Mesh(new THREE.BoxGeometry(0.32,0.32,0.32),glowMat(0xffa030)));return {group:g,legs:[],base:1,fire:true};}
  if(kind==='arrow'||kind==='tri'){g.add(kind==='tri'?triMesh():arrowMesh());return {group:g,legs:[],base:1,arrow:true};}
  if(/^i\d{1,4}$/.test(kind)&&carry(+kind.slice(1))){
    const t=+kind.slice(1),m=new THREE.Mesh(buildBlockGeo(t),entMat);m.scale.setScalar(FLAT(t)?0.42:0.26);m.position.y=0.2;g.add(m);
    return {group:g,legs:[],base:1,item:t};
  }
  if(/^b\d{1,3}$/.test(kind)&&TILES[+kind.slice(1)]){
    const m=new THREE.Mesh(buildBlockGeo(+kind.slice(1)),entMat);m.position.y=0.5;g.add(m);
    return {group:g,legs:[],base:1,box:m,tnt:+kind.slice(1)===TNT};
  }
  return null;
}
function clearGhosts(r){for(const g of r.ents.values())dropTree(g.group);r.ents.clear();}
function onEnts(id,m){
  const r=REM.get(id);
  if(!r||!Array.isArray(m.l))return;
  if(m.d!==DIM||r.dim!==DIM){clearGhosts(r);return;}
  const keep=new Set();
  for(const e of m.l.slice(0,60)){
    if(!Array.isArray(e))continue;
    const [n,kind,x,y,z,yw,fl]=e,ex=Number.isInteger(e[7])?e[7]&4095:0;
    if(!Number.isInteger(n)||typeof kind!=='string'||!fin(x,y,z,yw,fl)||Math.abs(y)>1000||Math.abs(x)>1e7||Math.abs(z)>1e7)continue;
    let g=r.ents.get(n);
    if(g&&(g.kind!==kind||(g.mob&&g.baby!==!!(fl&1)))){dropTree(g.group);r.ents.delete(n);g=null;}
    if(!g){
      g=makeGhost(kind,fl);
      if(!g)continue;
      Object.assign(g,{kind,n,owner:id,ghost:true,x,y,z,yaw:yw,phase:0,age:0});
      scene.add(g.group);r.ents.set(n,g);
    }
    keep.add(n);
    if(Math.hypot(x-g.x,y-g.y,z-g.z)>8){g.x=x;g.y=y;g.z=z;}
    g.tx=x;g.ty=y;g.tz=z;g.tyaw=yw;g.fl=fl;
    if(g.ex!==ex){g.ex=ex;if(g.look)g.look(ex);sizeMob(g);}
  }
  for(const [n,g] of r.ents)if(!keep.has(n)){dropTree(g.group);r.ents.delete(n);}
  r.entT=performance.now();
  if(m.dr)onDragon(id,m.dr);
}
function updateGhosts(dt){
  const t=performance.now(),k=1-Math.exp(-12*dt);
  for(const r of REM.values()){
    if(r.ents.size&&(t-r.entT>4000||r.dim!==DIM)){clearGhosts(r);continue;}
    for(const g of r.ents.values()){
      const ox=g.x,oz=g.z;
      g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;g.z+=(g.tz-g.z)*k;g.yaw+=angDiff(g.tyaw,g.yaw)*k;g.age+=dt;
      const sp=dt>0?Math.min(6,Math.hypot(g.x-ox,g.z-oz)/dt):0;
      g.phase+=sp*dt*5;
      const amp=sp>0.15?0.55:0;
      g.legs.forEach((l,i)=>{l.rotation.x+=(Math.sin(g.phase+(i%2)*Math.PI)*amp-l.rotation.x)*Math.min(1,dt*10);});
      if(g.spin)g.group.children[0].rotation.x=g.age*5;
      if(g.sway)ghastLook(g,g.age,g.fl&2);
      if(isBlob(g.kind))g.body.scale.y=(MAGSIZE[g.ex&3]||1)*(1+Math.max(-0.3,Math.min(0.3,(g.ty-g.y)*0.25)));
      if(g.flap)g.flap(g.age,sp);if(g.oars)boatLook(g,dt,!!(g.ex&2),!!(g.ex&4));
      if(g.rods){g.rods[0].rotation.y+=dt*2.2;g.rods[1].rotation.y-=dt*1.7;}
      if(g.tnt)g.box.material=((g.age*8)|0)%2?flashMat:entMat;
      if(g.fire){
        g.group.rotation.x+=dt*6;
        if(g.x>P.x-0.6&&g.x<P.x+0.6&&g.y>P.y-0.2&&g.y<P.y+PH+0.3&&g.z>P.z-0.6&&g.z<P.z+0.6){if((g.lev||!fxL(6))&&damagePlayer(g.lev?4:3,g.x-(g.tx-g.x),g.z-(g.tz-g.z))&&g.lev&&!dead)P.lev=3.5;}
      }
      g.group.scale.setScalar(g.base*((g.fl&2)&&g.mob&&!g.sway?1+0.17*(0.5+0.5*Math.sin(g.age*24)):1));
      g.group.position.set(g.x,g.y,g.z);
      if(g.spear){g.group.children[0].rotation.set(-g.fl,g.yaw,0);g.group.rotation.y=0;}else if(!g.fire)g.group.rotation.y=g.yaw;
      if(g.arrow)g.group.children[0].rotation.x=-g.fl;
      if(g.tilt)g.group.rotation.x=g.fl;
      if(g.line)bobLine(g.line,r.x-Math.cos(r.yaw)*-0.35-Math.sin(r.yaw)*0.6-g.x,r.y+1.5-g.y,r.z-Math.sin(r.yaw)*0.35-Math.cos(r.yaw)*0.6-g.z);
      if(g.kind==='dolphin')dolSplash(g,dt);
      if(SEAKIND.has(g.kind)){seaLook(g,g.age);if(g.bend)g.group.rotation.x+=(Math.atan2((g.ty-g.y)*9,Math.max(1,sp))*0.7-g.group.rotation.x)*Math.min(1,dt*4);}
      if(g.item){
        g.group.rotation.y=g.age*1.8;
        if(g.fl===1&&survival&&!dead&&room(g.item)>0&&t-(g.asked||0)>1500&&Math.hypot(P.x-g.x,P.y+0.5-g.y,P.z-g.z)<1.4){g.asked=t;NET.event({t:'take',to:g.owner,i:g.n});} // ask its owner for it
      }
    }
  }
}
const ghostMobs=()=>{const a=[];for(const r of REM.values())if(r.dim===DIM)for(const g of r.ents.values())if(g.mob)a.push(g);return a;};
const visiblePlayers=()=>[...REM.values()].filter(r=>r.dim===DIM&&r.active&&!r.dead);
const EXTRAS=new Set(['hghast','breeze','warden','pillager','vindic','evoker','ravager','guardian','wither','villager','golem','fish','tuna','grouper','swordf','shark','dolphin','turtle','squid','shulker','bee','cat','parrot']); // do not count towards the crowd
const mobCrowd=()=>MOBS.filter(m=>!m.keep&&!EXTRAS.has(m.kind)).length+ghostMobs().filter(g=>!EXTRAS.has(g.kind)&&!isPet(g)&&near(g.x,g.z,70)).length;
function hitRemote(e,a,fx,npc){ // npc: a mob did it, no player
  if(e.isPlayer){NET.event({t:'hurt',to:e.id,a,x:fx?fx.x:P.x,z:fx?fx.z:P.z,by:1});flashMob(e.group);}
  else{NET.event({t:'hit',to:e.owner,i:e.n,a,x:fx?fx.x:P.x,z:fx?fx.z:P.z,k:fx?fx.k:0,f:fx?fx.f:0,q:npc?1:0});flashMob(e.group);mobVoice(e.kind,0.4,true,1,e);}
}

// ---- the dragon: the End player with the lowest id runs the fight, the others mirror it ----
function endLeader(){
  let id=dragonDead?'':MYID; // those who beat it before only watch
  for(const r of REM.values())if(r.dim===2&&r.active&&!r.won&&(!id||r.id<id))id=r.id;
  return id;
}
function onDragon(id,d){
  if(DIM!==2||id!==endLeader()||!fin(d.x,d.y,d.z,d.w,d.h,d.t,d.a)||!Number.isInteger(d.c))return;
  if(!['circle','descend','perch','dying'].includes(d.p))return;
  if(!DRAGON){if(performance.now()<dragonGone)return;if(!CRYSTALS.length)spawnCrystals();spawnDragon();}
  const D=DRAGON;
  D.net={x:d.x,y:d.y,z:d.z,yaw:d.w};
  if(d.h<D.hp)flashMob(D.group);
  D.hp=Math.max(0,Math.min(D.max,d.h));D.phase=d.p;D.t=d.t;D.ang=d.a;updateBossbar();
  for(const c of [...CRYSTALS])if(!(d.c>>c.i&1))destroyCrystal(c,true);
}
let dragonGone=0;
function mirrorDragon(D,dt){
  const n=D.net,k=1-Math.exp(-8*dt);
  if(!n)return;
  D.x+=(n.x-D.x)*k;D.y+=(n.y-D.y)*k;D.z+=(n.z-D.z)*k;D.yaw+=angDiff(n.yaw,D.yaw)*k;
}

// ---- sending ----
let posLast='',posSent=0,entAt=0,entMany=false,netRan=0;const MV={x:0,y:0,z:0,ox:0,oy:0,oz:0}; // MV: how fast I really move
const VER=19;let verTold=false; // goes up with every round that adds blocks or items
function tellNew(){if(verTold)return;verTold=true;toast('There is a newer Blockcraft. Reload the page to get it');chatLine(null,'There is a newer Blockcraft. Please reload the page');}
window.addEventListener('newversion',e=>{ // from index.html: the new version is already on this computer
  let k='blockcraft.new',had;try{had=sessionStorage.getItem(k);sessionStorage.setItem(k,e.detail);}catch(x){}
  if(!started&&had!==e.detail)location.reload();else tellNew();
});
function netSendPos(force){
  if(!NET||!started)return;
  const q=v=>Math.round(v*100)/100,act=(playing||invOpen)&&!document.hidden;
  const m={n:myName,u:VER,d:DIM,x:q(P.x),y:q(P.y),z:q(P.z),w:q(yaw),p:q(pitch),s:swingN%100,b:heldT(),r:armorLook(),c:myLook,
    f:(act?1:0)|(dead||spec?2:0)|(riding||mount||pass||modHook('seated')?4:0)|(P.onGround?8:0)|(P.glide?16:0)|(dragonDead?32:0)|(shieldUp()?64:0)|(survival?128:0)|(P.swim?256:0)|(inWater&&FRESH()?512:0)};
  const ra=document.hidden?null:raidNow();if(ra)m.a=ra;if(FLAG)m.k=[FLAG.x,FLAG.z];if(ui&&ui.x!==undefined)m.o=[ui.x,ui.y,ui.z];
  if(riding&&!riding.cart&&riding.nid)m.v=[MYID,riding.nid,0];else if(pass&&pass.boat)m.v=[pass.o,pass.n,1];
  if(NET.lag)m.l=Math.round(NET.lag);
  {const fall=!P.onGround&&!P.fly&&!P.swim&&!P.glide&&!inWater,g=[MV.x,fall?MV.y*0.4:P.onGround?0:MV.y,MV.z].map(v=>Math.round(v*10)/10);if(!m.v&&Math.hypot(...g)>0.15)m.g=g;} // the others draw me where I am by now; a jump soon turns round
  modHook('send',m);
  const s=JSON.stringify(m),t=performance.now();
  if(!force&&s===posLast&&t-posSent<2000)return;
  posLast=s;posSent=t;NET.player(m);
}
let entsShown=false;
function netSendEnts(){
  const seen=[...REM.values()].some(r=>r.dim===DIM&&near(r.x,r.z,150));
  if(!seen&&!entsShown)return;
  entsShown=seen;
  const l=[],q=v=>Math.round(v*100)/100;
  const add=(o,kind,x,y,z,w,fl,ex)=>{if(l.length<60){const e=[o.nid||(o.nid=++netEntId),kind,q(x),q(y),q(z),q(w),fl];if(ex)e.push(ex);l.push(e);}};
  if(seen){
    const boat=k=>add(k,'kayak',k.x,k.y,k.z,k.yaw,0,(k.rider?1:0)|k.oar);if(riding&&!riding.cart&&riding.dim===DIM)boat(riding); // first: somebody may sit in it
    const drops=l=>{for(const d of l)add(d,'i'+d.t,d.x,d.y,d.z,0,d.pkT<=0?1:0);};
    const here=DROPS.filter(d=>d.dim===DIM);
    drops(here.slice(0,20)); // a big herd must not hide what lies on the ground
    for(const m of [...MOBS.filter(m=>!SEAKIND.has(m.kind)),...MOBS.filter(m=>SEAKIND.has(m.kind))])if(!m.dead)add(m,m.kind,m.x,m.y,m.z,m.yaw,(m.baby?1:0)|(m.fuseOn?2:0),m.ex);
    for(const e of TNTS)add(e,'b'+TNT,e.x,e.y,e.z,0,0);
    for(const f of PROJ)if(f.arrow)add(f,f.sg?'spear':f.tri?'tri':'arrow',f.x,f.y,f.z,f.yaw,q(f.pit));else if(f.pearl||f.pot||f.wind)add(f,'i'+(f.wind?WINDC:f.pot?f.k:f.egg?EGG:PEARL),f.x,f.y,f.z,0,0);else add(f,f.orb?'orb':f.skull?'skull':f.ball?'ball':'fire',f.x,f.y,f.z,0,0);
    drops(here.slice(20));
    for(const k of KAYAKS)if(k.dim===DIM&&k!==riding)boat(k);
    for(const c of CARTS)if(c.dim===DIM&&near(c.x,c.z,150))add(c,'cart',c.x,c.y,c.z,c.yaw,q(c.pit),c.rider?1:0);
    if(BOB)add(BOB,'bob',BOB.x,BOB.y,BOB.z,0,0);
    for(const f of FALLERS)add(f,'b'+f.t,f.x,f.y,f.z,0,0);
  }
  const m={d:DIM,l};
  if(DRAGON&&DIM===2&&endLeader()===MYID){
    const D=DRAGON;let c=0;for(const k of CRYSTALS)c|=1<<k.i;
    m.dr={x:q(D.x),y:q(D.y),z:q(D.z),w:q(D.yaw),h:D.hp,p:D.phase,t:q(D.t),a:q(D.ang),c};
  }
  entMany=l.length>25;NET.ents(m);
}
setInterval(()=>{if(performance.now()-posSent>4000)netSendPos(true);},5000); // keeps us listed while the tab is hidden
let hidAt=0;
function wakeUp(){ // back from a locked screen, another app or another network
  if(!NET||document.hidden)return;const t=performance.now();for(const r of REM.values())if(t-r.t>3000)r.t=t; // they did not leave, I was away
  NET.wake();netSendPos(true);
}
document.addEventListener('visibilitychange',()=>{netSendPos(true);if(document.hidden){hidAt=Date.now();savePlayer();if(NET)NET.saveNow();}else if(Date.now()-hidAt>5000)wakeUp();});
window.addEventListener('online',wakeUp);window.addEventListener('pageshow',e=>{if(e.persisted)wakeUp();});
if(navigator.connection&&navigator.connection.addEventListener)navigator.connection.addEventListener('change',()=>{clearTimeout(wakeUp.t);wakeUp.t=setTimeout(wakeUp,800);});
// A phone may take the graphics away from a page that was in the background: load the page again and go on where one stood.
const BACK='blockcraft.back';
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const go=()=>{if(document.hidden){setTimeout(go,500);return;}try{savePlayer();modHook('save');if(NET)NET.bye();if(playing||invOpen)sessionStorage.setItem(BACK,'1');}catch(x){}location.reload();};setTimeout(go,700);});

// ---- receiving ----
const dirty=new Map(); // chunks to re-mesh after remote changes, a few per frame
function markDirty(cx,cz){const c=chunks.get(ckey(cx,cz));if(c&&c.built)dirty.set(ckey(cx,cz),c);}
const silent=t=>(t>=TSPAWN&&t<=TUFB)||isLect(t)||t===SCAF||isBann(t)||isPaint(t)||isStand(t)||(t>=XMAT&&t<PAINT)||(isCop(t)&&t>COPB&&t<COPB+4)||isClus(t)||isBulb(t)||isSens(t)||isShri(t)||t===LROD||t===LROD+1||(t>=CARC&&t<MUSHR)||(t>=BUSH&&t<BUSH+4)||isComp(t)||(isNest(t)&&(t>=BHIVEF||(t>=BNESTF&&t<BHIVE)))||isObs(t)||isCmp(t)||isDays(t)||t===PRAIL+1||t===WART+1||t===SEAG||(t>WHEAT&&t<WHEAT+8)||t===FARM||t===FARMW||t===GRASS||isFurn(t)||(t>=LAMP&&t<PLATE)||(t>=RTORCH&&t<PISTON)||(t>=PHEAD&&t<PHEAD+6); // growing makes no noise
function onEdits(d,cells){
  if(d<3)for(const k of new Set(cells.map(([x,,z])=>ckey(x>>4,z>>4))))evNew(d,...k.split(',').map(Number));
  const wired=[];
  if(d>2){if(invOpen&&(d===DIM+3||(d===3&&ui&&ui.shb)))invChanged();if(d===DIM+3)signT=Math.min(signT,0.05);return;} // contents of chests and furnaces
  if(d===0&&MTILE.size)for(const [x,,z] of cells)for(const s of [1,4]){const q=MTILE.get(s+':'+Math.floor(x/64/s)+','+Math.floor(z/64/s));if(q)q.cnt=-1;} // the map is drawn anew there
  if(d!==DIM){ // not loaded here: forget the generated copy, it is rebuilt with the changes when visited
    for(const [x,,z] of cells)DIMCHUNKS[d].delete(ckey(x>>4,z>>4));
    return;
  }
  const fx=cells.length<=4,away=new Set();
  onBlockSet=null;
  if(!fx&&d===0)for(const k of new Set(cells.map(([x,,z])=>ckey(x>>4,z>>4)))){const c=chunks.get(k),e=c&&NET.chunk(0,c.cx,c.cz);if(e&&noWild(c,e)){c.bv=(c.bv||0)+1;markDirty(c.cx,c.cz);}} // the records came after the land was made
  for(const [x,y,z,T] of cells){
    const t=shown(T),K=ckey(x>>4,z>>4);if(!chunks.has(K)){ // not here yet, but its light and edges reach into what is
      if(!away.has(K)){away.add(K);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const n=chunks.get(ckey((x>>4)+a,(z>>4)+b));if(n){n.lightOk=false;n.lv=(n.lv||0)+1;LIT.add(n);}}}
      continue;}
    const old=getBlock(x,y,z);
    if(old===t)continue;
    const c=setBlockData(x,y,z,t);
    if(!c)continue;
    const lx=x&15,lz=z&15;
    queueFluidAround(x,y,z);
    if(t===PLATE+1||t===SHRI+1||gives(t)||(isButton(t)&&isOn(t)))watch(x,y,z,3+Math.random()*2);
    if(rsReacts(t)||rsReacts(old)||isLever(t)||isButton(t)||isLever(old)||isButton(old)||t===PLATE||t===PLATE+1||t===RBLOCK||old===RBLOCK)wired.push([x,y,z]);
    for(let ax=-1;ax<=1;ax++)for(let az=-1;az<=1;az++)
      if((ax===0||lx===(ax<0?0:15))&&(az===0||lz===(az<0?0:15)))markDirty(c.cx+ax,c.cz+az);
    if(fx&&near(x,z,20)&&Math.abs(y-P.y)<16){
      if(t===AIR&&!isFluid(old)){blockSound(old,'break',[x,y,z]);blockParticles(x,y,z,old);}
      else if(t!==AIR&&!isFluid(t)&&!silent(t))blockSound(t,'place',[x,y,z]);
    }
  }
  onBlockSet=recordBlock;
  if(wired.length&&wired.length<400)rsDoors(wired);
}
function processDirty(){
  const t0=performance.now();
  for(const c of LIT)if(chunks.get(ckey(c.cx,c.cz))===c)markDirty(c.cx,c.cz);
  LIT.clear();
  for(const [k,c] of dirty){
    dirty.delete(k);
    if(c.built&&chunks.get(k)===c){if(POOL.length){again.set(k,c);continue;}buildChunkMesh(c.cx,c.cz);}
    if(performance.now()-t0>14)break;
  }
}
function onEvent(id,m){
  const r=REM.get(id),who=r?r.name:'Player';
  if(m.t==='chat'){if(typeof m.s==='string')chatLine(who,m.s.slice(0,200));return;}
  if(m.t==='died'){chatLine(null,who+' died');return;}
  if(m.t==='boss'){chatLine(null,who+' defeated the Wither');return;}
  if(m.t==='slept'){toast(who+' slept until morning');return;}
  if(m.t==='vehok'){gotVeh(id,m);return;}
  if(!r||r.dim!==DIM||modHook('onEvent',id,m))return;
  if(m.t==='hurt'){if(m.by&&r)setFoe(r);if(fin(m.a,m.x,m.z)&&damagePlayer(Math.max(0,Math.min(16,m.a)),m.x,m.z)&&!dead){if(m.l===1)P.lev=3.5;if(Array.isArray(m.s)&&fin(m.s[0],m.s[1],m.s[2])&&(m.s[0]===9||m.s[0]===FX_WITHER))addFx(m.s[0],Math.min(20,m.s[1]),m.s[2]?1:0);}}
  else if(m.t==='fire'){if(fin(m.x,m.y,m.z)&&near(m.x,m.z,80)){const x=Math.floor(m.x),y=Math.floor(m.y),z=Math.floor(m.z),d=DIM,go=()=>{const b=getBlock(x,y,z);if(DIM===d&&isDisp(b))fireOnce(x,y,z,b,id);};if(isDisp(getBlock(x,y,z))&&!lookedInto(x,y,z)&&range(0,9).some(i=>boxGet({x,y,z},i)))go();else setTimeout(go,600);}}
  else if(m.t==='hop'){const s=m.s;if(fin(m.x,m.y,m.z)&&near(m.x,m.z,80)&&Array.isArray(s)&&s.length===4&&fin(...s)&&carry(s[0])&&s[1]>0&&s[1]<=64){
    const x=Math.floor(m.x),y=Math.floor(m.y),z=Math.floor(m.z),b=getBlock(x,y,z),o=mk(s[0],s[1]|0,Math.max(0,s[2]|0),s[3]&32767),k=isHopper(b)&&!lookedInto(x,y,z)?boxPut({x,y,z},b,o,o.n,true):0;
    if(o.n>k)spawnDrop(x+0.5,y+1.1,z+0.5,o.t,0,0,o.n-k,o.d,0.8,1,o.e);if(k&&invOpen)invChanged();}}
  else if(m.t==='raid'){if(fin(m.x,m.z,m.w)&&DIM===0&&near(m.x,m.z,m.s===1?64:100)&&[0,1,2].includes(m.s)&&!dead)raidSay({x:m.x,z:m.z},m.s,m.w|0,WAVES.length);}
  else if(m.t==='camp'){if(typeof m.k==='string'&&/^-?\d{1,7},-?\d{1,7}$/.test(m.k)&&CAMPT.size<500)CAMPT.set(m.k,performance.now()+12e5);}
  else if(m.t==='fangs'){if(fin(m.x,m.y,m.z,m.a,m.b)&&near(m.x,m.z,80)&&Math.hypot(m.a-m.x,m.b-m.z)<40&&Math.abs(m.y)<1000)fangsAt(m.x,m.y,m.z,m.a,m.b);}
  else if(m.t==='totem'){if(fin(m.x,m.y,m.z)&&near(m.x,m.z,90)&&Math.abs(m.y)<1000)totemFx(m.x,m.y,m.z);}
  else if(m.t==='zap'){if(fin(m.x,m.z)&&DIM===0&&stormNow()&&near(m.x,m.z,160)&&BOLTS.length<6)strikeAt(Math.floor(m.x),Math.floor(m.z));}
  else if(m.t==='note'){if(Array.isArray(m.l))for(const q of m.l.slice(0,40))if(Array.isArray(q)&&fin(...q)&&q.length===6&&near(q[0],q[2],64)&&Math.abs(q[1])<1000&&q[3]>=0&&q[3]<25&&q[5]>=0&&q[5]<2000)sounds(q[0],q[1],q[2],q[3],q[4],q[5]/1000);}
  else if(m.t==='dolph'){if(m.s===1){if(near(r?r.x:P.x,r?r.z:P.z,200))goalDone('dolphin');}else if(r&&Number.isInteger(m.i)){const o=MOBS.find(o=>o.nid===m.i);if(o&&isDol(o)&&!o.dead&&Math.hypot(o.x-r.x,o.z-r.z)<14)feedDolphin(o,id);}}
  else if(m.t==='splash'){if(fin(m.x,m.y,m.z)&&POTIONS[m.k]&&near(m.x,m.z,90)&&Math.abs(m.y)<1000)splashAt(m.x,m.y,m.z,m.k,m.e&7,{id,x:m.x,z:m.z});}
  else if(m.t==='ball'){const q=m.q;if(Array.isArray(q)&&(q.length===6||q.length===7)&&fin(...q)&&near(q[0],q[2],60)&&Math.abs(q[1])<1000&&PROJ.filter(p=>p.ball).length<8)shootBall(...q);}
  else if(m.t==='shark'){SND.tone({f:62,dur:0.5,vol:0.26,type:'triangle'});SND.tone({f:66,dur:0.7,vol:0.26,type:'triangle',at:0.55});}
  else if(m.t==='hit'){
    const mob=MOBS.find(o=>o.nid===m.i);
    if(mob&&fin(m.a,m.x,m.z)&&m.q===1)damageMob(mob,Math.max(0,Math.min(20,m.a)),false,null,{x:m.x,z:m.z,k:0,f:0});
    else if(mob&&fin(m.a,m.x,m.z))damageMob(mob,Math.max(0,Math.min(80,m.a)),true,{id,x:m.x,z:m.z},{x:m.x,z:m.z,k:fin(m.k)?Math.max(0,Math.min(2,m.k)):0,f:fin(m.f)?Math.max(0,Math.min(8,m.f)):0});
  }else if(m.t==='loot'){if(MOBKINDS.has(m.k)&&fin(m.x,m.y,m.z)&&near(m.x,m.z,200)&&Math.abs(m.y)<1000)mobLoot(m.k,m.x,m.y,m.z,true,m.e|0,!!m.b);}
  else if(m.t==='guard'){if(typeof m.k==='string'&&m.k.length<40&&SHDEAD.size<3000)SHDEAD.add(m.k);}
  else if(m.t==='veh')giveVeh(r,m.i);
  else if(m.t==='fw'){if(fin(m.x,m.y,m.z,m.c)&&near(m.x,m.z,150)&&Math.abs(m.y)<1000)firework(m.x,m.y,m.z,m.c);}
  else if(m.t==='adopt')giveMob(id,m.i);
  else if(m.t==='gold'){const o=MOBS.find(o=>o.nid===m.i);if(!o||o.kind!=='piglin'||!giveGold(o))NET.event({t:'got',to:id,k:GOLDI,q:1,d:0});} // it did not want it: back to the giver
  else if(m.t==='oink'){if(DIM===1&&fin(m.x,m.z)&&near(m.x,m.z,100))angerPigs(m.x,m.z,'piglin',16);}
  else if(m.t==='shriek'){const x=Math.floor(m.x),y=Math.floor(m.y),z=Math.floor(m.z),t=performance.now();if(fin(m.x,m.y,m.z)&&r&&DIM===r.dim&&near(x,z,60)&&Math.hypot(r.x-x,r.z-z)<50&&isShri(getBlock(x,y,z))&&t-(r.shr||-9e9)>600){r.shr=t;shrieked(x,y,z);}}
  else if(m.t==='sonic'){const q=m.q;if(Array.isArray(q)&&q.length===6&&fin(...q)&&near(q[0],q[2],60)&&RINGS.length<120)sonicBoom(...q);}
  else if(m.t==='named'){const r=REM.get(id);if(r&&Array.isArray(m.l))for(const q of m.l.slice(0,12))if(Array.isArray(q)){const e=r.ents.get(q[0]);if(e&&e.mob&&typeof q[1]==='string'){if(q[1]||e.nm)nameMob(e,cleanName(q[1]));const p=q[2];e.rope=typeof p==='string'&&p.length<17?p:Array.isArray(p)&&p.length===3&&fin(...p)&&Math.hypot(p[0]-e.x,p[2]-e.z)<30?p:0;}}}
  else if(m.t==='gust'){if(fin(m.x,m.y,m.z)&&near(m.x,m.z,60)&&Math.abs(m.y)<1000)gust(m.x,m.y,m.z);}
  else if(m.t==='wind'){const q=m.q;if(Array.isArray(q)&&q.length===6&&fin(...q)&&near(q[0],q[2],60)&&Math.abs(q[1])<1000&&PROJ.filter(p=>p.wind).length<12)shootWind(...q,false);}
  else if(m.t==='tkey'){const d=fin(m.x,m.y,m.z)&&inTrial(P.x,P.y,P.z);if(d&&survival&&d.sp.some(s=>s.x===m.x&&s.y===m.y&&s.z===m.z)&&near(m.x,m.z,30)){giveOrDrop(TKEY,1,0,0);pickSound();toast('You won a trial key');}}
  else if(m.t==='vibe'){if(fin(m.x,m.y,m.z))for(const o of MOBS)if(o.kind==='warden'&&!o.dead&&Math.hypot(o.x-m.x,o.y-m.y,o.z-m.z)<20)wardenHears(o,id,m.x,m.y,m.z);}
  else if(m.t==='bees'){if(fin(m.x,m.y,m.z)&&near(m.x,m.z,60))angerBees(m.x,m.y,m.z);}
  else if(m.t==='mob')takeMob(m.r);
  else if(m.t==='mine'){wantMob=0;toast('This one belongs to '+who);}
  else if(m.t==='boom'){if(fin(m.x,m.y,m.z,m.r)&&near(m.x,m.z,90))blast(m.x,m.y,m.z,Math.max(1,Math.min(5,m.r)));}
  else if(m.t==='take'){ // someone walked over a thing that lies here
    const i=DROPS.findIndex(o=>o.nid===m.i&&o.dim===DIM);
    if(i>=0&&DROPS[i].pkT<=0&&knows(id,DROPS[i].t)){const o=DROPS[i];NET.event({t:'got',to:id,k:o.t,q:o.n,d:o.d,e:o.e|0});killDrop(i);}
  }else if(m.t==='got'){if(carry(m.k)&&m.q>0&&m.q<=64&&fin(m.d)){const w=wideFix({t:m.k,d:m.d|0});giveOrDrop(w.t,m.q|0,Math.max(0,w.d),m.e&32767);pickSound();}}
  else if(m.t==='dhit'){if(endLeader()===MYID)damageDragon(fin(m.a)?Math.max(1,Math.min(80,m.a)):3);}
  else if(m.t==='crystal'){const c=CRYSTALS.find(o=>o.i===m.i);if(c)destroyCrystal(c,true);}
  else if(m.t==='dwin'&&DIM===2&&DRAGON){dragonGone=performance.now()+6000;clearDragon();if(!dragonDead){dragonDead=true;showWin();}}
}

// ---- shared clock and weather: worked out from real time, so they need no traffic ----
const DAY=1200,EPOCH=1797926400;
const worldDays=()=>0.3+(Date.now()/1000-EPOCH+timeOff)/DAY;
function setTday(v){
  if(held!==null){held=tday=v;if(NET)NET.setMeta('sun',v);return;}
  timeOff+=(((v-worldDays())%1+1)%1)*DAY; // always moves forward
  tday=((worldDays()%1)+1)%1;
  if(NET)NET.setMeta('time',timeOff);
}
const rainNow=()=>skySet?skySet>1:hash2(Math.floor(Date.now()/150000),4711)<0.22;

// ---- chat, player list, name ----
const chatEl=$('chat');
function chatLine(who,txt){
  const d=document.createElement('div');
  if(who){const b=document.createElement('b');b.textContent=who+': ';d.appendChild(b);}else d.className='sys';
  d.appendChild(document.createTextNode(txt));
  chatEl.appendChild(d);
  while(chatEl.children.length>8)chatEl.firstChild.remove();
  setTimeout(()=>d.remove(),14000);
}
function sendChat(s){
  s=s.trim().slice(0,200);
  if(!s)return;
  if(s[0]==='/'){execCmd(s);return;}
  chatLine(myName,s);
  if(NET)NET.event({t:'chat',s});
}
function updateNetHud(){
  const up=NET&&NET.up,el=$('players');
  el.textContent='';
  const head=document.createElement('div');
  head.className=up?'on':'off';
  PX.text(head,up?PX.c.dot+' '+(REM.size+(started?1:0))+' online'+(NET.spare?' (slow line)':''):PX.c.ring+' connecting...');
  el.appendChild(head);
  if(up&&NET&&!NET.saving){const d=document.createElement('div');d.className='off';d.textContent='world storage offline: builds kept on this device';el.appendChild(d);}
  for(const r of [...REM.values()].slice(0,12)){
    const d=document.createElement('div');
    d.textContent=r.name+(r.active?'':' (away)')+(r.dim!==DIM?' \u2022 '+DIMNAME[r.dim]:'');
    el.appendChild(d);
  }
}
function readName(){ // kept on this device with every letter, so that nobody has to type it twice
  const n=cleanName(nameIn.value);named=!!n;if(!n||n===myName)return;
  myName=n;document.body.classList.remove('ask');keep('name',n);
}
if(nameIn.value)readName(); // typed while the game was loading, or from last time
nameIn.addEventListener('input',readName);
let typeT=0;nameIn.addEventListener('focus',()=>{clearTimeout(typeT);if(isTouch)document.body.classList.add('typing');});
nameIn.addEventListener('blur',()=>{typeT=setTimeout(()=>document.body.classList.remove('typing'),350); // not at once, or the button moves away under the finger
  if(!named&&started){nameIn.value=myName;named=true;}if(booted)netSendPos(true);});
for(const k of ['keydown','keyup'])nameIn.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.code==='Enter'&&!e.isComposing){e.preventDefault();goPlay();}});
// ---- choosing how you look ----
const lookEl=$('lookP');let lookView=null,lookR=null; // a small renderer of its own, made when the panel opens for the first time
function openLook(){
  if(lookView)return;
  const rd=lookR=lookR||new THREE.WebGLRenderer({canvas:$('lookCv'),alpha:true,antialias:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,180/300,0.1,20);
  rd.setPixelRatio(Math.min(2,window.devicePixelRatio||1));rd.setSize(180,300,false);cam.position.set(0,1.25,-4.6);cam.lookAt(0,0.98,0);
  lookView={rd,sc,cam,r:null,a:0.5,on:true,code:''};lookEl.style.display='flex';lookRows();
  const tick=()=>{
    const v=lookView;if(!v||!v.on)return;requestAnimationFrame(tick);
    if(v.code!==myLook){if(v.r){v.sc.remove(v.r.group);dropTree(v.r.group);}v.r={phase:v.r?v.r.phase:0,swing:0,x:0,y:0,z:0,yaw:0,pitch:0,...buildAvatar(myLook)};v.sc.add(v.r.group);v.code=myLook;}
    if(!v.drag)v.a+=0.008;v.r.yaw=v.a;poseAvatar(v.r,1.6,1/60);
    const was=mobMat.color.r;mobMat.color.setScalar(1);v.rd.render(v.sc,v.cam);mobMat.color.setScalar(was); // as in daylight, whatever time it is in the world
  };
  tick();
}
function closeLook(){
  const v=lookView;if(!v)return;lookView=null;v.on=false;lookEl.style.display='none';if(v.r)dropTree(v.r.group);
}
function lookRows(){
  const box=$('lookRows');box.textContent='';
  LOOKS.forEach(([name,l],i)=>{
    const row=document.createElement('div'),lab=document.createElement('div'),ch=document.createElement('div');row.className='lrow';lab.textContent=name;ch.className='lch';row.append(lab,ch);
    l.forEach((v,k)=>{const b=document.createElement('button');b.type='button';b.className=(typeof v==='number'?'sw':'tx')+(digit(myLook,i)===k?' on':'');
      if(typeof v==='number')b.style.background='#'+v.toString(16).padStart(6,'0');else b.textContent=v;
      b.setAttribute('aria-label',name+' '+(typeof v==='number'?k+1:v));b.addEventListener('click',()=>wear(myLook.slice(0,i)+k.toString(36)+myLook.slice(i+1)));ch.appendChild(b);});
    box.appendChild(row);
  });
}
function wear(c){setLook(c);lookRows();if(ME)reskin(ME,c);if(flagMesh)flagMesh.material.color.setHex(lookVal(c,3));updateHandMesh();netSendPos(true);}
$('lookBtn').addEventListener('click',e=>{e.stopPropagation();openLook();});
$('lookOk').addEventListener('click',closeLook);
$('lookRnd').addEventListener('click',()=>wear(LOOKS.map(([,l],i)=>(Math.random()*(i===0?6:l.length)|0).toString(36)).join('')));
lookEl.addEventListener('pointerdown',e=>{if(e.target.id==='lookCv'&&lookView)lookView.drag=true;});
window.addEventListener('pointermove',e=>{if(lookView&&lookView.drag)lookView.a+=e.movementX*0.012;});
window.addEventListener('pointerup',()=>{if(lookView)lookView.drag=false;});

// ---- your own place, items and health are remembered on this device ----
function savePlayer(){
  if(!NET||!started)return;
  const dry=mount&&mount.kind==='strider'&&mount.dry;
  const at=dead?{...spawnPt,d:0}:dry?{x:dry[0],y:dry[1],z:dry[2],d:DIM}:{x:P.x,y:P.y+(riding?0.9:0),z:P.z,d:DIM};
  try{localStorage.setItem(SAVEKEY,JSON.stringify({x:at.x,y:at.y,z:at.z,d:at.d,yaw,pitch,survival,spec,hp:dead?20:hp,air,food,sat,exh,
    slots:INVS,armor:ARMOR,ender:ENDER,fx:dead?[]:Object.keys(FX).map(k=>[+k,Math.round(FX[k].t),FX[k].l]),extra:[CUR,...GRID,...MOBS.filter(m=>m.rope===1&&!m.dead).map(()=>({t:LEADI,n:1,d:0}))].filter(s=>s),goals,spawnPt,sel,deaths,soft:pass||(mount&&mount.kind==='hghast')||P.wind===-1e9?1:0,died:lastDeath,fly:P.fly,dragon:dragonDead,flag:FLAG,veh:[...VEHWAIT,...VEHLATER,...[...KAYAKS,...CARTS].map(v=>[v.cart?1:0,v.x,v.y,v.z,v.yaw,v.dim])].slice(0,300),lvl,xpP,enchSeed,pets:[...KEPT,...MOBS.filter(m=>m.keep&&!m.dead).map(m=>m===mount&&dry?{...mobRec(m),x:dry[0],y:dry[1],z:dry[2]}:mobRec(m))].sort((a,b)=>(FEEDTAME(b)?1:0)-(FEEDTAME(a)?1:0)).slice(0,300)}));}catch(e){}
}
let VEHWAIT=[];
function loadVehicles(){ // boats and carts left behind last time
  for(const [c,x,y,z,w,k] of VEHWAIT){if(![0,1,2].includes(k))continue;if(k===DIM)c?spawnCart(x,y,z,w):spawnKayak(x,y,z,w);else VEHLATER.push([c,x,y,z,w,k]);}VEHWAIT=[];
}
const VEHLATER=[]; // in another dimension
function vehArrive(){for(let i=VEHLATER.length-1;i>=0;i--)if(VEHLATER[i][5]===DIM){const [c,x,y,z,w]=VEHLATER.splice(i,1)[0];c?spawnCart(x,y,z,w):spawnKayak(x,y,z,w);}}
function loadPlayer(){
  let s;try{s=JSON.parse(localStorage.getItem(SAVEKEY));}catch(e){}
  if(!s||!fin(s.x,s.y,s.z,s.hp))return false;
  if(s.spawnPt&&fin(s.spawnPt.x,s.spawnPt.y,s.spawnPt.z))spawnPt=s.spawnPt;
  survival=!!s.survival;spec=!!s.spec;
  const ok=q=>{const o=wideFix(q);return o&&TILES[o.t]&&o.n>0?mk(o.t|0,Math.min(maxStack(o.t),o.n|0),Math.max(0,o.d|0),enchSet(o.t)||o.t===SHBOX?o.e&32767:isPot(o.t)?o.e&7:0):null;};
  if(Array.isArray(s.slots)){
    INVS.forEach((l,j)=>{for(let i=0;i<36;i++)l[i]=ok((s.slots[j]||[])[i]);});
    for(let i=0;i<5;i++){const o=ok((s.armor||[])[i]);ARMOR[i]=o&&ARMR[o.t]&&ARMR[o.t].p===i?o:null;}
    goals=Object.assign({},s.goals);
  }else{ // saved by the first version: counts per block
    if(Array.isArray(s.palette))s.palette.slice(0,9).forEach((t,i)=>{if(TILES[t])INVS[0][i]=mk(t);});
    const old={...s.inv,[ROD]:s.rods,[PEARL]:s.pearls,[EYEI]:s.eyes};
    for(const k in old)if(TILES[k]&&old[k]>0)give(+k,Math.min(640,old[k]|0),0,INVS[1]);
  }
  for(let i=0;i<27;i++)ENDER[i]=ok((Array.isArray(s.ender)?s.ender:[])[i]);
  SL=INVS[survival?1:0];
  for(const o of s.extra||[]){const q=ok(o);if(q)give(q.t,q.n,q.d,SL,q.e);}
  food=fin(s.food)?Math.max(0,Math.min(20,s.food)):20;sat=fin(s.sat)?Math.max(0,Math.min(20,s.sat)):5;exh=fin(s.exh)?Math.max(0,Math.min(4,s.exh)):0;
  sel=s.sel>=0&&s.sel<9?s.sel|0:0;
  lvl=Math.max(0,Math.min(9999,s.lvl|0));xpP=Math.max(0,Math.min(xpNeed(lvl)-1,s.xpP|0));if(fin(s.enchSeed))enchSeed=s.enchSeed|0;
  for(const r of Array.isArray(s.pets)?s.pets:[])if(r&&(FEED[r.k]||r.k==='wither'||KEEPS.has(r.k))&&fin(r.x,r.y,r.z,r.d))KEPT.push(r);
  deaths=s.deaths|0;if(s.died&&fin(s.died.x,s.died.y,s.died.z))lastDeath={x:s.died.x,y:s.died.y,z:s.died.z,d:s.died.d|0};
  for(const q of Array.isArray(s.fx)?s.fx:[])if(Array.isArray(q)&&fin(q[0],q[1])&&q[0]>2&&q[0]<=FX_MAX&&q[1]>0)FX[q[0]|0]={t:Math.min(1200,q[1]),l:q[2]?1:0};
  hp=Math.max(1,Math.min(20,s.hp|0));air=Math.max(0,Math.min(12,s.air|0));
  dragonDead=!!s.dragon;if(s.flag&&fin(s.flag.x,s.flag.z))FLAG={x:s.flag.x,z:s.flag.z};
  VEHWAIT=Array.isArray(s.veh)?s.veh.filter(v=>Array.isArray(v)&&fin(...v)).slice(0,300):[];
  if(s.d===2&&dragonDead){DIM=2;chunks=DIMCHUNKS[2];_lc=null;}
  else if(s.d===2){for(const r of KEPT)if(r.d===2&&(r.k==='wolf'||r.k==='cat'||r.k==='parrot')&&(r.e&3)===1)r.f=1;P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;return true;} // the End fight restarts from the overworld
  if(s.d===1){DIM=1;chunks=DIMCHUNKS[1];_lc=null;}
  P.x=s.x;P.y=s.y;P.z=s.z;if(s.soft)P.wind=-1e9;P.fly=!survival&&!!s.fly;yaw=+s.yaw||0;pitch=+s.pitch||0;
  for(let i=0;i<WH&&!spec&&(isSolid(getBlock(Math.floor(P.x),Math.floor(P.y+0.1),Math.floor(P.z)))||
      isSolid(getBlock(Math.floor(P.x),Math.floor(P.y+1.1),Math.floor(P.z))));i++)P.y=Math.floor(P.y)+1.02;
  return true;
}
setInterval(()=>{savePlayer();modHook('save');},5000);
window.addEventListener('pagehide',()=>{savePlayer();modHook('save');if(NET)NET.bye();});

function recordBlock(x,y,z,t){if(NET){NET.edit(DIM,x,y,z,t);evNew(DIM,x>>4,z>>4);}}
onChunkGen=c=>{c.ev=evTok(DIM,c.cx,c.cz);const e=NET&&NET.chunk(DIM,c.cx,c.cz);if(e)applyEdits(c,e,DIM);};
async function startNet(){
  NET=await BlockNet.createNet({root:WORLD,id:MYID,live:LIVE,stores:STORES,fresh:netFresh,okBlock:(t,d)=>t<32768&&(d>2||!isItem(t)), // also numbers unknown here, or an old tab would wipe the blocks of a newer one
    
    onEdits:(d,c)=>{if(booted)onEdits(d,c);},onPlayer:(id,m)=>{if(booted)onPlayer(id,m);},
    onLeave:id=>{const r=REM.get(id);if(r)r.bye=performance.now()+2500;}, // unless they are heard from again
    onEnts:(id,m)=>{if(booted)onEnts(id,m);},onEvent:(id,m)=>{if(booted)onEvent(id,m);},
    onMeta:(k,v)=>{if(k==='time'&&fin(v))timeOff=v;else if(k==='calm')setCalm(v===1);else if(k==='sky'){if(SKIES[v])skySet=v;}else if(k==='sun'){if(held!==null&&fin(v)&&v>=0&&v<1)held=v;}else if(k.startsWith('mod.'))modMeta(k.slice(4),v);},
    onStatus:()=>{if(booted)updateNetHud();}});
}
let booted=false,netHudT=0;
function netFresh(){ // net.js is about to send: what is true right now
  const t=performance.now();if(!booted||t-netRan>500)return;
  netSendPos();if(!entMany||t-entAt>=180){entAt=t;netSendEnts();}
}
function updateNet(dt){
  updatePlayers(dt);updateGhosts(dt);processDirty();
  netRan=performance.now();
  if(dt>0){const k=Math.min(1,dt*20),far=Math.hypot(P.x-MV.ox,P.y-MV.oy,P.z-MV.oz)>Math.max(1,60*dt);for(const a of ['x','y','z']){MV[a]=far?0:MV[a]+((P[a]-MV['o'+a])/dt-MV[a])*k;MV['o'+a]=P[a];}}
  netHudT+=dt;if(netHudT>=0.5){netHudT=0;updateNetHud();}
}

// ---- mods: extras for the whole world, each in a file of its own that put itself into window.BLOCKMODS ----
// Whoever switches one on does it for everybody (kept with the world, like the clock). A mod gets G to work with and gives back
// {id,name,about,commands,enable,disable,mayStop} and any of the functions that are called here and there with modHook.
const MODG={port:PORT,settled:()=>!!NET&&NET.stores.some(s=>s.ready), // settled: what the world keeps has arrived
  atlas:tex,texOf,uvOf:(t,u,v)=>[(t&7)*0.125+UVPAD+u*(0.125-2*UVPAD),1-((t>>3)+1)*ROWV+UVPADV+v*(ROWV-2*UVPADV)], // the pictures of the blocks
  B:{DSTI,SPLANK,BPLANK,SPRUCELOG,LAMP,COPB,SHELF,WOOLR,WOOLB,WOOLK,WOOLO,WOOLY,FURN,CRAFT,CHEST,HAY,MELON,LADDER,COBBLE},
  P,SND,SEA,WORLD,MYID,REM,scene,camera,getBlock,built:(x,z)=>chunks.has(ckey(x>>4,z>>4)),isSolid,heightAt,topAt,roughHeight:baseHeightAt,toast,toward,touch:isTouch,
  get NET(){return NET;},get DIM(){return DIM;},get dead(){return dead;},get playing(){return playing;},get keys(){return keys;},get third(){return third;},get yaw(){return yaw;},get pitch(){return pitch;},get joyX(){return joyX;},get joyY(){return joyY;},
  get survival(){return survival;},get spec(){return spec;},get food(){return food;},get sprint(){return sprintLatch;},get name(){return myName;},get viewR(){return RD*16;},get light(){return AMB.value;},
  get busy(){return invOpen||mapOpen||cmdOpen;},get active(){return (playing||invOpen)&&!document.hidden;},get seated(){return !!(riding||mount||pass);},
  getOut(){if(riding)dismountKayak();if(mount)dismount();pass=null;},turn(a){yaw+=a;},setYaw(a,b){yaw=a;pitch=b;},boats:()=>KAYAKS,
  get box(){return ui&&ui.sub!==undefined?[ui.x,ui.y,ui.z]:null;},sound:{creak:creakSound,splash:splashSound,bubbles:bubbleSound},lidSound:(o,v)=>lidSound(CHEST,o,P.x+1/v,P.y,P.z),
  hulls(l){HULLS.value.forEach((v,i)=>{const q=l[i];if(q){v.set(q[0],q[1],q[2],1);HULLT.value[i].set(Math.cos(q[3]),Math.sin(q[3]));}else v.w=0;});},
  plant:(x,y,z)=>{const t=getBlock(x,y,z);return t!==WATER&&isWet(t);},sleep:()=>trySleep(null),get dayOnly(){return held!==null&&Math.sin(held*Math.PI*2)>0;},
  get myH(){return P.h;},get myEye(){return P.eye;},swim(on){if(on){P.swim=true;P.h=SWH;P.eye=SWE;P.swimT=0.5;}else standNow();},camAt(){if(!third)camera.position.set(P.x,P.y+P.eye-(P.low||0),P.z);},fov(v,dt){curFov+=(v-curFov)*Math.min(1,dt*6);setFov();},
  shake(v){shakeT=Math.max(shakeT,v);},shakeNow(dt){return shakeT=Math.max(0,shakeT-dt*1.4);},hurt(d){damagePlayer(d,undefined,undefined,true);},
  calm(dt){rideTick(dt);P.glide=false;P.wind=undefined;P.rip=null;if(air<12&&(drownT-=dt)<=0){drownT=0.4;air=Math.min(12,air+1);}airEl.style.display='none';}, // breathing and healing where nothing else can happen to you
  pose:poseAvatar,sendPos:netSendPos,splash:(x,y,z)=>blockParticles(x,y,z,WATER),rainOff(){rainPts.visible=ripMesh.visible=false;},
  swimmers:(r=40)=>[...MOBS,...ghostMobs()].filter(m=>SEAKIND.has(m.kind)&&near(m.x,m.z,r)),places:seaPlaces,
  TANK,URAN,URANI,uranNear,give,giveOrDrop,useHeld,room,boxGet,boxSet,held:()=>SL[sel],get body(){return ARMOR[1];},wear(s){ARMOR[1]=s;armorChanged();invChanged();},clearHeld(){SL[sel]=null;invChanged();},changed:invChanged,
  openBox(c){openInventory('chest',c);},cooked:t=>SMELT[t]&&FOOD[SMELT[t]]?SMELT[t]:0,takeOne(t){const i=SL[sel]&&SL[sel].t===t?sel:SL.findIndex(q=>q&&q.t===t);if(i<0)return false;if(--SL[i].n<=0)SL[i]=null;invChanged();return true;},
  get holding(){return placeHeld||mineHeld;},get spawnPt(){return spawnPt;},kill(){if(!survival||dead)return;if(invOpen)closeInventory();P.fly=false;iframe=0;damagePlayer(999,undefined,undefined,true);},flash(v){flash=Math.max(flash,v);},
  choke(dt){rideTick(dt);P.glide=false;P.wind=undefined;P.rip=null;if(!survival||fxL(8))return;if((drownT-=dt)<=0){drownT=1;air--;if(air<0){air=0;iframe=0;damagePlayer(2,undefined,undefined,true);SND.noise({f:600,q:0.7,dur:0.3,vol:0.25,type:'lowpass'});}}airRow();}, // no air to breathe
  crater(cx,cy,cz,r){ // like a blast, but the sea fills it at once: nothing has to flow
    const c0=new Set(),bx=Math.floor(cx),by=Math.floor(cy),bz=Math.floor(cz);
    for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){const x=bx+dx,z=bz+dz,wet=topAt(x,z).w>0;for(let dy=-r;dy<=r;dy++){
      const y=by+dy,d2=dx*dx+dy*dy+dz*dz;if(d2>r*r||y<2||y>=WH||(d2>(r-0.9)*(r-0.9)&&Math.random()<0.45))continue;const b=getBlock(x,y,z);
      if(b===AIR||isWaterAny(b)||b===BEDROCK||b===OBSIDIAN||b===DEBRIS||b===NBLK||b===ECHEST||b===REIN||b===URAN||isTsp(b)||b===VAULT)continue;
      if(isSign(b))clearSign(x,y,z);spillBox(x,y,z,b);setBlockData(x,y,z,wet&&y<=SEA?WATER:AIR);for(const a of [-1,1])for(const e of [-1,1])c0.add(((x+a)>>4)+','+((z+e)>>4));}}
    for(const k of c0)rebuildIfBuilt(...k.split(',').map(Number));
    for(let x=bx-r;x<=bx+r;x++)for(let z=bz-r;z<=bz+r;z++)for(let y=Math.max(2,by);y<=Math.min(WH-1,by+r+1);y++)checkFalling(x,y,z);
    for(const m of [...MOBS])if(!m.dead&&Math.hypot(m.x-cx,m.y-cy,m.z-cz)<r*2.2)damageMob(m,999,false);
  }};
const MODS=(window.BLOCKMODS||[]).map(f=>Object.assign(f(MODG),{on:false,by:''})),MODKEY='blockcraft.mods.'+WORLD,modOf=c=>MODS.find(m=>m.on&&Object.hasOwn(m.commands,c));
function modHook(f,...a){for(const m of MODS)if(m.on&&m[f]){const r=m[f](...a);if(r)return r;}return null;}
function modSet(m,on,by){
  if(m.on===on)return;
  if(on){m.on=true;m.by=by;m.enable();}else{m.disable();m.on=false;}
  for(const c of Object.keys(m.commands)){const i=CMD_LIST.indexOf(c);if(on&&i<0)CMD_LIST.push(c);else if(!on&&i>=0)CMD_LIST.splice(i,1);}
  if(modP.style.display==='flex')modRows();
}
const MODSAY={}; // what the world says; it can arrive before the game has started
function modMeta(id,v){
  if(!v||typeof v!=='object')return;MODSAY[id]=v;const m=MODS.find(q=>q.id===id);if(!m||!booted)return;
  const by=cleanName(v.by)||'Somebody',on=!!v.on;if(m.on===on)return;
  modSet(m,on,by);keepMods();chatLine(null,by+' turned the '+m.name+' mod '+(on?'on. '+m.about:'off'));
}
function keepMods(){try{localStorage.setItem(MODKEY,JSON.stringify(MODS.filter(m=>m.on).map(m=>[m.id,m.by])));}catch(e){}}
function loadMods(){ // as it was here last time, until the world says otherwise
  let l=[];try{l=JSON.parse(localStorage.getItem(MODKEY))||[];}catch(e){}
  for(const m of MODS){const v=MODSAY[m.id],o=Array.isArray(l)&&l.find(q=>Array.isArray(q)&&q[0]===m.id);if(v?v.on:o||(m.std&&!window.PLAIN))modSet(m,true,cleanName(v?v.by:o&&o[1])||'the harbour');}
}
function modSwitch(m,on){ // for everybody
  if(m.on===on){toast(m.name+' mod is already '+(on?'on':'off'));return;}
  const no=!on&&m.mayStop&&m.mayStop();if(no){toast(no);return;}
  NET.setMeta('mod.'+m.id,{on:on?1:0,by:myName});modSet(m,on,myName);keepMods();toast(m.name+' mod '+(on?'on for everybody':'off'));chatLine(null,'You turned the '+m.name+' mod '+(on?'on. '+m.about:'off'));
}
function modCommand(p){
  const id=(p[1]||'').toLowerCase(),a=(p[2]||'on').toLowerCase();if(!id){openMods();return;}
  const m=MODS.find(q=>q.id===id||q.name.toLowerCase()===id);if(!m){toast('There is no mod called '+id);return;}
  if(a==='on'||a==='off')modSwitch(m,a==='on');else toast('Usage: /mod '+m.id+' on|off');
}
CMD_SPEC.mod=[MODS.map(m=>m.id),['on','off']];
const modP=document.createElement('div');modP.id='modP';$('settings').after(modP);
function modRows(){
  modP.innerHTML='<div class="panel"><h1 style="font-size:22px">MODS</h1><div class="sub">extras for this world &middot; switching one on is for everybody</div><div id="modList"></div><div class="lbtn" id="modOk">CLOSE</div></div>';
  for(const m of MODS){
    const d=document.createElement('div'),i=document.createElement('div'),t=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span'),k=document.createElement('button');
    d.className='modrow'+(m.on?' on':'');i.className='modicon';i.innerHTML=PX.of(m.icon);b.textContent=m.name;s.textContent=m.about+(m.on&&m.by?' Turned on by '+m.by+'.':'');t.append(b,s);k.type='button';k.className='lbtn';k.textContent=m.on?'ON':'OFF';k.dataset.mod=m.id;k.addEventListener('click',()=>{modSwitch(m,!m.on);modRows();});d.append(i,t,k);$('modList').appendChild(d);
  }
  $('modOk').addEventListener('click',closeMods);
}
function openMods(){modRows();modP.style.display='flex';playing=false;keys={};mineHeld=placeHeld=false;if(document.pointerLockElement)document.exitPointerLock();}
function closeMods(){modP.style.display='none';goOn();}
backdrop(settingsEl,closeSettings);backdrop(modP,closeMods);backdrop(helpP,()=>{helpP.style.display='none';});backdrop(lookEl,closeLook);backdrop(keysP,closeKeys,()=>!!waitKey);backdrop(signEl,closeSign);backdrop(bookEl,closeBook);

// --- boot --------------------------------------------------------------------
(async()=>{
  $('playTxt').textContent='loading the world...';
  await startNet();            // reads this device's copy of the world first
  initNoise();
  spawnPt=findSpawn();
  respawn();
  const back=loadPlayer();
  setMode(back?survival:window.PLAIN?true:kept('mode')==='survival',back&&spec); // new players build freely; the tests begin as it was
  buildHotbar();select(sel);updateHearts();
  onBlockSet=recordBlock;
  booted=true;loadMods();startPool();
  initialBuild();loadVehicles();loadMap();
  setTimeout(seedMobs,5000);   // by then we know which animals are already around
  updateHud();updateNetHud();
  showXp();
  playSay();if(!isTouch&&!named)nameIn.focus();
  try{if(sessionStorage.getItem(BACK)){sessionStorage.removeItem(BACK);if(isTouch)startPlay();}}catch(e){}
  last=performance.now();
  loop();
})();
})();

'use strict';
/* Thalassa — L'Arène des Héros : 3 contre 3 en vue de dessus, au clavier et à la souris.
   Tenez l'autel central : l'équipe seule sur l'autel marque des points. 100 points ou le meilleur score au bout de 2 min 30.
   Coordonnées de la carte données sur l'image d'origine (2000×1131), ramenées au canevas 1600×900 par BK. */
const BW=1600,BH=900,BK=.8,BTIME=150,BWIN=100,BRATE=4.2;
const BHERO={
 guerrier:{n:'Le Guerrier',hp:3600,spd:185,rng:270,dmg:120,pel:5,spr:.42,rl:1.1,pj:'pel',ps:900,r:30,sup:'charge',d:'Tank. Tromblon de bronze : 5 éclats à courte portée. Super : charge qui renverse tout sur son passage.'},
 archere:{n:'L’Archère',hp:2300,spd:195,rng:620,dmg:560,pel:1,rl:1.3,pj:'fleche',ps:1300,r:26,sup:'volee',d:'Tireuse d’élite à longue portée. Super : volée de 5 flèches qui transpercent.'},
 javelinier:{n:'Le Javelinier',hp:2900,spd:190,rng:500,dmg:760,pel:1,rl:1.6,pj:'javelot',ps:1000,r:28,sup:'eventail',d:'Gros dégâts à moyenne portée. Super : trois javelots en éventail.'},
 pretresse:{n:'La Prêtresse',hp:2600,spd:190,rng:460,dmg:400,pel:1,rl:1.15,pj:'orbe',ps:760,r:26,sup:'soin',heal:1,d:'Ses orbes blessent les ennemis et soignent les alliés touchés. Super : grand soin autour d’elle.'},
 colosse:{n:'Le Colosse',hp:5200,spd:200,rng:125,dmg:950,pel:1,rl:1,pj:'poing',r:34,sup:'seisme',d:'Corps à corps dévastateur, très résistant. Super : onde de choc autour de lui.'},
 frondeur:{n:'Le Frondeur',hp:2300,spd:205,rng:520,dmg:430,pel:2,spr:.1,rl:.95,pj:'pierre',ps:950,bounce:1,r:24,sup:'rocher',d:'Deux pierres qui rebondissent sur les murs. Super : rocher qui explose à l’impact.'}};
const BNAMES=['Kléon','Myrto','Phédon','Ismène','Lysias','Théano','Dorion','Agathé','Mélas','Callias','Xanthé','Nikias','Eudora','Ménon','Thaïs','Lykos','Phila','Damon','Iris','Straton'];
// obstacles : rectangles [x0,y0,x1,y1] et cercles [x,y,r] (image d'origine) ; buissons pour se cacher
const BREC=[[0,0,330,250],[1670,0,2000,250],[0,880,330,1131],[1670,880,2000,1131],[330,0,830,170],[1170,0,1670,170],[330,960,830,1131],[1170,960,1670,1131],
 [776,228,890,290],[776,228,806,350],[690,290,806,350],[1110,228,1224,290],[1194,228,1224,350],[1194,290,1310,350],
 [680,650,800,700],[765,650,800,780],[765,720,885,780],[1200,650,1320,700],[1200,650,1235,780],[1115,720,1235,780],[330,430,385,580],[1615,430,1670,580]];
const BCIR=[[565,300,40],[1435,300,40],[560,655,40],[1440,655,40],[380,295,48],[1615,295,48],[350,800,48],[1650,800,48]];
const BBUSH=[[555,150,800,250],[1205,150,1450,250],[160,375,275,640],[605,400,710,610],[1290,405,1395,610],[1725,375,1845,640],[530,800,790,900],[1215,800,1475,900]];
const BALT={x:1000*BK,y:505*BK,r:150*BK},BSP=[[[1000,965],[925,935],[1075,935]],[[1000,140],[925,170],[1075,170]]].map(t=>t.map(([x,y])=>({x:x*BK,y:y*BK})));
const BAMPH=[{x:470*BK,y:505*BK},{x:1530*BK,y:505*BK}];
const sc4=a=>a.map(v=>v*BK),BR=BREC.map(sc4),BC=BCIR.map(sc4),BB=BBUSH.map(sc4),BTC=['#3d7bd9','#d8432f'];
// cartes de mêlée : coordonnées relevées sur un aperçu (g.w × g.h), ramenées au monde (w × h)
const BMAPS=[{img:'br_melee1',w:3200,h:1800,g:{"w":1400,"h":788,"rect":[[355,108,384,215],[355,178,440,215],[1010,125,1040,212],[955,176,1040,212],[400,297,431,393],[345,356,431,393],[964,297,994,397],[964,358,1050,397],[204,407,233,488],[204,449,306,488],[1166,407,1196,488],[1094,449,1196,488],[351,560,383,655],[351,617,433,655],[1015,560,1046,655],[966,617,1046,655],[488,230,601,268],[800,230,902,268],[477,490,591,529],[806,490,917,529],[190,312,223,350],[1168,312,1201,350]],"circ":[[248,198,36],[698,210,36],[1143,198,36],[248,592,36],[698,602,36],[1143,592,36],[318,262,17],[1083,262,17],[407,474,17],[991,474,17],[604,50,17],[605,684,17],[113,214,44],[1260,220,40],[1310,226,30],[125,582,40],[1280,578,40],[697,370,52]],"bush":[[475,98,598,172],[800,98,926,172],[30,318,140,440],[466,333,582,415],[817,333,932,415],[1256,318,1368,440],[463,597,587,676],[810,597,932,676]],"in":[48,50,1352,738,70],"heal":[[120,95],[1278,95],[120,685],[1278,685]]}}];
function bGeo(mp){const k=mp.w/mp.g.w,s=a=>a.map(v=>v*k);return{img:mp.img,W:mp.w,H:mp.h,R:mp.g.rect.map(s),C:mp.g.circ.map(([x,y,r])=>[x*k,y*k,r*k]),Bu:mp.g.bush.map(s),In:s(mp.g.in),heal:mp.g.heal.map(([x,y])=>({x:x*k,y:y*k,t:6}))}}
function bGeoBlock(G,x,y,r){const [x0,y0,x1,y1,rr]=G.In;if(x<x0+r||x>x1-r||y<y0+r||y>y1-r)return true;const cx=x<x0+rr?x0+rr:x>x1-rr?x1-rr:null,cy=y<y0+rr?y0+rr:y>y1-rr?y1-rr:null;if(cx!=null&&cy!=null&&Math.hypot(x-cx,y-cy)>rr-r)return true;
 for(const [a,b,c,d] of G.R)if(x+r>a&&x-r<c&&y+r>b&&y-r<d)return true;for(const [a,b,c] of G.C)if(Math.hypot(x-a,y-b)<c+r)return true;return false}
const bGeoBush=(G,x,y)=>G.Bu.some(([a,b,c,d])=>((x-(a+c)/2)/((c-a)/2))**2+((y-(b+d)/2)/((d-b)/2))**2<1);
function bView(){if(!B)return;if(B.geo){const me=bMe(),tx=Math.max(0,Math.min(B.W-BW,me.x-BW/2)),ty=Math.max(0,Math.min(B.H-BH,me.y-BH/2));B.cam=B.cam||{x:tx,y:ty};B.cam.x+=(tx-B.cam.x)*.18;B.cam.y+=(ty-B.cam.y)*.18}else B.cam={x:0,y:0};
 if(B.smx!=null){B.mx=B.smx+B.cam.x;B.my=B.smy+B.cam.y}}
let B=null,bGen=0;const bKeys={};
function bP(){if(!S.brawl)S.brawl={tr:0,best:0,w:0,l:0,hero:'guerrier'};return S.brawl}
function bHeroLv(){let l=0;for(const c of citiesOf(S.pid))if(c.hero)l=Math.max(l,c.hero.lv||1);return l}
const bMul=()=>1+.04*bHeroLv();
// ---- géométrie
function bBlock(x,y,r){if(B&&B.geo)return bGeoBlock(B.geo,x,y,r);if(x<170*BK+r||x>1830*BK-r||y<60*BK+r||y>1085*BK-r)return true;for(const [a,b,c,d] of BR)if(x+r>a&&x-r<c&&y+r>b&&y-r<d)return true;for(const [a,b,c] of BC)if(Math.hypot(x-a,y-b)<c+r)return true;return false}
function bLos(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/14);for(let i=1;i<n;i++){const t=i/n;if(bBlock(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,0))return false}return true}
const bInBush=u=>B&&B.geo?bGeoBush(B.geo,u.x,u.y):BB.some(([a,b,c,d])=>u.x>a&&u.x<c&&u.y>b&&u.y<d);
function bSeen(u,team){if(u.team==team||!u.bush||u.rev>0)return true;return B.u.some(v=>v.team==team&&v.hp>0&&Math.hypot(v.x-u.x,v.y-u.y)<170)}
// ---- partie
function brawlNew(hero,mode){const P=bP(),tier=3*eloD('brawl'),ks=Object.keys(BHERO),nm=BNAMES.slice().sort(()=>Math.random()-.5);
 const mk=(team,i,k,me,sp)=>{const h=BHERO[k],m=me?bMul():team?.82+.07*tier:.95,s=sp||BSP[team][i];return {id:sp?team:team*3+i,team,i,k,me:!!me,name:me?'Vous':nm.pop(),x:s.x,y:s.y,hp:h.hp*m,max:h.hp*m,dm:m,am:3,rlt:0,sc:0,face:team?-1:1,ax:0,ay:team?1:-1,
  cd:0,hurt:9,fl:0,dash:null,dead:0,bush:false,rev:0,ai:{t:0,tg:null,str:Math.random()<.5?1:-1,wt:0},kills:0,pw:0,dm0:m}};
 const pool=ks.filter(k=>k!=hero).sort(()=>Math.random()-.5),foe=ks.slice().sort(()=>Math.random()-.5);
 B={t:BTIME,start:3.2,sc:[0,0],u:[mk(0,0,hero,1),mk(0,1,pool[0]),mk(0,2,pool[1]),mk(1,0,foe[0]),mk(1,1,foe[1]),mk(1,2,foe[2])],pr:[],fx:[],ft:[],pa:[],amph:BAMPH.map(a=>({x:a.x,y:a.y,t:6})),
  over:null,endT:0,ban:{t:'3',l:1},mx:BW/2,my:BH/2,fire:false,shake:0,feed:[],tier,acc:.5+.35*tier/3,last:0,mode:mode=='ffa'?'ffa':'autel',W:BW,H:BH,cam:{x:0,y:0}};if(B.mode=='ffa')bFFA(hero,mk,ks)}
const bMe=()=>B.u.find(u=>u.me);
function bTxt(x,y,t,c){B.ft.push({x,y,t,c,l:.8})}
function bPart(x,y,n,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(o.v||100)*(.3+Math.random());B.pa.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:o.l||.5,ml:o.l||.5,s:(o.s||4)*(.6+Math.random()*.8),c:pick(o.c)})}}
function bDmg(t,dmg,src){if(t.hp<=0||B.over)return;if(src&&B.mode=='ffa'&&BTIME-B.t<BTRUCE){if(src.me)bTxt(t.x,t.y-70,'Trêve','#9dff8a');return}t.hp-=dmg;if(src){t.lh=src;t.lht=B.t}t.hurt=0;t.fl=.12;t.rev=Math.max(t.rev,.8);bTxt(t.x+rnd(-10,10),t.y-70,'-'+Math.round(dmg),src&&src.me?'#ffe27a':t.me?'#ff8f7a':'#fff');
 if(src&&src.hp>0){src.sc=Math.min(100,src.sc+dmg/(BHERO[src.k].dmg*BHERO[src.k].pel*src.dm*3.2)*100)}
 if(t.hp<=0){t.hp=0;t.dead=4;if(src){src.kills++;B.feed.unshift({t:`${src.name} a vaincu ${t.name}`,c:BTC[src.team?1:0],l:4})}else if(B.mode=='ffa')B.feed.unshift({t:`${t.name} succombe à la brume`,c:'#9dff8a',l:4});if(B.mode=='ffa'){t.rank=B.u.filter(v=>v.hp>0).length+1;for(let j=0;j<Math.max(1,t.pw);j++)B.pw.push({x:t.x+rnd(-40,40),y:t.y+rnd(-30,30)})}bPart(t.x,t.y-30,24,{v:200,l:.7,s:6,c:['#ffd35a','#ff9f3a','#ffffff','#9a8b7a']});B.fx.push({t:'boom',x:t.x,y:t.y-30,l:.5,ml:.5,s:120});if(t.me)sfx('bad');else if(src&&src.me)sfx('bld')}}
function bHeal(t,h){if(t.hp<=0)return;const x=Math.min(h,t.max-t.hp);if(x<1)return;t.hp+=x;bTxt(t.x,t.y-70,'+'+Math.round(x),'#8dff9a')}
// tir : direction (dx,dy) normalisée
function bShoot(u,dx,dy){const h=BHERO[u.k];if(u.am<1||u.cd>0||u.hp<=0||u.dash)return false;u.am-=1;u.cd=.28;u.rev=1.2;u.face=dx<0?-1:1;u.lg=.15;
 if(h.pj=='poing'){const hit=B.u.filter(v=>v.team!=u.team&&v.hp>0&&Math.hypot(v.x-u.x,v.y-u.y)<h.rng+BHERO[v.k].r&&((v.x-u.x)*dx+(v.y-u.y)*dy)/(Math.hypot(v.x-u.x,v.y-u.y)||1)>.45);
  hit.forEach(v=>bDmg(v,h.dmg*u.dm,u));if(B.cr)B.cr.forEach(c=>{const d=Math.hypot(c.x-u.x,c.y-u.y);if(c.hp>0&&d<h.rng+30&&((c.x-u.x)*dx+(c.y-u.y)*dy)/(d||1)>.45)bCrate(c,h.dmg*u.dm)});B.fx.push({t:'swipe',x:u.x+dx*60,y:u.y-25+dy*60,a:Math.atan2(dy,dx),l:.22,ml:.22});sfx('atk');return true}
 const a0=Math.atan2(dy,dx);for(let i=0;i<h.pel;i++){const a=a0+(h.pel>1?(i/(h.pel-1)-.5)*(h.spr||0)*(h.pj=='pierre'?1:1):0)+(h.pj=='pierre'&&i?0:0);
  B.pr.push({k:h.pj,team:u.team,src:u,x:u.x+Math.cos(a)*20,y:u.y-28+Math.sin(a)*20,vx:Math.cos(a)*h.ps,vy:Math.sin(a)*h.ps,d:0,rng:h.rng,dmg:h.dmg*u.dm,b:h.bounce||0,heal:h.heal,del:h.pj=='pierre'?i*.12:0})}
 sfx('click');return true}
function bSuper(u,tx,ty){if(u.sc<100||u.hp<=0||u.dash)return false;const h=BHERO[u.k],d=Math.hypot(tx-u.x,ty-u.y)||1,dx=(tx-u.x)/d,dy=(ty-u.y)/d;u.sc=0;u.rev=1.5;u.face=dx<0?-1:1;if(u.me||B.mode!='ffa')B.ban={t:'Super !',l:.7,c:BTC[u.team?1:0],small:1};sfx('msg');
 if(h.sup=='charge'){u.dash={dx,dy,t:.38,hit:new Set()};return true}
 if(h.sup=='volee'||h.sup=='eventail'){const n=h.sup=='volee'?5:3,sp=h.sup=='volee'?.3:.42,a0=Math.atan2(dy,dx);for(let i=0;i<n;i++){const a=a0+(i/(n-1)-.5)*sp;
  B.pr.push({k:h.pj,team:u.team,src:u,x:u.x,y:u.y-28,vx:Math.cos(a)*h.ps,vy:Math.sin(a)*h.ps,d:0,rng:h.rng*1.15,dmg:h.dmg*u.dm*(h.sup=='volee'?.9:1.1),pierce:h.sup=='volee'?new Set():null,big:1})}return true}
 if(h.sup=='soin'){for(const v of B.u)if(v.team==u.team&&Math.hypot(v.x-u.x,v.y-u.y)<270)bHeal(v,1500*u.dm);B.fx.push({t:'heal',x:u.x,y:u.y,l:.8,ml:.8,r:270});bPart(u.x,u.y-20,40,{v:240,l:.8,s:5,c:['#9dff8a','#fff2a8','#c8ffb8']});return true}
 if(h.sup=='seisme'){if(B.cr)B.cr.forEach(c=>{if(c.hp>0&&Math.hypot(c.x-u.x,c.y-u.y)<240)bCrate(c,1150*u.dm)});for(const v of B.u)if(v.team!=u.team&&v.hp>0&&Math.hypot(v.x-u.x,v.y-u.y)<240){bDmg(v,1150*u.dm,u);const e=Math.hypot(v.x-u.x,v.y-u.y)||1;bPush(v,(v.x-u.x)/e*110,(v.y-u.y)/e*110)}
  B.fx.push({t:'ring',x:u.x,y:u.y,l:.5,ml:.5,r:240},{t:'boom',x:u.x,y:u.y-20,l:.45,ml:.45,s:200});B.shake=14;return true}
 if(h.sup=='rocher'){const L=Math.min(d,560);B.pr.push({k:'rocher',team:u.team,src:u,lob:1,x0:u.x,y0:u.y-28,x1:u.x+dx*L,y1:u.y+dy*L,p:0,dur:.7,x:u.x,y:u.y,dmg:1300*u.dm});return true}}
function bPush(v,px,py){for(let i=0;i<8;i++){const nx=v.x+px/8,ny=v.y+py/8;if(bBlock(nx,ny,BHERO[v.k].r*.7))break;v.x=nx;v.y=ny}}
function bMove(u,dx,dy,dt){const h=BHERO[u.k],l=Math.hypot(dx,dy);if(!l)return false;const sp=h.spd*dt,r=h.r*.7;let ok=false;
 for(const a of [0,.5,-.5,1,-1,1.5,-1.5]){const c=Math.cos(a),s=Math.sin(a),vx=(dx*c-dy*s)/l,vy=(dx*s+dy*c)/l,nx=u.x+vx*sp,ny=u.y+vy*sp;if(!bBlock(nx,ny,r)){u.x=nx;u.y=ny;ok=a==0||Math.abs(a)<1.1;u.mv=1;if(Math.abs(vx)>.2&&!u.lg)u.face=vx<0?-1:1;break}}
 if(!ok){if(!bBlock(u.x+dx/l*sp,u.y,r))u.x+=dx/l*sp;else if(!bBlock(u.x,u.y+dy/l*sp,r))u.y+=dy/l*sp}return ok}
// ---- adversaires et alliés pilotés
function bAI(u,dt){const h=BHERO[u.k],A=u.ai;A.t-=dt;
 if(A.t<=0){A.t=rnd(.15,.3);const en=B.u.filter(v=>v.team!=u.team&&v.hp>0&&bSeen(v,u.team)).map(v=>({v,d:Math.hypot(v.x-u.x,v.y-u.y)})).filter(o=>o.d<760).sort((a,b)=>a.d-b.d);
  A.tg=en.length?en[0].v:null;if(Math.random()<.08)A.str*=-1;
  if(u.sc>=100){if(h.sup=='soin'){if(B.u.filter(v=>v.team==u.team&&v.hp>0&&v.hp<v.max*.6&&Math.hypot(v.x-u.x,v.y-u.y)<270).length)bSuper(u,u.x,u.y)}
   else if(A.tg){const d=Math.hypot(A.tg.x-u.x,A.tg.y-u.y);if((h.sup=='seisme'&&d<200)||(h.sup=='charge'&&d<330)||(['volee','eventail'].includes(h.sup)&&d<h.rng&&bLos(u,A.tg))||(h.sup=='rocher'&&d<540))bSuper(u,A.tg.x,A.tg.y)}}}
 const t=A.tg,low=u.hp<u.max*.3&&!(t&&Math.hypot(t.x-u.x,t.y-u.y)<h.rng*.6);
 if(low){const s=BSP[u.team][u.i];bMove(u,s.x-u.x,s.y-u.y,dt);return}
 if(t){const d=Math.hypot(t.x-u.x,t.y-u.y),want=h.pj=='poing'?60:h.rng*.72,los=bLos({x:u.x,y:u.y-28},{x:t.x,y:t.y-28});
  let mx=0,my=0;const nx=(t.x-u.x)/(d||1),ny=(t.y-u.y)/(d||1);if(!los||d>want+40){mx=nx;my=ny}else if(d<want-60){mx=-nx;my=-ny}
  mx+=-ny*A.str*.7;my+=nx*A.str*.7;if(!bMove(u,mx,my,dt))A.str*=-1;
  if(los&&d<=h.rng*.97&&u.am>=(u.team?2:1)&&Math.random()<dt*(u.team?1.6+.4*B.tier:3)){const tt=d/(h.ps||2000)*(u.team?.5:1),px=t.x+(t.vx||0)*tt,py=t.y+(t.vy||0)*tt,er=(1-B.acc)*(u.team==0?.6:1),a=Math.atan2(py-u.y,px-u.x)+rnd(-er,er);bShoot(u,Math.cos(a),Math.sin(a))}}
 else{const ox=(u.i-1)*70,oy=u.team?-60:60;bMove(u,BALT.x+ox-u.x,BALT.y+oy-u.y,Math.hypot(BALT.x+ox-u.x,BALT.y+oy-u.y)>30?dt:0)}}
// ---- pas de simulation
function bStep(dt){B.pa=B.pa.filter(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95;return p.l>0});B.ft=B.ft.filter(f=>(f.l-=dt,f.y-=40*dt,f.l>0));B.fx=B.fx.filter(f=>(f.l-=dt)>0);
 B.feed=B.feed.filter(f=>(f.l-=dt)>0);B.shake=Math.max(0,B.shake-dt*40);if(B.ban)B.ban.l-=dt;
 if(B.over){B.endT+=dt;return}
 if(B.start>0){const p=Math.ceil(B.start);B.start-=dt;const n=Math.ceil(B.start);if(n!=p)B.ban={t:n>0?String(n):B.mode=='ffa'?'Trêve : brisez les jarres !':'À l’autel !',small:B.mode=='ffa'&&n<=0?1:0,l:n>0?1:1.2};return}
 B.t-=dt;const me=bMe();
 for(const u of B.u){const h=BHERO[u.k],ox=u.x,oy=u.y;u.mv=0;u.fl=Math.max(0,u.fl-dt);u.rev=Math.max(0,u.rev-dt);u.lg=Math.max(0,(u.lg||0)-dt);u.cd=Math.max(0,u.cd-dt);
  if(u.hp<=0){if(B.mode=='ffa')continue;u.dead-=dt;if(u.dead<=0){const s=BSP[u.team][u.i];Object.assign(u,{x:s.x,y:s.y,hp:u.max,am:3,dead:0,hurt:9,dash:null});B.fx.push({t:'heal',x:u.x,y:u.y,l:.5,ml:.5,r:60})}continue}
  if(u.am<3){u.rlt+=dt;if(u.rlt>=h.rl){u.rlt=0;u.am++}}else u.rlt=0;
  u.hurt+=dt;if(u.hurt>3&&u.cd<=0&&(!u.mv||B.mode=='ffa'))u.hp=Math.min(u.max,u.hp+u.max*.13*dt);
  if(u.dash){const D2=u.dash;D2.t-=dt;for(let i=0;i<3;i++){const nx=u.x+D2.dx*1100*dt/3,ny=u.y+D2.dy*1100*dt/3;if(bBlock(nx,ny,h.r*.7)){D2.t=0;break}u.x=nx;u.y=ny}
   for(const v of B.u)if(v.team!=u.team&&v.hp>0&&!D2.hit.has(v)&&Math.hypot(v.x-u.x,v.y-u.y)<h.r+BHERO[v.k].r+10){D2.hit.add(v);bDmg(v,800*u.dm,u);bPush(v,D2.dx*120,D2.dy*120)}
   bPart(u.x,u.y,2,{v:60,l:.4,s:6,c:['#d8c6a0','#c4b08a']});if(D2.t<=0)u.dash=null}
  else if(u.me){let dx=0,dy=0;if(bKeys.KeyW||bKeys.KeyZ||bKeys.ArrowUp)dy--;if(bKeys.KeyS||bKeys.ArrowDown)dy++;if(bKeys.KeyA||bKeys.KeyQ||bKeys.ArrowLeft)dx--;if(bKeys.KeyD||bKeys.ArrowRight)dx++;
   if(dx||dy)bMove(u,dx,dy,dt);const ax=B.mx-u.x,ay=B.my-(u.y-28),al=Math.hypot(ax,ay)||1;u.ax=ax/al;u.ay=ay/al;if(!u.lg)u.face=ax<0?-1:1;if(B.fire)bShoot(u,u.ax,u.ay)}
  else if(B.mode=='ffa')bAIF(u,dt);else bAI(u,dt);
  u.vx=(u.x-ox)/dt;u.vy=(u.y-oy)/dt;u.bush=bInBush(u);if(u.mv&&Math.random()<dt*5)bPart(u.x,u.y+4,1,{v:20,l:.4,s:5,c:['#d8c6a0aa','#c4b08aaa']})}
 // projectiles
 B.pr=B.pr.filter(p=>{if(p.lob){p.p+=dt/p.dur;p.x=p.x0+(p.x1-p.x0)*p.p;p.y=p.y0+(p.y1-p.y0)*p.p;if(p.p<1)return true;
   for(const v of B.u)if(v.team!=p.team&&v.hp>0&&Math.hypot(v.x-p.x1,v.y-p.y1)<170)bDmg(v,p.dmg,p.src);if(B.cr)B.cr.forEach(c=>{if(c.hp>0&&Math.hypot(c.x-p.x1,c.y-p.y1)<170)bCrate(c,p.dmg)});B.fx.push({t:'boom',x:p.x1,y:p.y1-10,l:.55,ml:.55,s:240});B.shake=12;bPart(p.x1,p.y1,30,{v:240,l:.7,s:6,c:['#ffb347','#ff6a1f','#9a8b7a']});sfx('atk');return false}
  if(p.del>0){p.del-=dt;return true}
  const n=3;for(let i=0;i<n;i++){p.x+=p.vx*dt/n;p.y+=p.vy*dt/n;p.d+=Math.hypot(p.vx,p.vy)*dt/n;
   if(bBlock(p.x,p.y+28,0)){if(p.b>0){p.b--;const bx=bBlock(p.x-p.vx*dt/n,p.y+28,0);if(!bx)p.vx*=-1;else p.vy*=-1;p.x+=p.vx*dt/n;p.y+=p.vy*dt/n;continue}bPart(p.x,p.y,5,{v:90,l:.3,s:3,c:['#d8c6a0','#fff']});return false}
   if(B.cr){const cr=B.cr.find(c=>c.hp>0&&Math.hypot(c.x-p.x,c.y-30-p.y)<32);if(cr){if(p.pierce){if(!p.pierce.has(cr)){p.pierce.add(cr);bCrate(cr,p.dmg)}}else{bCrate(cr,p.dmg);bPart(p.x,p.y,6,{v:120,l:.3,s:3,c:['#c9a26b','#fff6c8']});return false}}}
   for(const v of B.u){if(v.hp<=0||v==p.src)continue;const hit=Math.hypot(v.x-p.x,v.y-28-p.y)<BHERO[v.k].r+(p.big?14:8);if(!hit)continue;
    if(v.team!=p.team){if(p.pierce){if(p.pierce.has(v))continue;p.pierce.add(v);bDmg(v,p.dmg,p.src);continue}bDmg(v,p.dmg,p.src);bPart(p.x,p.y,6,{v:120,l:.3,s:3,c:['#fff6c8','#ffd35a']});return false}
    else if(p.heal){bHeal(v,p.dmg*.8);return false}}
   if(p.d>=p.rng)return false}return true});
 // amphores de soin
 for(const a of B.amph){if(a.t>0){a.t-=dt;continue}for(const u of B.u)if(u.hp>0&&Math.hypot(u.x-a.x,u.y-a.y)<45){bHeal(u,1800);a.t=18;bPart(a.x,a.y-20,20,{v:120,l:.6,s:5,c:['#9dff8a','#c8ffb8']});if(u.me)sfx('sup');break}}
 if(B.mode=='ffa')return bFFAStep(dt);
 // autel
 const inZ=[0,1].map(t=>B.u.filter(u=>u.team==t&&u.hp>0&&Math.hypot(u.x-BALT.x,u.y-BALT.y)<BALT.r).length);B.ctl=inZ[0]&&!inZ[1]?0:inZ[1]&&!inZ[0]?1:inZ[0]?-2:-1;
 if(B.ctl>=0)B.sc[B.ctl]=Math.min(BWIN,B.sc[B.ctl]+BRATE*dt);
 if(B.sc[0]>=BWIN||B.sc[1]>=BWIN||B.t<=0){B.over=B.sc[0]>B.sc[1]+.5?'win':B.sc[1]>B.sc[0]+.5?'lose':'draw';B.ban={t:{win:'Victoire !',lose:'Défaite',draw:'Égalité'}[B.over],l:99,c:B.over=='win'?'#ffd35a':'#fff'};brawlEnd()}}
function brawlEnd(){if(B.mode=='ffa')return bFFAEnd();const P=bP(),me=bMe(),g=B.over=='win'?mgG('brawl',1):B.over=='draw'?mgG('brawl',.33):me.kills?mgG('brawl',.15):0;B.gain=mgPay('brawl',g,'Arène des Héros');
 const dt=B.over=='win'?24+Math.min(6,me.kills*2):B.over=='lose'?-Math.min(12,P.tr):0;P.tr+=dt;P.best=Math.max(P.best,P.tr);if(B.over=='win')P.w++;if(B.over=='lose')P.l++;B.dtr=dt;B.delo=eloUpd('brawl',B.over=='win'?1:B.over=='lose'?0:.5);sfx(B.over=='win'?'bld':'bad');saveW();setTimeout(brawlBar,1300)}
// ---- Mêlée générale : 10 héros, chacun pour soi. Jarres sacrées → ambroisie (+400 PV, +10 % dégâts), brume du Styx qui se referme
const BTRUCE=10,BFHP=2,BZEND=120,BZS=20,BZE=125,BJAR=2600,BFT=[24,18,13,8,4,0,-3,-6,-9,-12],BFG=[1,.75,.55,.4,.28,.18,.12,.08,.05,.03];
function bFree(x,y,r){for(let k=0;k<80;k++){const a=Math.random()*6.283,d=k*5,nx=x+Math.cos(a)*d,ny=y+Math.sin(a)*d;if(!bBlock(nx,ny,r))return{x:nx,y:ny}}return{x,y}}
function bFFA(hero,mk,ks){B.geo=bGeo(pick(BMAPS));B.W=B.geo.W;B.H=B.geo.H;B.amph=B.geo.heal;B.deb=[];const W=B.W,Hh=B.H,cx=W/2,cy=Hh/2,o=Math.random()*6.283;
 const cand=[];for(let x=40;x<W-40;x+=40)for(let y=40;y<Hh-40;y+=40)if(!bBlock(x,y,40)&&!bInBush({x,y}))cand.push({x,y});const ell=c=>Math.hypot((c.x-cx)/(W*.43),(c.y-cy)/(Hh*.42));
 const far=(n,seed,pts)=>{const out=seed.slice();while(out.length<n){let best=null,bd=-1;for(const c of pts){const d=Math.min(...out.map(q=>Math.hypot(q.x-c.x,(q.y-c.y)*1.3)));if(d>bd){bd=d;best=c}}out.push(best)}return out};
 const edge=cand.filter(c=>ell(c)>.78),sp=far(10,[pick(edge)],edge),nm=BNAMES.slice().sort(()=>Math.random()-.5);
 B.u=sp.map((p,i)=>{const u=mk(i,0,i?pick(ks):hero,!i,p);if(i)u.name=nm[i];u.max=u.hp=u.max*BFHP;return u});
 B.cr=far(10+18,sp,cand.filter(c=>ell(c)<.9)).slice(10).map(p=>({x:p.x,y:p.y,hp:BJAR,max:BJAR,fl:0}));
 B.pw=[];B.z0=Math.hypot(W,Hh)/2+40;B.z={x:cx,y:cy,r:B.z0};B.zt=0;B.zw=0}
function bCrate(c,d){if(c.hp<=0||B.over)return;c.hp-=d;c.fl=.12;if(c.hp<=0){c.hp=0;B.pw.push({x:c.x,y:c.y+6});(B.deb||(B.deb=[])).push({x:c.x,y:c.y,t:10});bPart(c.x,c.y-25,22,{v:180,l:.6,s:5,c:['#c9a26b','#8a5a2b','#ffd35a']});sfx('atk')}}
function bFFAStep(dt){const z=B.z,el=BTIME-B.t;z.r=el<BZS?B.z0:Math.max(BZEND,B.z0-(B.z0-BZEND)*Math.min(1,(el-BZS)/(BZE-BZS)));
 if(el>=BTRUCE&&!B.tw){B.tw=1;B.ban={t:'Fin de la trêve !',l:1.3,small:1,c:'#ff8f7a'}}
 if(el>=BZS&&!B.zw){B.zw=1;B.ban={t:'La brume du Styx se referme !',l:1.6,small:1,c:'#9dff8a'}}
 B.zt+=dt;if(B.zt>=.5){B.zt-=.5;const zd=(300+12*Math.max(0,el-BZS))*.5;for(const u of B.u)if(u.hp>0&&Math.hypot(u.x-z.x,u.y-z.y)>z.r)bDmg(u,zd,null)}
 for(const c of B.cr)c.fl=Math.max(0,c.fl-dt);for(const d of B.deb)d.t-=dt;B.deb=B.deb.filter(d=>d.t>0);
 B.pw=B.pw.filter(p=>{const u=B.u.find(v=>v.hp>0&&Math.hypot(v.x-p.x,v.y-p.y)<42);if(!u)return true;u.pw++;u.dm+=u.dm0*.1;u.max+=400;u.hp+=400;bTxt(u.x,u.y-95,'+ambroisie','#ffd35a');bPart(u.x,u.y-30,14,{v:120,l:.5,s:4,c:['#ffd35a','#fff2a8']});if(u.me)sfx('sup');return false});
 const al=B.u.filter(u=>u.hp>0),me=bMe();if(me.hp>0&&al.length>1&&B.t>0)return;
 const rk=me.hp<=0?me.rank:al.length<=1?1:1+al.filter(v=>v!==me&&v.hp>me.hp).length;B.rank=rk;B.over=rk==1?'win':rk<=4?'draw':'lose';
 B.ban={t:rk==1?'Victoire !':rk+'e place',l:99,c:rk==1?'#ffd35a':'#fff'};brawlEnd()}
function bFFAEnd(){const P=bP(),me=bMe(),rk=B.rank;B.gain=mgPay('brawl',mgG('brawl',BFG[rk-1]),'Arène des Héros');let dt=BFT[rk-1];if(dt<0)dt=-Math.min(-dt,P.tr);P.tr+=dt;P.best=Math.max(P.best,P.tr);
 P.ffa=(P.ffa||0)+1;if(rk==1){P.w++;P.ffaW=(P.ffaW||0)+1}else if(rk>5)P.l++;P.ffaB=Math.min(P.ffaB||10,rk);B.dtr=dt;B.delo=eloUpd('brawl',(10-rk)/9);sfx(rk<=3?'bld':'bad');saveW();setTimeout(brawlBar,1300)}
function bAIF(u,dt){const h=BHERO[u.k],A=u.ai,z=B.z;A.t-=dt;
 if(A.t<=0){A.t=rnd(.15,.3);const en=B.u.filter(v=>v!==u&&v.hp>0&&bSeen(v,u.team)).map(v=>({v,d:Math.hypot(v.x-u.x,v.y-u.y)})).sort((a,b)=>a.d-b.d),el=BTIME-B.t,agg=A.agg??(A.agg=Math.random()<.3),eng=agg?(el<40?260:el<70?380:600):(el<50?140:el<80?240:el<95?420:600),rv=el>=BTRUCE&&u.lh&&u.lh.hp>0&&u.lht-B.t<3&&Math.hypot(u.lh.x-u.x,u.lh.y-u.y)<h.rng+120?u.lh:null;
  A.tg=rv||(el>=BTRUCE&&en.length&&(en[0].d<eng||!agg&&en[0].v.hp<en[0].v.max*.35&&en[0].d<h.rng)*(u.hp>u.max*.6?1:.6)?en[0].v:null);if(Math.random()<.08)A.str*=-1;
  const pw=B.pw.map(p=>({p,d:Math.hypot(p.x-u.x,p.y-u.y)})).sort((a,b)=>a.d-b.d)[0];A.go=pw&&pw.d<(A.tg?240:800)&&Math.hypot(pw.p.x-z.x,pw.p.y-z.y)<z.r?pw.p:null;
  if(A.cr&&A.cr.by===u)A.cr.by=null;const cr=!A.tg&&!A.go&&B.cr.filter(c=>c.hp>0&&Math.hypot(c.x-z.x,c.y-z.y)<z.r&&!(c.by&&c.by!==u&&c.by.hp>0)).map(c=>({c,d:Math.hypot(c.x-u.x,c.y-u.y)})).sort((a,b)=>a.d-b.d)[0];A.cr=cr&&cr.d<800?cr.c:null;if(A.cr)A.cr.by=u;
  if(u.sc>=100){if(h.sup=='soin'){if(u.hp<u.max*.6)bSuper(u,u.x,u.y)}else if(A.tg){const d=Math.hypot(A.tg.x-u.x,A.tg.y-u.y);if((h.sup=='seisme'&&d<200)||(h.sup=='charge'&&d<330)||(['volee','eventail'].includes(h.sup)&&d<h.rng&&bLos(u,A.tg))||(h.sup=='rocher'&&d<540))bSuper(u,A.tg.x,A.tg.y)}}}
 const fire=t=>{if(!t)return;const d=Math.hypot(t.x-u.x,t.y-u.y),los=bLos({x:u.x,y:u.y-28},{x:t.x,y:t.y-28});if(los&&d<=h.rng*.97&&u.am>=(t.k?2:1)&&Math.random()<dt*(1.6+.4*B.tier)){const tt=d/(h.ps||2000)*.5,px=t.x+(t.vx||0)*tt,py=t.y+(t.vy||0)*tt,er=1-B.acc,a=Math.atan2(py-u.y,px-u.x)+rnd(-er,er);bShoot(u,Math.cos(a),Math.sin(a))}return los};
 const t=A.tg,dz=Math.hypot(u.x-z.x,u.y-z.y);
 if(dz>z.r-60){bMove(u,z.x-u.x,z.y-u.y,dt);fire(t);return}
 if(A.go){bMove(u,A.go.x-u.x,A.go.y-u.y,dt);fire(t);return}
 if(t){const d=Math.hypot(t.x-u.x,t.y-u.y),nx=(t.x-u.x)/(d||1),ny=(t.y-u.y)/(d||1);
  if(u.hp<u.max*.45)A.flee=1;if(u.hp>u.max*.85)A.flee=0;if(A.flee&&t.hp>u.hp*.7){bMove(u,-nx+(z.x-u.x)/(dz||1)*.6,-ny+(z.y-u.y)/(dz||1)*.6,dt);fire(t);return}
  const want=h.pj=='poing'?60:h.rng*.72,los=fire(t);let mx=0,my=0;if(!los&&!A.agg&&A.tg!==u.lh)A.tg=null;else if(!los||d>want+40){mx=nx;my=ny}else if(d<want-60){mx=-nx;my=-ny}
  mx+=-ny*A.str*.7;my+=nx*A.str*.7;if(!bMove(u,mx,my,dt))A.str*=-1;return}
 if(A.cr){const c=A.cr,d=Math.hypot(c.x-u.x,c.y-u.y),want=h.pj=='poing'?50:Math.min(h.rng*.6,300);if(!fire(c)||d>want)bMove(u,c.x-u.x,c.y-u.y,dt);return}
 if(dz>60)bMove(u,z.x-u.x+A.str*80,z.y-u.y,dt)}
function bFFADrawGround(x){const tm=performance.now();
 for(const d of B.deb||[]){const im=bI('br_debris');if(im){x.save();x.globalAlpha=Math.min(1,d.t/2);x.drawImage(im,d.x-34,d.y-30,68,54);x.restore()}}
 for(const c of B.cr){if(c.hp<=0)continue;const im=bI(c.hp<c.max/2?'br_jarre2':'br_jarre')||bI('br_jarre');x.save();if(c.fl)x.filter='brightness(1.8)';x.fillStyle='#0004';x.beginPath();x.ellipse(c.x,c.y+2,26,9,0,0,7);x.fill();
  if(im)x.drawImage(im,c.x-31,c.y-76,62,80);else{x.fillStyle='#a8643a';x.beginPath();x.ellipse(c.x,c.y-24,22,26,0,0,7);x.fill();x.fillStyle='#7a4424';x.fillRect(c.x-10,c.y-56,20,10);x.strokeStyle='#e9c27a';x.lineWidth=4;x.beginPath();x.ellipse(c.x,c.y-26,21,6,0,0,7);x.stroke()}x.restore();
  if(c.hp<c.max){x.fillStyle='#000a';x.fillRect(c.x-26,c.y-86,52,7);x.fillStyle='#e9c27a';x.fillRect(c.x-25,c.y-85,50*c.hp/c.max,5)}}
 for(const p of B.pw){const im=bI('br_ambroisie'),bob=Math.sin(tm/250+p.x)*4;if(im){x.save();x.shadowColor='#ffd35a';x.shadowBlur=16;x.drawImage(im,p.x-22,p.y-56+bob,44,51);x.restore();continue}
  x.save();x.shadowColor='#ffd35a';x.shadowBlur=18;x.fillStyle='#ffe58a';x.beginPath();x.arc(p.x,p.y-24+bob,12,0,7);x.fill();x.shadowBlur=0;x.fillStyle='#8a5a12';x.font='bold 18px sans-serif';x.textAlign='center';x.fillText('+',p.x,p.y-18+bob);x.restore()}}
function bMini(x){const w=240,h=w*B.H/B.W,X=BW-w-14,Y=BH-h-14,k=w/B.W,bg=bI(B.geo.img);x.save();x.globalAlpha=.9;x.fillStyle='#000a';x.fillRect(X-3,Y-3,w+6,h+6);if(bg)x.drawImage(bg,X,Y,w,h);
 x.beginPath();x.rect(X,Y,w,h);x.clip();const z=B.z;if(z){x.strokeStyle='#9dff8a';x.lineWidth=2;x.beginPath();x.arc(X+z.x*k,Y+z.y*k,z.r*k,0,6.2832);x.stroke()}
 x.strokeStyle='#fff8';x.lineWidth=1;x.strokeRect(X+B.cam.x*k,Y+B.cam.y*k,BW*k,BH*k);
 for(const u of B.u)if(u.hp>0&&(u.me||bSeen(u,0)&&Math.hypot(u.x-bMe().x,u.y-bMe().y)<900)){x.fillStyle=u.me?'#6ee06e':'#e0533d';x.beginPath();x.arc(X+u.x*k,Y+u.y*k,u.me?4:3,0,6.2832);x.fill()}
 for(const p of B.pw){x.fillStyle='#ffd35a';x.fillRect(X+p.x*k-1.5,Y+p.y*k-1.5,3,3)}x.restore()}
function bFFADrawZone(x){const z=B.z;x.save();x.beginPath();x.rect(-20,-20,B.W+40,B.H+40);x.moveTo(z.x+z.r,z.y);x.arc(z.x,z.y,z.r,0,6.2832,true);x.fillStyle='rgba(38,104,78,.52)';x.fill('evenodd');
 x.globalAlpha=.55+.2*Math.sin(performance.now()/300);x.strokeStyle='#9dff8a';x.lineWidth=5;x.beginPath();x.arc(z.x,z.y,z.r,0,6.2832);x.stroke();x.restore()}
// ---- dessin
const bImgs={};function bI(k){const s=A(k);if(!s)return null;let i=bImgs[s];if(!i){i=new Image();i.src=s;bImgs[s]=i}return i.complete&&i.naturalWidth?i:null}
function brawlDraw(){const cv=$('#bcv');if(!cv)return;const x=cv.getContext('2d'),me=bMe();x.save();if(B.shake)x.translate(rnd(-B.shake,B.shake)*.4,rnd(-B.shake,B.shake)*.4);
 x.translate(-B.cam.x,-B.cam.y);const bg=bI(B.geo?B.geo.img:'br_arena');if(bg)x.drawImage(bg,0,0,B.W,B.H);else{x.fillStyle='#d9b77a';x.fillRect(0,0,B.W,B.H)}
 // autel
 if(B.mode!='ffa'){const ac=B.ctl>=0?BTC[B.ctl]:B.ctl==-2?'#ffffff':'#ffd35a';x.save();x.globalAlpha=.35+.15*Math.sin(performance.now()/250);x.strokeStyle=ac;x.lineWidth=6;x.setLineDash([18,12]);x.beginPath();x.arc(BALT.x,BALT.y,BALT.r,0,7);x.stroke();x.restore()}else bFFADrawGround(x);
 for(const a of B.amph)if(a.t<=0){const im=bI('br_amphore'),bob=Math.sin(performance.now()/300)*4;if(im)x.drawImage(im,a.x-26,a.y-60+bob,52,56)}
 // effets au sol
 for(const f of B.fx){const k=f.l/f.ml;if(f.t=='heal'||f.t=='ring'){x.save();x.globalAlpha=k*.7;x.strokeStyle=f.t=='heal'?'#8dff9a':'#ffd35a';x.lineWidth=8*k;x.beginPath();x.arc(f.x,f.y,f.r*(1.1-k*.4),0,7);x.stroke();x.restore()}}
 // héros triés par profondeur
 const vis=B.u.filter(u=>u.hp>0&&(bSeen(u,0)||u.team==0)).sort((a,b)=>a.y-b.y);
 for(const u of vis){const h=BHERO[u.k],hh=h.r*3.1,im=bI('br_'+u.k),bob=u.mv?Math.abs(Math.sin(performance.now()/90+u.id))*4:0,ghost=u.team==0&&u.bush&&!bSeen(u,1);
  x.save();x.globalAlpha=ghost?.55:1;x.fillStyle='#0005';x.beginPath();x.ellipse(u.x,u.y+2,h.r,h.r*.35,0,0,7);x.fill();x.strokeStyle=BTC[u.team?1:0];x.lineWidth=u.me?4:3;x.beginPath();x.ellipse(u.x,u.y+2,h.r+4,h.r*.4+3,0,0,7);x.stroke();
  if(im){const w=hh*im.naturalWidth/im.naturalHeight,lx=u.lg?u.face*6:0;x.translate(u.x+lx,0);if(u.face<0){x.scale(-1,1)}if(u.fl)x.filter='brightness(2.2)';x.drawImage(im,-w/2,u.y-hh-bob+6,w,hh)}
  else{x.fillStyle=BTC[u.team?1:0];x.beginPath();x.arc(u.x,u.y-h.r,h.r,0,7);x.fill()}x.restore();
  const bw=70,by=u.y-hh-18;x.fillStyle='#000a';x.fillRect(u.x-bw/2-2,by-2,bw+4,11);x.fillStyle=u.team?'#e0533d':u.me?'#6ee06e':'#4d8fe8';x.fillRect(u.x-bw/2,by,bw*u.hp/u.max,7);
  x.font='bold 15px sans-serif';x.textAlign='center';x.lineWidth=3;x.strokeStyle='#000';x.strokeText(u.name,u.x,by-6);x.fillStyle='#fff';x.fillText(u.name,u.x,by-6);
  if(u.sc>=100){x.strokeStyle='#ffd35a';x.lineWidth=2;x.beginPath();x.arc(u.x,u.y-hh/2,hh*.62,0,7);x.stroke()}}
 // visée du joueur
 if(me&&me.hp>0&&!B.over&&B.start<=0){const h=BHERO[me.k],L=h.rng;x.save();x.globalAlpha=.25;x.fillStyle='#fff';x.translate(me.x,me.y-28);x.rotate(Math.atan2(me.ay,me.ax));
  if(h.pj=='poing'){x.beginPath();x.moveTo(0,0);x.arc(0,0,L,-.55,.55);x.fill()}else if(h.pel>1&&h.pj=='pel'){x.beginPath();x.moveTo(0,0);x.arc(0,0,L,-h.spr/2,h.spr/2);x.fill()}else x.fillRect(0,-7,L,14);x.restore();
  if(me.sc>=100&&h.sup=='rocher'){x.save();x.globalAlpha=.3;x.strokeStyle='#ff9f3a';x.lineWidth=4;const d=Math.min(560,Math.hypot(B.mx-me.x,B.my-me.y));x.beginPath();x.arc(me.x+me.ax*d,me.y+me.ay*d,170,0,7);x.stroke();x.restore()}}
 // projectiles
 const PJ={fleche:['br_fleche',56],javelot:['br_javelot',74],orbe:['br_orbe',46],pierre:[null,0],pel:[null,0]};
 for(const p of B.pr){if(p.del>0)continue;if(p.lob){const im=bI('dx_rocher'),hz=Math.sin(Math.PI*p.p)*160;x.fillStyle='#0004';x.beginPath();x.ellipse(p.x,p.y,18,6,0,0,7);x.fill();if(im)x.drawImage(im,p.x-26,p.y-hz-52,52,52);continue}
  const m=PJ[p.k]||[null,0],im=m[0]&&bI(m[0]),a=Math.atan2(p.vy,p.vx);x.save();x.translate(p.x,p.y);x.rotate(a);
  if(im){const w=m[1]*(p.big?1.25:1),hh=w*im.naturalHeight/im.naturalWidth;x.rotate(p.k=='orbe'?.42:.5);x.drawImage(im,-w/2,-hh/2,w,hh)}
  else{x.fillStyle=p.k=='pel'?'#ffe08a':'#8d8478';x.beginPath();x.arc(0,0,p.k=='pel'?6:8,0,7);x.fill();x.strokeStyle='#0006';x.lineWidth=2;x.stroke()}x.restore()}
 if(B.mode=='ffa')bFFADrawZone(x);
 // explosions, coups, particules, textes
 for(const f of B.fx){const k=f.l/f.ml;if(f.t=='boom'){const im=bI('br_boom');if(im){x.save();x.globalAlpha=Math.min(1,k*1.6);const s=f.s*(1.2-k*.5);x.drawImage(im,f.x-s/2,f.y-s/2,s,s);x.restore()}}
  if(f.t=='swipe'){x.save();x.globalAlpha=k;x.strokeStyle='#fff';x.lineWidth=10*k;x.beginPath();x.arc(f.x-Math.cos(f.a)*40,f.y-Math.sin(f.a)*40,70,f.a-.8,f.a+.8);x.stroke();x.restore()}}
 for(const p of B.pa){x.globalAlpha=Math.max(0,p.l/p.ml);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s,0,7);x.fill()}x.globalAlpha=1;
 x.textAlign='center';for(const f of B.ft){x.globalAlpha=Math.min(1,f.l*2);x.font='bold 22px sans-serif';x.lineWidth=4;x.strokeStyle='#000';x.strokeText(f.t,f.x,f.y);x.fillStyle=f.c;x.fillText(f.t,f.x,f.y)}x.globalAlpha=1;x.restore();
 // interface : scores, minuteur, fil des victoires
 const sb=(t,X)=>{x.fillStyle='#0009';x.fillRect(X,14,300,26);x.fillStyle=BTC[t];x.fillRect(X+3,17,294*B.sc[t]/BWIN,20);x.font='bold 17px sans-serif';x.fillStyle='#fff';x.textAlign='center';x.fillText((t?'Rouges ':'Bleus ')+Math.floor(B.sc[t])+' / '+BWIN,X+150,33)};
 if(B.mode!='ffa'){sb(0,BW/2-390);sb(1,BW/2+90)}else{const al=B.u.filter(u=>u.hp>0).length,m2=bMe();x.font='bold 18px sans-serif';x.textAlign='center';x.fillStyle='#0009';x.fillRect(BW/2-390,12,300,30);x.fillRect(BW/2+90,12,300,30);x.fillStyle='#fff';x.fillText('Héros en vie : '+al+' / 10',BW/2-240,33);const tr=BTRUCE-(BTIME-B.t);if(tr>0&&B.start<=0){x.font='bold 17px sans-serif';x.fillStyle='#9dff8a';x.strokeStyle='#000';x.lineWidth=3;const tt='Trêve des dieux : '+Math.ceil(tr)+' s';x.strokeText(tt,BW/2,72);x.fillText(tt,BW/2,72)}x.fillStyle='#ffd35a';x.fillText('Ambroisie : '+m2.pw+' (+'+m2.pw*10+' % dégâts)',BW/2+240,33)}x.fillStyle='#000a';x.fillRect(BW/2-70,8,140,40);x.fillStyle='#fff';x.font='bold 28px sans-serif';x.textAlign='center';const tl=Math.max(0,Math.ceil(B.t));x.fillText(Math.floor(tl/60)+':'+String(tl%60).padStart(2,'0'),BW/2,38);
 if(B.ctl>=0||B.ctl==-2){x.font='bold 16px sans-serif';x.fillStyle=B.ctl==-2?'#fff':BTC[B.ctl];x.strokeStyle='#000';x.lineWidth=3;const t=B.ctl==-2?'Autel disputé !':B.ctl==0?'Votre équipe tient l’autel':'L’ennemi tient l’autel';x.strokeText(t,BW/2,70);x.fillText(t,BW/2,70)}
 x.textAlign='right';x.font='bold 15px sans-serif';B.feed.slice(0,4).forEach((f,i)=>{x.fillStyle='#000a';const w=x.measureText(f.t).width+16;x.fillRect(BW-12-w,60+i*26,w,22);x.fillStyle=f.c=='#3d7bd9'?'#9cc2ff':'#ffb0a3';x.fillText(f.t,BW-20,76+i*26)});
 if(B.geo)bMini(x);
 if(me&&me.hp<=0&&!B.over){x.fillStyle='#000a';x.fillRect(0,0,BW,BH);x.textAlign='center';x.fillStyle='#fff';x.font='bold 40px sans-serif';x.fillText('Retour dans '+Math.ceil(me.dead)+'…',BW/2,BH/2)}
 if(B.ban&&B.ban.l>0){x.save();x.globalAlpha=Math.min(1,B.ban.l*2);x.textAlign='center';x.font=`bold ${B.ban.small?44:84}px sans-serif`;x.lineWidth=10;x.strokeStyle='#1a1208';x.strokeText(B.ban.t,BW/2,BH/2+(B.ban.small?-140:0));x.fillStyle=B.ban.c||'#ffd35a';x.fillText(B.ban.t,BW/2,BH/2+(B.ban.small?-140:0));x.restore()}}
// ---- barre du bas
function brawlBar(){const el=$('#bbar');if(!el||!B)return;const me=bMe(),h=BHERO[me.k];
 if(B.over&&B.endT>=1){const P=bP();el.innerHTML=`<div class="dover ${B.over}"><div class="drib" style="${A('ui_ruban')?`background-image:url(${A('ui_ruban')})`:''}"><h3>${B.mode=='ffa'?(B.rank==1?'Victoire !':B.rank+'e place sur 10'):{win:'Victoire !',lose:'Défaite',draw:'Égalité'}[B.over]}</h3></div>
  <div class="dres"><p>${B.mode=='ffa'?`Mêlée : ${B.rank}<sup>e</sup>/10 · ambroisie ${me.pw}`:`Autel ${Math.floor(B.sc[0])} – ${Math.floor(B.sc[1])}`} · ${me.kills} adversaire(s) vaincu(s) · 🏆 <b>${F(P.tr)}</b> <span class="${B.dtr>0?'okc':B.dtr<0?'noc':'sub'}">(${B.dtr>0?'+':''}${B.dtr})</span></p>
  <p>${B.gain?`Vous gagnez <b>${B.gain} or</b>.`:mgLeft('brawl')<=0?'<span class="sub">Plus d’or aujourd’hui pour ce jeu.</span>':''}</p></div>
  <div class="acts"><button class="up dbtn g" data-brawl="again">Rejouer</button><button class="mini dbtn b" data-brawl="quit">Changer de mode ou de héros</button></div></div>`;return}
 el.innerHTML=`<div class="bhud">${portraitB(me.k)}<div><b>${h.n}</b><div class="bam">${[0,1,2].map(i=>`<i id="bam${i}"></i>`).join('')}</div></div>
  <div class="bsup" id="bsup" title="Super : clic droit, E ou Espace"><span id="bsupt">Super</span></div>
  <p class="sub">Déplacement : ZQSD / WASD / flèches · Viser : souris · Tirer : clic gauche (maintenir) · Super : clic droit, E ou Espace</p></div>`}
const portraitB=k=>A('br_'+k)?`<img class="bpor" src="${A('br_'+k)}" alt="">`:'';
function brawlHud(){const me=bMe();if(!me)return;for(let i=0;i<3;i++){const e=document.getElementById('bam'+i);if(e)e.style.setProperty('--f',Math.max(0,Math.min(1,me.am-i+(i==Math.floor(me.am)?me.rlt/BHERO[me.k].rl:0))))}
 const s=document.getElementById('bsup');if(s){s.style.setProperty('--f',me.sc/100);s.classList.toggle('rdy',me.sc>=100)}}
// ---- ouverture, boucle, commandes
function brawlOpen(){closeM();const P=bP();brawlNew(P.hero,P.mode);let el=$('#brawl');if(!el){el=document.createElement('div');el.id='brawl';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>L’Arène des Héros</h2><span class="sub">${B.mode=='ffa'?'Mêlée générale : chacun pour soi. Brisez les jarres pour l’ambroisie, fuyez la brume du Styx. Le dernier debout l’emporte.':'Tenez l’autel central : votre équipe y marque des points tant qu’aucun ennemi n’y est. 100 points pour gagner.'}</span><button class="mini" data-brawl="quit">Quitter</button></div><canvas id="bcv" width="${BW}" height="${BH}"></canvas><div class="dbar" id="bbar"></div>`;
 brawlBar();const g=++bGen;B.last=performance.now();const f=now=>{if(g!==bGen||!B||!$('#brawl'))return;const dt=Math.min(.05,(now-B.last)/1000);B.last=now;bView();bStep(dt);brawlDraw();brawlHud();if(!B.over||B.endT<4)requestAnimationFrame(f)};requestAnimationFrame(f)}
function bArena(e){const cv=$('#bcv');if(!cv)return null;const r=cv.getBoundingClientRect(),s=Math.min(r.width/BW,r.height/BH),ox=r.left+(r.width-BW*s)/2,oy=r.top+(r.height-BH*s)/2;return {x:(e.clientX-ox)/s,y:(e.clientY-oy)/s}}
function brawlLobby(){const P=bP(),lv=bHeroLv();
 return ['L’Arène des Héros',`<div class="dlob"><div class="dtier" style="--tc:#ffd35a"><div class="dlaur sm" style="${A('ui_laurier')?`background-image:url(${A('ui_laurier')})`:''}"><b>${F(P.tr)}</b></div>
 <div><p>🏆 <b>${F(P.tr)}</b> trophées · record ${F(P.best)} · ${P.w} victoires, ${P.l} défaites · ${eloTxt('brawl')}</p><p class="sub">${lv?`Vos héros recrutés (niveau ${lv}) donnent <b>+${lv*4} %</b> de PV et de dégâts à votre champion.`:'Recrutez un héros au Sénat : son niveau renforcera votre champion.'} Les adversaires se renforcent avec vos trophées.</p></div>
 <button class="up dbtn g" data-brawl="go">Combattre !</button></div><h3>Mode de jeu</h3>
 <div class="bmodes">${[['autel','Autel · 3 contre 3','Vous et deux alliés contre trois adversaires. Tenez l’autel central : 100 points pour gagner. Les vaincus reviennent au combat.',`${P.w} victoires`],['ffa','Mêlée générale · 10 héros','Chacun pour soi, sans retour au combat. Brisez les jarres sacrées : chaque ambroisie donne +400 PV et +10 % de dégâts, et un héros vaincu lâche la sienne. La brume du Styx se referme. Le dernier debout gagne.',P.ffa?`${P.ffaW||0} victoire(s) en ${P.ffa} mêlée(s) · meilleur rang ${P.ffaB}<sup>e</sup>`:'Jamais jouée']].map(([k,n,d,st])=>`<button class="bmode ${(P.mode||'autel')==k?'sel':''}" data-bmode="${k}"><b>${n}</b><small>${d}</small><span class="sub">${st}</span></button>`).join('')}</div>
 <h3>Choisissez votre champion</h3>
 <div class="bheroes">${Object.entries(BHERO).map(([k,h])=>`<button class="bhero ${P.hero==k?'sel':''}" data-bhero="${k}"><div class="fr" style="${A('dx_carte')?`background-image:url(${A('dx_carte')})`:''}">${A('br_'+k)?`<img src="${A('br_'+k)}" alt="">`:''}</div><b>${h.n}</b><span>PV ${F(h.hp)} · dégâts ${F(h.dmg)}${h.pel>1?' ×'+h.pel:''} · portée ${h.rng>400?'longue':h.rng>200?'moyenne':'courte'}</span><small>${h.d}</small></button>`).join('')}</div></div>`]}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-bhero')){bP().hero=x.dataset.bhero;saveW();return renderM()}
  if(x=q('data-bmode')){bP().mode=x.dataset.bmode;saveW();return renderM()}
  if(x=q('data-brawl')){const k=x.dataset.brawl;if(k=='go')return brawlOpen();if(k=='again')return brawlOpen();if(k=='quit'){bGen++;B=null;const el=$('#brawl');if(el)el.remove();refresh();mg.k='brawl';openM('jeux')}}});
 const sup=()=>{const me=B&&bMe();if(me&&B.start<=0&&!B.over)bSuper(me,BHERO[me.k].sup=='soin'?me.x:B.mx,BHERO[me.k].sup=='soin'?me.y:B.my)};
 document.addEventListener('keydown',e=>{if(!B||!$('#brawl'))return;bKeys[e.code]=1;if(e.code=='Space'||e.code=='KeyE'){e.preventDefault();sup()}if(e.code=='Escape'){B.fire=false}if(e.code.startsWith('Arrow'))e.preventDefault()});
 document.addEventListener('keyup',e=>{bKeys[e.code]=0});window.addEventListener('blur',()=>{for(const k in bKeys)bKeys[k]=0;if(B)B.fire=false});
 document.addEventListener('pointermove',e=>{if(!B)return;const p=bArena(e);if(p){B.smx=p.x;B.smy=p.y;bView()}});
 document.addEventListener('pointerdown',e=>{if(!B||e.target.id!='bcv')return;const p=bArena(e);if(p){B.smx=p.x;B.smy=p.y;bView()}if(e.button==2)sup();else if(e.button==0)B.fire=true});
 document.addEventListener('pointerup',e=>{if(B&&e.button==0)B.fire=false});
 document.addEventListener('contextmenu',e=>{if(e.target.id=='bcv')e.preventDefault()})}

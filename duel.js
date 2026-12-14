'use strict';
/* Thalassa — Le Duel des Hérauts : combat de cartes en temps réel sur deux couloirs.
   Vous à gauche, l'adversaire à droite. Détruisez son temple, ou plus de tours que lui en 3 minutes.
   Glisser-déposer des cartes, projectiles, particules, secousses, IA qui défend et pousse. */
const DW=1600,DH=900,DLANE=[283,593],DMID=438,DRIV=[742,858],DY=[150,770],DTIME=180,DMAXA=10,DREG=2.8;
// pv, dégâts, cadence (s), portée, vitesse (px/s), coût, nombre, rayon ; bld = ne vise que les bâtiments ; fly = vole ; spl = dégâts de zone ; pj = projectile
const DU={
 epee:{n:'Porte-épées',hp:270,dmg:58,rate:1.1,rng:28,spd:78,cost:3,cnt:3,r:17,d:'Trois guerriers rapides et bon marché.'},
 hoplite:{n:'Hoplite',hp:1000,dmg:95,rate:1.3,rng:32,spd:55,cost:4,cnt:1,r:23,d:'Solide fantassin, idéal pour encaisser.'},
 archer:{n:'Archers',hp:210,dmg:46,rate:1.1,rng:230,spd:65,cost:3,cnt:2,r:17,pj:'fleche',d:'Tirent de loin, touchent les créatures volantes.'},
 frondeur:{n:'Frondeurs',hp:170,dmg:40,rate:.9,rng:190,spd:72,cost:2,cnt:2,r:16,pj:'pierre',d:'Bon marché, tirent vite.'},
 cavalier:{n:'Cavalier',hp:760,dmg:150,rate:1.4,rng:30,spd:118,cost:4,cnt:1,r:25,charge:1,d:'Rapide ; sa première frappe compte double.'},
 catapulte:{n:'Catapulte',hp:620,dmg:240,rate:3,rng:340,spd:40,cost:5,cnt:1,r:25,bld:1,pj:'rocher',spl:50,d:'Bombarde les bâtiments de très loin.'},
 cyclope:{n:'Cyclope',hp:2400,dmg:200,rate:1.6,rng:36,spd:45,cost:6,cnt:1,r:32,bld:1,spl:60,d:'Colosse qui ne frappe que les bâtiments.'},
 griffon:{n:'Griffon',hp:580,dmg:100,rate:1,rng:30,spd:105,cost:4,cnt:1,r:23,fly:1,d:'Vole au-dessus de la rivière ; seuls les tireurs l’atteignent.'},
 foudre:{n:'Foudre de Zeus',spell:1,dmg:290,rad:85,cost:3,d:'Frappe instantanée.'},
 amphore:{n:'Amphore de feu',spell:1,dmg:420,rad:105,cost:4,d:'Lancée depuis votre temple, explose à l’impact.'},
 soin:{n:'Soin d’Asclépios',spell:1,heal:420,rad:115,cost:3,d:'Soigne vos unités dans la zone.'},
 bouclier:{n:'Égide d’Athéna',spell:1,shield:320,rad:105,cost:3,d:'Bouclier de 320 pendant 10 s.'}};
const DBASE=['epee','hoplite','archer','frondeur','cavalier','catapulte','foudre','amphore','soin','bouclier'];
const DCOL=['#3d7bd9','#d8432f'];
let D=null;
function duelDeck(){const own={};for(const c of citiesOf(S.pid))for(const k in c.u)if(c.u[k]>0)own[k]=1;
 const d=DBASE.slice();if(own.cyclope)d.splice(d.indexOf('frondeur'),1,'cyclope');if(own.griffon)d.splice(d.indexOf('epee'),1,'griffon');return d}
function duelNew(){const deck=duelDeck().sort(()=>Math.random()-.5);
 const ai=['epee','hoplite','archer','frondeur','cavalier','catapulte',pick(['cyclope','griffon']),pick(['foudre','amphore'])].sort(()=>Math.random()-.5);
 const B=(side,kind,x,y)=>({side,kind,x,y,hp:kind=='king'?2600:1500,max:kind=='king'?2600:1500,dmg:kind=='king'?68:54,rate:.85,rng:kind=='king'?285:265,cd:0,r:kind=='king'?52:38,act:kind!='king',bldg:1,lane:y<DMID?0:1,fl:0});
 D={t:DTIME,start:3.2,a:[5,5],hand:deck.slice(0,4),q:deck.slice(4),ai:{hand:ai.slice(0,4),q:ai.slice(4),cd:1.5,push:null},sel:null,drag:null,m:null,
  u:[],pr:[],pa:[],ft:[],fx:[],shake:0,flash:0,ban:{t:'3',l:1},over:null,endT:0,cr:[0,0],x2:false,last:0,
  b:[B(0,'tow',360,DLANE[0]),B(0,'tow',360,DLANE[1]),B(0,'king',140,DMID),B(1,'tow',1240,DLANE[0]),B(1,'tow',1240,DLANE[1]),B(1,'king',1460,DMID)]}}
const dDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const dR=t=>t.bldg?t.r:DU[t.k].r;
const dAlive=()=>D.u.filter(u=>u.hp>0).concat(D.b.filter(b=>b.hp>0));
const towDown=(side,lane)=>D.b.some(b=>b.side==side&&b.kind=='tow'&&b.lane==lane&&b.hp<=0);
// zone de déploiement : sa moitié, plus le couloir adverse dont la tour est tombée
function dOk(side,k,x,y){const s=DU[k];if(s.spell)return x>20&&x<DW-20&&y>60&&y<DH-60;if(y<DY[0]||y>DY[1]||x<40||x>DW-40)return false;
 const lane=y<DMID?0:1,deep=towDown(1-side,lane),onRiver=x>DRIV[0]-12&&x<DRIV[1]+12;if(onRiver&&!s.fly)return false;
 return side==0?(x<=DRIV[0]-12||(deep&&x<=1150)):(x>=DRIV[1]+12||(deep&&x>=450))}
// ---- particules et textes
function dPart(x,y,n,o){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(o.v||80)*(.3+Math.random()*.9);D.pa.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(o.flat?.45:1)-(o.up||0),g:o.g||0,l:o.l||.6,ml:o.l||.6,s:(o.s||4)*(.6+Math.random()*.8),c:pick(o.c),grow:o.grow||0})}}
function dTxt(x,y,t,c,big){D.ft.push({x,y,t,c,l:big?1.4:.8,ml:big?1.4:.8,big})}
// ---- dégâts
function dHit(t,dmg,fromSide){if(t.hp<=0)return;if(t.sh>0){const x=Math.min(t.sh,dmg);t.sh-=x;dmg-=x;if(!dmg){dTxt(t.x,t.y-dR(t)-20,'bloqué','#7ff5ee');return}}
 t.hp-=dmg;t.fl=.12;if(dmg>=1)dTxt(t.x+rnd(-8,8),t.y-dR(t)-(t.bldg?50:24),'-'+Math.round(dmg),fromSide==0?'#ffe27a':'#ff8f7a');
 if(t.bldg){if(t.kind=='king')t.act=true;if(t.hp<=0){t.hp=0;const k=D.b.find(x=>x.side==t.side&&x.kind=='king');if(k)k.act=true;
   dPart(t.x,t.y-20,46,{v:260,l:1.1,s:9,c:['#ffb347','#ff7a2a','#ffd35a','#6b5b4b','#9a8b7a'],g:260,up:120});dPart(t.x,t.y,18,{v:60,l:1.6,s:22,grow:30,c:['#8c8070','#a89a88','#6e665c']});
   D.shake=Math.max(D.shake,18);D.flash=.18;D.fx.push({t:'boom',x:t.x,y:t.y-30,l:.8,ml:.8,s:260},{t:'crown',side:t.side,x:t.x,y:t.y-80,l:1.6,ml:1.6});D.ban={t:t.side?'Tour ennemie détruite !':'Une de vos tours tombe !',l:1.6,c:t.side?DCOL[0]:DCOL[1]};sfx(t.side?'bld':'bad')}}
 else if(t.hp<=0){dPart(t.x,t.y,12,{v:70,l:.7,s:10,grow:14,c:['#d9d0c0','#b8ad9c','#efe8dc']});D.fx.push({t:'ghost',k:t.k,side:t.side,x:t.x,y:t.y,l:.5},{t:'dust',x:t.x,y:t.y,l:.5,ml:.5,s:DU[t.k].r*3.5})}}
function dSplash(side,x,y,rad,dmg,bldMul=1){for(const z of dAlive())if(z.side!=side&&Math.hypot(z.x-x,z.y-y)<=rad+dR(z))dHit(z,z.bldg?dmg*bldMul:dmg,side)}
// ---- sorts
function dSpell(side,k,x,y){const s=DU[k];
 if(s.heal||s.shield){for(const u of D.u)if(u.side==side&&dDist(u,{x,y})<=s.rad+DU[u.k].r){if(s.heal){u.hp=Math.min(u.max,u.hp+s.heal);dTxt(u.x,u.y-34,'+'+s.heal,'#8dff9a')}else{u.sh=s.shield;u.sht=10}}
  D.fx.push({t:k,x,y,l:1,ml:1,rad:s.rad});dPart(x,y,40,{v:s.rad*.9,l:1.1,s:5,up:70,flat:1,c:s.heal?['#fff2a8','#9dff8a','#ffe06a']:['#7ff5ee','#c8fffb','#3fd6cf']});sfx('sup');return}
 if(k=='foudre'){dSplash(side,x,y,s.rad,s.dmg,.4);D.fx.push({t:'foudre',x,y,l:.45,ml:.45,rad:s.rad});D.flash=.22;D.shake=Math.max(D.shake,12);dPart(x,y,34,{v:240,l:.5,s:4,c:['#e8f4ff','#9cc8ff','#ffffff']});sfx('atk');return}
 if(k=='amphore'){const kg=D.b.find(b=>b.side==side&&b.kind=='king');D.pr.push({kind:'amphore',side,x0:kg.x,y0:kg.y-40,x1:x,y1:y,p:0,dur:.75,dmg:s.dmg,rad:s.rad,x:kg.x,y:kg.y});sfx('click')}}
function dLand(p){if(p.kind=='amphore'){dSplash(p.side,p.x1,p.y1,p.rad,p.dmg,.4);D.fx.push({t:'amphore',x:p.x1,y:p.y1,l:.6,ml:.6,rad:p.rad},{t:'boom',x:p.x1,y:p.y1,l:.6,ml:.6,s:p.rad*2.2});dPart(p.x1,p.y1,40,{v:220,l:.9,s:7,g:120,up:80,c:['#ffb347','#ff6a1f','#ffe066','#8b4a2b']});D.shake=Math.max(D.shake,10);sfx('atk');return}
 dSplash(p.side,p.x1,p.y1,p.spl,p.dmg);D.fx.push({t:'dust',x:p.x1,y:p.y1,l:.55,ml:.55,s:110});dPart(p.x1,p.y1,16,{v:120,l:.6,s:6,g:200,up:60,c:['#9a8b7a','#7a6d5e','#c9b89a']});D.shake=Math.max(D.shake,5)}
// ---- unités
function dSpawn(side,k,x,y){const s=DU[k];if(s.spell){dSpell(side,k,x,y);return}
 for(let i=0;i<s.cnt;i++){const a=i*2*Math.PI/s.cnt+.5,o=s.cnt>1?s.r*1.35:0;D.u.push({side,k,x:x+Math.cos(a)*o,y:y+Math.sin(a)*o,hp:s.hp,max:s.hp,cd:.4,lane:y<DMID?0:1,dep:.7,ph:Math.random()*6,fl:0,lg:0,mv:0,chg:s.charge?1:0})}
 dPart(x,y+10,14,{v:110,l:.7,s:9,grow:10,flat:1,c:['#d8c6a0','#c4b08a','#e9dcc0']});D.fx.push({t:'dust',x,y:y+14,l:.6,ml:.6,s:s.r*5});sfx('click')}
function dTarget(u){const s=DU[u.k],en=dAlive().filter(t=>t.side!=u.side);let best=null,bd=1e9;
 for(const t of en){if(s.bld&&!t.bldg)continue;if(!t.bldg&&DU[t.k].fly&&s.rng<60&&!s.fly)continue;const d=dDist(u,t);if(!t.bldg&&d>Math.max(250,s.rng+40))continue;
  if(t.bldg&&!t.act&&t.kind=='king'){const tw=en.find(b=>b.bldg&&b.kind=='tow'&&b.lane==u.lane);if(tw)continue}
  const w=t.bldg&&d>250?d+(t.lane==u.lane||t.kind=='king'?0:700):d;if(w<bd){bd=w;best=t}}return best}
function dFire(src,t,dmg,kind,spl){const sp={fleche:950,pierre:760,trait:1100}[kind];
 if(kind=='rocher'){D.pr.push({kind,side:src.side,x0:src.x,y0:src.y-20,x1:t.x,y1:t.y,p:0,dur:.9,dmg,spl:spl||50,x:src.x,y:src.y});return}
 D.pr.push({kind,side:src.side,x:src.x,y:src.y-(src.bldg?60:18),t,dmg,sp})}
function dStep(dt){const ai=D.ai;
 D.pa=D.pa.filter(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=.97;p.s+=p.grow*dt;return p.l>0});
 D.ft=D.ft.filter(f=>(f.l-=dt)>0);D.fx=D.fx.filter(f=>(f.l-=dt)>0);D.shake=Math.max(0,D.shake-dt*40);D.flash=Math.max(0,D.flash-dt);if(D.ban)D.ban.l-=dt;
 if(D.over){D.endT+=dt;return}
 if(D.start>0){const p=Math.ceil(D.start);D.start-=dt;const n=Math.ceil(D.start);if(n!=p)D.ban={t:n>0?String(n):'Combat !',l:n>0?1:1.2};return}
 D.t-=dt;if(D.t<60&&!D.x2){D.x2=true;D.ban={t:'Ardeur ×2 !',l:1.8,c:'#c86bff'};sfx('msg')}
 const reg=dt/DREG*(D.t<60?2:1),am={easy:.85,normal:1,hard:1.12}[S.diff]||1;D.a=[Math.min(DMAXA,D.a[0]+reg),Math.min(DMAXA,D.a[1]+reg*am)];
 for(const u of D.u){if(u.hp<=0)continue;u.fl=Math.max(0,u.fl-dt);u.lg=Math.max(0,u.lg-dt);if(u.sht>0){u.sht-=dt;if(u.sht<=0)u.sh=0}
  if(u.dep>0){u.dep-=dt;continue}const s=DU[u.k];u.cd-=dt;const t=dTarget(u);u.mv=0;if(!t)continue;
  const d=dDist(u,t),reach=s.rng+dR(t)+s.r*.3;
  if(d<=reach){if(u.cd<=0){u.cd=s.rate;u.lgx=(t.x-u.x)/(d||1);u.lgy=(t.y-u.y)/(d||1);
    if(s.pj)dFire(u,t,s.dmg,s.pj,s.spl);
    else{u.lg=.16;const m=u.chg?2:1;u.chg=0;if(s.spl)dSplash(u.side,t.x,t.y,s.spl,s.dmg*m);else dHit(t,s.dmg*m,u.side);dPart(t.x-u.lgx*dR(t)*.6,t.y-u.lgy*dR(t)*.6-10,6,{v:120,l:.3,s:3,c:['#fff6c8','#ffd35a','#ffffff']});if(m>1)dTxt(u.x,u.y-40,'Charge !','#ffd35a')}}}
  else{let tx=t.x,ty=t.y;const cross=!s.fly&&((u.x<DRIV[0]&&tx>DRIV[0])||(u.x>DRIV[1]&&tx<DRIV[1]));
   if(cross){const ly=DLANE[Math.abs(u.y-DLANE[0])<Math.abs(u.y-DLANE[1])?0:1];tx=800+(u.side?-60:60);ty=ly;if(Math.abs(u.x-800)>70)tx=800+(u.side?60:-60)}
   const dx=tx-u.x,dy=ty-u.y,l=Math.hypot(dx,dy)||1;u.x+=dx/l*s.spd*dt;u.y+=dy/l*s.spd*dt;u.mv=1;if(!cross)u.lane=u.y<DMID?0:1;
   if(!s.fly&&Math.random()<dt*3)dPart(u.x,u.y+DU[u.k].r*.6,1,{v:20,l:.5,s:5,grow:8,c:['#d8c6a0aa','#c4b08aaa']})}}
 for(const b of D.b){b.fl=Math.max(0,b.fl-dt);if(b.hp<=0||!b.act)continue;b.cd-=dt;if(b.cd>0)continue;let t=null,bd=b.rng;for(const u of D.u)if(u.hp>0&&u.side!=b.side&&!(u.dep>0)){const d=dDist(u,b);if(d<=bd){bd=d;t=u}}
  if(t){b.cd=b.rate;dFire(b,t,b.dmg,'trait')}}
 // projectiles
 D.pr=D.pr.filter(p=>{if(p.kind=='rocher'||p.kind=='amphore'){p.p+=dt/p.dur;p.x=p.x0+(p.x1-p.x0)*p.p;p.y=p.y0+(p.y1-p.y0)*p.p;if(p.kind=='amphore'&&Math.random()<.7)dPart(p.x,p.y-4*140*p.p*(1-p.p),1,{v:20,l:.4,s:6,c:['#ff8a2a','#ffd35a']});if(p.p>=1){dLand(p);return false}return true}
  const t=p.t,tx=t.x,ty=t.y-(t.bldg?30:DU[t.k].fly?18:10),dx=tx-p.x,dy=ty-p.y,l=Math.hypot(dx,dy);p.a=Math.atan2(dy,dx);
  if(l<=p.sp*dt+6||t.hp<=0){if(t.hp>0){dHit(t,p.dmg,p.side);dPart(tx,ty,4,{v:80,l:.25,s:3,c:['#fff6c8','#ffffff']})}return false}p.x+=dx/l*p.sp*dt;p.y+=dy/l*p.sp*dt;return true});
 // écartement
 const L=D.u.filter(u=>u.hp>0);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!!DU[a.k].fly!=!!DU[b.k].fly)continue;const d=dDist(a,b),m=(DU[a.k].r+DU[b.k].r)*.8;if(d>0&&d<m){const p=(m-d)/2/d;a.x-=(b.x-a.x)*p;a.y-=(b.y-a.y)*p;b.x+=(b.x-a.x)*p;b.y+=(b.y-a.y)*p}}
 D.u=D.u.filter(u=>u.hp>0);dAI(dt);
 const crowns=s=>D.b.filter(b=>b.side!=s&&b.hp<=0).reduce((n,b)=>n+(b.kind=='king'?3:1),0);D.cr=[Math.min(3,crowns(0)),Math.min(3,crowns(1))];
 if(D.b.some(b=>b.kind=='king'&&b.hp<=0)||D.t<=0){const hp=s=>D.b.filter(b=>b.side==s).reduce((n,b)=>n+b.hp/b.max,0);
  D.over=D.cr[0]>D.cr[1]?'win':D.cr[0]<D.cr[1]?'lose':hp(0)>hp(1)+.05?'win':hp(1)>hp(0)+.05?'lose':'draw';D.ban={t:{win:'Victoire !',lose:'Défaite',draw:'Égalité'}[D.over],l:99,c:D.over=='win'?'#ffd35a':'#fff'};duelEnd()}}
function dPlay(side,i,x,y){const hand=side?D.ai.hand:D.hand,q=side?D.ai.q:D.q,k=hand[i];if(!k||D.a[side]<DU[k].cost||!dOk(side,k,x,y))return false;
 D.a[side]-=DU[k].cost;dSpawn(side,k,x,y);q.push(k);hand[i]=q.shift();return true}
// ---- adversaire : défend ce qui traverse, punit les groupes, pousse quand il a de l'ardeur
function dAI(dt){const A2=D.ai;A2.cd-=dt;if(A2.cd>0)return;A2.cd=rnd(.35,.8);
 const aff=A2.hand.map((k,i)=>({k,i,s:DU[k]})).filter(o=>o.s.cost<=D.a[1]),mine=D.u.filter(u=>u.side==0);if(!aff.length)return;
 // sorts de dégâts sur un groupe rentable
 for(const o of aff.filter(o=>o.s.dmg&&o.s.spell)){let best=null,bv=0;for(const u of mine){const g=mine.filter(v=>dDist(u,v)<o.s.rad*.9),val=g.reduce((n,v)=>n+DU[v.k].cost/DU[v.k].cnt,0);if(val>bv){bv=val;best=g}}
  if(best&&bv>=o.s.cost+1){const cx=best.reduce((n,v)=>n+v.x,0)/best.length,cy=best.reduce((n,v)=>n+v.y,0)/best.length;if(dPlay(1,o.i,cx,cy))return}
  const tw=D.b.find(b=>b.side==0&&b.hp>0&&b.hp<=o.s.dmg*.4);if(tw&&dPlay(1,o.i,tw.x,tw.y))return}
 const un=aff.filter(o=>!o.s.spell);if(!un.length)return;
 const threat=mine.filter(u=>u.x>DRIV[0]-80).sort((a,b)=>b.x-a.x)[0];
 if(threat){const ts=DU[threat.k];let c=un.filter(o=>!o.s.bld);if(ts.fly)c=c.filter(o=>o.s.pj||o.s.fly);if(!c.length)return;
  if(ts.hp>=900)c.sort((a,b)=>b.s.cnt*b.s.dmg-a.s.cnt*a.s.dmg);else c.sort((a,b)=>a.s.cost-b.s.cost);const o=c[0];
  const x=Math.min(1500,Math.max(DRIV[1]+20,threat.x+(o.s.pj?230:110))),y=Math.max(DY[0],Math.min(DY[1],threat.y));dPlay(1,o.i,x,y);return}
 const pu=A2.push&&A2.push.u&&A2.push.u.hp>0?A2.push.u:null;
 if(pu&&pu.x>DRIV[1]){const sup=un.filter(o=>o.s.pj&&!o.s.bld).sort((a,b)=>a.s.cost-b.s.cost)[0];if(sup&&D.a[1]>=sup.s.cost+1){dPlay(1,sup.i,Math.min(1520,pu.x+90),pu.y);return}}
 if(D.a[1]>=(D.t<60?7:9)){const lane=D.b.filter(b=>b.side==0&&b.kind=='tow').sort((a,b)=>(a.hp<=0)-(b.hp<=0)||a.hp-b.hp)[0].lane;
  const tank=un.filter(o=>o.s.hp>=900||o.s.bld).sort((a,b)=>b.s.hp-a.s.hp)[0]||un.sort((a,b)=>b.s.cost-a.s.cost)[0];const y=DLANE[lane]+rnd(-25,25);
  if(dPlay(1,tank.i,tank.s.spd>=100?DRIV[1]+40:1400,y))A2.push={u:D.u[D.u.length-1]}}}
function duelEnd(){const cr=D.cr[0],g=D.over=='win'?25+(cr>=3?10:0):D.over=='draw'?8:cr?5:0;D.gain=mgPay('duel',g,'Duel des Hérauts');sfx(D.over=='win'?'bld':'bad');setTimeout(duelBar,1400)}
// ---- affichage
function duelOpen(){closeM();duelNew();let el=$('#duel');if(!el){el=document.createElement('div');el.id='duel';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>Le Duel des Hérauts</h2><span class="sub">Glissez une carte sur l’arène, ou cliquez la carte puis l’endroit voulu · touches 1 à 4 · Échap pour annuler</span><button class="mini" data-duel="quit">Quitter</button></div><canvas id="dcv" width="${DW}" height="${DH}"></canvas><div class="dbar" id="dbar"></div>`;
 duelBar();dRun()}
let dGen=0;function dRun(){const g=++dGen;D.last=performance.now();const f=now=>{if(g!==dGen||!D||!$('#duel'))return;if(duelFrame(now))requestAnimationFrame(f)};requestAnimationFrame(f)}
function duelFrame(now){const dt=Math.min(.05,(now-D.last)/1000);D.last=now;dStep(dt);duelDraw();
 const af=$('#dafill');if(af)af.style.width=(D.a[0]/DMAXA*100)+'%';const an=$('#danum');if(an)an.textContent=Math.floor(D.a[0]);
 if(Math.floor(D.a[0])!==D.la){D.la=Math.floor(D.a[0]);$$('.dcard').forEach(c=>{const k=D.hand[+c.dataset.dcard];c.classList.toggle('off',!k||D.a[0]<DU[k].cost)})}
 return !D.over||D.endT<3}
const dImgs={};function dI(src){if(!src)return null;let i=dImgs[src];if(!i){i=new Image();i.src=src;dImgs[src]=i}return i.complete&&i.naturalWidth?i:null}
function dZone(x){const s=D.sel!=null?D.hand[D.sel]:null;if(!s||DU[s].spell)return;x.save();x.fillStyle='rgba(61,123,217,.14)';x.strokeStyle='rgba(120,170,255,.8)';x.setLineDash([12,8]);x.lineWidth=3;
 const R=(a,b,c,d)=>{x.fillRect(a,b,c,d);x.strokeRect(a,b,c,d)};R(40,DY[0],DRIV[0]-52,DY[1]-DY[0]);for(const l of [0,1])if(towDown(1,l))R(DRIV[1]+12,l?DMID:DY[0],1150-DRIV[1]-12,l?DY[1]-DMID:DMID-DY[0]);x.restore()}
function dSprite(x,k,side,cx,cy,w,alpha,flash){const im=dI(A('du_'+k));if(!im)return false;x.save();x.globalAlpha=alpha;if(flash)x.filter='brightness(2.3)';if(side){x.translate(cx,0);x.scale(-1,1);x.translate(-cx,0)}x.drawImage(im,cx-w/2,cy-w*.85,w,w);x.restore();return true}
function duelDraw(){const cv=$('#dcv');if(!cv)return;const x=cv.getContext('2d'),T=performance.now()/1000;x.save();
 if(D.shake>0)x.translate(rnd(-D.shake,D.shake)*.6,rnd(-D.shake,D.shake)*.6);
 const bg=dI(A('duel_arena'));if(bg)x.drawImage(bg,0,0,DW,DH);else{x.fillStyle='#8fae5a';x.fillRect(0,0,DW,DH);x.fillStyle='#3aa6b9';x.fillRect(DRIV[0],0,DRIV[1]-DRIV[0],DH)}
 dZone(x);
 // bâtiments et unités triés par profondeur
 const ents=D.b.map(b=>({b,y:b.y})).concat(D.u.map(u=>({u,y:u.y+(DU[u.k].fly?1000:0)}))).sort((a,b)=>a.y-b.y);
 for(const e of ents){if(e.b){const b=e.b,im=dI(A('dt_'+b.kind+'_'+(b.side?'r':'b'))),w=b.r*(b.kind=='king'?3.2:2.9);
   if(b.hp<=0){const ru=dI(A('dx_ruine'));if(ru)x.drawImage(ru,b.x-w*.45,b.y-w*.35,w*.9,w*.6);else{x.fillStyle='#0004';x.beginPath();x.ellipse(b.x,b.y+12,b.r*1.1,b.r*.5,0,0,7);x.fill();x.fillStyle='#8c8070';for(let i=0;i<7;i++){x.beginPath();x.arc(b.x+Math.cos(i*2.4)*b.r*.7,b.y+8+Math.sin(i*2.4)*b.r*.3,6+i%3*3,0,7);x.fill()}}continue}
   x.fillStyle='#0003';x.beginPath();x.ellipse(b.x,b.y+w*.2,w*.42,w*.14,0,0,7);x.fill();
   if(im){x.save();if(b.fl>0)x.filter='brightness(1.6)';x.drawImage(im,b.x-w/2,b.y-w*.72,w,w);x.restore()}else{x.fillStyle='#efe6d2';x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill()}
   if(b.kind=='king'&&!b.act){x.fillStyle='#0008';x.font='bold 15px sans-serif';x.textAlign='center';x.fillText('💤',b.x+w*.3,b.y-w*.55)}
   dBarHp(x,b.x,b.y-w*.78,b.r*1.9,b.hp/b.max,DCOL[b.side],Math.ceil(b.hp));continue}
  const u=e.u,s=DU[u.k],r=s.r,fy=s.fly?22+Math.sin(T*4+u.ph)*4:0,bob=u.mv&&!s.fly?Math.abs(Math.sin(T*9+u.ph))*-4:0,lg=u.lg>0?Math.sin(u.lg/.16*Math.PI)*9:0;
  const cx=u.x+(u.lgx||0)*lg,cy=u.y+(u.lgy||0)*lg,drop=u.dep>0?u.dep:0;
  x.fillStyle='#0004';x.beginPath();x.ellipse(u.x,u.y+r*.55,r*.95*(s.fly?.7:1),r*.38*(s.fly?.7:1),0,0,7);x.fill();
  x.strokeStyle=DCOL[u.side];x.lineWidth=3;x.globalAlpha=.85;x.beginPath();x.ellipse(u.x,u.y+r*.55,r*1.05,r*.42,0,0,7);x.stroke();x.globalAlpha=1;
  const w=r*4.2*(1+drop*.5);if(!dSprite(x,u.k,u.side,cx,cy+r*.55+bob-fy-drop*60,w,1-drop*.5,u.fl>0)){x.fillStyle=DCOL[u.side];x.beginPath();x.arc(cx,cy-fy,r,0,7);x.fill()}
  if(u.sh>0){const sh=dI(A('du_bouclier'));if(sh){const ww=r*3;x.globalAlpha=.5+Math.sin(T*6)*.1;x.drawImage(sh,u.x-ww/2,u.y-ww*.85-fy,ww,ww*.8);x.globalAlpha=1}}
  if(u.hp<u.max||u.sh>0)dBarHp(x,u.x,u.y-r*3.3-fy,r*1.7,u.hp/u.max,DCOL[u.side])}
 for(const f of D.fx)if(f.t=='ghost'){x.globalAlpha=f.l*1.6;dSprite(x,f.k,f.side,f.x,f.y-(.5-f.l)*50,DU[f.k].r*4.2,f.l*1.6,false);x.globalAlpha=1}
 // projectiles
 for(const p of D.pr){if(p.kind=='rocher'||p.kind=='amphore'){const h=4*(p.kind=='rocher'?130:170)*p.p*(1-p.p);x.fillStyle='#0004';x.beginPath();x.ellipse(p.x,p.y,10,4,0,0,7);x.fill();
   const im=dI(A(p.kind=='amphore'?'du_amphore':'dx_rocher'));if(p.kind=='amphore'&&im){x.save();x.translate(p.x,p.y-h);x.rotate(p.p*8);x.drawImage(im,-22,-22,44,44);x.restore()}else{x.fillStyle='#7d7064';x.strokeStyle='#4b4038';x.lineWidth=2;x.beginPath();x.arc(p.x,p.y-h,10,0,7);x.fill();x.stroke()}continue}
  x.save();x.translate(p.x,p.y);x.rotate(p.a||0);if(p.kind=='pierre'){x.fillStyle='#8a8178';x.beginPath();x.arc(0,0,5,0,7);x.fill()}
  else{const L2=p.kind=='trait'?26:20;x.strokeStyle='#5b3a26';x.lineWidth=p.kind=='trait'?3:2.4;x.beginPath();x.moveTo(-L2,0);x.lineTo(0,0);x.stroke();x.fillStyle='#d9d9d9';x.beginPath();x.moveTo(4,0);x.lineTo(-4,-4);x.lineTo(-4,4);x.fill();x.strokeStyle='#e8e0d0';x.lineWidth=2;x.beginPath();x.moveTo(-L2,0);x.lineTo(-L2-5,-4);x.moveTo(-L2,0);x.lineTo(-L2-5,4);x.stroke()}x.restore()}
 // effets de sorts
 for(const f of D.fx){if(f.t=='ghost')continue;const p=f.l/(f.ml||1);
  if(f.t=='boom'||f.t=='dust'){const im=dI(A(f.t=='boom'?'dx_explosion':'dx_poussiere'));const w=f.s*(f.t=='boom'?.45+(1-p)*.75:.55+(1-p)*.7);if(im){x.globalAlpha=f.t=='boom'?Math.min(1,p*1.8):p*.75;x.drawImage(im,f.x-w/2,f.y-w*(f.t=='boom'?.6:.55),w,w);x.globalAlpha=1}continue}
  if(f.t=='crown'){const im=dI(A('dx_couronne_'+(f.side?'b':'r')));const w=70+(1-p)*30,y=f.y-(1-p)*70;x.globalAlpha=Math.min(1,p*2);if(im)x.drawImage(im,f.x-w/2,y-w/2,w,w*.75);x.globalAlpha=1;continue}
  const im=dI(A('du_'+f.t));
  if(f.t=='foudre'){if(im){const w=f.rad*2.2;x.globalAlpha=Math.min(1,p*2);x.drawImage(im,f.x-w/2,f.y-w*1.2,w,w*1.35);x.globalAlpha=1}x.strokeStyle=`rgba(170,210,255,${p})`;x.lineWidth=4;x.beginPath();x.arc(f.x,f.y,f.rad*(1.2-p*.4),0,7);x.stroke()}
  else if(f.t=='amphore'){x.fillStyle=`rgba(255,150,40,${p*.5})`;x.beginPath();x.arc(f.x,f.y,f.rad*(1.3-p*.5),0,7);x.fill();if(im){const w=f.rad*1.6;x.globalAlpha=p;x.drawImage(im,f.x-w/2,f.y-w*.7,w,w);x.globalAlpha=1}}
  else if(im){const w=f.rad*2.3;x.globalAlpha=Math.min(1,p*1.5);x.drawImage(im,f.x-w/2,f.y-w*(f.t=='bouclier'?.7:.6),w,w*(f.t=='bouclier'?.8:1));x.globalAlpha=1}}
 for(const p of D.pa){x.globalAlpha=Math.max(0,p.l/p.ml);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.s,0,7);x.fill()}x.globalAlpha=1;
 x.textAlign='center';for(const f of D.ft){const p=f.l/f.ml;x.globalAlpha=Math.min(1,p*2);x.font=`bold ${f.big?64:20}px sans-serif`;x.lineWidth=4;x.strokeStyle='#000a';const y=f.y-(1-p)*(f.big?50:34);x.strokeText(f.t,f.x,y);x.fillStyle=f.c;x.fillText(f.t,f.x,y)}x.globalAlpha=1;
 x.restore();
 if(D.flash>0){x.fillStyle=`rgba(255,255,255,${D.flash*1.6})`;x.fillRect(0,0,DW,DH)}
 dHud(x,T);dGhost(x)}
function dBarHp(x,cx,y,w,p,col,n){x.fillStyle='#000b';x.beginPath();x.roundRect(cx-w/2-2,y-2,w+4,n?14:9,5);x.fill();x.fillStyle=col;x.beginPath();x.roundRect(cx-w/2,y,w*Math.max(0,p),n?10:5,4);x.fill();if(n){x.fillStyle='#fff';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText(n,cx,y+9)}}
function dHud(x,T){const tm=Math.max(0,D.t),s=Math.floor(tm/60)+':'+String(Math.floor(tm%60)).padStart(2,'0');x.textAlign='center';
 x.fillStyle='#0009';x.beginPath();x.roundRect(DW/2-90,10,180,50,14);x.fill();x.font='bold 30px sans-serif';x.fillStyle=tm<=10&&!D.over?'#ff6a5a':D.x2?'#e3a6ff':'#fff';x.fillText(s,DW/2,46);
 const crown=(cx,n,col,side)=>{const im=dI(A('dx_couronne_'+side));for(let i=0;i<3;i++){if(im){x.globalAlpha=i<n?1:.22;x.drawImage(im,cx+(i-1)*44-20,22,40,30);x.globalAlpha=1}else{x.font='bold 30px serif';x.fillStyle=i<n?col:'#ffffff30';x.fillText('♛',cx+(i-1)*32,46)}}};
 x.fillStyle='#0009';x.beginPath();x.roundRect(DW/2-300,14,190,42,12);x.roundRect(DW/2+110,14,190,42,12);x.fill();crown(DW/2-205,D.cr[0],'#8fb8ff','b');crown(DW/2+205,D.cr[1],'#ff8f7a','r');
 if(D.ban&&D.ban.l>0){const p=Math.min(1,D.ban.l*2),sc=1+Math.max(0,(D.ban.l>.8?0:0));x.globalAlpha=p;x.font=`bold ${D.ban.t.length<3?120:68}px sans-serif`;x.lineWidth=8;x.strokeStyle='#000c';x.strokeText(D.ban.t,DW/2,DH/2+20);x.fillStyle=D.ban.c||'#ffd35a';x.fillText(D.ban.t,DW/2,DH/2+20);x.globalAlpha=1}}
function dGhost(x){const k=D.sel!=null?D.hand[D.sel]:null;if(!k||!D.m||D.over)return;const s=DU[k],ok=dOk(0,k,D.m.x,D.m.y),afford=D.a[0]>=s.cost;x.save();
 if(s.spell){x.strokeStyle=ok?'#ffffffcc':'#ff5a4acc';x.fillStyle=ok?'#ffffff22':'#ff5a4a22';x.lineWidth=3;x.beginPath();x.arc(D.m.x,D.m.y,s.rad,0,7);x.fill();x.stroke()}
 else{if(s.pj||s.rng>60){x.strokeStyle='#ffffff55';x.setLineDash([8,8]);x.lineWidth=2;x.beginPath();x.arc(D.m.x,D.m.y,s.rng,0,7);x.stroke();x.setLineDash([])}
  for(let i=0;i<s.cnt;i++){const a=i*2*Math.PI/s.cnt+.5,o=s.cnt>1?s.r*1.35:0;if(!dSprite(x,k,0,D.m.x+Math.cos(a)*o,D.m.y+Math.sin(a)*o+s.r*.55,s.r*4.2,ok?.6:.3,false)){x.fillStyle='#3d7bd988';x.beginPath();x.arc(D.m.x,D.m.y,s.r,0,7);x.fill()}}
  if(!ok){x.strokeStyle='#ff5a4a';x.lineWidth=4;x.beginPath();x.moveTo(D.m.x-16,D.m.y-16);x.lineTo(D.m.x+16,D.m.y+16);x.moveTo(D.m.x+16,D.m.y-16);x.lineTo(D.m.x-16,D.m.y+16);x.stroke()}}
 if(!afford){x.font='bold 18px sans-serif';x.textAlign='center';x.fillStyle='#e3a6ff';x.fillText('Ardeur : '+Math.floor(D.a[0])+' / '+s.cost,D.m.x,D.m.y-s.r*3.6)}x.restore()}
function duelBar(){const el=$('#dbar');if(!el||!D)return;
 if(D.over&&D.endT>=1.2||D.over&&!$('#dcv')){el.innerHTML=`<div class="dover ${D.over}"><h3>${D.over=='win'?'Victoire !':D.over=='draw'?'Égalité':'Défaite'}</h3><p>Couronnes ${D.cr[0]} – ${D.cr[1]}. ${D.gain?`Vous gagnez <b>${D.gain} or</b>.`:mgLeft('duel')<=0?'Plus de gain aujourd’hui.':''}</p><button class="up" data-duel="again">Rejouer</button><button class="mini" data-duel="quit">Retour à la cité</button></div>`;return}
 const img=k=>A('du_'+k)||A('u_'+k)||A('t_'+k),card=(k,i)=>{const s=DU[k];return `<button class="dcard ${D.sel===i?'sel':''} ${D.a[0]<s.cost?'off':''} ${s.spell?'spell':''}" data-dcard="${i}" style="${A('dx_carte')?`background-image:url(${A('dx_carte')})`:''}" title="${esc(s.n+' — '+s.d+(s.hp?' PV '+s.hp+(s.cnt>1?' ×'+s.cnt:'')+', dégâts '+s.dmg+', portée '+(s.rng>60?'longue':'contact'):s.dmg?' Dégâts '+s.dmg:''))}">${img(k)?`<img src="${img(k)}" alt="" draggable="false">`:`<span class="dsp">✦</span>`}<b>${s.cost}</b><span>${s.n}</span></button>`};
 el.innerHTML=`<div class="dcards">${D.hand.map(card).join('')}<div class="dnext"><span class="sub">Suivante</span>${img(D.q[0])?`<img src="${img(D.q[0])}" alt="">`:DU[D.q[0]].n}</div>
 ${A('dx_ardeur')?`<img class="dflask" src="${A('dx_ardeur')}" alt="Ardeur">`:''}<div class="dard"><div class="dafill" id="dafill"></div>${Array.from({length:DMAXA-1},(_,i)=>`<i style="left:${(i+1)*10}%"></i>`).join('')}<b id="danum">${Math.floor(D.a[0])}</b></div></div>`}
function dArena(e){const cv=$('#dcv');if(!cv)return null;const r=cv.getBoundingClientRect(),sc=Math.min(r.width/DW,r.height/DH),ox=r.left+(r.width-DW*sc)/2,oy=r.top+(r.height-DH*sc)/2;
 const p={x:(e.clientX-ox)/sc,y:(e.clientY-oy)/sc};p.in=p.x>=0&&p.y>=0&&p.x<=DW&&p.y<=DH;return p}
function dDrop(p){if(!D||D.over||D.sel==null||D.start>0)return;const k=D.hand[D.sel];if(D.a[0]<DU[k].cost){toast('Pas assez d’ardeur','bad');return}
 if(!dOk(0,k,p.x,p.y)){toast(DU[k].spell?'Hors de l’arène':'Posez vos troupes dans votre moitié d’arène (ou dans un couloir dont la tour ennemie est tombée)','bad');return}
 if(dPlay(0,D.sel,p.x,p.y)){D.sel=null;duelBar()}}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-duel')){const k=x.dataset.duel;if(k=='quit'){D=null;const el=$('#duel');if(el)el.remove();refresh();return}if(k=='again'){duelNew();duelBar();dRun()}}});
 document.addEventListener('pointerdown',e=>{if(!D||!$('#duel'))return;const c=e.target.closest('[data-dcard]');if(!c||D.over)return;e.preventDefault();const i=+c.dataset.dcard;
  D.drag={i,was:D.sel===i,moved:false,x:e.clientX,y:e.clientY};D.sel=i;duelBar()});
 document.addEventListener('pointermove',e=>{if(!D||!$('#duel'))return;const p=dArena(e);D.m=p&&p.in?p:null;if(D.drag&&Math.hypot(e.clientX-D.drag.x,e.clientY-D.drag.y)>8)D.drag.moved=true});
 document.addEventListener('pointerup',e=>{if(!D||!$('#duel'))return;const dr=D.drag;D.drag=null;const p=dArena(e);
  if(p&&p.in&&e.target.id=='dcv'){dDrop(p);return}
  if(dr&&!dr.moved&&dr.was){D.sel=null;duelBar()}});
 document.addEventListener('keydown',e=>{if(!D||D.over||!$('#duel'))return;const n=+e.key;if(n>=1&&n<=4){D.sel=D.sel===n-1?null:n-1;duelBar()}if(e.key=='Escape'){D.sel=null;duelBar()}})}

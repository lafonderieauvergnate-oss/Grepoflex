'use strict';
/* Thalassa — Le Duel des Hérauts : combat de cartes en temps réel sur deux couloirs.
   Vous à gauche, l'adversaire à droite. 3 minutes (ardeur ×2 la dernière), puis mort subite.
   Deck de 8 cartes, main de 4. L'arène mesure 32 × 18 cases de 50 px. */
const DW=1600,DH=900,DLANE=[283,593],DMID=438,DRIV=[742,858],DY=[150,770],DTIME=180,DOT=120,DMAXA=10,DREG=2.8,DT=50;
// pv, dégâts, cadence (s), portée (px, bord à bord), vitesse (px/s : lent 37,5 · moyen 50 · rapide 75 · très rapide 100), coût, nombre, rayon
// tg : 'g' sol seulement, 'a' sol et air, 'b' bâtiments ; fly vole ; jump saute la rivière ; spl zone à l'impact ; ring zone autour de soi
// pj projectile ; chg charge (dégâts ×2 après 2 cases) ; chain éclair en chaîne ; stun, slow (s) ; heal soin des alliés à chaque coup ; aura ardeur des alliés
// spawn renforts périodiques ; die troupes libérées à la mort ; life durée de vie d'un bâtiment ; minR portée minimale ; dash bond ; tw part des dégâts de sort sur les tours
// rar : 0 commune, 1 rare, 2 épique, 3 légendaire ; ar : arène de déblocage ; ro : rôle pour l'IA
const DU={
 milice:{n:'Miliciens',cost:2,cnt:3,hp:202,dmg:120,rate:1.1,rng:30,spd:100,r:15,tg:'g',rar:0,ar:0,ro:'swarm',d:'Trois paysans très rapides qui frappent fort pour leur prix.'},
 frondeur:{n:'Frondeurs',cost:2,cnt:3,hp:133,dmg:81,rate:1.7,rng:250,spd:100,r:15,tg:'a',pj:'pierre',rar:0,ar:0,ro:'swarm',d:'Trois tireurs rapides, touchent aussi les créatures volantes.'},
 archer:{n:'Archers',cost:3,cnt:2,hp:304,dmg:107,rate:1.1,rng:250,spd:50,r:17,tg:'a',pj:'fleche',rar:0,ar:0,ro:'sup',d:'Deux archers qui tirent de loin, sol et air.'},
 hoplite:{n:'Hoplite',cost:3,hp:1753,dmg:202,rate:1.2,rng:45,spd:50,r:23,tg:'g',rar:0,ar:0,ro:'mini',d:'Solide et bon marché : encaisse et protège vos tireurs.'},
 epee:{n:'Porte-épées',cost:5,cnt:5,hp:670,dmg:192,rate:1.4,rng:30,spd:50,r:18,tg:'g',rar:0,ar:0,ro:'dps',d:'Cinq guerriers : broient les colosses, craignent les dégâts de zone.'},
 tourelle:{n:'Tourelle',cost:3,b:1,hp:896,dmg:212,rate:1,rng:275,r:30,tg:'g',life:30,pj:'trait',rar:0,ar:0,ro:'bld',d:'Bâtiment défensif (30 s) : attire les géants et les cavaliers.'},
 centaure:{n:'Centaure archer',cost:4,hp:700,dmg:190,rate:1.1,rng:300,spd:50,r:24,tg:'a',pj:'fleche',rar:1,ar:0,ro:'sup',d:'Tireur d’élite à longue portée, sol et air.'},
 cavalier:{n:'Cavalier',cost:4,hp:2050,dmg:380,rate:1.4,rng:30,spd:100,r:24,tg:'b',jump:1,rar:1,ar:0,ro:'win',d:'Fonce sur les bâtiments et franchit la rivière d’un bond.'},
 cyclope:{n:'Cyclope',cost:5,hp:4500,dmg:280,rate:1.5,rng:65,spd:37.5,r:32,tg:'b',rar:1,ar:0,ro:'tank',d:'Colosse lent qui ne frappe que les bâtiments.'},
 foudre:{n:'Foudre de Zeus',spell:1,cost:2,dmg:192,rad:125,stun:.5,tw:.4,rar:0,ar:0,ro:'spell',d:'Frappe instantanée qui étourdit une demi-seconde.'},
 fleches:{n:'Volée de flèches',spell:1,cost:3,dmg:320,rad:200,tw:.3,rar:0,ar:0,ro:'spell',d:'Pluie de flèches sur une large zone : idéale contre les nuées.'},
 amphore:{n:'Amphore de feu',spell:1,cost:4,dmg:689,rad:125,kb:1,tw:.3,rar:1,ar:0,ro:'spell',d:'Lancée depuis votre temple, explose et repousse les petites troupes.'},
 char:{n:'Char de guerre',cost:5,hp:1944,dmg:392,rate:1.4,rng:65,spd:50,r:27,tg:'g',chg:1,rar:2,ar:1,ro:'win',d:'Après deux cases de course, il charge : vitesse et dégâts doublés.'},
 taureau:{n:'Taureau de Crète',cost:4,hp:1361,dmg:720,rate:1.8,rng:30,spd:75,r:24,tg:'g',rar:1,ar:1,ro:'dps',d:'Coup de corne dévastateur : tueur de colosses.'},
 griffon:{n:'Griffon',cost:4,fly:1,hp:1152,dmg:160,rate:1.6,rng:175,spd:75,r:24,tg:'a',spl:75,rar:2,ar:1,ro:'air',d:'Vole et crache des flammes en zone.'},
 belier:{n:'Bélier',cost:4,hp:1000,dmg:280,rate:1,rng:30,spd:50,r:26,tg:'b',chg:1,die:{k:'epee',n:2},rar:1,ar:1,ro:'win',d:'Charge un bâtiment puis libère deux porte-épées.'},
 soin:{n:'Soin d’Asclépios',spell:1,cost:3,heal:480,rad:150,rar:1,ar:1,ro:'spell',d:'Soigne vos unités dans la zone.'},
 bouclier:{n:'Égide d’Athéna',spell:1,cost:3,shield:480,rad:125,rar:1,ar:1,ro:'spell',d:'Bouclier de 480 pendant 10 s.'},
 bete:{n:'Sanglier d’Érymanthe',cost:4,hp:1380,dmg:242,rate:.8,rng:30,spd:100,r:24,tg:'g',zone:6,rar:3,ar:2,ro:'dps',d:'Frappe très vite ; en mourant, il laisse une furie qui accélère vos troupes.'},
 catapulte:{n:'Catapulte',cost:4,b:1,hp:1536,dmg:236,rate:5,rng:575,minR:175,spl:100,r:26,tg:'g',life:30,dep:3.5,pj:'rocher',rar:1,ar:2,ro:'siege',d:'Bâtiment de siège (30 s) : bombarde de très loin, mais pas de près.'},
 h2:{n:'Alkandros',hero:'alkandros',cost:4,hp:1908,dmg:267,rate:1.5,rng:45,spd:50,r:24,tg:'g',ring:100,rar:1,ar:2,ro:'mini',d:'Le jeune champion frappe tout autour de lui.'},
 h4:{n:'Théron',hero:'theron',cost:3,hp:713,dmg:76,rate:1.7,rng:275,spd:50,r:20,tg:'a',spl:50,slow:2.5,pj:'glace',rar:3,ar:2,ro:'sup',d:'Le stratège désorganise l’ennemi : ralentit de 35 % les troupes touchées.'},
 h6:{n:'Hiéra',hero:'hiera',cost:4,hp:1800,dmg:148,rate:1.5,rng:65,spd:50,r:22,tg:'g',heal:120,rar:2,ar:2,ro:'mini',d:'La prêtresse soigne ses alliés proches à chaque coup.'},
 porteur:{n:'Porte-étendard',cost:3,hp:1300,dmg:110,rate:1.2,rng:45,spd:50,r:22,tg:'g',aura:150,rar:2,ar:2,ro:'mini',d:'Ses alliés proches avancent et frappent 35 % plus vite.'},
 aigle:{n:'Aigle de foudre',cost:5,fly:1,hp:950,dmg:192,rate:2.1,rng:175,spd:50,r:24,tg:'a',chain:3,stun:.5,rar:2,ar:2,ro:'air',d:'Vole ; son éclair frappe trois cibles et les étourdit.'},
 colosse:{n:'Colosse de bronze',cost:7,hp:3450,dmg:720,rate:1.8,rng:45,spd:37.5,r:32,tg:'g',rar:2,ar:3,ro:'tank',d:'Lent mais presque indestructible ; écrase tout sur son passage.'},
 h1:{n:'Archélaos',hero:'archelaos',cost:4,hp:1200,sh:160,dmg:240,rate:1.3,rng:45,spd:50,r:24,tg:'g',chg:1,spl:55,rar:2,ar:3,ro:'mini',d:'Le général vétéran : bouclier, charge et coups en zone.'},
 h3:{n:'Iolè',hero:'iole',cost:3,hp:216,dmg:140,rate:3,rng:450,spd:50,r:18,tg:'a',spl:100,pj:'feu',rar:3,ar:3,ro:'sup',d:'L’archère tire des flèches de feu d’une portée immense.'},
 h5:{n:'Nausicrate',hero:'nausicrate',cost:3,hp:907,dmg:193,rate:1,rng:30,spd:75,r:22,tg:'g',dash:1,rar:3,ar:3,ro:'dps',d:'Le capitaine bondit sur sa cible, intouchable pendant le saut, et frappe double.'},
 cor:{n:'Sonneur de cor',cost:5,hp:838,dmg:134,rate:1.1,rng:275,spd:50,r:22,tg:'a',spl:50,pj:'orbe',spawn:{k:'recrue',n:3,t:9},rar:2,ar:3,ro:'sup',d:'Appelle trois recrues toutes les 9 secondes.'},
 recrue:{n:'Recrue',hide:1,cost:0,hp:81,dmg:81,rate:1,rng:25,spd:75,r:12,tg:'g',}};
const DCARDS=Object.keys(DU).filter(k=>!DU[k].hide);
const DRAR=['Commune','Rare','Épique','Légendaire'],DRARC=['#c9c2b4','#ffb347','#c77dff','#6ef0ff'];
const DROLE={win:'Attaque les bâtiments',tank:'Colosse',mini:'Mêlée',dps:'Gros dégâts',sup:'Soutien à distance',swarm:'Nuée',air:'Volant',bld:'Bâtiment',siege:'Siège',spell:'Sort'};
const DDEF=['hoplite','archer','milice','frondeur','centaure','cyclope','foudre','amphore'];
// decks de l'adversaire, par archétype (les cartes pas encore débloquées sont remplacées)
const DAIDK=[['cyclope','centaure','archer','milice','hoplite','frondeur','amphore','foudre'],['cavalier','hoplite','centaure','frondeur','milice','tourelle','foudre','fleches'],
 ['char','belier','taureau','archer','epee','hoplite','foudre','fleches'],['catapulte','hoplite','archer','tourelle','milice','frondeur','fleches','foudre'],
 ['aigle','griffon','centaure','frondeur','hoplite','h3','foudre','amphore'],['colosse','h6','h4','porteur','milice','archer','fleches','amphore'],
 ['cyclope','griffon','h4','bete','milice','archer','foudre','fleches'],['cavalier','h5','h1','taureau','frondeur','tourelle','foudre','fleches']];
const DCOL=['#3d7bd9','#d8432f'];
let D=null;
// ---- progression : trophées, paliers d'arène, niveaux de cartes, coffres
const DTIER=[{n:'Bronze',min:0,c:'#d08a4c'},{n:'Argent',min:300,c:'#d4dde6'},{n:'Or',min:700,c:'#ffd35a'},{n:'Olympe',min:1200,c:'#9fe6ff'}];
const DCH={bois:{n:'Coffre de bois',h:1,g:[3,6],r:[150,350],b:0},argent:{n:'Coffre d’argent',h:3,g:[6,12],r:[400,800],b:.2},or:{n:'Coffre d’or',h:8,g:[12,25],r:[900,1800],b:.5}};
const DLVT=[0,20,100,300,1000],DCHMAX=4,dMul=lv=>1+.08*(lv-1);
function dP(){if(!S.duel)S.duel={tr:0,best:0,w:0,l:0,ch:[],n:0};const P=S.duel;if(!P.cx){P.cx={};for(const k of DCARDS)P.cx[k]=DLVX[dLvCity(k)-1]}if(!P.deck||P.deck.length!=8||P.deck.some(k=>!DU[k]||DU[k].hide))P.deck=DDEF.slice();return P}
const dTier=(tr=dP().tr)=>DTIER.reduce((t,x,i)=>tr>=x.min?i:t,0);
const dOpen=(k,t=dTier())=>DU[k].ar<=t;
function dCount(k){let n=0;for(const c of citiesOf(S.pid))n+=c.u[k]||0;return n}
const dBld=k=>Math.max(0,...citiesOf(S.pid).map(c=>c.b[k]||0));
function dHero(h){let l=0;for(const c of citiesOf(S.pid))if(c.hero&&c.hero.k==h)l=Math.max(l,c.hero.lv);return l}
// niveau d'une carte : troupes réelles de vos cités, temple pour les sorts, héros pour les héros, bâtiments pour le reste ; l'adversaire suit votre Elo
const DSRC={milice:['ferme',8,'Ferme'],belier:['caserne',6,'Caserne'],porteur:['caserne',6,'Caserne'],cor:['caserne',6,'Caserne'],tourelle:['muraille',5,'Muraille']};
function dLvCity(k){const s=DU[k];if(s.spell)return Math.min(5,1+Math.floor(dBld('temple')/6));
 if(s.hero){const l=dHero(s.hero);return Math.min(5,1+Math.floor(l/4))}if(DSRC[k]){const[b,st]=DSRC[k];return Math.min(5,1+Math.floor(dBld(b)/st))}
 const n=dCount(k);return DLVT.reduce((l,t,i)=>n>=t?i+1:l,1)}
// niveau d'une carte : expérience gagnée en jouant (cartes du deck à chaque combat, carte posée, coffres) ; l'adversaire suit votre Elo
const DLVX=[0,25,80,200,450];
function dLv(side,k){if(side)return 1+Math.round(3*eloD('duel'));const x=(dP().cx||{})[k]||0;return DLVX.reduce((l,t,i)=>x>=t?i+1:l,1)}
function dXp(k,n){const P=dP(),l0=dLv(0,k);P.cx[k]=(P.cx[k]||0)+n;return dLv(0,k)>l0}
function dNextLv(k){const l=dLv(0,k);if(l>=5)return 'niveau max';return F((dP().cx||{})[k]||0)+' / '+F(DLVX[l])+' XP pour le niveau '+(l+1)}
function dChestGive(){const P=dP();if(P.ch.length>=DCHMAX)return null;const t=dTier(),r=Math.random(),k=r<.08+t*.06?'or':r<.38+t*.08?'argent':'bois';const c={id:++P.n,k,at:0};P.ch.push(c);return c}
function dChestStart(id){const P=dP(),c=P.ch.find(x=>x.id==id);if(!c||c.at||P.ch.some(x=>x.at&&x.at>Date.now()))return;c.at=Date.now()+DCH[c.k].h*3600e3}
const dChestCost=c=>Math.max(1,Math.ceil(((c.at||Date.now()+DCH[c.k].h*3600e3)-Date.now())/720e3));
function dChestOpen(id,rush){const P=dP(),i=P.ch.findIndex(x=>x.id==id);if(i<0)return null;const c=P.ch[i],T=DCH[c.k];
 if(rush){const e=gSpend(dChestCost(c));if(e)return {err:e}}else if(!c.at||c.at>Date.now())return null;
 P.ch.splice(i,1);const m=1+dTier()*.4,g=Math.round(rnd(T.g[0],T.g[1])*(1+dTier()*.25)),cc=cur(),r=RES.map(()=>Math.round(rnd(T.r[0],T.r[1])*m/10)*10);
 const xp={bois:16,argent:48,or:120}[c.k],up=[];for(const k of P.deck)if(dXp(k,Math.round(xp/8)))up.push(DU[k].n);if(cc)gain(cc,r);S.gold=(S.gold||0)+g;goldW(g,'duel');let b=null;if(Math.random()<T.b){b=pick(['w','s','a']);S.boost[b]=Math.max(S.gt,S.boost[b]||0)+2*3600e3}
 saveW();return {k:c.k,g,r,b,city:cc&&cc.n,xp:Math.round(xp/8),up}}
const duelDeck=()=>dP().deck.slice();
const dDkAvg=dk=>dk.reduce((s,k)=>s+DU[k].cost,0)/dk.length;
// deck adverse : un archétype, cartes verrouillées remplacées par une carte débloquée du même rôle
function dAIDeck(t,i){const base=(i!=null?DAIDK[i]:pick(DAIDK)).slice(),out=[];for(const k of base){let c=k;if(!dOpen(c,t)){const alt=DCARDS.filter(x=>dOpen(x,t)&&DU[x].ro==DU[k].ro&&!out.includes(x)&&!base.includes(x));
   c=alt.length?pick(alt):pick(DCARDS.filter(x=>dOpen(x,t)&&!out.includes(x)&&!base.includes(x)))}out.push(c)}return out}
// adversaire : un Elo proche du vôtre ; tout son niveau en découle (réflexes, erreurs, ardeur, niveau des cartes)
function dOpp(){const e=elo('duel'),me=e.r,oe=Math.max(400,Math.round(me+rnd(-90,50))),sk=Math.max(.05,Math.min(.95,(oe-650)/1300)),P=dP(),dk=P.deck&&P.deck.length?P.deck:DCARDS.slice(0,8);
 const my=dk.reduce((a,k)=>a+dLv(0,k),0)/dk.length,lv=Math.max(1,Math.min(5,Math.round(my+(oe-me)/250+(oe>=1400?.5:0)-(oe<1050?.5:0))));
 const bots=typeof S!='undefined'&&S&&S.players?Object.values(S.players).filter(p=>!p.hum&&!p.dead):[];return {oe,sk,lv,n:bots.length?pick(bots).name:'Héraut inconnu'}}
function duelNew(o={}){const opp=o.opp||(o.sim||o.fair?null:dOpp());const dk0=(o.deck0||duelDeck()).slice().sort(()=>Math.random()-.5),dk1=(o.deck1||dAIDeck(o.tier??dTier())).slice().sort(()=>Math.random()-.5);
 const lv=[{},{}];for(const k in DU){lv[0][k]=o.lv0||dLv(0,k);lv[1][k]=o.lv1||(opp?opp.lv:dLv(1,k))}const tl=s=>{const dk=s?dk1:dk0;return dMul(dk.reduce((a,k)=>a+lv[s][k],0)/dk.length)};
 const B=(side,kind,x,y)=>{const m=tl(side),hp=Math.round((kind=='king'?4824:3052)*m);return {side,kind,x,y,hp,max:hp,dmg:109*m,rate:kind=='king'?1:.8,rng:kind=='king'?350:375,cd:0,r:kind=='king'?52:38,act:kind!='king',bldg:1,lane:y<DMID?0:1,fl:0}};
 D={lv,tier:o.tier??dTier(),ed:o.ed??(opp?opp.sk:eloD('duel')),opp,fair:!!o.fair,sim:!!o.sim,t:DTIME,ot:false,start:o.sim?0:3.2,a:[5,5],hand:dk0.slice(0,4),q:dk0.slice(4),dk:[dk0,dk1],
  ai:{hand:dk1.slice(0,4),q:dk1.slice(4)},br:[o.ai0?{cd:1.5}:null,{cd:1.5}],sel:null,drag:null,m:null,
  u:[],pr:[],pa:[],ft:[],fx:[],zn:[],shake:0,flash:0,ban:{t:'3',l:1},over:null,endT:0,cr:[0,0],x2:false,last:0,spent:[0,0],used:{},
  b:[B(0,'tow',360,DLANE[0]),B(0,'tow',360,DLANE[1]),B(0,'king',140,DMID),B(1,'tow',1240,DLANE[0]),B(1,'tow',1240,DLANE[1]),B(1,'king',1460,DMID)]}}
const dDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
// son placé selon la position dans l’arène (rien en simulation)
const dS=(k,x,o={})=>{if(D.sim||typeof sx!='function')return;sx(k,{...o,x:(x/DW*2-1)*.75})};
const dR=t=>t.bldg?t.r:DU[t.k].r;
const isBld=t=>t.bldg||DU[t.k].b;
const isFly=t=>!t.bldg&&DU[t.k].fly;
const dAlive=()=>D.u.filter(u=>u.hp>0).concat(D.b.filter(b=>b.hp>0));
const towDown=(side,lane)=>D.b.some(b=>b.side==side&&b.kind=='tow'&&b.lane==lane&&b.hp<=0);
// zone de déploiement : sa moitié, plus le couloir adverse dont la tour est tombée
function dOk(side,k,x,y){const s=DU[k];if(s.spell)return x>20&&x<DW-20&&y>60&&y<DH-60;if(y<DY[0]||y>DY[1]||x<40||x>DW-40)return false;
 const lane=y<DMID?0:1,deep=towDown(1-side,lane),onRiver=x>DRIV[0]-12&&x<DRIV[1]+12;if(onRiver)return false;
 return side==0?(x<=DRIV[0]-12||(deep&&!s.b&&x<=1150)):(x>=DRIV[1]+12||(deep&&!s.b&&x>=450))}
// ---- particules et textes
function dPart(x,y,n,o){if(D.sim)return;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(o.v||80)*(.3+Math.random()*.9);D.pa.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(o.flat?.45:1)-(o.up||0),g:o.g||0,l:o.l||.6,ml:o.l||.6,s:(o.s||4)*(.6+Math.random()*.8),c:pick(o.c),grow:o.grow||0})}}
function dTxt(x,y,t,c,big){if(D.sim)return;D.ft.push({x,y,t,c,l:big?1.4:.8,ml:big?1.4:.8,big})}
function dFx(o){if(!D.sim)D.fx.push(o)}
// ---- dégâts
let dSrc=null;
function dHit(t,dmg,fromSide){if(t.hp<=0||t.inv)return;if(D.st&&t.bldg&&dSrc&&t.side!=(fromSide??-1)){D.st[dSrc]=(D.st[dSrc]||0)+Math.min(dmg,t.hp)}if(t.sh>0){const x=Math.min(t.sh,dmg);t.sh-=x;dmg-=x;if(!dmg){dTxt(t.x,t.y-dR(t)-20,'bloqué','#7ff5ee');dS('shield',t.x,{v:.4});return}}
 t.hp-=dmg;t.fl=.12;if(t.bldg&&t.hp>0)dS('stone',t.x,{v:.45});if(dmg>=1)dTxt(t.x+rnd(-8,8),t.y-dR(t)-(t.bldg?50:24),'-'+Math.round(dmg),fromSide==0?'#ffe27a':'#ff8f7a');
 if(t.bldg){if(t.kind=='king')t.act=true;if(t.hp<=0){t.hp=0;const k=D.b.find(x=>x.side==t.side&&x.kind=='king');if(k)k.act=true;
   dPart(t.x,t.y-20,46,{v:260,l:1.1,s:9,c:['#ffb347','#ff7a2a','#ffd35a','#6b5b4b','#9a8b7a'],g:260,up:120});dPart(t.x,t.y,18,{v:60,l:1.6,s:22,grow:30,c:['#8c8070','#a89a88','#6e665c']});
   D.shake=Math.max(D.shake,18);D.flash=.18;dFx({t:'boom',x:t.x,y:t.y-30,l:.8,ml:.8,s:260});dFx({t:'crown',side:t.side,x:t.x,y:t.y-80,l:1.6,ml:1.6});D.ban={t:t.side?'Tour ennemie détruite !':'Une de vos tours tombe !',l:1.6,c:t.side?DCOL[0]:DCOL[1]};dS('crumble',t.x);dS('crown',t.x,{dl:.5})}}
 else if(t.hp<=0){dPart(t.x,t.y,12,{v:70,l:.7,s:10,grow:14,c:['#d9d0c0','#b8ad9c','#efe8dc']});dFx({t:'ghost',k:t.k,side:t.side,x:t.x,y:t.y,l:.5});dFx({t:'dust',x:t.x,y:t.y,l:.5,ml:.5,s:DU[t.k].r*3.5})}}
function dSplash(side,x,y,rad,dmg,bldMul=1,o={}){for(const z of dAlive()){if(z.side==side||Math.hypot(z.x-x,z.y-y)>rad+dR(z))continue;if(o.g&&isFly(z))continue;if(o.air===false&&isFly(z))continue;
  dHit(z,z.bldg?dmg*bldMul:dmg,side);if(!z.bldg&&z.hp>0){if(o.stun)dStun(z,o.stun);if(o.slow)z.slow=o.slow;if(o.kb&&!isBld(z)&&z.max<1500){const d=Math.hypot(z.x-x,z.y-y)||1;z.x+=(z.x-x)/d*45;z.y+=(z.y-y)/d*45}}else if(z.bldg&&o.stun)z.cd=Math.max(z.cd,o.stun)}}
function dStun(u,t){u.stun=Math.max(u.stun||0,t);u.cdist=0;u.charging=false;u.cd=Math.max(u.cd,.3);if(u.dash){u.dash=null;u.inv=0}}
// ---- sorts
function dSpell(side,k,x,y){dSrc=k;const s0=DU[k],lm=dMul(D.lv[side][k]),s=Object.assign({},s0,{dmg:s0.dmg&&Math.round(s0.dmg*lm),heal:s0.heal&&Math.round(s0.heal*lm),shield:s0.shield&&Math.round(s0.shield*lm)});
 if(s.heal||s.shield){for(const u of D.u)if(u.side==side&&!DU[u.k].b&&dDist(u,{x,y})<=s.rad+DU[u.k].r){if(s.heal){u.hp=Math.min(u.max,u.hp+s.heal);dTxt(u.x,u.y-34,'+'+s.heal,'#8dff9a')}else{u.sh=s.shield;u.sht=10}}
  dFx({t:k,x,y,l:1,ml:1,rad:s.rad});dPart(x,y,40,{v:s.rad*.9,l:1.1,s:5,up:70,flat:1,c:s.heal?['#fff2a8','#9dff8a','#ffe06a']:['#7ff5ee','#c8fffb','#3fd6cf']});dS(s.heal?'heal':'shield',x);return}
 if(k=='foudre'){dSplash(side,x,y,s.rad,s.dmg,s.tw,{stun:s.stun});dFx({t:'foudre',x,y,l:.45,ml:.45,rad:s.rad});if(!D.sim){D.flash=.22;D.shake=Math.max(D.shake,12)}dS('thunder',x);dPart(x,y,34,{v:240,l:.5,s:4,c:['#e8f4ff','#9cc8ff','#ffffff']});return}
 if(k=='fleches'){const kg=D.b.find(b=>b.side==side&&b.kind=='king');D.pr.push({kind:'volee',side,x0:kg.x,y0:kg.y-40,x1:x,y1:y,p:0,dur:.6,dmg:s.dmg,rad:s.rad,tw:s.tw,x:kg.x,y:kg.y});dS('bow',kg.x);dS('bow',kg.x,{dl:.07,p:1.1});return}
 if(k=='amphore'){const kg=D.b.find(b=>b.side==side&&b.kind=='king');D.pr.push({kind:'amphore',side,x0:kg.x,y0:kg.y-40,x1:x,y1:y,p:0,dur:.75,dmg:s.dmg,rad:s.rad,tw:s.tw,x:kg.x,y:kg.y});dS('throw',kg.x)}}
function dLand(p){if(p.kind=='amphore'){dSplash(p.side,p.x1,p.y1,p.rad,p.dmg,p.tw,{kb:1});dFx({t:'amphore',x:p.x1,y:p.y1,l:.6,ml:.6,rad:p.rad});dFx({t:'boom',x:p.x1,y:p.y1,l:.6,ml:.6,s:p.rad*2.2});dPart(p.x1,p.y1,40,{v:220,l:.9,s:7,g:120,up:80,c:['#ffb347','#ff6a1f','#ffe066','#8b4a2b']});if(!D.sim)D.shake=Math.max(D.shake,10);dS('boom',p.x1);return}
 if(p.kind=='volee'){dSplash(p.side,p.x1,p.y1,p.rad,p.dmg,p.tw);dFx({t:'volee',x:p.x1,y:p.y1,l:.7,ml:.7,rad:p.rad});dPart(p.x1,p.y1,30,{v:p.rad,l:.5,s:3,flat:1,c:['#5b3a26','#d9d9d9','#8a6a4a']});dS('hit',p.x1);dS('thwip',p.x1,{dl:.04});dS('hit',p.x1,{dl:.09});return}
 dSplash(p.side,p.x1,p.y1,p.spl,p.dmg,1,{g:1});dFx({t:'dust',x:p.x1,y:p.y1,l:.55,ml:.55,s:110});dPart(p.x1,p.y1,16,{v:120,l:.6,s:6,g:200,up:60,c:['#9a8b7a','#7a6d5e','#c9b89a']});if(!D.sim)D.shake=Math.max(D.shake,5);dS('boom',p.x1,{v:.5})}
// ---- unités
function dUnit(side,k,x,y,lm,dep){const s=DU[k];return {side,k,lm,x,y,hp:s.hp*lm,max:s.hp*lm,sh:s.sh?s.sh*lm:0,cd:.4,lane:y<DMID?0:1,dep:dep??(s.dep||1),ph:Math.random()*6,fl:0,lg:0,mv:0,cdist:0,charging:false,spT:1,dcd:0}}
function dSpawn(side,k,x,y){const s=DU[k];if(s.spell){dSpell(side,k,x,y);return}const lm=dMul(D.lv[side][k]);
 for(let i=0;i<(s.cnt||1);i++){const a=i*2*Math.PI/(s.cnt||1)+.5,o=(s.cnt||1)>1?s.r*1.35:0;D.u.push(dUnit(side,k,x+Math.cos(a)*o,y+Math.sin(a)*o,lm))}
 dPart(x,y+10,14,{v:110,l:.7,s:9,grow:10,flat:1,c:['#d8c6a0','#c4b08a','#e9dcc0']});dFx({t:'dust',x,y:y+14,l:.6,ml:.6,s:s.r*5});if(!D.sim)sfx('click')}
function dTarget(u){const s=DU[u.k];let best=null,bd=1e9;const sight=s.b?s.rng:Math.max(275,s.rng+40);
 for(const t of dAlive()){if(t.side==u.side||t.inv||(t.dep>0&&!t.bldg&&t.dep>.5))continue;const tb=isBld(t);if(s.tg=='b'&&!tb)continue;if(isFly(t)&&s.tg!='a')continue;
  const d=dDist(u,t);if(s.minR&&d<s.minR)continue;
  if(t.bldg&&!t.act&&t.kind=='king'){if(dAlive().some(b=>b.bldg&&b.side==t.side&&b.kind=='tow'&&b.lane==u.lane))continue}
  if(!t.bldg&&d>sight+dR(t)&&!(s.tg=='b'&&!s.b))continue;
  if(s.b&&d>s.rng+dR(t))continue;
  const w=t.bldg&&d>275?d+(t.lane==u.lane||t.kind=='king'?0:700):d;if(w<bd){bd=w;best=t}}return best}
function dFire(src,t,dmg,kind,o={}){if(kind=='rocher'){D.pr.push({kind,side:src.side,x0:src.x,y0:src.y-20,x1:t.x,y1:t.y,p:0,dur:.9+dDist(src,t)/1400,dmg,spl:o.spl||50,x:src.x,y:src.y,src:src.k});dS('creak',src.x,{v:.6});dS('throw',src.x,{dl:.15});return}
 const sp={fleche:950,pierre:760,trait:1100,feu:700,glace:800,orbe:650}[kind]||900;D.pr.push({kind,side:src.side,x:src.x,y:src.y-(src.bldg?60:18),t,dmg,sp,spl:o.spl,slow:o.slow,src:src.k||'tour'});dS({fleche:'bow',trait:'bow',pierre:'thwip'}[kind]||'cast',src.x,{v:src.bldg?.35:.45,p:kind=='trait'?.8:1})}
function dDie(u){const s=DU[u.k];if(u.gone)return;u.gone=1;
 if(s.die)for(let i=0;i<s.die.n;i++){const a=i*Math.PI+.3;D.u.push(dUnit(u.side,s.die.k,u.x+Math.cos(a)*22,u.y+Math.sin(a)*22,u.lm,.3))}
 if(s.zone){D.zn.push({side:u.side,x:u.x,y:u.y,r:110,t:s.zone});dFx({t:'zone',x:u.x,y:u.y,l:s.zone,ml:s.zone,rad:110})}}
function dStep(dt){
 D.pa=D.pa.filter(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.vx*=.97;p.s+=p.grow*dt;return p.l>0});
 D.ft=D.ft.filter(f=>(f.l-=dt)>0);D.fx=D.fx.filter(f=>(f.l-=dt)>0);D.shake=Math.max(0,D.shake-dt*40);D.flash=Math.max(0,D.flash-dt);if(D.ban)D.ban.l-=dt;
 if(D.over){D.endT+=dt;return}
 if(D.start>0){const p=Math.ceil(D.start);D.start-=dt;const n=Math.ceil(D.start);if(n!=p){D.ban={t:n>0?String(n):'Combat !',l:n>0?1:1.2};dS(n>0?'beat':'go',DW/2)}return}
 D.t-=dt;if(!D.ot&&D.t<60&&!D.x2){D.x2=true;D.ban={t:'Ardeur ×2 !',l:1.8,c:'#c86bff'};if(!D.sim)sfx('msg')}
 if(D.ot&&D.t<60&&!D.x3){D.x3=true;D.ban={t:'Ardeur ×3 !',l:1.8,c:'#ff6bd0'};if(!D.sim)sfx('msg')}
 const em=D.x3?3:D.x2?2:1,reg=dt/DREG*em,am=D.fair?1:(.95+.01*diffLv(S))*(.82+.3*D.ed);D.a=[Math.min(DMAXA,D.a[0]+reg),Math.min(DMAXA,D.a[1]+reg*am)];
 for(const z of D.zn){z.t-=dt;for(const u of D.u)if(u.side==z.side&&u.hp>0&&dDist(u,z)<z.r)u.rage=Math.max(u.rage||0,.25)}D.zn=D.zn.filter(z=>z.t>0);
 for(const u of D.u)if(u.hp>0&&DU[u.k].aura&&!(u.dep>0))for(const v of D.u)if(v.side==u.side&&v.hp>0&&!DU[v.k].b&&dDist(u,v)<DU[u.k].aura)v.rage=Math.max(v.rage||0,.25);
 for(const u of D.u){if(u.hp<=0)continue;const s=DU[u.k];dSrc=u.k;u.fl=Math.max(0,u.fl-dt);u.at=Math.max(0,(u.at||0)-dt);u.lg=Math.max(0,u.lg-dt);if(u.sht>0){u.sht-=dt;if(u.sht<=0)u.sh=0}
  if(u.slow>0)u.slow-=dt;if(u.rage>0)u.rage-=dt;u.dcd=Math.max(0,u.dcd-dt);
  if(u.dep>0){u.dep-=dt;continue}
  if(s.life){u.hp-=u.max/s.life*dt;if(u.hp<=0){u.hp=0;continue}}
  if(s.spawn){u.spT-=dt;if(u.spT<=0){u.spT=s.spawn.t;for(let i=0;i<s.spawn.n;i++){const a=i*2.1+u.ph;D.u.push(dUnit(u.side,s.spawn.k,u.x+Math.cos(a)*34,u.y+Math.sin(a)*34,u.lm,.4))}dPart(u.x,u.y,10,{v:80,l:.6,s:6,c:['#ffe27a','#fff']})}}
  if(u.stun>0){u.stun-=dt;u.mv=0;continue}
  const mul=(u.rage>0?1.35:1)*(u.slow>0?.65:1);u.cd-=dt*mul;
  if(u.dash){const t=u.dash;if(t.hp<=0){u.dash=null;u.inv=0;continue}const d=dDist(u,t),reach=s.rng+dR(t)+s.r*.3;
   if(d<=reach){dS('blunt',t.x);dHit(t,s.dmg*u.lm*2,u.side);dTxt(u.x,u.y-40,'Bond !','#ffd35a');u.dash=null;u.inv=0;u.cd=s.rate;u.dcd=.8;u.lg=.16;continue}
   const st=Math.min(d,520*dt);u.x+=(t.x-u.x)/d*st;u.y+=(t.y-u.y)/d*st;u.mv=1;dPart(u.x,u.y,1,{v:10,l:.3,s:6,c:['#ffffff88']});continue}
  const t=dTarget(u);u.mv=0;if(!t){if(s.heal&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+16*u.lm*dt);continue}
  const d=dDist(u,t),reach=s.rng+dR(t)+s.r*.3;
  if(d<=reach){if(s.chg&&!u.charging)u.cdist=0;
   if(u.cd<=0){u.cd=s.rate;u.at=.32;u.fdir=t.x>=u.x?1:-1;u.lgx=(t.x-u.x)/(d||1);u.lgy=(t.y-u.y)/(d||1);const ch=s.chg&&u.charging;let m=u.lm*(ch?2:1);if(ch){u.charging=false;u.cdist=0;dTxt(u.x,u.y-40,'Charge !','#ffd35a')}
    if(s.pj)dFire(u,t,s.dmg*m,s.pj,{spl:s.spl,slow:s.slow});
    else if(s.chain){const hit=[t];for(const z of dAlive().filter(z=>z.side!=u.side&&z!==t&&!z.inv).sort((a,b)=>dDist(a,t)-dDist(b,t)))if(hit.length<s.chain&&dDist(z,t)<200)hit.push(z);
     dS('thunder',t.x,{v:.3});for(const z of hit){dHit(z,s.dmg*m,u.side);if(z.bldg)z.cd=Math.max(z.cd,s.stun);else if(z.hp>0)dStun(z,s.stun)}dFx({t:'chain',pts:[{x:u.x,y:u.y-30}].concat(hit.map(z=>({x:z.x,y:z.y-(z.bldg?30:14)}))),l:.25,ml:.25})}
    else if(s.ring){u.lg=.16;dS('blunt',u.x,{v:.6});dSplash(u.side,u.x,u.y,s.ring,s.dmg*m,1,{g:1});dFx({t:'ring',x:u.x,y:u.y,l:.3,ml:.3,rad:s.ring})}
    else if(s.spl){u.lg=.16;dS(s.fly?'cast':'blunt',t.x,{v:.5});dSplash(u.side,t.x,t.y,s.spl,s.dmg*m,1,{air:!!s.fly||s.tg=='a'})}
    else{u.lg=.16;dS(s.r>=28||s.cost>=5||ch?'blunt':'sword',t.x,{v:.5});dHit(t,s.dmg*m,u.side);dPart(t.x-u.lgx*dR(t)*.6,t.y-u.lgy*dR(t)*.6-10,6,{v:120,l:.3,s:3,c:['#fff6c8','#ffd35a','#ffffff']})}
    if(s.heal){for(const v of D.u)if(v.side==u.side&&v.hp>0&&!DU[v.k].b&&dDist(u,v)<200){v.hp=Math.min(v.max,v.hp+s.heal*u.lm);if(v!==u)dPart(v.x,v.y-20,3,{v:30,l:.5,s:4,up:40,c:['#9dff8a','#fff2a8']})}}
    if(u.k=='belier'&&isBld(t)){u.hp=0}}}
  else if(!s.b){if(s.dash&&u.dcd<=0&&d>=175&&d<=300+dR(t)&&!isFly(t)){u.dash=t;u.inv=1;continue}
   const sp=s.spd*mul*(u.charging?2:1);let tx=t.x,ty=t.y;const cross=!s.fly&&!s.jump&&((u.x<DRIV[0]&&tx>DRIV[0])||(u.x>DRIV[1]&&tx<DRIV[1]));
   if(cross){const ly=DLANE[Math.abs(u.y-DLANE[0])<Math.abs(u.y-DLANE[1])?0:1];tx=800+(u.side?-60:60);ty=ly;if(Math.abs(u.x-800)>70)tx=800+(u.side?60:-60)}
   const dx=tx-u.x,dy=ty-u.y,l=Math.hypot(dx,dy)||1;u.x+=dx/l*sp*dt;u.y+=dy/l*sp*dt;u.mv=1;if(Math.abs(dx)>4)u.fdir=dx>0?1:-1;if(!cross)u.lane=u.y<DMID?0:1;
   if(s.chg){u.cdist+=sp*dt;if(u.cdist>=100&&!u.charging){u.charging=true}}
   if(!s.fly&&!D.sim&&Math.random()<dt*3)dPart(u.x,u.y+s.r*.6,1,{v:20,l:.5,s:5,grow:8,c:['#d8c6a0aa','#c4b08aaa']})}}
 for(const b of D.b){b.fl=Math.max(0,b.fl-dt);if(b.hp<=0||!b.act)continue;b.cd-=dt;if(b.cd>0)continue;let t=null,bd=b.rng;for(const u of D.u)if(u.hp>0&&u.side!=b.side&&!(u.dep>0)&&!u.inv){const d=dDist(u,b)-DU[u.k].r;if(d<=bd){bd=d;t=u}}
  if(t){b.cd=b.rate;dFire(b,t,b.dmg,'trait')}}
 // projectiles
 D.pr=D.pr.filter(p=>{dSrc=p.src||(p.kind=='volee'?'fleches':p.kind=='amphore'?'amphore':null);if(p.kind=='rocher'||p.kind=='amphore'||p.kind=='volee'){p.p+=dt/p.dur;p.x=p.x0+(p.x1-p.x0)*p.p;p.y=p.y0+(p.y1-p.y0)*p.p;if(p.kind=='amphore'&&Math.random()<.7)dPart(p.x,p.y-4*140*p.p*(1-p.p),1,{v:20,l:.4,s:6,c:['#ff8a2a','#ffd35a']});if(p.p>=1){dLand(p);return false}return true}
  const t=p.t,tx=t.x,ty=t.y-(t.bldg?30:DU[t.k].fly?18:10),dx=tx-p.x,dy=ty-p.y,l=Math.hypot(dx,dy);p.a=Math.atan2(dy,dx);
  if(l<=p.sp*dt+6||t.hp<=0){if(t.hp>0||p.spl){if(p.spl){dSplash(p.side,tx,t.y,p.spl,p.dmg,1,{slow:p.slow,air:p.kind!='rocher'});dS(p.kind=='feu'?'boom':'hit',tx,{v:.3})}else{dHit(t,p.dmg,p.side);if(p.slow&&!t.bldg)t.slow=p.slow;if(!t.bldg)dS('hit',tx,{v:.4})}
    dPart(tx,ty,p.spl?10:4,{v:80,l:.25,s:3,c:p.kind=='glace'?['#c8f4ff','#7fd8ff']:p.kind=='feu'?['#ffb347','#ff6a1f']:['#fff6c8','#ffffff']})}return false}p.x+=dx/l*p.sp*dt;p.y+=dy/l*p.sp*dt;return true});
 // écartement
 const L=D.u.filter(u=>u.hp>0&&!u.inv);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!!DU[a.k].fly!=!!DU[b.k].fly)continue;const d=dDist(a,b),m=(DU[a.k].r+DU[b.k].r)*.8;if(d>0&&d<m){const ba=DU[a.k].b,bb=DU[b.k].b;if(ba&&bb)continue;const p=(m-d)/2/d,fa=ba?0:bb?2:1,fb=bb?0:ba?2:1;
   const ox=(b.x-a.x)*p,oy=(b.y-a.y)*p;a.x-=ox*fa;a.y-=oy*fa;b.x+=ox*fb;b.y+=oy*fb}}
 for(const u of D.u)if(u.hp<=0)dDie(u);
 D.u=D.u.filter(u=>u.hp>0);for(const s of[0,1])if(D.br[s])dAI(s,dt);
 const crowns=s=>D.b.filter(b=>b.side!=s&&b.hp<=0).reduce((n,b)=>n+(b.kind=='king'?3:1),0);D.cr=[Math.min(3,crowns(0)),Math.min(3,crowns(1))];
 const kingDown=D.b.some(b=>b.kind=='king'&&b.hp<=0);
 if(D.ot&&D.cr[0]!=D.cr[1]&&!kingDown){dFinish(D.cr[0]>D.cr[1]?'win':'lose',D.cr[0]>D.cr[1]?'Mort subite : vous abattez la première tour !':'Mort subite : l’adversaire abat la première tour.');return}
 if(kingDown){dFinish(D.cr[0]>D.cr[1]?'win':'lose',D.cr[0]>D.cr[1]?'Temple adverse détruit : victoire éclatante !':'Votre temple est tombé.');return}
 if(D.t<=0){if(!D.ot&&D.cr[0]==D.cr[1]){D.ot=true;D.t=DOT;D.x2=true;D.ban={t:'Mort subite !',l:2,c:'#ff6bd0'};dS('alarm',DW/2);return}
  if(D.cr[0]!=D.cr[1]){dFinish(D.cr[0]>D.cr[1]?'win':'lose','');return}
  const lo=s=>Math.min(...D.b.filter(b=>b.side==s&&b.hp>0).map(b=>b.hp/b.max)),p0=lo(0),p1=lo(1);
  dFinish(p0>p1+.005?'win':p1>p0+.005?'lose':'draw',`Fin de la mort subite : départage à la tour la plus abîmée de chaque camp, ${Math.round(p0*100)} % pour vous contre ${Math.round(p1*100)} % pour l’adversaire.`)}}
function dFinish(r,why){D.over=r;D.why=why;D.ban={t:{win:'Victoire !',lose:'Défaite',draw:'Égalité'}[r],l:99,c:r=='win'?'#ffd35a':'#fff'};if(!D.sim)duelEnd()}
function dPlay(side,i,x,y){const hand=side?D.ai.hand:D.hand,q=side?D.ai.q:D.q,k=hand[i];if(!k||D.a[side]<DU[k].cost||!dOk(side,k,x,y))return false;
 D.a[side]-=DU[k].cost;D.spent[side]+=DU[k].cost;if(!side)D.used[k]=(D.used[k]||0)+1;dSpawn(side,k,x,y);dS(DU[k].spell?'cast':'deploy',x,{v:side?.55:1});q.push(k);hand[i]=q.shift();return true}
// ---- IA : un même cerveau pour les deux camps (raisonne comme le camp de droite, coordonnées miroir pour la gauche)
// défense par contre adapté (air, nuée, colosse, attaquant de bâtiments), sorts rentables, poussées avec soutien, pas de gaspillage d'ardeur
function dUV(u){const s=DU[u.k];return (u.k=='recrue'?.45:s.cost/(s.cnt||1))*Math.max(.2,u.hp/u.max)}
function dAI(s,dt){const br=D.br[s];br.cd-=dt;if(br.cd>0||D.start>0||D.over)return;
 const sk=br.sk??(D.fair||s==0?.75:D.ed),fair=br.sk==null&&(D.fair||s==0);br.cd=fair?rnd(.4,.6):rnd(.35,.8)*(1.45-.8*sk);
 if(!fair&&Math.random()<.3*(1-sk)*(1-sk)){br.cd+=rnd(.4,1.4)*(1-sk);return}// hésitation d’un adversaire moins fort
 const X=x=>s?x:DW-x,hand=s?D.ai.hand:D.hand,el=D.a[s],lm=k=>dMul(D.lv[s][k]);
 const aff=hand.map((k,i)=>({k,i,s:DU[k]})).filter(o=>o.k&&o.s.cost<=el);
 const foes=D.u.filter(u=>u.side!=s&&u.hp>0&&!u.gone),mine=D.u.filter(u=>u.side==s&&u.hp>0);
 const fxOf=u=>X(u.x),deep=l=>towDown(1-s,l);
 const put=(o,fx,y,free)=>{y=Math.max(DY[0]+6,Math.min(DY[1]-6,y));if(!o.s.spell&&!free){const l=y<DMID?0:1;fx=Math.max(deep(l)&&!o.s.b?470:DRIV[1]+16,Math.min(DW-44,fx))}
  if(dPlay(s,o.i,X(fx),y)){br.last=o.k;return true}return false};
 // 1. sorts de dégâts : groupe rentable (en tenant compte du trajet des projectiles) ou tour à achever
 for(const o of aff.filter(o=>o.s.spell&&o.s.dmg)){const dm=o.s.dmg*lm(o.k),lead=o.k=='foudre'?0:o.k=='fleches'?.6:.75;
  let best=null,bv=0;for(const u of foes){if(u.dep>.6)continue;const g=foes.filter(v=>dDist(u,v)<o.s.rad*.8);
   const near=mine.some(m=>!DU[m.k].b&&fxOf(m)<DRIV[0]&&dDist(m,u)<260),val=g.reduce((n,v)=>n+dUV(v)*(v.hp<=dm?1:.35*dm/v.hp),0)*(near?1.35:1)+(D.b.some(b=>b.side!=s&&b.hp>0&&dDist(b,u)<o.s.rad)?o.s.cost*.25:0);if(val>bv){bv=val;best=g}}
  if(best&&bv>=o.s.cost+.6-.4*(el>=9)){let cx=0,cy=0;for(const v of best){const vs=DU[v.k],mv=v.mv&&!vs.b?vs.spd*lead:0;cx+=X(v.x)+mv;cy+=v.y}if(put(o,cx/best.length,cy/best.length))return}
  const tw=D.b.find(b=>b.side!=s&&b.hp>0&&b.hp<=dm*(o.s.tw||.3));if(tw&&put(o,X(tw.x),tw.y))return}
 // 2. défense
 const th=foes.filter(u=>{const c=DU[u.k],f=fxOf(u);return c.b?f>520:f>(c.fly||c.spd>=75||c.jump?DRIV[0]-40:DRIV[1]+60)||u.dep>0&&f>DRIV[1]});
 if(th.length&&!(!fair&&Math.random()<.5*Math.pow(1-sk,1.6))){const lv=[0,0];for(const u of th)lv[u.y<DMID?0:1]+=dUV(u)*(1+Math.max(0,fxOf(u)-800)/600);const l=lv[0]>=lv[1]?0:1;
  const T=th.filter(u=>(u.y<DMID?0:1)==l||DU[u.k].b),val=T.reduce((n,u)=>n+dUV(u),0),lead=T.slice().sort((a,b)=>fxOf(b)-fxOf(a))[0];
  const myDef=mine.filter(u=>DU[u.k].tg!='b'&&(u.y<DMID?0:1)==l&&fxOf(u)>DRIV[0]-40).reduce((n,u)=>n+dUV(u),0);
  const towOK=D.b.some(b=>b.side==s&&b.kind=='tow'&&b.lane==l&&b.hp>b.max*.25),small=val<=1.3&&!T.some(u=>DU[u.k].tg=='b'||u.max>900||DU[u.k].b);
  if(lead&&val>myDef*.85+.4&&!(small&&towOK)){const air=T.filter(isFly).length,gnd=T.length-air,thp=T.reduce((n,u)=>n+u.hp,0),tdps=T.reduce((n,u)=>n+DU[u.k].dmg*u.lm/DU[u.k].rate,0),ls=DU[lead.k];
   const sc=o=>{const c=o.s;if(c.spell||c.tg=='b')return -1;if(c.b&&(c.ro=='siege'||!gnd))return -1;if(air&&!gnd&&c.tg!='a')return -1;
    const m=lm(o.k),n=c.cnt||1,area=c.spl||c.ring||c.chain?Math.min(3,1+(T.length-1)*.45):1,hitsAir=c.tg=='a'?1:gnd/T.length;
    const dps=c.dmg*m/c.rate*n*area*hitsAir,ehp=(c.hp*m+(c.sh||0))*n*(c.life?.8:1);
    let v=Math.min(2,dps*9/(thp+1))+Math.min(1.4,ehp/(tdps*7+1));if(ls.tg=='b'&&c.b)v+=1.3;if(air&&c.tg=='a')v+=.6;if(T.length>=4&&(c.spl||c.ring||c.chain))v+=.7;if(T.length>=4&&n==1&&!area)v-=.4;
    if(lead.max>2500&&c.dmg*m/c.rate>230)v+=.5;if(c.cost>val+2.5)v-=.35*(c.cost-val-2.5);return v/(c.cost+1.6)};
   const c=aff.map(o=>({o,v:sc(o)})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v)[0];
   if(c){const o=c.o,lf=fxOf(lead),ranged=o.s.rng>=150;let fx,y=lead.y;
    if(o.s.b){fx=1185;y=DMID+(l?30:-30)}else if(ranged){fx=Math.max(lf+170,1300);y=DLANE[l]+(l?40:-40)}else if(lf<1060){fx=Math.min(1170,lf+230);y=DLANE[l]}else{fx=lf+(ls.tg=='b'?45:25);y=lead.y+(lead.y<DLANE[l]?18:-18)}
    if(put(o,fx,y))return}}}
 // 3. soutien de la poussée en cours, sorts de soin et de bouclier
 const push=mine.filter(u=>!DU[u.k].b&&fxOf(u)<1180).sort((a,b)=>fxOf(a)-fxOf(b)),pv=push.reduce((n,u)=>n+dUV(u),0);
 for(const o of aff.filter(o=>o.s.spell&&(o.s.heal||o.s.shield))){let best=null,bv=0;for(const u of mine){if(DU[u.k].b)continue;const g=mine.filter(v=>!DU[v.k].b&&dDist(u,v)<o.s.rad*.85);
   const val=o.s.heal?g.reduce((n,v)=>n+Math.min(v.max-v.hp,o.s.heal*lm(o.k))/v.max*dUV(v)/Math.max(.2,v.hp/v.max),0):g.filter(v=>!(v.sh>0)&&(foes.some(f=>dDist(f,v)<220)||D.b.some(b=>b.side!=s&&b.hp>0&&dDist(b,v)<400))).reduce((n,v)=>n+dUV(v)*.5,0);
   if(val>bv){bv=val;best=u}}if(best&&bv>=o.s.cost*.9&&put(o,X(best.x),best.y))return}
 const tank=push.find(u=>{const c=DU[u.k];return (c.ro=='tank'||c.ro=='win'||u.max>1500)&&fxOf(u)>DRIV[0]-260})||(pv>=3.5&&push[0]&&fxOf(push[0])<DRIV[1]+80&&fxOf(push[0])>DRIV[0]-200?push[0]:null);
 if(tank&&(br.sup||0)<2&&el>=3){const tl=tank.y<DMID?0:1,lf=fxOf(tank),sup=aff.filter(o=>!o.s.spell&&!o.s.b&&o.s.tg!='b'&&['sup','swarm','dps','mini','air'].includes(o.s.ro)).sort((a,b)=>(b.s.ro=='sup')-(a.s.ro=='sup')||a.s.cost-b.s.cost)[0];
  if(sup&&el>=sup.s.cost+(D.x2?0:1)&&put(sup,lf>DRIV[1]?lf+70:DRIV[1]+20,DLANE[tl])){br.sup=(br.sup||0)+1;return}}
 // 4. attaque : grosse carte quand l'ardeur est pleine (ou presque), dans le couloir le plus faible
 const oe=D.a[1-s]*(fair?1:.6+.4*sk)+(fair?0:(1-sk)*2),hasWC=(s?D.dk[1]:D.dk[0]).some(k=>['win','siege','tank'].includes(DU[k].ro));
 const wc=aff.filter(o=>!o.s.spell&&(o.s.ro=='win'||o.s.ro=='siege'||o.s.ro=='tank')).sort((a,b)=>a.s.cost-b.s.cost)[0];
 let thr=wc?Math.min(9,wc.s.cost+(D.x3?.5:D.x2?1.5:wc.s.cost>=6?3:2.5)):D.x3?5:D.x2?7:9;if(wc&&wc.s.jump&&wc.s.tg=='b'){thr=Math.max(thr,D.x2?7:8);if(oe>=6)thr=9.3}if(wc&&oe<3)thr=wc.s.cost+.5;
 if(el>=thr&&!th.length||el>=9.6){br.sup=0;
  const tw=[0,1].map(l=>{const b=D.b.find(b=>b.side!=s&&b.kind=='tow'&&b.lane==l);return b.hp<=0?-1:b.hp/b.max});
  const fl=[0,1].map(l=>foes.filter(u=>(u.y<DMID?0:1)==l).reduce((n,u)=>n+dUV(u),0));
  if(br.lane==null||Math.random()<.3)br.lane=tw[0]+fl[0]*.08<tw[1]+fl[1]*.08?0:tw[1]+fl[1]*.08<tw[0]+fl[0]*.08?1:(Math.random()*2|0);let l=br.lane;
  const pr={win:4,tank:4,siege:3.5,air:2.5,dps:1.5,mini:1.4,sup:1,swarm:.9,bld:-1};
  const opts=aff.filter(o=>!o.s.spell&&!(o.s.b&&o.s.ro=='bld')).sort((a,b)=>(pr[b.s.ro]||0)-(pr[a.s.ro]||0)||b.s.cost-a.s.cost);let o=opts[0];if(o&&o.s.jump&&o.s.tg=='b'){const bl=[0,1].map(k=>foes.some(u=>DU[u.k].b&&(u.y<DMID?0:1)==k));if(bl[l]&&!bl[1-l])l=1-l}
  if(!o&&el>=9.6)o=aff.filter(o=>!o.s.spell).sort((a,b)=>a.s.cost-b.s.cost)[0];if(!o)return;
  const c=o.s;let fx,y=DLANE[l];if(deep(l)&&!c.b){fx=560}else if(c.b){fx=DRIV[1]+22}else if(c.spd<=50&&c.cost>=5&&!D.x2){fx=DW-60;y=DLANE[l]+(l?-50:50)}else fx=DRIV[1]+20;
  put(o,fx,y);return}
 // 5. cycle : sans carte d'attaque en main, jouer une petite carte à l'arrière pour la faire revenir
 if(!wc&&hasWC&&!th.length&&el>=(D.x2?5:7)){const o=aff.filter(o=>!o.s.spell&&!o.s.b&&o.s.cost<=3).sort((a,b)=>a.s.cost-b.s.cost)[0];
  if(o){const l=br.lane??(Math.random()*2|0);put(o,DW-70,DLANE[l]+(l?-60:60))}}}
function duelEnd(){const cr=D.cr[0],g=D.over=='win'?mgG('duel',cr>=3?1.2:1):D.over=='draw'?mgG('duel',.3):cr?mgG('duel',.15):0;D.gain=mgPay('duel',g,'Duel des Hérauts',D.over=='win'?'win':D.over=='draw'?'draw':'lose');
 const P=dP(),t0=dTier(),dt=D.over=='win'?28+cr*3:D.over=='lose'?-Math.max(0,Math.min(18,P.tr-DTIER[t0].min)):0;P.tr+=dt;P.best=Math.max(P.best,P.tr);if(D.over=='win')P.w++;if(D.over=='lose')P.l++;D.dtr=dt;D.delo=eloUpd('duel',D.over=='win'?1:D.over=='lose'?0:.5,D.opp&&D.opp.oe);
 if(D.over=='win')D.chest=dChestGive()||'full';const bx=D.over=='win'?6:D.over=='draw'?4:2;D.xp=[];for(const k of P.deck){const n=bx+2*Math.min(5,D.used[k]||0);D.xp.push([k,n,dXp(k,n)])}const t1=dTier();if(t1>t0){D.up=t1;sx('fanfare',{dl:1.4})}saveW();sx(D.over=='win'?'win':D.over=='draw'?'ok':'lose');setTimeout(duelBar,1400)}
// ---- affichage
function duelOpen(){closeM();duelNew();let el=$('#duel');if(!el){el=document.createElement('div');el.id='duel';document.body.appendChild(el)}
 el.innerHTML=`<div class="dhead"><h2>Le Duel des Hérauts</h2><span class="sub">Glissez une carte sur l’arène, ou cliquez la carte puis l’endroit voulu · touches 1 à 4 (ou A Z E R) pour choisir, la même touche ou Espace pour poser sous la souris · Échap pour annuler · 3 min, puis mort subite si égalité</span><button class="mini" data-duel="quit">Quitter</button></div><canvas id="dcv" width="${DW}" height="${DH}"></canvas><div class="dbar" id="dbar"></div>`;
 duelBar();dRun()}
let dGen=0;function dRun(){const g=++dGen;D.last=performance.now();const f=now=>{if(g!==dGen||!D||!$('#duel'))return;if(duelFrame(now))requestAnimationFrame(f)};requestAnimationFrame(f)}
function duelFrame(now){const dt=Math.min(.05,(now-D.last)/1000);D.last=now;dStep(dt);duelDraw();
 const af=$('#dafill');if(af)af.style.width=(D.a[0]/DMAXA*100)+'%';const an=$('#danum');if(an)an.textContent=Math.floor(D.a[0]);const ax=$('#dax'),xs=D.x3?'×3':D.x2?'×2':'';if(ax&&ax.textContent!=xs)ax.textContent=xs;
 const hs=D.hand.join()+D.q[0];if(hs!==D.hs){D.hs=hs;if(!D.over)duelBar()}if(Math.floor(D.a[0])!==D.la){D.la=Math.floor(D.a[0]);$$('.dcard').forEach(c=>{const k=D.hand[+c.dataset.dcard];c.classList.toggle('off',!k||D.a[0]<DU[k].cost)})}
 return !D.over||D.endT<3}
const dImgs={};function dI(src){if(!src)return null;let i=dImgs[src];if(!i){i=new Image();i.src=src;dImgs[src]=i}return i.complete&&i.naturalWidth?i:null}
function dZone(x){const s=D.sel!=null?D.hand[D.sel]:null;if(!s||DU[s].spell)return;const bd=DU[s].b;x.save();x.fillStyle='rgba(61,123,217,.14)';x.strokeStyle='rgba(120,170,255,.8)';x.setLineDash([12,8]);x.lineWidth=3;
 const R=(a,b,c,d)=>{x.fillRect(a,b,c,d);x.strokeRect(a,b,c,d)};R(40,DY[0],DRIV[0]-52,DY[1]-DY[0]);if(!bd)for(const l of [0,1])if(towDown(1,l))R(DRIV[1]+12,l?DMID:DY[0],1150-DRIV[1]-12,l?DY[1]-DMID:DMID-DY[0]);x.restore()}
const dImK=(k,side)=>{const s=DU[k];return s&&s.img=='dt_tow'?'dt_tow_'+(side?'r':'b'):s&&s.img||'du_'+k};
const dFr=r=>{const a=A('dx_carte_'+r)||A('dx_carte');return a?`background-image:url(${a})`:''};
// planches animées (repos, pas, pas, attaque), de profil tournées vers la droite ; k : échelle de la pose au repos
const DAF={h1:1,h2:1,h3:1,h4:1.01,milice:1.06,frondeur:1.02,archer:1,recrue:1.17,hoplite:1.11,epee:1.22,porteur:1.1,cor:1.01,h5:1.31,h6:1.01,centaure:1.02,cavalier:1.02,cyclope:1,colosse:1,taureau:1,bete:1,char:1,belier:1,griffon:1.12,aigle:1};
function dAnim(x,u,cx,cy,w,alpha,flash,T){const im=dI(A('da_'+u.k));if(!im)return false;const s=DU[u.k],f=u.at>0?3:u.mv||s.fly?1+(Math.floor(T*(s.fly?5:6.5)+u.ph)&1):0,dir=u.fdir||(u.side?-1:1),k=DAF[u.k]||1,dh=w*k*1.18,dw=dh*1.4;
 x.save();x.globalAlpha=alpha;if(flash)x.filter='brightness(2.3)';x.translate(cx,0);if(dir<0)x.scale(-1,1);x.drawImage(im,f*420,0,420,300,-dw/2,cy+w*.08-dh*290/300,dw,dh);x.restore();return true}
function dSprite(x,k,side,cx,cy,w,alpha,flash){const im=dI(A(dImK(k,side)));if(!im)return false;x.save();x.globalAlpha=alpha;if(flash)x.filter='brightness(2.3)';if(side){x.translate(cx,0);x.scale(-1,1);x.translate(-cx,0)}x.drawImage(im,cx-w/2,cy-w*.85,w,w);x.restore();return true}
function duelDraw(){const cv=$('#dcv');if(!cv)return;const x=cv.getContext('2d'),T=performance.now()/1000;x.save();
 if(D.shake>0)x.translate(rnd(-D.shake,D.shake)*.6,rnd(-D.shake,D.shake)*.6);
 const bg=dI(A('duel_arena_'+D.tier)||A('duel_arena'));if(bg)x.drawImage(bg,0,0,DW,DH);else{x.fillStyle='#8fae5a';x.fillRect(0,0,DW,DH);x.fillStyle='#3aa6b9';x.fillRect(DRIV[0],0,DRIV[1]-DRIV[0],DH)}
 dZone(x);
 for(const z of D.zn){const q=Math.min(1,z.t),pu=1+Math.sin(T*5)*.04;x.fillStyle=`rgba(255,70,140,${.16*q})`;x.strokeStyle=`rgba(255,90,160,${.6*q})`;x.lineWidth=3;x.setLineDash([10,8]);x.beginPath();x.ellipse(z.x,z.y,z.r*pu,z.r*.55*pu,0,0,7);x.fill();x.stroke();x.setLineDash([])}
 // bâtiments et unités triés par profondeur
 const ents=D.b.map(b=>({b,y:b.y})).concat(D.u.map(u=>({u,y:u.y+(DU[u.k].fly?1000:0)}))).sort((a,b)=>a.y-b.y);
 for(const e of ents){if(e.b){const b=e.b,im=dI(A('dt_'+b.kind+'_'+(b.side?'r':'b'))),w=b.r*(b.kind=='king'?3.2:2.9);
   if(b.hp<=0){const ru=dI(A('dx_ruine'));if(ru)x.drawImage(ru,b.x-w*.45,b.y-w*.35,w*.9,w*.6);else{x.fillStyle='#0004';x.beginPath();x.ellipse(b.x,b.y+12,b.r*1.1,b.r*.5,0,0,7);x.fill();x.fillStyle='#8c8070';for(let i=0;i<7;i++){x.beginPath();x.arc(b.x+Math.cos(i*2.4)*b.r*.7,b.y+8+Math.sin(i*2.4)*b.r*.3,6+i%3*3,0,7);x.fill()}}continue}
   x.fillStyle='#0003';x.beginPath();x.ellipse(b.x,b.y+w*.2,w*.42,w*.14,0,0,7);x.fill();
   if(im){x.save();if(b.fl>0)x.filter='brightness(1.6)';x.drawImage(im,b.x-w/2,b.y-w*.72,w,w);x.restore()}else{x.fillStyle='#efe6d2';x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill()}
   if(b.kind=='king'&&!b.act){x.fillStyle='#0008';x.font='bold 15px sans-serif';x.textAlign='center';x.fillText('💤',b.x+w*.3,b.y-w*.55)}
   dBarHp(x,b.x,b.y-w*.78,b.r*1.9,b.hp/b.max,DCOL[b.side],Math.ceil(b.hp));continue}
  const u=e.u,s=DU[u.k],r=s.r,bd=!!s.b,fy=s.fly?22+Math.sin(T*4+u.ph)*4:0,bob=u.mv&&!s.fly&&!bd?Math.abs(Math.sin(T*(u.charging?16:9)+u.ph))*-4:0,lg=u.lg>0?Math.sin(u.lg/.16*Math.PI)*9:0;
  const cx=u.x+(u.lgx||0)*lg,cy=u.y+(u.lgy||0)*lg,drop=u.dep>0?Math.min(1,u.dep):0;
  if(u.rage>0){x.fillStyle='rgba(255,60,130,.28)';x.beginPath();x.ellipse(u.x,u.y+r*.55,r*1.6,r*.66,0,0,7);x.fill()}
  if(u.slow>0){x.fillStyle='rgba(130,215,255,.32)';x.beginPath();x.ellipse(u.x,u.y+r*.55,r*1.4,r*.58,0,0,7);x.fill()}
  x.fillStyle='#0004';x.beginPath();x.ellipse(u.x,u.y+r*.55,r*.95*(s.fly?.7:1),r*.38*(s.fly?.7:1),0,0,7);x.fill();
  x.strokeStyle=u.charging?'#ffd35a':DCOL[u.side];x.lineWidth=u.charging?4:3;x.globalAlpha=.85;x.beginPath();x.ellipse(u.x,u.y+r*.55,r*1.05,r*.42,0,0,7);x.stroke();x.globalAlpha=1;
  if(u.charging&&Math.random()<.4)dPart(u.x,u.y+r*.5,1,{v:30,l:.45,s:6,grow:12,c:['#e9dcc0aa','#d8c6a0aa']});
  const w=(bd?r*3.3:r*4.2)*(1+drop*.5);if(!dAnim(x,u,cx,cy+r*.55+bob*.5-fy-drop*60,w,(1-drop*.5)*(u.inv?.45:1),u.fl>0,T)&&!dSprite(x,u.k,u.side,cx,cy+r*.55+bob-fy-drop*60,w,(1-drop*.5)*(u.inv?.45:1),u.fl>0)){x.fillStyle=DCOL[u.side];x.beginPath();x.arc(cx,cy-fy,r,0,7);x.fill()}
  if(u.inv){x.strokeStyle='#ffffff88';x.lineWidth=2;for(let i=0;i<3;i++){x.beginPath();x.moveTo(u.x-(u.side?-1:1)*(18+i*10),u.y-r*1.5+i*8);x.lineTo(u.x-(u.side?-1:1)*(40+i*14),u.y-r*1.5+i*8);x.stroke()}}
  if(u.stun>0){x.fillStyle='#ffe066';x.font='bold 16px sans-serif';x.textAlign='center';for(let i=0;i<3;i++){const a=T*6+i*2.09;x.fillText('✦',u.x+Math.cos(a)*r*.9,u.y-r*3.1-fy+Math.sin(a)*5)}}
  if(u.slow>0){x.fillStyle='#bfefff';x.font='bold 15px sans-serif';x.textAlign='center';x.fillText('❄',u.x+r,u.y-r*2.6-fy)}
  if(u.dep>1){const p=1-(u.dep-1)/((s.dep||1)-1||1);x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(u.x,u.y-r*2,13,-1.57,-1.57+p*6.283);x.stroke()}
  if(u.sh>0){const sh=dI(A('du_bouclier'));if(sh){const ww=r*3;x.globalAlpha=.5+Math.sin(T*6)*.1;x.drawImage(sh,u.x-ww/2,u.y-ww*.85-fy,ww,ww*.8);x.globalAlpha=1}}
  if(u.hp<u.max||u.sh>0||bd)dBarHp(x,u.x,u.y-(bd?r*2.7:r*3.3)-fy,r*1.7,u.hp/u.max,DCOL[u.side])}
 for(const f of D.fx)if(f.t=='ghost'){x.globalAlpha=f.l*1.6;dSprite(x,f.k,f.side,f.x,f.y-(.5-f.l)*50,DU[f.k].r*4.2,f.l*1.6,false);x.globalAlpha=1}
 // projectiles
 for(const p of D.pr){if(p.kind=='rocher'||p.kind=='amphore'){const h=4*(p.kind=='rocher'?130:170)*p.p*(1-p.p);x.fillStyle='#0004';x.beginPath();x.ellipse(p.x,p.y,10,4,0,0,7);x.fill();
   const im=dI(A(p.kind=='amphore'?'du_amphore':'dx_rocher'));if(p.kind=='amphore'&&im){x.save();x.translate(p.x,p.y-h);x.rotate(p.p*8);x.drawImage(im,-22,-22,44,44);x.restore()}else{x.fillStyle='#7d7064';x.strokeStyle='#4b4038';x.lineWidth=2;x.beginPath();x.arc(p.x,p.y-h,10,0,7);x.fill();x.stroke()}continue}
  if(p.kind=='volee'){const h=600*p.p*(1-p.p),a=Math.atan2((p.y1-p.y0)-600*(1-2*p.p),p.x1-p.x0),fl=dI(A('br_fleche'));x.fillStyle='#0003';x.beginPath();x.ellipse(p.x,p.y,30,10,0,0,7);x.fill();
   for(let i=0;i<7;i++){x.save();x.translate(p.x+Math.cos(i*2.4)*16*(i%3),p.y-h+Math.sin(i*2.4)*10*(i%3));x.rotate(a);if(fl)x.drawImage(fl,-16,-5,32,10);else{x.strokeStyle='#5b3a26';x.lineWidth=2.4;x.beginPath();x.moveTo(-14,0);x.lineTo(8,0);x.stroke()}x.restore()}continue}
  if(p.kind=='feu'||p.kind=='glace'||p.kind=='orbe'){const c={feu:['#ffdd66','#ff6a1f'],glace:['#e8fbff','#59c8ff'],orbe:['#fff6c8','#ffc23a']}[p.kind],g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,13);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]+'00');
   x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,13,0,7);x.fill();x.fillStyle=c[0];x.beginPath();x.arc(p.x,p.y,4.5,0,7);x.fill();if(Math.random()<.6)dPart(p.x,p.y,1,{v:15,l:.3,s:4,c:[c[1]]});continue}
  x.save();x.translate(p.x,p.y);x.rotate(p.a||0);if(p.kind=='pierre'){x.fillStyle='#8a8178';x.beginPath();x.arc(0,0,5,0,7);x.fill()}
  else{const L2=p.kind=='trait'?26:20;x.strokeStyle='#5b3a26';x.lineWidth=p.kind=='trait'?3:2.4;x.beginPath();x.moveTo(-L2,0);x.lineTo(0,0);x.stroke();x.fillStyle='#d9d9d9';x.beginPath();x.moveTo(4,0);x.lineTo(-4,-4);x.lineTo(-4,4);x.fill();x.strokeStyle='#e8e0d0';x.lineWidth=2;x.beginPath();x.moveTo(-L2,0);x.lineTo(-L2-5,-4);x.moveTo(-L2,0);x.lineTo(-L2-5,4);x.stroke()}x.restore()}
 // effets de sorts
 for(const f of D.fx){if(f.t=='ghost')continue;const p=f.l/(f.ml||1);
  if(f.t=='boom'||f.t=='dust'){const im=dI(A(f.t=='boom'?'dx_explosion':'dx_poussiere'));const w=f.s*(f.t=='boom'?.45+(1-p)*.75:.55+(1-p)*.7);if(im){x.globalAlpha=f.t=='boom'?Math.min(1,p*1.8):p*.75;x.drawImage(im,f.x-w/2,f.y-w*(f.t=='boom'?.6:.55),w,w);x.globalAlpha=1}continue}
  if(f.t=='crown'){const im=dI(A('dx_couronne_'+(f.side?'b':'r')));const w=70+(1-p)*30,y=f.y-(1-p)*70;x.globalAlpha=Math.min(1,p*2);if(im)x.drawImage(im,f.x-w/2,y-w/2,w,w*.75);x.globalAlpha=1;continue}
  if(f.t=='zone')continue;
  if(f.t=='chain'){x.save();x.strokeStyle=`rgba(190,225,255,${p})`;x.lineWidth=3;x.shadowColor='#8cf';x.shadowBlur=14;x.beginPath();for(let i=0;i<f.pts.length-1;i++){const a=f.pts[i],b=f.pts[i+1];x.moveTo(a.x,a.y);for(let j=1;j<6;j++)x.lineTo(a.x+(b.x-a.x)*j/6+rnd(-9,9),a.y+(b.y-a.y)*j/6+rnd(-9,9));x.lineTo(b.x,b.y)}x.stroke();x.restore();continue}
  if(f.t=='ring'){x.strokeStyle=`rgba(255,220,120,${p})`;x.lineWidth=5;x.beginPath();x.ellipse(f.x,f.y,f.rad*(1.1-p*.5),f.rad*(1.1-p*.5)*.55,0,0,7);x.stroke();continue}
  if(f.t=='volee'){x.fillStyle=`rgba(80,55,35,${p*.25})`;x.beginPath();x.ellipse(f.x,f.y,f.rad,f.rad*.55,0,0,7);x.fill();x.strokeStyle=`rgba(91,58,38,${p})`;x.lineWidth=2.5;
   for(let i=0;i<16;i++){const d=((i*37)%10+1)/11,ax=f.x+Math.cos(i*2.39)*f.rad*.85*d,ay=f.y+Math.sin(i*2.39)*f.rad*.47*d;x.beginPath();x.moveTo(ax,ay);x.lineTo(ax-6,ay-15);x.stroke()}continue}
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
 x.fillStyle='#0009';x.beginPath();x.roundRect(DW/2-90,10,180,50,14);x.fill();x.font='bold 30px sans-serif';x.fillStyle=tm<=10&&!D.over?'#ff6a5a':D.x2?'#e3a6ff':'#fff';x.fillText(s,DW/2,46);if(D.ot||D.x2){x.fillStyle='#0009';x.beginPath();x.roundRect(DW/2-95,64,190,24,10);x.fill();x.font='bold 15px sans-serif';x.fillStyle=D.ot?'#ff8fd8':'#e3a6ff';x.fillText((D.ot?'Mort subite · ':'')+'ardeur ×'+(D.x3?3:2),DW/2,81)}
 const crown=(cx,n,col,side)=>{const im=dI(A('dx_couronne_'+side));for(let i=0;i<3;i++){if(im){x.globalAlpha=i<n?1:.32;x.drawImage(im,cx+(i-1)*44-20,22,40,30);x.globalAlpha=1}else{x.font='bold 30px serif';x.fillStyle=i<n?col:'#ffffff30';x.fillText('♛',cx+(i-1)*32,46)}}};
 x.fillStyle='#0009';x.beginPath();x.roundRect(DW/2-300,14,190,42,12);x.roundRect(DW/2+110,14,190,42,12);x.fill();crown(DW/2-205,D.cr[0],'#8fb8ff','b');crown(DW/2+205,D.cr[1],'#ff8f7a','r');
 if(D.ban&&D.ban.l>0){const p=Math.min(1,D.ban.l*2),sc=1+Math.max(0,(D.ban.l>.8?0:0));x.globalAlpha=p;x.font=`bold ${D.ban.t.length<3?120:68}px sans-serif`;x.lineWidth=8;x.strokeStyle='#000c';x.strokeText(D.ban.t,DW/2,DH/2+20);x.fillStyle=D.ban.c||'#ffd35a';x.fillText(D.ban.t,DW/2,DH/2+20);x.globalAlpha=1}}
function dGhost(x){const k=D.sel!=null?D.hand[D.sel]:null;if(!k||!D.m||D.over)return;const s=DU[k],ok=dOk(0,k,D.m.x,D.m.y),afford=D.a[0]>=s.cost;x.save();
 if(s.spell){x.strokeStyle=ok?'#ffffffcc':'#ff5a4acc';x.fillStyle=ok?'#ffffff22':'#ff5a4a22';x.lineWidth=3;x.beginPath();x.arc(D.m.x,D.m.y,s.rad,0,7);x.fill();x.stroke()}
 else{if(s.pj||s.rng>60){x.strokeStyle='#ffffff55';x.setLineDash([8,8]);x.lineWidth=2;x.beginPath();x.arc(D.m.x,D.m.y,s.rng,0,7);x.stroke();x.setLineDash([])}
  const n=s.cnt||1;if(s.minR){x.strokeStyle='#ff5a4a66';x.setLineDash([6,8]);x.lineWidth=2;x.beginPath();x.arc(D.m.x,D.m.y,s.minR,0,7);x.stroke();x.setLineDash([])}
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n+.5,o=n>1?s.r*1.35:0;if(!dSprite(x,k,0,D.m.x+Math.cos(a)*o,D.m.y+Math.sin(a)*o+s.r*.55,s.r*4.2,ok?.6:.3,false)){x.fillStyle='#3d7bd988';x.beginPath();x.arc(D.m.x,D.m.y,s.r,0,7);x.fill()}}
  if(!ok){x.strokeStyle='#ff5a4a';x.lineWidth=4;x.beginPath();x.moveTo(D.m.x-16,D.m.y-16);x.lineTo(D.m.x+16,D.m.y+16);x.moveTo(D.m.x+16,D.m.y-16);x.lineTo(D.m.x-16,D.m.y+16);x.stroke()}}
 if(!afford){x.font='bold 18px sans-serif';x.textAlign='center';x.fillStyle='#e3a6ff';x.fillText('Ardeur : '+Math.floor(D.a[0])+' / '+s.cost,D.m.x,D.m.y-s.r*3.6)}x.restore()}
function duelBar(){const el=$('#dbar');if(!el||!D)return;
 if(D.over&&D.endT>=1.2||D.over&&!$('#dcv')){const P=dP(),T=DTIER[dTier()],ch=D.chest&&D.chest!='full'?DCH[D.chest.k]:null;
  el.innerHTML=`<div class="dover ${D.over}"><div class="drib" style="${A('ui_ruban')?`background-image:url(${A('ui_ruban')})`:''}"><h3>${D.over=='win'?'Victoire !':D.over=='draw'?'Égalité':'Défaite'}</h3></div>
  <div class="dlaur" style="${A('ui_laurier')?`background-image:url(${A('ui_laurier')})`:''}"><b>${D.cr[0]} – ${D.cr[1]}</b><span>couronnes</span></div>
  <div class="dres">${D.why?`<p class="dwhy">${D.why}</p>`:''}${D.opp?`<p class="sub">Contre <b>${esc(D.opp.n)}</b> (Elo ${F(D.opp.oe)}) · votre Elo <b>${F(elo('duel').r)}</b> <span class="${D.delo>0?'okc':D.delo<0?'noc':'sub'}">(${D.delo>0?'+':''}${D.delo})</span></p>`:''}<p>🏆 <b>${F(P.tr)}</b> trophées <span class="${D.dtr>0?'okc':D.dtr<0?'noc':'sub'}">(${D.dtr>0?'+':''}${D.dtr})</span> · arène <b style="color:${T.c}">${T.n}</b></p>
  ${D.xp?`<p class="dxp">Expérience des cartes : ${D.xp.map(([k,n,u])=>`<span class="${u?'lvup':''}">${esc(DU[k].n)} +${n}${u?' · niveau '+dLv(0,k)+' !':''}</span>`).join('')}</p>`:''}
  ${D.up!=null?`<p class="dup">Nouvelle arène : ${DTIER[D.up].n} ! Adversaires plus coriaces, meilleurs coffres.</p>`:''}
  ${ch?`<p class="dchw">${IMG('ch_'+D.chest.k,'chimg sm')||IMG('ic_tresor','ri')} ${ch.n} gagné (${ch.h} h à déverrouiller).</p>`:D.chest=='full'?'<p class="sub">Vos emplacements de coffres sont pleins : ouvrez-en un au vestiaire.</p>':''}
  <p>${mgGainTxt('duel',D.gain)}</p></div>
  <div class="acts"><button class="up dbtn g" data-duel="again">Rejouer</button><button class="mini dbtn b" data-duel="quit">Vestiaire</button></div></div>`;return}
 const img=k=>A(dImK(k,0))||A('u_'+k),card=(k,i)=>{const s=DU[k];return `<button class="dcard ${D.sel===i?'sel':''} ${D.a[0]<s.cost?'off':''} ${s.spell?'spell':''}" data-dcard="${i}" style="--rc:${DRARC[s.rar]};${dFr(s.rar)}" title="${esc(dDesc(k,D.lv[0][k]))}">${img(k)?`<img src="${img(k)}" alt="" draggable="false">`:`<span class="dsp">✦</span>`}<b>${s.cost}</b><i class="dlvl">Niv. ${D.lv[0][k]}</i><span>${s.n}</span><kbd class="dkey">${i+1}</kbd></button>`};
 el.innerHTML=`${D.opp?`<div class="dopp" title="Son niveau de jeu (réflexes, erreurs, ardeur, cartes) dépend de son Elo">Contre <b>${esc(D.opp.n)}</b> · Elo ${F(D.opp.oe)} · cartes niv. ${D.opp.lv}</div>`:''}<div class="dcards">${D.hand.map(card).join('')}<div class="dnext"><span class="sub">Suivante</span>${img(D.q[0])?`<img src="${img(D.q[0])}" alt="">`:DU[D.q[0]].n}</div>
 ${A('dx_ardeur')?`<img class="dflask" src="${A('dx_ardeur')}" alt="Ardeur">`:''}<div class="dard"><div class="dafill" id="dafill"></div>${Array.from({length:DMAXA-1},(_,i)=>`<i style="left:${(i+1)*10}%"></i>`).join('')}<b id="danum">${Math.floor(D.a[0])}</b><em id="dax">${D.x3?'×3':D.x2?'×2':''}</em></div></div>`}
function dArena(e){const cv=$('#dcv');if(!cv)return null;const r=cv.getBoundingClientRect(),sc=Math.min(r.width/DW,r.height/DH),ox=r.left+(r.width-DW*sc)/2,oy=r.top+(r.height-DH*sc)/2;
 const p={x:(e.clientX-ox)/sc,y:(e.clientY-oy)/sc};p.in=p.x>=0&&p.y>=0&&p.x<=DW&&p.y<=DH;return p}
function dDrop(p){if(!D||D.over||D.sel==null||D.start>0)return;const k=D.hand[D.sel];if(D.a[0]<DU[k].cost){toast('Pas assez d’ardeur','bad');return}
 if(!dOk(0,k,p.x,p.y)){toast(DU[k].spell?'Hors de l’arène':'Posez vos troupes dans votre moitié d’arène (ou dans un couloir dont la tour ennemie est tombée)','bad');return}
 if(dPlay(0,D.sel,p.x,p.y)){D.sel=null;duelBar()}}
if(typeof document!='undefined'){
 document.addEventListener('click',e=>{const q=a=>e.target.closest('['+a+']');let x;
  if(x=q('data-duel')){const k=x.dataset.duel;if(k=='go')return duelOpen();if(k=='quit'){D=null;const el=$('#duel');if(el)el.remove();refresh();mg.k='duel';openM('jeux');return}if(k=='again'){duelNew();duelBar();dRun()}}});
 document.addEventListener('pointerdown',e=>{if(!D||!$('#duel'))return;const c=e.target.closest('[data-dcard]');if(!c||D.over)return;e.preventDefault();const i=+c.dataset.dcard;
  D.drag={i,was:D.sel===i,moved:false,x:e.clientX,y:e.clientY};if(D.sel!==i)sx('card');D.sel=i;duelBar()});
 document.addEventListener('pointermove',e=>{if(!D||!$('#duel'))return;const p=dArena(e);D.m=p&&p.in?p:null;if(D.drag&&Math.hypot(e.clientX-D.drag.x,e.clientY-D.drag.y)>8)D.drag.moved=true});
 document.addEventListener('pointerup',e=>{if(!D||!$('#duel'))return;const dr=D.drag;D.drag=null;const p=dArena(e);
  if(p&&p.in&&e.target.id=='dcv'){dDrop(p);return}
  if(dr&&!dr.moved&&dr.was){D.sel=null;duelBar()}});
 // raccourcis : touche physique (1 à 4 sur la rangée du haut ou le pavé numérique, ou A Z E R en AZERTY) ; même touche une 2e fois : la carte est posée sous la souris
 const DKEY={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3,KeyQ:0,KeyW:1,KeyE:2,KeyR:3};
 document.addEventListener('keydown',e=>{if(!D||D.over||!$('#duel')||e.ctrlKey||e.metaKey||e.altKey)return;const n=DKEY[e.code];
  if(n!=null){e.preventDefault();if(e.repeat)return;if(D.sel===n&&D.m&&D.m.in&&D.start<=0){dDrop(D.m);return}D.sel=D.sel===n?null:n;sx('card');duelBar();return}
  if(e.code=='Space'&&D.sel!=null&&D.m&&D.m.in){e.preventDefault();dDrop(D.m);return}
  if(e.key=='Escape'){D.sel=null;duelBar()}})}

// fiche d'une carte : rareté, rôle et statistiques à son niveau
function dDesc(k,lv){const s=DU[k],m=dMul(lv||1),n=s.cnt||1,sp=s.spd?({37.5:'lente',50:'moyenne',75:'rapide',100:'très rapide'}[s.spd]||''):'';
 let t=`${s.n} · ${DRAR[s.rar]} · ${DROLE[s.ro]} — ${s.d}`;
 if(s.spell)t+=s.dmg?` Dégâts ${F(Math.round(s.dmg*m))} (${Math.round((s.tw||.3)*100)} % sur les tours), rayon ${(s.rad/50).toFixed(1).replace('.',',')} cases.`:s.heal?` Soin ${F(Math.round(s.heal*m))}.`:` Bouclier ${F(Math.round(s.shield*m))}.`;
 else t+=` PV ${F(Math.round(s.hp*m))}${n>1?' ×'+n:''} · dégâts ${F(Math.round(s.dmg*m))} toutes les ${String(s.rate).replace('.',',')} s · ${s.rng>60?'portée '+(s.rng/50).toFixed(1).replace('.',',')+' cases':'mêlée'}${sp?' · vitesse '+sp:''}${s.life?' · dure '+s.life+' s':''} · cible : ${s.tg=='b'?'bâtiments':s.tg=='a'?'sol et air':'sol'}.`;
 return t}
// fiche détaillée au survol (salon) : chiffres au niveau actuel, gain au niveau suivant, barres comparées à toutes les cartes, comparaison avec la carte sélectionnée
const dFmt=(x,d=1)=>(Math.round(x*10**d)/10**d).toString().replace('.',',');
function dSt(k,lv){const s=DU[k],m=dMul(lv),n=s.cnt||1;return {hp:s.hp?Math.round(s.hp*m):0,n,dmg:Math.round((s.dmg||0)*m),dps:s.rate?Math.round((s.dmg||0)*m*n/s.rate):0,heal:s.heal?Math.round(s.heal*m):0,shield:s.shield?Math.round(s.shield*m):s.sh?Math.round(s.sh*m):0}}
let DMAX=null;const dMax=()=>DMAX||(DMAX={hp:Math.max(...DCARDS.map(k=>(DU[k].hp||0)*(DU[k].cnt||1))),dps:Math.max(...DCARDS.map(k=>DU[k].rate?(DU[k].dmg||0)*(DU[k].cnt||1)/DU[k].rate:0)),rng:Math.max(...DCARDS.map(k=>DU[k].rng||0)),spd:100});
function dSpecial(s){const L=[];if(s.fly)L.push('Vole : seuls les tireurs et les sorts l’atteignent.');if(s.jump)L.push('Saute la rivière d’un bond.');if(s.chg)L.push('Charge après deux cases de course : vitesse et dégâts doublés.');
 if(s.dash)L.push('Bondit sur sa cible, intouchable pendant le saut, et frappe double.');if(s.spl)L.push(`Dégâts de zone (rayon ${dFmt(s.spl/50)} case${s.spl>50?'s':''}).`);if(s.ring)L.push(`Frappe tout autour de lui (rayon ${dFmt(s.ring/50)} cases).`);
 if(s.chain)L.push(`L’éclair rebondit sur ${s.chain} cibles.`);if(s.stun)L.push(`Étourdit ${dFmt(s.stun)} s.`);if(s.slow)L.push('Ralentit de 35 % les troupes touchées.');if(s.kb)L.push('Repousse les petites troupes.');
 if(s.heal&&!s.spell)L.push(`Soigne ses alliés proches de ${s.heal} PV à chaque coup.`);if(s.aura)L.push('Ses alliés proches avancent et frappent 35 % plus vite.');if(s.spawn)L.push(`Appelle ${s.spawn.n} recrues toutes les ${s.spawn.t} s.`);
 if(s.die)L.push(`En mourant, libère ${s.die.n} ${DU[s.die.k].n.toLowerCase()}.`);if(s.zone)L.push('En mourant, laisse une furie qui accélère vos troupes.');if(s.minR)L.push(`Angle mort : ne tire pas à moins de ${dFmt(s.minR/50)} cases.`);
 if(s.dep)L.push(`Se déploie en ${dFmt(s.dep)} s.`);if(s.sh&&!s.spell)L.push(`Bouclier de ${s.sh} PV à absorber d’abord.`);return L}
function dFiche(k){const s=DU[k],l=dLv(0,k),lx=Math.min(5,l+1),A0=dSt(k,l),A1=dSt(k,lx),M=dMax(),t=dTier(),lock=!dOpen(k,t),im=A(dImK(k,0))||A('u_'+k);
 const typ=s.spell?'Sort':s.b?`Bâtiment · dure ${s.life} s`:s.hero?'Héros':'Troupe'+(s.cnt?' ×'+s.cnt:'');
 const up=(a,b)=>l<5&&b>a?` <i class="dfup">→ ${F(b)}</i>`:'';
 const bar=(v,mx)=>`<span class="dfbar"><i style="width:${Math.max(4,Math.min(100,v/mx*100))}%"></i></span>`;
 const row=(lab,val,extra='',b='')=>`<tr><th>${lab}</th><td>${val}${extra}</td><td>${b}</td></tr>`;let R='';
 if(s.spell){if(s.dmg)R+=row('Dégâts',F(A0.dmg),up(A0.dmg,A1.dmg))+row('Sur les tours',Math.round((s.tw||.3)*100)+' %');if(s.heal)R+=row('Soin',F(A0.heal),up(A0.heal,A1.heal));if(s.shield)R+=row('Bouclier',F(A0.shield)+' pendant 10 s',up(A0.shield,A1.shield));R+=row('Rayon',dFmt(s.rad/50)+' cases')}
 else{R+=row('Points de vie',F(A0.hp)+(s.cnt?' ×'+s.cnt:''),up(A0.hp,A1.hp),bar(A0.hp*A0.n/dMul(l),M.hp));if(s.sh)R+=row('Bouclier',F(A0.shield),up(A0.shield,A1.shield));
  R+=row('Dégâts / coup',F(A0.dmg),up(A0.dmg,A1.dmg))+row('Dégâts / s',F(A0.dps)+(s.cnt?' <small>(groupe)</small>':''),up(A0.dps,A1.dps),bar(A0.dps/dMul(l),M.dps))+row('Cadence','1 coup / '+dFmt(s.rate)+' s')
  +row('Portée',s.rng>60?dFmt(s.rng/50)+' cases':'mêlée','',bar(s.rng,M.rng));if(s.spd)R+=row('Vitesse',{37.5:'lente',50:'moyenne',75:'rapide',100:'très rapide'}[s.spd]||'','',bar(s.spd,M.spd));
  R+=row('Cibles',s.tg=='b'?'bâtiments seulement':s.tg=='a'?'sol et air':'sol seulement')}
 const sp=dSpecial(s);let cmp='';const pk=dPick&&dPick.k!=k&&DU[dPick.k];
 if(pk&&!s.spell&&!pk.spell){const B=dSt(dPick.k,dLv(0,dPick.k)),pc=(a,b)=>b?Math.round((a-b)/b*100):0,c=(lab,v,u=' %')=>`<span class="${v>0?'pos':v<0?'neg':''}">${lab} ${v>0?'+':''}${v}${u}</span>`;
  cmp=`<div class="dfcmp">Comparée à <b>${esc(pk.n)}</b> : ${c('PV',pc(A0.hp*A0.n,B.hp*B.n))} ${c('dégâts/s',pc(A0.dps,B.dps))} ${c('ardeur',s.cost-pk.cost,'')}</div>`}
 else if(pk)cmp=`<div class="dfcmp">Comparée à <b>${esc(pk.n)}</b> : ${c0(s.cost-pk.cost)}</div>`;
 return `<div class="dfh" style="--rc:${DRARC[s.rar]}">${im?`<img src="${im}" alt="">`:''}<div><b>${esc(s.n)}</b><span>${DRAR[s.rar]} · ${DROLE[s.ro]}</span><span>${typ}</span></div><em class="dcost">${s.cost}</em></div>
 <p class="dfd">${esc(s.d)}</p><table class="dft"><tr><th colspan="3">Niveau ${l}${l<5?` <small>(→ ${lx} : +8 %)</small>`:' <small>(max)</small>'}</th></tr>${R}</table>
 ${sp.length?`<ul class="dfsp">${sp.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${cmp}
 <p class="dfn">${lock?`🔒 Débloquée à l’arène ${DTIER[s.ar].n} (${F(DTIER[s.ar].min)} trophées).`:l<5?'Prochain niveau : '+esc(dNextLv(k))+'.':'Niveau maximum atteint.'}</p>`}
const c0=v=>`<span class="${v>0?'neg':v<0?'pos':''}">ardeur ${v>0?'+':''}${v}</span>`;
function dTipShow(el){let t=document.getElementById('dtip');if(!t){t=document.createElement('div');t.id='dtip';document.body.appendChild(t)}t.innerHTML=dFiche(el.dataset.k);t.style.display='block';
 const r=el.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,W=innerWidth,H=innerHeight,bx=(el.closest('.modal,#modal,.dlob')||el).getBoundingClientRect();let x;if(W-bx.right>=w+16)x=bx.right+8;else if(bx.left>=w+16)x=bx.left-w-8;else{x=r.right+10;if(x+w>W-8)x=r.left-w-10;if(x<8)x=Math.max(8,Math.min(W-w-8,r.left))}let y=Math.max(8,Math.min(H-h-8,r.top+r.height/2-h/2));t.style.left=x+'px';t.style.top=y+'px'}
const dTipHide=()=>{const t=document.getElementById('dtip');if(t)t.style.display='none'};
if(typeof document!='undefined'){document.addEventListener('mouseover',e=>{const x=e.target.closest&&e.target.closest('.dlc[data-k]');if(x)dTipShow(x);else if(!(e.target.closest&&e.target.closest('#dtip')))dTipHide()});document.addEventListener('click',()=>setTimeout(()=>{const x=document.querySelector('.dlc[data-k]:hover');if(x)dTipShow(x);else dTipHide()},0))}
let dReveal=null,dPick=null;
// ---- vestiaire : palier, trophées, coffres, deck de 8 cartes et collection
function duelLobby(){const P=dP(),t=dTier(),T=DTIER[t],N=DTIER[t+1],pct=N?Math.min(100,(P.tr-T.min)/(N.min-T.min)*100):100,now=Date.now(),busy=P.ch.some(c=>c.at&&c.at>now);
 const img=k=>A(dImK(k,0))||A('u_'+k),dk=P.deck,col=DCARDS.filter(k=>!dk.includes(k)).sort((a,b)=>DU[a].ar-DU[b].ar||DU[a].cost-DU[b].cost||DU[a].rar-DU[b].rar);
 const chest=c=>{const C=DCH[c.k],rdy=c.at&&c.at<=now;return `<div class="dch ${c.k} ${rdy?'rdy':''}">${IMG('ch_'+c.k+(rdy?'_o':''),'chimg')||IMG('ic_tresor','spimg')}<b>${C.n}</b>${rdy?`<button class="up" data-dch="open" data-id="${c.id}">Ouvrir</button>`:c.at?`<span class="t" data-at="${S.gt+(c.at-now)}"></span><button class="mini gold" data-dch="rush" data-id="${c.id}">Ouvrir : ${dChestCost(c)} or</button>`:`<span class="sub">${C.h} h</span>${busy?'':`<button class="mini" data-dch="start" data-id="${c.id}">Déverrouiller</button>`}<button class="mini gold" data-dch="rush" data-id="${c.id}">${dChestCost(c)} or</button>`}</div>`};
 const card=(k,z,i)=>{const s=DU[k],l=dLv(0,k),lock=!dOpen(k,t),sel=dPick&&dPick.k==k;return `<div class="dlc ${lock?'lock':''} ${sel?'sel':''}" data-dk="${z}" data-k="${k}" style="--rc:${DRARC[s.rar]}"><div class="fr" style="${dFr(s.rar)}">${img(k)?`<img src="${img(k)}" alt="">`:''}<b>Niv. ${l}</b><em class="dcost">${s.cost}</em></div><span>${s.n}</span><small>${lock?'Arène '+DTIER[s.ar].n:dNextLv(k)}</small>${lock||l>=5?'':`<i class="dxpb"><b style="width:${Math.min(100,(((dP().cx[k]||0)-DLVX[l-1])/(DLVX[l]-DLVX[l-1]))*100)}%"></b></i>`}</div>`};
 const rv=dReveal;dReveal=null;const pk=dPick&&DU[dPick.k];
 return ['Le Duel des Hérauts',`<div class="dlob">${rv?`<div class="drev">${IMG('ch_'+rv.k+'_o','chimg big')}<div><h3>${DCH[rv.k].n} ouvert !</h3><div class="drevl"><span style="--d:0s">+${rv.g} or</span>${rv.r.map((v,i)=>`<span style="--d:${.15*(i+1)}s">${IMG('ic_'+RES[i],'ri')} +${F(v)} ${RN[RES[i]]}</span>`).join('')}${rv.xp?`<span style="--d:.5s">+${rv.xp} XP à chaque carte du deck${rv.up.length?' · niveau supérieur : '+esc(rv.up.join(', ')):''}</span>`:''}${rv.b?`<span class="bless" style="--d:.6s">Bénédiction : +25 % de ${RN[rv.b]} pendant 2 h !</span>`:''}</div>${rv.city?`<p class="sub">Ressources livrées à ${esc(rv.city)}.</p>`:''}</div></div>`:''}
 <div class="dtier" style="--tc:${T.c}"><div class="dlaur sm" style="${A('ui_laurier')?`background-image:url(${A('ui_laurier')})`:''}"><b>${T.n}</b></div>
 <div><p>🏆 <b>${F(P.tr)}</b> trophées · record ${F(P.best)} · ${P.w} victoires, ${P.l} défaites · ${eloTxt('duel')} ${mgRankTxt('duel')}</p><p>${mgNextTxt('duel')}</p><div class="dtbar"><i style="width:${pct}%"></i></div>
 <p class="sub">${N?`Arène ${N.n} à ${F(N.min)} trophées : ${DCARDS.filter(k=>DU[k].ar==t+1).length} nouvelles cartes.`:'Vous êtes au sommet de l’Olympe : toutes les cartes sont débloquées.'} Adversaires : un Elo proche du vôtre ; leur niveau de jeu (réflexes, erreurs, ardeur, niveau des cartes) suit leur Elo. Victoire +28 à +37, défaite −18 (jamais sous le seuil de votre arène).</p></div>
 <button class="up dbtn g" data-duel="go">Combattre !</button></div>
 <h3>Coffres (${P.ch.length} / ${DCHMAX})</h3><div class="dchs">${P.ch.map(chest).join('')||'<p class="sub">Chaque victoire rapporte un coffre : or, ressources pour la cité active et parfois une bénédiction (+25 % de production pendant 2 h).</p>'}</div>
 <h3>Votre deck <span class="sub">· ardeur moyenne ${dDkAvg(dk).toFixed(1).replace('.',',')}</span> <button class="mini" data-duel="deckdef">Deck de départ</button></h3>
 <p class="sub">8 cartes, 4 en main pendant le combat. Survolez une carte pour voir sa fiche. Cliquez une carte du deck puis une carte de la collection pour les échanger. Le niveau d’une carte (+8 % de PV et de dégâts par niveau, jusqu’au niveau 5) monte avec l’expérience : à chaque combat, chaque carte du deck gagne 6 XP en cas de victoire, 4 sur un nul et 2 sur une défaite, plus 2 XP par fois où vous l’avez posée (5 fois au plus). Les coffres en donnent aussi à tout le deck.</p>
 ${pk?`<p class="dpick"><b>${esc(pk.n)}</b> sélectionnée — ${dPick.z=='deck'?'choisissez la carte de la collection qui la remplace.':'choisissez la carte du deck à remplacer.'}<br><span class="sub">${esc(dDesc(dPick.k,dLv(0,dPick.k)))}</span></p>`:''}
 <div class="dlv ddeck">${dk.map(k=>card(k,'deck')).join('')}</div>
 <h3>Collection</h3><div class="dlv">${col.map(k=>card(k,'col')).join('')}</div></div>`]}
if(typeof document!='undefined')document.addEventListener('click',e=>{let x=e.target.closest('[data-dch]');
 if(x){const id=+x.dataset.id,k=x.dataset.dch;if(k=='start'){dChestStart(id);saveW();return renderM()}
  const r=dChestOpen(id,k=='rush');if(!r)return;if(r.err){note(r.err,'bad');return}sx('crown');sx('coin',{n:4,dl:.3});dReveal=r;refresh();return renderM()}
 if(e.target.closest('[data-duel="deckdef"]')){dP().deck=DDEF.slice();dPick=null;saveW();return renderM()}
 x=e.target.closest('[data-dk]');if(!x)return;const P=dP(),k=x.dataset.k,z=x.dataset.dk;
 if(!dOpen(k)){toast(DU[k].n+' : débloquée à l’arène '+DTIER[DU[k].ar].n+' ('+F(DTIER[DU[k].ar].min)+' trophées)','bad');return}
 if(dPick&&dPick.z!=z){const dkK=z=='deck'?k:dPick.k,colK=z=='deck'?dPick.k:k,i=P.deck.indexOf(dkK);if(i>=0&&!P.deck.includes(colK)){P.deck[i]=colK;sx('card');saveW()}dPick=null}
 else dPick=dPick&&dPick.k==k?null:{k,z};renderM()});

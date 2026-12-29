// Ce qui vient s'en prendre au camp : raids de pirates, chacun à sa manière, et bêtes qui rôdent la nuit.
import {BUILDS,DAY,ITEMS} from './data.js';
import {H,slope,inLake} from './world.js';
import {buildMesh,hold} from './models.js';
import {gardes} from './guet.js';
import {pleut} from './ciel.js';
import {fx} from './snd.js';
import {renforts} from './villages.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),vif=e=>!e.dead&&!e.gone;
const etendard=()=>g.G.structs.find(s=>s.k=='etendard');
const CAP=['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'],cap=(c,q)=>CAP[(Math.round(Math.atan2(q.x-c.x,c.z-q.z)/(Math.PI/4))+8)%8];
const aupres=(e,r)=>{const p=g.S.p;return!g.S.dead&&dst(p,e)<r||g.G.ents.some(a=>a.fac=='ally'&&vif(a)&&!(a.down>0)&&!a.haut&&dst(a,e)<r)};

// ---- raids
// l : jour à partir duquel il peut venir ; a : ce qu'un garde en voit au matin ; t : l'annonce au débarquement
export const RAIDS={
 voisins:{l:1e9,a:'des soldats grecs'},
 descente:{l:0,a:'une descente en force',t:n=>`${n} pirates marchent sur ton étendard`},
 eclaireurs:{l:2,a:'des éclaireurs, légers et rapides : ils en veulent à tes coffres',t:n=>`${n} éclaireurs foncent sur tes coffres. Rattrape-les avant qu'ils ne repartent !`},
 incendie:{l:4,a:'des torches : ils viennent brûler tes bâtiments',t:()=>'Des incendiaires débarquent. Éteins vite ce qui prend feu !'},
 belier:{l:5,a:'un bélier : ils visent tes portes et tes murs',t:()=>'Ils portent un bélier. Arrête-le avant qu\'il n\'atteigne tes murs !'},
 capitaine:{l:6,a:'leur capitaine en personne',t:()=>'Leur capitaine les mène. Abats-le et les autres fuiront !'}};
// ce qui change chez le porteur d'un rôle ; siege : force contre les bâtiments
const ROLES={ecl:{n:'Éclaireur',hp:.75,sp:1.3},inc:{n:'Incendiaire',hp:1,sp:1.05},bel:{n:'Porteur de bélier',hp:2.4,sp:.62,arm:.3,siege:5},cap:{n:'Capitaine pirate',hp:1.7,dmg:1.15}};
function role(e,r){const R=ROLES[r],d=e.d={...e.d,n:R.n,k:e.d.k||e.k,hp:Math.round(e.d.hp*(R.hp||1)),sp:e.d.sp*(R.sp||1),dmg:Math.round(e.d.dmg*(R.dmg||1))};if(R.arm)d.arm=R.arm;e.role=r;e.siege=R.siege||1;e.max=g.mxE(e);e.hp=e.max;
 if(r=='inc'&&e.R.hand)hold(e.R,'torche');if(r=='bel'){const m=buildMesh('belier');m.position.set(.42,.86,.5);e.R.g.add(m)}return e}
export function prochain(){const s=g.S;if(s.raidK&&RAIDS[s.raidK]&&RAIDS[s.raidK].l<=s.day)return s.raidK;const L=Object.keys(RAIDS).filter(k=>RAIDS[k].l<=Math.max(s.day,s.raidDay||0)&&k!=s.raidV);return s.raidK=L.length>1&&s.day<2?'descente':L[Math.random()*L.length|0]||'descente'}
export function raid(k=prochain()){const G=g.G,S=g.S,b=etendard();if(!b)return null;let best=null;for(let i=0;i<36;i++){const a=i*.1745;for(let r=18;r<260;r+=3){const x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;if(H(x,z)<.1){if(!best||r<best.r)best={x,z,r,a};break}}}if(!best)return null;
 const fo=g.dif().raid,n0=Math.round(Math.min(10,3+(S.day/2|0))*fo),n=k=='eclaireurs'?Math.max(1,Math.round(Math.min(5,2+(S.day/4|0))*fo)):n0,l=1+(S.day/3|0),m=buildMesh('barque');m.position.set(best.x,-.1,best.z);m.rotation.y=best.a+Math.PI;g.ajoute(m);const L=[];
 for(let i=0;i<n;i++){const r=k=='eclaireurs'?'ecl':k=='incendie'&&i%3==0?'inc':k=='belier'&&(i==0||i==4)?'bel':k=='capitaine'&&i==0?'cap':'',u=r=='cap'||k=='descente'&&S.day>=5&&i==0?'chef':r=='inc'?'pillarda':r?'pillard':i%3==2?'pillarda':'pillard',e=g.spawn(u,best.x-Math.sin(best.a)*(4+i%3)+rnd(-3,3),best.z-Math.cos(best.a)*(4+i%3)+rnd(-3,3),{fac:'bandit',raid:1,l});if(r)role(e,r);L.push(e)}
 G.raid={k,m,L,n:L.length,x:best.x,z:best.z,vole:0};S.raidDay=S.day+2;S.raidV=k;S.raidK=null;prochain();fx('horn');G.ui.toast(`Des pirates débarquent ! ${RAIDS[k].t(n)}`,'mal');renforts(b);return G.raid}
// rentrer à la barque, ou là d'où l'on vient
const pars=(e,x,z)=>{e.part={x,z,t:0};e.foe=null;e.sm=null;e.alert=0;e.ang=0};
const plusPres=(e,L)=>{let b=1e9,r=null;for(const s of L){const d=dst(s,e);if(d<b){b=d;r=s}}return r};
const somme=o=>{let n=0;for(const k in o)n+=o[k];return n};
// bois et toile brûlent, la pierre non
const PIERRE=new Set(['feu','forge','rempart','autel','fontaine','carriere','vasque','pieux','filet','rue','place','mine']);
export const brule=s=>!!BUILDS[s.k].c.bois&&!PIERRE.has(s.k)&&BUILDS[s.k].g!='sol';
const MURS=new Set(['portail','porte','palissade','rempart','mur','fenetre','comptoir']);
// vrai si le rôle décide à la place du combat ordinaire
export function agit(e){const G=g.G;if(e.part){e.foe=null;e.sm=null;e.goal={x:e.part.x,z:e.part.z,r:2.5,run:1};return true}
 if(!e.raid||!G.raid)return false;const R=G.raid;
 if(e.role=='ecl'){if(aupres(e,2.6))return false;const c=plusPres(e,G.structs.filter(s=>s.k=='coffre'&&somme(s.inv)>0));if(!c)return false;e.foe=null;e.sm=null;
  if(dst(e,c)<2.3){const K=Object.keys(c.inv).filter(k=>k!='idole'&&!k.startsWith('t_')&&!ITEMS[k].t&&!ITEMS[k].arm).sort((a,b)=>c.inv[b]-c.inv[a]).slice(0,3);for(const k of K){const n=Math.min(18,Math.ceil(c.inv[k]*.4));g.take({[k]:n},c.inv);e.bag[k]=(e.bag[k]||0)+n;R.vole+=n}
   if(K.length){e.vol=1;fx('pick',dst(e,g.S.p));G.ui.dirty=1;G.ui.toast(`Un éclaireur vide ton coffre et s'enfuit vers la barque !`,'mal');pars(e,R.x,R.z);return true}return false}
  e.goal={x:c.x,z:c.z,r:1.7,run:1};return true}
 if(e.role=='bel'){if(aupres(e,2.4))return false;const b=etendard()||e,s=plusPres(e,G.structs.filter(s=>MURS.has(s.k)&&dst(s,b)<45))||etendard();if(!s)return false;e.foe=null;e.goal={x:s.x,z:s.z,r:1.4,run:1};e.sm=dst(e,s)<2.4?s:null;return true}
 if(e.role=='inc'){if(pleut()||aupres(e,4.5))return false;const s=plusPres(e,G.structs.filter(s=>brule(s)&&!(s.brule>0)));if(!s)return false;e.foe=null;e.sm=null;const d=dst(e,s);e.goal={x:s.x,z:s.z,r:9,run:1};
  if(d<11&&g.now()>(e.tj||0)){e.tj=g.now()+6.5;e.yaw=Math.atan2(s.x-e.x,s.z-e.z);e.atk=0;e.at=null;g.shoot(e,e.x,e.y+1.6,e.z,{x:s.x,y:s.y+1.1,z:s.z},15,4,0,'brandon')}return true}
 return false}
export function enflamme(s){if(!brule(s)||s.brule>0||pleut())return false;s.brule=13;s.bT=0;fx('craft',dst(s,g.S.p));if(!(g.G.ditI>g.now()-12)){g.G.ditI=g.now();g.G.ui.toast(`${BUILDS[s.k].n} en feu ! Va l'éteindre avec {KeyE}`,'mal')}return true}
// le brandon tombe : il met le feu à ce qu'il touche
export function brandon(x,z,y){let b=2.4,r=null;for(const s of g.G.structs){const d=Math.hypot(s.x-x,s.z-z);if(d<b&&Math.abs(s.y-y)<4.5&&brule(s)&&!(s.brule>0)){b=d;r=s}}g.chips(x,y+.2,z,'#ff7a1f',9,2.4);if(r)enflamme(r)}
export function eteins(s){s.brule=0;fx('splash',dst(s,g.S.p));g.chips(s.x,s.y+1,s.z,'#bfe9ff',12,2.4)}
function incendies(dt){for(const s of g.G.structs.slice())if(s.brule>0){s.brule-=dt;if(pleut()){eteins(s);continue}if((s.bT+=dt)<1)continue;s.bT=0;s.tap=g.now();s.hp-=17;if(s.hp<=0){g.hurtS(s,1);continue}
  if(g.G.ents.some(e=>e.fac=='ally'&&e.d.h&&vif(e)&&!(e.down>0)&&!e.foe&&!e.haut&&dst(e,s)<4)&&Math.random()<.35)eteins(s)}}
// un pillard tombe : l'éclaireur lâche son butin, le capitaine entraîne la débandade
export function tombe(e){if(e.role=='ecl'&&somme(e.bag)){g.sack(e.x,e.z,{...e.bag});if(g.G.raid)g.G.raid.vole-=somme(e.bag);e.bag={};g.G.ui.toast('L\'éclaireur lâche ton bien : il est dans un sac','or')}
 const R=g.G.raid;if(e.role=='cap'&&R&&R.L.includes(e)){const L=R.L.filter(o=>o!==e&&vif(o)&&!o.part);if(L.length){for(const o of L)pars(o,R.x,R.z);g.G.ui.toast('Leur capitaine est tombé : les autres s\'enfuient !','or')}R.chef=1}}
// un camp sans défenseur n'est pas rasé jusqu'au sol : passé cinq bâtiments, l'étendard abattu ou cinq minutes, ils repartent
export function casse(s){if(MURS.has(s.k))return;const{raid:R,assaut:A}=g.G;for(const X of[R,A])if(X)X.cas=(X.cas||0)+1;if(R?.cas>=5)repart(R);if(A?.cas>=5){for(const e of A.L)if(dehors(e)){e.as=0;pars(e,A.x,A.z)}g.G.assaut=null;g.G.ui.toast(`${A.cas} bâtiments détruits : ${A.k=='cyclope'?'le cyclope s\'éloigne':'la meute se retire'}`,'mal')}}
function repart(R){if(R.fini)return;const L=R.L.filter(e=>vif(e)&&!e.part);if(!L.length)return;R.fini=1;for(const e of L)pars(e,R.x,R.z);g.G.ui.toast(R.cas?`${R.cas} bâtiment${R.cas>1?'s':''} détruit${R.cas>1?'s':''} : ils se retirent`:R.k=='voisins'?'Les soldats renoncent et rentrent chez eux':'Les pirates renoncent et regagnent leur barque','mal')}
function finRaid(){const G=g.G,S=g.S,R=G.raid;if(!R||R.L.some(vif))return;g.retire(R.m);G.raid=null;const tues=R.L.filter(e=>e.dead).length;
 if(!R.chef&&tues<R.n/2){if(!R.fini||R.vole>0)G.ui.toast(R.vole>0?'Les éclaireurs ont pris le large avec ton bien':R.k=='voisins'?'Les soldats rentrent chez eux':'Les pirates ont repris la mer','mal');return}
 const x={eclaireurs:0,belier:3,incendie:2,capitaine:6}[R.k]||0;g.xp(60+S.day*10+x*8);g.give('bronze',3+S.day/2+x);g.give('cuivre',5);if(R.k=='belier')g.give('bois',30);if(R.k=='incendie')g.give('fleche',12);S.st.raid=(S.st.raid||0)+1;G.ui.toast('Raid repoussé ! Tu récupères leur bronze','or')}

// ---- la nuit : une meute ou un cyclope
const DEBUT=[.755,.845];
// un camp à défendre : l'étendard, ou à défaut un coffre entouré d'assez de bâtiments
export function campement(){const L=g.G.structs,e=etendard();if(e)return e;const n=L.filter(s=>!['rue','place'].includes(s.k)&&s.k!='sol').length;return n>=8&&L.find(s=>s.k=='coffre')||null}
function planifie(j){const S=g.S;S.assJ=j;S.assH=rnd(...DEBUT)}
const prete=()=>{const S=g.S,c=campement();return!!c&&S.day>=3&&S.assJ!=null&&S.day>=S.assJ&&!g.G.raid&&!g.G.assaut&&!g.G.sous&&!S.dead&&dst(S.p,c)<95&&!g.G.ents.some(e=>e.d.boss&&!e.dead&&!e.dor)};
function lisiere(c){for(let i=0;i<300;i++){const a=rnd(0,6.28),d=rnd(44,60),x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(H(x,z)>1&&slope(x,z)<.7&&!inLake(x,z)&&Math.hypot(x,z)<215&&dst({x,z},g.S.p)>26&&!g.G.structs.some(s=>dst(s,{x,z})<15))return{x,z}}return null}
export function assaut(k){const G=g.G,S=g.S,c=campement();if(!c||G.assaut)return null;const o=lisiere(c);planifie(S.day+2+(Math.random()*2|0));if(!o)return null;
 k=k||(S.day>=7&&Math.random()<.35?'cyclope':'meute');const fo=g.dif().raid,l=Math.max(1,Math.round(clamp(1+S.day/3,1,S.p.l+2)*(k=='cyclope'?fo:1))),n=k=='cyclope'?1:Math.max(1,Math.round(Math.min(7,2+(S.day/3|0))*fo)),L=[];
 for(let i=0;i<n;i++)L.push(g.spawn(k=='cyclope'?'cyclope':'loup',o.x+rnd(-3,3),o.z+rnd(-3,3),{l,ang:60,as:1,siege:k=='cyclope'?1:.45,...(k=='meute'&&i==0&&S.day>=6?{men:1}:{})}));renforts(c);
 G.assaut={k,L,n,x:o.x,z:o.z,dit:0};if(gardes().some(e=>e.haut||!e.dort))cor();return G.assaut}
function cor(){const A=g.G.assaut,c=campement();A.dit=1;fx('cor');g.G.ui.toast(`Le cor sonne ! ${A.k=='cyclope'?'Un cyclope vient':'Une meute vient'} ${(d=>/^[eo]/.test(d)?`de l'${d}`:`du ${d}`)(c?cap(c,A.L.find(vif)||A):'large')}`,'mal')}
// réveillé en pleine nuit : on dit toujours pourquoi
export function reveille(ferme){const A=g.G.assaut;if(!A)return;if(!A.dit)cor();if(ferme)g.G.ui.toast('Ta maison est fermée : tu peux te recoucher, mais le camp se défendra sans toi')}
// tu dors chez toi, à l'abri, pendant qu'ils rôdent : le camp se défend seul, et des bâtiments en gardent la marque. Rien n'est détruit
export function dort(){const G=g.G,A=G.assaut,R=G.raid,L=[...(A?A.L.filter(dehors):[]),...(R?R.L.filter(vif):[])];if(!L.length)return'';
 const amis=gardes().length+g.allies().filter(a=>a.d.dmg&&!a.d.prey&&!a.jeune&&!(a.down>0)).length;let F=L.reduce((a,e)=>a+(e.k=='cyclope'?700:e.k=='loup'?90:130),0)*Math.max(.25,1-.12*amis);
 const m={x:L.reduce((a,e)=>a+e.x,0)/L.length,z:L.reduce((a,e)=>a+e.z,0)/L.length},c=campement()||m,B=G.structs.filter(s=>!HORS.includes(s.k)&&dst(s,c)<60).sort((a,b)=>dst(a,m)-dst(b,m));let n=0;
 for(const s of B){if(F<=0)break;const d=Math.min(F,240,s.hp-BUILDS[s.k].hp*.15);if(d<=0)continue;s.hp-=d;F-=d;n++}
 for(const e of L)g.removeEnt(e);G.assaut=null;finRaid();
 return` ${A?A.k=='cyclope'?'Le cyclope a rôdé':'La meute a rôdé':'Les pirates ont rôdé'} toute la nuit${n?` : ${n} bâtiment${n>1?'s':''} à réparer`:', sans dégâts'}`}
const HORS=['sol','toit','rue','place','escalier','pieux','filet','feu'];
const dehors=e=>vif(e)&&!e.ko&&e.fac=='wild'&&e.as;
// où va une bête qui attaque le camp : le bâtiment le plus proche, murs compris
export function vers(e){e.ang=Math.max(e.ang||0,30);const c=campement();if(!c){e.goal=null;return}const s=plusPres(e,g.G.structs.filter(s=>!HORS.includes(s.k)&&dst(s,c)<60));if(!s)return;e.goal={x:s.x,z:s.z,r:1.3,run:dst(e,s)>12};if(dst(e,s)<(BUILDS[s.k].r||1.2)+(e.rad||.5)+1)e.sm=s}
function nuit(dt){const G=g.G,S=g.S,A=G.assaut;if(S.assJ==null)planifie(Math.max(4,S.day+1));
 if(!A){const h=S.t/DAY;if(h>=S.assH&&h<.93&&prete())assaut();return}
 const c=campement(),L=A.L.filter(dehors);if(!A.dit&&c&&L.some(e=>dst(e,c)<30))cor();
 if(!L.length){G.assaut=null;const t=A.L.filter(e=>e.dead||e.ko||e.fac=='ally').length;if(t){S.st.nuit=(S.st.nuit||0)+1;g.xp(35+S.day*8);G.ui.toast(A.k=='cyclope'?'Le cyclope ne menace plus ton camp !':'La meute est décimée, ton camp respire','or')}return}
 // au petit jour, ce qui reste s'en retourne
 if(g.nightF()<.12||!c){for(const e of L){e.as=0;pars(e,A.x,A.z)}G.assaut=null;if(A.L.length>L.length||c)S.st.nuit=(S.st.nuit||0)+1;G.ui.toast(`${c?'Le jour se lève':'Ton camp est à terre'} : ${A.k=='cyclope'?'le cyclope s\'éloigne':'la meute se retire'}`,'or')}}
// se coucher un soir d'attaque : le cor réveille
export function reveil(){return prete()&&g.S.t/DAY<g.S.assH?g.S.assH*DAY-g.S.t:0}

let vT=0;
export function pas(dt){const G=g.G,S=g.S,p=S.p;incendies(dt);if((vT+=dt)<.25)return;const d=vT;vT=0;finRaid();nuit(d);if(G.raid){const R=G.raid;R.t=(R.t||0)+d;if(R.t>300||R.cas>=3&&!etendard())repart(R)}
 for(const e of G.ents)if(e.part&&!e.dead){e.part.t+=d;const D=dst(e,p);if(Math.hypot(e.x-e.part.x,e.z-e.part.z)<4||e.part.t>35&&D>30||e.part.t>90||e.part.t>6&&D>70)g.removeEnt(e)}
 // parti sur l'autre île ou en mer, les pirates attendent ton retour
 const et_=etendard(),loin=S.nav?.on||et_&&dst(et_,p)>420;
 // au matin d'un raid, les voiles se voient de loin ; un garde sait dire qui arrive
 if(S.raidDay&&S.day>=S.raidDay&&S.raidA!=S.raidDay&&!G.raid&&!loin&&S.t>DAY*.05&&S.t<DAY*.44&&etendard()){S.raidA=S.raidDay;fx('horn');G.ui.toast(`Des voiles à l'horizon : raid cet après-midi. ${gardes().length?`Ton garde a vu ${RAIDS[prochain()].a}`:'Un garde dans une tour te dirait qui arrive'}`,'mal')}
 if(!G.raid&&!loin&&S.raidDay&&S.day>=S.raidDay&&S.t>DAY*.45&&S.t<DAY*.75&&etendard())raid()}
export const menace=()=>!!g.G.raid||!!g.G.assaut;
// le repère de la boussole
export function repere(){const G=g.G,R=G.raid;if(R){const e=R.L.find(e=>vif(e)&&e.vol)||R.L.find(vif)||R;return{t:e.vol?'Voleur':R.k=='voisins'?'Soldats':'Pirates',x:e.x,z:e.z,c:'mal',d:1,pr:0}}const A=G.assaut;if(A&&A.dit){const e=A.L.find(dehors);if(e)return{t:A.k=='cyclope'?'Cyclope':'Meute',x:e.x,z:e.z,c:'mal',d:1,pr:0}}return null}
export function raz(){const G=g.G;if(G.raid)g.retire(G.raid.m);G.raid=null;G.assaut=null}

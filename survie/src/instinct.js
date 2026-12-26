// L'instinct des compagnons : jauger un ennemi, fuir s'il est trop fort, soigner les blessés, fouiller les corps.
import {RECIPES,ITEMS} from './data.js';
import {H,slope,inLake} from './world.js';
import {va,depots,RAYON} from './cite.js';
import {gardes} from './guet.js';
import {fx} from './snd.js';
import {contre} from './villages.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),somme=o=>{let n=0;for(const k in o)n+=o[k];return n},ally=a=>a.fac=='ally'&&!a.dead&&!a.gone;
// ---- jauger
let vus=[],tV=-1e9;
const mechant=o=>!o.dead&&!o.gone&&!o.ko&&!o.duel&&!(o.li>0)&&(o.fac=='bandit'||contre(o)||o.fac=='wild'&&!o.d.prey&&(o.d.agg||o.ang>0));
export function ennemis(){const t=g.now();if(Math.abs(t-tV)>.25){tV=t;vus=g.G.ents.filter(mechant)}else if(vus.some(o=>o.dead||o.ko||o.fac=='ally'))vus=vus.filter(mechant);return vus}
const vie=e=>Math.max(1,e.hp)/(1-(e.arm??e.d.arm??0)),coup=e=>g.dmE(e)/(e.d.cd||1);
const tient=(a,e)=>ally(a)&&a.d.dmg&&!a.pas&&!a.jeune&&!(a.down>0)&&!a.dort&&!(a.fuit>g.now())&&dst(a,e)<(a.haut?a.d.rng+8:14);
// rapport de force entre les miens autour de e et les ennemis autour de m : au-dessus de 1, on gagne ; vers 2, on gagne sans trop y laisser
export function rapport(e,m){let v=0,d=0,V=0,C=0;for(const a of g.G.ents)if(a===e||tient(a,e)){v+=vie(a);d+=coup(a)}
 const p=g.S.p;if(!g.S.dead&&dst(p,e)<16){v+=p.hp;d+=(g.arme(g.S.bar[g.S.sel])?.dmg||6)/.95}
 for(const o of ennemis())if(o===m||dst(o,m)<13){V+=vie(o);C+=coup(o)}return v*d/Math.max(1,V*C)}
export const SUR=1.8;
// un ouvrage au pied d'un ennemi trop fort attendra
export const guettee=(e,q)=>ennemis().some(o=>dst(o,q)<(o.d.agg||10)+2&&rapport(e,o)<SUR);

// ---- fuir : vers une tour, le héros, ceux qui montent la garde ou le cœur du camp, sans jamais passer près du danger
function refuge(e,L){const p=g.S.p,C=[{x:e.o.x,z:e.o.z,c:6}];if(!g.S.dead)C.push({x:p.x,z:p.z,c:8});for(const a of gardes())if(a.haut)C.push({x:a.o.t[0],z:a.o.t[1],c:-14});for(const a of g.G.ents)if(a!==e&&tient(a,a)&&(a.o.k=='garder'||a.o.k=='suivre'))C.push({x:a.x,z:a.z,c:0});
 let b=1e9,r=C[0];for(const q of C){const D=dst(q,e);if(D>90)continue;let v=D+q.c;for(const o of L){const d=dst(o,e)||1,cs=((q.x-e.x)*(o.x-e.x)+(q.z-e.z)*(o.z-e.z))/(D*d||1);if(cs>.5&&D>d*.6)v+=45;if(dst(o,q)<8)v+=20}if(v<b){b=v;r=q}}return{...r,ok:b<dst(r,e)+20}}
function cours(e,L){const r=refuge(e,L),D=dst(r,e),pres=Math.min(...L.map(o=>dst(o,e)));
 if(r.ok&&D>3.5&&D<46&&pres>4)return va(e,r.x,r.z,2.6);
 let b=-1e9,B=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=e.x+Math.sin(a)*7,z=e.z+Math.cos(a)*7,h=H(x,z);if(h<.35||inLake(x,z)||slope(x,z)>.9||g.nearS(x,z).some(s=>x>s.bb.x0-.4&&x<s.bb.x1+.4&&z>s.bb.z0-.4&&z<s.bb.z1+.4&&s.bb.y1>h+.7))continue;
  let v=(D-Math.hypot(r.x-x,r.z-z))*.7;for(const o of L)v+=(Math.hypot(o.x-x,o.z-z)-dst(o,e))*14/(dst(o,e)+4);if(e.fd!=null)v+=Math.cos(a-e.fd)*1.5;if(v>b){b=v;B=[x,z,a]}}
 e.but=null;if(B){e.fd=B[2];e.goal={x:B[0],z:B[1],r:.8,run:1}}}
let dit=-1e9;
// vrai si le travailleur s'occupe de sa peau
export function prudent(e){const t=g.now(),fuit=e.fuit>t,p=e.dec?.b,L=ennemis().filter(o=>{if(o===p||Math.abs(o.y-e.y)>7)return false;const d=dst(o,e);return d<(o.foe===e?26:o.fac=='bandit'?20:(g.nightF()>.5?20:12)+3)+(fuit?7:0)});
 if(!L.length){if(!fuit){e.fuit=0;e.fd=null;return false}e.goal=null;e.act='Reprend son souffle';return true}
 const m=L.sort((a,b)=>dst(a,e)-dst(b,e))[0],r=rapport(e,m),bas=e.hp<e.max*.3;
 // rattrapé après une longue course : dos au mur, il se défend
 if(fuit&&t-e.fuitD>9&&dst(m,e)<2.8)e.acc=t+5;
 if(e.acc>t||r>=(bas?5:fuit?2.2:e.foe?1.15:SUR)){e.fuit=0;return false}
 if(!fuit){e.fuitD=t;if(t-dit>25){dit=t;g.G.ui.toast(`${e.nm} fuit : ${m.d.n.toLowerCase()}`,'mal')}}
 e.fuit=t+2.5;e.foe=null;e.dec=e.tk=e.node=e.sg=null;g.leve(e);e.act=`Fuit : ${m.d.n.toLowerCase()}`;cours(e,L);return true}

// ---- secours : un bandage sur soi, ou au coffre, ou de quoi le faire
const RB=RECIPES.find(r=>r.o=='bandage'),humain=e=>e.d.h&&!e.jeune,aDe=d=>d.inv.bandage>0||Object.keys(RB.c).every(k=>(d.inv[k]||0)>=RB.c[k]);
export const MAXB=2;
const source=(e,w)=>depots({x:e.o.x??e.x,z:e.o.z??e.z}).filter(d=>aDe(d)&&dst(d,e)<RAYON).sort((a,b)=>dst(a,e)+dst(a,w)-dst(b,e)-dst(b,w))[0];
const mal=w=>w.down>0||w.hp<w.max*.42&&!w.foe&&!(w.hurtT>0)&&!(w.fuit>g.now());
const occupe=(w,e)=>g.G.ents.some(a=>a!==e&&ally(a)&&a.aid===w&&!(a.down>0));
const sur=(e,w)=>{const o=ennemis().filter(o=>dst(o,w)<11||dst(o,e)<9).sort((a,b)=>dst(a,e)-dst(b,e))[0];return!o||rapport(e,o)>=1.3};
const tempsOk=(e,w,s)=>!(w.down>0)||((s?dst(e,s)+dst(s,w):dst(e,w))/g.spE(e)+4)<w.down;
export function secours(e){const G=g.G,t=g.now();if(!humain(e)||e===G.mount)return false;let w=e.aid;
 if(w&&(!ally(w)||w===G.mount||!(w.down>0||w.hp<w.max*.6)||dst(w,e)>60||!sur(e,w)))w=e.aid=null;
 if(!w){if(t<(e.aidT||0))return false;e.aidT=t+1;let b=1e9;for(const a of G.ents){if(!ally(a)||a===G.mount||a.haut||!mal(a)||a===e&&e.foe)continue;const d=dst(a,e);if(d>45||e.o.k=='suivre'&&dst(a,g.S.p)>45||occupe(a,e))continue;const v=d-(a.down>0?100:0);if(v>=b||!sur(e,a))continue;const s=e.soin>0?null:source(e,a);if(!(e.soin>0)&&!s||!tempsOk(e,a,s))continue;b=v;w=a}
  if(!w)return false;e.aid=w;e.soT=0;if(w.down>0)G.ui.toast(`${e.nm} part secourir ${w.nm}`)}
 e.foe=null;e.tk=e.node=e.dec=e.sg=null;g.leve(e);
 if(!(e.soin>0)){const s=source(e,w);if(!s){e.aid=null;return false}e.act='Va chercher un bandage';if(!va(e,s.x,s.z,2))return true;const i=s.inv;if(i.bandage>0){const n=Math.min(MAXB,i.bandage);g.take({bandage:n},i);e.soin=n}else{g.take(RB.c,i);e.soin=RB.q||1}fx('pick',dst(e,g.S.p));G.ui.dirty=1;return true}
 if(w!==e){e.act=`Va soigner ${w.nm}`;w.attend=t+1;if(!va(e,w.x,w.z,1.5)){e.soT=0;return true}e.yaw=Math.atan2(w.x-e.x,w.z-e.z)}
 e.goal=null;e.act=w===e?'Panse ses plaies':`Soigne ${w.nm}`;if(!e.soT){e.soT=t+2.4;return true}if(t<e.soT)return true;
 e.soin--;e.soT=0;e.aid=null;const bas=w.down>0;if(bas){w.down=0;w.hp=w.max*.35}else w.hp=Math.min(w.max,w.hp+Math.max(ITEMS.bandage.eat.h,w.max*.35));w.ven=0;g.S.st.soins=(g.S.st.soins||0)+1;fx('join',dst(w,g.S.p));g.chips(w.x,w.y+1.2,w.z,'#7df0c8',9,1.4);g.uxp(e,3);if(bas)G.ui.toast(`${e.nm} relève ${w.nm}`,'or');G.ui.dirty=1;return true}
// celui qu'on vient soigner s'arrête pour se laisser faire
export const attend=e=>e.attend>g.now()&&g.G.ents.some(a=>a.aid===e&&a!==e&&dst(a,e)<6);
// en passant près d'un coffre bien garni, ceux qui te suivent prennent un bandage pour la route
export function sEquipe(e){if((e.soin||0)>=MAXB||!humain(e))return;const s=g.G.structs.find(s=>s.k=='coffre'&&(s.inv.bandage||0)>2&&dst(s,e)<9);if(s){g.take({bandage:1},s.inv);e.soin=(e.soin||0)+1}}
export function donneBandage(e){if((e.soin||0)>=MAXB||!g.S.inv.bandage)return false;g.take({bandage:1});e.soin=(e.soin||0)+1;fx('pick');return true}

// ---- butin : qui tue fouille ; une bête ou un garde laisse ce soin au compagnon le plus proche
const libre=a=>ally(a)&&humain(a)&&!(a.down>0)&&a!==g.G.mount&&a.o.k!='guet';
export function tombe(b,src){if(!b.d.loot||!src||src.fac!='ally'||src.dec?.b===b)return;let a=libre(src)?src:null;if(!a){let m=34;for(const o of g.G.ents)if(libre(o)&&dst(o,b)<m){m=dst(o,b);a=o}}if(a)b.cha=a}
export function fouille(e){const b=g.G.ents.find(b=>b.dead&&b.cha===e&&!b.lt&&!b.gone&&b!==e.dec?.b&&b.d.loot);if(!b||dst(b,e)>45||e.o.k=='suivre'&&dst(b,g.S.p)>38)return false;
 e.tk=e.node=null;e.act=`Fouille : ${b.d.n.toLowerCase()}`;let la;if(g.G.sous){la=dst(b,e)<1.8;e.goal={x:b.x,z:b.z,r:1.6,run:1}}else la=va(e,b.x,b.z,1.7);if(!la){e.foT=0;return true}
 e.goal=null;e.yaw=Math.atan2(b.x-e.x,b.z-e.z);if(!e.foT){e.foT=g.now()+.9;return true}if(g.now()<e.foT)return true;e.foT=0;
 b.lt=.01;const L=g.butinDe(b);for(const k in L)e.bag[k]=(e.bag[k]||0)+Math.round(L[k]);e.lot=1;if(e.o.k=='recolter'){e.rap=1;e.dec=null}fx('pick',dst(e,g.S.p));g.S.st.fouil=(g.S.st.fouil||0)+1;g.G.ui.dirty=1;return true}
// le butin revient au héros s'il est là, sinon au coffre
export function rends(e,D){if(!e.lot)return false;if(e.o.k=='recolter'){e.lot=0;return false}if(!somme(e.bag)){e.lot=0;return false}
 if(D<6&&!g.S.dead&&g.weight()<g.maxW()){for(const k in e.bag)g.give(k,e.bag[k]);e.bag={};e.lot=0;fx('pick');g.G.ui.toast(`${e.nm} te donne son butin`);return false}
 if(e.o.k!='garder'||g.G.sous)return false;const d=depots(e).filter(s=>dst(s,e)<40).sort((a,b)=>dst(a,e)-dst(b,e))[0];if(!d)return false;e.act='Range son butin';if(!va(e,d.x,d.z,2))return true;for(const k in e.bag)d.inv[k]=(d.inv[k]||0)+e.bag[k];e.bag={};e.lot=0;g.G.ui.dirty=1;return false}

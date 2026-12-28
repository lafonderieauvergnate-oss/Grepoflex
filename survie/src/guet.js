// Tours de guet : chacune a son garde. Il dépend du camp, pas de ta troupe : il n'obéit pas aux ordres et ne prend pas de place.
// Il tire de là-haut et ne descend que pour manger et dormir, le jour, chacun son tour.
import {BUILDS,DAY} from './data.js';
import {H,inLake,slope} from './world.js';
import {pose} from './models.js';
import {va,centre,aDeQuoi,payer} from './cite.js';
import {relais,faim,besoins} from './foyer.js';
import {ennemis} from './instinct.js';
import {vue} from './ciel.js';
import {menace} from './menaces.js';
import {derriere} from './pieges.js';
import {fx} from './snd.js';
import * as g from './game.js';
export const HAUT=4.6,PLUS=10; // hauteur du plancher, portée gagnée
export const GARDES={archer:{viandec:8,bois:30,peau:4},frondeur:{viandec:6,fibre:20}};
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),tours=()=>g.G.structs.filter(s=>s.k=='guet'||s.k=='baliste');
export const garde=e=>e.o?.k=='guet';
export const gardes=()=>g.G.ents.filter(e=>e.fac=='ally'&&!e.dead&&!e.gone&&garde(e));
export function tour(e){if(e.tr&&g.G.structs.includes(e.tr))return e.tr;const t=e.o.t;return e.tr=t&&tours().find(s=>Math.hypot(s.x-t[0],s.z-t[1])<.5)||null}
export const gardeDe=s=>gardes().find(e=>tour(e)===s);
export const portee=e=>(e.d.rng+PLUS)*vue();
const pied=(s,d=1.85)=>({x:s.x+Math.sin(s.r)*d,z:s.z+Math.cos(s.r)*d});
const poste=(e,s)=>{const c=centre(s);e.o={k:'guet',x:c.x,z:c.z,t:[s.x,s.z]};e.tr=s;e.but=null};
const niveau=()=>Math.max(1,Math.min(14,Math.round(g.S.p.l*.6)));
// recruter : payé en vivres et en matériel, avec le sac et les coffres ; paye : une commande déjà réglée par le camp (voir commandes.js)
export function recrute(s,k,paye){const G=g.G,c=GARDES[k];if(!c||gardeDe(s))return false;if(!paye){if(!aDeQuoi(c,1)){fx('no');return false}payer(c)}s.av=null;
 let x=pied(s,3).x,z=pied(s,3).z;for(let i=0;i<40;i++){const a=rnd(0,6.28),d=rnd(6,13),X=s.x+Math.cos(a)*d,Z=s.z+Math.sin(a)*d;if(H(X,Z)>.6&&!inLake(X,Z)&&slope(X,Z)<.6&&!g.nearS(X,Z).some(b=>dst(b,{x:X,z:Z})<2.4)){x=X;z=Z;break}}
 const e=g.spawn(k,x,z,{fac:'ally',l:niveau(),fa:90,o:{k:'guet'}});poste(e,s);for(let i=1;i<e.l;i++)grade(e);e.hp=e.max;g.S.st.gardes=(g.S.st.gardes||0)+1;fx('join');g.xp(20);G.ui.toast(`${e.nm} prend son poste ${s.k=='baliste'?'à la baliste':'sur la tour'}`,'or');G.ui.dirty=1;g.save();return true}
// un garde place ses points tout seul : la force d'abord
export function grade(e){e.pts=0;const a=e.ap,k=a.force<=a.vie?'force':'vie';a[k]++;g.maj(e)}
export function congedie(e){choit(e);e.fac='neutral';e.o=null;e.hx=e.x;e.hz=e.z;e.foe=null;e.tr=null;g.G.ui.dirty=1}

// ---- son emploi du temps : deux équipes, une tour sur deux
const equipe=e=>{const s=tour(e);return s?Math.max(0,tours().sort((a,b)=>a.x-b.x||a.z-b.z).indexOf(s))%2:0};
export const somnole=e=>{const h=g.S.t/DAY,q=equipe(e)?.32:.06;return h>q&&h<q+.22};
const HORS=48;
// ce qui menace le camp : pillards, bêtes en colère, et prédateurs qui s'approchent trop
export const cible=(e,o,r)=>{if(o.tame>0||o.tor>0||o.suiv||o.dor)return false;const d=dst(o,e);return d<r&&(o.fac=='bandit'||o.ang>0||d<21)};
export function alerte(e){const s=tour(e)||e;return menace()||ennemis().some(o=>(o.fac=='bandit'||o.ang>0)&&dst(o,s)<HORS)}
const affame=e=>faim(e)<38&&!(e.vr>g.now());
export const etat=e=>e.down>0?'À terre':e.dort?'Dort':tour(e)?.serv===e?tour(e).sec?'Attend des traits':'Sert la baliste':e.haut?e.foe?'Défend le camp':'Fait le guet':e.act||'Rejoint sa tour';

// en bas : manger, dormir, ou regagner la tour
export function pense(e){const G=g.G;let s=tour(e);if(!s){s=tours().find(t=>!gardeDe(t));if(s){poste(e,s);G.ui.toast(`${e.nm} a un nouveau poste`)}}
 if(e.foe&&(e.foe.dead||e.foe.ko||e.foe.gone||dst(e,e.foe)>22))e.foe=null;const al=alerte(e);
 let b=s&&al?9:15,t=null;for(const o of ennemis()){const d=dst(o,e);if(d<b&&(o.fac=='bandit'||o.ang>0)){b=d;t=o}}if(t||!al&&!s)e.foe=t;if(e.foe){g.leve(e);return}
 if(!al){if(affame(e)){if(relais(e,0))return;e.vr=g.now()+80;if(G.jeunG!=g.S.day){G.jeunG=g.S.day;G.ui.toast(`${e.nm} descend manger, mais il n'y a plus de vivres au camp`,'mal')}}else if(somnole(e)){relais(e,1);return}}
 else g.leve(e);
 if(!s){e.act='Attend un nouveau poste';va(e,e.o.x+2.4,e.o.z+2.4,1.6);return}
 if(s.k=='baliste'){e.act=al?'Court à la baliste':'Rejoint la baliste';if(s.serv===e){e.goal=null;return}const q=derriere(s);if(va(e,q.x,q.z,1.1)){e.goal=null;e.foe=null}return}
 const p=pied(s);e.act=al?'Court à sa tour':'Rejoint sa tour';if(va(e,p.x,p.z,.7)){e.x=p.x;e.z=p.z;e.goal=null;e.foe=null;e.ec={p:0,d:1}}}
function reflechit(e,s){if(e.foe&&(e.foe.dead||e.foe.ko||e.foe.gone||e.foe.fac=='ally'||dst(e,e.foe)>portee(e)+4))e.foe=null;let b=1e9,t=null;for(const o of ennemis()){const d=dst(o,e);if(d<b&&cible(e,o,portee(e))){b=d;t=o}}if(t)e.foe=t;
 if(!e.foe&&!alerte(e)&&(affame(e)||somnole(e)))e.ec={p:1,d:-1}}
// sur l'échelle ou sur la plateforme : il tient sa place, le reste du jeu ne le déplace pas
export function step(e,dt,vis){const s=tour(e);if(!s){e.haut=0;e.ec=null;return false}
 if(!e.haut&&!e.ec)return false;const p=pied(s,1.55);let dn=0,v=0;
 if(e.ec){const c=e.ec;c.p+=c.d*dt/2.2;e.atk=-1;v=1.6;if(c.p>=1){e.ec=null;e.haut=1;e.th=0}else if(c.p<=0){e.ec=null;e.haut=0;const q=pied(s,1.9);e.x=q.x;e.z=q.z;e.y=g.gy(q.x,q.z,s.y+1);e.but=null;return true}else{const u=Math.min(1,c.p/.86),k=Math.max(0,(c.p-.86)/.14),y0=g.gy(p.x,p.z,s.y+1);e.haut=c.p>.4?1:0;e.x=p.x+(s.x-p.x)*k;e.z=p.z+(s.z-p.z)*k;e.y=y0+(s.y+HAUT-y0)*u;e.yaw=s.r+Math.PI}}
 if(e.haut&&!e.ec){e.x=s.x;e.z=s.z;e.y=s.y+HAUT;e.v=0;e.goal=null;e.th-=dt;if(e.th<=0){e.th=.35+Math.random()*.15;reflechit(e,s)}
  const t=e.foe;let w;if(t){w=Math.atan2(t.x-e.x,t.z-e.z);if(e.cd<=0&&e.atk<0&&dst(e,t)<portee(e)){e.atk=0;e.cd=e.d.cd*rnd(.9,1.2)*(faim(e)<=0?1.5:1);e.at=t}}else{if(!(e.vT>g.now())){e.vT=g.now()+rnd(3,7);e.vA=Math.atan2(s.x-e.o.x,s.z-e.o.z)+rnd(-1.5,1.5)}w=e.vA}
  let d=(w-e.yaw+Math.PI)%(Math.PI*2);if(d<0)d+=Math.PI*2;d-=Math.PI;e.yaw+=d*Math.min(1,dt*(t?8:2));
  if(e.atk>=0){const o=e.atk;e.atk+=dt/.62;if(o<.42&&e.atk>=.42&&e.at&&!e.at.dead)g.hit(e,e.at);if(e.atk>=1)e.atk=-1}
  if(!(e.hurtT>0)&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+e.max*dt*.006)}
 if(vis){if(!e.hc)pose(e.R,dt,v,e.atk,dn,0);e.R.g.position.set(e.x,e.y,e.z);e.R.g.rotation.y=e.yaw}return true}
// touché à mort là-haut, congédié ou tour perdue : il se retrouve au pied
export function choit(e){const s=tour(e);if(s&&(e.haut||e.ec)){const p=pied(s,2.1);e.x=p.x;e.z=p.z;e.y=g.gy(p.x,p.z,s.y+1)}e.haut=0;e.ec=null}
export {besoins};
// le héros peut y monter aussi
export function grimpe(s){const p=g.S.p,q=pied(s,.55);p.x=q.x;p.z=q.z;p.y=s.y+HAUT;fx('bois')}
export const perche=()=>{const p=g.S.p;return tours().find(s=>s.k=='guet'&&Math.abs(p.y-s.y-HAUT)<.5&&Math.abs(p.x-s.x)<1.5&&Math.abs(p.z-s.z)<1.5)};
export function descends(s){const p=g.S.p,q=pied(s,2.1);p.x=q.x;p.z=q.z;p.y=g.gy(q.x,q.z,s.y+1);fx('bois')}
export const nomT=s=>BUILDS[s.k].n;

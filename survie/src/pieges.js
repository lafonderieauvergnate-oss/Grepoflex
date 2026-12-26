// Ce qui défend le camp sans personne, ou presque : fosse à pieux, filet au sol, baliste.
import {BUILDS} from './data.js';
import {H} from './world.js';
import {aDeQuoi,payer,centre,depots} from './cite.js';
import {entrave} from './elevage.js';
import {ennemis} from './instinct.js';
import {gardeDe,cible} from './guet.js';
import {vue} from './ciel.js';
import {fx} from './snd.js';
import * as g from './game.js';
export const PIEGES=new Set(['pieux','filet']);
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),mod=a=>Math.atan2(Math.sin(a),Math.cos(a));
// l'auteur des dégâts d'un piège : ni toi ni un compagnon, mais l'expérience te revient
const AUTEUR={piege:1,fac:'ally',d:{},x:0,z:0};
const passe=(e,s,r)=>!e.dead&&!e.gone&&!e.ko&&!(e.down>0)&&!e.d.boss&&(e.fac=='bandit'||e.fac=='wild'&&!(e.tame>0)&&!(e.fcd>0)&&!e.suiv)&&Math.abs(e.y-s.y)<1.5&&dst(e,s)<r+(e.sz>1.4?.7:0);
function pieux(s){for(const e of g.G.ents){if(!passe(e,s,1.05)||e.fac=='wild'&&!(e.ang>0||e.d.agg&&!e.d.prey))continue;s.pret=g.now()+1.5;AUTEUR.x=s.x;AUTEUR.z=s.z;g.hurt(e,46+g.S.p.l*3,AUTEUR);if(!e.dead&&!(e.sz>1.4)&&!(e.li>0)){e.cloue=1.6}
  fx('bois',dst(s,g.S.p));g.S.st.pieg=(g.S.st.pieg||0)+1;s.hp-=42;if(s.hp<=0)g.hurtS(s,1);return}}
function filet(s){if(s.vide)return;for(const e of g.G.ents){if(!passe(e,s,1.05)||e.sz>1.4||e.men||e.li>0)continue;s.vide=1;s.m.geometry=g.geoFeu(s);entrave(e);if(e.li>0)e.li*=1.7;g.S.st.pieg=(g.S.st.pieg||0)+1;fx('treuil',dst(s,g.S.p));return}}
export function retends(s){s.vide=undefined;s.m.geometry=g.geoFeu(s);fx('treuil',dst(s,g.S.p));g.chips(s.x,s.y+.3,s.z,'#e2cf9f',6,1.2)}

// ---- la baliste
export const PORTEE=62;const VIT=64,DELAI=2.3;
const libre=s=>g.G.bal!==s;
// l'affût tourne sur son pied ; le servant se tient derrière
export const derriere=(s,d=1.5)=>({x:s.x-Math.sin(s.a)*d,z:s.z-Math.cos(s.a)*d});
export function sers(s){const G=g.G;if(G.mount||g.S.dead)return;if(gardeDe(s)){G.ui.toast('Un garde s\'en occupe déjà','mal');return}G.bal=s;g.setBuild(null);G.cam.yaw=s.a;fx('treuil');if(!G.ditB){G.ditB=1;G.ui.toast(G.tac?'Vise en glissant, touche « Tirer ». Marche pour lâcher la baliste':'Clic pour tirer, clic droit pour viser de près. Marche pour lâcher la baliste')}}
export function lache(){g.G.bal=null}
export const munitions=()=>{const c={carreau:1};let n=g.S.inv.carreau||0;if(aDeQuoi(c))for(const d of depots(g.S.p))n+=d.inv.carreau||0;return n};
function part(s,from,q,dmg){const a=Math.atan2(q.x-s.x,q.z-s.z);g.shoot(from,s.x+Math.sin(a)*1.25,s.y+1.42,s.z+Math.cos(a)*1.25,q,VIT,dmg,18,'carreau');s.tir=g.now()+DELAI;s.recul=1;fx('claque',dst(s,g.S.p))}
export function tire(){const s=g.G.bal,p=g.S.p;if(g.now()<(s.tir||0)||p.cd>0)return;if(!aDeQuoi({carreau:1},1)){p.cd=1;fx('no');g.G.ui.toast('Plus de traits : l\'établi en fabrique par quatre','mal');return}payer({carreau:1});g.S.st.bal=(g.S.st.bal||0)+1;part(s,p,g.aim(120),88+p.l*5);g.G.shake=Math.max(g.G.shake||0,.14);g.G.ui.vibre(26)}
// un garde ne tire que ce que les coffres du camp lui donnent
function garde(s,e,dt){const r=PORTEE*vue();let t=s.but;if(!t||t.dead||t.gone||t.ko||t.fac=='ally'||dst(t,s)>r+6)t=s.but=null;if((s.chT=(s.chT||0)-dt)<=0){s.chT=.4;let b=1e9;for(const o of ennemis()){const d=dst(o,s);if(d<b&&d>5&&cible(e,o,r)){b=d;t=s.but=o}}}
 if(!t)return null;const d=dst(t,s),av=t.v>.5?d/VIT*t.v:0,q={x:t.x+Math.sin(t.yaw)*av,y:t.y+t.ht*.5,z:t.z+Math.cos(t.yaw)*av};
 if(g.now()>(s.tir||0)&&Math.abs(mod(Math.atan2(q.x-s.x,q.z-s.z)-s.a))<.12){const c=depots(centre(s)).find(b=>b.inv.carreau>0);if(!c){s.sec=1;if(g.G.ditS!=g.S.day){g.G.ditS=g.S.day;g.G.ui.toast('La baliste n\'a plus de traits : mets-en dans un coffre du camp','mal')}s.tir=g.now()+6;return q}s.sec=0;g.take({carreau:1},c.inv);part(s,e,q,(70+e.l*5)*1);g.uxp(e,2)}return q}
export function pas(dt){const G=g.G,p=g.S.p,t=g.now();for(const e of G.ents)if(e.cloue>0){e.cloue-=dt;e.v=0}
 for(const s of G.structs.slice()){if(s.k=='pieux'){if(!(s.pret>t))pieux(s)}else if(s.k=='filet'){filet(s);if(s.vide&&G.ents.some(e=>e.fac=='ally'&&e.d.h&&!e.dead&&!(e.down>0)&&!e.foe&&dst(e,s)<1.8))retends(s)}
  else if(s.k=='baliste'){s.a??=g.rot(s);let w=null,h=0;
   if(G.bal===s){const K=G.keys,m=G.joy?G.joy.m>.5:K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight;if(g.S.dead||G.mount||p.roll>0||!G.pause&&(m||K.Space))G.bal=null;else{w=G.cam.yaw;h=-G.cam.p*.8}}
   else{const e=gardeDe(s);if(e&&!e.dort&&!(e.down>0)&&!e.foe&&dst(e,derriere(s))<1.3){const q=garde(s,e,dt);if(q){w=Math.atan2(q.x-s.x,q.z-s.z);h=Math.atan2(q.y-s.y-1.4,Math.hypot(q.x-s.x,q.z-s.z))}s.serv=e}else s.serv=null}
   if(w!=null)s.a=mod(s.a+mod(w-s.a)*Math.min(1,dt*(G.bal===s?14:4)));s.h=(s.h||0)+(Math.max(-.35,Math.min(.5,h))-(s.h||0))*Math.min(1,dt*6);s.recul=Math.max(0,(s.recul||0)-dt*2.4);
   s.tete.rotation.set(-s.h,s.a-g.rot(s),0,'YXZ');s.tete.position.set(0,1.02,0).addScaledVector(Z.set(Math.sin(s.a-g.rot(s)),0,Math.cos(s.a-g.rot(s))),-.16*s.recul);s.tete.children[0].visible=!(s.tir>t+.35);
   if(G.bal===s){const q=derriere(s);p.x=q.x;p.z=q.z;p.y=g.gy(q.x,q.z,s.y+1);p.yaw=s.a;G.pv=0;G.vy=0}
   else if(s.serv){const q=derriere(s);s.serv.x+=(q.x-s.serv.x)*Math.min(1,dt*6);s.serv.z+=(q.z-s.serv.z)*Math.min(1,dt*6);s.serv.yaw=s.a}}}
 if(G.bal&&!G.structs.includes(G.bal))G.bal=null}
import {Vector3} from '../lib/three.module.js';const Z=new Vector3();
export function raz(){g.G.bal=null}
export const sol=s=>H(s.x,s.z),nomP=k=>BUILDS[k].n;export {libre};

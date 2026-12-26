// Talos, le géant de bronze qui garde la forge au pied du volcan. Son métal arrête presque tout ;
// après chacune de ses grandes attaques il plie le genou, et la cheville par où coule son sang de feu s'ouvre.
import * as T from '../lib/three.module.js';
import {DAY} from './data.js';
import {H,PLACES} from './world.js';
import {fx} from './snd.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),S=()=>g.S,C=()=>PLACES.forge2;
const REVEIL=19,LAISSE=44,OUVERT=6,RETOUR=5; // réveil, laisse autour de la forge, durée d'ouverture, jours avant son retour
export const vaincu=()=>{const j=S().i2?.tal;return j!=null&&S().day-j<RETOUR};
const lui=()=>g.G.ents.find(e=>e.k=='talos'&&!e.gone);
export const conseil=e=>e.vul>0?'Sa cheville est ouverte : frappe, vite !':'Son bronze arrête tout. Esquive sa grande attaque, il s\'ouvrira';
let roches=[],RM,gey=0;
const vise=e=>{const L=[S().p,...g.G.ents].filter(o=>(o===S().p?!S().dead&&!(g.G.wake>0):o.fac=='ally'&&!o.dead&&!(o.down>0)&&!o.abord)&&dst(o,C())<LAISSE);return L.sort((a,b)=>dst(a,e)-(a===S().p?6:0)-dst(b,e)+(b===S().p?6:0))[0]};
export function songe(e){const c=C();if(e.dor){e.foe=null;e.goal=null;return}const t=e.foe&&dst(e.foe,c)<LAISSE&&!(e.foe.down>0)&&!e.foe.dead&&Math.random()<.93?e.foe:vise(e);
 if(!t||dst(S().p,c)>LAISSE+22||S().dead){e.foe=null;e.goal={x:c.x,z:c.z-3,r:2.5,run:1};if(dst(e,e.goal)<4&&!e.foe){e.hp=e.max;e.dor=1;e.rage=0;e.vul=0;e.arm=null;e.goal=null}return}e.foe=t}
// après une grande attaque : le genou à terre
function ouvre(e,t=OUVERT){e.vul=t;e.arm=-.15;fx('stun',dst(e,S().p));g.G.ui.num(e,'Cheville ouverte !','#ffd34d');if(!ZO.etat().dT){ZO.etat().dT=1;g.G.ui.toast('Talos plie le genou : sa cheville est ouverte, frappe tant que tu peux','or')}}
const COUPS={
 // trois quartiers de roche en fusion, là où tu es et là où tu vas
 roche(e,t){fx('roar',dst(e,S().p));e.fige=2.4+(e.rage?.5:0);const n=e.rage?5:3;for(let i=0;i<n;i++){const a=(t.v||0)*.55*i,x=t.x+(t===S().p?Math.sin(g.G.mdir||0)*(g.G.pv||0)*.5*i:Math.sin(t.yaw)*a)+rnd(-1,1)*i*.7,z=t.z+(t===S().p?Math.cos(g.G.mdir||0)*(g.G.pv||0)*.5*i:Math.cos(t.yaw)*a)+rnd(-1,1)*i*.7,d=1.25+i*.38;lance(e,x,z,d);ZO.annonce(x,z,3.1,d,()=>{fx('slam',Math.hypot(x-S().p.x,z-S().p.z));g.G.shake=Math.max(g.G.shake||0,.18);ZO.frappe(x,z,3.1,46,e,2.5);eclat(x,z,10)})}e.suite=1.25+(n-1)*.38+.35},
 // un bond : il retombe où tu étais
 bond(e,t){fx('roar',dst(e,S().p));const d=1.35,c=C(),D=dst(t,c),k=D>25?25/D:1,x=c.x+(t.x-c.x)*k,z=c.z+(t.z-c.z)*k;e.bon={x0:e.x,z0:e.z,x,z,t:0,d};e.fige=d+.4;ZO.annonce(x,z,6.4,d,()=>{fx('slam');fx('boum');g.G.shake=.7;ZO.frappe(x,z,6.4,66,e);for(let i=0;i<20;i++){const a=i*.314;g.chips(x+Math.cos(a)*5.5,H(x,z)+.3,z+Math.sin(a)*5.5,'#c9ab6a',2,4)}});e.suite=d+.35},
 // un jet de feu droit devant : il se propage, on sort de la ligne
 souffle(e,t){const a=Math.atan2(t.x-e.x,t.z-e.z);e.fige=2.9;e.yaw=a;fx('roar',dst(e,S().p));for(let i=0;i<7;i++){const r=1.7+i*.32,d=2.6+i*2.7,x=e.x+Math.sin(a)*d,z=e.z+Math.cos(a)*d;ZO.annonce(x,z,r,.95+i*.17,()=>{ZO.frappe(x,z,r,24,e,4);eclat(x,z,7)},'#ff9a2a')}e.suite=.95+7*.17+.2}};
const eclat=(x,z,n)=>{for(let i=0;i<n;i++)g.chips(x+rnd(-1.8,1.8),H(x,z)+.3,z+rnd(-1.8,1.8),i%3?'#ff8a2a':'#3a2a22',2,4.5)};
function lance(e,x,z,d){RM||(RM=new T.MeshBasicMaterial({color:'#ff8230'}));const m=new T.Mesh(new T.IcosahedronGeometry(.75,1),RM);g.ajoute(m);roches.push({m,x0:e.x+Math.sin(e.yaw),z0:e.z+Math.cos(e.yaw),y0:e.y+e.ht,x,z,t:0,d})}
export function combat(e,t,d,dt){if(e.vul>0||e.bon||e.suite>0){e.cd=Math.max(e.cd,.6);return}if(e.hp<e.max*.5&&!e.rage){e.rage=1;fx('roar');g.G.shake=.5;g.G.ui.toast('Le bronze de Talos rougit : la forge entière s\'embrase !','mal')}
 e.bt=(e.bt??3)-dt;if(e.bt>0||e.atk>=0)return;e.bt=e.rage?3.4:5;const r=Math.random();(d>13?(r<.55?COUPS.roche:COUPS.bond):r<.42?COUPS.souffle:r<.75?COUPS.bond:COUPS.roche)(e,t)}
export function pas(dt){for(const r of roches){r.t+=dt;const k=Math.min(1,r.t/r.d);r.m.position.set(r.x0+(r.x-r.x0)*k,r.y0+(H(r.x,r.z)-r.y0)*k+Math.sin(k*Math.PI)*11,r.z0+(r.z-r.z0)*k);r.m.rotation.x+=dt*6;if(k>=1){g.retire(r.m);r.m.geometry.dispose();r.f=1}}if(roches.some(r=>r.f))roches=roches.filter(r=>!r.f);
 const p=S().p,c=C(),e=lui();if(!e){if(ZO.ici()&&!vaincu()&&dst(p,c)<135&&!S().dead)g.spawn('talos',c.x,c.z-3,{l:1,nm:' ',yaw:0,dor:1});return}if(e.dead)return;const D=dst(e,p);if(D>190){g.removeEnt(e);return}
 if(e.dor){e.R.g.rotation.y=e.yaw=0;if(!S().dead&&!g.G.nav&&(D<REVEIL||e.hp<e.max)){e.dor=0;e.bt=2.2;fx('roar');g.G.shake=.8;g.G.ui.toast('La statue ouvre les yeux. Talos se lève !','mal')}return}
 if(e.fige>0)e.fige-=dt;
 if(e.bon){const b=e.bon;b.t+=dt;const k=Math.min(1,b.t/b.d);e.x=b.x0+(b.x-b.x0)*k;e.z=b.z0+(b.z-b.z0)*k;e.y=g.gy(e.x,e.z);e.R.g.position.set(e.x,e.y+Math.sin(k*Math.PI)*8,e.z);if(k>=1)e.bon=null}
 if(e.suite>0&&(e.suite-=dt)<=0){e.suite=0;ouvre(e,e.rage?OUVERT-.8:OUVERT)}
 if(e.vul>0){e.vul-=dt;e.fige=.12;e.cd=Math.max(e.cd,.5);e.R.assis=1;e.R.g.position.y=e.y-.55;if(Math.random()<dt*14)g.chips(e.x+rnd(-.5,.5),e.y+.35,e.z+rnd(-.5,.5),'#ffb02e',1,1.6);if(e.vul<=0){e.vul=0;e.arm=null;e.R.assis=0;fx('pierre',D)}}
 if(e.rage&&e.foe&&(gey-=dt)<=0){gey=rnd(2.2,3.4);const o=e.foe,x=o.x+rnd(-8,8),z=o.z+rnd(-8,8);ZO.annonce(x,z,2.3,1.3,()=>{fx('slam',Math.hypot(x-p.x,z-p.z));ZO.frappe(x,z,2.3,28,e,3);eclat(x,z,6)})}}
export function mort(e){ZO.etat().tal=S().day;S().st.talos=(S().st.talos||0)+1;e.bon=null;fx('level');fx('boum');g.G.shake=.9;const n=S().st.talos;setTimeout(()=>{if(n==1)g.G.ui.open('fin2');else g.G.ui.toast('Talos s\'effondre encore. Le volcan le reforgera dans quelques jours','or')},2600)}
export function raz(){for(const r of roches)g.retire(r.m);roches=[]}
export const DUREE=DAY;

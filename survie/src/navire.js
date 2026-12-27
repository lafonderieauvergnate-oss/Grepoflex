// Le bateau : amarré au ponton, il mène à la grande île avec les compagnons qui suivent. Il reste où on le laisse.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {H,slope,inLake} from './world.js';
import {borne} from './terre2.js';
import {buildMesh,pose} from './models.js';
import {fx} from './snd.js';
import {ITEMS} from './data.js';
import * as LA from './large.js';
import * as CT from './cites.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const tour=(a,b,m)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-m,m)};
let B=null,vit=0,roulis=0,t=0,ecT=0;
const FOND=-.75,HAUT=.37; // tirant d'eau, hauteur du pont
const flot=(x,z)=>H(x,z)<FOND&&!inLake(x,z);
const coque=(x,z,a)=>[[0,0],[0,4.2],[0,-3.8],[1.3,1],[-1.3,1]].every(([u,v])=>flot(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v));
// ---- le ponton : il cherche seul l'eau profonde, selon les quatre directions de la grille
const LG=11.4,LARGE=[0,.95,1.25,1.6];
export function place(k){const G=g.G,p=S().p,yaw=G.cam.yaw,C=G.cible,x=C?C.x:p.x+Math.sin(yaw)*3.6,z=C?C.z:p.z+Math.cos(yaw)*3.6,o={k,x,z,r:0,ok:true};let b=null;const non=w=>{if(o.ok){o.ok=false;o.why=w}};
 for(let i=0;i<4;i++){const r=i*Math.PI/2,h=H(x+Math.sin(r)*LG,z+Math.cos(r)*LG);if(b==null||h<b){b=h;o.r=r}}
 const h=H(x,z);o.y=clamp(h-.1,.12,1.5);if(h>1.7)non('Trop haut : pose-le au bord de la mer');else if(h<-.35||inLake(x,z))non('Pose le départ du ponton sur le sable');else if(b>-.8)non('L\'eau n\'est pas assez profonde ici');
 if(g.tout().some(s=>s.k=='ponton'&&dst(s,o)<220))non('Il y a déjà un ponton sur cette côte');if(g.tout().some(s=>s.k!='rue'&&dst(s,o)<3))non('Pas assez de place');if(g.gene(x,z,1))non('Quelque chose gêne : récolte d\'abord');return o}
// emprise au sol, utilisée pour marcher dessus
export const emprise=s=>{const a=Math.round(Math.sin(s.r)),b=Math.round(Math.cos(s.r)),x1=s.x-a*1.1,x2=s.x+a*12.65,z1=s.z-b*1.1,z2=s.z+b*12.65,w=LARGE[s.nv||1];return{x0:Math.min(x1,x2)-(a?0:w),x1:Math.max(x1,x2)+(a?0:w),z0:Math.min(z1,z2)-(b?0:w),z1:Math.max(z1,z2)+(b?0:w),y0:s.y-.4,y1:s.y+.46}};
// le mouillage : à droite ou à gauche du ponton, sinon au bout
export function mouillage(s,large){const a=Math.sin(s.r),b=Math.cos(s.r),e=1.75+LARGE[s.nv||1],pris=[...tous().filter(n=>!n.on),...occupes()];for(const [u,v,q]of large?[[0,17.5,1.57],[6,15,0],[-6,15,0],[0,22,1.57],[8,20,0],[-8,20,0]]:[[e,9.5,0],[-e,9.5,0],[e,12,0],[-e,12,0],[0,15.2,1.57],[0,17.6,0],[3.5,17,0],[-3.5,17,0],[0,20,0],[0,24,0]]){const x=s.x+b*u+a*v,z=s.z-a*u+b*v;if(!pris.some(n=>Math.hypot(n.x-x,n.z-z)<(Math.abs(u)<1?6:3.4))&&coque(x,z,s.r+q))return{x,z,yaw:s.r+q}}return{x:s.x+a*20,z:s.z+b*20,yaw:s.r}}
export function amarre(s,dit){const m=mouillage(s);S().nav={...m,inv:S().nav?.inv};vit=0;montre();if(dit)g.G.ui.toast('Ton bateau est au ponton','or')}
export const pontons=()=>g.G.structs.filter(s=>s.k=='ponton');
export const loin=s=>!tous().some(n=>dst(n,s)<32);
// ---- plusieurs bateaux : S.nav est celui dont on se sert, S.flotte ceux qui attendent
export const flotte=()=>S().flotte||(S().flotte=[]),tous=()=>S().nav?[S().nav,...flotte()]:[...flotte()];
let occupes=()=>[];export const encombre=f=>{occupes=f};
export const proche=(p,d=1e9)=>tous().map(n=>[dst(n,p),n]).filter(a=>a[0]<d).sort((a,b)=>a[0]-b[0])[0]?.[1];
const prends=n=>{const L=flotte(),i=L.indexOf(n);if(i>=0){L[i]=S().nav;S().nav=n}};
// un ponton agrandi abrite un bateau de plus
export function agrandi(s){S().st.port=1;s.bb=emprise(s);const la=tous().filter(n=>!n.on&&dst(n,s)<24);for(const n of la)n.x=1e6;for(const n of la)Object.assign(n,mouillage(s));if(tous().length<(s.nv||1)){const m=mouillage(s);if(S().nav)flotte().push(m);else S().nav=m;montre();g.G.ui.toast(`Un ${['','premier','deuxième','troisième'][tous().length]} bateau t'attend au ponton`,'or')}}
// la cale : ce que le bateau transporte, à portée tant qu'on est à bord ou tout près
export const CALE=300,poids=n=>Object.keys(n.inv||{}).reduce((a,k)=>a+n.inv[k]*(ITEMS[k]?.w||0),0);
export const bateau=(d=18)=>{const n=S().nav;return n?.on?n:proche(S().p,d)};
export const cale=n=>n&&{k:'coffre',cale:1,tri:'non',inv:n.inv||(n.inv={}),n,x:n.x,z:n.z,r:0,y:0};
const autres=[];
function rangees(){const L=flotte();while(autres.length<L.length){const b=new T.Group(),v=buildMesh('voile');v.position.set(0,5.55,.5);v.scale.y=.13;b.add(buildMesh('bateau'),v);g.ajoute(b);autres.push(b)}autres.forEach((b,i)=>{const n=L[i];b.visible=!!n&&!g.G.sous&&dst(n,S().p)<420;if(b.visible){b.position.set(n.x,Math.sin(t*1.1+i*2+1)*.06,n.z);b.rotation.set(0,n.yaw,Math.sin(t*.7+i)*.025)}})}
// ---- à bord
export const enMer=()=>!!S().nav?.on;
const PLACES_=[[-.45,-1.6],[.45,-1.6],[-.45,.3],[.45,.3],[-.45,1.5],[.45,1.5]];
const bord=()=>g.G.ents.filter(e=>e.abord&&!e.dead);
function montre(){const n=S().nav;if(!n){if(B)B.visible=false;return}if(!B){B=new T.Group();const c=buildMesh('bateau'),v=buildMesh('voile');v.position.set(0,5.55,.5);B.add(c,v);B.v=v;B.vu=c;g.ajoute(B)}B.visible=true;poseB(0)}
function poseB(dt){const n=S().nav,k=n.on?1:.55;t+=dt;const y=Math.sin(t*1.1)*.07*k+Math.sin(t*.63+1)*.05*k;B.position.set(n.x,y,n.z);B.rotation.set(Math.sin(t*.9)*.018*k-vit*.0016,n.yaw,Math.sin(t*.75+.6)*.03*k+roulis,'YXZ');const u=.16+.84*clamp(vit/6,0,1);B.v.scale.set(1,lerp(B.v.scale.y,n.on?u:.13,Math.min(1,dt*3||1)),1);n.y=y}
const surPont=(u,v)=>{const n=S().nav,a=Math.sin(n.yaw),b=Math.cos(n.yaw);return{x:n.x+b*u+a*v,z:n.z-a*u+b*v,y:(n.y||0)+HAUT}};
export function embarque(){const G=g.G,p=S().p;if(S().nav?.on)return;prends(proche(p));const n=S().nav;if(!n)return;if(G.mount){g.unmount();if(G.mount)return}g.setBuild(null);n.on=1;vit=0;G.vy=0;G.swim=false;G.pv=0;let i=0;
 for(const e of g.allies())if(e.o.k=='suivre'&&!(e.down>0)&&dst(e,p)<75){monte(e,i++)}
 G.cam.yaw=n.yaw;S().st.nav=1;fx('join');G.ui.toast(`${i?`Toi et ${i} compagnon${i>1?'s':''} à bord. `:''}${G.tac?'Pousse le manche vers l\'avant pour hisser la voile':'{KeyW} pour hisser la voile'}, {KeyE} près d'une côte pour débarquer`);G.ui.dirty=1}
function monte(e,i){e.abord=i+1;e.foe=e.goal=e.at=null;e.atk=-1;e.v=0;e.vol=null;if(e.sur)e.sur=null}
// un compagnon à bord : assis à sa rame, ou dans la cale s'il n'y a plus de banc
export function passager(e,dt,vis){const n=S().nav;if(!n?.on){e.abord=0;return false}const q=(e.sz||1)<1.5&&PLACES_[e.abord-1],o=surPont(...(q||[0,0]));e.x=o.x;e.z=o.z;e.y=o.y;e.yaw=n.yaw;e.hp=Math.min(e.max,e.hp+e.max*.004*dt);const v=e.R.g.visible=e.vis=!!q&&vis;if(v){e.R.assis=e.d.h?1:0;pose(e.R,dt,0,-1);e.R.g.position.set(e.x,e.y-(e.d.h?.25:0),e.z);e.R.g.rotation.set(0,e.yaw,0)}return true}
// ---- la barre : on va où l'on regarde, la voile prend le vent peu à peu
export function barre(dt,mv,wa,jm,vite){const G=g.G,n=S().nav,p=S().p,va=mv?15*jm*(vite?1.3:1)*(poids(n)>CALE?.6:1):0;vit=lerp(vit,va,Math.min(1,dt*(va>vit?.55:1.1)));const a0=n.yaw;if(mv)n.yaw=tour(n.yaw,wa,dt*(.55+Math.min(.65,vit*.07)));roulis=lerp(roulis,clamp((n.yaw-a0)/(dt||1)*.09,-.12,.12),Math.min(1,dt*2));
 const x=n.x+Math.sin(n.yaw)*vit*dt,z=n.z+Math.cos(n.yaw)*vit*dt;if(coque(x,z,n.yaw)&&borne(x,z,1)&&!LA.heurte(x,z,n)){n.x=x;n.z=z}else if([.5,-.5,1,-1,1.5,-1.5].some(q=>{const u=n.yaw+q,X=n.x+Math.sin(u)*vit*dt*.6,Z=n.z+Math.cos(u)*vit*dt*.6;if(!coque(X,Z,n.yaw)||!borne(X,Z,1))return false;n.x=X;n.z=Z;return true}))vit=lerp(vit,Math.min(vit,5),Math.min(1,dt*2));else{if(vit>4){fx('bois');G.shake=.2}vit=Math.min(vit,.4);// à la côte : on pivote vers le large
  if(!coque(n.x,n.z,n.yaw)){n.yaw=a0;let f=null;for(let r=.6;r<9&&!f;r+=.6)for(let i=0;i<16&&!f;i++){const X=n.x+Math.sin(i*.393)*r,Z=n.z+Math.cos(i*.393)*r;if(coque(X,Z,n.yaw))f=[X,Z]}if(f){n.x=lerp(n.x,f[0],Math.min(1,dt*3));n.z=lerp(n.z,f[1],Math.min(1,dt*3))}}}
 if(!borne(x,z,1)&&!(ecT>g.now())){ecT=g.now()+14;G.ui.toast('Au-delà, rien que la mer. Reviens vers les îles')}
 poseB(dt);const o=surPont(0,-3.05);p.x=o.x;p.z=o.z;p.y=o.y;p.yaw=n.yaw;G.pv=0;G.vy=0;G.swim=false;p.atk=-1;p.st=Math.min(g.maxSt(),p.st+dt*14);
 if(vit>3&&Math.random()<dt*vit*.7){const e=surPont((Math.random()-.5)*2.2,Math.random()<.4?4:-4.4);g.chips(e.x,.1,e.z,'#eaf7fb',1,1)}
 const h=g.heros();h.monte=0;h.nage=h.saut=h.roul=0;pose(h,dt,0,-1,0,0);h.g.position.set(p.x,p.y,p.z);h.g.rotation.set(0,n.yaw,0)}
// où poser le pied : la rive la plus proche, praticable
export function rive(){const n=S().nav,q=CT.quai(n);if(q)return q;for(const s of pontons())if(dst(s,n)<24)return{x:s.x+Math.sin(s.r)*2.5,z:s.z+Math.cos(s.r)*2.5,y:s.y+.46};for(let r=3;r<19;r+=1)for(let i=0;i<24;i++){const a=n.yaw+i*.2618,x=n.x+Math.sin(a)*r,z=n.z+Math.cos(a)*r;if(H(x,z)>.45&&H(x,z)<6&&slope(x,z)<.95&&!inLake(x,z)&&!g.gene(x,z,.6))return{x,z}}return null}
export function debarque(){const G=g.G,n=S().nav,p=S().p,r=rive();if(!r){fx('no');G.ui.toast('Trop loin de la rive : approche-toi encore','mal');return false}const L=bord();n.on=0;vit=0;roulis=0;S().st.deb=1;for(const e of L){e.abord=0;if(e.o.k!='suivre')e.o={k:'suivre'}}
 p.x=r.x;p.z=r.z;p.y=r.y??g.gy(r.x,r.z);G.vy=0;G.cam.py=null;L.forEach((e,i)=>{let ok=0;for(let q=0;q<16;q++){const a=i*2.4+q*.8,d=1.8+i*.3+q*.25,x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d;if(H(x,z)>.2&&!inLake(x,z)){e.x=x;e.z=z;ok=1;break}}if(!ok){e.x=r.x;e.z=r.z}e.y=g.gy(e.x,e.z,p.y+1);e.R.assis=0});
 fx('psable');if(ZO.sur(r.x))ZO.debarque(r.x,r.z);g.save();return true}
export function mort(){const n=S().nav;if(!n?.on)return false;n.on=0;for(const e of bord())e.abord=0;return true}
// ---- cibles et repères
export function focus(tr){const p=S().p,n=proche(p);if(!n||S().nav.on)return;const d=dst(n,p);if(d<7.5)tr({x:lerp(p.x,n.x,.2),z:lerp(p.z,n.z,.2)},2,{k:'nav',t:'Embarquer sur ton bateau'},-.3)}
export function repere(M){const n=S().nav,p=S().p;if(n&&!n.on&&dst(n,p)>25)M.push({t:'Bateau',x:n.x,z:n.z,c:'moi',d:1});if(n?.on){const a=ZO.sur(p.x);if(!a)M.push({t:S().i2?.vu?'Aithalia':'Grande île',x:-770,z:-40,c:'or',d:1,pr:0});if(a||Math.hypot(p.x,p.z)>300)M.push({t:'Ophioussa',x:0,z:0,c:'moi',d:1});M.push(...CT.reperes())}}
export function reprend(){vit=roulis=0;rangees();const n=S().nav;if(!n){if(B)B.visible=false;return}montre();if(n.on){let i=0;for(const e of g.allies())if(e.o.k=='suivre'&&!(e.down>0)&&dst(e,n)<14)monte(e,i++)}}
export function pas(dt){const n=S().nav;if(!n||!B)return;rangees();const d=dst(n,S().p);B.visible=d<420;if(!n.on&&B.visible)poseB(dt)}
export const vitesse=()=>vit;

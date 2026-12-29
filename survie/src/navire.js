// Le bateau : amarré au ponton, il mène à la grande île avec les compagnons qui suivent. Il reste où on le laisse.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {H,slope,inLake} from './world.js';
import {borne} from './terre2.js';
import {buildMesh,pose} from './models.js';
import {fx} from './snd.js';
import {ITEMS} from './data.js';
import {aDeQuoi,payer} from './cite.js';
import * as LA from './large.js';
import * as CT from './cites.js';
import * as GM from './guerre.js';
import * as CP from './cap.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const tour=(a,b,m)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-m,m)};
let B=null,vit=0,roulis=0,t=0,ecT=0;
const FOND=-.75; // tirant d'eau
// ---- les bateaux : v vitesse, pv coque, cale en kg, ep force de l'éperon, hl et hw demi-longueur et demi-largeur, h pont, q barreur, bancs
const rang=(u,L)=>L.flatMap(v=>[[-u,v],[u,v]]);
export const BATS={
 voilier:{n:'Voilier',d:'Bon à tout. C\'est lui qui arrive avec un ponton neuf.',nv:1,c:{bois:110,fibre:60,peau:8,bronze:4},v:15,pv:300,cale:300,ep:1,hl:4.2,hw:1.3,h:.37,q:-3.05,m:'bateau',t:'voile',vo:[5.55,.5],b:rang(.45,[-1.6,.3,1.5])},
 barque:{n:'Barque rapide',d:'La plus vive, pour semer tout le monde. Coque fragile, deux rameurs.',nv:1,c:{bois:80,fibre:70,peau:10},v:21,pv:180,cale:140,ep:.6,hl:3.1,hw:1.05,h:.3,q:-2,m:'nef_b',t:'toile_b',vo:[3.98,.38],b:rang(.36,[-.5])},
 marchand:{n:'Navire marchand',d:'Lent et solide : sa cale vaut trois voiliers, et il vend en gros, sans casser les prix.',nv:2,c:{bois:220,fibre:110,peau:18,bronze:10},v:12,pv:520,cale:1000,ep:1,hl:5.6,hw:1.95,h:.55,q:-3.9,m:'nef_c',t:'toile_c',vo:[6.56,.58],b:rang(1,[-2,-.6,.8])},
 triere:{n:'Trière',d:'Le navire de guerre : éperon de bronze, baliste sur le pont, dix rameurs.',nv:3,c:{bois:320,fibre:150,peau:30,bronze:30,fer:14},v:17,pv:850,cale:220,ep:2.6,hl:6,hw:1.6,h:.45,q:-4.2,m:'nef_t',t:'toile_t',vo:[5.9,.48],b:rang(.62,[-2.8,-1.6,-.4,.8,2]),bal:3.5}};
export const type=n=>BATS[n?.k]||BATS.voilier,cap=n=>type(n).cale,sante=n=>n.pv??type(n).pv;
const flot=(x,z)=>H(x,z)<FOND&&!inLake(x,z);
const coque=(x,z,a,q=BATS.voilier)=>[[0,0],[0,q.hl],[0,.4-q.hl],[q.hw,1],[-q.hw,1]].every(([u,v])=>flot(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v));
// ---- le ponton : il cherche seul l'eau profonde, selon les quatre directions de la grille
const LG=11.4,LARGE=[0,.95,1.25,1.6];
// on vise à peu près la côte : il se cale sur la bonne place la plus proche, sinon une flèche y mène
let calT=-9,calV={x:0,z:0},calK='',cle='',cal=null,loinP=null,loin_=null;
export function place(k){const G=g.G,p=S().p,yaw=G.cam.yaw,C=G.cible,x=C?C.x:p.x+Math.sin(yaw)*3.6,z=C?C.z:p.z+Math.cos(yaw)*3.6,q=Math.round(x)+','+Math.round(z)+','+g.G.structs.length+','+g.G.sites.length;
 if(q!=cle&&!(k==calK&&Math.abs(g.now()-calT)<.12&&dst(calV,{x,z})<3)){cle=q;calV={x,z};calT=g.now();calK=k;const o=essaie(k,x,z);cal=o.ok||loin_&&dst(loin_,o)>45?o:CP.rivage((a,b)=>essaie(k,a,b),x,z,16,1,18)||o;if(cal.ok)loin_=null;else if(!loin_||dst(loinP,p)>50){loinP={x:p.x,z:p.z};loin_=CP.rivage((a,b)=>essaie(k,a,b),p.x,p.z,420,8,32)}}
 const o={...cal};if(!o.ok&&loin_){o.loin=loin_;o.why=`Bonne rive à ${Math.round(dst(loin_,p))} m : suis la flèche`}return o}
function essaie(k,x,z){const G=g.G,o={k,x,z,r:0,ok:true},h=H(x,z);let b=null;const non=w=>{if(o.ok){o.ok=false;o.why=w}};o.y=clamp(h-.1,.12,1.5);if(h>1.7){non('Trop haut : pose-le au bord de la mer');return o}if(h<-.35){non('Pose le départ du ponton sur le sable');return o}
 for(let i=0;i<4;i++){const r=i*Math.PI/2,h=H(x+Math.sin(r)*LG,z+Math.cos(r)*LG);if(b==null||h<b){b=h;o.r=r}}
 if(!borne(x,z))non('Hors de portée');if(inLake(x,z))non('Pose le départ du ponton sur le sable');else if(b>-.8)non('L\'eau n\'est pas assez profonde ici');if(!o.ok)return o;
 if(g.tout().some(s=>s.k=='ponton'&&dst(s,o)<220))non('Il y a déjà un ponton sur cette côte');if(g.tout().some(s=>s.k!='rue'&&dst(s,o)<3))non('Pas assez de place');if(g.gene(x,z,1))non('Quelque chose gêne : récolte d\'abord');return o}
// emprise au sol, utilisée pour marcher dessus
export const emprise=s=>{const a=Math.round(Math.sin(s.r)),b=Math.round(Math.cos(s.r)),x1=s.x-a*1.1,x2=s.x+a*12.65,z1=s.z-b*1.1,z2=s.z+b*12.65,w=LARGE[s.nv||1];return{x0:Math.min(x1,x2)-(a?0:w),x1:Math.max(x1,x2)+(a?0:w),z0:Math.min(z1,z2)-(b?0:w),z1:Math.max(z1,z2)+(b?0:w),y0:s.y-.4,y1:s.y+.46}};
// le mouillage : à droite ou à gauche du ponton, sinon au bout
// chaque coque occupe un rectangle le long du ponton : deux bateaux ne se chevauchent jamais
export function mouillage(s,large,k,moi){const Q=large?{hl:5.8,hw:2}:BATS[k]||BATS.voilier,a=Math.sin(s.r),b=Math.cos(s.r),w=LARGE[s.nv||1],e=w+Q.hw+.42,f=e+3.6,B=12.65+Q.hw+.5,pris=[...tous().filter(n=>!n.on&&n!==moi).map(n=>[n,type(n)]),...occupes().map(n=>[n,{hl:5.8,hw:2}])].map(([n,t])=>{const x=n.x-s.x,z=n.z-s.z,c=Math.abs(Math.cos(n.yaw-s.r)),d=Math.abs(Math.sin(n.yaw-s.r));return{u:x*b-z*a,v:x*a+z*b,du:t.hw*c+t.hl*d,dv:t.hl*c+t.hw*d}});for(const [u,v,q]of large?[[0,17.5,1.57],[6,15,0],[-6,15,0],[0,22,1.57],[8,20,0],[-8,20,0]]:[[e,9.5,0],[-e,9.5,0],[e,12,0],[-e,12,0],[0,B,1.57],[f,10.5,0],[-f,10.5,0],[f+.8,14,0],[-f-.8,14,0],[0,B+4.4,1.57],[e+1,B+9,0],[-e-1,B+9,0],[0,B+9,1.57],[f+4,16,0],[-f-4,16,0]]){const x=s.x+b*u+a*v,z=s.z-a*u+b*v;const D=q?[Q.hl,Q.hw]:[Q.hw,Q.hl];if(!pris.some(n=>Math.abs(n.u-u)<n.du+D[0]+.25&&Math.abs(n.v-v)<n.dv+D[1]+.25)&&coque(x,z,s.r+q,large?undefined:Q))return{x,z,yaw:s.r+q}}return{x:s.x+a*20,z:s.z+b*20,yaw:s.r}}
export function amarre(s,dit){const n=S().nav,m=mouillage(s,0,n?.k,n);S().nav={...n,...m,on:0};vit=0;montre();if(dit)g.G.ui.toast('Ton bateau est au ponton','or')}
// un convoi emprunte un bateau, puis le rend au ponton le plus proche
export const nb=()=>tous().length+(S().conv?.length||0)+(S().exp?.length||0)+(S().int?.n?1:0),coque3=n=>monte_(type(n)),capN=()=>S().nav?.yaw||0;
export function detache(n){const L=flotte(),i=L.indexOf(n);if(i>=0)L.splice(i,1);else S().nav=L.shift()||null;montre();rangees()}
export function rattache(n,s,c){Object.assign(n,s?mouillage(s,0,n.k,n):{x:c.P[0].x,z:c.P[0].z,yaw:0},{on:0});if(S().nav)flotte().push(n);else S().nav=n;montre();rangees()}
export const pontons=()=>g.G.structs.filter(s=>s.k=='ponton');
export const loin=s=>!tous().some(n=>dst(n,s)<32);
// ---- plusieurs bateaux : S.nav est celui dont on se sert, S.flotte ceux qui attendent
export const flotte=()=>S().flotte||(S().flotte=[]),tous=()=>S().nav?[S().nav,...flotte()]:[...flotte()];
let occupes=()=>[];export const encombre=f=>{occupes=f};
export const proche=(p,d=1e9)=>tous().map(n=>[dst(n,p),n]).filter(a=>a[0]<d).sort((a,b)=>a[0]-b[0])[0]?.[1];
const prends=n=>{const L=flotte(),i=L.indexOf(n);if(i>=0){L[i]=S().nav;S().nav=n}};
// un ponton agrandi abrite un bateau de plus
export function agrandi(s){S().st.port=1;s.bb=emprise(s);const la=tous().filter(n=>!n.on&&dst(n,s)<24);for(const n of la)n.x=1e6;for(const n of la)Object.assign(n,mouillage(s,0,n.k,n));if(nb()<(s.nv||1)){const m=mouillage(s);if(S().nav)flotte().push(m);else S().nav=m;montre();g.G.ui.toast(`Un ${['','premier','deuxième','troisième'][nb()]} bateau t'attend au ponton`,'or')}}
// la cale : ce que le bateau transporte, à portée tant qu'on est à bord ou tout près
export const poids=n=>Object.keys(n.inv||{}).reduce((a,k)=>a+n.inv[k]*(ITEMS[k]?.w||0),0);
export const bateau=(d=18)=>{const n=S().nav;return n?.on?n:proche(S().p,d)};
export const cale=n=>n&&{k:'coffre',cale:1,tri:'non',inv:n.inv||(n.inv={}),n,x:n.x,z:n.z,r:0,y:0};
// ---- le chantier : on construit au ponton, on démonte ce qui ne sert plus
export const places=s=>(s.nv||1)+2;
export const auPonton=s=>tous().filter(n=>!n.on&&dst(n,s)<40);
export function construit(s,k,paye){const q=BATS[k];if((s.nv||1)<q.nv||nb()>=places(s)||!paye&&!aDeQuoi(q.c,1))return fx('no');if(!paye)payer(q.c);if(s.av?.k==k)s.av=null;const m={...mouillage(s,0,k),k};if(S().nav)flotte().push(m);else S().nav=m;montre();rangees();S().st.bats=(S().st.bats||0)+1;if(k=='triere')S().st.tri=1;fx('build');fx('level');g.xp(80);g.G.ui.toast(`${q.n} à flot !`,'or');g.save()}
export function demonte(n){if(n.on||poids(n)>0||tous().length<2)return fx('no');const c=type(n).c,L=flotte(),i=L.indexOf(n);if(i>=0)L.splice(i,1);else S().nav=L.shift();for(const k in c)g.give(k,Math.floor(c[k]/2));montre();rangees();fx('bois');g.save()}
// un bateau se répare seul au ponton ; en mer, l'équipage bouche les brèches jusqu'aux deux tiers
function repare(dt){const L=pontons();for(const n of tous()){const M=type(n).pv,p=sante(n);if(p>=M)continue;const quai=!n.on&&L.some(s=>dst(s,n)<34);if(quai)n.pv=Math.min(M,p+M*.012*dt);else if(n.on&&!GM.combat()&&p<M*.66)n.pv=Math.min(M*.66,p+M*.004*(1+bord().length)*dt);if(n.pv>=M)delete n.pv}}
const autres=[];
function rangees(){const L=flotte();while(autres.length>L.length)g.retire(autres.pop());L.forEach((n,i)=>{const q=type(n);if(autres[i]?.q===q)return;if(autres[i])g.retire(autres[i]);const b=monte_(q);b.v.scale.y=.13;g.ajoute(b);autres[i]=b});autres.forEach((b,i)=>{const n=L[i];b.visible=!!n&&!g.G.sous&&dst(n,S().p)<420;if(b.visible){b.position.set(n.x,Math.sin(t*1.1+i*2+1)*.06,n.z);b.rotation.set(0,n.yaw,Math.sin(t*.7+i)*.025)}})}
function monte_(q){const b=new T.Group(),v=buildMesh(q.t);v.position.set(0,...q.vo);b.add(buildMesh(q.m),v);b.v=v;b.q=q;if(q.bal){b.bal=buildMesh('baliste_t');b.bal.position.set(0,1.5,q.bal);b.bal.add(buildMesh('carreau_p'));b.add(b.bal)}return b}
// ---- à bord
export const enMer=()=>!!S().nav?.on;
export const bord=()=>g.G.ents.filter(e=>e.abord&&!e.dead);
function montre(){const n=S().nav;if(!n){if(B)B.visible=false;return}if(B&&B.q!==type(n)){g.retire(B);B=null}if(!B){B=monte_(type(n));g.ajoute(B)}B.visible=true;poseB(0)}
function poseB(dt){const n=S().nav,k=n.on?1:.55;t+=dt;const y=Math.sin(t*1.1)*.07*k+Math.sin(t*.63+1)*.05*k;B.position.set(n.x,y,n.z);B.rotation.set(Math.sin(t*.9)*.018*k-vit*.0016,n.yaw,Math.sin(t*.75+.6)*.03*k+roulis,'YXZ');const u=.16+.84*clamp(vit/6,0,1);B.v.scale.set(1,lerp(B.v.scale.y,n.on?u:.13,Math.min(1,dt*3||1)),1);n.y=y;if(B.bal){B.bal.rotation.y=n.on?g.G.cam.yaw-n.yaw:0;B.bal.children[0].visible=GM.pret()}}
const surPont=(u,v)=>{const n=S().nav,a=Math.sin(n.yaw),b=Math.cos(n.yaw);return{x:n.x+b*u+a*v,z:n.z-a*u+b*v,y:(n.y||0)+type(n).h}};
export function embarque(b){const G=g.G,p=S().p;if(S().nav?.on)return;prends(b||proche(p));const n=S().nav;if(!n)return;if(G.mount){g.unmount();if(G.mount)return}g.setBuild(null);n.on=1;CP.oublie();vit=0;G.vy=0;G.swim=false;G.pv=0;let i=0;
 for(const e of g.allies())if(e.o.k=='suivre'&&!e.cv&&!(e.down>0)&&dst(e,p)<75){monte(e,i++)}
 G.cam.yaw=n.yaw;S().st.nav=1;if(n.k=='triere')S().st.trin=1;fx('join');G.ui.toast(`${i?`Toi et ${i} compagnon${i>1?'s':''} à bord. `:''}${G.tac?'« Cap » pour choisir où aller, ou pousse le manche pour barrer':'{KeyR} pour choisir où aller, ou {KeyW} pour barrer'}`);G.ui.dirty=1;const r=S().rep;if(r?.id){S().rep=null;CP.met(r.id,r.id=='large'&&r)}}
function monte(e,i){e.abord=i+1;e.foe=e.goal=e.at=null;e.atk=-1;e.v=0;e.vol=null;if(e.sur)e.sur=null}
// un compagnon à bord : assis à sa rame, ou dans la cale s'il n'y a plus de banc
export function passager(e,dt,vis){const n=S().nav;if(!n?.on){e.abord=0;return false}const q=(e.sz||1)<1.5&&type(n).b[e.abord-1],o=surPont(...(q||[0,0]));e.x=o.x;e.z=o.z;e.y=o.y;e.yaw=n.yaw;e.hp=Math.min(e.max,e.hp+e.max*.004*dt);const v=e.R.g.visible=e.vis=!!q&&vis;if(v){e.R.assis=e.d.h?1:0;pose(e.R,dt,0,-1);e.R.g.position.set(e.x,e.y-(e.d.h?.25:0),e.z);e.R.g.rotation.set(0,e.yaw,0)}return true}
// ---- la barre : on va où l'on regarde, la voile prend le vent peu à peu
export function barre(dt,mv,wa,jm,vite){const G=g.G,n=S().nav,p=S().p,Q=type(n),au=CP.pilote(dt,mv);if(au){mv=au[1]>0;wa=au[0];jm=au[1];vite=0;if(mv&&performance.now()-(G.regT||0)>1600&&!GM.combat())G.cam.yaw=tour(G.cam.yaw,n.yaw,dt*.9)}const va=mv?Q.v*jm*(vite?1.3:1)*(poids(n)>Q.cale?.6:1)*GM.rames():0;vit=lerp(vit,va,Math.min(1,dt*(va>vit?.55:1.1)));const a0=n.yaw;if(mv)n.yaw=tour(n.yaw,wa,dt*(.55+Math.min(.65,vit*.07)));roulis=lerp(roulis,clamp((n.yaw-a0)/(dt||1)*.09,-.12,.12),Math.min(1,dt*2));
 const x=n.x+Math.sin(n.yaw)*vit*dt,z=n.z+Math.cos(n.yaw)*vit*dt;const choc=LA.heurte(x,z,n,Q);if(choc)vit=GM.choc(choc,vit);if(!choc&&coque(x,z,n.yaw,Q)&&borne(x,z,1)){n.x=x;n.z=z}else if([.5,-.5,1,-1,1.5,-1.5].some(q=>{const u=n.yaw+q,X=n.x+Math.sin(u)*vit*dt*.6,Z=n.z+Math.cos(u)*vit*dt*.6;if(!coque(X,Z,n.yaw,Q)||!borne(X,Z,1)||LA.heurte(X,Z,n,Q))return false;n.x=X;n.z=Z;return true}))vit=lerp(vit,Math.min(vit,5),Math.min(1,dt*2));else{if(vit>4){fx('bois');G.shake=.2}vit=Math.min(vit,.4);// à la côte : on pivote vers le large
  if(!coque(n.x,n.z,n.yaw,Q)){n.yaw=a0;let f=null;for(let r=.6;r<9&&!f;r+=.6)for(let i=0;i<16&&!f;i++){const X=n.x+Math.sin(i*.393)*r,Z=n.z+Math.cos(i*.393)*r;if(coque(X,Z,n.yaw,Q))f=[X,Z]}if(f){n.x=lerp(n.x,f[0],Math.min(1,dt*3));n.z=lerp(n.z,f[1],Math.min(1,dt*3))}}}
 if(!borne(x,z,1)&&!(ecT>g.now())){ecT=g.now()+14;G.ui.toast('Au-delà, rien que la mer. Reviens vers les îles')}
 poseB(dt);const o=surPont(0,Q.q);p.x=o.x;p.z=o.z;p.y=o.y;p.yaw=n.yaw;G.pv=0;G.vy=0;G.swim=false;p.atk=-1;p.st=Math.min(g.maxSt(),p.st+dt*14);
 if(vit>3&&Math.random()<dt*vit*.7){const e=surPont((Math.random()-.5)*2.2,Math.random()<.4?Q.hl:-Q.hl);g.chips(e.x,.1,e.z,'#eaf7fb',1,1)}
 const h=g.heros();h.monte=0;h.nage=h.saut=h.roul=0;pose(h,dt,0,-1,0,0);h.g.position.set(p.x,p.y,p.z);h.g.rotation.set(0,n.yaw,0)}
// où poser le pied : la rive la plus proche, praticable
export function rive(){const n=S().nav,q=CT.quai(n);if(q)return q;for(const s of pontons())if(dst(s,n)<24)return{x:s.x+Math.sin(s.r)*2.5,z:s.z+Math.cos(s.r)*2.5,y:s.y+.46};for(let r=3;r<19;r+=1)for(let i=0;i<24;i++){const a=n.yaw+i*.2618,x=n.x+Math.sin(a)*r,z=n.z+Math.cos(a)*r;if(H(x,z)>.45&&H(x,z)<6&&slope(x,z)<.95&&!inLake(x,z)&&!g.gene(x,z,.6))return{x,z}}return null}
export function debarque(){const G=g.G,n=S().nav,p=S().p,r=rive();if(!r){fx('no');G.ui.toast('Trop loin de la rive : approche-toi encore','mal');return false}const L=bord();n.on=0;CP.oublie();vit=0;roulis=0;S().st.deb=1;{const s=pontons().find(s=>dst(s,n)<24);if(s)Object.assign(n,mouillage(s,0,n.k,n));else if(CT.quai(n))n.yaw=Math.PI/2}for(const e of L){e.abord=0;if(e.o.k!='suivre')e.o={k:'suivre'}}
 p.x=r.x;p.z=r.z;p.y=r.y??g.gy(r.x,r.z);G.vy=0;G.cam.py=null;L.forEach((e,i)=>{let ok=0;for(let q=0;q<16;q++){const a=i*2.4+q*.8,d=1.8+i*.3+q*.25,x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d;if(H(x,z)>.2&&!inLake(x,z)){e.x=x;e.z=z;ok=1;break}}if(!ok){e.x=r.x;e.z=r.z}e.y=g.gy(e.x,e.z,p.y+1);e.R.assis=0});
 fx('psable');if(ZO.sur(r.x))ZO.debarque(r.x,r.z);g.save();return true}
export function mort(){const n=S().nav;if(!n?.on)return false;n.on=0;CP.oublie();for(const e of bord())e.abord=0;return true}
// ---- cibles et repères
export function focus(tr){const p=S().p,n=proche(p);if(!n||S().nav.on)return;const d=dst(n,p);if(d<7.5)tr({x:lerp(p.x,n.x,.2),z:lerp(p.z,n.z,.2)},2,{k:'nav',t:`Embarquer : ${type(n).n.toLowerCase()}`},-.3)}
export function repere(M){const n=S().nav,p=S().p;if(n&&!n.on&&dst(n,p)>25)M.push({t:'Bateau',x:n.x,z:n.z,c:'moi',d:1});if(n?.on){const a=ZO.sur(p.x);if(!a)M.push({t:S().i2?.vu?'Aithalia':'Grande île',x:-770,z:-40,c:'or',d:1,pr:0});if(a||Math.hypot(p.x,p.z)>300)M.push({t:'Ophioussa',x:0,z:0,c:'moi',d:1});M.push(...CT.reperes())}}
export function reprend(){CP.raz();vit=roulis=0;rangees();const n=S().nav;if(!n){if(B)B.visible=false;return}montre();if(n.on){let i=0;for(const e of g.allies())if(e.o.k=='suivre'&&!e.cv&&!(e.down>0)&&dst(e,n)<14)monte(e,i++)}}
export function pas(dt){const n=S().nav;if(!n||!B)return;rangees();repare(dt);const d=dst(n,S().p);B.visible=d<420;if(!n.on&&B.visible)poseB(dt)}
// la rive à portée, relue quatre fois par seconde
let rvT=-9,rv=null;export const terre=()=>{const a=g.now();if(a-rvT>.25||a<rvT){rvT=a;rv=vit<9?rive():null}return rv};
export const vitesse=()=>vit,freine=v=>{vit=v};

// La pêche : la canne depuis la rive, le filet près des bancs, du bord ou du bateau.
import * as T from '../lib/three.module.js';
import {H,inLake,waterAt} from './world.js';
import {ITEMS} from './data.js';
import {fx} from './snd.js';
import * as NA from './navire.js';
import * as g from './game.js';
const S=()=>g.S,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// prises : nom, poissons rendus, poids, chance
const LAC=[['un gardon',1,[.2,.6],5],['une perche',2,[.5,1.4],4],['une carpe',3,[2,7],3],['un silure',5,[9,30],1]],MER=[['une sardine',1,[.1,.3],5],['une daurade',2,[.6,2],4],['un loup de mer',3,[1.5,5],3],['un mérou',4,[5,18],2],['un thon',7,[25,90],1]];
const tire=(L,b)=>{const w=L.map((q,i)=>q[3]*(b?1+i*.7:1));let r=Math.random()*w.reduce((a,c)=>a+c,0);for(let i=0;i<L.length;i++)if((r-=w[i])<0)return L[i];return L[0]};
export const profond=(x,z)=>inLake(x,z)?waterAt(x,z)-H(x,z)>.35:H(x,z)<-.55;
export const niveau=(x,z)=>inLake(x,z)?waterAt(x,z):0;
export const auBord=(x,z)=>{for(const r of[5,8,11])for(let i=0;i<16;i++)if(profond(x+Math.sin(i*.3927)*r,z+Math.cos(i*.3927)*r))return true;return false};
export const enMain=()=>{const s=S(),k=s.bar[s.sel];return k&&s.inv[k]&&ITEMS[k].t?.peche?k:null};
let P=null,cd=0,las=[],B=[],bT=0,o3=null;
export const etat=()=>P,bancs=()=>B;
// ---- formes : ligne, bouchon, filet et bancs, réutilisés sans cesse
function objets(){if(o3)return o3;const L=new T.Group(),bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(new Float32Array(30),3));const li=new T.Line(bg,new T.LineBasicMaterial({color:'#f4efe2'}));li.frustumCulled=false;
 const bo=new T.Mesh(new T.SphereGeometry(.17,10,8),new T.MeshLambertMaterial({color:'#e8452f'})),pl=new T.Mesh(new T.CylinderGeometry(.02,.02,.32,5),new T.MeshLambertMaterial({color:'#fff6dc'}));pl.position.y=.16;bo.add(pl);
 const fi=new T.Mesh(new T.CircleGeometry(1,14,0).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#e9dfc6',wireframe:true,transparent:true,opacity:.85}));L.add(li,bo,fi);li.visible=bo.visible=fi.visible=false;g.ajoute(L);
 const an=new T.RingGeometry(.86,1,28).rotateX(-Math.PI/2),am=()=>new T.MeshBasicMaterial({color:'#e8f8ff',transparent:true,opacity:.5,depthWrite:false}),pg=new T.SphereGeometry(.2,7,5).scale(.5,.75,1.9),pm=new T.MeshLambertMaterial({color:'#a9c6d2'});
 const bs=[0,1,2].map(()=>{const q=new T.Group(),a=new T.Mesh(an,am()),b=new T.Mesh(an,am()),f=new T.Mesh(pg,pm);q.add(a,b,f);q.a=a;q.b=b;q.f=f;q.visible=false;g.ajoute(q);return q});return o3={L,li,bo,fi,bs}}
export function raz(){P=null;cd=0;las=[];B=[];bT=0;if(o3){o3.li.visible=o3.bo.visible=o3.fi.visible=false;for(const b of o3.bs)b.visible=false}}
const pres=(x,z,r)=>B.find(b=>Math.hypot(b.x-x,b.z-z)<r);
// les poissons se méfient d'un endroit où l'on vient de pêcher
const usure=(x,z)=>{const t=g.now();las=las.filter(a=>a.t>t);return las.filter(a=>Math.hypot(a.x-x,a.z-z)<9).length},use=(x,z)=>las.push({x,z,t:g.now()+110});
function vise(a,b){const p=S().p,y=g.G.cam.yaw;let c=null,m=.6;for(const q of B){const d=dst(q,p);if(d>b+3||d<2)continue;const e=Math.abs(Math.atan2(Math.sin(Math.atan2(q.x-p.x,q.z-p.z)-y),Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-y)));if(e<m){m=e;c={x:q.x,z:q.z}}}if(c)return c;
 for(const e of[0,.25,-.25,.5,-.5,.8,-.8])for(let r=b;r>=a;r-=1){const x=p.x+Math.sin(y+e)*r,z=p.z+Math.cos(y+e)*r;if(profond(x,z))return{x,z}}return null}
export function arrete(){P=null;if(o3)o3.li.visible=o3.bo.visible=o3.fi.visible=false}
function geste(){const p=S().p;p.yaw=Math.atan2(P.x-p.x,P.z-p.z);p.face=1.2;p.cur=ITEMS.canne.t;p.atk=0;p.cd=.5;fx('swing')}
// ---- un appui : lancer, ferrer, ou ramener la ligne
export function touche(){const G=g.G,k=enMain(),p=S().p;if(!k||S().dead||G.mount||G.swim||p.roll>0||NA.enMer()||G.sous)return;
 if(P){if(P.m=='mord'){P.m='tire';P.te=.35;P.pr=.22;P.t=0;P.ef=0;P.eT=.5;fx('splash');G.ui.vibre(30);return}if(P.m=='attend'){fx('swing');arrete();cd=.4}return}
 if(cd>0)return;const fil=k=='epervier',c=fil?vise(3,7):vise(4,12);if(!c){fx('no');cd=.6;G.ui.toast(auBord(p.x,p.z)?'Tourne-toi vers l\'eau':'Approche-toi de l\'eau, au lac ou au bord de la mer');return}
 P={...c,y:niveau(c.x,c.z),t:0,m:fil?'filet':'vol',b:!!pres(c.x,c.z,3.4),lac:inLake(c.x,c.z)};geste()}
function gagne(n,nom,kg){const s=S().st,G=g.G,rec=kg>(s.pmax||0);g.give('poisson',n);s.peche=(s.peche||0)+n;g.xp(3+n*2);fx('pick');if(nom){if(rec)s.pmax=kg;G.ui.toast(`${nom[0].toUpperCase()+nom.slice(1)} de ${kg.toFixed(1).replace('.',',')} kg${rec&&s.pris?' : ton record !':''}`,'or');s.pris=(s.pris||0)+1}G.ui.vibre(24)}
export function pas(dt){cd=Math.max(0,cd-dt);banc(dt);if(!P)return;const G=g.G,p=S().p,O=objets();P.t+=dt;
 if(!enMain()||S().dead||G.mount||G.swim||G.build||dst(P,p)>17||p.roll>0){if(P.m!='filet')arrete();else P=null,O.fi.visible=false;return}
 if(P.m=='filet'){const u=Math.min(1,P.t/.55),a=P.t>.55?P.t-.55:0;O.fi.visible=true;O.fi.scale.setScalar(.3+u*1.9-Math.min(1.6,a*.9));O.fi.position.set(p.x+(P.x-p.x)*(u-a*.35),P.y+(1-u)*1.4+Math.sin(u*3.14)*1.6+.06,p.z+(P.z-p.z)*(u-a*.35));if(!P.f&&u>=1){P.f=1;fx('splash');g.chips(P.x,P.y+.1,P.z,'#eaf7fb',12,2.4)}
  if(P.t>2.1){const b=P.b&&pres(P.x,P.z,5),n=Math.max(0,Math.round((b?rnd(4,7.4):rnd(.8,3.2))*Math.pow(.62,usure(P.x,P.z))));if(b)b.q-=n;use(P.x,P.z);cd=.8;if(n)gagne(n);else{fx('no');G.ui.toast('Filet vide. Change d\'endroit, les poissons se méfient ici')}P=null;O.fi.visible=false}return}
 // la ligne et le bouchon
 let bx=P.x,bz=P.z,by=P.y;const te=g.G.tac?1.6:1.35;
 if(P.m=='vol'){const u=Math.min(1,P.t/.6);bx=p.x+(P.x-p.x)*u;bz=p.z+(P.z-p.z)*u;by=p.y+1.6+(P.y-p.y-1.6)*u+Math.sin(u*3.14)*1.7;if(u>=1){P.m='attend';P.t=0;P.w=rnd(3,8.5)*(P.b?.45:1)*(1+.4*usure(P.x,P.z))*(CREP()?.7:1);fx('splash');g.chips(P.x,P.y+.1,P.z,'#eaf7fb',5,1.6)}}
 else if(P.m=='attend'){by+=Math.sin(P.t*2.4)*.05;if(P.w-P.t<1.4&&Math.sin(P.t*14)>.6)by-=.07;if(P.t>P.w){P.m='mord';P.t=0;fx('splash');G.ui.vibre(45);g.chips(P.x,P.y+.1,P.z,'#eaf7fb',9,2)}}
 else if(P.m=='mord'){by-=.22+Math.sin(P.t*22)*.08;if(P.t>te){P.m='attend';P.t=0;P.w=rnd(3,7);if(!P.r){P.r=1;G.ui.toast(G.tac?'Raté. Touche « Ferrer » dès que le bouchon plonge':'Raté. Clique dès que le bouchon plonge')}}}
 else if(P.m=='tire'){P.pz||=tire(P.lac?LAC:MER,P.b);const gros=P.pz[1],T_=!!G.mouse;if((P.eT-=dt)<=0){P.ef=P.ef?0:1;P.eT=P.ef?rnd(.45,.9):rnd(.7,1.5);if(P.ef)fx('splash')}
  P.te=clamp(P.te+(T_?(P.ef?1.15+gros*.09:.3+gros*.02):-.75)*dt,0,1);P.pr=clamp(P.pr+(T_?(P.ef?.1:.5)/(.85+gros*.13):-.07)*dt,0,1);
  const a=1-P.pr*.75;bx=p.x+(P.x-p.x)*a+Math.sin(P.t*3)*.5*(P.ef?1:.3);bz=p.z+(P.z-p.z)*a+Math.cos(P.t*2.6)*.5*(P.ef?1:.3);by-=.1;if(!profond(bx,bz)){bx=P.x+(p.x-P.x)*.35;bz=P.z+(p.z-P.z)*.35}if(P.ef&&Math.random()<dt*9)g.chips(bx,P.y+.1,bz,'#eaf7fb',2,1.6);
  if(P.te>=1){fx('no');fx('swing');G.ui.toast(G.tac?'La ligne a cassé. Relâche quand le poisson se débat':'La ligne a cassé. Lâche le clic quand le poisson se débat','mal');G.ui.vibre(60);use(P.x,P.z);cd=.8;return arrete()}
  if(P.pr>=1){const [nom,n,kg]=P.pz,b=P.b&&pres(P.x,P.z,5);if(b)b.q-=n;use(P.x,P.z);cd=.5;gagne(n,nom,rnd(...kg));return arrete()}}
 O.bo.visible=O.li.visible=true;O.bo.position.set(bx,by,bz);const pa=O.li.geometry.attributes.position,bt=bout(),x0=bt.x,z0=bt.z,y0=bt.y,mou=P.m=='tire'?.05:.7;for(let i=0;i<10;i++){const u=i/9;pa.setXYZ(i,x0+(bx-x0)*u,y0+(by-y0)*u-Math.sin(u*3.14)*mou,z0+(bz-z0)*u)}pa.needsUpdate=true}
const BT=new T.Vector3();function bout(){const c=g.heros().hand?.children[0];if(c){c.updateWorldMatrix(true,false);return c.localToWorld(BT.set(0,1.66,0))}const p=S().p;return BT.set(p.x,p.y+2.2,p.z)}
const CREP=()=>{const h=S().t/720;return h<.14||h>.55&&h<.72};
// ---- les bancs : des ronds dans l'eau où ça mord bien mieux
const rive=(x,z)=>{for(const r of[5,8])for(let i=0;i<8;i++){const a=x+Math.sin(i*.7854)*r,b=z+Math.cos(i*.7854)*r;if(!profond(a,b)&&H(a,b)>.2)return true}return false};
function banc(dt){const p=S().p,mer=NA.enMer(),t=g.now();if((bT-=dt)<=0){bT=mer?3:4;B=B.filter(b=>b.q>0&&b.f>t&&dst(b,p)<(b.m?320:120));if(!g.G.sous&&B.length<(mer?3:2))for(let i=0;i<14;i++){const a=mer?NA.capN()+rnd(-1.1,1.1):Math.random()*6.28,r=mer?rnd(70,230):rnd(7,50),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(!profond(x,z)||mer&&H(x,z)>-3||!mer&&!rive(x,z)||pres(x,z,mer?70:14))continue;B.push({x,z,y:niveau(x,z),q:mer?16:11,f:t+(mer?260:170),m:mer?1:0,s:Math.random()*9});break}}
 if(!B.length&&!o3)return;const O=objets();O.bs.forEach((q,i)=>{const b=B[i];q.visible=!!b&&dst(b,p)<(b.m?260:80);if(!q.visible)return;const e=b.m?3:1.5,u=(t*.35+b.s)%1,v=(u+.5)%1;q.position.set(b.x,b.y+.07,b.z);q.a.scale.setScalar(e*(.3+u));q.a.material.opacity=.65*(1-u);q.b.scale.setScalar(e*(.3+v));q.b.material.opacity=.65*(1-v);const j=(t*.55+b.s*3)%2.2,s=j<.8;q.f.visible=s;if(s){const w=j/.8,y=Math.floor(t*.25+b.s)*2.1;q.f.position.set(Math.sin(y)*e*.4+Math.sin(y+1)*w*1.2,Math.sin(w*3.14)*(b.m?1.3:.8)-.1,Math.cos(y)*e*.4+Math.cos(y+1)*w*1.2);q.f.rotation.set((w-.5)*2.2,y+1,0);q.f.scale.setScalar(b.m?1.7:1)}})}
// ---- en mer : jeter le filet depuis le bateau
export const outil=()=>S().inv.epervier?'epervier':S().inv.canne?'canne':null;
export function focus(){if(cd>0)return null;const n=S().nav,b=pres(n.x,n.z,13);return b?{k:'banc',b,t:outil()=='epervier'?'Jeter le filet sur le banc':outil()?'Pêcher à la ligne sur le banc':'Banc de poissons : il te faut une canne ou un filet'}:null}
export function agir(b){const n=S().nav,o=outil(),G=g.G;if(!o){fx('no');return G.ui.toast('Une canne ou un filet se fabrique depuis ton sac','mal')}const q=o=='epervier'?Math.round(rnd(6,10)):Math.round(rnd(1,3)),c=NA.cale(n),pl=Math.max(0,Math.floor((NA.cap(n)-NA.poids(n))/ITEMS.poisson.w)),m=Math.min(q,b.q,pl);cd=2.2;if(!m){fx('no');return G.ui.toast('La cale est pleine','mal')}
 b.q-=m;NA.freine(NA.vitesse()*.45);c.inv.poisson=(c.inv.poisson||0)+m;const s=S().st;s.peche=(s.peche||0)+m;s.got.poisson=(s.got.poisson||0)+m;fx('splash');g.chips(b.x,.2,b.z,'#eaf7fb',16,3);G.ui.gain('poisson',m);g.xp(3+m);G.ui.vibre(24);if(b.q<=0)G.ui.toast('Le banc est épuisé, cap sur le suivant')}
export function reperes(){const p=S().p,m=NA.enMer();if(!m&&!enMain())return[];return B.filter(b=>dst(b,p)<(m?230:60)).map(b=>({t:'Poissons',x:b.x,z:b.z,c:'eau',d:1,pr:3}))}
// ce que l'écran affiche pendant la prise
export const jauge=()=>P&&(P.m=='tire'||P.m=='mord'||P.m=='attend')?{m:P.m,te:P.te||0,pr:P.pr||0,ef:P.ef}:null;

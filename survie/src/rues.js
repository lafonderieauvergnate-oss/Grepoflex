// Rues et places : tronçons peints dans le sol (S.rues), tracé à la souris, ruban fantôme qui épouse le terrain.
import * as T from '../lib/three.module.js';
import {BUILDS,NODES} from './data.js';
import {H,inLake} from './world.js';
import {aDeQuoi} from './cite.js';
import * as g from './game.js';
export const LARG=1.35,DISQUE=7;
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const seg=c=>c.k=='place'?[+c.x.toFixed(1),+c.z.toFixed(1),DISQUE]:[c.x-Math.sin(c.r)*c.lg/2,c.z-Math.cos(c.r)*c.lg/2,c.x+Math.sin(c.r)*c.lg/2,c.z+Math.cos(c.r)*c.lg/2].map(v=>+v.toFixed(1));
export function ajouteRues(l){g.S.rues.push(...l);g.G.W.pave(l);g.tondRues(l);g.S.st.rue=g.S.rues.length}
const loin=(r,x,z)=>{if(r.length==3)return Math.hypot(x-r[0],z-r[1])-r[2]+LARG;const a=r[2]-r[0],b=r[3]-r[1],t=Math.max(0,Math.min(1,((x-r[0])*a+(z-r[1])*b)/(a*a+b*b||1)));return Math.hypot(x-r[0]-a*t,z-r[1]-b*t)};
export function retireRue(o){const L=g.S.rues;let b=LARG+.5,i=-1;L.forEach((r,j)=>{const d=loin(r,o.x,o.z)+(r.length==3?.3:0);if(d<b){b=d;i=j}});if(i<0)return false;const r=L.splice(i,1)[0];g.G.W.pave(L,true);g.give('pierre',r.length==3?BUILDS.place.c.pierre/2:1);return true}
// point du sol visé par la caméra, à portée de voix
function vise(max){if(g.G.cible)return{x:g.G.cible.x,z:g.G.cible.z};const c=g.camera(),d=new T.Vector3(),q=c.position.clone(),p=g.S.p;c.getWorldDirection(d);for(let i=0;i<120;i++){q.addScaledVector(d,.4);if(q.y<H(q.x,q.z))break}let x=q.x-p.x,z=q.z-p.z;const l=Math.hypot(x,z),k=l>max?max/l:1;return{x:p.x+x*k,z:p.z+z*k}}
const bouts=()=>[...g.S.rues,...g.G.sites.filter(c=>c.k=='rue').map(seg)].flatMap(r=>r.length==3?[]:[{x:r[0],z:r[1]},{x:r[2],z:r[3]}]);
export function placeRue(k){const o={k,...vise(k=='rue'?24:15),r:0,ok:true};let t=o.x+','+o.z;const non=w=>{if(o.ok){o.ok=false;o.why=w}};
 const r2=o.x<-450&&g.S.rues.find(r=>r[0]<-450),sol=(x,z)=>{if(r2&&Math.max(Math.abs(x-r2[0]),Math.abs(z-r2[1]))>228)non('Trop loin de tes autres rues sur cette île');if(H(x,z)<.5||inLake(x,z))non('Trop près de l\'eau');for(const s of g.G.structs){const d=BUILDS[s.k],m=d.g=='sol'?1.6:!d.g&&k=='rue'?(d.r||0):0;if(m&&Math.abs(s.x-x)<m+.5&&Math.abs(s.z-z)<m+.5)non('Un bâtiment est sur le tracé')}if(g.gene2(x,z,.6))non('La place est déjà prise');if(k=='rue'){const n=g.gene(x,z,.55);if(n)non(`${NODES[n.k].n} sur le tracé : contourne ou récolte`)}};
 if(k=='place'){o.x=Math.round(o.x*2)/2;o.z=Math.round(o.z*2)/2;let a=99,b=-99;for(let i=0;i<13;i++){const R=i?DISQUE*.95:0,x=o.x+Math.cos(i*.524)*R,z=o.z+Math.sin(i*.524)*R,h=H(x,z);a=Math.min(a,h);b=Math.max(b,h);sol(x,z)}if(b-a>2.6)non('Terrain trop pentu pour une place');if(g.S.rues.some(r=>r.length==3&&Math.hypot(r[0]-o.x,r[1]-o.z)<5))non('Il y a déjà une place ici')}
 else{let b=1.6,q=null;for(const e of bouts()){const d=dst(e,o);if(d<b&&!(g.G.rue0&&dst(e,g.G.rue0)<.2)){b=d;q=e}}if(q){o.x=q.x;o.z=q.z}
  const s=g.G.rue0;if(!s){o.deb=1;sol(o.x,o.z)}else{let l=dst(s,o);if(l>30){o.x=s.x+(o.x-s.x)*30/l;o.z=s.z+(o.z-s.z)*30/l;l=30}if(l<1.2)non('Vise plus loin');const n=Math.max(1,Math.ceil(l/3)),a=Math.atan2(o.x-s.x,o.z-s.z),lg=l/n;o.r=a;o.lt=l;o.l=[];for(let i=0;i<n;i++){const u=(i+.5)*lg,x=s.x+Math.sin(a)*u,z=s.z+Math.cos(a)*u;o.l.push({k,x,z,y:H(x,z),r:a,lg})}for(let u=0;u<=l;u+=.75)sol(s.x+Math.sin(a)*u,s.z+Math.cos(a)*u);for(let u=1.5;u<=l;u+=1.5){const h=(d)=>H(s.x+Math.sin(a)*(u-d),s.z+Math.cos(a)*(u-d));if(Math.abs(h(0)-h(1.5))>1.35)non('Trop pentu pour une rue')}}}
 o.y=H(o.x,o.z);o.c={pierre:BUILDS[k].c.pierre*(o.l?.length||1)};o.ch=!o.deb&&!aDeQuoi(o.c);return o}
// surface posée sur le terrain : ruban (rue) ou disque (place), coordonnées relatives au point (x,z)
export function ruban(o){const P=[],I=[],y0=H(o.x,o.z),pt=(x,z)=>P.push(x-o.x,H(x,z)+.09-y0,z-o.z);
 if(o.k=='place'||o.deb){const R=o.deb?LARG:DISQUE,nr=o.deb?2:8;for(let i=0;i<=nr;i++)for(let j=0;j<=32;j++)pt(o.x+Math.cos(j*Math.PI/16)*R*i/nr,o.z+Math.sin(j*Math.PI/16)*R*i/nr);for(let i=0;i<nr;i++)for(let j=0;j<32;j++){const a=i*33+j;I.push(a,a+1,a+33,a+1,a+34,a+33)}}
 else{const L=o.l?o.lt:o.lg,s=Math.sin(o.r),c=Math.cos(o.r),x0=o.l?o.x-s*L:o.x-s*L/2,z0=o.l?o.z-c*L:o.z-c*L/2,n=Math.max(2,Math.ceil(L/.6));for(let i=0;i<=n;i++)for(let j=-2;j<=2;j++){const u=L*i/n,v=j*LARG*.45;pt(x0+s*u+c*v,z0+c*u-s*v)}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+5,a+1,a+1,a+5,a+6)}}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();return q}

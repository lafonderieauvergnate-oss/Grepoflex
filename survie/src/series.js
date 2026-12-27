// Affichage en séries : tout ce qui se répète (arbres, rochers, plantes, murs, sols…) est dessiné en un seul appel par forme.
// Le décor est trié objet par objet : hors champ ou trop loin, il n'est pas envoyé ; à distance, une forme simplifiée suffit.
import * as T from '../lib/three.module.js';
import {sobre} from './models.js';
const F=new T.Frustum(),PM=new T.Matrix4(),d0=new T.Vector3(0,0,0),dir=new T.Vector3(),der=new T.Vector3(1e9,0,0),M=new T.Matrix4(),pO=new T.Vector3(1e9,0,0);
const G=[];let ombres=null,sale=true,saleO=true;
// l : objets {x,y,z,s,sy,c} ; pres, loin : morceaux {g,m} ; dl : distance de la forme simplifiée ; max : distance d'affichage
export function serie(scene,l,{pres,loin,dl=1e9,max=1e9,ombre,recoit},n=l.length){
 if(!ombres){ombres=new T.Group();ombres.matrixAutoUpdate=false;
  // ces séries ne servent qu'à l'ombre : cachées pendant le tri de l'image, montrées juste avant le rendu des ombres
  const fin=new T.Object3D();fin.isLOD=true;fin.autoUpdate=true;fin.update=()=>{ombres.visible=true};scene.add(ombres,fin);scene.onBeforeRender=()=>{ombres.visible=false}}
 let R=0;for(const p of pres){p.g.computeBoundingSphere();const b=p.g.boundingSphere;R=Math.max(R,b.center.length()+b.radius)}
 const fait=(parts,o)=>parts.map(p=>{const m=new T.InstancedMesh(o&&p.o||p.g,p.m,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);m.count=0;m.visible=false;m.frustumCulled=false;m.matrixAutoUpdate=false;m.castShadow=o;m.receiveShadow=!o&&recoit;(o?ombres:scene).add(m);return m});
 const g={n,l,R,dl,max,A:new Float32Array(n*16),C:new Float32Array(n*3),B:new Float32Array(n*4),on:new Uint8Array(n),P:fait(pres),L:loin?fait(loin):null,O:ombre?fait(pres,true):null};
 l.forEach((o,i)=>{o.sg=g;o.i=i;const e=o.s*Math.max(1,o.sy||1);g.B.set([o.x,o.y,o.z,R*e],i*4);o.c.toArray(g.C,i*3)});G.push(g);return g}
// réserve de places, pour un décor qui va et vient autour du joueur
export function reserve(scene,cap,o){const g=serie(scene,[],o,cap);g.n=0;g.cap=cap;g.libre=[];for(let i=cap;i--;)g.libre.push(i);return g}
export function prend(g,o){const i=g.libre.pop();if(i==null)return false;o.sg=g;o.i=i;g.n=Math.max(g.n,i+1);g.on[i]=0;g.B.set([o.x,o.y,o.z,g.R*o.s*Math.max(1,o.sy||1)],i*4);o.c.toArray(g.C,i*3);return true}
export function rend(o){const g=o.sg;if(!g)return;g.on[o.i]=0;g.libre.push(o.i);o.sg=null;sale=saleO=true}
export function place(o,on,m){const g=o.sg;if(!g)return;m.toArray(g.A,o.i*16);g.on[o.i]=on?1:0;sale=saleO=true}
const met=(L,a,g,i)=>{for(const m of L){m.instanceMatrix.array.set(g.A.subarray(i*16,i*16+16),a*16);m.instanceColor.array.set(g.C.subarray(i*3,i*3+3),a*3)}};
const clos=(L,n)=>{for(const m of L){m.count=n;m.visible=n>0;if(n)for(const [b,k]of[[m.instanceMatrix,16],[m.instanceColor,3]]){b.clearUpdateRanges();b.addUpdateRange(0,n*k);b.needsUpdate=true}}};
const PO=60; // portée des ombres autour du joueur
export function trie(cam,p,loin=1){
 cam.updateMatrixWorld();cam.getWorldDirection(dir);const c=cam.matrixWorld.elements,x=c[12],y=c[13],z=c[14];
 if(sale||cam.fov!=trie.f||dir.dot(d0)<.9962||(x-der.x)**2+(y-der.y)**2+(z-der.z)**2>2.2){sale=false;trie.f=cam.fov;d0.copy(dir);der.set(x,y,z);
  F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const Q=F.planes;
  for(const g of G){let a=0,b=0;const B=g.B,mx=(g.max*loin)**2,dl=(g.dl*loin)**2;
   for(let i=0;i<g.n;i++){if(!g.on[i])continue;const k=i*4,X=B[k],Y=B[k+1],Z=B[k+2],d=(X-x)**2+(Z-z)**2;if(d>mx)continue;
    // marge : on ne retrie qu'après cinq degrés ou un mètre et demi
    const r=-(B[k+3]+1.6+Math.sqrt(d)*.1);let vu=true;for(let q=0;q<4;q++){const e=Q[q],nn=e.normal;if(nn.x*X+nn.y*Y+nn.z*Z+e.constant<r){vu=false;break}}
    if(!vu)continue;if(g.L&&d>dl)met(g.L,b++,g,i);else met(g.P,a++,g,i)}
   clos(g.P,a);if(g.L)clos(g.L,b)}}
 if(saleO||(p.x-pO.x)**2+(p.z-pO.z)**2>9){saleO=false;pO.set(p.x,0,p.z);for(const g of G){if(!g.O)continue;let a=0;const B=g.B;for(let i=0;i<g.n;i++)if(g.on[i]&&(B[i*4]-p.x)**2+(B[i*4+2]-p.z)**2<PO*PO)met(g.O,a++,g,i);clos(g.O,a)}}
}
// objets posés un à un (bâtiments, ruines) : ceux qui ont la même forme sont réunis. On compare à chaque image, sans rien demander au reste du jeu.
export function reunit(scene,matiere){let lots=[],pris=[],att=0;const ok=(s,m)=>m.material===matiere&&!m.children.length&&m.scale.y==1&&!(s.nait<1);
 const defait=()=>{for(const b of lots){scene.remove(b);b.dispose()}lots=[]};
 return (L,dt)=>{let ch=L.length!=pris.length;if(!ch)for(let i=0;i<L.length;i++){const s=L[i],m=s.m;if(pris[i]!==s||s.lg!==(ok(s,m)?m.geometry:null)||s.ly!==m.position.y||s.lr!==m.rotation.y){ch=true;break}}
  if(ch){if(lots.length||att<=0){defait();for(const s of pris)if(s.lot){s.lot=0;if(L.includes(s))scene.add(s.m)}}att=.5;pris=L.slice();for(const s of L){s.lg=ok(s,s.m)?s.m.geometry:null;s.ly=s.m.position.y;s.lr=s.m.rotation.y}return}
  if(att>0&&(att-=dt)<=0){const by=new Map();for(const s of L)if(s.lg){const k=s.lg.id+','+Math.floor(s.x/40)+','+Math.floor(s.z/40);by.has(k)||by.set(k,[]);by.get(k).push(s)}
   for(const l of by.values()){if(l.length<2)continue;const b=sobre(new T.InstancedMesh(l[0].lg,matiere,l.length));b.matrixAutoUpdate=false;b.castShadow=b.receiveShadow=true;l.forEach((s,i)=>{s.m.updateMatrix();b.setMatrixAt(i,s.m.matrix);scene.remove(s.m);s.lot=1});b.computeBoundingSphere();scene.add(b);lots.push(b)}}}}

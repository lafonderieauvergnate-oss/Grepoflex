// Chemins des habitants : contournent murs et arbres, passent les portes, montent marches et escaliers.
import {NODES} from './data.js';
import {H,inLake,LAKE} from './world.js';
import * as g from './game.js';
const PAS=.5;
// hauteur du sol au point visé en venant de la hauteur y, ou null si on ne passe pas
function pied(x,z,y,r){const h=g.gy(x,z,y);if(h-y>.62||y-h>1.3||h<-.5||inLake(x,z)&&h<LAKE-.7)return null;
 for(const s of g.nearS(x,z)){const b=s.bb;if(s.k=='escalier'||h+1.6<b.y0+.02||h+.6>=b.y1)continue;const dx=x-Math.max(b.x0,Math.min(b.x1,x)),dz=z-Math.max(b.z0,Math.min(b.z1,z));if(dx*dx+dz*dz>=r*r)continue;const P=g.PASSE[s.k];if(P&&Math.abs(s.r?z-s.z:x-s.x)<P-r*.8)continue;return null}
 let ok=true;g.nodesNear(x,z,n=>{const R=n.r??(NODES[n.k].r||0)*n.s;if(R&&Math.hypot(x-n.x,z-n.z)<R+r*.8&&h<n.y+4)ok=false});return ok?h:null}
// ligne droite praticable ? rend la hauteur d'arrivée, ou null
export function droit(a,b,r){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/.28));let y=a.y;for(let i=1;i<=n;i++){y=pied(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,y,r);if(y==null)return null}return y}
// A* sur une grille de 50 cm ; plusieurs étages possibles au même endroit. Arrivée : à moins de « pres » du but.
export function chemin(a,b,pres,r){const X=v=>Math.round(v/PAS),x0=X(a.x),z0=X(a.z),k=(x,z,h)=>(x-x0+200)+(z-z0+200)*400+(Math.round((h-a.y)/1.6)+8)*160000,T=[],vu=new Map();
 const met=n=>{let i=T.length;T.push(n);while(i){const p=i-1>>1;if(T[p].f<=n.f)break;T[i]=T[p];i=p}T[i]=n},ote=()=>{const t=T[0],n=T.pop();if(T.length){let i=0;for(;;){let c=2*i+1;if(c>=T.length)break;if(c+1<T.length&&T[c+1].f<T[c].f)c++;if(T[c].f>=n.f)break;T[i]=T[c];i=c}T[i]=n}return t};
 const D=(x,z)=>Math.hypot(x*PAS-b.x,z*PAS-b.z),max=D(x0,z0)+26;met({x:x0,z:z0,y:a.y,c:0,f:D(x0,z0)});vu.set(k(x0,z0,a.y),0);let n=0,fin=null;
 while(T.length&&n++<6500){const q=ote();if(q.c>(vu.get(k(q.x,q.z,q.y))??1e9))continue;const d=D(q.x,q.z);if(d<pres&&(b.y==null||Math.abs(q.y-b.y)<1.3)){fin=q;break}
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const x=q.x+i,z=q.z+j,c=q.c+PAS*(i&&j?1.414:1),e=D(x,z);if(e+c>max*1.7||Math.abs(x-x0)>150||Math.abs(z-z0)>150)continue;const h=pied(x*PAS,z*PAS,q.y,r);if(h==null)continue;const K=k(x,z,h);if((vu.get(K)??1e9)<=c+1e-6)continue;vu.set(K,c);met({x,z,y:h,c,f:c+e,p:q})}}
 if(!fin)return null;const L=[];for(let q=fin;q.p;q=q.p)L.push({x:q.x*PAS,z:q.z*PAS,y:q.y});L.reverse();
 const R=[];let o=a,i=0;while(i<L.length){let j=i;for(let s=8;s;s>>=1)while(j+s<L.length&&droit(o,L[j+s],r)!=null)j+=s;R.push(L[j]);o=L[j];i=j+1}return R}

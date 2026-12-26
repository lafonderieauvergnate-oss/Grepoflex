// Arbres, buissons, rochers : troncs courbes à écorce, feuillages en images détourées, versions légères pour le lointain.
import * as T from '../lib/three.module.js';
import {FMAT,GMAT,RMAT,VMAT,EPIN,EOLI} from './matieres.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),C=new T.Color();
const alea=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function n3(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const L=(p,q,t)=>p+(q-p)*t,f=q=>L(L(h3(i,j,q),h3(i+1,j,q),a),L(h3(i,j+1,q),h3(i+1,j+1,q),a),b);return L(f(k),f(k+1),c)}
const neuf=()=>({p:[],n:[],c:[],u:[],i:[]});
function fin(o){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setIndex(o.i);return g}
// tronc ou branche le long d'une suite de points [x,y,z,rayon]
function tube(o,P,seg,col,evase=0,vs=.5){C.set(col);const c=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]))),n=(P.length-1)*2,b=o.p.length/3;let v=0,av=null;
 for(let k=0;k<=n;k++){const t=k/n,q=c.getPoint(t),d=c.getTangent(t),a=t*(P.length-1),i=Math.min(P.length-2,a|0),r=P[i][3]+(P[i+1][3]-P[i][3])*(a-i),x=V(1,0,0).addScaledVector(d,-d.x).normalize(),z=V().crossVectors(d,x);if(av)v+=av.distanceTo(q);av=q;
  for(let s=0;s<=seg;s++){const w=s/seg*6.2832,e=1+evase*Math.max(0,1-t*4)*(.55+.45*Math.sin(w*4+1)),m=V().addScaledVector(x,Math.cos(w)).addScaledVector(z,Math.sin(w)),f=k?1:.75;o.p.push(q.x+m.x*r*e,q.y+m.y*r*e,q.z+m.z*r*e);o.n.push(m.x,m.y,m.z);o.c.push(C.r*f,C.g*f,C.b*f);o.u.push(s/seg*Math.max(1,Math.round(P[0][3]*5)),v*vs)}
  if(k)for(let s=0;s<seg;s++){const A=b+(k-1)*(seg+1)+s,B=A+seg+1;o.i.push(A,A+1,B,A+1,B+1,B)}}
}
// une carte de feuillage : centre, droite, haut, normale « de volume », teinte
const CEL={pin:[0,0],olivier:[1,0],cypres:[2,0],laurier:[3,0],herbe:[0,1],sec:[1,1],pavot:[2,1],lavande:[3,1]};
export const cel=k=>[CEL[k][0]/4+.002,1-(CEL[k][1]+1)/4+.002,.246,.246];
const CELH={palme:0,palmes:1,fougere:2};
function carte(o,k,c,dr,ht,l,h,no,t0,t1=t0,bas=false){const [u,v,w,z]=CEL[k]?cel(k):[CELH[k]/4,0,.25,.5],b=o.p.length/3;
 for(const [a,e]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){const y=bas?e:e-.5;o.p.push(c.x+dr.x*a*l+ht.x*y*h,c.y+dr.y*a*l+ht.y*y*h,c.z+dr.z*a*l+ht.z*y*h);const n=no.isVector3?no:no(a,e);o.n.push(n.x,n.y,n.z);const t=e?t1:t0;o.c.push(t,t,t);o.u.push(u+(a+.5)*w,v+e*z)}
 o.i.push(b,b+1,b+2,b+1,b+3,b+2)}
// touffe : trois cartes croisées, éclairées depuis le centre de la couronne
function touffe(o,k,c,s,r,cen,om,n=3){const a0=r()*3.14;for(let i=0;i<n;i++){const a=a0+i*3.1416/n+(r()-.5)*.3,pl=i==n-1&&n>2,dr=V(Math.cos(a),(r()-.5)*.3,Math.sin(a)).normalize(),ht=pl?V(-Math.sin(a)*.93,.36,Math.cos(a)*.93):V((r()-.5)*.35,1,(r()-.5)*.35).normalize(),no=c.clone().sub(cen).normalize().add(V(0,.55,0)).normalize();carte(o,k,c,dr,ht,s*(1+r()*.2),s*(.85+r()*.2),no,om*.72,om)}}
// plante basse : cartes croisées plantées au sol
function pied(o,k,n,l,h,r,ec=.12,t0=.55,t1=1.05){for(let i=0;i<n;i++){const a=i*3.1416/n+r()*.4,dr=V(Math.cos(a),0,Math.sin(a)),in_=ec*(r()+.3),ht=V(-Math.sin(a)*in_,1,Math.cos(a)*in_).normalize();carte(o,k,V((r()-.5)*l*.25,-.04,(r()-.5)*l*.25),dr,ht,l*(.9+r()*.2),h*(.85+r()*.3),V(0,1,0),t0,t1,true)}}
// palme : ruban courbé, plié en V
function palme(o,k,base,az,el,L,l,ch,t){const [u,v,w,z]=[CELH[k]/4,0,.25,.5],n=5;let q=base.clone(),e=el;const b=o.p.length/3,sd=V(-Math.sin(az),0,Math.cos(az));
 for(let i=0;i<=n;i++){const d=V(Math.cos(az)*Math.cos(e),Math.sin(e),Math.sin(az)*Math.cos(e)),up=V(-Math.cos(az)*Math.sin(e),Math.cos(e),-Math.sin(az)*Math.sin(e));for(const s of[-1,0,1]){const y=s?-.16*l:0;o.p.push(q.x+sd.x*s*l*.5+up.x*y,q.y+sd.y*s*l*.5+up.y*y,q.z+sd.z*s*l*.5+up.z*y);const m=up.clone().addScaledVector(sd,s*.35).add(V(0,.3,0)).normalize();o.n.push(m.x,m.y,m.z);const f=t*(.62+.45*i/n);o.c.push(f,f,f);o.u.push(u+(s+1)/2*w,v+i/n*z)}
  if(i)for(const s of[0,1]){const A=b+(i-1)*3+s,B=A+3;o.i.push(A,A+1,B,A+1,B+1,B)}q=q.clone().addScaledVector(d,L/n);e-=ch/n}}
// bloc de pierre : sphère bosselée puis taillée par des plans
export function bloc(o,gr,x,y,z,sx,sy,sz,col,det=4,mou=0){const r=alea(gr*7919+13),g=new T.IcosahedronGeometry(1,det),p=g.attributes.position,pl=[];for(let i=0;i<9;i++){const a=r()*6.28,b=(r()-.35)*1.5;pl.push([V(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)),.62+r()*.26])}
 const q=V(),tri=[];C.set(col);for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);let k=1+(n3(q.x*1.7+gr*9,q.y*1.7,q.z*1.7)-.5)*.5;q.multiplyScalar(k);for(const [n,d]of pl){const e=q.dot(n)-d;if(e>0)q.addScaledVector(n,-e*(.92-mou))}k=1+(n3(q.x*5+gr,q.y*5,q.z*5)-.5)*.09;tri.push(V(q.x*k*sx+x,q.y*k*sy+y,q.z*k*sz+z))}
 const N=lisse(tri,.8),b=o.p.length/3;tri.forEach((t,i)=>{o.p.push(t.x,t.y,t.z);o.n.push(N[i].x,N[i].y,N[i].z);const f=.62+.38*Math.min(1,Math.max(0,(t.y-y+sy*.7)/(sy*1.1)));o.c.push(C.r*f,C.g*f,C.b*f);o.u.push(0,0);o.i.push(b+i)})}
// normales adoucies sauf aux arêtes vives (cosinus limite)
export function lisse(P,lim){const F=[],m=new Map(),out=new Array(P.length),a=V(),b=V();for(let i=0;i<P.length;i+=3){const n=V().crossVectors(a.subVectors(P[i+1],P[i]),b.subVectors(P[i+2],P[i]));F.push([n,n.clone().normalize()])}
 const K=p=>Math.round(p.x*2e3)+','+Math.round(p.y*2e3)+','+Math.round(p.z*2e3);P.forEach((p,i)=>{const k=K(p);m.has(k)||m.set(k,[]);m.get(k).push(i/3|0)});P.forEach((p,i)=>{const f=F[i/3|0][1],n=V();for(const j of m.get(K(p)))if(F[j][1].dot(f)>lim)n.add(F[j][0]);out[i]=n.lengthSq()?n.normalize():f});return out}
const P3=(o,m)=>({g:fin(o),m});
const F={
 pin(v,loin){const r=alea(11+v*31),t=neuf(),f=neuf(),dx=v?-.5:.45,H=v?5.1:5.7;tube(t,[[0,-.25,0,.3],[dx*.25,1.3,.1,.21],[dx*.8,3,.05,.17],[dx*1.3,H-1.2,-.1,.13],[dx*1.4,H-.2,0,.07]],loin?5:9,'#f0d3bd',.5,.45);
  const cen=V(dx*1.4,H-1.1,0),n=loin?6:15;for(let i=0;i<n;i++){const a=i*2.4+v,R=i?(.45+1.75*Math.sqrt(i/n)):0,c=V(cen.x+Math.cos(a)*R,H+.45-R*R*.17+(r()-.5)*.3,Math.sin(a)*R);if(!loin&&i%3==1)tube(t,[[dx*1.2,H-1.5-(i%2)*.5,0,.07],[(dx*1.2+c.x)*.5,H-.75,c.z*.45,.05],[c.x,c.y-.15,c.z,.02]],5,'#dcbca4');touffe(f,'pin',c,loin?2.6:1.75,r,cen,.86+r()*.3,loin?2:3)}
  return[P3(t,EPIN),P3(f,FMAT)]},
 cypres(v,loin){const r=alea(5+v),t=neuf(),f=neuf();tube(t,[[0,-.2,0,.2],[0,1,0,.15],[0,2,0,.1]],loin?5:7,'#e6cbb8',.4);
  if(!loin)tube(t,[[0,.7,0,.12],[0,1.8,0,.4],[0,3.8,0,.34],[0,5.6,0,.05]],7,'#1d2b17');
  const L=loin?4:9,m=loin?3:5;for(let j=0;j<L;j++){const q=j/(L-1),y=.45+q*5,R=.58*Math.sin(Math.min(1,q*2.4+.35)*1.57)*(1-q*q*.8);for(let i=0;i<m;i++){const a=i*6.283/m+j*.7+r()*.3,d=V(Math.cos(a),0,Math.sin(a)),h=(loin?2.5:1.55)*(1-q*.2);carte(f,'cypres',V(d.x*R*.72,y,d.z*R*.72),V(-d.z,0,d.x),V(d.x*.1,1,d.z*.1).normalize(),(loin?1.35:.95)*(1-q*.4),h,(A)=>V(d.x-d.z*A,.35,d.z+d.x*A).normalize(),.6+q*.15,.95+q*.25,true)}}
  return[P3(t,EPIN),P3(f,FMAT)]},
 olivier(v,loin){const r=alea(23+v*7),t=neuf(),f=neuf(),s=v?-1:1;tube(t,[[0,-.25,0,.46],[.12*s,.5,.05,.3],[-.08*s,1.1,-.05,.27],[.1*s,1.6,0,.2]],loin?5:10,'#e2d8cb',.55,.6);
  const E=[[1.15*s,2.7,.3],[-1.05*s,2.65,-.25],[.1,3.2,-.7],[-.2,2.8,.9]];if(!loin)for(const e of E)tube(t,[[.05*s,1.35,0,.17],[e[0]*.45,2,e[2]*.5,.11],[e[0],e[1],e[2],.03]],6,'#d8cdbf',0,.6);
  const cen=V(0,2.2,0),n=loin?6:16;for(let i=0;i<n;i++){const e=E[i%4],k=i>3?1:0,c=V(e[0]*(1-k*.1)+(r()-.5)*1.5*k,e[1]+(r()-.4)*1.1*k,e[2]+(r()-.5)*1.5*k);touffe(f,'olivier',c,loin?2:1.25,r,cen,1+r()*.35,loin?2:3)}
  return[P3(t,EOLI),P3(f,FMAT)]},
 palmier(v,loin){const r=alea(3+v),t=neuf(),f=neuf(),s=v?1:-1;tube(t,[[0,-.3,0,.3],[.1*s,.8,0,.19],[.35*s,2.4,.05,.15],[.75*s,4.4,.1,.14]],loin?5:9,'#d9c3a4',.35,1.1);const top=V(.75*s,4.42,.1),n=loin?8:15;
  for(let i=0;i<n;i++)palme(f,'palme',top,i*2.4+r()*.3,.95-(i/n)*1.05,2.5+r()*.5,.95,1.5+r()*.4,.95+r()*.3);if(!loin)for(let i=0;i<6;i++)palme(f,'palmes',top.clone().add(V(0,-.1,0)),i*1.05+r()*.4,-.75,1.5,.7,.75,.95);
  return[P3(t,EOLI),P3(f,FMAT)]},
 buisson(v){const r=alea(17+v),f=neuf(),cen=V(0,.1,0);for(let i=0;i<9;i++){const a=i*2.4,R=i?.18+.3*(i/9):0;touffe(f,'laurier',V(Math.cos(a)*R,.42+(r()-.5)*.2+(i?0:.25),Math.sin(a)*R),.85,r,cen,.85+r()*.35,2)}return[P3(f,FMAT)]},
 herbe(){const f=neuf();pied(f,'sec',4,1.15,1.25,alea(9));return[P3(f,FMAT)]},
 fleur(){const f=neuf();pied(f,'pavot',4,.75,.8,alea(4));return[P3(f,FMAT)]},
 rocher(v,l){const o=neuf();bloc(o,3+v*5,0,.5,0,1.5,1.15,1.25,'#cfc8bd',l?1:3);bloc(o,8+v,1.25,.2,.55,.75,.55,.65,'#bfb7aa',l?0:2);bloc(o,9+v,-1.05,.12,.8,.45,.35,.4,'#d6cfc4',l?0:2);return[P3(o,RMAT)]},
 galet(){const o=neuf();bloc(o,2,0,.08,0,.26,.16,.21,'#e6dfd2',2,.5);bloc(o,4,.3,.05,.12,.18,.12,.16,'#a9a298',2,.5);bloc(o,6,-.12,.05,.28,.16,.11,.14,'#f2ebde',2,.5);return[P3(o,RMAT)]},
 branche(){const t=neuf();tube(t,[[-.1,.07,-.65,.05],[.03,.12,0,.045],[-.05,.08,.7,.02]],6,'#efe3d2',0,1);tube(t,[[.02,.1,.05,.035],[.25,.16,.25,.025],[.42,.07,.5,.01]],5,'#e2d5c2',0,1);tube(t,[[-.03,.1,-.2,.03],[-.28,.2,-.05,.02],[-.42,.1,.1,.008]],5,'#efe3d2',0,1);return[P3(t,EOLI)]},
 // sapin des neiges, arbre calciné, obsidienne et soufre de la deuxième île
 sapin(v,loin){const r=alea(41+v*13),t=neuf(),f=neuf(),H=v?6.4:7.4;tube(t,[[0,-.25,0,.26],[0,H*.35,0,.17],[0,H*.95,0,.03]],loin?5:7,'#c9b2a0',.4,.45);const L=loin?4:8;for(let j=0;j<L;j++){const q=j/(L-1),y=.95+q*(H-1.7),R=(1.75-1.5*q)*(v?1.08:1),m=loin?4:7;for(let i=0;i<m;i++){const a=i*6.283/m+j*.9+r()*.25,d=V(Math.cos(a),0,Math.sin(a)),l=R*(.9+r()*.25),h=V(d.x*.93,-.42,d.z*.93).normalize();carte(f,'pin',V(d.x*l*.5,y,d.z*l*.5),V(-d.z,0,d.x),h,l*(loin?1.7:1.15),l*1.25,V(d.x*.5,.8,d.z*.5).normalize(),.5+q*.2,.8+q*.25)}}carte(f,'pin',V(0,H-.35,0),V(1,0,0),V(0,1,0),.6,1.2,V(0,1,0),.9);return[P3(t,EPIN),P3(f,FMAT)]},
 mort(v,loin){const r=alea(71+v*9),t=neuf(),H=v?3.4:4.3,dx=v?.4:-.3;tube(t,[[0,-.25,0,.3],[dx*.4,H*.35,.1,.2],[dx,H*.7,-.05,.12],[dx*1.5,H,.05,.03]],loin?5:8,'#4a403a',.6,.45);for(let i=0;i<(loin?3:6);i++){const a=i*2.3+v,y=H*(.42+i*.08),l=.7+r()*.8;tube(t,[[dx*.6,y,0,.07],[dx*.6+Math.cos(a)*l*.6,y+.35,Math.sin(a)*l*.6,.045],[dx*.6+Math.cos(a)*l,y+.9,Math.sin(a)*l,.012]],5,'#3d3530',0,.6)}return[P3(t,EOLI)]},
 roche(v,l){const o=neuf();bloc(o,v|0,0,.55,0,1.4,1.2,1.25,l&&l.c||'#5d5654',l&&l.l?1:3);bloc(o,(v|0)+5,1.1,.15,.5,.6,.45,.5,'#544d4b',l&&l.l?0:2);return[P3(o,RMAT)]},
 veine(v,l){const a=v;const o=neuf();bloc(o,a=='#d9763a'?21:27,0,.55,0,1.4,1.3,1.25,a=='#d9763a'?'#a89a8c':'#97969c',l?1:3);bloc(o,12,1.1,.15,.5,.6,.45,.5,'#9b9289',l?0:2);return[P3(o,RMAT)]}
};
const mem={};
export function nodeParts(k,v=0,loin=false){const id=k+v+(loin&&loin.c||loin&&loin.l!=null?JSON.stringify(loin):loin);if(mem[id])return mem[id];return mem[id]=F[k](v,loin)}
export const VAR={pin:2,olivier:2,rocher:2,palmier:2,sapin:2,mort:2},ARBRE={pin:1,cypres:1,olivier:1,palmier:1,sapin:1,mort:1};
// herbe : deux ou trois cartes croisées ; la case de l'atlas est donnée par instance
export function touffeHerbe(n){const o=neuf();for(let i=0;i<n;i++){const a=i*3.1416/n+.3,c=Math.cos(a)*.5,s=Math.sin(a)*.5,b=o.p.length/3;o.p.push(-c,-.04,-s,c,-.04,s,-c,1,-s,c,1,s);for(let j=0;j<4;j++){o.n.push(0,1,0);const t=j>1?1.12:.5;o.c.push(t,t,t)}o.u.push(0,0,1,0,0,1,1,1);o.i.push(b,b+1,b+2,b+1,b+3,b+2)}return fin(o)}
export function fougere(){const f=neuf(),r=alea(8);for(let i=0;i<8;i++)palme(f,'fougere',V(0,.02,0),i*.785+r()*.4,.95+r()*.2,.8+r()*.25,.36,1.5,1);return[P3(f,FMAT)]}
export function falaise(v,l){const o=neuf();bloc(o,40+v*3,0,.6,0,3.2,2.7,2.4,'#d2cabd',l?1:4);bloc(o,41+v*3,2.3,-.1,1.1,1.7,1.5,1.5,'#c4bbad',l?0:2);bloc(o,42+v*3,-2.2,-.2,-.9,1.5,1.9,1.6,'#dad3c7',l?0:2);return[P3(o,RMAT)]}
export function pilier(v,l){const o=neuf();bloc(o,60+v,0,1.5,0,3.4,5.6,3,'#cdc3b2',l?1:4);bloc(o,64+v,2.7,-.6,1.4,2,2.6,1.9,'#c2b8a8',l?0:2);bloc(o,67+v,-2.5,-1,-1.5,1.7,1.9,2,'#c9c0b1',l?0:2);return[P3(o,RMAT)]}

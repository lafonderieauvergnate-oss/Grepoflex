// Bâtiments du camp et décor des lieux. Un morceau = [géométrie, couleur, x,y,z, rx,ry,rz, sx,sy,sz, vent] (voir merge dans models.js).
// vent : fonction y -> 0..1, amplitude du flottement d'une toile.
import * as T from '../lib/three.module.js';
import {MT,ECH} from './matieres.js';
const V3=T.Vector3,PI=Math.PI,cos=Math.cos,sin=Math.sin;
const BOIS='#7a5230',BOISC='#a87a4a',BOIS2='#8a5e36',BOIS3='#96683d',VIEUX='#6d4a30',PIER='#9a948a',BRZ='#d09a3c',OR='#efbe5c',FER='#4f5157',CUI='#b5652f',MARB='#efe8da',MARB2='#e2d8c3',MARB3='#d9cfbb',CORDE='#e2cf9f',
 MOEL='#a59a88',MOEL2='#93897a',ENDUIT='#e9dcc0',TUILE='#c2683f',TUILE2='#a9552f',TOILE='#e8dabb',TOILE2='#d9c69c',BLEU='#2f8f9d',ROUGE='#b63f34',BRAISE='#ff7a1f',SUIE='#1c1512';
const cyl=(a,b,h,s=10,ouv)=>new T.CylinderGeometry(a,b,h,s,1,!!ouv),cone=(r,h,s=10)=>new T.ConeGeometry(r,h,s),ico=(r,d=1)=>new T.IcosahedronGeometry(r,d),tor=(r,t,a=PI*2,s=14)=>new T.TorusGeometry(r,t,6,s,a),plat=(x,y,z)=>new T.BoxGeometry(x,y,z);
// pièce taillée : boîte aux arêtes abattues
const boites=new Map();
export function bx(x,y,z,c=.018){const k=[x,y,z,c].join();if(boites.has(k))return boites.get(k);c=Math.min(c,x*.4,y*.4,z*.4);const h=[x/2,y/2,z/2],P=(s,a)=>s.map((v,i)=>v*(h[i]-(i==a?0:c))),p=[],
  tri=(a,b,d)=>{const u=[0,1,2].map(i=>b[i]-a[i]),w=[0,1,2].map(i=>d[i]-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];n[0]*(a[0]+b[0]+d[0])+n[1]*(a[1]+b[1]+d[1])+n[2]*(a[2]+b[2]+d[2])>0?p.push(...a,...b,...d):p.push(...a,...d,...b)},quad=(a,b,d,e)=>{tri(a,b,d);tri(a,d,e)};
 for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const s of[-1,1]){const V=(u,w)=>{const q=[0,0,0];q[a]=s;q[b]=u;q[d]=w;return P(q,a)};quad(V(-1,-1),V(1,-1),V(1,1),V(-1,1))}
  for(const s of[-1,1])for(const t of[-1,1]){const V=(u,f)=>{const q=[0,0,0];q[a]=u;q[b]=s;q[d]=t;return P(q,f)};quad(V(-1,b),V(1,b),V(1,d),V(-1,d))}}
 for(const s of[-1,1])for(const t of[-1,1])for(const u of[-1,1])tri(P([s,t,u],0),P([s,t,u],1),P([s,t,u],2));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));boites.set(k,g);return g}
// caillou irrégulier
function lump(r,k=.25,d=1,s=3){const g=new T.IcosahedronGeometry(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+k*(sin(x*s/r*1.7+y*2.1/r+s)*.5+sin(z*s/r+y*1.3/r)*.5);p.setXYZ(i,x*f,y*f,z*f)}return g}
// surface libre f(u,v) -> [x,y,z], visible des deux côtés
function nappe(f,nu,nv,ep=.012){const p=[],g=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)g.push(f(i/nu,j/nv));const at=(i,j)=>g[i*(nv+1)+j],n=new V3(),a=new V3(),b=new V3();
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),D=at(i,j+1);n.crossVectors(a.set(C[0]-A[0],C[1]-A[1],C[2]-A[2]),b.set(D[0]-B[0],D[1]-B[1],D[2]-B[2])).normalize().multiplyScalar(ep);const d=q=>[q[0]-n.x,q[1]-n.y,q[2]-n.z];p.push(...A,...B,...C,...A,...C,...D,...d(A),...d(C),...d(B),...d(A),...d(D),...d(C))}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));return G}
// profil tourné : [[rayon,y],...]
const tour=(pts,s=14)=>new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),s);
const amphore=(e,x,y,z,c='#b5652f',rx=0,rz=0)=>[[tour([[.02,0],[.09,.02],[.15,.2],[.2,.42],[.17,.58],[.075,.68],[.065,.8],[.1,.84],[.08,.85],[.05,.8]]),c,x,y,z,rx,0,rz,e],[tor(.1,.018,PI,8),c,x-.09*e*(rz||rx?0:1),y+.68*e,z,0,0,PI/2,rz||rx?.01:e],[tor(.1,.018,PI,8),c,x+.09*e*(rz||rx?0:1),y+.68*e,z,0,0,-PI/2,rz||rx?.01:e]];
const langue=(r,h,p)=>{const g=new T.LatheGeometry([[0,0],[.75,.07],[1,.2],[.86,.38],[.5,.6],[.2,.82],[0,1]].map(q=>new T.Vector2(q[0]*r,q[1]*h)),9),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i)/h;a.setX(i,a.getX(i)+sin(y*4.2+p)*r*.55*y);a.setZ(i,a.getZ(i)+cos(y*3.6+p*2)*r*.45*y)}return g};
const flam=(y,s=1)=>[[langue(.2*s,.62*s,0),BRAISE,0,y-.03,0],[langue(.12*s,.44*s,2),BRAISE,.13*s,y-.03,.05*s],[langue(.11*s,.4*s,4),BRAISE,-.11*s,y-.03,.09*s],[langue(.1*s,.36*s,1),BRAISE,-.03*s,y-.03,-.13*s],[langue(.12*s,.72*s,3),'#ffb13b',.03*s,y,.02*s],[langue(.07*s,.4*s,5),'#ffe28a',0,y,.09*s]];
function fut(a,b,h,n=20){const g=new T.CylinderGeometry(a,b,h,n*3,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i)/h+.5,r=Math.hypot(x,z);if(r<.01)continue;const w=Math.atan2(z,x),k=(1-.07*Math.abs(sin(w*n/2)))*(1+.045*sin(y*PI));p.setX(i,x*k);p.setZ(i,z*k)}return g}
const chap=y=>[[tour([[.5,-.1],[.52,-.06],[.5,-.03],[.56,.02],[.68,.1],[.74,.17],[.72,.21],[0,.21]],28),MARB,0,y,0],[bx(1.5,.24,1.5,.03),MARB,0,y+.33,0]];
const lien=(x,y,z,r=.07,rx=PI/2)=>[0,1,2].map(i=>[tor(r,.016,PI*2,10),CORDE,x,y+(i-1)*.034,z,rx]);

// ---- murs : soubassement de pierre, pans de bois, enduit. Les poteaux d'angle sont communs aux murs voisins.
const poteaux=l=>[-1.5,1.5].map(x=>[bx(l,2.9,l),BOIS,x,1.45,0]);
const cadre=l=>[...poteaux(l),[bx(2.76,.18,.23),BOIS,0,2.8,0]];
const base=(w,x)=>[[bx(w,.5,.3,.03),MOEL,x,.25,0],[bx(w,.07,.34,.02),MOEL2,x,.53,0]];
const pan=(w,h,x,y)=>[plat(w,h,.15),ENDUIT,x,y,0];
const MUR=l=>[...cadre(l),...base(2.76,0),[bx(2.76,.14,.2),BOIS2,0,.63,0],[bx(.17,2.05,.2),BOIS2,0,1.7,0],pan(2.7,2.1,0,1.68),[bx(2.76,.12,.19),BOIS2,0,1.8,0],
 ...[-1,1].map(s=>[bx(.13,1.62,.18),BOIS2,s*.74,1.22,0,0,0,s*.86])];
const FEN=l=>[...cadre(l),...base(2.76,0),[bx(2.76,.14,.2),BOIS2,0,.63,0],...[-1,1].flatMap(s=>[[bx(.14,2.05,.22),BOIS2,s*.57,1.7,0],pan(.8,2.1,s*1,1.68),
  ...[0,1,2].map(i=>[bx(.155,.98,.045,.01),i%2?BLEU:'#2f8f9d',s*(.72+i*.165),1.62,.135]),[bx(.5,.07,.05,.01),BOIS3,s*.88,1.3,.165],[bx(.5,.07,.05,.01),BOIS3,s*.88,1.94,.165]]),
 pan(1.05,.42,0,.9),pan(1.05,.52,0,2.42),[bx(1.2,.1,.3),BOIS,0,1.1,0],[bx(1.2,.12,.26),BOIS,0,2.14,0],[bx(.05,1,.05),BOIS3,0,1.62,0],[bx(1.02,.05,.05),BOIS3,0,1.65,0]];
const POR=l=>[...cadre(l),...[-1,1].flatMap(s=>[[bx(.16,2.72,.24),BOIS2,s*.84,1.36,0],...base(.48,s*1.15),pan(.5,2.2,s*1.15,1.65),[bx(.48,.11,.19),BOIS2,s*1.15,1.7,0]]),[bx(1.84,.17,.26),BOIS,0,2.4,0],pan(1.55,.26,0,2.6),[bx(1.5,.05,.34),MOEL2,0,.02,0]];
// planches légèrement inégales
const lames=(n,L,W,ep,y,dir=0,c=[BOIS3,'#8a5e36','#a07f55'])=>Array.from({length:n},(_,i)=>{const w=W/n,p=-W/2+(i+.5)*w,g=dir?bx(L,ep,w-.018,.012):bx(w-.018,ep,L,.012);return[g,c[(i*7+2)%3],dir?0:p,y+((i*5)%3-1)*.004,dir?p:0]});

const feuille=(l,w)=>nappe((u,v)=>{const x=u*2-1;return[x*w*sin(PI*(.12+.88*v))*.5,l*(v-.35*v*v),l*.55*v*v+Math.abs(x)*w*.12]},2,4,.004);
const touffe=(x,z,n,l,w,c,h=0)=>Array.from({length:n},(_,i)=>[feuille(l*(.8+((i*7)%5)*.09),w),c[i%c.length],x,.3+h,z,0,i*6.283/n+x*3,0]);
const rangs=[[-.62,-.6],[.1,-.66],[.68,-.55],[-.7,.12],[0,.04],[.62,.16],[-.55,.68],[.14,.66],[.74,.72]];

// comptoir ouvert sous un auvent rayé ; sa face est du côté +z
const raye=(x0,x1,n,f,c=[BLEU,TOILE])=>Array.from({length:n},(_,i)=>{const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;return[nappe((u,v)=>{const q=f(v);return[a+(b-a)*u,q[0],q[1]]},1,5,.014),c[i%2],0,0,0]});
const feston=(x0,x1,n,y,z,c=[BLEU,TOILE])=>Array.from({length:n},(_,i)=>{const w=(x1-x0)/n;return[nappe((u,v)=>[(u-.5)*w,-v*.2*(1-Math.pow(Math.abs(u*2-1),2.4)*.75),0],4,1,.01),c[i%2],x0+(i+.5)*w,y,z]});
const panier=(x,y,z,c,n=7)=>[[tour([[.12,0],[.17,.02],[.21,.13],[.19,.13],[.15,.04]],12),'#c79a62',x,y,z],...Array.from({length:n},(_,i)=>[ico(.052,1),c,x+cos(i*2.4)*.1*(i?1:0),y+.1+(i?0:.045),z+sin(i*2.4)*.1*(i?1:0)])];
const COMPT=l=>[...cadre(l),...base(2.76,0),[bx(2.76,.14,.2),BOIS2,0,.63,0],pan(2.7,.26,0,.83),pan(2.7,.24,0,2.58),[bx(2.76,.12,.24),BOIS,0,2.4,0],[bx(2.72,.07,.62),BOISC,0,.99,.12],...[-1,1].flatMap(s=>[[bx(.09,.5,.09),BOIS2,s*1.1,.76,.33,.65],[bx(.07,1.25,.07),BOIS2,s*1.32,2.12,.62,1.02]]),
 ...raye(-1.42,1.42,8,v=>[2.52-.62*v-.07*sin(v*PI),.12+1.12*v]),...feston(-1.42,1.42,8,1.9,1.24),...panier(-.85,1.03,.2,'#c9403a'),...panier(-.3,1.03,.22,'#d8a13a',6),...amphore(.42,.32,1.03,.14),...amphore(.36,.62,1.03,.22,'#9a6236'),...panier(1.02,1.03,.18,'#6d8a48')];
const PARA=l=>[[bx(3,.62,.17,.02),ENDUIT,0,.31,0],[bx(3.06,.08,.27,.02),TUILE,0,.66,0],...[-1.5,1.5].map(x=>[bx(l,.8,l),ENDUIT,x,.4,0]),...[-1.5,1.5].map(x=>[bx(.34,.07,.34),TUILE,x,.82,0])];
const octo=(pts,c)=>[tour(pts,8),c,0,0,0,0,PI/8];
export const BAT={
 comptoir:()=>COMPT(.27),comptoir1:()=>COMPT(.275),parapet:()=>PARA(.27),parapet1:()=>PARA(.275),
 rue:()=>[[bx(1.5,.3,1.5,.04),'#6d4a30',0,-.17,0],...Array.from({length:16},(_,i)=>[bx(.34-(i*5%3)*.02,.1,.34-(i*7%3)*.02,.03),['#a29b8f','#8d877c','#b0a99c','#99938a'][(i*7+(i>>2))%4],-.54+(i%4)*.36,.02+(i*3%4)*.006,-.54+(i>>2)*.36,0,(i%3-1)*.05])],
 place:()=>[[cyl(1.5,1.5,.24,28),'#6d4a30',0,-.13,0],...[[1,0],[7,.52],[13,1.02],[19,1.5]].flatMap(([n,r],q)=>q>2?[]:Array.from({length:n},(_,i)=>[bx(q?.42:.44,.1,.44,.03),['#b5afa4','#a29b8f','#b0a99c'][(i+q)%3],cos(i/n*2*PI)*r,.03,sin(i/n*2*PI)*r,0,-i/n*2*PI]))],
 badigeon:()=>[[tour([[.2,0],[.26,.02],[.3,.4],[.27,.4],[.24,.32],[0,.32]],14),BOIS3,0,0,0],[tor(.285,.02),FER,0,.1,0,PI/2],[tor(.295,.02),FER,0,.3,0,PI/2],[cyl(.24,.24,.02,14),'#d99a80',0,.33,0],[cyl(.025,.03,.75,7),BOISC,.12,.6,0,0,0,-.35],[bx(.2,.2,.07,.02),TOILE2,.26,.98,0,0,0,-.35]],
 // bassin à huit pans, vasque haute, eau à part (voir EAU)
 fontaine:()=>[octo([[2,-1.2],[2,.1],[1.94,.13],[0,.13]],MOEL2),octo([[1.5,.1],[1.55,.14],[1.5,.2],[1.5,.56],[1.62,.6],[1.62,.7],[1.36,.7],[1.36,.24],[0,.24]],MARB2),octo([[1.515,.32],[1.545,.34],[1.545,.44],[1.515,.46]],MARB3),
  [tour([[.4,.2],[.42,.3],[.3,.36],[.2,.5],[.17,.9],[.24,1.14],[.2,1.2],[.36,1.3],[.72,1.46],[.76,1.54],[.7,1.54],[.5,1.45],[0,1.42]],24),MARB,0,0,0],[tour([[.13,1.4],[.1,1.7],[.15,1.8],[.08,1.86],[.13,1.98],[.1,2.08],[0,2.12]],16),MARB,0,0,0],
  ...Array.from({length:8},(_,i)=>{const a=i*PI/4;return[ico(.07,1),MARB3,cos(a)*1.49,.65+.09,sin(a)*1.49]}),...[0,1,2,3].map(i=>[bx(.1,.06,.2,.02),BRZ,sin(i*PI/2+PI/4)*.76,1.5,cos(i*PI/2+PI/4)*.76,0,i*PI/2+PI/4])],
 fontaine_eau:()=>[[cyl(1.38,1.38,.01,24),'#5fb6c2',0,.57,0],[cyl(.62,.62,.01,20),'#7cc9d2',0,1.515,0],...[0,1,2,3].map(i=>{const a=i*PI/2+PI/4;return[nappe((u,v)=>{const w=(u-.5)*(.1+.1*v),r=.84+.34*v,y=1.5+.06*v-1*v*v;return[r*sin(a)+w*cos(a),y,r*cos(a)-w*sin(a)]},1,8,.02),'#c9eef2',0,0,0]})],
 fontaine_i:()=>[...BAT.fontaine(),...BAT.fontaine_eau()],
 etal:()=>[...[-1,1].flatMap(s=>[[bx(.1,2.5,.1),BOIS,s*1.2,1.15,-.55],[bx(.1,2.05,.1),BOIS,s*1.2,.92,.62],[bx(.08,.08,1.3),BOIS2,s*1.2,2.16,.04,.3]]),[bx(2.5,.08,.08),BOIS2,0,2.36,-.55],[bx(2.5,.08,.08),BOIS2,0,1.93,.62],...lames(4,2.36,.95,.06,.86,1).map(q=>[...q.slice(0,4),q[4]+.12,...q.slice(5)]),[bx(2.3,.55,.05),BOIS3,0,.55,.56],[bx(2.3,.12,.06),BOISC,0,.72,.58],[bx(2.3,.08,.08),BOIS,0,.2,.5],
  ...raye(-1.32,1.32,8,v=>[2.47-.5*v-.06*sin(v*PI),-.68+1.6*v]),...feston(-1.32,1.32,8,1.97,.92),...panier(-.9,.9,.3,'#c9403a',8),...panier(-.45,.9,.34,'#d8a13a',8),...panier(0,.9,.3,'#6d8a48',8),...amphore(.44,.42,.89,.2),...amphore(.4,.68,.89,.36,'#9a6236'),...amphore(.5,.95,.89,.18),
  [cyl(.09,.09,1.1,9),ROUGE,-.6,.96,-.1,0,0,PI/2],[cyl(.09,.09,1,9),'#e8dabb',-.6,.96,-.28,0,0,PI/2],[bx(.55,.42,.45),BOIS3,-1.5,.18,.25,0,.3],...[0,1,2,3,4,5].map(i=>[ico(.09,1),'#d8a13a',-1.5+cos(i*1.05)*.14,.42,.25+sin(i*1.05)*.12])],
 treille:()=>{const a=[],V=['#5f8a3c','#4c7431','#729a48','#87a653'];for(const x of[-1.2,1.2])for(const z of[-1.2,1.2])a.push([bx(.13,2.5,.13),BOIS,x,1.2,z]);for(const z of[-1.2,1.2])a.push([bx(2.9,.12,.1),BOIS2,0,2.48,z]);for(let i=0;i<6;i++)a.push([bx(.07,.08,2.9),BOIS3,-1.25+i*.5,2.57,0]);
  a.push([cyl(.03,.055,2.5,6),VIEUX,1.08,1.25,1.12,.03,0,.05],[cyl(.03,.05,2.5,6),VIEUX,-1.1,1.25,-1.1,-.03,0,-.04]);for(let i=0;i<130;i++){const x=((i*.618)%1-.5)*2.9,z=((i*.7549+.13)%1-.5)*2.9;a.push([feuille(.36+(i%4)*.06,.34),V[i%4],x,2.6+(i%5)*.03,z,(i%3-1)*.5,i*2.4,(i%5-2)*.18])}
  for(let i=0;i<9;i++){const x=((i*.618+.3)%1-.5)*2.2,z=((i*.43+.1)%1-.5)*2.2;for(let q=0;q<8;q++)a.push([ico(.045,0),q%3?'#5a3566':'#6d4478',x+cos(q*2.4)*.05*(1-q*.09),2.42-q*.032,z+sin(q*2.4)*.05*(1-q*.09)])}return a},
 banc:()=>[[bx(1.7,.1,.5,.025),MARB,0,.47,0],...[-1,1].flatMap(s=>[[bx(.16,.46,.4,.02),MARB2,s*.6,.2,0],[bx(.24,.1,.46,.02),MARB3,s*.6,.02,0]])],
 // tête côté -z
 lit:()=>[...[-1,1].flatMap(s=>[[bx(.09,.3,2.05),BOIS,s*.5,.24,0],[bx(.11,s>0?.6:.6,.11),BOIS,s*.5,.3,-1],[bx(.11,.46,.11),BOIS,s*.5,.22,1]]),[bx(1,.42,.07),BOIS3,0,.44,-1.02],[bx(1,.24,.07),BOIS3,0,.28,1.02],[bx(.92,.17,1.94,.05),TOILE,0,.36,0],[bx(.97,.1,1.25,.045),BLEU,0,.43,.36],[bx(.99,.05,.14,.02),TOILE2,0,.475,-.2],[bx(.66,.13,.34,.05),'#efe6d4',0,.49,-.74]],
 perron:n=>Array.from({length:n},(_,i)=>[bx(1.72-(i%2)*.02,.2+.5+(n-i)*.2,.33,.025),i%2?MOEL2:MOEL,0,-(i+1)*.2+.1-(.5+(n-i)*.2)/2,.12+(i+.5)*.3]),
 table:()=>[...lames(3,2.6,.84,.07,.76,1),...[-1,1].flatMap(s=>[[bx(.11,.72,.62),BOIS,s*.95,.36,0],[bx(.13,.09,.8),BOIS2,s*.95,.04,0],[bx(2.5,.06,.32,.015),BOISC,0,.44,s*.84],...[-1,1].map(t=>[bx(.08,.42,.28),BOIS,t*.95,.2,s*.84])]),[bx(1.9,.08,.08),BOIS2,0,.3,0],...panier(-.75,.8,0,'#c9403a',7),...panier(.72,.8,.08,'#d8a13a',7),...amphore(.4,.1,.79,-.05),...[[-.35,.24],[.35,-.24],[-.2,-.26],[1.02,.2]].flatMap(([x,z])=>[[tour([[0,.02],[.06,.02],[.12,.05],[.11,.05],[.05,.035],[0,.035]],12),'#b5652f',x,.79,z],[ico(.045,1),'#a0643a',x,.84,z]])],
 vasque:()=>[[bx(.6,.5,.6,.03),MOEL,0,-.1,0],[tour([[.24,.14],[.26,.2],[.16,.28],[.12,.6],[.13,.86],[.2,.94],[.2,.98],[0,.98]],16),MARB2,0,0,0],[tour([[.08,.98],[.2,1.02],[.36,1.14],[.4,1.24],[.36,1.24],[.2,1.12],[0,1.1]],18),BRZ,0,0,0],[cyl(.3,.24,.05,12),SUIE,0,1.19,0],...flam(1.22,.85)],
 jarre:()=>[[tour([[.2,0],[.24,.02],[.36,.3],[.38,.46],[.3,.66],[.24,.7],[.3,.76],[.28,.79],[.22,.74],[0,.7]],18),'#b5652f',0,0,0],[tor(.375,.018),'#a9552f',0,.44,0,PI/2],...touffe(0,0,11,.5,.13,['#4f7d36','#5f9140','#41692e'],.42),...Array.from({length:12},(_,i)=>[ico(.055,1),['#c62f3f','#d8456a','#e8dabb'][i%3],cos(i*2.4)*(.1+.018*i),1.1+((i*5)%4)*.055-i*.012,sin(i*2.4)*(.1+.018*i)])],
 escalier:()=>[...Array.from({length:10},(_,i)=>[bx(2.5,.08,.36,.012),[BOIS3,'#8a5e36','#a07f55'][(i*7+2)%3],0,(i+1)*.304-.04,-1.35+i*.3]),...[-1,1].flatMap(s=>[[bx(.12,.34,4.2),BOIS,s*1.29,1.4,.04,-Math.atan2(3.04,3)],[bx(.17,2.86,.17),BOIS,s*1.29,1.43,1.4],[bx(.13,1.45,.13),BOIS2,s*1.29,.62,.1],
  [bx(.11,1.15,.11),BOIS2,s*1.29,.72,-1.38],[bx(.11,1.1,.11),BOIS2,s*1.29,3.45,1.4],[bx(.11,1.05,.11),BOIS2,s*1.29,2.05,.02],[bx(.1,.1,4.2),BOIS3,s*1.29,2.62,.02,-Math.atan2(3.04,3)]])],
 potager:()=>[[bx(2.3,.24,2.3,.04),'#4a3323',0,.12,0],...[-.75,0,.75].map(x=>[bx(.5,.1,2.15,.04),'#553a27',x,.26,0]),...[-1,1].flatMap(s=>[[bx(2.56,.34,.13),BOIS3,0,.16,s*1.2],[bx(.13,.34,2.56),'#8a5e36',s*1.2,.16,0],...[-1,1].map(t=>[bx(.17,.52,.17),BOIS,s*1.2,.24,t*1.2])]),...amphore(.62,1.5,-.02,1,'#b5652f')],
 potager_i:()=>[...BAT.potager(),...BAT.pl_baies()],
 pl_baies:()=>rangs.flatMap(([x,z],i)=>[...touffe(x,z,8,.46,.17,['#4f7d36','#5f9140','#41692e']),...[0,1,2,3,4].map(j=>[ico(.042,1),'#c62f3f',x+cos(j*1.3+i)*.17,.44+((j*3)%4)*.05,z+sin(j*1.3+i)*.17])]),
 pl_pavot:()=>rangs.flatMap(([x,z],i)=>[...touffe(x,z,5,.24,.1,['#7a9a5a','#698a4c']),...[0,1,2].map(j=>{const a=j*2.1+i,X=x+cos(a)*.1,Z=z+sin(a)*.1,h=.42+((j+i)%3)*.07;return[[cyl(.008,.011,h,4),'#6d8a48',X,.28+h/2,Z],[tour([[.015,0],[.07,.03],[.1,.09],[.085,.1],[.03,.03]],9),'#d8352c',X,.27+h,Z],[ico(.026,0),'#2a2030',X,.32+h,Z]]}).flat()]),
 pl_fibre:()=>rangs.flatMap(([x,z],i)=>touffe(x,z,9,.8,.06,['#a9b04e','#8f9d45','#c3bd68'])),
 offrande:()=>[[bx(1.5,.2,1.5,.04),MARB2,0,.1,0],[bx(1.15,.2,1.15,.04),MARB,0,.3,0],[bx(.95,.62,.68,.04),BOIS3,0,.71,0],[bx(1,.1,.74,.03),OR,0,.45,0],[bx(1,.1,.74,.03),OR,0,.98,0],...[-1,1].map(s=>[bx(.09,.66,.74,.02),OR,s*.36,.71,0]),[tour([[0,.2],[.24,.17],[.34,.06],[.35,0]],16),BOIS3,0,1.02,0,0,0,0,1.38,1,1],[ico(.09,1),OR,0,.74,.36],...amphore(.6,-.58,.2,.5,OR),...amphore(.5,.6,.2,.48,'#b5652f')],
 mur:()=>MUR(.27),mur1:()=>MUR(.275),fenetre:()=>FEN(.27),fenetre1:()=>FEN(.275),porte:()=>POR(.27),porte1:()=>POR(.275),
 battant:()=>[...[0,1,2,3,4].map(i=>[bx(.284,2.26,.07,.014),i%2?BOIS3:'#8a5e36',.15+i*.29,1.16,0]),...[.5,1.85].flatMap(y=>[[bx(1.36,.13,.12),BOIS,.74,y,-.03],[bx(1.2,.07,.03,.008),FER,.62,y,.05],...[.15,.44,.73,1.02].map(x=>[ico(.022,0),FER,x,y,.07])]),[bx(.12,1.62,.09),BOIS,.74,1.17,-.045,0,0,-.72],[tor(.085,.016),FER,1.24,1.12,.075],[ico(.035,1),FER,1.24,1.21,.06]],
 sol_i:()=>[...lames(8,3,3,.1,-.05),[bx(2.96,.7,2.96,.05),MOEL,0,-.5,0]],
 sol:()=>[...lames(8,3,3,.1,-.05),...[-1,1].flatMap(s=>[[bx(3,.16,.14),BOIS,0,-.17,s*1.42],[bx(.14,.16,3),BOIS,s*1.42,-.171,0]]),[bx(2.96,2.8,2.96,.05),MOEL,0,-1.64,0]],
 toitplat:()=>[...lames(8,3.02,3.02,.1,.07,1),[bx(.16,.18,3.02),BOIS,-.75,-.06,0],[bx(.16,.18,3.02),BOIS,.75,-.06,0],...[-1,1].map(s=>[bx(3.02,.14,.12),BOIS,0,-.03,s*1.45])],
 palissade:()=>{const a=[];for(let i=0;i<8;i++){const x=-1.31+i*.375,h=3.2+((i*37)%5)*.08,t=((i*13)%7-3)*.008,c=[BOIS,'#8a5e36','#75502e'][i%3];a.push([cyl(.165,.185,h,9),c,x,h/2-.8,0,t,i,t],[cone(.165,.42,9),'#c49a64',x+t,h-.6,0,0,i])}
  for(const y of[.75,1.95])a.push([cyl(.065,.07,3.02,8),BOIS3,0,y,.2,0,0,PI/2],...[-1.31,-.185,.94].flatMap(x=>[[tor(.13,.02,PI*2,8),CORDE,x,y,.12,0,PI/2,.35],[tor(.13,.02,PI*2,8),CORDE,x+.03,y,.12,0,PI/2,-.35]]));return a},

 // ---- mobilier du camp
 feu:()=>[...Array.from({length:11},(_,i)=>[lump(.14+((i*7)%4)*.018,.32,1,3+i),['#9a948a','#8d877c','#a29b8f'][i%3],cos(i*.571)*.6,.06,sin(i*.571)*.6,i,i*2,0,1,.8,1]),[cyl(.5,.54,.05,14),'#3a3029',0,.02,0],...[0,1,2,3,4,5].map(i=>[cyl(.05,.065,.78,7),i%2?BOIS:'#3a3029',cos(i*1.05)*.2,.24,sin(i*1.05)*.2,sin(i*1.05)*.95,0,-cos(i*1.05)*.95]),...[0,1,2,3,4,5,6].map(i=>[lump(.065,.3,0,i+2),BRAISE,cos(i*.9)*.2,.07,sin(i*.9)*.2]),
  // broche
  ...[-1,1].flatMap(s=>[[cyl(.028,.035,1.02,6),BOIS,s*.86,.5,0],[cyl(.02,.024,.26,5),BOIS,s*.86,1.06,.07,.55],[cyl(.02,.024,.26,5),BOIS,s*.86,1.06,-.07,-.55]]),[cyl(.018,.018,2,6),BOIS3,0,1.04,0,0,0,PI/2]],
 feu_i:()=>[...BAT.feu(),...flam(.2)],
 paillasse:()=>[[bx(1.02,.09,2.05),VIEUX,0,.06,0],...[-1,1].flatMap(s=>[[bx(.09,.2,2.1),BOIS,s*.5,.12,0],[bx(1.1,.2,.09),BOIS,0,.12,s*1.03]]),[nappe((u,v)=>{const x=u*2-1,z=v*2-1;return[x*.45,.15+.13*Math.pow(1-Math.pow(Math.abs(x),4),.5)*Math.pow(1-Math.pow(Math.abs(z),8),.5)+.012*sin(u*17+v*23),z*.98]},10,14),'#cdb560',0,.02,0],
  [nappe((u,v)=>{const x=u*2-1;return[x*.56,.315-.17*Math.pow(Math.abs(x),5)+.012*sin(v*19+u*6),-1+v*1.22]},12,12),BLEU,0,.01,.02],[nappe((u,v)=>{const x=u*2-1;return[x*.565,.325-.17*Math.pow(Math.abs(x),5)+.012*sin(v*4),.2+v*.13]},12,2),'#f2efe6',0,.01,.02],[nappe((u,v)=>{const a=u*PI*2,x=v*2-1;return[x*.36,.36+sin(a)*.09*Math.sqrt(Math.max(0,1-x**6)),.7+cos(a)*.15*Math.sqrt(Math.max(0,1-x**6))]},12,10),'#efe6d4'],
  ...[0,1,2,3,4,5,6].map(i=>[cyl(.008,.008,.3,3),'#c9bf62',-.5+((i*31)%10)*.1,.03,1.12+((i*7)%3)*.05,1.5,i])],
 mangeoire:()=>[...[-1,1].flatMap(t=>[[bx(.11,.62,.11),BOIS,t*.78,.31,.3],[bx(.11,.62,.11),BOIS,t*.78,.31,-.3],[bx(.08,.1,.62),BOIS2,t*.78,.3,0],[bx(.07,.34,.66),BOIS3,t*.83,.55,0]]),[bx(1.66,.06,.44),VIEUX,0,.42,0],[bx(1.7,.36,.06),BOIS2,0,.55,.3,.22],[bx(1.7,.36,.06),BOIS3,0,.55,-.3,-.22],[bx(1.5,.16,.46,.05),'#d9b45a',0,.56,0],...[[-.55,.06],[-.2,-.08],[.18,.07],[.52,-.05]].map(([x,z],i)=>[lump(.2,.14),['#e3c273','#cfa64c'][i%2],x,.63,z,0,i,0,1.1,.55,.8]),...[[-.38,.02],[.36,.04],[.02,-.02]].map(([x,z])=>[ico(.055,1),'#7a2f4a',x,.76,z])],
 coffre:()=>{const a=[[bx(1.1,.07,.7),VIEUX,0,.07,0]];for(const s of[-1,1]){for(let i=0;i<3;i++)a.push([bx(1.08,.165,.05,.012),[BOIS,BOIS2,'#75502e'][i],0,.17+i*.172,s*.33],[bx(.05,.165,.62,.012),[BOIS2,BOIS,'#75502e'][i],s*.53,.17+i*.172,0]);a.push([cyl(.33,.33,.05,18,0),BOIS,s*.53,.62,0,0,0,PI/2])}
  for(let i=0;i<7;i++){const w=(i+.5)/7*PI;a.push([bx(1.08,.04,.165,.01),i%2?BOISC:BOIS3,0,.62+sin(w)*.345,cos(w)*.345,PI/2-w]) }
  for(const x of[-.42,0,.42]){for(let i=0;i<8;i++){const w=(i+.5)/8*PI;a.push([bx(.075,.022,.155,.006),BRZ,x,.62+sin(w)*.375,cos(w)*.375,PI/2-w]);if(i%2)a.push([ico(.018,0),OR,x,.62+sin(w)*.392,cos(w)*.392])}for(const s of[-1,1])a.push([bx(.075,.56,.02,.006),BRZ,x,.33,s*.362],[ico(.018,0),OR,x,.2,s*.375],[ico(.018,0),OR,x,.46,s*.375])}
  for(const s of[-1,1])for(const t of[-1,1])a.push([bx(.1,.1,.1,.02),BRZ,s*.5,.08,t*.31]);for(const s of[-1,1])a.push([tor(.09,.016,PI*2,12),BRZ,s*.585,.4,0,0,PI/2],[bx(.03,.06,.1),BRZ,s*.57,.49,0]);
  a.push([bx(.2,.2,.05,.02),OR,0,.55,.385],[bx(.035,.07,.02,.004),SUIE,0,.54,.412],[bx(1.12,.035,.02,.006),BRZ,0,.61,.365]);return a},
 etabli:()=>[...[0,1,2,3].map(i=>[bx(2.05,.11,.245,.016),[BOISC,BOIS3,'#a07f55',BOISC][i],0,.93,-.375+i*.25]),...[-1,1].flatMap(s=>[...[-1,1].map(t=>[bx(.13,.92,.13),BOIS,s*.8,.45,t*.31,t*.1,0,s*-.07]),[bx(.1,.1,.72),BOIS,s*.83,.3,0],[bx(.12,.1,.85),BOIS,s*.8,.83,0]]),...[-1,0,1].map(i=>[bx(1.62,.045,.2,.01),VIEUX,0,.375,i*.21]),[bx(1.6,.09,.07),BOIS,0,.62,-.3],
  // peau en cours, marteau, couteau, pot, peaux roulées
  [nappe((u,v)=>[(u-.5)*.62+.05*sin(v*9),.004+.012*sin(u*8)*sin(v*7),(v-.5)*.46+.05*sin(u*8)],8,8),'#9a6236',-.5,1,.02,0,.25],[cyl(.02,.024,.42,7),BOIS,.32,1.02,.2,PI/2,0,.9],[bx(.09,.09,.2,.02),PIER,.49,1.04,.08,0,.9],[bx(.04,.006,.22,.002),'#c08a30',-.12,1,.26,0,1.2],[cyl(.014,.014,.12,6),BOIS,.03,1.005,.32,PI/2,0,-1.2],
  [tour([[0,0],[.09,0],[.115,.09],[.095,.19],[.105,.21],[.085,.2],[.07,.08],[0,.05]]),CUI,.78,.985,-.24],...[0,1,2,3,4].map(i=>[cyl(.007,.007,.42,4),BOISC,.76+(i%3)*.02,1.2,-.24+(i%2)*.03,(i-2)*.09,0,(i%3-1)*.12]),...[0,1,2,3,4].map(i=>[bx(.05,.08,.004,.001),'#f4efe2',.76+(i%3)*.02-(i%3-1)*.022,1.385,-.24+(i%2)*.03+(i-2)*.017]),
  ...[[-.45,.47,.05,'#8a5a34'],[-.45,.47,-.15,'#a4683a'],[-.45,.61,-.05,'#7a4a28']].flatMap(p=>[[cyl(.075,.075,.62,12),p[3],p[0],p[1],p[2],0,0,PI/2],[tor(.078,.012,PI*2,10),CORDE,p[0]-.15,p[1],p[2],0,PI/2],[tor(.078,.012,PI*2,10),CORDE,p[0]+.15,p[1],p[2],0,PI/2]]),[bx(.42,.22,.34),BOIS3,.4,.51,-.05],[bx(.46,.04,.38,.01),BOIS,.4,.63,-.05]],
 etendard:()=>{const w=y=>Math.max(0,Math.min(1,(4.02-y)/1.8));return[...[0,1,2,3,4,5,6].map(i=>[lump(.2+(i%3)*.03,.3,1,i+2),['#9a948a','#8d877c','#a29b8f'][i%3],cos(i*.9)*.3,.1,sin(i*.9)*.3,i]),[cyl(.3,.4,.3,10),MOEL,0,.1,0],[cyl(.05,.075,4.5,10),BOIS,0,2.3,0],...[1.1,1.16,3.7,3.76].map(y=>[tor(.07,.016,PI*2,10),CORDE,0,y,0,PI/2]),
  [tour([[0,0],[.06,0],[.09,.05],[.05,.1],[.1,.17],[.06,.26],[0,.44]],10),BRZ,0,4.52,0],[cyl(.032,.032,1.5,8),BOIS3,0,4.1,.09,0,0,PI/2],[ico(.055,1),BRZ,.77,4.1,.09],[ico(.055,1),BRZ,-.77,4.1,.09],...[-.5,0,.5].map(x=>[tor(.045,.012,PI*2,8),CORDE,x,4.09,.09,0,PI/2]),
  // toile à deux pointes, liseré et bouclier brodé
  [nappe((u,v)=>{const x=(u-.5)*1.24;return[x,4.05-v*(1.75+.32*Math.abs(u-.5)*2),.1]},12,16),BLEU,0,0,0,0,0,0,1,1,1,w],
  ...[-1,1].map(s=>[nappe((u,v)=>[s*(.62-.07*u),4.05-v*(1.75+.32*(1-.11*u)),.127],1,16,.066),OR,0,0,0,0,0,0,1,1,1,w]),[nappe((u,v)=>{const x=(u-.5)*1.24;return[x,2.38+.09*v-.32*(Math.abs(u-.5)*2),.129]},12,1,.07),OR,0,0,0,0,0,0,1,1,1,w],
  [nappe((u,v)=>{const a=u*PI*2,r=.25+v*.07;return[cos(a)*r,3.28+sin(a)*r,.127]},28,1,.066),'#f2efe6',0,0,0,0,0,0,1,1,1,w],[nappe((u,v)=>[(v-.5)*.07,2.88+u*.8,.129],8,1,.07),'#f2efe6',0,0,0,0,0,0,1,1,1,w],[nappe((u,v)=>[-.2+u*.4,3.25+(v-.5)*.07,.131],4,1,.074),'#f2efe6',0,0,0,0,0,0,1,1,1,w]]},
 tente:()=>{const L=1.55,H=2.05,W=1.38,prof=(u,v)=>{const x=1-u,z=v*2-1,sag=.16*sin(u*PI)*(1-.35*z*z);return[-(W*u-sag*.35)+0*x,H*(1-u)-sag-.07*(1-u)*(1-z*z),z*L]};const pan2=s=>nappe((u,v)=>{const q=prof(u,s>0?v:1-v);return[-s*-1*q[0]*-1,q[1]+.02,q[2]]},9,12,.02);
  const bord=(s,z)=>nappe((u,v)=>{const q=prof(u,z>0?1:0);return[s*-q[0],q[1]+.035,q[2]-z*v*.16]},9,1,.045);
  return[[pan2(1),TOILE],[pan2(-1),TOILE2],...[-1,1].flatMap(s=>[-1,1].map(z=>[bord(s,z),BLEU])),
  // fond et rabats ouverts
  [nappe((u,v)=>{const y=v*(H-.12);const w=W*(1-v)*.97;return[(u*2-1)*w,y,-L+.04-.1*sin(v*PI)*(1-(u*2-1)**2)]},8,8),TOILE2],...[-1,1].map(s=>[nappe((u,v)=>{const y=v*(H-.16),w=W*(1-v)*.96;return[s*(w-u*w*.42*(1-v*.5)),y,L-.02+.3*sin(u*2.2)*(1-v)*.9]},5,8),TOILE]),
  ...[-1,1].flatMap(z=>[[cyl(.045,.05,2.45,8),BOIS,-.0,1.12,z*L,0,0,0],[ico(.065,1),BRZ,0,2.36,z*L]]),[cyl(.04,.04,3.3,8),BOIS,0,2.02,0,PI/2],
  // cordes et piquets
  ...[-1,1].flatMap(s=>[-1,0,1].flatMap(z=>{const a=new V3(s*W*.86,.34,z*L*.93),b=new V3(s*(W+.62),.04,z*L*1.05),m=a.clone().add(b).multiplyScalar(.5),d=b.clone().sub(a),l=d.length(),q=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));return[[cyl(.01,.01,l,4),CORDE,m.x,m.y,m.z,q.x,q.y,q.z],[cyl(.022,.014,.26,6),BOIS3,b.x,.08,b.z,0,0,s*-.35]]})),
  // intérieur : natte, coussin, couverture, amphore
  [bx(1.7,.035,2.7,.01),'#cdb560',0,.03,0],[bx(.62,.05,1.9,.02),ROUGE,-.5,.08,-.1],[bx(.62,.055,.14,.02),OR,-.5,.081,.6],[lump(.2,.12,2,2),'#efe6d4',-.5,.17,-1,0,0,0,1.25,.5,.75],...amphore(.62,.72,.04,-.95),[bx(.5,.3,.36),BOIS3,.62,.19,-.35]]},
 forge:()=>[[bx(1.9,.16,1.6,.04),MOEL2,0,.05,0],[bx(1.7,.78,1.35,.05),MOEL,0,.46,-.05],[bx(1.82,.12,1.46,.03),PIER,0,.9,-.05],
  // four voûté, bouche rougeoyante
  [new T.SphereGeometry(.62,18,10,0,PI*2,0,PI/2),'#a8674a',0,.95,-.12,0,0,0,1.08,1.15,.95],...[0,1,2,3,4,5,6].map(i=>{const w=PI*i/6;return[bx(.15,.2,.2,.02),i%2?PIER:'#8d877c',cos(w)*.37,.99+sin(w)*.42,.46,0,0,w-PI/2]}),[new T.CylinderGeometry(.3,.3,.12,18,1,false,0,PI),SUIE,0,.95,.44,PI/2,PI/2,0,1,1,1.25],[new T.CylinderGeometry(.21,.21,.13,14,1,false,0,PI),BRAISE,0,.95,.445,PI/2,PI/2,0,1,1,1.05],...[0,1,2,3,4].map(i=>[lump(.07,.3,0,i+2),i%2?BRAISE:'#ffb13b',-.2+i*.1,.98,.52]),
  [cyl(.22,.34,.95,8),MOEL,0,1.98,-.2],[bx(.56,.12,.56,.03),PIER,0,2.48,-.2],[bx(.44,.1,.44,.02),MOEL2,0,2.58,-.2],
  // enclume, billot, marteau
  [cyl(.22,.25,.5,10),VIEUX,1.02,.25,.62],[tor(.235,.018,PI*2,14),FER,1.02,.4,.62,PI/2],[bx(.2,.12,.18),FER,1.02,.56,.62],[bx(.42,.11,.2,.03),FER,1.02,.67,.62],[cone(.085,.28,10),FER,1.36,.68,.62,0,0,-PI/2],[cyl(.017,.02,.36,6),BOISC,.95,.75,.66,PI/2,0,.7],[bx(.07,.07,.15,.012),'#77737a',1.07,.76,.55,0,-.7],
  // soufflet, seau, pinces
  [bx(.08,.36,.5),BOIS3,-1.02,.98,.05,0,0,.3],[bx(.08,.36,.5),BOIS3,-1.24,.95,.05,0,0,-.05],[lump(.2,.1,2,2),'#7d4d29',-1.12,.96,.05,0,0,0,.55,.85,1.15],[cyl(.03,.045,.34,8),FER,-.82,1.02,.05,0,0,PI/2],[cyl(.02,.02,.55,6),BOIS,-1.36,1.12,.05,0,0,.5],[tour([[0,.02],[.15,.02],[.19,.34],[.17,.34],[.14,.06],[0,.06]],14),BOIS2,-.7,0,.86],[cyl(.165,.165,.01,14),'#5d5a60',-.7,.27,.86],[tor(.175,.012,PI*2,14),FER,-.7,.22,.86,PI/2],
  ...[-1,1].map(s=>[cyl(.012,.012,.62,5),FER,.66+s*.025,1.01,.35,PI/2,0,.5+s*.06]),[bx(.05,.012,.55,.004),'#eec573',.38,1,.42,0,-.35]],
 autel:()=>[[bx(2,.18,1.5,.03),MARB3,0,.07,0],[bx(1.7,.18,1.22,.03),MARB,0,.24,0],[bx(1.32,.1,.86,.02),MARB,0,.37,0],[bx(1.2,.56,.74,.015),MARB2,0,.67,0],[bx(1.34,.08,.88,.025),MARB,0,.97,0],[bx(1.5,.09,1.02,.025),MARB,0,1.05,0],
  // volutes, guirlandes, bucranes stylisés
  ...[-1,1].flatMap(s=>[[cyl(.1,.1,1,14),MARB,s*.7,1.15,0,PI/2],[cyl(.045,.045,1.04,10),BRZ,s*.7,1.15,0,PI/2]]),...[-1,1].flatMap(z=>[...[-.36,0,.36].map(x=>[tor(.16,.032,PI,10),'#7e9a4c',x,.86,z*.375,0,0,PI]),...[-.54,-.18,.18,.54].map(x=>[ico(.05,1),BRZ,x,.86,z*.385])]),...[-1,1].map(s=>[tor(.2,.032,PI,10),'#7e9a4c',s*.605,.86,0,0,PI/2,PI]),
  // vasque de bronze, offrandes
  [tour([[0,0],[.14,.01],[.05,.05],[.06,.09],[.22,.14],[.31,.24],[.33,.25],[.29,.25],[.19,.17],[0,.15]],18),BRZ,0,1.09,0],...[0,1,2,3,4].map(i=>[lump(.06,.3,0,i+2),BRAISE,cos(i*1.26)*.13,1.31,sin(i*1.26)*.13]),...amphore(.42,-.86,.16,.58),[tour([[0,0],[.09,0],[.15,.07],[.16,.08],[.08,.02],[0,.02]],14),'#b5652f',.8,.16,.55],...[0,1,2,3].map(i=>[ico(.045,1),['#c9403a','#7a2f5a','#d9b23c'][i%3],.8+cos(i*1.6)*.05,.25+(i==3)*.05,.55+sin(i*1.6)*.05])],
 autel_i:()=>[...BAT.autel(),...flam(1.3,.6)],

 // ---- lieux de l'île
 colonne:()=>[[bx(1.66,.2,1.66,.04),MARB2,0,.1,0],[tour([[.76,0],[.78,.05],[.74,.1],[.68,.12],[.68,.16],[.72,.2],[.66,.26],[.6,.27],[0,.27]],28),MARB,0,.18,0],[fut(.47,.58,5),MARB,0,2.88,0],[tor(.485,.03,PI*2,28),MARB2,0,5.26,0,PI/2],...chap(5.42)],
 linteau:()=>[[bx(7.9,.42,1.02,.04),MARB,0,.21,0],[bx(7.94,.09,1.14,.02),MARB2,0,.46,0],[bx(7.9,.5,.94,.02),MARB2,0,.75,0],...[-1,1].flatMap(z=>Array.from({length:9},(_,i)=>i-4).flatMap(i=>[-1,0,1].map(j=>[bx(.13,.48,.05,.02),i%2?MARB:'#c98a6a',i*.88+j*.155,.75,z*.485]))),[bx(8.1,.14,1.4,.04),MARB,0,1.07,0],[bx(8.2,.1,1.56,.03),MARB2,0,1.18,0]],
 ruine:()=>[[bx(1.66,.2,1.66,.04),MARB2,0,.1,0],[tour([[.76,0],[.78,.05],[.74,.1],[.68,.12],[.68,.16],[.72,.2],[.66,.26],[.6,.27],[0,.27]],28),MARB,0,.18,0],[fut(.54,.58,1.9),MARB,0,1.33,0],[lump(.52,.34,2),MARB3,.05,2.22,0,.2,0,.3,1,.45,1],[fut(.5,.53,.8),MARB2,1.35,.36,.9,1.4,.4,.2],[lump(.34,.4,2),MARB3,-1.15,.14,.7],[lump(.22,.4,1,5),MARB2,-.95,.1,1.2],[lump(.18,.4,1,7),MARB3,.5,.08,1.35],[bx(.7,.22,.5,.05),MARB3,-1.2,.1,-.8,.12,.6,.1]],
 couche:()=>[[fut(.53,.57,1.6),MARB2,0,.46,-1.05,PI/2,0,.1],[fut(.5,.53,1.35),MARB,.12,.44,.62,PI/2,0,.02],[fut(.48,.5,.9),MARB2,.42,.4,2.02,PI/2-.06,0,-.35],[bx(1.5,.3,1.5,.05),MARB3,-1.15,.35,1.9,.5,.3,.25],[lump(.32,.38,2),MARB3,1.05,.12,1.3],[lump(.24,.38,1),MARB2,-.8,.1,-2.1],[lump(.17,.38,1,6),MARB3,.95,.08,-.6]],
 dalle:()=>{const a=[[cyl(13.5,13.8,.36,64),MARB3,0,-.16,0],[cyl(13.1,13.2,.3,64),MARB2,0,.02,0]];
  // dallage en couronnes, joints creux, méandre de bronze
  const cour=(r0,r1,n,h,c,dec=0)=>{for(let i=0;i<n;i++){const g=[],A=(i+dec)/n*PI*2,B=(i+1+dec)/n*PI*2-.03/r1,m=Math.max(1,Math.round((r1*(B-A))/1.1)),P=(r,w,y)=>[cos(w)*r,y,sin(w)*r],q=(p1,p2,p3,p4)=>g.push(...p1,...p2,...p3,...p1,...p3,...p4);for(let j=0;j<m;j++){const u=A+(B-A)*j/m,v=A+(B-A)*(j+1)/m;q(P(r0,u,h),P(r0,v,h),P(r1,v,h),P(r1,u,h));q(P(r1,u,h),P(r1,v,h),P(r1,v,h-.06),P(r1,u,h-.06))}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(g,3));a.push([G,c[(i*7+(i>>2)*3)%c.length]])}};
  cour(11.1,12.95,44,.215,[MARB,MARB2,'#e9e0cf']);cour(9.2,11.06,36,.215,[MARB2,MARB,MARB3],.5);cour(8.62,9.16,72,.218,['#c98a6a','#e2d8c3']);cour(6.6,8.58,28,.22,[MARB,'#e9e0cf',MARB2]);cour(4.6,6.56,20,.22,[MARB2,MARB,'#eae1cf'],.5);cour(3.34,4.56,16,.22,[MARB,MARB3]);cour(3.02,3.3,48,.225,['#c9ab6a','#b8612f']);cour(1.5,2.98,12,.22,['#e9e0cf',MARB2]);a.push([cyl(1.46,1.46,.05,40),'#c9ab6a',0,.2,0],[tor(.95,.05,PI*2,32),BRZ,0,.225,0,PI/2,0,0,1,1,.4],...Array.from({length:12},(_,i)=>[cone(.12,.44,4),BRZ,cos(i*.5236)*1.18,.225,sin(i*.5236)*1.18,PI/2,0,-i*.5236+PI/2,1,1,.25]));return a},
 socle:()=>[[cyl(1.75,1.85,.22,32),MARB3,0,.1,0],[cyl(1.45,1.5,.22,32),MARB2,0,.3,0],[bx(1.64,.12,1.16,.03),MARB,0,.46,0],[bx(1.5,.66,1,.02),MARB2,0,.84,0],[bx(1.7,.09,1.2,.03),MARB,0,1.2,0],[bx(1.9,.12,1.4,.04),MARB,0,1.32,0],...[-1,1].flatMap(z=>[-.5,0,.5].flatMap(x=>[[tor(.17,.03,PI*2,18),BRZ,x,.84,z*.505],[ico(.07,1),BRZ,x,.84,z*.51]])),...[-.6,0,.6].map(x=>[tour([[0,0],[.13,0],[.15,.04],[.09,.06],[.1,.1],[.075,.08],[0,.05]],14),BRZ,x,1.38,0])],
 pique:()=>{const w=y=>Math.max(0,Math.min(.8,(2.85-y)/1.3));return[...[0,1,2,3].map(i=>[lump(.15,.3,1,i+2),PIER,cos(i*1.57)*.17,.05,sin(i*1.57)*.17]),[cyl(.045,.065,3.2,8),BOIS,0,1.55,0],[cone(.06,.3,6),FER,0,3.28,0],[cyl(.025,.025,1.05,6),BOIS3,.44,2.88,0,0,0,PI/2],[nappe((u,v)=>{const d=v>.7?(v-.7)*.9*Math.abs(sin(u*PI*3)):0;return[u*.95,2.86-v*1.25+d,.02]},14,10),'#7a2f2a',0,0,0,0,0,0,1,1,1,w],...[-1,1].map(s=>[nappe((u,v)=>[.48+s*(-.22+u*.44),2.06+u*.44+(v-.5)*.09,.045],8,1,.066),'#f2efe6',0,0,0,0,0,0,1,1,1,w]),...lien(0,2.88,0,.06)]},
 barque:()=>{const a=[],W=z=>1.05*Math.sqrt(Math.max(.015,1-Math.pow(Math.abs(z)/2.75,2.4))),S=z=>.5*Math.pow(Math.abs(z)/2.75,2.6),c=['#8a5e36',BOIS,'#75502e'];
  for(const s of[-1,1])for(let r=0;r<5;r++){const q0=r/5,q1=(r+1.12)/5,R=(q,z)=>{const e=Math.min(1,q),w=W(z);return[s*w*Math.sin(.25+e*1.32),.08+e*.86+S(z)*(.35+.65*e),z]};a.push([nappe((u,v)=>{const z=(s>0?1-u:u)*5.5-2.75;const A=R(q0,z),B=R(q1,z);const o=s*.016*(1-v);return[A[0]+(B[0]-A[0])*v+o,A[1]+(B[1]-A[1])*v,z]},14,1,.03),c[(r+(s>0))%3]])}
  for(const s of[-1,1])a.push([nappe((u,v)=>{const z=(s>0?1-u:u)*5.5-2.75,w=W(z);return[s*(w*1.0+.04-v*.13),.985+S(z),z]},14,1,.05),'#7a2f2a']);
  a.push([bx(.12,.14,5.1),VIEUX,0,.07,0],[bx(.13,1.5,.16),VIEUX,0,.95,2.78,.32],[bx(.13,1.25,.16),VIEUX,0,.85,-2.78,-.3],[tor(.17,.05,PI*1.5,12),VIEUX,0,1.7,2.86,0,PI/2],...[-1.7,-.5,.8,1.8].map(z=>[bx(W(z)*1.9,.07,.3),BOIS3,0,.68+S(z),z]),[bx(1.1,.05,3.6),VIEUX,0,.3,0],[cyl(.055,.075,4,10),BOIS,0,2.2,.15],[cyl(.04,.04,2.9,8),BOIS3,0,3.75,.2,0,0,PI/2],[nappe((u,v)=>[(u-.5)*2.6*(1-.06*sin(v*PI)),3.72-v*2,.26+.42*sin(v*PI*.92)*(1-.55*(u*2-1)**2)],12,10),'#7a2f2a'],...[.2,.5,.8].map(u=>[nappe((q,v)=>[(u+(v-.5)*.07-.5)*2.6*(1-.06*sin(q*PI)),3.72-q*2,.275+.42*sin(q*PI*.92)*(1-.55*(u*2-1)**2)],10,1,.03),TOILE]));
  for(const s of[-1,1])for(const z of[-1.2,.1,1.3])a.push([cyl(.022,.026,2.5,6),BOISC,s*(W(z)+.55),.75,z,0,.25*s,s*1.12],[bx(.16,.5,.03,.01),BOISC,s*(W(z)+1.72),.2,z-.35,0,.25*s,s*1.12]);
  for(const s of[-1,1])for(const z of[-1,0,1])a.push([cyl(.27,.27,.05,18),z?'#4a4038':'#7a2f2a',s*(W(z*1.1)+.07),1.02,z*1.1+.35,0,0,PI/2],[ico(.07,1),BRZ,s*(W(z*1.1)+.11),1.02,z*1.1+.35]);return a}
};

// ---- toits : les cases voisines forment une seule toiture de tuiles à quatre pentes.
// vides : cases sans toit autour de celle-ci, [di,dj]. Hauteur = pente x distance au bord le plus proche.
export const PENTE=.56,POSE=.13;
export function hauteur(vides,x,z){let d=9;for(const [i,j]of vides)d=Math.min(d,Math.max(Math.abs(x-i*3)-1.5,Math.abs(z-j*3)-1.5));return Math.max(0,d)*PENTE}
export function toitGeo(vides,merge,nu){const TUILE=nu?nu.t:'#c2683f',TUILE2=nu?nu.f:'#a9552f';
 const est=new Set(vides.map(v=>v.join())),vide=(i,j)=>est.has(i+','+j),h=(x,z)=>hauteur(vides,x,z),P=[],K=[],M=[],c=new T.Color(TUILE),cb=new T.Color(BOIS3),D=.36,R=v=>Math.round(v*1000)/1000;
 // un triangle de couverture : tuiles dessus, voliges dessous
 const tri=(a,b,d)=>{let n=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),0,0];const ny=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);if(ny<0)[b,d]=[d,b];n=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])];const ax=Math.abs(n[0])>Math.abs(n[2]);
  for(const q of[a,b,d]){P.push(q[0],q[1]+POSE,q[2]);const j=.93+.07*sin(q[0]*2.1+q[2]*1.7);K.push(c.r*j,c.g*j,c.b*j);M.push((ax?q[2]:q[0])*ECH[MT.tuile],-q[1]/PENTE*1.14*ECH[MT.tuile],MT.tuile)}
  for(const q of[a,d,b]){P.push(q[0],q[1]+POSE-.125,q[2]);K.push(cb.r,cb.g,cb.b);M.push((ax?q[1]/PENTE:q[0])*1.1,(ax?q[2]:q[2])*1.1,MT.bois)}};
 const N=6,s=3/N,at=(i,j)=>{const x=-1.5+i*s,z=-1.5+j*s;return[x,h(x,z),z]};
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),E=at(i,j+1),m=h(-1.5+(i+.5)*s,-1.5+(j+.5)*s);if(Math.abs((A[1]+C[1])/2-m)<=Math.abs((B[1]+E[1])/2-m)){tri(A,B,C);tri(A,C,E)}else{tri(A,B,E);tri(B,C,E)}}
 const extra=[],bout=(x,z,ry)=>extra.push([cyl(.072,.076,.16,8),TUILE2,x,-D*PENTE+POSE+.012,z,PI/2-.5,ry,0]);
 // avancées
 for(const [i,j]of[[1,0],[-1,0],[0,1],[0,-1]])if(vide(i,j)){const E=(t,e)=>i?[i*(1.5+e),-e*PENTE,t]:[t,-e*PENTE,j*(1.5+e)];tri(E(-1.5,0),E(1.5,0),E(1.5,D));tri(E(-1.5,0),E(1.5,D),E(-1.5,D));for(let t=-1.375;t<1.5;t+=.25){const q=E(t,D);extra.push([cyl(.07,.075,.14,8),TUILE2,q[0],q[1]+POSE+.012,q[2],i?0:j*(PI/2+.5),0,i?-i*(PI/2+.5):0])}
   const q=E(0,D-.03);extra.push([bx(i?.05:3,.13,i?3:.05,.01),BOIS,q[0],q[1]+POSE-.075,q[2]])}
 for(const i of[-1,1])for(const j of[-1,1])if(vide(i,0)&&vide(0,j)){const a=[i*1.5,0,j*1.5],b=[i*(1.5+D),-D*PENTE,j*1.5],d=[i*(1.5+D),-D*PENTE,j*(1.5+D)],e=[i*1.5,-D*PENTE,j*(1.5+D)];tri(a,b,d);tri(a,d,e);extra.push([bx(.05,.13,D,.01),BOIS,i*(1.5+D-.03),-D*PENTE+POSE-.06,j*(1.5+D/2)],[bx(D,.13,.05,.01),BOIS,i*(1.5+D/2),-D*PENTE+POSE-.06,j*(1.5+D-.03)])}
 // faîtages et arêtiers : tuiles rondes
 const faite=(a,b)=>{const d=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),n=Math.max(1,Math.round(l/.36)),q=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));for(let k=0;k<n;k++){const t=(k+.5)/n;extra.push([cyl(.095,.115,l/n*1.12,8),k%2?TUILE2:TUILE,a[0]+d.x*t,a[1]+d.y*t+POSE+.028,a[2]+d.z*t,q.x,q.y,q.z])}};
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),E=at(i,j+1),m=h(-1.5+(i+.5)*s,-1.5+(j+.5)*s);if(m-(B[1]+E[1])/2>.02&&Math.abs((A[1]+C[1])/2-m)<.01)A[1]<C[1]?faite(C,A):faite(A,C);if(m-(A[1]+C[1])/2>.02&&Math.abs((B[1]+E[1])/2-m)<.01)B[1]<E[1]?faite(E,B):faite(B,E)}
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const A=at(i,j),k=.02,x=A[0],z=A[2];if(i<N&&(j<N||vide(0,1)===false&&false)){const B=at(i+1,j),y=(A[1]+B[1])/2,mx=x+s/2;if(Math.abs(A[1]-B[1])<.01&&y-h(mx,z-.1)>k&&y-h(mx,z+.1)>k)faite(A,B)}if(j<N&&i<N){const B=at(i,j+1),y=(A[1]+B[1])/2,mz=z+s/2;if(Math.abs(A[1]-B[1])<.01&&y-h(x-.1,mz)>k&&y-h(x+.1,mz)>k)faite(A,B)}}
 // coin sortant : l'arêtier descend jusqu'au bord
 for(const i of[-1,1])for(const j of[-1,1])if(vide(i,0)&&vide(0,j))faite([i*1.5,0,j*1.5],[i*(1.5+D),-D*PENTE,j*(1.5+D)]);
 // entrait
 extra.push([bx(3,.16,.15),BOIS,0,-.02,0]);
 const e=merge(extra),n=P.length/3,Nn=new Float32Array(P.length),a=new V3(),b=new V3(),o=new V3();for(let i=0;i<n;i+=3){const k=i*3;o.fromArray(P,k);a.fromArray(P,k+3).sub(o);b.fromArray(P,k+6).sub(o);a.cross(b).normalize();for(let q=0;q<3;q++)a.toArray(Nn,k+q*3)}
 const G=new T.BufferGeometry(),J=(x,y)=>{const r=new Float32Array(x.length+y.length);r.set(x);r.set(y,x.length);return new T.BufferAttribute(r,3)};G.setAttribute('position',J(P,e.attributes.position.array));G.setAttribute('normal',J(Nn,e.attributes.normal.array));G.setAttribute('color',J(K,e.attributes.color.array));G.setAttribute('mt',J(M,e.attributes.mt.array));return G}
export const SEUL=[];for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)if(i||j)SEUL.push([i,j]);

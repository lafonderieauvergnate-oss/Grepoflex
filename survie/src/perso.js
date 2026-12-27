// Personnages détaillés : un corps à squelette qui suit les articulations simples de models.js.
// Chaque os reçoit une rotation en repère du modèle ; les coudes et les genoux sont déduits du mouvement.
import * as T from '../lib/three.module.js';
import {PERSO} from '../assets/liste.js';
import {forme,peau,ombreLegere} from './tasse.js';
const kit={},V=T.Vector3,Qt=T.Quaternion,X=new V(1,0,0),Y_=new V(0,1,0),Z=new V(0,0,1);
// rôle de chaque os selon son nom (deux fournisseurs, deux façons de nommer)
const RO=[[/^(hips?|pelvis|root)$/i,'hip'],[/^(spine02|waist)$/i,'s1'],[/^(spine01|spine)$/i,'s2'],[/head/i,'head'],[/neck/i,'neck'],[/^(left|l_?)(shoulder|clavicle)$/i,'cL'],[/^(right|r_?)(shoulder|clavicle)$/i,'cR'],[/^(left|l_?)(arm|upperarm)$/i,'aL'],[/^(right|r_?)(arm|upperarm)$/i,'aR'],[/^(left|l_?)forearm$/i,'fL'],[/^(right|r_?)forearm$/i,'fR'],[/^(left|l_?)hand/i,'fL'],[/^(right|r_?)hand/i,'fR'],
 [/^(left|l_?)(upleg|thigh)$/i,'lL'],[/^(right|r_?)(upleg|thigh)$/i,'lR'],[/^(left|l_?)(leg|calf)$/i,'kL'],[/^(right|r_?)(leg|calf)$/i,'kR'],[/^(left|l_?)(foot|toe)/i,'pL'],[/^(right|r_?)(foot|toe)/i,'pR']];
// forme légère : mêmes sommets, moins de triangles, pour ceux qui sont loin
export const allege=(g,i)=>{if(!i)return g;const l=new T.BufferGeometry();for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(new T.BufferAttribute(i,1));return l};
// une tenue : mêmes sommets et même image, dont on recolore le tissu bleu, les étoffes claires et le bronze (rien à télécharger de plus)
function teint(m,r,k){const c=(n,d)=>({value:new T.Color(r[n]||d)}),U={cT:c('tissu','#2f8f9d'),cB:c('blanc','#ffffff'),cM:c('metal','#ffffff')},on=n=>r[n]?'1.':'0.';m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec3 cT,cB,cM;\nvoid main() {').replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 a=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.4545));float l=dot(a,vec3(.3,.55,.15)),mx=max(a.r,max(a.g,a.b))+.001,mn=min(a.r,min(a.g,a.b));
 float bl=smoothstep(.02,.12,a.b-a.r),bn=smoothstep(.3,.17,(mx-mn)/mx)*smoothstep(.5,.66,l)*(1.-bl),me=smoothstep(.70,.77,a.g/(a.r+.001))*smoothstep(.74,.6,a.b/(a.r+.001))*(1.-bl)*step(.16,l);
 float g=1.;if(${on('poil')}>.5){vec2 q=vMapUv*150.;g=.72+.5*fract(sin(dot(floor(q*vec2(1.6,.55)),vec2(12.98,78.2)))*43758.5);}
 vec3 L=vec3(pow(l,1.6));if(${on('tissu')}>.5)diffuseColor.rgb=mix(diffuseColor.rgb,cT*L*3.6*g,bl);if(${on('blanc')}>.5)diffuseColor.rgb=mix(diffuseColor.rgb,cB*L*1.5,bn);
 float e=1.;if(${on('ecaille')}>.5){vec2 q=vMapUv*vec2(62.,74.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,1.);e=mix(.5,1.35,smoothstep(1.05,.35,length(f*vec2(1.5,1.))));}
 if(${on('metal')}>.5)diffuseColor.rgb=mix(diffuseColor.rgb,cM*L*2.9*e,me);}`)};m.customProgramCacheKey=()=>'tenue'+k}
export async function chargePersos(){
 await Promise.all(Object.entries(PERSO).map(async([k,o])=>{try{
  const src=o.m||k;kit['_'+src]=kit['_'+src]||import(`../assets/m_${src}.js`).then(async m=>{const d=m.default,{g,l}=await forme(d),gl=allege(g,l);
   // les os sont rangés parent d'abord pour le calcul
   const bs=d.bones.map(b=>({n:b[0],p:b[1],v:new V(b[2],b[3],b[4]),r:(RO.find(x=>x[0].test(b[0]))||[0,null])[1]})),or=[],vu=new Set();while(or.length<bs.length)bs.forEach((b,i)=>{if(!vu.has(i)&&(b.p<0||vu.has(b.p))){vu.add(i);or.push(i);if(!b.r)b.r=b.p<0?'hip':bs[b.p].r=='s2'||bs[b.p].r=='body'?'body':bs[b.p].r}});
   return {g,gl,bs,or,h:d.h,gr:d.grip}});
  const [K,t]=await Promise.all([kit['_'+src],peau('./assets/'+(o.t||`m_${src}.webp`),src.startsWith('joueur')||k.startsWith('joueur'))]);
  const mat=new T.MeshLambertMaterial({map:t,color:o.c||'#fff'});if(o.r)teint(mat,o.r,k);
  kit[k]={...K,mat,ht:o.ht||1.86,col:o.col};
 }catch(e){console.warn('modèle absent, version simple gardée :',k,e)}}));
}
export const aPerso=k=>!!kit[k];

// ---- animation : tout est calculé ici, en angles d'articulations, puis lissé
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const kf=(t,...c)=>{for(let i=1;i<c.length;i++)if(t<=c[i][0]){const a=c[i-1],b=c[i],u=lim((t-a[0])/(b[0]-a[0]));return mix(a[1],b[1],u*u*(3-2*u))}return c[c.length-1][1]};
const eu=new T.Euler(),qe=new Qt(),q=new Qt(),q2=new Qt(),v=new V(),w3=new V(),ID=new Qt(),EU=(x,y=0,z=0,o='YXZ')=>qe.setFromEuler(eu.set(x,y,z,o));
const OS=['hip','chest','head','aL','aR','fL','fR','lL','lR'];
function anime(R,dt,v0,at,dn,air,shot){
 const P=R.P,nu=!P.ok,hit=at>=0&&!dn,W=R.w,fr=W=='fronde'||W=='bolas',arc=W=='arc'||shot&&!fr,pique=W=='lance'||W=='lanceb'||!W;
 P.t+=dt;P.v=nu?v0:mix(P.v,v0,1-Math.exp(-dt*9));const a=lim(P.v/4.5),r=lim((P.v-3)/4.6),im=1-lim(P.v/.8);
 P.f+=dt*(P.v>.05?3.6+P.v*1.1:0);const f=P.f,s=Math.sin(f),t=P.t,br=Math.sin(t*1.7);
 const set=(n,x,y,z,k)=>{const tq=EU(x,y,z);nu?P[n].copy(tq):P[n].slerp(tq,1-Math.exp(-dt*k))},num=(n,x,k)=>{P[n]=nu?x:mix(P[n],x,1-Math.exp(-dt*k))};
 // buste, bassin, tête
 let hx=.03*a+.08*r,hy=-.13*a*s,hz=.05*a*Math.cos(f)+im*.03*Math.sin(t*.6),cx=.05*a+.2*r+br*.012*im,cy=.17*a*s,cz=-im*.02*Math.sin(t*.6),tx=br*.01+.04*r,ty=im*.22*Math.sin(t*.37)*Math.max(0,Math.sin(t*.13));
 // bras : balancés à l'opposé des jambes
 const sw=(.38+.3*r)*a;let L=[sw*s+.04*im,0,.02+.1*r],D=[-sw*s+.04*im,0,-.02-.1*r],eL=.22+a*.45+r*.75-a*.2*s,eR=.22+a*.45+r*.75+a*.2*s;
 if(W&&W!='arc'){D[0]=D[0]*.6-.1;eR=Math.max(eR,W=='lance'||W=='lanceb'?.95:.6)}
 if(R.sh){L=[-.45+sw*s*.3,0,.2];eL=1.25}
 let kb=22,fente=0;
 if(hit){kb=34;
  if(arc){const d=kf(at,[0,0],[.34,1],[.41,1],[.47,.75],[1,0]);cy=.75;hy=.4;ty=0;cx=0;P.tir=d;P.cor=at<.42?d:0;kb=20;fente=.5}
  else if(pique){D=[kf(at,[0,-.1],[.27,.55],[.41,-1.45],[.55,-1.4],[1,-.1]),0,-.12];eR=kf(at,[0,.9],[.27,1.9],[.41,.08],[.55,.12],[1,.9]);cy=kf(at,[0,0],[.27,-.5],[.42,.5],[.58,.45],[1,0]);cx=kf(at,[0,0],[.27,-.04],[.42,.2],[1,0]);fente=kf(at,[0,0],[.25,.2],[.42,1],[.6,.9],[1,0])}
  else{D=[kf(at,[0,-.2],[.27,-2.75],[.43,-.75],[.56,-.35],[1,-.15]),0,kf(at,[0,-.05],[.27,-.4],[.45,.3],[.6,.35],[1,0])];eR=kf(at,[0,.6],[.27,1.55],[.41,.1],[.56,.2],[1,.6]);cy=kf(at,[0,0],[.27,-.5],[.44,.42],[.58,.42],[1,0]);cx=kf(at,[0,0],[.27,-.12],[.44,.3],[.58,.28],[1,0]);fente=kf(at,[0,0],[.25,.15],[.44,.9],[.6,.8],[1,0])}
  if(!R.sh&&!arc){L=[mix(-.2,.35,fente),0,.25];eL=1.1}
  hy=cy*.45;tx=.05}
 // jambes : appui, poussée, retour genou plié
 const leg=(o,sg)=>{const S=Math.sin(f+o),C=Math.cos(f+o),pas=lim(.5-C*1.6);let th=-(.08*r+(.42+.26*r)*a*S),kn=.07+a*(.12+(.75+.75*r)*Math.pow(Math.max(0,Math.cos(f+o+.35)),1.4)),ft=(1-pas)*(th+kn)*.75+a*(.35+.35*r)*Math.pow(Math.max(0,Math.cos(f+o+1.95)),2)-.22*a*Math.max(0,S)*(1-r*.5),z=sg*(-.035-.06*a);
  if(im>0){th+=im*(sg>0?-.07:.09);kn+=im*(sg>0?.07:.02);z+=im*sg*.01}
  const fe=fente*(1-lim(a*2));if(fe>0){th=mix(th,sg>0?-.55:.42,fe);kn=mix(kn,sg>0?.5:.12,fe);ft=mix(ft,sg>0?0:.3,fe)}return[th,kn,ft,z]};
 let l=leg(0,1),d=leg(Math.PI,-1),mode='sol';
 if(R.saut){l=[-.75,1.05,.35,-.03];d=[-.05,.75,.6,.03];mode='air';if(!hit){L=[-.5,0,.55];D=[-.35,0,-.55];eL=eR=.8}}
 if(R.nage){const n=t*3.4*(.45+.55*lim(P.v/2)),u=Math.sin(n);l=[.12+.35*Math.sin(n*2),.3+.2*Math.cos(n*2),1,-.05];d=[.12-.35*Math.sin(n*2),.3-.2*Math.cos(n*2),1,.05];mode='air';L=[-1.75-.9*u,0,.5+.5*Math.cos(n)];D=[-1.75-.9*u,0,-.5-.5*Math.cos(n)];eL=eR=.45+.4*Math.max(0,-u);cx=-.1;tx=-.75;hx=hy=hz=cy=cz=0}
 if(R.monte){l=[-1.25,1.35,.05,.55];d=[-1.25,1.35,.05,-.55];mode='air';if(!hit){L=[-.75,0,-.12];D=[W?-.35:-.75,0,.12];eL=.75;eR=W?.9:.75}cx=.1;hx=hy=hz=0}
 if(R.assis){l=[-1.5,1.5,.05,.1];d=[-1.5,1.5,.05,-.1];mode='air';const q=Math.pow(Math.max(0,Math.sin(t*1.3)),3);L=[-.75,0,-.1];eL=.9;D=[-.62-.5*q,0,.12+.12*q];eR=.95+1.05*q;cx=.1-.03*q;tx=.12*(1-q);ty=.35*Math.sin(t*.5)*(1-q);hx=hy=hz=cy=0}
 if(R.roul){l=d=[-1.9,2.1,.3,0];mode='bas';L=[-1.3,0,.1];D=[-1.3,0,-.1];eL=eR=1.7;cx=.75;tx=1.1;hx=hy=hz=cy=cz=0}
 else if(dn){l=[-.12,.2,.35,.16];d=[-.45,.8,.3,-.1];mode='bas';L=[.05,0,.85];D=[-.2,0,-.65];eL=.35;eR=.7;cx=cy=cz=hx=hy=hz=0;tx=-.05;ty=.5;if(R.dodo){l=[-.04,.1,.3,.05];d=[-.16,.32,.3,-.05];L=[.02,0,.2];D=[.02,0,-.16];eL=.12;eR=.18;cx=.02*Math.sin(t*1.1);tx=.12;ty=.3}}
 P.mode=mode;const kj=R.roul?30:mode=='sol'?34:12,kq=dn&&!R.roul?8:kb;
 set('hip',hx,hy,hz,18);set('chest',cx,cy,cz,hit?30:16);set('head',tx,ty,0,10);
 set('aL',...L,kq);set('aR',...D,kq);set('fL',-eL,0,0,kq);set('fR',-eR,0,0,kq);set('lL',l[0],-.03,l[3],kj);set('lR',d[0],.03,d[3],kj);num('kL',l[1],kj);num('kR',d[1],kj);num('pL',l[2],kj);num('pR',d[2],kj);
 num('lev',pique&&W&&hit?kf(at,[0,0],[.2,1],[.62,1],[1,0]):0,30);num('sol',dn&&!R.roul?1:0,6);num('ec',W&&!pique&&!arc&&!fr&&!hit&&!dn&&mode=='sol'?1:0,hit?30:8);P.arc=arc&&hit;if(!P.arc)P.cor=0;P.ok=1;
}
// arc : la corde suit la main qui tire, une flèche encochée attend le tir
const CO=new T.MeshLambertMaterial({color:'#eee6d2'}),FL=new T.MeshLambertMaterial({color:'#a87a4a'}),PT=new T.MeshLambertMaterial({color:'#6e6962'}),PL=new T.MeshLambertMaterial({color:'#f4efe2',side:T.DoubleSide}),cg=new T.CylinderGeometry(.007,.007,1,5),UPV=new V(0,1,0),c1=new V(),c2=new V(),c3=new V(),qc=new Qt();
function corde(R,m){const g=new T.Group(),h=new T.Mesh(cg,CO),b=new T.Mesh(cg,CO),f=new T.Group(),t=new T.Mesh(new T.CylinderGeometry(.009,.009,.8,6),FL),p=new T.Mesh(new T.ConeGeometry(.024,.09,6),PT);t.position.y=.4;p.position.y=.84;f.add(t,p);for(let i=0;i<3;i++){const e=new T.Mesh(new T.PlaneGeometry(.04,.13),PL);e.position.set(Math.cos(i*2.09)*.02,.12,Math.sin(i*2.09)*.02);e.rotation.y=-i*2.09;f.add(e)}g.add(h,b,f);m.add(g);R.cd={m,h,b,f}}
function tend(o,a,b){c3.subVectors(b,a);const l=c3.length();o.scale.y=l;o.position.copy(a).addScaledVector(c3,.5);o.quaternion.setFromUnitVectors(UPV,c3.multiplyScalar(1/l))}
// le col de fourrure du manteau : des mèches autour des épaules
function col(){const g=new T.Group(),m=[new T.MeshLambertMaterial({color:'#8a6a4c',flatShading:true}),new T.MeshLambertMaterial({color:'#d3c4a8',flatShading:true})],c=new T.ConeGeometry(.055,.17,5);for(let j=0;j<2;j++)for(let i=0;i<18;i++){const a=i/18*6.283+j*.17,q=new T.Mesh(c,m[j]),r=j?.15:.2;q.position.set(Math.cos(a)*r*1.12,j?-.015:-.075,Math.sin(a)*r*.92-.015);q.rotation.set(0,-a,0);q.rotateZ(-2.35+(j?.25:0));q.castShadow=!j;g.add(q)}return g}
export function habille(R,k){
 const K=kit[k];if(!K)return R;
 for(const n of['body','head','aL','aR','lL','lR'])for(const c of[...R[n].children])if(c.isMesh)R[n].remove(c);
 const m=new T.SkinnedMesh(K.g,K.mat),B=K.bs.map(()=>new T.Bone());ombreLegere(m,K.gl);B.forEach(b=>m.add(b));
 m.bind(new T.Skeleton(B,K.bs.map(b=>new T.Matrix4().makeTranslation(-b.v.x,-b.v.y,-b.v.z))),new T.Matrix4());
 const sc=K.ht/K.h;m.scale.setScalar(sc);m.castShadow=true;m.boundingSphere=new T.Sphere(new V(0,K.h*.5,0),K.h*1.1);R.g.add(m);
 const gr=()=>{const o=new T.Group();R.g.add(o);return o};R.gR=gr();R.gL=gr();R.gR.add(R.hand);R.hand.position.set(0,0,0);
 for(const c of[...R.aL.children]){R.gL.add(c);c.position.set(.02,.04,.1);c.rotation.y=.25;R.sh=1}
 const no=x=>K.bs.findIndex(b=>x.test(b.n)),hR=no(/^(right|r_?)hand$/i),hL=no(/^(left|l_?)hand$/i),hip=K.bs.findIndex(b=>b.r=='hip');
 const D={};for(const r of['hip','s1','s2','body','neck','head','cL','cR','aL','aR','fL','fR','gL','gR','lL','lR','kL','kR','pL','pR'])D[r]=new Qt();
 const AL=new Qt().setFromAxisAngle(Z,-1.42),AR=new Qt().setFromAxisAngle(Z,1.42),J={L:AL,R:AR};
 const P=R.P={t:Math.random()*30,f:Math.random()*6,v:0,kL:0,kR:0,pL:0,pR:0,lev:0,sol:0,mode:'sol'};for(const n of OS)P[n]=new Qt();
 const cote=['L','R'].map(c=>{const g=n=>K.bs[K.bs.findIndex(b=>b.r==n+c)].v;return{c,h:new V().subVectors(g('l'),K.bs[hip].v),g:new V().subVectors(g('k'),g('l')),a:new V().subVectors(K.bs[no(c=='L'?/^(left|l_?)foot$/i:/^(right|r_?)foot$/i)].v,g('k')),y:K.bs[no(c=='L'?/^(left|l_?)foot$/i:/^(right|r_?)foot$/i)].v.y}});
 const cou=K.bs.findIndex(b=>b.r=='neck');if(K.col&&cou>=0){R.gC=gr();R.gC.add(col())}
 const sync=()=>{
  if(!P.ok)return;const qr=R.root.quaternion;
  D.hip.copy(qr).multiply(P.hip);D.body.copy(qr).multiply(P.chest);D.s1.slerpQuaternions(D.hip,D.body,.35);D.s2.slerpQuaternions(D.hip,D.body,.7);D.head.copy(qr).multiply(P.head);D.neck.slerpQuaternions(D.body,D.head,.5);
  for(const c of['L','R']){const A=D['a'+c],F=D['f'+c],G=D['g'+c],j=J[c];q.copy(P['a'+c]);q2.copy(P['f'+c]);
   if(P.arc){if(c=='R'){q.copy(P.chest).invert().multiply(EU(-1.52));q2.copy(ID)}else{const d=P.tir;q.copy(P.chest).invert().multiply(EU(-1.4,0,-.2)).slerp(EU(-.25,0,1.4,'ZXY'),d);q2.setFromAxisAngle(X,-mix(.35,2.35,d))}}
   A.copy(D.body).multiply(q);G.copy(A).multiply(q2);F.copy(G).multiply(j);A.multiply(j);D['c'+c].copy(ID).slerp(q.multiply(j),.14).premultiply(D.body)}
  // le bassin descend jusqu'à ce que le pied le plus bas touche le sol
  let bas=0;for(const o of cote){const c=o.c,l=D['l'+c].copy(P.hip).multiply(P['l'+c]),k=D['k'+c].copy(l).multiply(q.setFromAxisAngle(X,P['k'+c])),ft=P['p'+c];
   const y=v.copy(o.h).applyQuaternion(P.hip).y+w3.copy(o.g).applyQuaternion(l).y+v.copy(o.a).applyQuaternion(k).y,S=Math.sin(ft),C=Math.cos(ft)*o.y;bas=Math.min(bas,y-C-Math.max(S*.15,-S*.06));
   l.premultiply(qr);k.premultiply(qr);D['p'+c].copy(qr).multiply(q.setFromAxisAngle(X,ft))}
  const hy=K.bs[hip].v.y,y=P.mode=='sol'?-bas:P.mode=='bas'?R.root.position.y/sc+(R.roul?-.1:0):R.monte?R.base/sc:hy;P.y=P.y==null||R.monte||P.mode=='bas'?y:mix(P.y,y,.6);
  for(const i of K.or){const b=K.bs[i],o=B[i];o.quaternion.copy(D[b.r]);if(b.p<0)o.position.set(0,P.y,b.v.z);else o.position.copy(v.copy(b.v).sub(K.bs[b.p].v).applyQuaternion(D[K.bs[b.p].r])).add(B[b.p].position)}
  for(const [g,i,G,s,c]of[[R.gR,hR,K.gr[1],1,'R'],[R.gL,hL,K.gr[0],-1,'L']])if(i>=0){g.quaternion.copy(D['g'+c]);g.position.copy(v.set(s*G[0],-G[1],G[2]).applyQuaternion(g.quaternion)).add(B[i].position).multiplyScalar(sc)}
  if(R.gC){R.gC.quaternion.copy(D.body);R.gC.position.copy(B[cou].position).multiplyScalar(sc)}
  // outil court au repos : un peu écarté du corps, bien visible de dos
  if(P.ec>.01)R.gR.quaternion.premultiply(q.setFromAxisAngle(Y_,-.62*P.ec)).premultiply(q.setFromAxisAngle(X,-.12*P.ec));
  if(R.sh)R.gL.quaternion.slerpQuaternions(qr,D.body,.45);if(P.sol>.01)R.gR.quaternion.slerp((R.w=='arc'||R.w=='fronde'||R.w=='bolas'?q.setFromAxisAngle(Y_,1.5):q.setFromAxisAngle(X,-1.6)).premultiply(qr),P.sol);if(P.arc)R.gR.quaternion.copy(qr);else if(P.lev>.01)R.gR.quaternion.slerp(qr,P.lev);
  if(R.w=='arc'){const m=R.hand.children[0];if(m){if(!R.cd||R.cd.m!==m)corde(R,m);const o=R.cd,k=P.cor||0;c1.set(-.2,0,0);
    if(k>.01){c2.copy(R.gL.position).sub(R.gR.position).applyQuaternion(qc.copy(R.gR.quaternion).invert()).applyAxisAngle(UPV,1.57);c2.y=mix(0,c2.y,.35);const l=c2.length();if(l>.78)c2.multiplyScalar(.78/l);if(c2.x>-.2)c2.x=-.2;c1.lerp(c2,k)}
    tend(o.h,c2.set(-.2,.49,0),c1);tend(o.b,c1,c2.set(-.2,-.49,0));o.f.visible=k>.03;if(k>.03){o.f.position.copy(c1);o.f.quaternion.setFromUnitVectors(UPV,c3.copy(c1).multiplyScalar(-1).normalize())}}}
 };
 R.anime=(...a)=>anime(R,...a);
 const up=T.Group.prototype.updateMatrixWorld;R.g.updateMatrixWorld=function(f){if(!this.visible)return;sync();up.call(this,f)};R.leger=v=>{m.geometry=v?K.gl:K.g};
 return R;
}

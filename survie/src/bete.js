// Bêtes détaillées : un vrai corps à squelette (outils/bete.py), des allures calculées ici.
// Les os sont alignés sur le monde au repos : tourner en x fait balancer une patte (positif : vers l'arrière).
import * as T from '../lib/three.module.js';
import {BETE,LIEU} from '../assets/liste.js';
import {allege} from './perso.js';
const kit={},V=T.Vector3,un=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
export async function chargeBetes(){const tl=new T.TextureLoader();
 await Promise.all(Object.entries(BETE).map(async([k,o])=>{try{const [m,t]=await Promise.all([import(`../assets/m_${k}.js`),tl.loadAsync(`./assets/m_${k}.webp`)]),d=m.default,g=new T.BufferGeometry(),p=un(d.p,Int16Array),u=un(d.u,Int16Array),P=new Float32Array(p.length),U=new Float32Array(u.length);
  for(let i=0;i<p.length;i++)P[i]=p[i]/32767*d.m;for(let i=0;i<u.length;i++)U[i]=u[i]/32767*d.um;
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(un(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('skinIndex',new T.BufferAttribute(un(d.j,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(un(d.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(un(d.i,Uint16Array),1));
  t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  kit[k]={g,gl:allege(g,d.l&&un(d.l,Uint16Array)),o,h:d.h,bs:d.bones.map(b=>({n:b[0],p:b[1],v:new V(b[2],b[3],b[4]),e:new V(b[5],b[6],b[7])})),mat:new T.MeshLambertMaterial({map:t}),mats:{}}}catch(e){console.warn('bête absente, version simple gardée :',k,e)}}))}
export const aBete=k=>!!kit[k];
// lieux de l'île : objets fixes, un seul maillage texturé chacun
const pose0={};export async function chargeLieux(){const tl=new T.TextureLoader();
 await Promise.all(Object.entries(LIEU).map(async([k,o])=>{try{const s=o.m||k,[m,t]=await Promise.all([import(`../assets/m_${s}.js`),tl.loadAsync(`./assets/m_${s}.webp`)]),d=m.default,g=new T.BufferGeometry(),p=un(d.p,Int16Array),u=un(d.u,Int16Array),P=new Float32Array(p.length),U=new Float32Array(u.length),c=o.ht/d.t[1]*d.m/32767;
  for(let i=0;i<p.length;i++)P[i]=p[i]*c;for(let i=0;i<u.length;i++)U[i]=u[i]/32767*d.um;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(un(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(un(d.i,Uint16Array),1));
  if(o.pen)g.rotateZ(o.pen);if(o.enf)g.translate(0,-o.enf,0);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;pose0[k]={g,gl:allege(g,d.l&&un(d.l,Uint16Array)),m:new T.MeshLambertMaterial({map:t})}}catch(e){console.warn('lieu absent, version simple gardée :',k,e)}}))}
export const lieu=k=>{const o=pose0[k];if(!o)return null;const m=new T.Mesh(o.g,o.m);m.castShadow=m.receiveShadow=true;m.leger=v=>{m.geometry=v?o.gl:o.g};return m};
const CO=new T.MeshLambertMaterial({color:'#eee6d2'}),FL=new T.MeshLambertMaterial({color:'#a87a4a'}),cg=new T.CylinderGeometry(.007,.007,1,5),UP=new V(0,1,0),c1=new V(),c2=new V(),c3=new V();
const tend=(o,a,b)=>{c3.subVectors(b,a);const l=c3.length();o.scale.y=l;o.position.copy(a).addScaledVector(c3,.5);o.quaternion.setFromUnitVectors(UP,c3.multiplyScalar(1/l))};
// archer à quatre sabots : l'arc dans la main gauche, la droite tire la corde
export function arme(R,arc){const g=new T.Group(),h=new T.Mesh(cg,CO),b=new T.Mesh(cg,CO),f=new T.Mesh(new T.CylinderGeometry(.01,.01,.8,6),FL);f.rotation.z=-1.57;g.add(arc,h,b,f);const o=R.os('mG'),K=R.K;g.scale.setScalar(1.12*K.h/K.o.ht);g.position.set(.05*K.h,-.015*K.h,.01*K.h);o.add(g);
 R.bras=(dt,at,A,S,q,hit)=>{const t=A.t,d=hit?kf(at,[0,0],[.34,1],[.41,1],[.5,.7],[1,0]):0,c=hit&&at<.42?d:0,k=hit?1-Math.exp(-dt*24):1-Math.exp(-dt*7),br=Math.sin(t*1.5)*.02,co=A.c;
  S('cou',.02*Math.sin(t*1.5),-.5*d,0,k);S('tete',0,.5*d+(1-d)*.3*Math.sin(t*.4)*Math.max(0,Math.sin(t*.17)),0,k);
  S('bG',mix(-.35,0,d),mix(0,-1.12,d),mix(-1.22+br,.02,d),k);S('aG',mix(-.35,0,d),mix(-.35,0,d),0,k);
  S('bD',mix(-.1,0,d),mix(0,.25,d),mix(1.22-br,-.05,d),k);S('aD',0,mix(.3,2.25,d),mix(.05,0,d),k);
  g.rotation.x+=(mix(1.35,0,d)-g.rotation.x)*k;c1.set(-.2-.5*c,0,0);tend(h,c2.set(-.2,.49,0),c1);tend(b,c1,c2.set(-.2,-.49,0));f.visible=c>.03;f.position.x=c1.x+.4}}
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
const kf=(t,...c)=>{for(let i=1;i<c.length;i++)if(t<=c[i][0]){const a=c[i-1],b=c[i],u=lim((t-a[0])/(b[0]-a[0]));return mix(a[1],b[1],u*u*(3-2*u))}return c[c.length-1][1]};
export function pelage(R,k){const K=kit[k];if(!K)return R;
 const vide=o=>{for(const c of[...o.children])if(c.isMesh)o.remove(c)};for(const o of[R.body,R.head,R.tail,R.wL,R.wR,...(R.legs||[])])if(o)vide(o);
 const m=new T.SkinnedMesh(K.g,K.mat),B=K.bs.map(()=>new T.Bone()),I={};K.bs.forEach((b,i)=>{I[b.n]=i;(b.p<0?m:B[b.p]).add(B[i]);B[i].position.copy(b.v);if(b.p>=0)B[i].position.sub(K.bs[b.p].v)});
 m.bind(new T.Skeleton(B,K.bs.map(b=>new T.Matrix4().makeTranslation(-b.v.x,-b.v.y,-b.v.z))),new T.Matrix4());
 const sc=K.o.ht/K.h;m.scale.setScalar(sc);m.castShadow=true;m.boundingSphere=new T.Sphere(new V(0,K.h*.5,0),K.h*1.6);
 R.base=R.root.position.y=K.bs[0].v.y*sc;m.position.y=-R.base;R.plat=K.o.plat??.52;R.root.add(m);R.mesh=m;const up=T.Group.prototype.updateMatrixWorld;R.g.updateMatrixWorld=function(f){if(this.visible)up.call(this,f)};R.leger=v=>{m.geometry=v?K.gl:K.g;R.rider?.leger?.(v)};R.K=K;R.os=n=>B[I[n]];
 R.robe=c=>{m.material=c?K.mats[c]||(K.mats[c]=new T.MeshLambertMaterial({map:K.mat.map,color:new T.Color(...c)})):K.mat};
 const A={f:Math.random()*6,t:Math.random()*30,v:0,s:{},c:0,ai:0},y0=K.bs[0].v.y,hc=K.bs[I.AGu].v.y,ec=1/K.o.ht;
 const S=(n,x,y,z,q)=>{const i=I[n];if(i==null)return;const s=A.s[n]||(A.s[n]=[x,y,z]);s[0]+=(x-s[0])*q;s[1]+=(y-s[1])*q;s[2]+=(z-s[2])*q;B[i].rotation.set(s[0],s[1],s[2])};
 R.bete=(dt,v0,at,dn,air)=>{A.t+=dt;A.v=mix(A.v,v0,1-Math.exp(-dt*8));const q=1-Math.exp(-dt*(at>=0?22:12)),v=A.v*ec*1.25,a=lim(v/2.2),r=lim((v-3.4)/2.6),t=A.t,im=1-lim(v/.5);
  A.f+=dt*(A.v>.04?2.6+v*(2.1-r*.75):0);const f=A.f,s=Math.sin(f),hit=at>=0&&!dn,mo=K.o.mord;
  A.c+=((R.dodo||R.couche&&A.v<.15&&!hit&&!air?1:0)-A.c)*(1-Math.exp(-dt*3));const co=A.c;A.ai+=((air?1:0)-A.ai)*(1-Math.exp(-dt*4));const ai=A.ai;
  // attaque : élan en arrière, puis détente vers l'avant (le coup porte à .42)
  const de=hit?kf(at,[0,0],[.24,-.55],[.42,1],[.6,.7],[1,0]):0,cab=hit&&(mo=='griffe')?kf(at,[0,0],[.26,1],[.45,.25],[1,0]):0;
  const tg=r*Math.sin(f+.6)*.12;
  S('bas',tg*.8-cab*.42-ai*.05+(dn?0:0),0,a*(1-r)*.03*s,q);S('poit',-tg*1.5-cab*.1+(mo=='defense'?de*.1:de*.06),a*(1-r)*.05*s,0,q);
  const b0=B[0];b0.position.y=y0+(Math.abs(Math.sin(f+.4))*a*(1-r)*.022+r*Math.sin(f)*.035)*K.h-co*hc*.7*(1-ai)+cab*.1*K.h+Math.sin(t*1.6)*.003*K.h*im;b0.position.z=K.bs[0].v.z+de*.1*K.h;
  // tête et encolure
  const br=Math.max(0,Math.sin(t*.21+A.t*.02)-.55)*(K.o.broute??0)*im*(R.garde||dn||co>.2?0:1),reg=im*(1-co*.5)*.32*Math.sin(t*.43)*Math.max(0,Math.sin(t*.17));
  let nx=.05*a*Math.sin(f*2)-r*.06+br*1.6+Math.sin(t*1.6)*.015,tx=-.03*a*Math.sin(f*2)+br*.7+r*.1;if(R.dodo){nx+=.55*co;tx+=.45*co}if(dn)nx+=.12;
  if(hit){if(mo=='croc'){nx+=de*.35;tx+=-de*.32}else if(mo=='defense'){nx+=kf(at,[0,0],[.28,.5],[.42,-.35],[1,0]);tx+=kf(at,[0,0],[.28,.3],[.42,-.5],[1,0])}else if(mo=='griffe'){nx+=de*.3;tx-=de*.1}}
  if(!K.o.buste){S('cou',nx,reg*.6,0,q);S('tete',tx,reg,0,q)}
  S('q1',(K.o.queue??.1)*Math.sin(t*1.1)*.3-r*.45-de*.2+co*.2,(.12+.12*a)*Math.sin(t*(R.joie?9:1.9)+f*.3)*(R.joie?2.2:1),0,q);S('q2',-r*.2,(.2+.1*a)*Math.sin(t*(R.joie?9:1.9)-.9+f*.3)*(R.joie?1.8:1),0,q);
  // pattes : pas et trot en diagonale, puis galop
  const pat=(n,av,ph,pg)=>{const p=mix(ph,pg,r)+f,S1=Math.sin(p),C1=Math.max(0,Math.cos(p)),am=(.3+.32*r)*a;let u=S1*am-(av?0:.02),l=C1*a*(av?.75+.55*r:.5+.5*r)+(av?0:-S1*am*.25),pi=C1*a*.5-Math.max(0,S1)*a*.3;if(!av)u-=C1*a*(.18+.12*r);
   if(cab>0&&av){const g=n[1]=='G'?1:.75;u=mix(u,-1.25*g,cab);l=mix(l,.9,cab)}if(cab>0&&!av)u+=cab*.4;if(hit&&mo!='griffe'&&mo!='arc')u+=(av?-.16:.24)*de;
   if(ai>.01){u=mix(u,av?.75:.95,ai);l=mix(l,av?.35:.2,ai);pi=mix(pi,.6,ai)}
   if(co>.01){u=mix(u,av?-1.38:-1.05,co);l=mix(l,av?.02:-.42,co);pi=mix(pi,av?0:.1,co)}
   if(dn&&!R.dodo){u=av?-.25:.15;l=av?.35:.1;pi=.3}S(n+'u',u,0,0,q);S(n+'l',l,0,0,q);S(n+'p',pi,0,0,q)};
  pat('AG',1,0,0);pat('AD',1,Math.PI,.7);pat('RG',0,Math.PI,Math.PI*.95);pat('RD',0,0,Math.PI*.95+.7);
  // ailes : repliées au sol, déployées et battues en vol
  if(I.WG!=null){const bt=Math.sin(t*(5.2)),w=ai*(bt*.55+.12),pl=1-ai,cw=cab*.7;for(const[c,g]of[['G',1],['D',-1]]){S('W'+c,0,g*(pl*(1-cw)*1.3),g*(w-pl*.62*(1-cw)+cw*.4),q);S('V'+c,0,g*pl*(1-cw)*.12,g*(ai*(Math.sin(t*5.2-.9)*.45)-pl*(1-cw)*.35),q)}}
  R.bras?.(dt,at,A,S,q,hit);if(R.sel)R.sel.position.y=R.sel.y0+(b0.position.y-y0)*sc};
 return R}

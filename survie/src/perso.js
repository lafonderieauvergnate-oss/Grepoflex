// Personnages détaillés : un corps à squelette qui suit les articulations simples de models.js.
// Chaque os reçoit une rotation en repère du modèle ; les coudes et les genoux sont déduits du mouvement.
import * as T from '../lib/three.module.js';
import {PERSO} from '../assets/liste.js';
const kit={},V=T.Vector3,Qt=T.Quaternion,X=new V(1,0,0),Z=new V(0,0,1);
const un=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
// rôle de chaque os selon son nom (deux fournisseurs, deux façons de nommer)
const RO=[[/^(hips?|pelvis|root)$/i,'hip'],[/^(spine02|waist)$/i,'s1'],[/^(spine01|spine)$/i,'s2'],[/head/i,'head'],[/neck/i,'neck'],[/^(left|l_?)(arm|upperarm)$/i,'aL'],[/^(right|r_?)(arm|upperarm)$/i,'aR'],[/^(left|l_?)forearm$/i,'fL'],[/^(right|r_?)forearm$/i,'fR'],[/^(left|l_?)hand/i,'fL'],[/^(right|r_?)hand/i,'fR'],
 [/^(left|l_?)(upleg|thigh)$/i,'lL'],[/^(right|r_?)(upleg|thigh)$/i,'lR'],[/^(left|l_?)(leg|calf)$/i,'kL'],[/^(right|r_?)(leg|calf)$/i,'kR'],[/^(left|l_?)(foot|toe)/i,'pL'],[/^(right|r_?)(foot|toe)/i,'pR']];
export async function chargePersos(){
 const tl=new T.TextureLoader();
 await Promise.all(Object.entries(PERSO).map(async([k,o])=>{try{
  const src=o.m||k;kit['_'+src]=kit['_'+src]||import(`../assets/m_${src}.js`).then(m=>{const d=m.default,g=new T.BufferGeometry(),p=un(d.p,Int16Array),u=un(d.u,Int16Array);
   const P=new Float32Array(p.length),U=new Float32Array(u.length);for(let i=0;i<p.length;i++)P[i]=p[i]/32767*d.m;for(let i=0;i<u.length;i++)U[i]=u[i]/32767*d.um;
   g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(un(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('skinIndex',new T.BufferAttribute(un(d.j,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(un(d.w,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(un(d.i,Uint16Array),1));
   // les os sont rangés parent d'abord pour le calcul
   const bs=d.bones.map(b=>({n:b[0],p:b[1],v:new V(b[2],b[3],b[4]),r:(RO.find(x=>x[0].test(b[0]))||[0,null])[1]})),or=[],vu=new Set();while(or.length<bs.length)bs.forEach((b,i)=>{if(!vu.has(i)&&(b.p<0||vu.has(b.p))){vu.add(i);or.push(i);if(!b.r)b.r=b.p<0?'hip':bs[b.p].r=='s2'||bs[b.p].r=='body'?'body':bs[b.p].r}});
   return {g,bs,or,h:d.h}});
  const [K,t]=await Promise.all([kit['_'+src],tl.loadAsync('./assets/'+(o.t||`m_${src}.jpg`))]);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  kit[k]={...K,mat:new T.MeshLambertMaterial({map:t}),ht:o.ht||1.86};
 }catch(e){console.warn('modèle absent, version simple gardée :',k,e)}}));
}
export const aPerso=k=>!!kit[k];
export function habille(R,k){
 const K=kit[k];if(!K)return R;
 for(const n of['body','head','aL','aR','lL','lR'])for(const c of[...R[n].children])if(c.isMesh)R[n].remove(c);
 const m=new T.SkinnedMesh(K.g,K.mat),B=K.bs.map(()=>new T.Bone());B.forEach(b=>m.add(b));
 m.bind(new T.Skeleton(B,K.bs.map(b=>new T.Matrix4().makeTranslation(-b.v.x,-b.v.y,-b.v.z))),new T.Matrix4());
 const sc=K.ht/K.h;m.scale.setScalar(sc);m.castShadow=true;m.frustumCulled=false;R.g.add(m);
 const gr=()=>{const o=new T.Group();R.g.add(o);return o};R.gR=gr();R.gL=gr();R.gR.add(R.hand);R.hand.position.set(0,0,0);
 for(const c of[...R.aL.children]){R.gL.add(c);c.position.set(.07,.1,.09)}
 const iF=(n)=>K.bs.findIndex(b=>b.r==n),hR=K.bs.findIndex(b=>/^(right|r_?)hand$/i.test(b.n)),fL=K.bs.findIndex(b=>/^(left|l_?)hand$/i.test(b.n)),hip=iF('hip');
 const D={};for(const r of['hip','s1','s2','body','neck','head','aL','aR','fL','fR','lL','lR','kL','kR','pL','pR'])D[r]=new Qt();
 const AL=new Qt().setFromAxisAngle(Z,-1.36),AR=new Qt().setFromAxisAngle(Z,1.36),q=new Qt(),v=new V(),el=[0,0];
 const sync=()=>{
  const a=R.a||0,hit=R.at>=0,qb=D.body,qr=D.hip.copy(R.root.quaternion);qb.copy(qr).multiply(R.body.quaternion);D.s1.slerpQuaternions(qr,qb,.35);D.s2.slerpQuaternions(qr,qb,.7);
  D.head.copy(qb).multiply(R.head.quaternion);D.neck.slerpQuaternions(qb,D.head,.5);
  const arc=R.w=='arc'||R.w=='fronde';el[0]=R.sh?1.1:hit?(arc?0:.5):.28+a*.95;el[1]=hit?(R.w=='fronde'?.6:.15):(R.w?.55:.28+a*.75);if(R.w=='arc'&&hit){el[0]=1.5*(1-R.at*.4);el[1]=0}
  for(const [A,F,o,J,e]of[['aL','fL',R.aL,AL,el[0]],['aR','fR',R.aR,AR,el[1]]]){D[A].copy(qb).multiply(o.quaternion);D[F].copy(D[A]).multiply(q.setFromAxisAngle(X,-e));(A=='aL'?R.gL:R.gR).quaternion.copy(D[F]);D[A].multiply(J);D[F].multiply(J)}
  const c=Math.cos(R.ph);for(const [L,Kn,P,o,f]of[['lL','kL','pL',R.lL,-c],['lR','kR','pR',R.lR,c]]){const k=o.rotation.x<-1?1.35:.06+a*(.2+Math.max(0,f)*1.15);D[L].copy(qr).multiply(o.quaternion);D[Kn].copy(D[L]).multiply(q.setFromAxisAngle(X,k));D[P].copy(D[Kn]).multiply(q.setFromAxisAngle(X,-k*.35))}
  for(const i of K.or){const b=K.bs[i],o=B[i];o.quaternion.copy(D[b.r]);if(b.p<0)o.position.set(0,b.v.y-R.base/sc,0).applyQuaternion(qr).add(v.copy(R.root.position).divideScalar(sc)),b.p<0&&(o.position.x+=b.v.x);else o.position.copy(v.copy(b.v).sub(K.bs[b.p].v).applyQuaternion(D[K.bs[b.p].r])).add(B[b.p].position)}
  if(R.w=='arc'&&hit)R.gR.quaternion.copy(qb);
  for(const [g,i]of[[R.gR,hR],[R.gL,fL]])if(i>=0)g.position.copy(v.set(0,-.09,.02).applyQuaternion(g.quaternion)).addScaledVector(B[i].position,sc);
 };
 const up=T.Group.prototype.updateMatrixWorld;R.g.updateMatrixWorld=function(f){if(this.visible)sync();up.call(this,f)};
 return R;
}

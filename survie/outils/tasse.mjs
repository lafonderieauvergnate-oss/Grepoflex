// Tasse les modèles (assets/m_*.js) : triangles rangés de proche en proche, points communs aux coutures écrits une seule fois,
// valeurs arrondies à ce que l'œil voit, différences, puis compression.
// node outils/tasse.mjs [--dit]   ; lu par src/tasse.js
import fs from 'fs';import zlib from 'zlib';import path from 'path';
const D=path.join(import.meta.dirname,'../assets'),dit=process.argv.includes('--dit'),det=process.argv.includes('--detail');let av=0,ap=0;
const un=(s,C)=>{const b=Buffer.from(s,'base64');return new C(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))},zz=x=>x<0?-2*x-1:2*x;
// chaque triangle est suivi d'un voisin encore libre : les sommets récents resservent
function range(tri,cle){const n=tri.length/3,E=new Map(),ek=(a,b)=>a<b?a*70000+b:b*70000+a;for(let t=0;t<n;t++)for(let k=0;k<3;k++){const e=ek(cle[tri[t*3+k]],cle[tri[t*3+(k+1)%3]]);(E.get(e)||E.set(e,[]).get(e)).push(t)}
 const fait=new Uint8Array(n),out=[],F=[];let g=0;const pose=t=>{fait[t]=1;for(let k=0;k<3;k++)out.push(tri[t*3+k]);for(let k=0;k<3;k++)F.push(ek(cle[tri[t*3+k]],cle[tri[t*3+(k+1)%3]]))};
 for(let c=0;c<n;c++){let t=-1;while(F.length&&t<0){const e=F[F.length-1];t=(E.get(e)||[]).find(x=>!fait[x])??-1;if(t<0)F.pop()}if(t<0){while(fait[g])g++;t=g}pose(t)}return Uint16Array.from(out)}
for(const f of fs.readdirSync(D).filter(f=>/^m_.*\.js$/.test(f)).sort()){const F=path.join(D,f),src=fs.readFileSync(F);const d=(await import(F)).default;if(d.z){console.log('déjà tassé',f);continue}
 const p=un(d.p,Int16Array),n=un(d.n,Int8Array),u=un(d.u,Int16Array),l0=d.l?un(d.l,Uint16Array):new Uint16Array(0),N=p.length/3,j=d.j&&un(d.j,Uint8Array),w=d.w&&un(d.w,Uint8Array),pn=n.length/N;let i=un(d.i,Uint16Array);
 const S=[],nom=[],n16=(q,a)=>{const lo=Buffer.alloc(a.length),hi=Buffer.alloc(a.length);a.forEach((v,k)=>{lo[k]=v&255;hi[k]=v>>8&255});S.push(hi,lo);nom.push(q+'h',q)},n8=(q,a)=>{S.push(Buffer.from(a));nom.push(q)};
 // un point : place, normale, os et poids arrondis ; plusieurs sommets le partagent (seule la texture change)
 const cl=new Map(),K=new Int32Array(N),V=[],nn=(x,k)=>Math.round(n[x*pn+k]/3);for(let v=0;v<N;v++){const a=[0,1,2].map(k=>Math.round(p[v*3+k]/8)),b=[0,1,2].map(k=>nn(v,k));let c=[],e=[];if(j){const s=[0,1,2,3].map(k=>[j[v*4+k],Math.round(w[v*4+k]/8)*8]).sort((x,y)=>y[1]-x[1]);s[0][1]=255-s[1][1]-s[2][1]-s[3][1];for(const q of s)if(!q[1])q[0]=0;c=s.map(q=>q[0]);e=s.slice(1).map(q=>q[1]/8)}const o=[a,b,c,e],h=o.join('|');if(!cl.has(h)){cl.set(h,V.length);V.push(o)}K[v]=cl.get(h)}
 const pos=new Map(),cp=K.map(k=>{const h=V[k][0].join();if(!pos.has(h))pos.set(h,pos.size);return pos.get(h)});i=range(i,cp);const l=range(l0,cp);
 const M=new Int32Array(N).fill(-1),O=[];for(const L of[i,l])for(const v of L)if(M[v]<0){M[v]=O.length;O.push(v)}
 const Q=new Int32Array(V.length).fill(-1),R=[],de=[];let h=0;for(const v of O){const k=K[v];if(Q[k]<0){Q[k]=R.length;R.push(V[k])}const c=h-Q[k];if(!c)h++;de.push(c)}n16('pt',de);
 const suite=A=>{let o=0;return A.map(x=>{const y=zz(x-o);o=x;return y})};
 for(let k=0;k<3;k++)n16('p',suite(R.map(r=>r[0][k])));for(let k=0;k<3;k++)n8('n',suite(R.map(r=>r[1][k])));if(j){for(let k=0;k<4;k++)n8('j',R.map((r,t)=>t?r[2][k]^R[t-1][2][k]:r[2][k]));for(let k=0;k<3;k++)n8('w',suite(R.map(r=>r[3][k])))}
 for(let k=0;k<2;k++)n16('u',suite(O.map(v=>Math.round(u[v*2+k]/8))));
 h=0;n16('i',[...i].map(v=>{const x=M[v],c=h-x;if(!c)h++;return c}));let o=0;n16('l',[...l].map(v=>{const x=M[v],c=zz(x-o)&65535;o=x;return c}));
 const {p:_,n:_n,u:_u,i:_i,l:_l,j:_j,w:_w,...meta}=d,r=x=>typeof x=='number'?+x.toFixed(4):Array.isArray(x)?x.map(r):x;for(const k in meta)if(k!='m'&&k!='um')meta[k]=r(meta[k]);
 if(det)console.log(f,N,R.length,pos.size,S.map((b,k)=>nom[k]+zlib.deflateRawSync(b,{level:9}).length).join(' '));
 const z=zlib.deflateRawSync(Buffer.concat(S),{level:9,memLevel:9});const out='export default '+JSON.stringify({...meta,N:O.length,R:R.length,ni:i.length,nl:l.length,os:j?1:0,z:z.toString('base64')});av+=src.length;ap+=out.length;if(!dit)fs.writeFileSync(F,out)}
console.log((av/1024|0)+' Ko -> '+(ap/1024|0)+' Ko');

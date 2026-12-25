// Relit les modèles tassés par outils/tasse.mjs : décompresse, additionne les différences, redonne des tableaux prêts pour la carte graphique.
import * as T from '../lib/three.module.js';
export async function lis(d){const b=atob(d.z),c=new Uint8Array(b.length);for(let i=0;i<b.length;i++)c[i]=b.charCodeAt(i);
 const B=new Uint8Array(await new Response(new Blob([c]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()),{N,R}=d;let o=0;
 const n8=n=>B.subarray(o,o+=n),n16=n=>{const h=n8(n),l=n8(n),r=new Uint16Array(n);for(let i=0;i<n;i++)r[i]=h[i]<<8|l[i];return r},un=x=>x&1?-(x+1)/2:x/2;
 const de=n16(N),K=new Uint16Array(N);let h=0;for(let i=0;i<N;i++){K[i]=h-de[i];if(!de[i])h++}
 const suite=(a,D,pas,k,m)=>{const V=new Float32Array(a.length);let s=0;for(let i=0;i<a.length;i++){s+=un(a[i]);V[i]=s*m}for(let i=0;i<N;i++)D[i*pas+k]=V[K[i]];return D};
 const p=new Float32Array(N*3),n=new Int8Array(N*3),u=new Float32Array(N*2);for(let k=0;k<3;k++)suite(n16(R),p,3,k,8/32767*d.m);for(let k=0;k<3;k++){const V=n8(R),W=new Int8Array(R);let s=0;for(let i=0;i<R;i++){s+=un(V[i]);W[i]=Math.max(-127,Math.min(127,s*3))}for(let i=0;i<N;i++)n[i*3+k]=W[K[i]]}
 let j,w;if(d.os){j=new Uint8Array(N*4);w=new Uint8Array(N*4);for(let k=0;k<4;k++){const V=n8(R);let s=0;const W=new Uint8Array(R);for(let i=0;i<R;i++)W[i]=s^=V[i];for(let i=0;i<N;i++)j[i*4+k]=W[K[i]]}for(let k=1;k<4;k++){const V=n8(R),W=new Uint8Array(R);let s=0;for(let i=0;i<R;i++){s+=un(V[i]);W[i]=s*8}for(let i=0;i<N;i++)w[i*4+k]=W[K[i]]}for(let i=0;i<N;i++)w[i*4]=255-w[i*4+1]-w[i*4+2]-w[i*4+3]}
 for(let k=0;k<2;k++){const a=n16(N);let s=0;for(let i=0;i<N;i++){s+=un(a[i]);u[i*2+k]=s*8/32767*d.um}}
 const a=n16(d.ni),I=new Uint16Array(d.ni);h=0;for(let i=0;i<a.length;i++){I[i]=h-a[i];if(!a[i])h++}
 const q=n16(d.nl),L=new Uint16Array(d.nl);let s=0;for(let i=0;i<q.length;i++){s=s+un(q[i])&65535;L[i]=s}
 return{p,n,u,j,w,i:I,l:d.nl?L:null}}
export async function forme(d){const f=await lis(d),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(f.p,3));g.setAttribute('normal',new T.BufferAttribute(f.n,3,true));g.setAttribute('uv',new T.BufferAttribute(f.u,2));if(f.j){g.setAttribute('skinIndex',new T.BufferAttribute(f.j,4));g.setAttribute('skinWeight',new T.BufferAttribute(f.w,4,true))}g.setIndex(new T.BufferAttribute(f.i,1));return{g,l:f.l}}
// textures : à mi-taille sur les réglages légers, quatre fois moins de mémoire graphique
const demi=()=>['mobile','basse'].includes(localStorage.ophioussa_q)||!localStorage.ophioussa_q&&matchMedia('(pointer:coarse)').matches;
export async function peau(url,entiere){let t;const im=await new T.ImageLoader().loadAsync(url);if(!entiere&&demi()&&im.width>600){const c=document.createElement('canvas');c.width=im.width/2;c.height=im.height/2;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);t=new T.CanvasTexture(c)}else{t=new T.Texture(im);t.needsUpdate=true}
 t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// l'ombre se contente de la forme légère : même silhouette, quatre fois moins de triangles
export function ombreLegere(m,gl){const l=gl?.index;if(!l)return;let i=null;m.onBeforeShadow=(a,b,c,d,g)=>{if(g.index!==l){i=g.index;g.index=l}};m.onAfterShadow=(a,b,c,d,g)=>{if(i){g.index=i;i=null}}}

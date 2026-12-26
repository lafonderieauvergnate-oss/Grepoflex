// Matières : bois, pierre, bronze, cuir, toile, poil, chaume, marbre, silex. Une seule texture à étages, teintée par la couleur de chaque pièce.
import * as T from '../lib/three.module.js';
export const MT={rien:0,bois:1,pierre:2,metal:3,cuir:4,toile:5,poil:6,chaume:7,marbre:8,silex:9,feu:10,tuile:11,moellon:12,enduit:13};
const L=(t,s)=>s.split(' ').map(c=>['#'+c,MT[t]]);
export const DE=new Map([...L('bois','5d7a52 3f6f8f 2b5f9e 8a3b32 6f8244 7a5230 a87a4a 8a5e36 96683d 75502e 6d4a30 7d6a52 8d785d b98a4e c49a64 c2ab8a ad9675 93734c a07f55'),
 ...L('pierre','9a948a a29b8f 8d877c b0a99c 847d73 756f66 99938a b5afa4 857f77 a59f95 7f776e 6f6c70 1c1512'),...L('metal','d09a3c f0c468 efbe5c eec573 b8812f c08a30 4f5157 e8c25a f3d183 d9b23c'),
 ...L('cuir','b5652f 9a6236 7d4d29 5a3a22 8a5a34 6e4425 7a4a28 a4683a b07a4a c79a62 3a3029'),
 ...L('toile','2f8f9d e8dabb d9c69c b63f34 efe6d4 7a2f2a e4d9bf f0ead9 d6cdb5 6b4a3a 3a2a22 d8c79a e2cf9f e9dfc6 d9c58c b58e4a e3cfa2 4f8052 cdb98a 3d6841 a3322c c9403a 365f94 e3dcc8 f4efe2 4a4038 57493c 2e2723 d9552f f2efe6'),
 ...L('poil','c9b48f 5c4433 3c2c22 77787c 8f5a33 4a2c1a e6dfd2 8b8174 c99b55 f1e8d4 b57a4c 5a2c25 6e4630 3a2218 8a5c40 d8bd88 a87634 4a2f1c 2f2018 1e1712'),
 ...L('chaume','cdb560 c9bf62 a9ab4c 8a7a3a'),...L('moellon','a59a88 93897a'),...L('enduit','e9dcc0 a8674a d6ad66 d99a80 f3eee2 cf8a68 a3bcc4'),...L('marbre','c98a6a b8612f b5613c 9a4c2e c97a50 b0623c b8573a 9c452c a8553a 8c4229 bd6a48 a3532f c2683f a9552f efe8da e2d8c3 e9e0cf d9cfbb eae1cf c9ab6a'),...L('silex','8f8a82 b8b2a8 a49e94 6e6962 5d5a60 77737a d97b3e 46ac90 dfe6ea a9b6c2')]);
// taille du motif (répétitions par mètre)
export const ECH=[1,1.1,.7,1.5,1.8,2.2,1.6,1.1,.45,1.6,1,1,.8,.6];
const gris=n=>{const d=new Uint8Array(4*n).fill(128),t=new T.DataArrayTexture(d,1,1,n);t.needsUpdate=true;return t};
export const U0={mats:{value:gris(13)},roche:{value:null},vent:{value:0},fin:{value:1}};
const BOSSE=`
vec3 bosse(vec3 n,vec3 p,vec2 dh,float k){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dh.x*r1+dh.y*r2);return normalize(abs(d)*n-g*k);}
`;
export const VMAT=new T.MeshPhongMaterial({vertexColors:true,specular:'#ffffff',shininess:26});
VMAT.onBeforeCompile=s=>{Object.assign(s.uniforms,{mats:U0.mats,fin:U0.fin,vent:U0.vent});
 s.vertexShader='attribute vec3 mt;uniform float vent;varying vec3 vMt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vMt=mt;float wv=fract(mt.z+.001);if(wv>.01){float a=vent*2.4+position.x*1.6-position.y*2.1;transformed.z+=(sin(a)*.5+sin(a*1.9+1.)*.22+.35)*wv*.62;transformed.x+=sin(a*.7)*wv*.12;vMt.z=floor(mt.z+.001);}`);
 s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray mats;uniform float fin;varying vec3 vMt;float mH,mS;\n'+BOSSE+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   mH=.5;mS=.02;float ty=floor(vMt.z+.5),ly=ty-1.;if(ty>.5){vec3 q=texture(mats,vec3(vMt.xy,ly)).rgb;mH=dot(q,vec3(.333));float f=1.-smoothstep(25.,70.,length(vViewPosition));diffuseColor.rgb*=mix(vec3(1.),pow(max(q*2.,vec3(.02)),vec3(ty==3.?1.25:1.05)),.35+.65*f);mS=ty==3.?.85*mH:ty==9.?.22*mH:ty==4.||ty==8.?.12:.015;}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(ty>.5&&fin>.5&&length(vViewPosition)<22.){vec2 q0=vMt.xy;vec3 L=vec3(.333);float h0=dot(texture(mats,vec3(q0,ly)).rgb,L);vec2 dh=vec2(dot(texture(mats,vec3(q0+dFdx(q0),ly)).rgb,L),dot(texture(mats,vec3(q0+dFdy(q0),ly)).rgb,L))-h0;normal=bosse(normal,-vViewPosition,dh,ty==2.||ty==9.?.05:ty>12.5?.03:ty>10.5?.075:ty==1.||ty==7.?.022:.012);}`)
  .replace('#include <emissivemap_fragment>','if(ty==10.)totalEmissiveRadiance+=diffuseColor.rgb*1.6;')
  .replace('#include <specularmap_fragment>','float specularStrength=mS;')};
// roche : texture projetée sur trois axes, mousse sur le dessus
export const RMAT=new T.MeshPhongMaterial({vertexColors:true,specular:'#ffffff',shininess:14});
RMAT.onBeforeCompile=s=>{Object.assign(s.uniforms,{tR:U0.roche,fin:U0.fin});
 s.vertexShader='varying vec3 vO,vON;varying float vHt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vON=normal;vO=position;vHt=normal.y;
  #ifdef USE_INSTANCING
   mat3 imR=mat3(instanceMatrix);vO=imR*position+instanceMatrix[3].xyz*.37;vON=normalize(imR*normal);vHt=vON.y;
  #endif`);
 s.fragmentShader='uniform sampler2D tR;uniform float fin;varying vec3 vO,vON;varying float vHt;float mH;\n'+BOSSE+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 b=pow(abs(normalize(vON)),vec3(4.));b/=b.x+b.y+b.z;vec3 q=texture2D(tR,vO.zy*.42).rgb*b.x+texture2D(tR,vO.xz*.42).rgb*b.y+texture2D(tR,vO.xy*.42).rgb*b.z;vec3 q2=texture2D(tR,(vO.xz+vO.y)*.11).rgb;mH=dot(q,vec3(.333));
   diffuseColor.rgb*=q*(.6+q2*.75)*2.1;float ms=smoothstep(.10,.17,dot(vColor.rgb,vec3(.333)))*smoothstep(.45,.85,vHt+mH*.35-.12)*smoothstep(.42,.6,q2.g+.05);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.17,.045)*(.6+mH),ms*.75);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nif(fin>.5&&length(vViewPosition)<40.){vec3 X=dFdx(vO),Y=dFdy(vO),bb=abs(vON);vec2 u0,ux,uy;if(bb.y>bb.x&&bb.y>bb.z){u0=vO.xz;ux=X.xz;uy=Y.xz;}else if(bb.x>bb.z){u0=vO.zy;ux=X.zy;uy=Y.zy;}else{u0=vO.xy;ux=X.xy;uy=Y.xy;}
    vec3 L=vec3(.333);u0*=.42;ux*=.42;uy*=.42;float h0=dot(textureGrad(tR,u0,ux,uy).rgb,L);normal=bosse(normal,-vViewPosition,vec2(dot(textureGrad(tR,u0+ux,ux,uy).rgb,L),dot(textureGrad(tR,u0+uy,ux,uy).rgb,L))-h0,.13);}`)
  .replace('#include <specularmap_fragment>','float specularStrength=.1*mH;')};
// écorces
const ecorce=()=>new T.MeshLambertMaterial({vertexColors:true});
export const EPIN=ecorce(),EOLI=ecorce();
for(const m of[EPIN,EOLI])m.onBeforeCompile=s=>{s.uniforms.fin=U0.fin;s.fragmentShader='uniform float fin;\n'+BOSSE+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(fin>.5&&length(vViewPosition)<25.)normal=bosse(normal,-vViewPosition,vec2(texture2D(map,vMapUv+dFdx(vMapUv)).g,texture2D(map,vMapUv+dFdy(vMapUv)).g)-sampledDiffuseColor.g,.07);')};
// feuillages : images détourées, éclairées comme un volume, qui bougent au vent
const VENT=`
 #ifdef USE_INSTANCING
  vec4 ip=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 #else
  vec4 ip=modelMatrix*vec4(0.,0.,0.,1.);
 #endif
`;
const COUPE=`#include <map_fragment>
 {vec2 dx=dFdx(vMapUv)*2048.,dy=dFdy(vMapUv)*2048.;float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.a*=1.+lod*.28;}`;
const DROIT='#include <normal_fragment_begin>\nnormal=normalize(vNormal);';
export const FMAT=new T.MeshLambertMaterial({vertexColors:true,alphaTest:.42,side:T.DoubleSide});
FMAT.onBeforeCompile=s=>{s.uniforms.vent=U0.vent;
 s.vertexShader='uniform float vent;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+VENT+`float fv=min(1.,position.y*.18);float ph=vent*1.5+ip.x*.13+ip.z*.17;
  transformed.x+=(sin(ph)*.09+sin(vent*3.7+position.x*2.3+position.y*1.7+ip.x)*.035)*fv;transformed.z+=(cos(ph*.8)*.07+cos(vent*3.1+position.z*2.1+position.y+ip.z)*.035)*fv;transformed.y+=sin(vent*2.6+position.x*3.+position.z*2.+ip.z)*.02*fv;`);
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',COUPE).replace('#include <normal_fragment_begin>',DROIT)};
export const GMAT=new T.MeshLambertMaterial({vertexColors:true,alphaTest:.38,side:T.DoubleSide});
export const portee={value:60};
GMAT.onBeforeCompile=s=>{s.uniforms.vent=U0.vent;s.uniforms.portee=portee;
 s.vertexShader='attribute vec4 cel;uniform float vent,portee;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=cel.xy+uv*cel.zw;').replace('#include <begin_vertex>','#include <begin_vertex>'+VENT+`float dc=distance(ip.xz,cameraPosition.xz);transformed*=1.-smoothstep(portee*.7,portee,dc);
  float raf=sin(vent*.9+ip.x*.06+ip.z*.045)*.5+.5,w=(sin(vent*2.1+ip.x*.5+ip.z*.35)*.09+raf*.16)*position.y*position.y;transformed.x+=w;transformed.z+=w*.6;
  vec2 pc=ip.xz-cameraPosition.xz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',COUPE).replace('#include <normal_fragment_begin>',DROIT)};
export let FLORE=null;
export async function chargeMatieres(base='./'){
 const tl=new T.TextureLoader(),ld=(f,rep)=>new Promise(r=>tl.load(base+'assets/'+f,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;r(t)},undefined,()=>{console.warn('image absente',f);r(null)}));
 const [m,ro,ep,eo,fl]=await Promise.all([ld('matieres.webp'),ld('roche.webp',1),ld('ecorce_pin.jpg',1),ld('ecorce_olivier.jpg',1),ld('flore.webp')]);
 if(m){const c=document.createElement('canvas'),S=512,E=Math.round(m.image.height/S);c.width=S;c.height=S*E;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m.image,0,0);
  const t=new T.DataArrayTexture(new Uint8Array(g.getImageData(0,0,S,S*E).data.buffer),S,S,E);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U0.mats.value=t}
 U0.roche.value=ro;EPIN.map=ep;EOLI.map=eo;FLORE=FMAT.map=GMAT.map=fl;
}

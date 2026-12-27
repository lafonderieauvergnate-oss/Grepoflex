// Aithalia à l'écran : le sol, les arbres et l'herbe se posent par morceaux autour du joueur, puis s'effacent derrière lui.
import {montre as montre3} from './terre3.js';
import * as T from '../lib/three.module.js';
import {NODES} from './data.js';
import {nodeMs} from './models.js';
import {reserve,prend,rend} from './series.js';
import {fougere,falaise,VAR,ARBRE,touffeHerbe,cel} from './flore.js';
import {GMAT} from './matieres.js';
import {H,slope,inLake,setNode,rngOf,fbm,noise,PLACES,LAKE} from './world.js';
import {HF2,SOL2,PO,N2,CELL2,CX,CZ,DEMI,OUEST,avance,pret2,LACS2,LIEUX2,VOLCAN,sol2} from './terre2.js';
const W1=N2+1,TC=32,TN=N2/TC,TL=TC*CELL2,X0=CX-DEMI,Z0=CZ-DEMI,GC=24,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
let bat2=[],W,scene,q,mat,fini=false,LG,LP,sols=new Map(),gros=new Map(),petit=new Map(),herbe=[],plan=[],pt=0,loinM=[],pan,lave,fumee,lacsM=[],perdus=new Map(),outil={},lu={jour:{value:1},voile:{value:0}};
const cl=(a,b)=>a+','+b,D=(x,z,p)=>Math.hypot(x-p.x,z-p.z);
export const surIle2=x=>x<OUEST;
export function creer(sc,w,ql,o){W=w;scene=sc;q=ql;outil=o;LG=q.lod>45?q.lod>90?430:390:300;LP=q.lod>45?96:74;mat=W.matSol(1,LACS2.map(l=>new T.Vector4(l.x,l.z,l.R+18,LAKE)),W.pave2())}
// ---- quand le relief est prêt : carte de profondeur pour la mer, lacs, lave, silhouettes à l'horizon
function pose(){fini=true;const ht=new T.DataTexture(HF2,W1,W1,T.RedFormat,T.FloatType);ht.magFilter=ht.minFilter=T.NearestFilter;ht.needsUpdate=true;W.wu.ht2.value=ht;W.wu.on2.value=1;
 for(const l of LACS2){const m=new T.Mesh(new T.CircleGeometry(l.R+17,48).rotateX(-Math.PI/2),W.eau(LAKE));m.material.uniforms.ht2=W.wu.ht2;m.material.uniforms.on2=W.wu.on2;m.position.set(l.x,LAKE,l.z);scene.add(m);lacsM.push(m)}
 lave=new T.Mesh(new T.CircleGeometry(VOLCAN.bouche-6,40).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:{t:W.wu.t,tV:W.wu.tV,fogC:W.wu.fogC,fogN:W.wu.fogN,fogF:W.wu.fogF},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform sampler2D tV;uniform float t,fogN,fogF;uniform vec3 fogC;varying vec3 w;void main(){vec2 p=w.xz;float a=texture2D(tV,p*.021+vec2(t*.004,t*.002)).b,b=texture2D(tV,p.yx*.05-vec2(t*.006,-t*.003)).b,v=pow(1.-abs(a-b)*1.7,6.);vec3 c=mix(vec3(.10,.03,.02),vec3(1.,.22,.02),smoothstep(.15,.7,v))*1.6+vec3(1.,.7,.2)*pow(v,6.)*2.4;float D=distance(w,cameraPosition),f=clamp((D-fogN)/(fogF-fogN),0.,1.);f=1.-exp(-f*f*3.2-f*.55);gl_FragColor=vec4(mix(c,fogC,f),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));lave.position.set(VOLCAN.x,VOLCAN.lave,VOLCAN.z);scene.add(lave);
 // au-delà de la brume, chaque île reste une ombre bleue sur l'horizon
 pan=new T.ShaderMaterial({uniforms:{fogC:W.wu.fogC,top:W.su.top,jour:lu.jour,voile:lu.voile,pres:{value:500}},transparent:true,depthWrite:false,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;gl_Position.z=gl_Position.w*.99998;}',
  fragmentShader:`uniform vec3 fogC,top;uniform float jour,voile,pres;varying vec3 w;void main(){if(distance(w.xz,cameraPosition.xz)<pres||w.y<0.)discard;float k=smoothstep(1.,75.,w.y)*.95*(1.-voile);gl_FragColor=vec4(mix(fogC,mix(fogC,top*.55+vec3(.02,.03,.05)*jour,.75),k),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const silh=(x0,z0,l,n,f)=>{const P=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+l*i/n,z=z0+l*j/n;P.push(x,f(x,z),z)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;if(Math.max(P[a*3+1],P[a*3+4],P[(a+n+1)*3+1],P[(a+n+2)*3+1])<0)continue;I.push(a,a+n+1,a+1,a+n+1,a+n+2,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g,pan);m.renderOrder=-2;m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);loinM.push(m)};
 silh(X0,Z0,DEMI*2,64,H);silh(-240,-240,480,40,H);
 // panache du volcan
 const n=30,pl=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:W.wu.t,fogC:W.wu.fogC,jour:lu.jour,voile:lu.voile,o:{value:new T.Vector3(VOLCAN.x,VOLCAN.lave,VOLCAN.z)}},vertexShader:`uniform float t;uniform vec3 o;varying vec2 v;varying float id,k;void main(){v=uv;id=float(gl_InstanceID);k=fract(t*.011+id/${n}.);vec3 c=o+vec3(k*k*210.+sin(id*2.1+k*5.)*14.*k,6.+k*215.,sin(id*1.3)*16.*k+k*k*70.);float s=26.+k*150.;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec4 p=projectionMatrix*viewMatrix*vec4(c+r*position.x*s+vec3(0.,position.y*s*.85,0.),1.);p.z=min(p.z,p.w*.99997);gl_Position=p;}`,
  fragmentShader:`uniform float t,jour,voile;uniform vec3 fogC;varying vec2 v;varying float id,k;float R(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
  void main(){float d=length(v-.5)*2.,n=n2(v*3.+id*3.)*.6+n2(v*7.+id+t*.05)*.4;float a=smoothstep(1.,.15,d+(n-.5)*.9)*smoothstep(0.,.06,k)*pow(1.-k,1.3)*.5*(1.-voile*.8);vec3 c=mix(vec3(.20,.18,.18),vec3(.52,.50,.50),n)*(.12+.88*jour);c=mix(c,fogC,.25+k*.5);c+=vec3(1.,.28,.05)*smoothstep(.14,0.,k)*(1.1-jour*.7);gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}),n);pl.frustumCulled=false;pl.renderOrder=-1;for(let i=0;i<n;i++)pl.setMatrixAt(i,new T.Matrix4());scene.add(pl);fumee=pl}
// ---- sol : carrés de 106 m, plus grossiers au loin, avec une jupe qui cache les raccords
const IX={};function indices(st){if(IX[st])return IX[st];const n=TC/st,w=n+1,I=[],B=w*w;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*w+i;I.push(a,a+w,a+1,a+w,a+w+1,a+1)}
 const bord=[[i=>i,1],[i=>n*w+i,0],[i=>i*w,0],[i=>i*w+n,1]];bord.forEach(([f,s],b)=>{for(let i=0;i<n;i++){const a=f(i),c=f(i+1),d=B+b*w+i,e=d+1;s?I.push(a,c,d,c,e,d):I.push(a,d,c,c,d,e)}});return IX[st]={i:new T.BufferAttribute(new Uint16Array(I),1),bord,w,B}}
function carre(a,b,st){const {i,bord,w,B}=indices(st),n=B+4*w,P=new Float32Array(n*3),Nn=new Float32Array(n*3),C=new Float32Array(n*3),A=new Uint8Array(n*4),E=new Uint8Array(n*4);let lo=1e9,hi=-1e9;
 const met=(k,ii,jj,bas)=>{const g=jj*W1+ii,s=g*PO,h=HF2[g],x=HF2[g-(ii?1:0)]-HF2[g+(ii<N2?1:0)],z=HF2[g-(jj?W1:0)]-HF2[g+(jj<N2?W1:0)],l=Math.hypot(x,2*CELL2,z);if(!bas){lo=Math.min(lo,h);hi=Math.max(hi,h)}P[k*3]=X0+ii*CELL2;P[k*3+1]=h-bas;P[k*3+2]=Z0+jj*CELL2;Nn[k*3]=x/l;Nn[k*3+1]=2*CELL2/l;Nn[k*3+2]=z/l;
  for(let c=0;c<3;c++)C[k*3+c]=SOL2[s+5+c]/127.5;for(let c=0;c<4;c++)A[k*4+c]=SOL2[s+c];E[k*4]=SOL2[s+8];E[k*4+1]=SOL2[s+9];E[k*4+2]=SOL2[s+10];E[k*4+3]=SOL2[s+4]};
 for(let j=0;j<w;j++)for(let k=0;k<w;k++)met(j*w+k,a*TC+k*st,b*TC+j*st,0);bord.forEach(([f],e)=>{for(let k=0;k<w;k++){const o=f(k);met(B+e*w+k,a*TC+(o%w)*st,b*TC+(o/w|0)*st,3+st*2.5)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('wt',new T.BufferAttribute(A,4,true));g.setAttribute('bi',new T.BufferAttribute(E,4,true));g.setIndex(i);
 g.boundingSphere=new T.Sphere(new T.Vector3(X0+(a+.5)*TL,(lo+hi)/2,Z0+(b+.5)*TL),Math.hypot(TL*.71,(hi-lo)/2+2));const m=new T.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=2;m.st=st;m.haut=hi;return m}
const vides=new Set();
function voulu(d){return d<190?1:d<360?2:4}
function tuile(k,st){const [a,b]=k.split(',').map(Number),v=sols.get(k),m=carre(a,b,st);if(v){scene.remove(v);v.geometry.dispose()}if(m.haut<-8.5){m.geometry.dispose();vides.add(k);return}scene.add(m);sols.set(k,m)}
// ---- arbres, rochers, plantes : tirés au sort, mais toujours pareils pour un même carré
const PETIT={herbe:1,fleur:1,galet:1,branche:1,buisson:1},pots={},DECO={fougere:v=>fougere(),falaise};
function pot(k,v){const id=k+v;for(const g of pots[id]||(pots[id]=[]))if(g.libre.length)return g;const p=PETIT[k],F=k=='fougere',R=k=='falaise',f=DECO[k];
 const g=reserve(scene,p||F?500:k=='pin'||k=='cypres'?900:420,{pres:f?f(v):nodeMs(k,v),loin:p||F?null:f?f(v,true):nodeMs(k,v,true),dl:q.lod*(R?1.3:1)+14,max:p?(k=='buisson'?LP+8:LP-8):F?q.grassFar+12:LG+30,ombre:!F||q.sh>1024,recoit:!p});pots[id].push(g);return g}
const loge=(n,v)=>prend(pot(n.k,v),n);
const libre=(x,z,m)=>{for(const k in LIEUX2){const p=LIEUX2[k];if(D(x,z,p)<p.r+m)return false}return true};
function occupe(n){const r=n.k&&NODES[n.k]?.r;for(const s of bat2)if(Math.hypot(s.x-n.x,s.z-n.z)<(r?3.4:2.4))return true;return !r&&W.sur(n.x,n.z)>60}
function bloque(n,c){const R=c.r,i=Math.ceil(R/8);c.gk=[];for(let a=-i+1;a<i;a++)for(let b=-i+1;b<i;b++){const k=(Math.floor(n.x/8)+a)+','+(Math.floor(n.z/8)+b);W.grid.has(k)||W.grid.set(k,[]);W.grid.get(k).push(c);c.gk.push(k)}}
const sorti=c=>{for(const k of c.gk){const l=W.grid.get(k);if(!l)continue;const i=l.indexOf(c);if(i>=0)l.splice(i,1);if(!l.length)W.grid.delete(k)}};
const CP=TL/2;
function carreau(a,b,p){const l=[],r=rngOf((a*7349+b*911)*2+(p?1:0)+5),used=[],loin=(x,z,d)=>{for(const o of used)if((o[0]-x)**2+(o[1]-z)**2<d*d)return false;used.push([x,z]);return true};
 const met=(k,x,z,s,o)=>{const h=H(x,z),v=r()*1e6|0,a1=.86+r()*.28,n={id:(p?'p':'g')+a+'_'+b+'_'+l.length,k,x,z,y:h-.05,s,rot:r()*6.28,hp:NODES[k]?.hp||1,on:true,v:v%(VAR[k]||(k=='falaise'?2:1)),c:new T.Color(a1*(.94+r()*.14),a1,a1*(.9+r()*.12)),...o};if(ARBRE[k])n.sy=.88+r()*.32;else if(NODES[k]?.r||k=='falaise'){const ce=sol2(x,z,9),ne=sol2(x,z,8);if(ce>.3)(k=="soufre"?n.c.multiplyScalar(.85):n.c.set(.2,.205,.235).multiplyScalar(a1));else if(ne>.3)n.c.set(.62,.68,.78).multiplyScalar(a1)}l.push(n);return n};
 const essais=p?300:230;for(let i=0;i<essais;i++){const x=X0+(a+r())*CP,z=Z0+(b+r())*CP,u=r(),w=r(),h=H(x,z);if(h<.35||inLake(x,z)||!libre(x,z,-2))continue;const s=slope(x,z),lv=sol2(x,z,10);if(lv>.05)continue;const ne=sol2(x,z,8),ce=sol2(x,z,9),st=sol2(x,z,11),fo=fbm(x*.016+31,z*.016+15);
  if(h<2.2){if(p){if(u<.05&&s<.4&&loin(x,z,2))met(w<.55?'branche':'galet',x,z,.8+r()*.4)}else if(u<.02&&h>1.2&&ne<.2&&loin(x,z,5))met('palmier',x,z,.8+r()*.5);continue}
  if(p){ // petites choses
   if(s>.8)continue;if(ne>.45){if(u<.035&&loin(x,z,2.5))met(w<.5?'branche':'galet',x,z,.8+r()*.4);continue}if(ce>.5){if(u<.03&&loin(x,z,3))met('galet',x,z,.8+r()*.5);continue}
   if(u<.028&&loin(x,z,2.5))met('buisson',x,z,.8+r()*.4);else if(u<(st>.4?.17:.085)&&loin(x,z,1.8))met('herbe',x,z,.8+r()*.5);else if(u<(st>.4?.18:.105)&&loin(x,z,2))met('fleur',x,z,.9+r()*.4);else if(u<.122&&loin(x,z,2))met('galet',x,z,.8+r()*.4);
   else if(u<.3&&fo>.5&&st<.4&&s<.7&&w<.5)met('fougere',x,z,.7+r()*.7,{y:h-.03,deco:1});continue}
  if(s>.62&&s<1.5&&h>3&&u<.3&&loin(x,z,6)){const e=(.4+r()*r()*1.2)*(h>30?1.35:1);met('falaise',x,z,e,{y:h-.5*e,deco:1,R:2.3*e});continue}
  if(s>.95)continue;
  if(ce>.5){if(u<.022&&loin(x,z,6))met('obsi',x,z,.8+r()*.6);else if(u<.04&&loin(x,z,6))met('soufre',x,z,.75+r()*.5);else if(u<.058&&loin(x,z,6))met('veinef',x,z,.8+r()*.5);else if(u<.15&&h<62&&loin(x,z,5))met('mort',x,z,.75+r()*.6);else if(u<.19&&loin(x,z,5))met('rocher',x,z,.5+r()*.8);continue}
  if(ne>.4){if(u<.022&&loin(x,z,6))met('veinef',x,z,.8+r()*.6);else if(u<.036&&loin(x,z,5))met('rocher',x,z,.6+r()*.8);else if(fo>.44&&u<.5&&h<72&&s<.75&&loin(x,z,3.7))met('sapin',x,z,.75+r()*.6);else if(u<.07&&s<.7&&h<80&&loin(x,z,6))met('sapin',x,z,.6+r()*.6);continue}
  if(st>.45){const oa=D(x,z,LACS2[1])<LACS2[1].R+34;if(oa&&u<.16&&loin(x,z,4.5))met('palmier',x,z,.85+r()*.6);else if(u<.02&&loin(x,z,8))met('olivier',x,z,.9+r()*.6);else if(u<.04&&loin(x,z,6))met(w<.3?'veinec':w<.42?'veinee':'rocher',x,z,.6+r()*.8);continue}
  if(fo>.48&&u<.62&&s<.72){if(loin(x,z,3.6))met(fbm(x*.03+70,z*.03)>.47?'pin':'cypres',x,z,.85+r()*.7);continue}
  if(u<.024&&loin(x,z,7))met('olivier',x,z,.85+r()*.6);else if(u<.04&&loin(x,z,6))met(w<.16?'veinec':w<.24?'veinee':'rocher',x,z,.5+r()*.8)}
 return l}
const now=()=>outil.now();
function ouvre(M,k,p){const [a,b]=k.split(',').map(Number),l=carreau(a,b,p);for(const n of l){loge(n,n.v);if(n.deco){n.on=!occupe(n);setNode(n,n.on);if(n.R){n.bl={x:n.x,z:n.z,y:n.y,r:n.R,on:n.on,k:'_'};bloque(n,n.bl)}continue}
  W.n2.set(n.id,n);const gk=Math.floor(n.x/8)+','+Math.floor(n.z/8);W.grid.has(gk)||W.grid.set(gk,[]);W.grid.get(gk).push(n);n.gk=[gk];
  const b0=perdus.get(n.id),oc=occupe(n);if(b0!=null)perdus.delete(n.id);if(b0>now()||oc){n.back=Math.max(b0||0,oc?now()+720:0);setNode(n,false)}else setNode(n,true)}M.set(k,l)}
function ferme(M,k){for(const n of M.get(k)){rend(n);if(n.bl)sorti(n.bl);if(n.deco)continue;sorti(n);W.n2.delete(n.id);if(!n.on)perdus.set(n.id,n.back||0)}M.delete(k)}
// ---- herbe : un petit stock de carrés, recyclés au fil de la marche
const M4=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S3=new T.Vector3(),Y=new T.Vector3(0,1,0),cc=new T.Color(),nul=new T.Matrix4().makeScale(0,0,0);let C4,TLH={h:[.95,.42],s:[.85,.72],p:[.62,.62],l:[.75,.62]};
function touffes(){const g=touffeHerbe(q.croix),n=Math.ceil(Math.PI*((q.grassFar+18)/GC)**2)+3;C4={h:cel('herbe'),s:cel('sec'),p:cel('pavot'),l:cel('lavande')};for(let i=0;i<n;i++){const ge=new T.BufferGeometry();for(const k in g.attributes)ge.setAttribute(k,g.attributes[k]);ge.setIndex(g.index);const m=new T.InstancedMesh(ge,GMAT,q.grass);ge.setAttribute('cel',new T.InstancedBufferAttribute(new Float32Array(q.grass*4),4));m.setColorAt(0,cc.set('#fff'));m.count=0;m.receiveShadow=true;m.matrixAutoUpdate=false;m.boundingSphere=new T.Sphere(new T.Vector3(),GC);m.visible=false;scene.add(m);const c={h:1,ms:[m],x:1e6,z:1e6,far:q.grassFar-14,k:null,fl:[]};herbe.push(c);W.chunks.push(c)}}
function seme(c,i,j){const m=c.ms[0],r=rngOf(i*5113+j*77+9),ce=m.geometry.attributes.cel.array;let n=0,y0=1e9,y1=-1e9;c.fl.length=0;c.k=cl(i,j);c.x=(i+.5)*GC;c.z=(j+.5)*GC;const bat=bat2.filter(s=>Math.abs(s.x-c.x)<GC&&Math.abs(s.z-c.z)<GC&&s.sol);
 for(let a=0;a<q.grass;a++){const x=(i+r())*GC,z=(j+r())*GC,u=r(),v=r(),e=r(),f=r(),g=r(),h=H(x,z);if(h<1.7||inLake(x,z))continue;const ro=sol2(x,z,2),ne=sol2(x,z,8),ce_=sol2(x,z,9),st=sol2(x,z,11);if(ro>.55||sol2(x,z,10)>.02||W.sur(x,z)>40||!libre(x,z,-2))continue;if(ce_>.35&&u>.03||ne>.3&&u>.09)continue;const te=sol2(x,z,3);if(te>.5&&u>.42&&st<.5)continue;if(sol2(x,z,0)>.5&&u>.22)continue;if(u<sol2(x,z,4)*.8)continue;if(bat.some(s=>Math.abs(s.x-x)<1.6&&Math.abs(s.z-z)<1.6))continue;
  const fl=fbm(x*.045+33,z*.045+8,3),k=ne>.3||ce_>.35?'s':fl>.56&&v<(fl-.5)*(st>.4?2:4)?(noise(x*.02+7,z*.02+71)>.47?'l':'p'):v<.05+st*.72?'s':'h',s=.7+e*.6,[w,hh]=TLH[k],t=.82+f*.3;
  m.setMatrixAt(n,M4.compose(P.set(x,h,z),Q.setFromAxisAngle(Y,g*6.28),S3.set(s*w,s*hh*(.8+f*.5)*(st>.4&&k=='s'?1.15:1),s*w)));ce.set(C4[k],n*4);m.setColorAt(n,k=='h'?cc.setRGB((.72+st*.5)*t,.82*t,.6*t):ne>.3?cc.setRGB(1.05*t,1.1*t,1.2*t):cc.setRGB(t,t,t));if((k=='p'||k=='l')&&e<.1)c.fl.push([x,h,z]);y0=Math.min(y0,h);y1=Math.max(y1,h);n++}
 m.count=n;m.visible=n>0;m.boundingSphere.center.set(c.x,(y0+y1)/2||0,c.z);m.boundingSphere.radius=18+(y1-y0)/2||18;for(const b of[m.instanceMatrix,m.instanceColor,m.geometry.attributes.cel])b.needsUpdate=true}
// ---- à chaque image : un peu de calcul, un peu de décor, dans l'ordre de ce qui est le plus proche
function liste(p){plan=[];bat2=outil.batis();const f=W.wu.fogF.value+70;
 for(let b=0;b<TN;b++)for(let a=0;a<TN;a++){const k=cl(a,b);if(vides.has(k))continue;const dx=Math.max(0,Math.abs(X0+(a+.5)*TL-p.x)-TL/2),dz=Math.max(0,Math.abs(Z0+(b+.5)*TL-p.z)-TL/2),d=Math.hypot(dx,dz),m=sols.get(k);if(d>f+60){if(m){scene.remove(m);m.geometry.dispose();sols.delete(k)}continue}if(d>f)continue;const st=voulu(d);if(!m||m.st!=st&&(m.st>st||voulu(d-30)!=m.st))plan.push([d-(m?60:300),()=>tuile(k,st)])}
 for(const [M,R,pp]of[[gros,LG,0],[petit,LP+20,1]]){for(const k of[...M.keys()]){const [a,b]=k.split(',').map(Number);if(D(X0+(a+.5)*CP,Z0+(b+.5)*CP,p)>R+CP*1.5)ferme(M,k)}const n=Math.ceil(R/CP)+1,ia=Math.floor((p.x-X0)/CP),ib=Math.floor((p.z-Z0)/CP);for(let b=ib-n;b<=ib+n;b++)for(let a=ia-n;a<=ia+n;a++){if(a<0||b<0||a>=TN*2||b>=TN*2)continue;const k=cl(a,b),d=D(X0+(a+.5)*CP,Z0+(b+.5)*CP,p);if(d<R+CP*.6&&!M.has(k))plan.push([pp?d-80:d,()=>M.has(k)||ouvre(M,k,pp)])}}
 const R=q.grassFar+4,n=Math.ceil(R/GC),ia=Math.floor(p.x/GC),ib=Math.floor(p.z/GC),la=new Set();for(let b=ib-n;b<=ib+n;b++)for(let a=ia-n;a<=ia+n;a++)if(D((a+.5)*GC,(b+.5)*GC,p)<R+10&&a*GC<OUEST)la.add(cl(a,b));
 const pris=new Set(herbe.map(c=>c.k)),lib=herbe.filter(c=>!la.has(c.k));for(const k of la)if(!pris.has(k)&&lib.length){const c=lib.pop(),[a,b]=k.split(',').map(Number);plan.push([D((a+.5)*GC,(b+.5)*GC,p)-20,()=>seme(c,a,b)])}
 plan.sort((a,b)=>b[0]-a[0])}
let sale=false;export function pas(p,dt,att){montre3(p,W.sky.visible);if(!pret2()){const v=avance(att||(p.x<-150?5:2));if(v<1)return}if(!fini)pose();const jour=W.wu.day.value,ciel=W.sky.visible;lu.jour.value=jour;lu.voile.value=W.su.voile.value;const vu=ciel&&p.x>-2600;for(const m of loinM)m.visible=vu;fumee.visible=vu;lave.visible=ciel&&D(p.x,p.z,VOLCAN)<600;lacsM.forEach((m,i)=>m.visible=ciel&&D(p.x,p.z,LACS2[i])<700);
 const loin1=Math.hypot(p.x,p.z)>860;if(ciel)for(const s of W.sols)s.visible=!loin1;
 const act=ciel&&p.x<-130&&p.x>-2700;if(!act){if(sols.size||gros.size)vide();return}
 if(!herbe.length)touffes();if((pt-=dt)<=0){pt=.3;liste(p);W.fl2=herbe.flatMap(c=>c.k?c.fl:[])}
 const t=performance.now(),mx=att||(q.lod>45?4:3);while(plan.length&&performance.now()-t<mx)plan.pop()[1]()}
// tout charger d'un coup, derrière un fondu
export function pret(p){let i=0;while(!fini&&i++<9)pas(p,0,1e9);for(i=0;i<3;i++){pt=0;pas(p,1,1e9)}}
export const enAttente=()=>plan.length,charge=()=>pret2();
function vide(){for(const M of[gros,petit])for(const k of[...M.keys()])ferme(M,k);for(const m of sols.values()){scene.remove(m);m.geometry.dispose()}sols.clear();plan=[];for(const c of herbe){c.k=null;c.x=c.z=1e6;c.ms[0].visible=false;c.ms[0].count=0;c.fl.length=0}}
// autre partie : on repart d'un terrain vierge, moins ce qui a déjà été récolté
export function raz(lost,t){vide();perdus.clear();pt=0;for(const id in lost||{})if(!W.nodes[id])perdus.set(id,t+lost[id])}
export function manque(o,t){for(const [id,b]of perdus)if(b>t)o[id]=Math.round(b-t);else perdus.delete(id);for(const n of W.n2.values())if(!n.on)o[n.id]=Math.round((n.back||t)-t);return o}
export const etat=()=>({sols:sols.size,gros:gros.size,petit:petit.size,n:W.n2.size,herbe:herbe.length,plan:plan.length,pots:Object.values(pots).flat().length});

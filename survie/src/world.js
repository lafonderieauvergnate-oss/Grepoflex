// Île : relief, sol texturé, mer, ciel, végétation instanciée.
import * as T from '../lib/three.module.js';
import {NODES} from './data.js';
import {nodeMs} from './models.js';
import {serie,place as range} from './series.js';
import {nodeParts,VAR,ARBRE,touffeHerbe,fougere,falaise,pilier,cel} from './flore.js';
import {GMAT,U0,portee} from './matieres.js';
import {TEX} from '../assets/liste.js';
// brume : posée avant l'étalonnage des couleurs, dorée du côté du soleil
const SC_=T.ShaderChunk;
SC_.fog_pars_vertex='#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogV;\n#endif';SC_.fog_vertex='#ifdef USE_FOG\n vFogDepth=length(mvPosition.xyz);vFogV=mvPosition.xyz;\n#endif';
SC_.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogV;uniform float fogNear;uniform float fogFar;\n#endif';
SC_.fog_fragment='';
SC_.tonemapping_fragment=`#ifdef USE_FOG
 {float ff=clamp((vFogDepth-fogNear)/(fogFar-fogNear),0.,1.);ff=1.-exp(-ff*ff*3.2-ff*.55);vec3 fc=fogColor;
 #if (defined(LAMBERT)||defined(PHONG))&&NUM_DIR_LIGHTS>0
  fc+=directionalLights[0].color*pow(max(dot(normalize(vFogV),directionalLights[0].direction),0.),10.)*.05;
 #endif
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
#endif
`+SC_.tonemapping_fragment;
export const SEA=0,SIZE=480,N=240,CELL=SIZE/N;
export function rngOf(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f+i*17,y*f+i*9);a*=.5;f*=2}return s};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const PLACES={
 lac:{x:-22,z:42,r:24,h:7,n:'Lac'},ouest:{x:-112,z:52,r:17,h:9,n:'Camp de l\'ouest',camp:1},est:{x:122,z:34,r:17,h:8,n:'Camp de l\'est',camp:1},nord:{x:24,z:-138,r:17,h:9,n:'Camp du nord',camp:1},
 sanct:{x:98,z:-88,r:27,h:17,n:'Sanctuaire'}
};
export const LAKE=6.3;
function rawH(x,z){
 const a=Math.atan2(z,x),r=Math.hypot(x,z)/(192+22*Math.sin(a*3+1)+14*Math.sin(a*5)),e=1-r+(fbm(x*.012+5,z*.012+3)-.47)*.35;
 let h=e<0?e*34:e*20+Math.min(e*4,1)*(fbm(x*.02+40,z*.02+7)-.42)*16;
 if(e>0&&e<.1)h=e*12*(1-ss(.04,.1,e))+h*ss(.04,.1,e);
 const m=Math.hypot(x+58,z+82);h+=ss(88,0,m)*46*(0.75+.5*fbm(x*.035,z*.035))+ss(60,10,m)*(fbm(x*.09,z*.09)-.5)*16*(e>0?1:0);
 for(const k in PLACES){const p=PLACES[k],d=Math.hypot(x-p.x,z-p.z);h+=(p.h-h)*ss(p.r+22,p.r,d)}
 const l=PLACES.lac,d=Math.hypot(x-l.x,z-l.z)+(fbm(x*.06,z*.06)-.5)*10;h-=ss(19,8,d)*4.2;
 return Math.max(h,-16);
}
const HF=new Float32Array((N+1)*(N+1));
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)HF[j*(N+1)+i]=rawH(i*CELL-SIZE/2,j*CELL-SIZE/2);
// sous terre, loin au large, un autre relief prend le relais (voir antre.js)
// clés des grilles de voisinage : un nombre par case, bien plus vite qu'un texte
export const KI=(i,j)=>(i+2048)*8192+j+4096,KG=(x,z)=>KI(Math.floor(x/8),Math.floor(z/8));
let dessous=null,ouest=null,large=null;export const relief=f=>{dessous=f},relief2=f=>{ouest=f},relief3=f=>{large=f};
// deux petites îles au large, au nord et au sud (voir terre3.js) : centre, demi-côté de leur grille
export const AU_LARGE={emporia:{x:130,z:-600},drepane:{x:50,z:620}},DEMI3=140;
export function H(x,z){
 if(x>700&&dessous)return dessous(x,z);if(x<-450)return ouest?ouest(x,z):-16;
 let u=(x+SIZE/2)/CELL,v=(z+SIZE/2)/CELL;if(u<0||v<0||u>=N||v>=N)return large?large(x,z):-16;
 const i=u|0,j=v|0,k=j*(N+1)+i;u-=i;v-=j;const a=HF[k],d=HF[k+1],b=HF[k+N+1],c=HF[k+N+2];
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
export const slope=(x,z)=>Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2;
let lacs2=null;export const lac2=f=>{lacs2=f};
export const inLake=(x,z)=>x<-450?!!lacs2&&lacs2(x,z):(x-PLACES.lac.x)**2+(z-PLACES.lac.z)**2<900&&H(x,z)<LAKE;
export const waterAt=(x,z)=>inLake(x,z)?LAKE:SEA;
export const SPAWN=(()=>{for(let z=235;z>0;z--)if(H(8,z)>.9)return{x:8,z:z-2};return{x:0,z:0}})();

// ---- textures : dessinées par le code, remplacées par assets/ si une image est listée
const loader=new T.TextureLoader();
function canvasTex(base,vary,kind){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rngOf(base[0]*7+base[1]);
 g.fillStyle=`rgb(${base})`;g.fillRect(0,0,256,256);
 const dot=(x,y,w,h,f,a)=>{g.fillStyle=f;for(const ox of[-256,0,256])for(const oy of[-256,0,256]){if(x+ox>-60&&x+ox<316&&y+oy>-60&&y+oy<316){g.save();g.translate(x+ox,y+oy);g.rotate(a);g.beginPath();g.ellipse(0,0,w,h,0,0,7);g.fill();g.restore()}}};
 for(let i=0;i<kind.n;i++){const v=(r()-.5)*vary;dot(r()*256,r()*256,kind.w*(.4+r()),kind.h*(.4+r()),`rgba(${base.map(b=>Math.round(b+v))},${kind.a})`,r()*6.3)}
 return new T.CanvasTexture(c);
}
export function getTex(k,mk){const t=TEX[k]?loader.load('./assets/'+TEX[k]):mk();t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// densité de forêt (0 à 1), partagée par le sol, les fougères et l'herbe
export const foret=(x,z,h)=>ss(.45,.54,fbm(x*.022+11,z*.022+5))*ss(2.4,4,h)*ss(22,16,h);
export function makeWorld(scene,q){
 const W={nodes:[],grid:new Map(),chunks:[]};
 // --- sol
 const V=(N+1)*(N+1),pos=new Float32Array(V*3),wt=new Float32Array(V*4),wf=new Float32Array(V),col=new Float32Array(V*3),idx=new Uint32Array(N*N*6);
 for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
  const x=i*CELL-SIZE/2,z=j*CELL-SIZE/2,h=HF[k],s=slope(x,z),n=fbm(x*.05,z*.05);
  pos.set([x,h,z],k*3);
  let sand=ss(2.6,1.2,h+n*1.4),rock=ss(.62,.95,s)+ss(26,38,h+n*8)*.8,dirt=ss(.55,.68,fbm(x*.04+90,z*.04+20))*.8;
  for(const p in PLACES)if(p!='lac')dirt=Math.max(dirt,ss(PLACES[p].r+3,PLACES[p].r-5,Math.hypot(x-PLACES[p].x,z-PLACES[p].z))*.9);
  if(Math.hypot(x+22,z-42)<32)sand=Math.max(sand,ss(LAKE+.8,LAKE+.1,h));
  rock=Math.min(1,rock);sand*=1-rock;dirt*=(1-rock)*(1-sand);wt.set([sand,Math.max(0,1-sand-rock-dirt),rock,dirt],k*4);
  wf[k]=foret(x,z,h);const v=.82+n*.4,dry=fbm(x*.015+3,z*.015+60);col.set([v*(1+.25*(dry-.45)),v,v*(1-.2*(dry-.45))],k*3);
 }
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;idx[k++]=a;idx[k++]=a+N+1;idx[k++]=a+1;idx[k++]=a+N+1;idx[k++]=a+N+2;idx[k++]=a+1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('wt',new T.BufferAttribute(wt,4));g.setAttribute('wf',new T.BufferAttribute(wf,1));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
 const tx={tS:getTex('sable',()=>canvasTex([226,200,150],36,{n:900,w:3,h:2,a:.5})),tG:getTex('herbe',()=>canvasTex([112,142,62],64,{n:1700,w:7,h:1.6,a:.5})),tR:getTex('roche',()=>canvasTex([150,140,128],56,{n:260,w:26,h:12,a:.35})),tD:getTex('terre',()=>canvasTex([164,124,84],44,{n:500,w:8,h:5,a:.4})),tF:getTex('foret',()=>canvasTex([120,90,60],44,{n:500,w:8,h:5,a:.4}))};
 const tV=getTex('vagues',()=>canvasTex([128,128,128],60,{n:300,w:12,h:12,a:.4}));tV.colorSpace=T.NoColorSpace;tx.tV=tV;tx.tP=getTex('paves',()=>canvasTex([150,140,128],56,{n:260,w:26,h:12,a:.35}));
 // carte des pavés : R rues, G places ; elle se fond dans l'herbe pierre par pierre
 // une carte par île ; sur la deuxième, elle se centre sur la première rue tracée
 const PM=1024,carte=()=>{const d=new Uint8Array(PM*PM*2),m=new T.DataTexture(d,PM,PM,T.RGFormat);m.magFilter=m.minFilter=T.LinearFilter;m.needsUpdate=true;return{d,m,c:new T.Vector2(),u:0}},pv1=carte();let pv2=null,pv3=null;tx.mR=pv1.m;W.pave2=()=>pv2||(pv2=carte());
 // les cités du large partagent une troisième carte, repeinte autour de celle dont on approche
 W.pave3=(c,l)=>{pv3||(pv3=carte());if(c){pv3.u=1;pv3.d.fill(0);pv3.c.set(c.x,c.z);for(const r of l)peindre(pv3,r.length==3?[r[0]-c.x,r[1]-c.z,r[2]]:[r[0]-c.x,r[1]-c.z,r[2]-c.x,r[3]-c.z]);pv3.m.needsUpdate=true}return pv3};
 W.pave=(l,tout)=>{if(tout){for(const o of[pv1,pv2])if(o){o.d.fill(0);o.u=0;o.m.needsUpdate=true}}for(const r0 of l){let r=r0,o=pv1;if(r[0]<-450){o=W.pave2();if(!o.u){o.u=1;o.c.set(Math.round(r[0]),Math.round(r[1]))}r=r.length==3?[r[0]-o.c.x,r[1]-o.c.y,r[2]]:[r[0]-o.c.x,r[1]-o.c.y,r[2]-o.c.x,r[3]-o.c.y]}peindre(o,r)}};
 const peindre=(o,r)=>{const pd=o.d,mR=o.m,q=v=>(v/SIZE+.5)*PM-.5,u=v=>(v+.5)/PM*SIZE-SIZE/2;const D=r.length==3,R=D?r[2]:1.35,X=D?[r[0],r[0]]:[r[0],r[2]],Z=D?[r[1],r[1]]:[r[1],r[3]],a=X[1]-X[0],b=Z[1]-Z[0],L=a*a+b*b||1;
  for(let j=Math.max(0,Math.floor(q(Math.min(...Z)-R-1)));j<=Math.min(PM-1,q(Math.max(...Z)+R+1));j++)for(let i=Math.max(0,Math.floor(q(Math.min(...X)-R-1)));i<=Math.min(PM-1,q(Math.max(...X)+R+1));i++){const x=u(i),z=u(j),t=Math.min(1,Math.max(0,((x-X[0])*a+(z-Z[0])*b)/L)),d=Math.hypot(x-X[0]-a*t,z-Z[0]-b*t),k=(j*PM+i)*2+(D?1:0);pd[k]=Math.max(pd[k],255*ss(R+.35,R-.45,d))}mR.needsUpdate=true};
 W.sur=(x,z)=>{let pd=pv1.d;if(x<-450){if(!pv2||!pv2.u)return 0;pd=pv2.d;x-=pv2.c.x;z-=pv2.c.y}else if(z<-300||z>300){if(!pv3||!pv3.u)return 0;pd=pv3.d;x-=pv3.c.x;z-=pv3.c.y}if(Math.abs(x)>240||Math.abs(z)>240)return 0;const i=Math.round((x/SIZE+.5)*PM-.5),j=Math.round((z/SIZE+.5)*PM-.5),k=(j*PM+i)*2;return Math.max(pd[k]||0,pd[k+1]||0)};
 const wt_={value:0},matSol=(deux,lacs,pav)=>{const mat=new T.MeshLambertMaterial({vertexColors:true});if(deux)mat.defines={ILE2:1};
 mat.onBeforeCompile=s=>{for(const k in tx)s.uniforms[k]={value:tx[k]};s.uniforms.mR={value:pav.m};s.uniforms.pc={value:pav.c};s.uniforms.t=wt_;s.uniforms.fin=U0.fin;s.uniforms.lac={value:lacs};
  s.vertexShader='#ifdef ILE2\nattribute vec4 bi;varying vec3 vBi;\n#endif\nattribute vec4 wt;attribute float wf;varying vec4 vWt;varying float vWf;varying vec3 vPw,vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWt=wt;vWf=wf;vPw=position;vNw=normal;\n#ifdef ILE2\nvBi=bi.xyz;vWf=bi.w;\n#endif');
  s.fragmentShader=`uniform sampler2D tS,tG,tR,tD,tF,tV,tP,mR;uniform float t,fin;uniform vec4 lac[2];uniform vec2 pc;varying vec4 vWt;varying float vWf;varying vec3 vPw,vNw;float gH;vec3 gLa=vec3(0.);
  #ifdef ILE2
  varying vec3 vBi;
  #endif
  // chaque matière n'est lue que là où elle se voit (le bord des tests tombe où son poids est presque nul)
  vec3 two(sampler2D q,vec2 p,float k){return mix(texture2D(q,p*.24*k).rgb,texture2D(q,vec2(p.y,-p.x)*.061*k).rgb,.38);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vPw.xz;vec3 m1=texture2D(tV,p*.0043).rgb,m2=texture2D(tV,p*.017+.3).rgb;float ma=m1.b*.6+m2.b*.4;
   vec4 w=vWt;float wF=w.y*vWf;w.y-=wF;vec2 pm=texture2D(mR,(p-pc)/480.+.5).rg;float pv=max(pm.r,pm.g);bool pa_=pv>.02;
   vec3 sa=vec3(0.),gr=sa,rk=sa,di=sa,fo=sa;
   if(w.z>.015){vec3 nb=pow(abs(vNw),vec3(5.));nb/=nb.x+nb.y+nb.z;rk=two(tR,p,.6)*nb.y;if(nb.x>.01)rk+=texture2D(tR,vPw.zy*.13).rgb*nb.x;if(nb.z>.01)rk+=texture2D(tR,vPw.xy*.13).rgb*nb.z;
    vec3 rg=texture2D(tR,vec2(p.x+p.y*.6,vPw.y*2.2)*.028).rgb;float cr=dot(rg,vec3(.333));rk=pow(rk,vec3(1.35))*(.25+cr*cr*2.1)*vec3(1.12,1.07,1.0)*1.25;rk=mix(rk,rk*vec3(.62,.72,.42)*1.1,smoothstep(.55,.7,m2.b)*smoothstep(.72,.9,vNw.y)*.8);}
   if(w.x>.015){sa=two(tS,p,1.);sa=mix(vec3(dot(sa,vec3(.33))),sa,.6)*vec3(1.27,1.26,1.27);}
   if(w.y>.015||pa_)gr=two(tG,p,1.)*mix(vec3(1.3,1.38,1.0),vec3(1.85,1.55,.9),smoothstep(.42,.6,ma));
   if(wF>.015)fo=two(tF,p,1.)*vec3(1.05,1.1,1.05);if(w.w>.015||pa_)di=two(tD,p,1.)*vec3(.86,.97,1.08);
   vec4 hh=vec4(dot(sa,vec3(.4)),dot(gr,vec3(.9)),dot(rk,vec3(.55)),dot(di,vec3(.5)));vec4 q=w*(.25+hh);float qf=wF*(.25+dot(fo,vec3(.7)));float mx=max(max(max(q.x,q.y),max(q.z,q.w)),qf)-.1;q=max(q-mx,0.);qf=max(qf-mx,0.);float su=q.x+q.y+q.z+q.w+qf;q/=su;qf/=su;
   vec3 c=sa*q.x+gr*q.y+rk*q.z+di*q.w+fo*qf;
   if(pa_){vec3 pa=mix(texture2D(tP,p*.33).rgb*vec3(1.22,1.17,1.1),texture2D(tP,p.yx*.25+.37).rgb*vec3(1.5,1.42,1.27),step(pm.r*.8,pm.g));float hp=clamp(dot(pa,vec3(.333))*1.7,0.,1.);pa=mix(pa,gr*.42+di*.25,smoothstep(.5,.24,hp)*.75);c=mix(c,pa,smoothstep(.3,.42,pv-.55*(1.-hp)+(ma-.5)*.25+pv*pv*.35));}
   #ifdef ILE2
   {float hc=dot(c,vec3(.333));
    if(vBi.y>.01){vec3 ce=two(tD,p,.8);float g=dot(ce,vec3(.333));ce=mix(vec3(g),ce,.18)*vec3(.235,.215,.225);c=mix(c,ce+dot(rk,vec3(.333))*vec3(.10,.095,.10),smoothstep(.12,.6,vBi.y+(ma-.5)*.6));}
    if(vBi.x>.01){c=mix(c,vec3(hc)*vec3(.86,.95,1.08),w.z*vBi.x*.85);float nv=smoothstep(.28,.62,vBi.x+(ma-.5)*.55-hc*.35*(1.-vBi.x)-smoothstep(.55,1.,w.z)*(.55+hc));vec3 sn=vec3(.80,.87,.97)*(.80+.22*m2.b+.16*ma);c=mix(c,sn,nv);}
    if(vBi.z>.01){float a1=texture2D(tV,p*.05+vec2(0.,t*.004)).b,a2=texture2D(tV,p.yx*.13-t*.003).b,fl=smoothstep(.30,.62,vBi.z+(a1-.5)*.5),ve=pow(1.-abs(a1-a2)*1.6,7.);c=mix(c,vec3(.045,.032,.03)*(1.+a2),fl);gLa=(vec3(1.,.20,.02)*ve*2.6+vec3(1.,.62,.15)*pow(ve,5.)*2.2)*fl*(.75+.25*sin(t*.7+a1*12.));}}
   #endif
   gH=dot(c,vec3(.333));
   c*=.82+.36*ma;float wet=smoothstep(.75+sin(t*.55+ma*9.)*.16,.1,vPw.y);c*=mix(vec3(1.),vec3(.62,.57,.5),wet);
   float pr=vPw.y<0.?-vPw.y:(distance(p,lac[0].xy)<lac[0].z?lac[0].w-vPw.y:distance(p,lac[1].xy)<lac[1].z?lac[1].w-vPw.y:-1.);if(pr>0.&&pr<7.){float k1=texture2D(tV,p*.09+t*.012).b,k2=texture2D(tV,p*.11-t*.014+.5).b;float ca=pow(1.-abs(k1-k2),14.);c*=1.+ca*1.3*smoothstep(0.,.5,pr)*smoothstep(7.,1.,pr);}
   diffuseColor.rgb*=c;`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gLa;')};return mat},mat=matSol(0,[new T.Vector4(PLACES.lac.x,PLACES.lac.z,30,LAKE),new T.Vector4(0,0,0,0)],pv1);W.matSol=matSol;
 // le sol est découpé en carrés : ceux du dos du joueur et des grands fonds ne sont pas dessinés, ceux du loin sont simplifiés (bord intact : pas de fente)
 W.sols=[];const TU=8,TC=N/TU;for(let a=0;a<TU;a++)for(let b=0;b<TU;b++){const ix=new idx.constructor(TC*TC*6);let k=0,lo=1e9,hi=-1e9;for(let j=0;j<TC;j++)for(let i=0;i<TC;i++){const o=((a*TC+j)*N+b*TC+i)*6;for(let c=0;c<6;c++)ix[k++]=idx[o+c];const y=HF[(a*TC+j)*(N+1)+b*TC+i];lo=Math.min(lo,y);hi=Math.max(hi,y)}
  const s=new T.BufferGeometry();for(const n in g.attributes)s.setAttribute(n,g.attributes[n]);if(hi<-8.5){s.dispose();continue}const pr=new T.BufferAttribute(ix,1),gros=[],B=(j,i)=>(a*TC+j)*(N+1)+b*TC+i;for(let j=0;j<TC;j+=2)for(let i=0;i<TC;i+=2){const p=B(j,i),q=B(j,i+2),r=B(j+2,i+2),t=B(j+2,i),m=B(j+1,i+1);if(i&&j&&i+2<TC&&j+2<TC){gros.push(p,t,q,t,r,q);continue}for(const [u,v,w,x]of[[p,t,B(j+1,i),!i],[t,r,B(j+2,i+1),j+2>=TC],[r,q,B(j+1,i+2),i+2>=TC],[q,p,B(j,i+1),!j]])x?gros.push(u,w,m,w,v,m):gros.push(u,v,m)}const lo2=new T.BufferAttribute(new idx.constructor(gros),1);s.setIndex(pr);const w=TC*CELL;s.boundingSphere=new T.Sphere(new T.Vector3((b+.5)*w-SIZE/2,(lo+hi)/2,(a+.5)*w-SIZE/2),Math.hypot(w*.71,(hi-lo)/2+4));const m=new T.Mesh(s,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=2;scene.add(m);m.leger=v=>{const i=v?lo2:pr;if(s.index!==i)s.index=i};W.sols.push(m)}
 // --- mer (la profondeur vient du relief : lagon clair et écume au bord)
 const hd=new Float32Array(V);hd.set(HF);const ht=new T.DataTexture(hd,N+1,N+1,T.RedFormat,T.FloatType);ht.magFilter=ht.minFilter=T.NearestFilter;ht.needsUpdate=true;
 const top={value:new T.Color()},wu=W.wu={t:wt_,ht:{value:ht},ht2:{value:ht},on2:{value:0},ht3:{value:ht},ht4:{value:ht},on3:{value:0},tV:{value:tV},top,sun:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color('#fff')},day:{value:1},fogC:{value:new T.Color()},fogN:{value:90},fogF:{value:560},lvl:{value:0}};U0.vent=wt_;
 const wm=lvl=>new T.ShaderMaterial({transparent:true,uniforms:{...wu,lvl:{value:lvl}},vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D ht,ht2,ht3,ht4,tV;uniform float t,day,fogN,fogF,lvl,on2,on3;uniform vec3 sun,sunC,fogC,top;varying vec3 w;
  float lis(sampler2D q,vec2 u,float n){if(u.x<0.||u.y<0.||u.x>n||u.y>n)return -16.;vec2 i=floor(u),f=u-i;float s=1./(n+1.);
   #define S(a,b) texture2D(q,(i+vec2(a,b)+.5)*s).r
   return mix(mix(S(0.,0.),S(1.,0.),f.x),mix(S(0.,1.),S(1.,1.),f.x),f.y);}
  float hh(vec2 p){if(on3>.5&&p.x>-450.){if(p.y<-300.)return lis(ht3,(p-vec2(${AU_LARGE.emporia.x}.,${AU_LARGE.emporia.z}.)+${DEMI3}.)/2.,${DEMI3}.);if(p.y>300.)return lis(ht4,(p-vec2(${AU_LARGE.drepane.x}.,${AU_LARGE.drepane.z}.)+${DEMI3}.)/2.,${DEMI3}.);}return p.x<-450.?(on2>.5?lis(ht2,(p+vec2(1350.,0.)+850.)/1700.*512.,512.):-16.):lis(ht,(p/${SIZE}.+.5)*${N}.,${N}.);}
  void main(){vec2 p=w.xz;vec3 v=cameraPosition-w;float D=length(v);v/=D;
   vec3 a=texture2D(tV,p*.021+vec2(t*.011,t*.006)).rgb,b=texture2D(tV,p.yx*.058+vec2(-t*.017,t*.012)).rgb,c0=texture2D(tV,p*.19+vec2(t*.035,-t*.028)).rgb;
   float d0=lvl-hh(p),d=d0+(a.b-.5)*.18+sin(t*.55+(a.b+b.b)*3.)*.07*smoothstep(1.5,.2,d0);if(d0<-.12||d<0.)discard;
   float am=lvl>1.?.35:1.;vec2 nn=((a.rg-.5)*1.1+(b.rg-.5)*.8+(c0.rg-.5)*.7*smoothstep(60.,5.,D))*am*(.35+.65*smoothstep(0.,2.5,d0));nn*=mix(.5,.22,smoothstep(20.,260.,D));vec3 n=normalize(vec3(nn.x,1.,nn.y));
   float nv=max(dot(n,v),0.),fr=.03+.97*pow(1.-nv,5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
   vec3 sk=mix(fogC,top,pow(clamp(r.y,0.,1.),.55));float rs=max(dot(r,sun),0.);sk+=sunC*pow(rs,24.)*.22*day;
   vec3 prof=mix(vec3(.10,.50,.47),mix(vec3(.02,.24,.34),vec3(.008,.085,.19),smoothstep(5.,14.,d0)),smoothstep(.6,6.,d0));if(lvl>1.)prof=mix(vec3(.10,.30,.24),vec3(.02,.12,.13),smoothstep(.3,3.5,d0));
   prof+=vec3(.02,.13,.11)*max(a.b+b.b-1.05,0.)*1.6;vec3 c=prof*(.07+.93*day)*(.65+.35*sunC);
   c=mix(c,sk,clamp(fr,0.,.92));c+=sunC*(pow(rs,700.)*9.+pow(rs,130.)*.5)*max(day,.25);
   float br=c0.b*.55+b.b*.45,ph=d0*3.4-t*.75+a.b*4.;float li=smoothstep(.72,1.,sin(ph))*smoothstep(1.9,.25,d0)*smoothstep(.36,.62,br);float bo=smoothstep(.30,.0,d)*smoothstep(.22,.5,br+.18);float mo=lvl>1.?0.:smoothstep(.70,.86,a.b*.6+b.b*.4)*smoothstep(.5,.7,br)*.45;
   float foam=clamp(li*.75+bo*.95+mo,0.,1.);if(lvl>1.)foam*=.35;c=mix(c,vec3(.93,.97,1.)*(.1+.9*day)*(.55+.45*sunC),foam);
   float al=clamp(smoothstep(0.,2.6,d0)*.72+.16+fr*.8,0.,.97);al=max(al*smoothstep(0.,.10,d),foam);
   float fg=clamp((D-fogN)/(fogF-fogN),0.,1.);fg=1.-exp(-fg*fg*3.2-fg*.55);vec3 fc=fogC+sunC*pow(max(dot(-v,sun),0.),10.)*.16*day;c=mix(c,fc,fg);
   gl_FragColor=vec4(c,mix(al,1.,fg));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const sea=new T.Mesh(new T.PlaneGeometry(1600,1600).rotateX(-Math.PI/2),wm(0));scene.add(sea);W.sea=sea;
 const lake=new T.Mesh(new T.CircleGeometry(30,40).rotateX(-Math.PI/2),wm(LAKE));lake.position.set(PLACES.lac.x,LAKE,PLACES.lac.z);scene.add(lake);
 W.eau=wm;W.tV=tV;
 // --- ciel
 const su=W.su={top,bot:{value:new T.Color()},sun:wu.sun,sunC:wu.sunC,night:{value:0},t:wu.t,cou:{value:0},voile:{value:0},sombre:{value:0}};
 const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:su,vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}`,
  fragmentShader:`uniform vec3 top,bot,sun,sunC;uniform float night,t,cou,voile,sombre;varying vec3 d;
  float R(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){mat2 m=mat2(1.6,1.2,-1.2,1.6);float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=m*p+3.1;a*=.5;}return s;}
  void main(){vec3 n=normalize(d);float jr=1.-night;vec3 c=mix(bot,top,pow(clamp(n.y,0.,1.),.55));float s=max(dot(n,sun),0.);
   float bas=smoothstep(.42,.04,abs(sun.y))*jr;c=mix(c,vec3(1.,.36,.10)*1.15,bas*exp(-max(n.y,0.)*4.2)*(.28+.62*pow(s,3.)));c=mix(c,vec3(.95,.42,.38),bas*exp(-abs(n.y-.28)*5.)*.28);c+=sunC*(pow(s,10.)*.16+pow(s,90.)*.35)*jr;c+=mix(vec3(1.,.93,.8),vec3(1.,.5,.16),bas)*smoothstep(.99955,.9998,s)*14.*jr;
   if(n.y>.015){vec2 p=n.xz/(n.y+.16)*1.15+vec2(t*.0045,t*.002);float w=fb(p*.45+7.),k=fb(p*1.25);float cv=smoothstep(.50-cou*.42,.80-cou*.30,k+(w-.5)*.55);
    float k2=fb(p*1.25+normalize(sun.xz+.001)*.16);float om=clamp(.5+(k-k2)*3.2,0.,1.);vec3 cl=mix(mix(bot,top,.45)*.78,vec3(.55)+sunC*.62,om*(1.-cv*.25));cl+=sunC*pow(s,8.)*.35*(1.-cv);cl=mix(cl,bot*.55+.012,night*.96)*(1.-sombre*.5);
    float ci=smoothstep(.45,.9,fb(vec2(p.x*.5+p.y*.2,p.y*2.2)*.8+20.))*.28;float fo=smoothstep(.015,.22,n.y);
    vec2 q=n.xz/(n.y+.3)*90.;float e=R(floor(q)),st=step(.992,e)*smoothstep(.4,.05,length(fract(q)-.5))*(.55+.45*sin(t*2.+e*900.));c+=st*night*(1.-cv)*fo;
    float mo=dot(n,-sun*vec3(1.,-1.,1.));c+=vec3(.55,.66,.9)*(pow(max(mo,0.),260.)*.35)*night;c=mix(c,vec3(.95,.97,1.)*(.82+.18*n2(n.xz*160.)),smoothstep(.9990,.9993,mo)*night);
    c=mix(c,mix(vec3(.75)+sunC*.35,bot,night*.9),ci*fo*jr);c=mix(c,cl,cv*.92*fo);}
   // îles lointaines
   vec2 u=normalize(n.xz+1e-4);float il=(fb(u*2.3+4.)-.47)*.17+(fb(u*13.)-.5)*.018,il2=(fb(u*3.1+19.)-.5)*.13+(fb(u*17.)-.5)*.012;
   vec3 lo=mix(bot,top*.55+vec3(.02,.03,.05)*jr,.42);c=mix(c,mix(bot,lo,.55),smoothstep(-.0015,.0015,il2-n.y)*step(-.01,n.y));c=mix(c,lo,smoothstep(-.0015,.0015,il-n.y)*step(-.01,n.y)*.9);c=mix(c,bot,voile);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));sky.renderOrder=3;sky.frustumCulled=false;scene.add(sky);W.sky=sky;
 // --- végétation
 const r=rngOf(4242),free=(x,z,m=2)=>{for(const k in PLACES){const p=PLACES[k];if(Math.hypot(x-p.x,z-p.z)<p.r+m-(k=='lac'?2:4))return false}return true};
 const used=new Map(),far=(x,z,d)=>{const c=6,i=Math.floor(x/c),j=Math.floor(z/c);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of used.get((i+a)+','+(j+b))||[])if(Math.hypot(o[0]-x,o[1]-z)<d)return false;const k=i+','+j;used.has(k)||used.set(k,[]);used.get(k).push([x,z]);return true};
 const add=(k,x,z,s)=>W.nodes.push({id:W.nodes.length,k,x,z,y:H(x,z)-.05,s,rot:r()*6.28,hp:NODES[k].hp||1});
 for(let i=0;i<26000;i++){const x=(r()-.5)*440,z=(r()-.5)*440,h=H(x,z);if(h<.35||!free(x,z))continue;const s=slope(x,z),f=fbm(x*.022+11,z*.022+5),u=r();
  if(Math.hypot(x-SPAWN.x,z-SPAWN.z)<5)continue;
  if(h<2.2){if(u<.012&&h>1.2&&far(x,z,5))add('palmier',x,z,.8+r()*.5);else if(u<.05&&u>.012&&s<.4&&far(x,z,2))add(r()<.55?'branche':'galet',x,z,.8+r()*.4);continue}
  if(s>.95)continue;
  if(h>17){if(u<.045&&far(x,z,5))add(r()<.42?'veinec':r()<.4?'veinee':'rocher',x,z,.8+r()*.6);else if(u<.1&&s<.6&&f>.45&&far(x,z,3.6))add('pin',x,z,.7+r()*.5);continue}
  if(f>.5&&u<.24&&s<.7){if(far(x,z,3.4))add(fbm(x*.03+70,z*.03)>.47?'pin':'cypres',x,z,.8+r()*.6);continue}
  if(u<.012&&far(x,z,6))add('olivier',x,z,.8+r()*.5);
  else if(u<.022&&far(x,z,5))add('rocher',x,z,.5+r()*.7);
  else if(u<.042&&far(x,z,2.5))add('buisson',x,z,.8+r()*.4);
  else if(u<.095&&far(x,z,1.8))add('herbe',x,z,.8+r()*.5);
  else if(u<.103&&far(x,z,2))add('fleur',x,z,.9+r()*.4);
  else if(u<.111&&far(x,z,2))add('galet',x,z,.8+r()*.4);
 }
 // de quoi commencer, tout près de l'épave
 for(let i=0,n=0;i<400&&n<22;i++){const x=SPAWN.x+(r()-.5)*34,z=SPAWN.z-1-r()*20;if(H(x,z)<.6||Math.hypot(x-SPAWN.x,z-SPAWN.z)<3||!far(x,z,2.2))continue;add(['branche','galet','branche','galet','herbe'][n%5],x,z,1);n++}
 for(const n of W.nodes){const gk=KG(n.x,n.z);W.grid.has(gk)||W.grid.set(gk,[]);W.grid.get(gk).push(n)}
 // affichage en série : par carrés, avec une version légère des arbres au loin
 const r2=rngOf(99),cc=new T.Color(),small={herbe:1,fleur:1,galet:1,branche:1,buisson:1};
 const groupe=(L,f)=>{const by=new Map();for(const n of L){const c=f(n);by.has(c)||by.set(c,[]);by.get(c).push(n)}return by.values()},pose=(l,o)=>{serie(scene,l,o);for(const n of l)setNode(n,n.on)};
 for(const n of W.nodes){const a=.86+r2()*.28;n.c=new T.Color(a*(.94+r2()*.14),a,a*(.9+r2()*.12));if(ARBRE[n.k])n.sy=.88+r2()*.32}
 for(const l of groupe(W.nodes,n=>n.k+n.id%(VAR[n.k]||1))){const k=l[0].k,v=l[0].id%(VAR[k]||1),p=small[k];pose(l,{pres:nodeMs(k,v),loin:p?null:nodeMs(k,v,true),dl:q.lod+14,max:p?(k=='buisson'?110:q.lod>45?85:62):460,ombre:true,recoit:!p})}
 // décor sans récolte : fougères des sous-bois, gros blocs sur les pentes, rochers en mer
 W.blocs=[];const deco=W.deco=[],poser=(k,x,z,s,y,R)=>{const n={k,x,z,y,s,rot:r2()*6.28,sy:.85+r2()*.4,on:true,v:r2()*2|0};const a=.9+r2()*.2;n.c=new T.Color(a,a,a*.97);deco.push(n);if(R){const c={x,z,y,r:R*s,on:true,k:'_'},i=W.blocs.push([n,c])&&Math.ceil(R*s/8);for(let a=-i+1;a<i;a++)for(let b=-i+1;b<i;b++){const gk=KI(Math.floor(x/8)+a,Math.floor(z/8)+b);W.grid.has(gk)||W.grid.set(gk,[]);W.grid.get(gk).push(c)}}};
 for(let i=0;i<q.fern*14;i++){const x=(r2()-.5)*430,z=(r2()-.5)*430,h=H(x,z);if(h<2.6||h>19||r2()>foret(x,z,h)*1.1-.1||slope(x,z)>.7||!free(x,z))continue;poser('fougere',x,z,.7+r2()*.7,h-.03)}
 for(let i=0,n=0;i<60000&&n<190;i++){const x=(r2()-.5)*430,z=(r2()-.5)*430,h=H(x,z),s=slope(x,z);if(h<3||s<.62||s>1.5||!free(x,z,5)||Math.hypot(x-SPAWN.x,z-SPAWN.z)<25||!far(x,z,3.8))continue;const e=(.4+r2()*r2()*1.1)*(h>18?1.25:1);poser('falaise',x,z,e,h-.5*e,2.3);n++}
 for(let i=0,n=0;i<9000&&n<26;i++){const x=(r2()-.5)*474,z=(r2()-.5)*474,h=H(x,z);if(h>-1.2||h<-9||Math.hypot(x-SPAWN.x,z-SPAWN.z)<30||inLake(x,z)||!far(x,z,5.5)||deco.some(d=>d.k=='pilier'&&Math.hypot(d.x-x,d.z-z)<16&&r2()<.7))continue;const e=.35+r2()*1.15;poser('pilier',x,z,e,Math.max(h,-3.2*e)-.3,2.9);n++}
 const DP={fougere:()=>fougere(),falaise,pilier};// de loin, une forme simplifiée suffit
 for(const l of groupe(deco,n=>n.k+(n.k=='fougere'?0:n.v))){const k=l[0].k,v=l[0].v,F=k=='fougere';pose(l,{pres:DP[k](v),loin:F?null:DP[k](v,true),dl:q.lod*1.3+14,max:F?q.grassFar+12:1e4,ombre:!F||q.sh>1024,recoit:true})}
 // herbes, graminées et fleurs, par carrés affichés seulement près du joueur
 const GC=24,M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),SC=new T.Vector3(),Y=new T.Vector3(0,1,0),gg=touffeHerbe(q.croix),C4={h:cel('herbe'),s:cel('sec'),p:cel('pavot'),l:cel('lavande')},TL={h:[.95,.42],s:[.85,.72],p:[.62,.62],l:[.75,.62]};portee.value=q.grassFar;W.fleurs=[];
 for(let i=-10;i<10;i++)for(let j=-10;j<10;j++){const l=[];for(let a=0;a<q.grass;a++){const x=(i+r2())*GC,z=(j+r2())*GC,h=H(x,z);if(h<1.7||h>27||inLake(x,z)||slope(x,z)>.72||!free(x,z,-1))continue;const u=r2();if(u>.42&&fbm(x*.04+90,z*.04+20)>.6)continue;
   if(h<2.7){if(u<.22)l.push([x,h,z,'s',.8]);continue}if(u<foret(x,z,h)*.8)continue;const f=fbm(x*.045+33,z*.045+8),dry=fbm(x*.015+3,z*.015+60),v=r2();const k=f>.56&&v<(f-.5)*4?(fbm(x*.02+7,z*.02+71)>.47?'l':'p'):v>1-Math.max(.05,(dry-.4)*2.2)?'s':'h';l.push([x,h,z,k,1])}
  if(l.length<4)continue;const ge=new T.BufferGeometry();for(const k in gg.attributes)ge.setAttribute(k,gg.attributes[k]);ge.setIndex(gg.index);const ce=new Float32Array(l.length*4),m=new T.InstancedMesh(ge,GMAT,l.length);
  l.forEach((p,a)=>{const s=.7+r2()*.6,[w,h]=TL[p[3]];m.setMatrixAt(a,M.compose(P.set(p[0],p[1],p[2]),Q.setFromAxisAngle(Y,r2()*6.28),SC.set(s*w,s*h*(.8+r2()*.5)*p[4],s*w)));const d=fbm(p[0]*.015+3,p[2]*.015+60),t=.82+r2()*.3;ce.set(C4[p[3]],a*4);m.setColorAt(a,p[3]=='h'?cc.setRGB((.66+d*.6)*t,.82*t,.6*t):cc.setRGB(t,t,t));if((p[3]=='p'||p[3]=='l')&&r2()<.1)W.fleurs.push(p)});
  ge.setAttribute('cel',new T.InstancedBufferAttribute(ce,4));m.receiveShadow=true;m.matrixAutoUpdate=false;m.computeBoundingSphere();scene.add(m);W.chunks.push({h:1,ms:[m],x:(i+.5)*GC,z:(j+.5)*GC,far:q.grassFar-14})}
 // plantes d'une autre terre, ajoutées après coup : mêmes séries, mêmes récoltes ; leurs numéros suivent ceux d'Ophioussa
 W.plante=L=>{const r=rngOf(717),L2=[];for(const [k,x,z,s]of L){const a=.86+r()*.28,n={id:W.nodes.length,k,x,z,y:H(x,z)-.05,s,rot:r()*6.28,hp:NODES[k].hp||1,on:true,c:new T.Color(a*(.94+r()*.14),a,a*(.9+r()*.12))};if(ARBRE[k])n.sy=.88+r()*.32;W.nodes.push(n);L2.push(n);const gk=KG(x,z);W.grid.has(gk)||W.grid.set(gk,[]);W.grid.get(gk).push(n)}
  for(const l of groupe(L2,n=>n.k+n.id%(VAR[n.k]||1))){const k=l[0].k,v=l[0].id%(VAR[k]||1),p=small[k];pose(l,{pres:nodeMs(k,v),loin:p?null:nodeMs(k,v,true),dl:q.lod+14,max:p?85:460,ombre:true,recoit:!p})}};
 W.n2=new Map();W.fl2=[];W.noeud=id=>W.nodes[id]||W.n2.get(id);W.tous=function*(){yield*W.nodes;yield*W.n2.values()};
 return W;
}
const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),SC=new T.Vector3(),E=new T.Euler();
export function setNode(n,on,tilt=0){n.on=on;const s=on?n.s:0.0001;M.compose(P.set(n.x,n.y,n.z),Q.setFromEuler(E.set(tilt,n.rot,0,'YXZ')),SC.set(s,s*(n.sy||1),s));range(n,on,M)}

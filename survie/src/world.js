// Île : relief, sol texturé, mer, ciel, végétation instanciée.
import * as T from '../lib/three.module.js';
import {NODES} from './data.js';
import {nodeGeo,grassGeo,VMAT} from './models.js';
import {TEX} from '../assets/liste.js';
export const SEA=0,SIZE=480,N=240,CELL=SIZE/N;
export function rngOf(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hs=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return (hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v}
export const fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f+i*17,y*f+i*9);a*=.5;f*=2}return s};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const PLACES={
 lac:{x:-22,z:42,r:24,h:7,n:'Lac'},ouest:{x:-112,z:52,r:17,h:9,n:'Camp ouest',camp:1},est:{x:122,z:34,r:17,h:8,n:'Camp est',camp:1},nord:{x:24,z:-138,r:17,h:9,n:'Camp nord',camp:1},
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
export function H(x,z){
 let u=(x+SIZE/2)/CELL,v=(z+SIZE/2)/CELL;if(u<0||v<0||u>=N||v>=N)return -16;
 const i=u|0,j=v|0,k=j*(N+1)+i;u-=i;v-=j;const a=HF[k],d=HF[k+1],b=HF[k+N+1],c=HF[k+N+2];
 return u+v<=1?a+(d-a)*u+(b-a)*v:c+(b-c)*(1-u)+(d-c)*(1-v);
}
export const slope=(x,z)=>Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2;
export const inLake=(x,z)=>Math.hypot(x-PLACES.lac.x,z-PLACES.lac.z)<30&&H(x,z)<LAKE;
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

export function makeWorld(scene,q){
 const W={nodes:[],grid:new Map(),chunks:[]};
 // --- sol
 const V=(N+1)*(N+1),pos=new Float32Array(V*3),wt=new Float32Array(V*4),col=new Float32Array(V*3),idx=new Uint32Array(N*N*6);
 for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
  const x=i*CELL-SIZE/2,z=j*CELL-SIZE/2,h=HF[k],s=slope(x,z),n=fbm(x*.05,z*.05);
  pos.set([x,h,z],k*3);
  let sand=ss(2.6,1.2,h+n*1.4),rock=ss(.62,.95,s)+ss(26,38,h+n*8)*.8,dirt=ss(.55,.68,fbm(x*.04+90,z*.04+20))*.8;
  for(const p in PLACES)if(p!='lac')dirt=Math.max(dirt,ss(PLACES[p].r+3,PLACES[p].r-5,Math.hypot(x-PLACES[p].x,z-PLACES[p].z))*.9);
  if(Math.hypot(x+22,z-42)<32)sand=Math.max(sand,ss(LAKE+.8,LAKE+.1,h));
  rock=Math.min(1,rock);sand*=1-rock;dirt*=(1-rock)*(1-sand);wt.set([sand,Math.max(0,1-sand-rock-dirt),rock,dirt],k*4);
  const v=.82+n*.4,dry=fbm(x*.015+3,z*.015+60);col.set([v*(1+.25*(dry-.45)),v,v*(1-.2*(dry-.45))],k*3);
 }
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;idx[k++]=a;idx[k++]=a+N+1;idx[k++]=a+1;idx[k++]=a+N+1;idx[k++]=a+N+2;idx[k++]=a+1}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('wt',new T.BufferAttribute(wt,4));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();
 const tx={tS:getTex('sable',()=>canvasTex([226,200,150],36,{n:900,w:3,h:2,a:.5})),tG:getTex('herbe',()=>canvasTex([112,142,62],64,{n:1700,w:7,h:1.6,a:.5})),tR:getTex('roche',()=>canvasTex([150,140,128],56,{n:260,w:26,h:12,a:.35})),tD:getTex('terre',()=>canvasTex([164,124,84],44,{n:500,w:8,h:5,a:.4}))};
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 mat.onBeforeCompile=s=>{for(const k in tx)s.uniforms[k]={value:tx[k]};
  s.vertexShader='attribute vec4 wt;varying vec4 vWt;varying vec3 vPw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWt=wt;vPw=position;');
  s.fragmentShader='uniform sampler2D tS,tG,tR,tD;varying vec4 vWt;varying vec3 vPw;\nvec3 two(sampler2D t,vec2 p){return mix(texture2D(t,p*.22).rgb,texture2D(t,p.yx*.047).rgb,.4);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec4 w=vWt;vec2 p=vPw.xz;vec3 rk=mix(two(tR,p*.6),two(tR,vec2(vPw.x+vPw.z,vPw.y*1.4)*.6),.55);vec3 sa=two(tS,p);sa=mix(vec3(dot(sa,vec3(.33))),sa,.62)*vec3(1.22,1.25,1.3);vec3 gr=two(tG,p)*vec3(.82,1.22,1.25);vec3 c=sa*w.x+gr*w.y+rk*w.z+two(tD,p)*vec3(.95,1.08,1.3)*w.w;float wet=smoothstep(.9,.1,vPw.y);diffuseColor.rgb*=c*(1.-.35*wet);')};
 const ground=new T.Mesh(g,mat);ground.receiveShadow=true;scene.add(ground);W.ground=ground;
 // --- mer (la profondeur vient du relief : lagon clair et écume au bord)
 const hd=new Float32Array(V);hd.set(HF);const ht=new T.DataTexture(hd,N+1,N+1,T.RedFormat,T.FloatType);ht.magFilter=ht.minFilter=T.NearestFilter;ht.needsUpdate=true;
 const wu=W.wu={t:{value:0},ht:{value:ht},sun:{value:new T.Vector3(0,1,0)},day:{value:1},fogC:{value:new T.Color()},fogN:{value:90},fogF:{value:330},lvl:{value:0}};
 const wm=lvl=>new T.ShaderMaterial({transparent:true,uniforms:{...wu,lvl:{value:lvl}},vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D ht;uniform float t,day,fogN,fogF,lvl;uniform vec3 sun,fogC;varying vec3 w;
  float hh(vec2 p){vec2 u=(p/${SIZE}.+.5)*${N}.;if(u.x<0.||u.y<0.||u.x>${N}.||u.y>${N}.)return -16.;vec2 i=floor(u),f=u-i;vec2 s=vec2(1./${N+1}.);
   #define S(a,b) texture2D(ht,(i+vec2(a,b)+.5)*s).r
   return mix(mix(S(0.,0.),S(1.,0.),f.x),mix(S(0.,1.),S(1.,1.),f.x),f.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   #define R(q) fract(sin(dot(q,vec2(127.1,311.7)))*43758.5)
   return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
  void main(){float d=lvl-hh(w.xz);vec2 p=w.xz;
   float a=n2(p*.35+t*.5)+n2(p*.8-t*.6)*.5,b=n2(p*.35+vec2(9.,3.)-t*.45)+n2(p*.8+vec2(4.,7.)+t*.5)*.5;
   vec3 n=normalize(vec3((a-.75)*.28,1.,(b-.75)*.28)),v=normalize(cameraPosition-w);
   vec3 c=mix(vec3(.07,.50,.52),vec3(.01,.13,.28),smoothstep(0.,7.,d));
   float fr=pow(1.-max(dot(n,v),0.),4.);vec3 sky=fogC*1.05;c=mix(c*(.12+.88*day),sky,fr*.42);
   float sp=pow(max(dot(reflect(-sun,n),v),0.),140.);c+=vec3(1.,.9,.7)*sp*1.4*max(day,.15);
   float wv=sin(d*5.-t*1.6+n2(p*.3)*5.);float foam=smoothstep(.32,.0,d)*.8+smoothstep(1.1,.2,d)*smoothstep(.6,.97,wv)*.5;foam*=.55+.6*n2(p*2.3+t*.3);
   c=mix(c,vec3(1.)*(.2+.8*day),clamp(foam,0.,1.));
   float al=clamp(smoothstep(-.02,1.6,d)*.55+.35+fr*.3,0.,.96);if(d<-.02)discard;
   float fg=smoothstep(fogN,fogF,length(cameraPosition-w));c=mix(c,fogC,fg);
   gl_FragColor=vec4(c,mix(al,1.,fg));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const sea=new T.Mesh(new T.PlaneGeometry(1600,1600).rotateX(-Math.PI/2),wm(0));scene.add(sea);W.sea=sea;
 const lake=new T.Mesh(new T.CircleGeometry(30,40).rotateX(-Math.PI/2),wm(LAKE));lake.position.set(PLACES.lac.x,LAKE,PLACES.lac.z);scene.add(lake);
 // --- ciel
 const su=W.su={top:{value:new T.Color()},bot:{value:new T.Color()},sun:wu.sun,night:{value:0},t:wu.t};
 const sky=new T.Mesh(new T.SphereGeometry(900,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:su,vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 top,bot,sun;uniform float night,t;varying vec3 d;
  float R(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n2(p)*.5+n2(p*2.1)*.26+n2(p*4.3)*.14+n2(p*8.7)*.08;}
  void main(){vec3 n=normalize(d);vec3 c=mix(bot,top,pow(clamp(n.y,0.,1.),.55));float s=max(dot(n,sun),0.);
   c+=vec3(1.,.75,.45)*(pow(s,500.)*4.+pow(s,18.)*.28)*(1.-night);
   if(n.y>.02){vec2 p=n.xz/(n.y+.12);float k=smoothstep(.5,.78,fb(p*1.3+t*.008));c=mix(c,mix(vec3(1.),bot*.6+.1,night*.95),k*.62*smoothstep(.02,.3,n.y));
    vec2 q=n.xz/(n.y+.3)*90.;float st=step(.993,R(floor(q)))*smoothstep(.45,.1,length(fract(q)-.5));c+=st*night*(1.-k);
    float mo=dot(n,-sun*vec3(1.,-1.,1.));c+=vec3(.8,.88,1.)*smoothstep(.9992,.9995,mo)*night*1.2;}
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}));sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);W.sky=sky;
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
 const CH=60,by=new Map();for(const n of W.nodes){const c=Math.floor(n.x/CH)+','+Math.floor(n.z/CH)+','+n.k;by.has(c)||by.set(c,[]);by.get(c).push(n);const gk=Math.floor(n.x/8)+','+Math.floor(n.z/8);W.grid.has(gk)||W.grid.set(gk,[]);W.grid.get(gk).push(n)}
 const small={herbe:1,fleur:1,galet:1,branche:1,buisson:1};
 for(const [c,l] of by){const [i,j,k]=c.split(','),m=new T.InstancedMesh(nodeGeo(k),VMAT,l.length);m.castShadow=true;m.receiveShadow=!small[k];l.forEach((n,a)=>{n.m=m;n.i=a;setNode(n,true)});m.computeBoundingSphere();scene.add(m);W.chunks.push({m,x:(+i+.5)*CH,z:(+j+.5)*CH,far:small[k]?95:260})}
 // herbe décorative, par carrés affichés seulement près du joueur
 const GC=24,M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),SC=new T.Vector3(),Y=new T.Vector3(0,1,0),gm=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});W.gu={value:0};
 gm.onBeforeCompile=s=>{s.uniforms.t=wu.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(t*1.7+ip.x*.4+ip.z*.3)*.13*position.y;transformed.z+=cos(t*1.3+ip.x*.3)*.08*position.y;')};
 const gg=grassGeo(),cc=new T.Color();
 for(let i=-10;i<10;i++)for(let j=-10;j<10;j++){const l=[];for(let a=0;a<q.grass;a++){const x=(i+r())*GC,z=(j+r())*GC,h=H(x,z);if(h<2.4||h>24||slope(x,z)>.6||inLake(x,z)||!free(x,z,-1)||fbm(x*.04+90,z*.04+20)>.62)continue;l.push([x,h,z])}
  if(l.length<8)continue;const m=new T.InstancedMesh(gg,gm,l.length);l.forEach((p,a)=>{const s=.5+r()*.65;m.setMatrixAt(a,M.compose(P.set(...p),Q.setFromAxisAngle(Y,r()*6.28),SC.set(s,s*(.7+r()*.6),s)));const d=fbm(p[0]*.015+3,p[2]*.015+60);m.setColorAt(a,cc.setRGB(.8+d*.6,.95,.7))});m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);W.chunks.push({m,x:(i+.5)*GC,z:(j+.5)*GC,far:q.grassFar})}
 return W;
}
const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),SC=new T.Vector3(),E=new T.Euler();
export function setNode(n,on,tilt=0){n.on=on;const s=on?n.s:0.0001;M.compose(P.set(n.x,n.y,n.z),Q.setFromEuler(E.set(tilt,n.rot,0,'YXZ')),SC.set(s,s,s));n.m.setMatrixAt(n.i,M);n.m.instanceMatrix.needsUpdate=true}

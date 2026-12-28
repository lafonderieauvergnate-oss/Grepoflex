// Le temps qu'il fait : pluie, orage, brouillard, canicule. Chaque temps a son image, son bruit et ses conséquences.
import * as T from '../lib/three.module.js';
import {DAY} from './data.js';
import {H} from './world.js';
import {fx,pluie as son} from './snd.js';
import {chute} from './zones2.js';
import * as g from './game.js';
// n : nom affiché ; dur : durée en secondes ; t : ce qu'on annonce ; p : intensités visées
export const TEMPS={
 clair:{n:'',dur:[190,360],t:'Le ciel se dégage',p:{}},
 pluie:{n:'Pluie',dur:[110,190],t:'La pluie arrive',l:'La pluie arrive : elle arrose tes potagers, mais éteint les feux sans toit',p:{pluie:.75}},
 orage:{n:'Orage',dur:[80,130],t:'L\'orage gronde',l:'L\'orage gronde : la foudre tombe au hasard, et la pluie éteint les feux sans toit',p:{pluie:1,orage:1}},
 brume:{n:'Brouillard',dur:[110,170],t:'Le brouillard se lève',l:'Le brouillard se lève : les loups s\'y cachent et s\'enhardissent. Les pillards aussi te voient de moins loin',p:{brume:1}},
 chaud:{n:'Canicule',dur:[130,210],t:'La canicule s\'installe',l:'La canicule s\'installe : bois souvent, reste à l\'abri ou baigne-toi. Les potagers sèchent deux fois plus vite',p:{chaud:1}}};
const NOMS=['pluie','orage','brume','chaud'];
// intensités du moment, de 0 à 1 ; elles glissent vers celles du temps choisi
export const M={pluie:0,orage:0,brume:0,chaud:0};
const rnd=(a,b)=>a+Math.random()*(b-a),dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const met=()=>g.S.met||(g.S.met={k:'clair',t:260,vu:{}});
export const nom=()=>g.G.sous?'':TEMPS[met().k].n;
export function change(k,t){const m=met(),q=TEMPS[k];m.k=k;m.t=t??rnd(...q.dur);if(!m.vu)m.vu={};if(g.G.sous)return;g.G.ui.toast(k=='clair'?q.t:m.vu[k]?q.t:q.l||q.t,'');m.vu[k]=1}
// le ciel se dégage toujours entre deux temps ; la canicule n'arrive que de jour, le brouillard plutôt à l'aube et la nuit
function suivant(){const m=met(),h=g.S.t/DAY;if(m.k!='clair')return m.k=='orage'&&Math.random()<.5?'pluie':'clair';
 const L=[['pluie',4],['brume',h<.2||h>.62?4:1],['chaud',h>.08&&h<.42?3:0],['orage',g.S.day>2?1.8:0]].filter(a=>a[0]!=m.der);let n=Math.random()*L.reduce((a,b)=>a+b[1],0);for(const [k,p]of L)if((n-=p)<0)return m.der=k;return'pluie'}
export function raz(){for(const k of NOMS)M[k]=0;const m=g.S.met;if(m&&TEMPS[m.k])for(const k in TEMPS[m.k].p)M[k]=TEMPS[m.k].p[k];else g.S.met=null;ecl=0;tonn=[];if(bolt)bolt.visible=false;fA=0}
// après une nuit de sommeil, un ciel neuf
export function nuit(){const m=met();m.k='clair';m.t=rnd(80,240)}

// ---- ce que le temps change
const sousToit=(q,h=5)=>g.G.structs.some(s=>s.k=='toit'&&Math.abs(s.x-q.x)<1.6&&Math.abs(s.z-q.z)<1.6&&s.y>q.y+1&&s.y<q.y+h);
// le toit de la tour de guet, sur la plateforme comme au pied : ni pluie ni soleil, mais il ne garde pas la chaleur
export const sousTour=p=>g.G.structs.some(s=>s.k=='guet'&&Math.abs(s.x-p.x)<1.5&&Math.abs(s.z-p.z)<1.5&&p.y>s.y-1&&p.y<s.y+6);
export const couvert=p=>!!g.G.sous||sousToit(p)||sousTour(p)||g.G.structs.some(s=>s.k=='tente'&&dst(s,p)<2.7);
export const pleut=()=>M.pluie>.35;
// degrés gagnés ou perdus ; jr : force du soleil
export const degres=(jr,abri)=>M.chaud*(2+9*jr)*(abri?.3:1)-M.pluie*3-M.brume*2;
export const seche=()=>1+M.chaud;
// à combien on voit et on tire dans le brouillard
export const vue=()=>1-.45*M.brume;
// dans le brouillard, une bête n'est nommée que de tout près
export const cache=(e,d)=>M.brume>.5&&d>11&&(e.fac=='wild'||e.fac=='bandit')&&!e.ko&&!g.G.sous;
export const allume=s=>!s.et;
export function eteins(s,v){if(!!s.et==!!v)return;s.et=v?1:undefined;s.m.geometry=g.geoFeu(s);if(v){fx('splash',dst(s,g.S.p));g.chips(s.x,s.y+.6,s.z,'#9aa7a5',8,1.4)}else{fx('craft',dst(s,g.S.p));g.chips(s.x,s.y+.5,s.z,'#ffb13b',10,1.8)}}
let fA=0;
function feux(dt){if((fA+=dt)<1)return;fA=0;const G=g.G;for(const s of G.structs)if(s.k=='feu'){
  if(pleut()){if(!s.et&&!sousToit(s,7)&&Math.random()<.25){eteins(s,1);if(!G.ditF){G.ditF=1;G.ui.toast('La pluie a éteint un feu de camp. Un toit au-dessus le protégerait','mal')}}}
  // le beau temps revenu, un habitant qui passe le rallume
  else if(s.et&&M.pluie<.2&&G.ents.some(e=>e.fac=='ally'&&e.d.h&&!e.dead&&!(e.down>0)&&!e.foe&&!e.dort&&dst(e,s)<16)&&Math.random()<.2)eteins(s,0)}}
let ecl=0,tE=6,tonn=[],bolt=null;
export function pas(dt){const m=met(),q=TEMPS[m.k].p,v=dt/7;m.t-=dt;if(m.t<=0)change(suivant());
 for(const k of NOMS){const c=q[k]||0;M[k]+=Math.max(-v,Math.min(v,c-M[k]))}
 const p=g.S.p;if(pleut()&&!couvert(p))p.plu=7;else if(p.plu>0)p.plu-=dt;feux(dt);
 for(const t of tonn)if((t.t-=dt)<=0&&!t.f){t.f=1;fx('tonnerre',t.d)}tonn=tonn.filter(t=>!t.f);
 if(M.orage>.6&&(tE-=dt)<=0){tE=rnd(5,14);foudre()}}
// la foudre : loin le plus souvent ; elle blesse ce qui se trouve dessous, jamais les tiens
export function foudre(x,z){const p=g.S.p;if(x==null){const a=rnd(0,6.28),d=rnd(28,120);x=p.x+Math.cos(a)*d;z=p.z+Math.sin(a)*d}const y=Math.max(0,H(x,z)),D=Math.hypot(x-p.x,z-p.z);ecl=1;tonn.push({t:Math.min(2.5,D/60),d:Math.min(30,D/4)});if(g.G.sous||!bolt)return;
 const P=[];let X=x+rnd(-9,9),Z=z+rnd(-9,9);for(let i=0;i<=11;i++){const k=i/11;P.push(new T.Vector3(X+(x-X)*k+(i<11?rnd(-2.6,2.6):0),y+70*(1-k),Z+(z-Z)*k+(i<11?rnd(-2.6,2.6):0)))}
 bolt.geometry.dispose();bolt.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(P,false,'catmullrom',.02),44,.16,4);bolt.visible=true;bolt.t=.22;g.chips(x,y+.4,z,'#dfe8ff',14,6);
 for(const e of g.G.ents)if(!e.dead&&(e.fac=='wild'||e.fac=='bandit')&&!e.ko&&!e.d.boss&&Math.hypot(e.x-x,e.z-z)<3)g.hurt(e,70)}

// ---- ce qu'on voit
let gouttes,U;
export function creer(scene,ql){const N=ql=='basse'?800:ql=='mobile'?1200:2400,p=new Float32Array(N*12),h=new Float32Array(N*8),I=[];for(let i=0;i<N;i++){const a=Math.random(),b=Math.random(),c=Math.random();for(let j=0;j<4;j++){p.set([a,b,c],i*12+j*3);h[i*8+j*2]=j&1?1:-1;h[i*8+j*2+1]=j>>1}I.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('h',new T.BufferAttribute(h,2));G.setIndex(I);
 U={t:{value:0},c:{value:new T.Vector3()},k:{value:0},trou:{value:new T.Vector3(0,0,0)},teinte:{value:new T.Color('#cfe0ea')},f:{value:0}};
 gouttes=new T.Mesh(G,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec2 h;uniform float t,k,f;uniform vec3 c,trou;varying float a,u,w;void main(){vec3 B=vec3(28.,16.,28.);float v=mix(17.+position.x*5.,1.3+position.x*1.1,f);vec3 q=position*B+mix(vec3(-t*3.2,-t*v,t*1.2),vec3(-t*.7+sin(t*.9+position.y*40.)*.5,-t*v,t*.3+cos(t*.7+position.x*40.)*.5),f);q=mod(q-c,B)-B*.5+c;float d=length(q.xz-c.xz);u=h.x;w=(h.y*2.-1.)*f;a=k*smoothstep(14.,8.,d)*smoothstep(.8,2.4,d)*step(position.z,k*1.05)*mix(.16+.5*h.y,.9,f);if(length(q.xz-trou.xy)<trou.z)a=0.;vec3 l=mix(vec3(.14,.85,-.05),vec3(0.,.075,.001),f),s=normalize(cross(l,q-c));q+=h.y*l+s*h.x*mix(.0045+d*.0011,.036,f);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:'uniform vec3 teinte;varying float a,u,w;void main(){float f=a*max(0.,1.-u*u-w*w);if(f<.01)discard;gl_FragColor=vec4(teinte,f);\n#include <colorspace_fragment>\n}'}));gouttes.frustumCulled=false;gouttes.visible=false;gouttes.renderOrder=4;scene.add(gouttes);
 bolt=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:'#eef3ff',fog:false}));bolt.frustumCulled=false;bolt.visible=false;scene.add(bolt)}
const C=new T.Color(),C2=new T.Color();
// après le calcul du ciel ordinaire : n = nuit, de 0 à 1
export function ciel(dt,scene,hemi,sunL,W,n,cam){const s=W.su,w=W.wu,gris=Math.max(M.pluie*.95,M.brume*.95),jour=1-n;
 U.t.value+=dt;U.c.value.copy(cam.position);const [ne,ce]=g.G.sous?[0,0]:chute(),fl=ne>.35||ce>.45;U.f.value=fl?1:0;U.k.value=g.G.sous?0:fl?ne>=ce?Math.max(.55*ne,M.pluie):.55*ce:Math.max(0,M.pluie*1.1-.1);gouttes.visible=U.k.value>.02;
 if(gouttes.visible){const p=g.S.p;U.trou.value.set(p.x,p.z,couvert(p)?4.2:0);U.teinte.value.set(fl?ne>=ce?'#ffffff':'#58504f':'#d5e3ec').lerp(C.set(fl&&ce>ne?'#2a2526':'#5d7390'),n*(fl?.6:1))}
 if(bolt.visible&&(bolt.t-=dt||.016)<=0)bolt.visible=false;ecl=Math.max(0,ecl-(dt||.016)*3.4);
 son(g.G.sous?0:M.pluie*(fl?.12:1)*(couvert(g.S.p)?.55:1),M.orage);if(g.G.sous)return;
 // teintes : gris de pluie, blanc de brume, or de canicule
 C.set(M.brume>M.pluie?'#c3ccca':M.orage>.4?'#74828d':'#8a99a2').lerp(C2.set(M.brume>M.pluie?'#1d2734':'#141c2b'),n);s.bot.value.lerp(C,gris);s.top.value.lerp(C,gris*.92);
 if(M.chaud)s.bot.value.lerp(C.set('#f0d9a4'),M.chaud*.6*jour);
 s.cou.value=Math.max(M.pluie,M.brume*.6)*(1-M.chaud);s.voile.value=M.brume*.96;s.sombre.value=M.pluie*.45+M.orage*.25;
 const e=ecl>.55||ecl>.12&&ecl<.3?1:0;if(e){s.bot.value.lerp(C.set('#cdd8ff'),.55);s.top.value.lerp(C,.4)}
 const N=90+(6-90)*M.brume-55*M.pluie*(1-M.brume),F=560+(62-560)*Math.pow(M.brume,.55)-(1-M.brume)*M.pluie*290;scene.fog.near=w.fogN.value=N;scene.fog.far=w.fogF.value=F;scene.fog.color.copy(s.bot.value);w.fogC.value.copy(s.bot.value);
 const o=1-.8*Math.max(M.pluie,M.brume*.85);sunL.intensity*=o;w.sunC.value.multiplyScalar(o);sunL.color.lerp(C.set('#ffd88c'),M.chaud*.6*jour);sunL.intensity*=1+.16*M.chaud*jour;hemi.intensity*=1-(.3+.12*M.orage)*M.pluie*jour+.12*M.brume;hemi.intensity+=e*4}

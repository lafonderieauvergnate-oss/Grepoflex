// Les deux îles du large : leur relief, leur sol, leurs plantes. Emporia la marchande au nord, Drépane la guerrière au sud.
// Chaque île a son repère : v va de la colline vers le port, u longe le quai. Les deux ports regardent Ophioussa.
import * as T from '../lib/three.module.js';
import {relief3,AU_LARGE,DEMI3,PLACES,fbm,rngOf,H} from './world.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const ILES={emporia:{...AU_LARGE.emporia,s:1,gr:3,col:13,forme:.4},drepane:{...AU_LARGE.drepane,s:-1,gr:11,col:17,forme:2.1}};
export const VILLE=10,MUR=42,QUAI=86,BASQ=1.7,HAUTV=5; // centre de la ville, rayon des remparts, bord du quai, hauteurs du quai et de la ville
export const COLLINE=-60;
export const monde=(id,u,v)=>{const c=ILES[id];return{x:c.x+u*c.s,z:c.z+v*c.s}},local=(id,x,z)=>{const c=ILES[id];return{u:(x-c.x)*c.s,v:(z-c.z)*c.s}};
Object.assign(PLACES,Object.fromEntries(Object.keys(ILES).map(k=>{const p=monde(k,0,VILLE);return[k,{x:p.x,z:p.z,r:54,h:HAUTV,n:k=='emporia'?'Emporia':'Drépane',i:3}]})));
function brut(c,u,v){const d=Math.hypot(u,v),a=Math.atan2(v,u),n=c.gr*37,r=d/(103+7*Math.sin(a*3+c.forme)+5*Math.sin(a*5+c.forme*2)),e=1-r+(fbm(u*.018+n,v*.018+n)-.47)*.3;
 let h=e<0?e*40:e*13+Math.min(e*4,1)*(fbm(u*.03+n+9,v*.03+4)-.42)*11;if(e>0&&e<.1)h=mix(e*12,h,ss(.04,.1,e));
 // deux caps abritent le port ; la colline porte le temple
 for(const s of[-1,1])h=mix(h,Math.max(h,4+(fbm(u*.08+n,v*.08)-.4)*7),ss(17,6,Math.hypot(u-s*66,(v-84)*.72)));
 h=mix(h,Math.max(h,c.col),ss(34,14,Math.hypot(u,v-COLLINE)));
 h=mix(h,HAUTV,ss(MUR+20,MUR+3,Math.hypot(u,v-VILLE)));
 // le chemin du temple monte en pente douce
 const t=Math.min(1,Math.max(0,(-v-30)/18));if(v<-28&&v>-52)h=mix(h,mix(HAUTV,c.col,t*t*(3-2*t)),ss(9,4,Math.abs(u)));
 if(v>50){const o=Math.abs(u);if(v<QUAI+1)h=mix(h,mix(HAUTV,BASQ,ss(55,67,v)),ss(47,37,o)*ss(50,56,v));else h=mix(h,-5,ss(52,41,o)*ss(QUAI+.5,QUAI+1.5,v)*ss(170,125,v))}
 return Math.max(-16,mix(h,-16,ss(DEMI3-24,DEMI3-3,Math.max(Math.abs(u),Math.abs(v)))))}
const N3=DEMI3,W1=N3+1,HF3={};
for(const k in ILES){const c=ILES[k],F=HF3[k]=new Float32Array(W1*W1);for(let j=0;j<W1;j++)for(let i=0;i<W1;i++)F[j*W1+i]=brut(c,(i*2-DEMI3)*c.s,(j*2-DEMI3)*c.s)}
relief3((x,z)=>{for(const k in ILES){const c=ILES[k];let u=(x-c.x+DEMI3)/2,v=(z-c.z+DEMI3)/2;if(u<0||v<0||u>=N3||v>=N3)continue;const F=HF3[k],i=u|0,j=v|0,q=j*W1+i;u-=i;v-=j;const a=F[q],d=F[q+1],b=F[q+W1],e=F[q+W1+1];return u+v<=1?a+(d-a)*u+(b-a)*v:e+(b-e)*(1-u)+(d-e)*(1-v)}return -16});
// ---- à l'écran
const sols={};
export function creer(scene,W){const pav=W.pave3(),mat=W.matSol(0,[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)],pav),tex=k=>{const t=new T.DataTexture(HF3[k],W1,W1,T.RedFormat,T.FloatType);t.magFilter=t.minFilter=T.NearestFilter;t.needsUpdate=true;return t};
 W.wu.ht3.value=tex('emporia');W.wu.ht4.value=tex('drepane');W.wu.on3.value=1;const plantes=[];
 for(const id in ILES){const c=ILES[id],F=HF3[id],V=W1*W1,pos=new Float32Array(V*3),wt=new Float32Array(V*4),wf=new Float32Array(V),col=new Float32Array(V*3),I=[];
  for(let j=0,k=0;j<W1;j++)for(let i=0;i<W1;i++,k++){const x=c.x+i*2-DEMI3,z=c.z+j*2-DEMI3,h=F[k],{u,v}=local(id,x,z),s=Math.hypot(H(x+1,z)-H(x-1,z),H(x,z+1)-H(x,z-1))/2,n=fbm(x*.05,z*.05);pos.set([x,h,z],k*3);
   let sand=ss(2.4,1.1,h+n*1.2),rock=Math.min(1,ss(.6,.95,s)),dirt=Math.max(ss(.55,.68,fbm(x*.04+90,z*.04+20))*.7,ss(MUR+2,MUR-6,Math.hypot(u,v-VILLE))*.72,ss(12,8,Math.hypot(u,v-COLLINE))*.8,v>50&&v<QUAI+1&&Math.abs(u)<40?.95:0);sand*=1-rock;if(v>54&&Math.abs(u)<38)sand*=.2;dirt*=(1-rock)*(1-sand);
   wt.set([sand,Math.max(0,1-sand-rock-dirt),rock,dirt],k*4);const t=.84+n*.36,sec=fbm(x*.015+3,z*.015+60)+(id=='drepane'?.35:.1);col.set([t*(1+.25*(sec-.45)),t,t*(1-.2*(sec-.45))],k*3)}
  for(let j=0;j<N3;j++)for(let i=0;i<N3;i++){const a=j*W1+i;if(Math.max(F[a],F[a+1],F[a+W1],F[a+W1+1])<-9)continue;I.push(a,a+W1,a+1,a+W1,a+W1+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('wt',new T.BufferAttribute(wt,4));g.setAttribute('wf',new T.BufferAttribute(wf,1));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));g.computeVertexNormals();g.boundingSphere=new T.Sphere(new T.Vector3(c.x,0,c.z),DEMI3*1.05);
  const m=sols[id]=new T.Mesh(g,mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.renderOrder=2;m.visible=false;scene.add(m);
  // plantes : hors des murs, du quai, du chemin et du temple
  const r=rngOf(c.gr*991),pris=[],loin=(x,z,d)=>!pris.some(q=>Math.hypot(q[0]-x,q[1]-z)<d)&&pris.push([x,z]);
  for(let i=0;i<2600;i++){const u=(r()-.5)*230,v=(r()-.5)*230,p=monde(id,u,v),h=H(p.x,p.z),w=r(),e=r();if(h<.8||Math.hypot(u,v-VILLE)<MUR+5||v>46&&Math.abs(u)<42||Math.abs(u)<7&&v<0||Math.hypot(u,v-COLLINE)<17)continue;const s=Math.hypot(H(p.x+1,p.z)-H(p.x-1,p.z),H(p.x,p.z+1)-H(p.x,p.z-1))/2;if(s>.9)continue;
   if(h<2.2){if(w<.05&&loin(p.x,p.z,6))plantes.push(['palmier',p.x,p.z,.8+e*.5]);else if(w<.12&&loin(p.x,p.z,4))plantes.push([e<.5?'branche':'galet',p.x,p.z,.9]);continue}
   if(w<.17&&loin(p.x,p.z,5.5))plantes.push([id=='emporia'?(e<.6?'olivier':'cypres'):(e<.7?'pin':'cypres'),p.x,p.z,.75+e*.5]);else if(w<.21&&loin(p.x,p.z,5))plantes.push(['rocher',p.x,p.z,.5+e*.5]);else if(w<.32&&loin(p.x,p.z,3))plantes.push(['buisson',p.x,p.z,.8+e*.4]);else if(w<.7&&loin(p.x,p.z,2.4))plantes.push([e<.8?'herbe':'fleur',p.x,p.z,.9+e*.4])}}
 W.plante(plantes)}
export function montre(p,ciel){for(const k in sols){const c=ILES[k],d=Math.hypot(p.x-c.x,p.z-c.z);sols[k].visible=ciel&&d<730}}

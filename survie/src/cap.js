// Le cap : on choisit une destination, le bateau y va seul en contournant les côtes. Toucher la barre la reprend.
import {H,inLake} from './world.js';
import {PLACES} from './world.js';
import {borne} from './terre2.js';
import {fx} from './snd.js';
import {monde,QUAI} from './terre3.js';
import * as VI from './villages.js';
import * as CT from './cites.js';
import * as NA from './navire.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mod=a=>Math.atan2(Math.sin(a),Math.cos(a));
let C=null,bl=0,bd=1e9,es=0,main=0;
export const cap=()=>C,raz=()=>{C=null};
// ---- la carte de l'eau navigable, par cases de 10 m, avec une marge le long des côtes
const PAS=10,X0=-1230,Z0=-840,NX=168,NZ=168;let eau=null;
const libre=(x,z,m=6)=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].every(([a,b])=>H(x+a,z+b)<-1&&!inLake(x+a,z+b))&&borne(x,z,1);
const mer=()=>{if(!eau){eau=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)eau[j*NX+i]=libre(X0+(i+.5)*PAS,Z0+(j+.5)*PAS,8)?1:0}return eau};
const cx=k=>X0+(k%NX+.5)*PAS,cz=k=>Z0+((k/NX|0)+.5)*PAS;
function pres(p){const E=mer(),i0=(p.x-X0)/PAS|0,j0=(p.z-Z0)/PAS|0;let b=-1,m=1e9;for(let j=Math.max(0,j0-5);j<=Math.min(NZ-1,j0+5);j++)for(let i=Math.max(0,i0-5);i<=Math.min(NX-1,i0+5);i++){const k=j*NX+i;if(!E[k])continue;const d=Math.hypot(cx(k)-p.x,cz(k)-p.z);if(d<m){m=d;b=k}}return b}
const droit=(a,b)=>{const E=mer(),n=Math.ceil(dst(a,b)/4);for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!E[((z-Z0)/PAS|0)*NX+((x-X0)/PAS|0)])return false}return true};
// le plus court chemin sur l'eau, puis les détours inutiles sont tendus
export function chemin(a,b){const E=mer(),s=pres(a),f=pres(b);if(s<0||f<0)return[{x:b.x,z:b.z}];const D=new Float32Array(NX*NZ).fill(1e9),V=new Int32Array(NX*NZ).fill(-1),Q=[[]];D[s]=0;Q[0]=[s];
 for(let q=0;q<Q.length;q++)for(const k of Q[q]||[]){if(D[k]<q-1)continue;if(k==f){q=1e9;break}const i=k%NX,j=k/NX|0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const I=i+u,J=j+v;if(!u&&!v||I<0||J<0||I>=NX||J>=NZ)continue;const n=J*NX+I;if(!E[n]||u&&v&&(!E[j*NX+I]||!E[J*NX+i]))continue;const d=D[k]+(u&&v?1.414:1);if(d<D[n]-1e-4){D[n]=d;V[n]=k;(Q[Math.ceil(d)]||=[]).push(n)}}}
 if(V[f]<0&&f!=s)return[{x:b.x,z:b.z}];const L=[];for(let k=f;k>=0;k=V[k])L.push({x:cx(k),z:cz(k)});L.reverse();const P=[];let i=0;while(i<L.length-1){let j=L.length-1;while(j>i+1&&!droit(L[i],L[j]))j--;P.push(L[j]);i=j}P.push({x:b.x,z:b.z});return P}
// ---- où aller
// depuis le large vers la terre, le dernier point où la coque flotte encore
function plage(a,b){const d=dst(a,b),u=(b.x-a.x)/d,v=(b.z-a.z)/d;for(let r=0;r<d;r+=3)if(!libre(a.x+u*r,a.z+v*r,7))return{x:a.x+u*Math.max(0,r-3),z:a.z+v*Math.max(0,r-3)};return a}
let cote=null;
export function lieux(){const L=[],P=NA.pontons(),o=S().nav||S().p,deuxieme=x=>x<-450;
 for(const s of P)L.push({id:'p'+Math.round(s.x)+'_'+Math.round(s.z),n:P.length>1?`Ton ponton, ${deuxieme(s.x)?'Aithalia':'Ophioussa'}`:'Ton ponton',d:'Retour au port, le bateau se répare',x:s.x+Math.sin(s.r)*19,z:s.z+Math.cos(s.r)*19,port:s});
 for(const id of CT.CITES){const v=VI.vil(id),q=VI.palier(id);L.push({id,n:v.vu?PLACES[id].n:`Île inconnue, au ${PLACES[id].z<0?'nord':'sud'}`,d:v.vu?q<1?'En guerre avec toi':CT.rumeur(id):'Une cité s\'y dresse, à découvrir',mal:v.vu&&q<1,...monde(id,0,QUAI+9)})}
 cote||={i2:plage({x:-440,z:clamp(PLACES.halia.z,-700,700)},{x:-1350,z:clamp(PLACES.halia.z,-700,700)}),o:plage({x:0,z:420},{x:0,z:0})};
 if(!P.some(s=>deuxieme(s.x)))L.push({id:'i2',n:S().i2?.vu?'Aithalia':'La grande île',d:'Vaste et sauvage, la plage la plus proche',...cote.i2});
 if(!P.some(s=>!deuxieme(s.x)))L.push({id:'o',n:'Ophioussa',d:'Ton île, côté sud',...cote.o});
 for(const l of L)l.m=dst(l,o);return L.sort((a,b)=>a.m-b.m)}
export const ici=l=>l.m<32;
export const auLarge=(x,z)=>libre(x,z,8);
export function met(id,o){const l=o?{id:'large',n:'le point choisi',d:'',x:o.x,z:o.z,lib:1}:lieux().find(q=>q.id==id);if(!l||!NA.enMer())return fx('no');C={...l,auto:1,P:chemin(S().nav,l)};decolle();bl=es=main=0;bd=1e9;fx('order');g.G.ui.toast(`Cap sur ${C.n}. Le bateau y va seul, prends la barre quand tu veux`,'or')}
// à quai, la proue contre la pierre : on pousse d'abord la coque au large, puis on tourne
function decolle(){const n=S().nav,k=libre(n.x,n.z,8)?-1:pres(n);C.deg=k<0?null:{x:cx(k),z:cz(k)}}
export const lache=()=>{if(C)C.auto=0};
export function reprends(){if(C)met(C.id,C.lib&&C)}
export const oublie=()=>{C=null};
// ---- le pilote : rend [cap, allure], ou rien si c'est au joueur de barrer
export function pilote(dt,mv){const n=S().nav;if(!C)return null;if(!C.auto){if(dst(n,C)<16){C=null}return null}
 if(mv){if((main+=dt)>.25){C.auto=0;g.G.ui.toast(g.G.tac?'À toi la barre. « Cap » pour laisser le bateau reprendre sa route':'À toi la barre. {KeyR} pour laisser le bateau reprendre sa route')}return null}main=0;
 if(C.deg){const x=C.deg.x-n.x,z=C.deg.z-n.z,d=Math.hypot(x,z),m=Math.min(d,dt*5);if(d>.6){n.x+=x/d*m;n.z+=z/d*m;return[n.yaw,0]}C.deg=null;bd=1e9}
 while(C.P.length>1&&dst(n,C.P[0])<10){C.P.shift();bd=1e9}const c=C.P[0],d=dst(n,c),fin=C.P.length==1;
 if(fin&&d<(C.port?7:5)){const q=C.n,lib=C.lib;C=null;fx('join');g.G.ui.toast(lib?'Te voilà arrivé':`Terre ! ${q}. {KeyE} pour débarquer`,'or');return[n.yaw,0]}
 if(d<bd-.5){bd=d;bl=0}else if((bl+=dt)>5){bl=0;bd=1e9;if(fin&&NA.rive()){C=null;g.G.ui.toast('Tu es au plus près. {KeyE} pour débarquer');return[n.yaw,0]}if(++es>3){C.auto=0;g.G.ui.toast('La route est barrée : prends la barre un instant','mal');return null}C.P=chemin(n,C);decolle()}
 const a=Math.atan2(c.x-n.x,c.z-n.z),e=Math.abs(mod(a-n.yaw));return[a,(e>1.2?.3:e>.5?.65:1)*(fin?clamp(d/32,.22,1):1)]}
// ---- la meilleure rive pour un ponton : place(x,z) dit si l'endroit convient
export function rivage(essaie,x,z,R,pas,n){const y=g.G.cam.yaw;for(let r=pas;r<=R;r+=pas)for(let i=0;i<n;i++){const a=y+(i%2?1:-1)*Math.ceil(i/2)/n*6.2832,o=essaie(x+Math.sin(a)*r,z+Math.cos(a)*r);if(o.ok)return o}return null}

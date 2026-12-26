// La carte de la grande île : relief et zones peints une fois, puis ce qu'on a découvert.
import {H,slope,inLake,PLACES} from './world.js';
import {CX,VOLCAN,LACS2,sol2,pret2} from './terre2.js';
import * as ZO from './zones2.js';
import * as TA from './talos.js';
import * as VI from './villages.js';
import * as g from './game.js';
let img;const M=340;
function peins(){const {x0,z0,l}=ZO.GRILLE,c=document.createElement('canvas'),p=l/M;c.width=c.height=M;const q=c.getContext('2d'),d=q.createImageData(M,M);
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=x0+(i+.5)*p,z=z0+(j+.5)*p,h=H(x,z),o=h>0&&!inLake(x,z)?1+(H(x-p,z-p)-h)*-.035:1;let k=h<-6?[24,92,120]:h<0?[52,150,160]:inLake(x,z)?[70,160,190]:h<2.2?[230,206,152]:[142,160,84];
  if(h>=2.2&&!inLake(x,z)){const m=(b,t)=>{k=k.map((v,a)=>v+(b[a]-v)*t)};m([206,178,96],sol2(x,z,11));if(slope(x,z)>.9)m([150,142,130],.7);m([92,84,88],sol2(x,z,9));m([236,242,248],sol2(x,z,8));m([255,112,30],sol2(x,z,10));if(Math.hypot(x-VOLCAN.x,z-VOLCAN.z)<VOLCAN.bouche)k=[255,120,30]}
  const n=(j*M+i)*4;for(let a=0;a<3;a++)d.data[n+a]=Math.min(255,k[a]*Math.max(.62,Math.min(1.25,o)));d.data[n+3]=255}q.putImageData(d,0,0);return c}
export function dessine(x,point,marque,extra){if(!pret2())return false;img||(img=peins());const {n,x0,z0,l}=ZO.GRILLE,k=960/l,P=(X,Z)=>[(X-x0)*k,(Z-z0)*k],e=ZO.etat().s||'';x.imageSmoothingEnabled=true;x.drawImage(img,0,0,960,960);
 x.fillStyle='#12323c';const t=960/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(e[j*n+i]!='1')x.fillRect(i*t,j*t,t+.6,t+.6);
 // les noms ne se marchent pas dessus : le premier écrit garde la place, plus gros sur téléphone
 const Z_=g.G.tac?1.7:1,pris=[],place=(s,a,b,f)=>{x.font=`600 ${f}px "Alegreya Sans",sans-serif`;const w=x.measureText(s).width/2+3,q=[a-w,b-f*.8,a+w,b+f*.25];if(pris.some(r=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1]))return false;pris.push(q);return true};
 const txt=(s,a,b,c,f=22)=>{if(!place(s,a,b,f))return;x.font=`600 ${f}px "Alegreya Sans",sans-serif`;x.lineWidth=5;x.textAlign='center';x.strokeStyle='#0c2a33';x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b)};
 for(const q of ZO.NOMSZ){const Z=ZO.ZONES[q.z],[a,b]=P(q.x,q.y);const s=ZO.vu(q.x,q.y);x.globalAlpha=s?1:.75;txt(Z.n,a,b,'#fff6dc',26*Z_);txt(`niveau ${Z.c} conseillé`,a,b+25*Z_,'#f2c76a',19*Z_);x.globalAlpha=1}
 const D=(q,c,r,s)=>{const [a,b]=P(q.x,q.z);point(x,a,b,c,r*(Z_>1?1.4:1));if(s)txt(s,a,b-r*1.4-6,'#fff',21*Z_)};for(const q of LACS2)if(ZO.vu(q.x,q.z))D(q,'#6fd0ee',8,q.n);if(ZO.vu(VOLCAN.x,VOLCAN.z))D(VOLCAN,'#ff7a1f',9,'Volcan');
 for(const c in ZO.CAMPS2)if(ZO.connu(c))D(PLACES[c],ZO.tenu(c)?'#ff6b57':'#9aa7a5',10,PLACES[c].n);if(ZO.connu('forge2'))D(PLACES.forge2,TA.vaincu()?'#9aa7a5':'#ff6b57',12,'Forge de Talos');for(const c of['temple2','cercle','bains','phare2'])if(ZO.connu(c))D(PLACES[c],'#f2b632',9,PLACES[c].n);
 for(const id of VI.IDS)if(VI.vil(id).vu||ZO.connu(id))D(PLACES[id],['#ff6b57','#ff9d6b','#f4efe2','#a7e07a','#7df0c8'][VI.palier(id)],12,PLACES[id].n);
 for(const h of ZO.HERMES){const ok=ZO.eveille(h.k);if(ok||ZO.vu(h.x,h.z))D(h,ok?'#ffe28a':'#8a99a0',8,ok?h.n:'')}
 extra(P,X=>X<-450);return true}
export const dedans=X=>X<-450;

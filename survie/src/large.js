// La mer habitée : navires qui vont d'un port à l'autre, et visiteurs qui débarquent chez toi.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import * as T from '../lib/three.module.js';
import {ITEMS,DAY,U} from './data.js';
import {H,PLACES} from './world.js';
import {buildMesh,pose} from './models.js';
import {fx} from './snd.js';
import {gardes} from './guet.js';
import {ILES,monde,QUAI} from './terre3.js';
import {plein} from './elevage.js';
import * as CT from './cites.js';
import * as VI from './villages.js';
import * as NA from './navire.js';
import * as GM from './guerre.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),S=()=>g.S,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,vif=e=>!e.dead&&!e.gone,dit=(t,c)=>g.G.ui.toast(t,c),TAU=6.2832;
const tour=(a,b,m)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d,-m,m)};
// ---- les genres de navires
export const GENRES={m:{n:'Navire marchand',le:'le navire marchand',v:7,h:7.4*.86,z:.58,biens:['vin','huile','pourpre','bronze','peau'],eq:3,l:9,pont:.55,r:-25,pv:300,hl:5.7,hw:1.95},g:{n:'Patrouille',le:'la patrouille',v:8.5,h:6.6*.86,z:.48,biens:[],eq:6,l:15,pont:.45,r:-40,pv:430,hl:5.5,hw:1.45},p:{n:'Barque de pêche',le:'la barque de pêche',v:3.6,h:4.4*.86,z:.38,biens:['poisson','huile'],eq:2,l:4,pont:.32,r:-15,pv:100,hl:3.1,hw:1.05},x:{n:'Navire pirate',v:7.5,h:6.6*.86,z:.48,biens:[],eq:4,l:9,pont:.45,r:0,pv:260,hl:5.5,hw:1.45}};
let nefs=[],vis=null,t=0;
const LISTE=[['m','emporia',['emporia','drepane']],['m','emporia',['emporia','halia']],['m','drepane',['halia','drepane']],['p','emporia'],['p','drepane'],['p','emporia',null,1],['g','drepane'],['g','emporia'],['x','emporia'],['x','drepane',null,1]];
// ---- les routes : tout droit, sauf qu'on contourne Ophioussa
const TOUR=300;
function detour(a,b,n=0){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,k=clamp(-(a.x*dx+a.z*dz)/l,0,1),x=a.x+dx*k,z=a.z+dz*k,d=Math.hypot(x,z);if(d>=TOUR-18||n>3)return[b];let ux=x/(d||1),uz=z/(d||1);if(d<20){ux=-dz/Math.sqrt(l);uz=dx/Math.sqrt(l);if(ux<0){ux=-ux;uz=-uz}}const m={x:ux*(TOUR+40),z:uz*(TOUR+40)};return[...detour(a,m,n+1),...detour(m,b,n+1)]}
export const route=(a,b)=>detour(a,b);
const large=id=>id=='halia'?{x:-440,z:clamp(PLACES.halia.z,-700,700)}:monde(id,0,150),place=(id,i)=>{const q=monde(id,i%2?25:-25,QUAI+5.2);return{...q,yaw:Math.PI/2}};
function trajet(n){const de=n.R[n.i],a=n.R[1-n.i];n.i=1-n.i;const P=[];if(de!='halia')P.push({...large(de)});P.push(...route(large(de),large(a)));if(a!='halia'){const q=place(a,n.id);P.push(monde(a,n.id%2?25:-25,QUAI+22),{...q,fin:1})}else P[P.length-1]={...P[P.length-1],fin:1};n.P=P}
// pêcheurs et patrouilles font le tour de leur île, par petites cordes qui ne coupent jamais la terre
function ronde(n){const x=n.k=='x',c=n.R0||(x?{x:0,z:0}:ILES[n.v]),R=n.siege?26:x?n.pl?385:350:n.k=='g'?215:n.pl?235:200,P=[];n.a??=x&&!n.siege?(n.pl?2.4:-.9):rnd(0,TAU);for(let i=0;i<(n.k=='p'?3:10);i++){n.a+=n.k=='p'?rnd(.35,.8):TAU/10;const r=R+(n.k=='p'?rnd(-8,14):0);P.push({x:c.x+Math.cos(n.a)*r,z:clamp(c.z+Math.sin(n.a)*r,-822,822),att:n.k=='p'?28:0})}n.P=P}
function cree(){nefs=LISTE.map(([k,v,R,pl],id)=>{const n={id,k,v,R,pl,i:0,att:0,vi:0,yaw:rnd(0,TAU),P:[]};if(R){n.i=id%2;const q=n.R[n.i]=='halia'?large('halia'):place(n.R[n.i],id);n.x=q.x;n.z=q.z;n.yaw=Math.PI/2;n.att=id%2?8:0;if(!(id%2)){trajet(n);const s=n.P[Math.min(1,n.P.length-1)];n.x=s.x;n.z=s.z;n.P.splice(0,2)}}else{ronde(n);n.x=n.P[0].x;n.z=n.P[0].z}return n})}
// une ronde interrompue reprend là où l'on se trouve
export function reroute(n){if(n.R||n.desc)return;const c=n.R0||(n.k=='x'?{x:0,z:0}:ILES[n.v]);n.a=Math.atan2(n.z-c.z,n.x-c.x);ronde(n)}
let num=40;export function lance(o){const n={id:num++,tmp:1,att:0,vi:0,yaw:0,P:[],...o};if(n.siege)ronde(n);nefs.push(n);return n}
const neuf=n=>{const [k,v,R,pl]=LISTE[n.id],o={id:n.id,k,v,R,pl,i:0,att:0,vi:0,yaw:rnd(0,TAU),P:[],hors:n.hors};if(R){const q=R[0]=='halia'?large('halia'):place(R[0],n.id);o.x=q.x;o.z=q.z;o.att=20}else{ronde(o);o.x=o.P[0].x;o.z=o.P[0].z}return o};
function perdu(n,i){otes(n);if(n.tmp)nefs=nefs.filter(o=>o!==n);else{n.hors=S().day+1;nefs[nefs.indexOf(n)]=neuf(n)}}
const nom=n=>n.visi?'Navire':GENRES[n.k].n;
export const nomNef=(n,b)=>n.k=='x'?b?'navire pirate':'Navire pirate':`${b?GENRES[n.k].n.toLowerCase():GENRES[n.k].n} ${VI.VILS[n.v].de}`;
function bouge(n,dt){if(n.hors>S().day){if(n.m)n.m.visible=false;return}
 if(n.coule){const c=g.now()-n.coule;if(n.eq){n.eq.forEach(g.removeEnt);n.eq=null}if(n.m){n.m.position.y=-Math.max(0,c-1)*.8;n.m.rotation.z=Math.min(.7,c*.16);n.m.rotation.x=-Math.min(.35,c*.07);if(Math.random()<dt*9&&c<7)g.chips(n.x+rnd(-2,2),.1,n.z+rnd(-3,3),'#eaf7fb',2,2)}if(c>9)perdu(n);return}
 if(n.parti&&!n.visi&&(dst(n,S().p)>240||(n.pT=(n.pT||0)+dt)>70))return perdu(n);
 if(GM.mene(n,dt)){}else if(n.arret>g.now())n.vi=lerp(n.vi,0,Math.min(1,dt*1.2));else if(n.att>0){n.att-=dt;n.vi=lerp(n.vi,0,Math.min(1,dt));if(n.att<=0&&!n.P.length&&!n.visi)n.R?trajet(n):ronde(n)}else{const q=n.P[0];if(!q){if(!n.visi)n.att=1;return}const d=dst(n,q),G=GENRES[n.k],lent=q.fin?clamp(d/16,.16,1):q.att?clamp(d/10,.3,1):1;
   const p=S().p,nav=S().nav,B=nav?.on&&dst(nav,n)<15?nav:null,dev=B&&Math.cos(Math.atan2(B.x-n.x,B.z-n.z)-n.yaw)>.3;n.vi=lerp(n.vi,dev?0:G.v*lent*(n.fuit>g.now()?1.6:1),Math.min(1,dt*.7));
   if(q.fin&&d<13){n.yaw=tour(n.yaw,q.yaw??n.yaw,dt*.6);const m=Math.min(d,Math.max(.7,n.vi)*dt);if(d>.05){n.x+=(q.x-n.x)/d*m;n.z+=(q.z-n.z)/d*m}if(d<.3&&(q.yaw==null||Math.abs(Math.sin(n.yaw-q.yaw))<.05)){n.P.shift();n.att=n.visi?1e9:rnd(45,75);n.quai=1;n.arrive?.()}}
   else{n.quai=0;n.yaw=tour(n.yaw,Math.atan2(q.x-n.x,q.z-n.z),dt*(.35+n.vi*.05));n.x+=Math.sin(n.yaw)*n.vi*dt;n.z+=Math.cos(n.yaw)*n.vi*dt;if(d<(q.fin?0:q.att?5:16)){n.P.shift();if(q.att)n.att=q.att;if(q.sort)n.parti=1}}}
 const ciel=!g.G.sous,D=dst(n,S().p);if(D<430&&ciel){if(!n.m){const G=GENRES[n.k],m=n.m=new T.Group(),v=n.vo=buildMesh('toile_'+n.k);v.position.set(0,G.h+.2,G.z);m.add(buildMesh('nef_'+n.k),v);g.ajoute(m)}n.m.visible=true;const i=n.id*1.7;n.y=Math.sin(t*1.05+i)*.07+Math.sin(t*.6+i)*.04;n.m.position.set(n.x,n.y,n.z);n.m.rotation.set(Math.sin(t*.8+i)*.016,n.yaw,Math.sin(t*.7+i)*.028,'YXZ');n.vo.scale.y=lerp(n.vo.scale.y,n.quai||n.att>0?.13:.2+.8*clamp(n.vi/4,0,1),Math.min(1,dt));if(n.vi>2&&D<150&&Math.random()<dt*n.vi*.4){const s=Math.random()<.4?4.6:-5;g.chips(n.x+Math.sin(n.yaw)*s,.1,n.z+Math.cos(n.yaw)*s,'#eaf7fb',1,1)}}else if(n.m)n.m.visible=false;
 marins(n,D<75&&ciel)}
// deux marins sur le pont quand on est assez près pour les voir
function marins(n,pres){if(!pres){if(n.eq){n.eq.forEach(g.removeEnt);n.eq=null}return}if(n.eq?.every(e=>!e.gone))return;n.eq=[0,1].map(i=>{const g_=n.k=='g',e=g.spawn(n.k=='x'?i?'pillarda':'pillard':g_?'hoplite':i?'villageoise':'villageois',n.x,n.z,{fac:'grec',vil:n.v,large:'mer',nef:n,nm:' ',l:3});e.pl=i?[.1,GENRES[n.k].z+(n.k=='p'?1.3:1.5)]:[0,n.k=='p'?-2:-3.6];return e})}
export function marin(e,dt,vu){const n=e.nef,[u,v]=e.pl,a=Math.sin(n.yaw),b=Math.cos(n.yaw);e.x=n.x+b*u+a*v;e.z=n.z-a*u+b*v;e.y=(n.y||0)+GENRES[n.k].pont;const r=n.arret>g.now()?Math.atan2(S().p.x-e.x,S().p.z-e.z):n.yaw;e.yaw=r;if(e.R.g.visible=e.vis=vu){pose(e.R,dt,0,-1);e.R.g.position.set(e.x,e.y,e.z);e.R.g.rotation.set(0,r,0)}}
// deux coques ne se traversent pas : vrai si l'on se rapproche trop d'un navire
export const heurte=(x,z,n,q)=>nefs.find(o=>{const d=Math.hypot(o.x-x,o.z-z);if(d>14||o.coule||o.hors>S().day||d>=Math.hypot(o.x-n.x,o.z-n.z))return false;const G=GENRES[o.k],a=Math.sin(o.yaw),b=Math.cos(o.yaw),c=Math.sin(n.yaw),e=Math.cos(n.yaw);return[q.hl,0,-q.hl*.8].some(k=>{const X=x+c*k-o.x,Z=z+e*k-o.z,v=(X*a+Z*b)/(G.hl+.2),u=(X*b-Z*a)/(G.hw+q.hw*.5);return u*u+v*v<1})});
// ---- héler un navire
export function pres(){const p=S().p,on=NA.enMer(),R=on?30:12;let b=R,r=null;for(const n of nefs)if(!n.visi&&!n.coule&&!n.al&&!(n.hors>S().day)){const d=dst(n,p);if(d<b){b=d;r=n}}return r}
export function focus(tr){if(NA.enMer())return;const n=pres();if(n&&n.quai){const p=S().p;tr({x:lerp(p.x,n.x,.25),z:lerp(p.z,n.z,.25)},2,{k:'nef',n,t:`Parler à l'équipage : ${nomNef(n,1)}`},.4)}}
export function hele(n){const e=GM.hostile(n);if(!e)n.arret=g.now()+12;fx('ui');g.G.ui.open('nef',e?{n,v:'aborder'}:{n})}
export function salue(n){n.arret=g.now()+4;const s=S(),v=VI.vil(n.v);fx('join');const a=CT.CITES[(n.id+s.day)%2];let m=`« ${CT.rumeur(a)}. »`;if(VI.palier(n.v)<1)m='« Passe ton chemin ! »';else if(n.sal!=s.day){n.sal=s.day;if(v.sal!=s.day){v.sal=s.day;VI.bouge(n.v,2)}}return m}
// ---- l'abordage : ta troupe à bord contre leur équipage, réglé d'un coup
const vaut=e=>e.hp*.12+g.dmE(e)*4*(1+(e.d.arm||0));
export function forces(n){const a=g.G.ents.filter(e=>e.abord&&vif(e)&&e.d.dmg),moi=S().p.hp*.12+55+S().p.l*5,G=GENRES[n.k],l=n.k=='x'||n.desc?clamp(S().p.l*.8,7,24):G.l,q=G.eq*(26+l*9.5)*(.35+.65*Math.max(0,GM.pv(n)/GM.pvMax(n)));return{moi:Math.round(moi+a.reduce((s,e)=>s+vaut(e),0)),eux:Math.round(q),a}}
export const cargaison=n=>{const L=n.k=='x'?{cuivre:8,bronze:5,vin:2,viandec:4}:n.k=='p'?{poisson:12,huile:1}:n.k=='g'?{bronze:8,fleche:18,bandage:3,fer:3}:{[n.v=='emporia'?'vin':'fer']:4,huile:3,pourpre:2,bronze:4};return L};
export function aborde(n){if(n.vide>=S().day||!NA.enMer())return;const f=forces(n),r=f.eux/Math.max(1,f.moi),ok=r*rnd(.86,1.14)<1,pe=clamp(r*.42,.05,.85);n.arret=g.now()+6;g.G.pause=true;fx('horn');g.G.ui.fade(()=>{g.G.pause=false;const p=S().p;if(S().dead||!g.G.on)return;p.hp=Math.max(12,p.hp-g.maxHp()*pe*rnd(.7,1.1));for(const e of f.a)e.hp=Math.max(e.max*.08,e.hp-e.max*pe*rnd(.6,1.2));fx('slam');g.G.shake=.35;const en=GM.hostile(n);if(n.k!='x'&&!n.desc)VI.bouge(n.v,ok?GENRES[n.k].r:GENRES[n.k].r*.6);const st=S().st;
  if(ok){n.vide=S().day+1;st.abo=(st.abo||0)+1;const L=cargaison(n),c=NA.cale(S().nav),d=n.k=='p'?15:n.k=='g'?60:90+S().day%5*10;for(const k in L)c.inv[k]=(c.inv[k]||0)+L[k];g.give('drachme',d);if(!en)g.xp(n.k=='g'?160:70);dit(`Navire pris : ${Object.entries(L).map(([k,q])=>`${q} ${ITEMS[k].n.toLowerCase()}`).join(', ')} dans ta cale${n.k=='x'||n.desc?'':`. ${VI.VILS[n.v].n} ne l'oubliera pas`}`,'or');if(en)GM.coule(n,1)}
  else dit(`L'équipage ${n.k=='x'?'pirate':VI.VILS[n.v].de} te repousse. Reviens avec plus de compagnons à bord`,'mal');n.fuit=g.now()+40;n.arret=0;g.save()})}
// ---- les visiteurs
const GENRE_V={marchand:'un navire marchand',emissaire:'un émissaire',refugies:'des réfugiés, sans armes',soldats:'des soldats amis'};
const etendard=()=>g.G.structs.find(s=>s.k=='etendard');
const flot=(x,z)=>H(x,z)<-1.1;
// où accoster : au bout du ponton s'il y en a un, sinon la plage la plus proche du camp
export function accostage(c){const po=NA.pontons().filter(s=>dst(s,c)<230).sort((a,b)=>dst(a,c)-dst(b,c))[0];
 const suit=(x,z,a)=>{let n=0;for(let r=0;r<=250;r+=6)if(flot(x+Math.sin(a)*r,z+Math.cos(a)*r))n=r;else break;return n};
 const loin=(x,z,a0)=>{let b=null;for(let i=0;i<13;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.2,n=suit(x,z,a);if(!b||n>b.n+20)b={a,n}}return b};
 if(po){const m=NA.mouillage(po,1),a=po.r,b=loin(m.x,m.z,a);if(b.n>60){const L=[[1.9,-1.2],[-1.9,-1.2],[2.2,-3],[-2.2,-3],[0,-2.6]].map(([u,v])=>({x:po.x+Math.cos(a)*u+Math.sin(a)*v,z:po.z-Math.sin(a)*u+Math.cos(a)*v})).filter(q=>H(q.x,q.z)>.35);if(L.length)return{m,b,q:L[0],a,po}}}
 let r=null;for(let i=0;i<36;i++){const a=i*.1745;for(let d=18;d<240;d+=3){const x=c.x+Math.sin(a)*d,z=c.z+Math.cos(a)*d;if(H(x,z)<.1){if(!r||d<r.d)r={d,a};break}}}if(!r)return null;
 for(let d=r.d+4;d<r.d+45;d+=1.5){const x=c.x+Math.sin(r.a)*d,z=c.z+Math.cos(r.a)*d;if([-5.5,0,5.5].every(k=>flot(x+Math.cos(r.a)*k,z-Math.sin(r.a)*k)&&flot(x+Math.cos(r.a)*k+Math.sin(r.a)*2,z-Math.sin(r.a)*k+Math.cos(r.a)*2))){const b=loin(x,z,r.a);if(b.n<60)continue;for(let e=r.d-1;e>r.d-14;e--){const q={x:c.x+Math.sin(r.a)*e,z:c.z+Math.cos(r.a)*e};if(H(q.x,q.z)>.7)return{m:{x,z,yaw:r.a+Math.PI/2},b,q,a:r.a}}}}return null}
const niveauPort=c=>Math.max(0,...NA.pontons().filter(s=>dst(s,c)<230).map(s=>s.nv||1));
const amis=()=>VI.TOUS.filter(id=>VI.palier(id)>=3&&(VI.vil(id).vu));
export function visite(k){const c=etendard();if(!c||vis)return null;const po=niveauPort(c),L=amis();if(!k){const P=[['marchand',2+po*1.5],['emissaire',1.2],['refugies',1.2],['soldats',L.length?1.2:0]].filter(q=>q[0]!=S().large.vk||q[0]=='marchand');let r=Math.random()*P.reduce((a,q)=>a+q[1],0);k=P[0][0];for(const q of P)if((r-=q[1])<0){k=q[0];break}}
 if(k=='soldats'&&!L.length)k='marchand';const o=accostage(c);if(!o)return null;const v=k=='soldats'?L[Math.random()*L.length|0]:k=='emissaire'&&L.length&&Math.random()<.5?L[Math.random()*L.length|0]:CT.CITES[Math.random()<.65?0:1],cite=CT.CITES.includes(v),R=o.b.n,S0={x:o.m.x+Math.sin(o.b.a)*R,z:o.m.z+Math.cos(o.b.a)*R};
 const n={id:20,k:k=='refugies'?'p':k=='soldats'?'g':'m',v,visi:1,x:S0.x,z:S0.z,yaw:o.b.a+Math.PI,vi:5,att:0,P:[{x:o.m.x+Math.sin(o.b.a)*18,z:o.m.z+Math.cos(o.b.a)*18},{...o.m,fin:1}],eq:null};vis={k,n,v,cite,o,c:{x:c.x,z:c.z},S0,st:'mer',L:[]};n.arrive=debarque;nefs.push(n);S().large.vk=k;
 const g_=gardes().length;fx(g_?'cor':'horn');dit(g_?`Une voile approche. Ton garde a reconnu ${GENRE_V[k]}${k=='refugies'?'':' '+VI.VILS[v].de}`:'Une voile inconnue approche de ta côte. Un garde dans une tour te dirait qui c\'est','or');return vis}
function debarque(){const V=vis;if(!V||V.st!='mer')return;V.st='la';V.fin=g.now()+DAY*(V.k=='marchand'?.2+.06*niveauPort(V.c):.24);const q=V.o.q,ne=(k,i,z)=>{const a=V.o.a,u=(i%2?-1:1)*Math.ceil(i/2)*1.5,x=q.x+Math.cos(a)*u-Math.sin(a)*(i>2?1.4:0),y=q.z-Math.sin(a)*u-Math.cos(a)*(i>2?1.4:0),w={x,z:y,r:a+Math.PI},e=g.spawn(k,x,y,{fac:'grec',vil:V.v,large:'visi',fixe:w,l:8,hp:260,...z});e.yaw=w.r;V.L.push(e);return e};S().st.vis=(S().st.vis||0)+1;fx('pick');
 if(V.k=='marchand'){ne('villageois',0,{nm:'Marchand',visi:'Commercer avec le marchand'});dit('Un marchand a débarqué. Il reste jusqu\'à ce qu\'il reprenne la mer','or')}
 else if(V.k=='emissaire'){const A=VI.VILS[V.v].aime,K=Object.keys(A),k=K[S().day%K.length];V.dem={k,n:Math.ceil(A[k]*1.4)};ne('villageoise',0,{nm:'Émissaire',visi:`Écouter l'émissaire ${VI.VILS[V.v].de}`});dit(`Un émissaire ${VI.VILS[V.v].de} t'attend sur le rivage`,'or')}
 else if(V.k=='refugies'){const K=['frondeur','epeiste','archer'];V.u=K[Math.random()*3|0];V.l=clamp(Math.round(S().p.l*.6),1,14);ne('villageois',0,{nm:'Réfugié',visi:'Écouter les réfugiés'});ne('villageoise',1,{nm:'Réfugiée',visi:'Écouter les réfugiés'});ne('villageoise',2,{nm:'Réfugiée',visi:'Écouter les réfugiés'});dit('Des réfugiés ont débarqué sur ta côte','or')}
 else{const V0=VI.VILS[V.v];for(let i=0;i<3;i++){const e=VI.garde_(V.v,V0.g[i],q.x+rnd(-2,2),q.z+rnd(-2,2),V0.l+2,{renf:V.c,large:'visi'});V.L.push(e)}V.fin=g.now()+DAY*.65;V.n.att=.1;repart(V.n);dit(`${V.L.length} soldats ${V0.de} montent la garde chez toi jusqu'à la nuit`,'or')}}
function repart(n){n.arrive=null;n.att=0;n.quai=0;n.P=[{x:vis.o.m.x+Math.sin(vis.o.b.a)*25,z:vis.o.m.z+Math.cos(vis.o.b.a)*25},{...vis.S0,sort:1}]}
export const visiteur=()=>vis;
export function conclus(k){const V=vis;if(!V||V.st!='la')return;const ui=g.G.ui;
 if(k=='don'){if(!g.has({[V.dem.k]:V.dem.n}))return fx('no');g.take({[V.dem.k]:V.dem.n});VI.bouge(V.v,12);g.give('drachme',70);g.xp(60);fx('join');dit(`${VI.VILS[V.v].n} te remercie`,'or')}
 else if(k=='refus'){VI.bouge(V.v,-3)}
 else if(k=='accueil'){const c={viandec:6};if(!g.has(c))return fx('no');if(plein({d:U[V.u]}))return dit('Ta troupe est complète : construis des tentes ou des lits','mal');g.take(c);const o=V.L[0],e=g.spawn(V.u,o.x,o.z,{fac:'neutral',l:V.l});g.join(e,'se joint à toi, reconnaissant');S().st.ref=(S().st.ref||0)+1}
 else if(k=='nourrir'){const c={viandec:4};if(!g.has(c))return fx('no');g.take(c);VI.bouge('emporia',8);g.xp(40);fx('join');dit('Nourris, ils reprennent la mer vers Emporia et y parleront de toi','or')}
 V.fin=0;V.fait=1}
function visites(d){const e=S().large;if(!vis){if(!e||S().dead||g.G.sous||NA.enMer()||g.G.raid||g.G.assaut||S().day<e.nx||S().t<DAY*.08||S().t>DAY*.5||S().raidDay&&S().day>=S().raidDay)return;const c=etendard();if(!c||dst(c,S().p)>170)return;e.nx=S().day+[3,3,2,1][niveauPort(c)];visite();return}
 const V=vis,D=dst(S().p,V.c);if(D>430&&!NA.enMer()||D>700||V.t>600&&V.st=='mer')return finit();V.t=(V.t||0)+d;
 if(V.st=='la'){if(V.k!='soldats'&&!V.L.some(vif)){V.fin=0;V.fait=1}if(g.now()>V.fin||S().t>DAY*.86&&V.k=='soldats'){V.st='fin';for(const q of V.L)if(vif(q)){q.fixe=null;q.part={x:V.o.m.x,z:V.o.m.z,t:20};q.visi=null}if(V.k!='soldats')repart(V.n);if(!V.fait&&V.k!='soldats')dit(V.k=='marchand'?'Le marchand reprend la mer':'Lassés d\'attendre, tes visiteurs reprennent la mer');if(V.k=='soldats')dit('Tes alliés rentrent chez eux')}}
 else if(V.st=='fin'){for(const q of V.L)if(vif(q)&&(dst(q,V.o.m)<11||dst(q,V.o.q)<2.2||(q.pt=(q.pt||0)+d)>14))g.removeEnt(q);if((V.n.parti||V.k=='soldats')&&!V.L.some(vif))finit()}}
function finit(){for(const q of vis.L)if(vif(q))g.removeEnt(q);otes(vis.n);nefs=nefs.filter(n=>n!==vis.n);vis=null}
const otes=n=>{if(n.eq)n.eq.forEach(g.removeEnt);n.eq=null;if(n.m)g.retire(n.m)};
// ---- repères : les visiteurs, et les voiles proches quand on est en mer
export function reperes(){const M=[],p=S().p;if(vis&&vis.st!='fin'){const o=vis.st=='mer'?vis.n:vis.L.find(vif);if(o&&vis.k!='soldats'||vis.st=='mer')M.push({t:vis.st=='mer'?gardes().length?{marchand:'Marchand',emissaire:'Émissaire',refugies:'Réfugiés',soldats:'Alliés'}[vis.k]:'Voile':{marchand:'Marchand',emissaire:'Émissaire',refugies:'Réfugiés'}[vis.k],x:o.x,z:o.z,c:'or',d:1,pr:0})}
 if(NA.enMer())for(const n of nefs.filter(n=>!n.visi&&!n.coule&&!n.desc&&!(n.hors>S().day)&&dst(n,p)<260).sort((a,b)=>dst(a,p)-dst(b,p)).slice(0,3))M.push({t:n.al?'Allié':{m:'Marchand',g:'Patrouille',p:'Pêcheur',x:'Pirates'}[n.k],x:n.x,z:n.z,c:n.al?'ali':GM.hostile(n)||VI.palier(n.v)<1?'mal':'card',d:1,pr:2});return M}
export const navires=()=>nefs;
let t1=0;
export function raz(){for(const n of nefs)otes(n);nefs=[];vis=null;t1=0;t=0;NA.encombre(()=>nefs.filter(n=>n.visi&&n.quai))}
// la mer ne vit que lorsqu'on peut la voir ou qu'on y a déjà goûté
export function pas(dt){t+=dt;if(!nefs.length)cree();const loin=ZO.ici()&&S().p.x<-900;if(!loin)for(const n of nefs.slice())bouge(n,dt);if((t1-=dt)<=0){t1=.5;visites(.5)}if(vis?.n.parti&&vis.k=='soldats'&&vis.n.m){otes(vis.n);vis.n.m=null;nefs=nefs.filter(n=>n!==vis.n)}}

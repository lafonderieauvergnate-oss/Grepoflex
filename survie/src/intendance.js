// Le deuxième camp : un compagnon en devient l'intendant. Quand tu es loin, il y fait travailler les habitants, et un bateau relie les deux réserves.
// Tant que tu es sur place, rien ne change : chacun travaille pour de vrai. Au loin, le travail est compté par tranches, sans animer personne.
// (importé par game.js et réciproquement : rien ici ne touche à game.js avant le premier appel)
import {ITEMS,BUILDS,DAY,APT,POSTES,RENDE} from './data.js';
import {fx} from './snd.js';
import {depots,stock,centre,RAYON} from './cite.js';
import {VIVRE} from './foyer.js';
import {chemin} from './cap.js';
import * as CV from './convois.js';
import * as NA from './navire.js';
import * as ZO from './zones2.js';
import * as g from './game.js';
const S=()=>g.S,dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),FORCE=[0,1,1.6,2.4],ESC=40;
export const ile=p=>ZO.sur(p.x)?'Aithalia':'Ophioussa';
export const etat=()=>S().int||null;
// ---- où sont les deux camps : celui de l'étendard (ou le plus fourni), et celui de l'autre île
const cofs=()=>g.G.structs.filter(s=>BUILDS[s.k].cof),plusGros=L=>{let b=null,m=0;for(const s of L){const n=L.filter(o=>dst(o,s)<RAYON).length;if(n>m){m=n;b=s}}return b&&centre(b)};
export function second(){if(S().int)return S().int;const e=g.etendard(),a=e?ZO.sur(e.x):false;return plusGros(cofs().filter(s=>ZO.sur(s.x)!=a))}
export function premier(){const b=second(),e=g.etendard(),i=b&&ZO.sur(b.x);if(e&&(!b||ZO.sur(e.x)!=i))return centre(e);return b&&plusGros(cofs().filter(s=>ZO.sur(s.x)!=i))}
export const habitants=(o=S().int)=>o?g.G.ents.filter(e=>e.fac=='ally'&&!e.dead&&!(e.down>0)&&!e.cv&&e.o?.k=='recolter'&&dst(e.o,o)<RAYON):[];
export const intendant=()=>g.G.ents.find(e=>e.int&&e.fac=='ally'&&!e.dead)||null;
export const loin=()=>{const i=S().int;return!!i&&dst(i,S().p)>330};
// vrai si l'intendant s'occupe de lui en ton absence
let abs=false;export const gere=e=>abs&&!!S().int&&e.o?.k=='recolter'&&!e.cv&&dst(e.o,S().int)<RAYON;
export const candidats=()=>{const o=second();return o?g.allies().filter(e=>e.d.h&&!e.jeune&&!e.cv&&!e.abord&&!(e.down>0)&&dst(e,o)<RAYON*1.4).sort((a,b)=>b.l-a.l):[]};
// ce qui voyage d'office : le métal et les matériaux vers chez toi, les repas vers là-bas. 1 : vers le premier camp, -1 : vers le second
const DEFAUT={bois:1,pierre:1,cuivre:1,etain:1,minfer:1,fourrure:1,peau:1,viandec:-1,galette:-1};
export const BIENS=['bois','pierre','fibre','peau','cuivre','etain','minfer','fourrure','bronze','fer','pavot','baies','viandec','viandef','poissonf','poissong','galette'];
export function nomme(e){const o=second();if(!o||!candidats().includes(e)){fx('no');return false}const v=intendant();if(v&&v!==e)v.int=0;e.int=1;
 if(!S().int)S().int={x:o.x,z:o.z,t:g.now(),n:null,r:{...DEFAUT},a:{},h:{},p:{},j:S().day};g.order('recolter',e,{x:o.x,z:o.z,j:undefined});S().st.int=1;fx('level');g.G.ui.toast(`${e.nm} devient intendant de ton camp d'${ile(o)}`,'or');g.G.ui.dirty=1;g.save();return true}
export function renvoie(txt){const e=intendant();if(e)e.int=0;if(S().int?.n)delie();S().int=null;abs=false;for(const a of g.G.ents)a.gt=0;g.G.ui.toast(txt||'Ton deuxième camp n\'a plus d\'intendant');g.G.ui.dirty=1}

// ---- une tranche de travail, en jours. PJ : ce qu'un habitant de niveau 1 rapporte par jour ; q : la réserve au-delà de laquelle il passe à autre chose
const PJ={bois:[130,'bois',480],pierre:[105,'pierre',360],fibre:[110,'cueil',360],baies:[70,'cueil',240],cuivre:[34,'minerai',160],etain:[13,'minerai',72],pavot:[12,'cueil',64],poisson:[26,'peche',60],viande:[16,'chasse',40]};
const LIE={viande:{peau:.4},minerai:{minfer:.3},chasse:{fourrure:.25}};
const posteDe=(o,r)=>g.G.structs.find(s=>POSTES[s.k]?.o[r]&&dst(s,o)<RAYON);
function tache(e,st,pris){const j=e.o.j,po=e.o.po&&g.G.structs.find(s=>POSTES[s.k]&&Math.hypot(s.x-e.o.po[0],s.z-e.o.po[1])<.5),a=APT[e.k]||{};let b=null,bs=.999;for(const r in PJ){const [,m,q]=PJ[r];if(po&&!POSTES[po.k].o[r]||!po&&j&&j!=m&&!(j=='ferme'&&m=='cueil')||!a[m]&&!(po&&POSTES[po.k].j.some(k=>a[k])))continue;if(m=='peche'&&!posteDe(S().int,r))continue;const v=(st[r]||0)/q+(pris[r]||0)*.22;if(v<bs){bs=v;b=r}}return b}
function verse(o,k,n){const h=S().int.h,v=(h[k]||0)+n,m=Math.floor(v);h[k]=v-m;if(m<=0)return;let d=depots(o).find(q=>q.bb)||depots(o)[0];if(!d){d=g.sack(o.x+.6,o.z+.6,{});d.dep=1}d.inv[k]=(d.inv[k]||0)+m;const a=S().int.a;a[k]=(a[k]||0)+m}
// du plafonne à 62 : le camp reste affamé tant que personne n'a mangé. Au camp, un feu suffit à griller la viande et le poisson du jour
function repas(o,L,d){let r=L.length*50*d+(S().int.du||0);const feu=g.G.structs.some(s=>s.k=='feu'&&dst(s,o)<RAYON),V=[...VIVRE.filter(v=>v[0]!='baies'),...(feu?[['viande',50],['poisson',46]]:[]),['baies',7]];for(const [k,v]of V)for(const q of depots(o))while(r>=v&&q.inv[k]>0){if(--q.inv[k]<=0)delete q.inv[k];r-=v}
 const faim=r>=62;S().int.du=faim?62:r;return!faim}
export const travaille=()=>S().int&&!S().int.faim;
function tranche(d){const o=S().int,L=habitants(),I=intendant();if(!L.length)return;const st=stock(o),nourri=repas(o,L,d),bon=1+Math.min(.3,(I?.l||1)*.012),pris={},ai=ZO.sur(o.x);
 if(!nourri&&!o.faim){g.G.ui.toast(`Ton camp d'${ile(o)} n'a plus rien à manger : on y travaille deux fois moins`,'mal')}o.faim=nourri?0:1;
 for(const e of L){e.fa=nourri?80:15;const r=tache(e,st,pris);if(!r)continue;pris[r]=(pris[r]||0)+1;const [n,m]=PJ[r],p=posteDe(o,r),q=n*d*FORCE[(APT[e.k]||{})[m]||1]*(1+.06*(e.l-1))*(p?1.35*(RENDE[p.nv||1]||1):1)*bon*(nourri?1:.5);verse(o,r,q);for(const k in LIE[r]||{})verse(o,k,q*LIE[r][k]);if(ai)for(const k in LIE[m]||{})verse(o,k,q*LIE[m][k]);g.uxp(e,26*d)}
 S().st.intp=(S().st.intp||0)+d;g.G.ui.dirty=1}

// ---- la liaison : un bateau va d'un ponton à l'autre, tant qu'on ne le rappelle pas
const port=o=>o&&NA.pontons().filter(s=>dst(s,o)<230).sort((a,b)=>dst(a,o)-dst(b,o))[0]||null;
export const ports=()=>[port(premier()),port(second())];
export const bateaux=()=>{const P=ports().filter(Boolean);return P.length<2?[]:NA.tous().filter(n=>!n.on&&P.some(s=>dst(s,n)<40))};
const large=s=>({x:s.x+Math.sin(s.r)*19,z:s.z+Math.cos(s.r)*19});
let rt=null;function route(){const [a,b]=ports();if(!a||!b)return null;const k=[a.x,a.z,b.x,b.z].map(Math.round).join();if(rt?.k!=k){const A=large(a),B=large(b),P=[A,...chemin(A,B)];rt={k,P,l:CV.long(P)}}return rt}
const duree=n=>Math.max(60,route().l/(NA.type(n).v*.42));
export function relie(n){if(!bateaux().includes(n)||S().int?.n||!route()){fx('no');return false}const [a,b]=ports(),la=dst(n,b)<dst(n,a)?1:0;NA.detache(n);const i=S().int;i.n=n;i.nt=g.now();i.s=la;i.q=1;charge(la);fx('horn');g.G.ui.toast(`Ton ${NA.type(n).n.toLowerCase()} relie maintenant tes deux camps`,'or');g.G.ui.dirty=1;g.save();return true}
export function delie(){const i=S().int,n=i?.n;if(!n)return;const [a,b]=ports(),s=(i.s?b:a)||a||b;i.n=null;NA.rattache(n,s,{P:[s?large(s):{x:n.x||0,z:n.z||0}]});oteVue();g.G.ui.dirty=1}
export const regle=(k,v)=>{const r=S().int.r;if(v)r[k]=v;else delete r[k];fx('order');g.G.ui.dirty=1};
// s : 0 au premier port, 1 au second. Du premier camp, on n'envoie que de quoi garnir l'autre ; du second, tout ce qui dépasse ses besoins
const camp=s=>s?S().int:premier();
function charge(s){const i=S().int,o=camp(s),n=i.n;if(!o)return;const inv=n.inv||(n.inv={}),src=stock(o),dest=stock(camp(1-s)||o);let pl=NA.cap(n)-NA.poids(n);
 const L=Object.keys(i.r).filter(k=>i.r[k]==(s?1:-1)&&src[k]>0).map(k=>[k,s?src[k]-(ITEMS[k].eat?10:0):Math.min(src[k]-20,60-(dest[k]||0))]).filter(q=>q[1]>0);
 // les biens rares d'abord ; chacun a droit à sa part de la cale
 L.sort((a,b)=>a[1]*ITEMS[a[0]].w-b[1]*ITEMS[b[0]].w);L.forEach(([k,v],j)=>{let m=Math.min(Math.floor(v),Math.floor(pl/(L.length-j)/ITEMS[k].w));if(m<=0)return;pl-=m*ITEMS[k].w;inv[k]=(inv[k]||0)+m;for(const d of depots(o)){const q=Math.min(m,d.inv[k]||0);if(!q)continue;if((d.inv[k]-=q)<=0)delete d.inv[k];m-=q;if(!m)break}})}
function decharge(s){const i=S().int,o=camp(s),inv=i.n.inv||{};if(!o)return;const d=depots(o).find(q=>q.bb);if(!d)return;for(const k in inv){d.inv[k]=(d.inv[k]||0)+inv[k];if(!s)i.p[k]=(i.p[k]||0)+inv[k];delete inv[k]}g.G.ui.dirty=1}
// q : 1 à quai, 0 en mer ; nt : depuis quand ; s : le port quitté, ou celui où il est
function liaison(){const i=S().int;if(!i?.n)return;if(!route()){delie();g.G.ui.toast('La liaison s\'arrête : il faut un ponton à chaque camp','mal');return}const t=g.now(),du=duree(i.n);for(let k=0;k<24;k++){if(i.q){if(t<i.nt+ESC)break;i.nt+=ESC;charge(i.s);i.q=0}else{if(t<i.nt+du)break;i.nt+=du;i.s=1-i.s;i.q=1;decharge(i.s);S().st.liai=(S().st.liai||0)+1}}if(t>i.nt+du)i.nt=t}
export const liaisonTxt=()=>{const i=S().int;if(!i?.n)return'';const n=k=>ile(k?i:premier()||{x:0});return i.q?`À quai à ${n(i.s)}`:`En mer vers ${n(1-i.s)}, arrivée dans ${CV.dans(Math.max(5,i.nt+duree(i.n)-g.now()))}`};
let vue=null;const oteVue=()=>{if(vue){g.retire(vue);vue=null}};
function montre(dt){const i=S().int;if(!i?.n||!rt){oteVue();return}const u=i.q?0:clamp((g.now()-i.nt)/duree(i.n),0,1),c=i.s?{P:rt.P,l:rt.l,a:1-u}:{P:rt.P,l:rt.l,a:u},q=CV.lieu(c,c.a),n=i.n;n.x=q.x;n.z=q.z;if(dst(q,S().p)>420||g.G.sous){if(vue)vue.visible=false;return}if(!vue){vue=NA.coque3(n);g.ajoute(vue)}vue.visible=true;vue.position.set(q.x,Math.sin(g.now()*1.1)*.07,q.z);const y=i.s?q.yaw+Math.PI:q.yaw,e=Math.atan2(Math.sin(y-vue.rotation.y),Math.cos(y-vue.rotation.y));vue.rotation.y+=clamp(e,-dt*1.2,dt*1.2);vue.v.scale.y=i.q?.13:1}
export const reperes=()=>{const n=S().int?.n;return n&&NA.enMer()&&dst(n,S().p)<450?[{t:'Liaison',x:n.x,z:n.z,c:'moi',d:1,pr:2}]:[]};

// ---- à chaque pas
let at=0;
export function raz(){oteVue();rt=null;abs=false;at=0}
export function reprend(){abs=loin();if(S().int?.n)route()}
function part(){for(const e of habitants()){g.leve(e);e.foe=e.goal=e.at=e.dec=e.tk=e.node=e.sg=null;e.atk=-1;e.v=0;for(const k in e.bag)verse(S().int,k,e.bag[k]);e.bag={}}}
export function pas(dt){const i=S().int;if(!i)return;if(i.n&&rt)montre(dt);if((at+=dt)<1)return;at=0;const t=g.now(),e=intendant();
 if(!e||e.o?.k!='recolter'||dst(e.o,i)>RAYON){renvoie(e?`${e.nm} n'est plus intendant`:'Ton intendant est mort : ton deuxième camp ne travaille plus sans toi');return}
 const l=loin();if(l!=abs){if(l){part();i.t=t}abs=l;if(!l)for(const a of habitants()){a.y=g.gy(a.x,a.z,a.y+2);a.dec=null;a.ch=null;a.but=null}}
 liaison();if(!S().int)return;if(!l){i.t=t;i.faim=0}else if(t-i.t>=24){let d=Math.min(2,(t-i.t)/DAY);i.t=t;while(d>0){const q=Math.min(d,.1);tranche(q);d-=q}}
 if(i.j!=S().day){i.j=S().day;i.av=i.a;i.pv=i.p;i.a={};i.p={}}}
// un habitant au loin : il est à son travail, on ne l'anime pas
export function absent(e){e.vis=e.R.g.visible=false;e.v=0;e.foe=e.goal=null;e.act=e.int?'Dirige ton deuxième camp':'Travaille sous l\'intendant';return true}
export const jours=o=>{const L=habitants(o).length,st=stock(o),v=VIVRE.reduce((a,[k,n])=>a+(st[k]||0)*n,0);return L?v/(L*50):0};

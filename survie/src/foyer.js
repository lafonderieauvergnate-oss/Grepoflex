// La vie du camp : la faim, le repas du soir pris ensemble, et une nuit dans un vrai lit.
import {ITEMS,DAY} from './data.js';
import {fx} from './snd.js';
import {hold} from './models.js';
import {va,stock,puise,RAYON} from './cite.js';
import {garde,somnole,alerte} from './guet.js';
import * as g from './game.js';
const hab=a=>a.o?.k=='recolter'||a.o?.k=='guet';// ceux qui vivent au camp
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),heure=()=>g.S.t/DAY;
export const VIVRE=[['viandec',50],['poissong',46],['galette',62],['viandef',46],['poissonf',42],['salaison',42],['baies',7]]; // ce que chaque vivre rend
const PLEIN=88,humain=e=>e.R.k=='h'&&!(e.sz>1.4)&&!e.R.rider;
export const repas=st=>Math.floor(VIVRE.reduce((a,[k,v])=>a+(st[k]||0)*v,0)/50);
// une maison fermée autour d'un lit : de case en case, tout doit être tenu par un mur, une porte ou une fenêtre, et couvert.
// Les portes comptent comme fermées : on les pousse avant de se coucher. Rend {ok, portes} ou {why}
const CLOT=new Set(['mur','porte','fenetre','comptoir','palissade','portail','rempart']),VOIS=[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]];
export function maisonClose(s){const L=g.G.structs,c=v=>(Math.floor(v/3)+.5)*3,la=(k,x,z,a,b)=>L.find(q=>q.k==k&&Math.abs(q.x-x)<.2&&Math.abs(q.z-z)<.2&&q.y>a&&q.y<b);
 const vu=new Map(),F=[],P=new Set(),va=(x,z,y)=>{const k=[x,z,Math.round(y/3.04)].join();if(!vu.has(k)){const o={x,z,y};vu.set(k,o);F.push(o)}};const y0=s.y;va(c(s.x),c(s.z),0);
 if(!la('toit',F[0].x,F[0].z,y0+1.8,y0+4.6)&&!la('escalier',F[0].x,F[0].z,y0-1,y0+1))return{why:'seule une maison fermée te protégerait'};
 while(F.length){const o=F.shift(),y=y0+o.y;if(vu.size>80)return{why:'ta maison n\'est pas fermée'};
  if(!la('toit',o.x,o.z,y+1.8,y+4.6)){if(la('escalier',o.x,o.z,y-1,y+1))va(o.x,o.z,o.y+3.04);else return{why:la('sol',o.x,o.z,y-1,y+1)||la('toit',o.x,o.z,y-1,y+1)||la('escalier',o.x,o.z,y-4,y-2)?'il manque un toit à ta maison':'il manque un mur à ta maison'}}
  // en haut d'un escalier, on tient aussi l'étage du dessous
  if(la('escalier',o.x,o.z,y-4,y-2))va(o.x,o.z,o.y-3.04);
  for(const [a,b]of VOIS){const m=L.find(q=>CLOT.has(q.k)&&Math.abs(q.x-o.x-a)<.2&&Math.abs(q.z-o.z-b)<.2&&Math.abs(q.y-y)<1);if(m){if(m.k=='porte'||m.k=='portail')P.add(m)}else va(o.x+a*2,o.z+b*2,o.y)}}
 for(const e of g.G.ents)if(!e.dead&&!e.gone&&!e.ko&&(e.fac=='bandit'||e.k=='loup'&&e.fac=='wild'||e.as))for(const o of vu.values())if(Math.abs(e.x-o.x)<1.5&&Math.abs(e.z-o.z)<1.5&&e.y>y0+o.y-1&&e.y<y0+o.y+2)return{why:'il est entré chez toi'};
 return{ok:1,portes:[...P]}}
const COUCHE={lit:1,paillasse:1,tente:2};
export const lits=()=>g.G.structs.reduce((a,s)=>a+(COUCHE[s.k]||0),0);
export const repose=e=>(e.rep||0)>g.now(),faim=e=>e.fa??80;
export const entrain=e=>(faim(e)<=0?.65:1)*(repose(e)?1.25:1);
const vide=e=>{if(!e.R.hand||e.R.k!='h')return;if(e.w0===undefined)e.w0=e.R.w??null;if(e.R.w)hold(e.R,null)};
function mange(e){const st=stock(e.o);let n=0;for(const [k,v]of VIVRE)while(faim(e)<PLEIN&&st[k]>0&&n<14){puise(e.o,k);st[k]--;e.fa=Math.min(100,faim(e)+v);n++}if(n){g.S.st.repas=(g.S.st.repas||0)+1;fx('eat',dst(e,g.S.p));g.G.ui.dirty=1}return n}
// place à table, ou autour du feu
function siege(e){const G=g.G,L=k=>G.structs.filter(s=>s.k==k&&dst(s,e.o)<RAYON);const pris=G.ents.filter(a=>a!==e&&a.sg&&hab(a)).map(a=>a.sg);
 if(e.sg&&G.structs.includes(e.sg.s)&&(e.sg.s.k=='table'||!L('table').length))return e.sg;
 if(humain(e))for(const s of L('table').sort((a,b)=>dst(a,e)-dst(b,e)))for(let i=0;i<6;i++){if(pris.some(q=>q.s===s&&q.i==i))continue;const x=(i%3-1)*.8,z=i<3?.84:-.84,c=Math.cos(s.r),n=Math.sin(s.r);return e.sg={s,i,t:1,x:s.x+x*c+z*n,z:s.z-x*n+z*c,yaw:s.r+(i<3?Math.PI:0)}}
 const f=L('feu')[0]||L('fontaine')[0];if(!f)return null;const i=pris.filter(q=>q.s===f).length,a=i*2.4,R=f.k=='feu'?2+(i%3)*.5:3;return e.sg={s:f,i,x:f.x+Math.sin(a)*R,z:f.z+Math.cos(a)*R,yaw:a+Math.PI}}
function couche(e){const G=g.G;if(e.lit&&G.structs.includes(e.lit.s))return e.lit;e.lit=null;if(!humain(e))return null;let b=1e9;for(const s of G.structs){const n=COUCHE[s.k];if(!n||dst(s,e.o)>RAYON*1.3)continue;for(let i=0;i<n;i++){if(G.ents.some(a=>a!==e&&hab(a)&&a.lit?.s===s&&a.lit.i==i))continue;const d=dst(s,e)+(s.k=='lit'?0:s.k=='tente'?25:50);if(d<b){b=d;e.lit={s,i}}}}return e.lit}
const danger=e=>g.G.raid&&g.G.raid.L?.some(o=>!o.dead)||g.G.ents.some(o=>!o.dead&&o.fac=='bandit'&&dst(o,e)<18);
function dormir(e){const l=couche(e);e.sg=null;vide(e);
 if(l){const s=l.s,dx=s.k=='tente'?(l.i?.5:-.5):0,x=s.x+Math.cos(s.r)*dx,z=s.z-Math.sin(s.r)*dx;if(e.lko>g.now()){}else{e.act='Rentre se coucher';if(!va(e,x,z,.95,{y:s.y+.3})){if(e.ch?.ko&&e.ch.c==e.but){e.lko=g.now()+200;e.lit=null}return}e.dort={x,z,y:s.y+(s.k=='lit'?.5:s.k=='paillasse'?.3:.08),yaw:s.r,b:1};e.act='Dort';e.goal=null;return}}
 const f=g.G.structs.find(s=>s.k=='feu'&&dst(s,e.o)<RAYON),c=f||e.o,i=g.G.ents.indexOf(e),a=i*1.9,R=f?2.2+(i%2)*.7:2.5+i%4;e.act='Cherche un coin où dormir';if(!va(e,c.x+Math.sin(a)*R,c.z+Math.cos(a)*R,.9))return;e.dort={x:e.x,z:e.z,y:e.y+.06,yaw:a};e.act='Dort à la belle étoile';e.goal=null}
// appelé avant tout travail ; vrai si l'habitant s'occupe de lui-même
export function vivre(e){const h=heure(),soir=h>.6&&h<.7,G=g.G;if(!soir&&e.dn)e.dn=e.mt=0;if(danger(e)){e.sg=null;return false}
 if(h>=.7){if(e.k=='minotaure'||e.d.vol&&e.d.bt)return false;e.tk=e.node=e.dec=null;dormir(e);return true}
 e.lit=null;
 if(soir&&(faim(e)<PLEIN||e.dn)||faim(e)<30&&!(e.vr>g.now())){const st=stock(e.o);if(!repas(st)&&!e.dn){e.vr=g.now()+60;if(soir&&G.jeun!=g.S.day){G.jeun=g.S.day;G.ui.toast('Tes habitants n\'ont rien à manger ce soir. Mets des vivres dans un coffre','mal')}}
  else{const s=siege(e);if(s){e.tk=e.node=e.dec=null;if(!va(e,s.x,s.z,s.t?.55:.8)){e.act='Va manger';return true}vide(e);if(s.t){e.x=s.x;e.z=s.z;e.R.assis=1}e.yaw=s.yaw;e.goal=null;e.act=e.dn?'À table, entre amis':'Mange';if(!s.t&&e.dn)e.act='Se repose près du feu';if(!e.mt)e.mt=g.now()+4;if(!e.dn&&g.now()>e.mt){e.mt=0;if(mange(e)&&soir)e.dn=g.S.day;else if(!soir)e.sg=null}return true}}}
 if(!soir){e.dn=0;e.mt=0;e.sg=null}return false}
// un garde descendu de sa tour : une couchette, ou un repas ; faux s'il n'y a rien à manger
export function relais(e,nuit){if(nuit){dormir(e);return true}const st=stock(e.o);if(!repas(st)){e.sg=null;return false}const s=siege(e);if(s){if(!va(e,s.x,s.z,s.t?.55:.8)){e.act='Va manger';return true}if(s.t){e.x=s.x;e.z=s.z;e.R.assis=1}e.yaw=s.yaw}e.goal=null;e.act='Mange';if(!e.mt)e.mt=g.now()+4;if(g.now()>e.mt){e.mt=0;mange(e);e.sg=null}return true}
export function besoins(e,dt){e.fa=Math.max(0,faim(e)-dt*50/DAY*g.dif().faim)}
// pendant le sommeil : au matin, ou si quelque chose ne va pas, on se lève
export function veille(e){if(garde(e)){if(somnole(e)&&!(e.hurtT>0)&&!alerte(e))return;if(e.dort.b)e.rep=g.now()+DAY*.68;e.lit=null;leve(e);return}if(heure()>=.7&&!(e.hurtT>0)&&!danger(e)&&(!e.lit||g.G.structs.includes(e.lit.s)))return;if(heure()<.7&&e.dort.b)e.rep=g.now()+DAY*.68;leve(e)}
export function leve(e){if(!e.dort)return;e.x=e.dort.x;e.z=e.dort.z;e.dort=null;e.R.dodo=0;e.act='';e.but=null;e.ch=null}
// le joueur passe la nuit : dîner et sommeil de tous, d'un coup
export function nuitee(d){let n=lits();for(const e of g.G.ents){if(e.fac!='ally'||e.dead||!hab(e)||g.gere(e))continue;leve(e);if(faim(e)<PLEIN&&!e.dn)mange(e);e.fa=Math.max(0,faim(e)-50*d);e.dn=0;e.sg=null;if(humain(e)&&n-->0)e.rep=g.now()+DAY*(d+.68)}}

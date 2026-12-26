// Bêtes légendaires : une seule à la fois sur l'île, chacune avec sa façon de se battre. Son trophée exposé renforce toute la troupe.
import * as T from '../lib/three.module.js';
import {H,slope,inLake,PLACES} from './world.js';
import {LEG,ITEMS,DAY} from './data.js';
import {itemMesh} from './models.js';
import {fx} from './snd.js';
import * as g from './game.js';
const dst=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),rnd=(a,b)=>a+Math.random()*(b-a),lim=(x,a,b)=>x<a?a:x>b?b:x;
const COINS=['au nord','au nord-est','à l\'est','au sud-est','au sud','au sud-ouest','à l\'ouest','au nord-ouest'];
// S.leg : m = abattues {espèce: jour}, k = celle qui rôde, x z = son territoire, l = niveau, hp = vie restante (0..1), vu = reconnue, j = jour de la prochaine
export const etat=()=>g.S.leg||(g.S.leg={m:{},j:4});
let E=null;// la bête en chair et en os
export const bete=()=>E&&!E.dead&&!E.gone?E:null;
export const nom=e=>LEG[e.leg].n;
let att=0;// avant son prochain coup spécial
// ---- l'arrivée
const LIEU={chevre:(x,z,h)=>h<20,sanglier:(x,z,h)=>h<18&&z<120,loup:(x,z,h)=>h>6&&z<95,centaure:(x,z,h)=>h<16&&x>0&&z<120,griffon:(x,z,h)=>h>17,cyclope:(x,z,h)=>h>6&&x<-20&&z<70};
function territoire(k){const p=g.S.p;for(let t=0;t<1600;t++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*195,x=Math.cos(a)*d,z=Math.sin(a)*d,h=H(x,z);
  if(h<1.8||slope(x,z)>(t>900?.6:.4)||inLake(x,z)||t<1200&&!LIEU[k](x,z,h)||Math.hypot(x-p.x,z-p.z)<70||Object.values(PLACES).some(q=>Math.hypot(x-q.x,z-q.z)<q.r+16)||g.G.structs.some(s=>Math.hypot(s.x-x,s.z-z)<55))continue;
  // de la place autour pour se battre
  let n=0;for(let i=0;i<8;i++){const X=x+Math.cos(i*.785)*11,Z=z+Math.sin(i*.785)*11;if(H(X,Z)>1&&!inLake(X,Z)&&Math.abs(H(X,Z)-h)<6)n++}if(n<(t>900?5:7))continue;return[x,z]}return null}
export const prochaine=()=>Object.keys(LEG).find(k=>!etat().m[k]);
export function appelle(k){const s=etat(),q=territoire(k);if(!q)return false;s.k=k;[s.x,s.z]=q.map(v=>Math.round(v));s.l=lim(g.S.p.l+1,LEG[k].l,LEG[k].l+5);s.hp=1;s.vu=0;
 const a=rnd(0,6.28);s.dx=Math.round(Math.cos(a)*18);s.dz=Math.round(Math.sin(a)*18);nait();const p=g.S.p,i=Math.round(Math.atan2(s.x-p.x,-(s.z-p.z))/(Math.PI/4)+8)%8;
 setTimeout(()=>{fx('order');g.G.ui.toast(`${LEG[k].r} ${COINS[i]}. Suis « Traces » sur la boussole`,'or')},2600);return true}
function nait(){const s=etat();att=1.5;E=g.spawn(s.k,s.x,s.z,{leg:s.k,men:1,l:s.l,nm:LEG[s.k].n,rb:0,don:{vie:0,force:0,vit:0}});if(E.R.robe)E.R.robe(LEG[s.k].c);E.hp=Math.max(1,E.max*(s.hp??1));return E}
// chaque matin, et à la reprise d'une partie
export function matin(){const s=etat();if(s.k||g.S.day<s.j)return;const k=prochaine();if(k&&g.S.p.l>=LEG[k].l-2)appelle(k)}
export function raz(){E=null;coup=null;X.clear();if(rond)rond.visible=false;if(roc){g.retire(roc);roc=null}}
export function reprend(){const s=etat();s.m=s.m||{};if(s.k&&LEG[s.k]&&!s.m[s.k])nait();else s.k=null}
export function garde(){if(bete())etat().hp=E.hp/E.max}
export function decouvre(){const s=etat();if(!s.k||s.vu)return;s.vu=1;fx('roar');g.G.ui.toast(`${LEG[s.k].n}, ${LEG[s.k].t}, niveau ${s.l}`,'or');g.G.ui.toast(LEG[s.k].a)}
// ---- la fin : le trophée revient toujours au joueur
export function tombe(e){if(!e.leg||e!==E)return;const s=etat(),k=e.leg;s.m[k]=g.S.day;s.k=null;s.j=g.S.day+2;coup=null;if(rond)rond.visible=false;g.S.st.leg=(g.S.st.leg||0)+1;g.give('t_'+k,1);fx('level');g.G.shake=.5;
 g.G.ui.toast(`${LEG[k].n} est ${LEG[k].f?'tombée':'tombé'} !`,'or');g.G.ui.toast(`Expose son trophée sur un socle : ${LEG[k].bt.toLowerCase()}`,'or');for(const o of g.G.ents)if(o.suite===e){o.ang=0;o.foe=null}setTimeout(()=>g.save(),0)}
// ---- trophées exposés : chacun compte une fois
const X=new Set();
export const a=k=>X.has(k);
export function compte(){const n=new Set(g.G.structs.filter(s=>s.tr).map(s=>s.tr));if(n.size==X.size&&[...n].every(k=>X.has(k)))return;X.clear();for(const k of n)X.add(k);
 for(const e of g.G.ents)if(e.fac=='ally'&&!e.dead){g.maj(e);e.hp=Math.min(e.hp,e.max)}g.G.ui.dirty=1}
export function montre(s){if(s.tm){s.m.remove(s.tm);s.tm=null}if(!s.tr)return;const m=s.tm=itemMesh('t_'+s.tr);m.scale.setScalar(1.75);m.position.y=1.06;s.m.add(m)}
export function expose(s,k){if(s.tr)reprends(s);s.tr=k;montre(s);compte();g.S.st.expo=(g.S.st.expo||0)+1;fx('join');g.chips(s.x,s.y+1.6,s.z,'#efbe5c',14,3);g.G.ui.toast(`Trophée exposé. ${LEG[k].bt}`,'or');g.save()}
export function reprends(s){if(!s.tr)return;const k=s.tr;s.tr=null;montre(s);g.give('t_'+k,1);compte()}
export const force=e=>(e.leg?LEG[e.leg].f_:1)*(e.fac=='ally'&&a('cyclope')?1.12:1);
export const vie=e=>e.leg?LEG[e.leg].v_/2.6:e.fac=='ally'&&a('chevre')?1.08:1;
export const allure=e=>e.leg?LEG[e.leg].s_:e.fac=='ally'&&a('griffon')?1.08:1;
// ---- ses coups. On les voit toujours venir : la bête se fige et le sol se marque
let coup=null,rond=null,roc=null;
function cercle(x,z,r,long,yaw=0){if(!rond){rond=new T.Mesh(new T.RingGeometry(.001,1,40,8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ff4a2e',transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));rond.renderOrder=3;rond.frustumCulled=false;rond.p0=rond.geometry.attributes.position.array.slice();g.ajoute(rond)}
 // la marque épouse le terrain, point par point
 const P=rond.geometry.attributes.position,o=rond.p0,c=Math.cos(yaw),s=Math.sin(yaw),l=long||r;for(let i=0;i<P.count;i++){const a=o[i*3]*r,b=o[i*3+2]*l,X=x+a*c+b*s,Z=z-a*s+b*c;P.setXYZ(i,X,g.gy(X,Z,g.gy(x,z)+1)+.1,Z)}P.needsUpdate=true;rond.visible=true}
const cibles=e=>[g.S.p,...g.G.ents].filter(o=>o!==e&&!o.dead&&(o===g.S.p?!g.S.dead:o.fac=='ally'&&!(o.down>0)));
function frappe(e,x,z,r,k){for(const o of cibles(e))if(Math.hypot(o.x-x,o.z-z)<r+(o.rad||.4)*.6&&Math.abs(o.y-g.gy(x,z))<3)g.hurt(o,g.dmE(e)*k,e)}
const prepare=(e,k,t,o={})=>{coup={k,t,d:t,...o};e.fige=t;e.atk=-1};
const GESTE={
 sanglier:(e,t,d)=>{if(d<5||d>24)return .5;const y=Math.atan2(t.x-e.x,t.z-e.z);e.yaw=y;prepare(e,'charge',.85,{y});cercle(e.x+Math.sin(y)*8,e.z+Math.cos(y)*8,1.6,9,y);fx('grogne',dst(e,g.S.p));return 6},
 centaure:(e,t,d)=>{if(d>28||d<5)return .5;prepare(e,'volee',.75,{o:t});cercle(t.x,t.z,1.7);return 6.5},
 griffon:(e,t,d)=>{if(d>7)return .4;prepare(e,'bourrasque',1);cercle(e.x,e.z,7);fx('roar',dst(e,g.S.p));return 7.5},
 cyclope:(e,t,d)=>{if(d<7||d>34)return .5;prepare(e,'rocher',1.35,{x:t.x+Math.sin(t.yaw||0)*(t.v||0)*.5,z:t.z+Math.cos(t.yaw||0)*(t.v||0)*.5});cercle(coup.x,coup.z,3.4);return 6}};
const LACHE={
 charge(e,c){e.charge=1.05;e.cy=c.y;e.chit=[];e.lance=1;fx('roar',dst(e,g.S.p))},
 volee(e,c){const t=c.o;if(t.dead)return;for(let i=-1;i<2;i++)g.shoot(e,e.x,e.y+e.ht*.75,e.z,{x:t.x+i*1.1,y:t.y+(t===g.S.p?1.1:t.ht*.5),z:t.z+i*-.8},42,g.dmE(e)*.8,0,'fleche')},
 bourrasque(e){fx('slam');g.G.shake=.5;for(let i=0;i<24;i++){const q=i*.262;g.chips(e.x+Math.cos(q)*5.5,e.y+.4,e.z+Math.sin(q)*5.5,'#dfe9f2',2,4)}const p=g.S.p;if(dst(p,e)<7&&!(p.roll>0))p.st=Math.max(0,p.st-45);frappe(e,e.x,e.z,7,.75)},
 rocher(e,c){fx('slam',Math.hypot(c.x-g.S.p.x,c.z-g.S.p.z));if(Math.hypot(c.x-g.S.p.x,c.z-g.S.p.z)<16)g.G.shake=.45;for(let i=0;i<16;i++){const q=i*.393;g.chips(c.x+Math.cos(q)*2.4,g.gy(c.x,c.z)+.3,c.z+Math.sin(q)*2.4,'#a29b8f',2,4)}frappe(e,c.x,c.z,3.4,.6);if(roc){g.retire(roc);roc=null}}};
let vuT=0;
export function step(dt){if((vuT-=dt)<0){vuT=.6;compte();const b=bete();if(b&&!etat().vu&&!g.G.sous&&dst(b,g.S.p)<42)decouvre()}
 const e=bete();if(!e)return;const p=g.S.p;
 // la chèvre ne se bat pas : elle court plus vite que toi, puis doit souffler
 if(e.k=='chevre'){if(e.fige>0){e.fige-=dt;e.fear=0;if(e.fige<=0)e.course=0}else if(e.v>5){e.course=(e.course||0)+dt;if(e.course>7){e.fige=5;if(dst(e,p)<60)g.G.ui.num(e,'À bout de souffle','#ffe28a')}}else if(e.course>0)e.course-=dt*.4;return}
 if(e.fige>0){e.fige-=dt;e.cd=Math.max(e.cd,.2);if(e.fige<=0&&e.sonne){e.sonne=0;e.arm=0}}
 if(coup){coup.t-=dt;if(rond){rond.material.opacity=.2+.3*(1-coup.t/coup.d)}
  if(coup.k=='rocher'){const u=lim(1-coup.t/coup.d,0,1);if(!roc){roc=itemMesh('pierre');roc.scale.setScalar(2.9);g.ajoute(roc)}const v=lim((u-.35)/.65,0,1),y0=e.y+e.ht*1.05;roc.position.set(e.x+(coup.x-e.x)*v,y0+(g.gy(coup.x,coup.z)-y0)*v+Math.sin(v*Math.PI)*5,e.z+(coup.z-e.z)*v);roc.rotation.x+=dt*5}
  if(coup.t<=0){const c=coup;coup=null;rond.visible=false;LACHE[c.k](e,c)}return}
 // le sanglier lancé contre un arbre ou un rocher reste sonné, sans défense
 if(e.charge>0&&e.lance&&e.charge<.85&&e.stk>.05){e.charge=0;e.lance=0;e.fige=3.2;e.sonne=1;e.arm=-.6;fx('stun',dst(e,p));g.G.shake=.3;g.G.ui.num(e,'Sonné !','#ffe28a');return}
 if(e.k=='loup'){const n=e.hp<e.max*.35?2:e.hp<e.max*.7?1:0;if(e.hp>e.max*.95)e.cri=0;if(n>(e.cri||0)&&e.foe){e.cri=n;e.fige=.9;fx('hurle',dst(e,p));g.G.ui.toast('Nyx hurle : sa meute accourt !','mal');for(let i=0;i<2;i++){const q=e.yaw+1.6+i*3.1,o=g.spawn('loup',e.x+Math.cos(q)*9,e.z+Math.sin(q)*9,{l:Math.max(1,e.l-4),ang:20,suite:e});o.foe=e.foe}}return}
 att-=dt;if(!e.foe||e.atk>=0||e.charge>0||e.fige>0)return;
 if(att<0){const f=GESTE[e.k];att=f?f(e,e.foe,dst(e,e.foe)):1}}
// ---- à l'écran
export function repere(){const s=etat(),e=bete();if(!e||boss())return null;return s.vu?{t:LEG[s.k].n,x:e.x,z:e.z,c:'mal',d:1,pr:1.2}:{t:'Traces',x:s.x+s.dx,z:s.z+s.dz,c:'or',d:1,pr:3.4}}
export const boss=()=>{const e=bete();return e&&etat().vu&&(dst(e,g.S.p)<34||e.hurtT>0&&dst(e,g.S.p)<70)?e:null};
export const conseil=e=>e.sonne?'Sonné : frappe fort, vite !':e.k=='chevre'&&e.fige>0?'Elle reprend son souffle : c\'est le moment':LEG[e.leg].a;
// où en est chaque légende
export function liste(){const s=etat();return Object.keys(LEG).map(k=>({k,...LEG[k],e:a(k)?'expo':s.m[k]?'mort':s.k==k?s.vu?'vue':'trace':'inconnue',jour:s.m[k]}))}
export const quand=()=>{const s=etat(),k=prochaine();if(!k||s.k)return'';if(g.S.p.l<LEG[k].l-2)return`La prochaine se montrera quand tu seras niveau ${LEG[k].l-2}.`;return`La prochaine devrait se montrer vers le jour ${Math.max(s.j,g.S.day+1)}.`};
